'use strict';

// ============================================================================
// BRAMBLEBOUND — EXPANDED MATERIALS, PROP HARVESTING & REFINING (Step 2B)
// Extensible registry: add new biome materials, monster drop tables, prop
// tables, and refining recipes without touching core UI/combat loops.
// ============================================================================

// Every gold reward in the game passes through here: 25% less than the numbers written at the rewards themselves.
const GOLD_RATE = 0.75;
const goldPay = (n, step = 1) => Math.round(n * GOLD_RATE / step) * step;
// The part of a piece's value that selling it brings back
const GEAR_BACK = 0.165;

const MAT_CATALOG = [];
const MAT_BY_ID = Object.create(null);

function registerMaterial(def) {
  const rec = {
    idx: MAT_CATALOG.length,
    id: def.id,
    name: def.name,
    cat: def.cat || 'base', // base | prop | monster | refined | catalyst
    rar: def.rar || 0,      // 0..4 matches ITEM_TIERS
    glyph: def.glyph || '◆',
    col: def.col || '#d8c29d',
    source: def.source || 'Adventure',
    desc: def.desc || ''
  };
  MAT_CATALOG.push(rec);
  MAT_BY_ID[rec.id] = rec;
  return rec;
}

// --- 1. CORE BASE & PROP HARVEST MATERIALS ---
[
  { id:'bramblewood_ore', name:'Bramblewood Ore', cat:'base', rar:0, glyph:'🪵', col:'#b88952', source:'Biome 1 monsters & heavy prop blasts', desc:'Dense briar-fused timber & ore shared across Bramble Woods.' },
  { id:'ironwood_ore',    name:'Ironwood Ore',    cat:'base', rar:0, glyph:'⛏',  col:'#9eb0c2', source:'Hanging lanterns, dismantling & mines', desc:'Hard metallic heart-ore for forging weapons and alloys.' },
  { id:'copper_shard',    name:'Copper Shard',    cat:'base', rar:0, glyph:'🔶', col:'#e08c4f', source:'Clean-breaking lanterns & dismantling', desc:'Malleable metal fragments for fittings and clockwork.' },
  { id:'heartwood',       name:'Heartwood',       cat:'base', rar:0, glyph:'🌳', col:'#c99153', source:'Clean-breaking logs/stumps & dismantling', desc:'Supple inner timber prized for bows, staves, and shafts.' },
  { id:'gossamer_silk',   name:'Gossamer Silk',   cat:'base', rar:0, glyph:'🕸',  col:'#e6e9f2', source:'Dismantling cloth & forest weavers', desc:'Fine natural silk spun into cords and mage robes.' },
  { id:'woven_sinew',     name:'Woven Sinew',     cat:'base', rar:0, glyph:'🧵', col:'#d6b48c', source:'Bramble clusters & dismantling', desc:'Tough natural binding fiber for bows and armor straps.' },
  { id:'spring_dew',      name:'Spring Dew',      cat:'base', rar:0, glyph:'💧', col:'#6ee4ff', source:'Breaking bluebells & dew plants', desc:'Pure morning dew forming the base of all alchemy tonics.' },
  { id:'wild_clover',     name:'Wild Clover',     cat:'base', rar:0, glyph:'🍀', col:'#6ce07a', source:'Breaking mushrooms & ferns', desc:'Restorative woodland herb used in healing brews.' },
  { id:'amber_sap',       name:'Amber Sap',       cat:'base', rar:0, glyph:'🍯', col:'#ffb636', source:'Clean-breaking fallen logs & stumps', desc:'Golden tree resin used to bind silk and seal armor.' },
  { id:'bitter_root',     name:'Bitter Root',     cat:'base', rar:0, glyph:'🌿', col:'#9ec466', source:'Forest props & alchemy foraging', desc:'Sharp medicinal root used in antidotes and cleanses.' },
  { id:'lantern_glass',   name:'Lantern Glass',   cat:'prop', rar:1, glyph:'🏮', col:'#ffe28a', source:'Clean-breaking hanging lanterns', desc:'Intact amber glass lens prized for vials, masks, and orbs.' },
  { id:'cinder_charcoal', name:'Cinder Charcoal', cat:'prop', rar:1, glyph:'🔥', col:'#ff7b36', source:'Fire/Scorch hit on logs or brambles', desc:'High-heat charcoal needed for Metallurgy smelting & powders.' },
  { id:'venom_sap',       name:'Venom Sap',       cat:'prop', rar:1, glyph:'🧪', col:'#8cf05e', source:'Poison hit on mushrooms or ferns', desc:'Concentrated botanical toxin for extracts and antidotes.' },
  { id:'rime_dew',        name:'Rime Dew',        cat:'prop', rar:1, glyph:'❄',  col:'#8cf4ff', source:'Frost hit on bluebells or dew plants', desc:'Flash-frozen dew crystal used in Moon Crystals and frost gear.' },
  { id:'ember_dust',      name:'Ember Dust',      cat:'prop', rar:1, glyph:'✨', col:'#ff9d42', source:'Fire hit on hanging lanterns', desc:'Volatile glowing ash for Bombardier powder and fire flasks.' }
].forEach(registerMaterial);

// --- 2. BIOME 1 MONSTER ANATOMY DROPS ---
[
  { id:'briar_carapace',      name:'Briar Carapace',       cat:'monster', rar:0, glyph:'🛡', col:'#9c7b56', source:'Thornback Bruiser (Stages 1, 6)', desc:'Thorny outer shell ideal for starter shields and plate.' },
  { id:'acorn_shell',         name:'Acorn Shell',          cat:'monster', rar:0, glyph:'🌰', col:'#b57a44', source:'Acorn Lobber (Stages 2, 10) & props', desc:'Curved hardwood cap used in helms, hammers, and cannons.' },
  { id:'wasp_stinger',        name:'Wasp Stinger',         cat:'monster', rar:0, glyph:'🗡', col:'#d9c85b', source:'Thornwing (Stages 3, 12)', desc:'Needle-sharp barb crafted into bodkin arrows and quivers.' },
  { id:'wasp_venom_sac',      name:'Wasp Venom Sac',       cat:'monster', rar:1, glyph:'☠',  col:'#82e854', source:'Thornwing — Rare (Stages 3, 12)', desc:'Potent venom gland for poison weapons and Venom Extracts.' },
  { id:'ironcurl_plate',      name:'Ironcurl Plate',       cat:'monster', rar:0, glyph:'🪨', col:'#8e9ba6', source:'Barkhide Sowbug (Stages 4, 10)', desc:'Interlocking armored segment for heavy plate.' },
  { id:'moss_iron_core',      name:'Moss-Iron Core',       cat:'monster', rar:1, glyph:'⚙',  col:'#7bc48f', source:'Barkhide Sowbug / Mossback — Rare', desc:'Dense mineralized heart prized for heavy armor and shields.' },
  { id:'spore_cap',           name:'Spore Cap',            cat:'monster', rar:0, glyph:'🍄', col:'#e06b58', source:'Sporewick (Stage 5) & mushrooms', desc:'Spongy fungal cap rich in luminous woodland spores.' },
  { id:'biolume_gland',       name:'Biolume Gland',        cat:'monster', rar:1, glyph:'💡', col:'#7cffd4', source:'Sporewick — Rare (Stage 5)', desc:'Glowing organ used to weave Glow-Silk Bolts and mage staves.' },
  { id:'dew_carapace',        name:'Dew Carapace',         cat:'monster', rar:0, glyph:'🫧', col:'#6bd8f5', source:'Dewdrop Strider (Stage 6)', desc:'Water-slick shell segment favored by agile crafters.' },
  { id:'crystal_dewdrop',     name:'Crystallized Dewdrop', cat:'monster', rar:1, glyph:'💎', col:'#8cf2ff', source:'Dewdrop Strider — Rare (Stage 6)', desc:'Solidified dew droplet for Healer staves and Stamina Dew.' },
  { id:'sticky_sap_glob',     name:'Sticky Sap Glob',      cat:'monster', rar:0, glyph:'🟡', col:'#f0a830', source:'Sap Mortar (Stage 7)', desc:'Thick adhesive sap used in siege mortars and bindings.' },
  { id:'volatile_amber',      name:'Volatile Amber Core',  cat:'monster', rar:1, glyph:'🟠', col:'#ff8a24', source:'Sap Mortar — Rare (Stage 7)', desc:'Pressurized amber crystal for Sun-Forged Bars and cannons.' },
  { id:'moth_dust',           name:'Moth Dust',            cat:'monster', rar:0, glyph:'✨', col:'#cbb8ff', source:'Dusk Moth (Stage 8)', desc:'Shimmering wing scales ground into Glow Pollen.' },
  { id:'velvet_moth_wing',    name:'Velvet Moth Wing',     cat:'monster', rar:1, glyph:'🦋', col:'#a88cff', source:'Dusk Moth — Rare (Stage 8)', desc:'Intact nocturnal wing for Wings, Cloaks, and Moon Crystals.' },
  { id:'hex_silk_thread',     name:'Hex-Silk Thread',      cat:'monster', rar:0, glyph:'🕸', col:'#b87aff', source:'Bramble Weaver (Stages 9, 12)', desc:'Cursed violet silk spun by Bramble Weavers.' },
  { id:'weaver_fang',         name:'Weaver Fang',          cat:'monster', rar:1, glyph:'🦷', col:'#d46bff', source:'Bramble Weaver — Rare (Stages 9, 12)', desc:'Hollow arcane fang used in Soul Shards and hex staves.' },
  { id:'void_silk',           name:'Void Silk',            cat:'monster', rar:2, glyph:'🌌', col:'#9b5cff', source:'Bramble Weaver — Rare (Stages 9, 12)', desc:'Light-drinking silk needed for Shadow-Weave Cloth.' },
  { id:'hive_wax',            name:'Hive Wax',             cat:'monster', rar:0, glyph:'🐝', col:'#e8c15a', source:'Hollow Hive-Mother (Stage 11)', desc:'Reinforced comb wax for crafting and sealing totems.' },
  { id:'royal_honeycore',     name:'Royal Honeycore',      cat:'monster', rar:2, glyph:'👑', col:'#ffd447', source:'Hollow Hive-Mother — Rare (Stage 11)', desc:'Concentrated hive heart essential for Summoner Relics.' },
  { id:'brood_amber',         name:'Brood Amber',          cat:'monster', rar:2, glyph:'🔮', col:'#ffaa3b', source:'Hollow Hive-Mother — Rare (Stage 11)', desc:'Living amber infused with swarm energy.' },
  { id:'barbed_burr_spine',   name:'Barbed Burr Spine',    cat:'monster', rar:0, glyph:'🌵', col:'#b89d65', source:'Burr Mite (Stage 11)', desc:'Hooked spine bundled into arrows and crossbows.' },
  { id:'ancient_bark',        name:'Ancient Bark',         cat:'monster', rar:1, glyph:'🪵', col:'#8c6d46', source:'Mossback Boss (Stage 13)', desc:'Centuries-old iron-hard bark from the Glade Guardian.' },
  { id:'mossback_heartstone', name:'Mossback Heartstone',  cat:'monster', rar:2, glyph:'💚', col:'#56f09a', source:'Mossback Boss Trophy (Stage 13)', desc:'Pulsing forest core dropped only by Mossback.' }
].forEach(registerMaterial);

// --- 3. REFINED INTERMEDIATES (Unlocked via 4 SP Refining Skills) ---
[
  { id:'tempered_alloy',    name:'Tempered Alloy',    cat:'refined', rar:1, glyph:'🔩', col:'#9ad0ff', source:'Metallurgy Lv.1', desc:'Smelted Ironwood & Cinder Charcoal for Rare/Epic metalwork.' },
  { id:'sun_forged_bar',    name:'Sun-Forged Bar',    cat:'refined', rar:2, glyph:'🥇', col:'#ffb042', source:'Metallurgy Lv.3', desc:'Radiant ingot for Legendary weapons, shields, and heavy plate.' },
  { id:'astral_prism',      name:'Astral Prism',      cat:'refined', rar:4, glyph:'🌟', col:'#ffe666', source:'Metallurgy Lv.5', desc:'Star-tempered alloy required for Astral weapons and armor.' },
  { id:'resin_bound_cord',  name:'Resin-Bound Cord',  cat:'refined', rar:1, glyph:'🪢', col:'#e0b060', source:'Tailoring Lv.1',  desc:'Tension-cured bowstring & light-armor lashing.' },
  { id:'glow_silk_bolt',    name:'Glow-Silk Bolt',    cat:'refined', rar:2, glyph:'🧣', col:'#7cffd4', source:'Tailoring Lv.2',  desc:'Luminous woven cloth for Mage/Healer robes, wings, and cloaks.' },
  { id:'shadow_weave_cloth',name:'Shadow-Weave Cloth',cat:'refined', rar:3, glyph:'🖤', col:'#b87aff', source:'Tailoring Lv.4',  desc:'Void-infused fabric for Necromancer robes and dark masks.' },
  { id:'distilled_dew',     name:'Distilled Dew',     cat:'refined', rar:1, glyph:'🧴', col:'#70e8ff', source:'Alchemy Lv.1',    desc:'Purified herbal distillate for Healing/Stamina tonics & Healer gear.' },
  { id:'venom_extract',     name:'Venom Extract',     cat:'refined', rar:2, glyph:'🧪', col:'#8cf05e', source:'Alchemy Lv.2',    desc:'Refined toxin & antivenom base for poison weapons and Antidotes.' },
  { id:'ember_powder',      name:'Ember Powder',      cat:'refined', rar:2, glyph:'💥', col:'#ff7b36', source:'Alchemy Lv.3',    desc:'Explosive alchemical powder for Bombardier cannons and fire flasks.' },
  { id:'glow_pollen',       name:'Glow Pollen',       cat:'refined', rar:1, glyph:'🌼', col:'#ffe866', source:'Arcane Lv.1',     desc:'Luminous arcane powder for totems, wands, and buff flasks.' },
  { id:'runic_dust',        name:'Runic Dust',        cat:'refined', rar:2, glyph:'✴',  col:'#8cf4ff', source:'Arcane Lv.2',     desc:'Inscribed mineral dust used in totems, rings, and Forge enchants.' },
  { id:'soul_shard',        name:'Soul Shard',        cat:'refined', rar:3, glyph:'👻', col:'#d17aff', source:'Arcane Lv.3',     desc:'Bound spirit crystal required for Summoner Relics and Necro gear.' },
  { id:'moon_crystal',      name:'Moon Crystal',      cat:'refined', rar:4, glyph:'🌙', col:'#a8d8ff', source:'Arcane Lv.5',     desc:'Crystallized lunar essence for Legendary/Astral caster gear & wings.' }
].forEach(registerMaterial);

// --- 4. FORGE CATALYSTS & PROGRESSION ITEMS ---
[
  { id:'whetstone',        name:'Whetstone',        cat:'catalyst', rar:0, glyph:'🪨', col:'#c6c3c1', source:'Battle drops, dismantling & Market', desc:'Required with Gold to enhance gear from +1 to +4.' },
  { id:'sunstone',         name:'Sunstone',         cat:'catalyst', rar:2, glyph:'☀',  col:'#ff9d3b', source:'Battles, wheels and merchants from the third biome on', desc:'Required with Gold to enhance gear from +5 to +8.' },
  { id:'astral_core',      name:'Astral Core',      cat:'catalyst', rar:4, glyph:'💠', col:'#ffd653', source:'High bosses, chests & Arena', desc:'Required with Gold to enhance gear from +9 to +12.' },
  { id:'ward_scroll',      name:'Ward Scroll',      cat:'catalyst', rar:2, glyph:'📜', col:'#8cf4ff', source:'Bosses, Arena & Market', desc:'Protects gear rank from dropping on a failed +5 to +12 enhance.' },
  { id:'gem_ruby',         name:'Cut Ruby',         cat:'catalyst', rar:2, glyph:'♦',  col:'#ff5a6e', source:'Unlocks later on the World Map', desc:'Socket gemstone: +ATK (unlocked via World Map milestone).' },
  { id:'gem_emerald',      name:'Cut Emerald',      cat:'catalyst', rar:2, glyph:'♦',  col:'#56e38f', source:'Unlocks later on the World Map', desc:'Socket gemstone: +Crit (unlocked via World Map milestone).' },
  { id:'gem_sapphire',     name:'Cut Sapphire',     cat:'catalyst', rar:2, glyph:'♦',  col:'#5fb8ff', source:'Unlocks later on the World Map', desc:'Socket gemstone: +Max SP (unlocked via World Map milestone).' },
  { id:'gem_topaz',        name:'Cut Topaz',        cat:'catalyst', rar:2, glyph:'♦',  col:'#ffd653', source:'Unlocks later on the World Map', desc:'Socket gemstone: +DEF & HP (unlocked via World Map milestone).' },
  { id:'boss_shard',       name:'Boss Shard',       cat:'catalyst', rar:3, glyph:'🔱', col:'#ff7a42', source:'Biome Bosses (Stage 13 Mossback+)', desc:'Essence of defeated biome guardians used to evolve & craft top gear.' },
  { id:'belt_pouch_clasp', name:'Belt Pouch Clasp', cat:'catalyst', rar:2, glyph:'🎒', col:'#e0b060', source:'Bosses & special quests', desc:'Special clasp used to expand Tactical Belt slots beyond 2.' },
  // --- 5. FORGE TOTEMS (Awakening Skill Imprints for +4 / +8 / +12 Gear) ---
  { id:'totem_ember',    name:'Ember Totem',    cat:'totem', rar:2, glyph:'🔥', col:'#ff853b', source:'Arcane Forge & Bosses', desc:'Imprints Cinder Burst / Solar Nova awakening onto +4+ gear.' },
  { id:'totem_venom',    name:'Venom Totem',    cat:'totem', rar:2, glyph:'☠',  col:'#7ef056', source:'Alchemy Forge & Elites', desc:'Imprints Venomous Edge / Plaguefang awakening onto +4+ gear.' },
  { id:'totem_gale',     name:'Gale Totem',     cat:'totem', rar:2, glyph:'🍃', col:'#6ce8ff', source:'Tailoring Forge & Elites', desc:'Imprints Gale Step / Tempest Stride awakening onto +4+ gear.' },
  { id:'totem_aegis',    name:'Aegis Totem',    cat:'totem', rar:2, glyph:'🛡', col:'#ffd45c', source:'Metallurgy Forge & Bosses', desc:'Imprints Briar Aegis / Bastion of Thorns awakening onto +4+ gear.' },
  { id:'totem_vampiric', name:'Vampiric Totem', cat:'totem', rar:3, glyph:'🩸', col:'#e6557a', source:'Arcane Forge & Bosses', desc:'Imprints Blood Siphon / Crimson Harvest awakening onto +4+ gear.' },
  { id:'totem_forager',  name:'Forager Totem',  cat:'totem', rar:2, glyph:'🌿', col:'#8de87a', source:'Tailoring Forge & Chests', desc:'Imprints Master Scavenger & Sturdy wear reduction onto +4+ gear.' }
].forEach(registerMaterial);

// ============================================================================
// 4 REFINING PROFESSIONS (Learned with SP · Max Rank 5 each)
// ============================================================================
const CRAFT_SKILLS = [
  { id:'metallurgy', name:'Metallurgy', icon:'⚒', col:'#ffae52', desc:'Smelt ores & charcoal into Tempered Alloy, Sun-Forged Bars, and Astral Prisms.' },
  { id:'tailoring',  name:'Tailoring',  icon:'🧵', col:'#7cffd4', desc:'Weave silk, sap & void threads into Cords, Glow-Silk Bolts, and Shadow-Weave Cloth.' },
  { id:'alchemy',    name:'Alchemy',    icon:'⚗', col:'#8cf05e', desc:'Distill dew, herbs & venom into Extracts, Powders, and Tactical Belt brews.' },
  { id:'arcane',     name:'Arcane',     icon:'✦', col:'#c47aff', desc:'Infuse spores, wings & fangs into Glow Pollen, Runic Dust, Soul Shards, and Moon Crystals.' }
];

const REFINED_RECIPES = [
  // Metallurgy
  { id:'ref_tempered_alloy',    outId:'tempered_alloy',    qty:2, skill:'metallurgy', reqRank:1, gold:25,  inputs:{ ironwood_ore:3, cinder_charcoal:2 } },
  { id:'ref_sun_forged_bar',    outId:'sun_forged_bar',    qty:1, skill:'metallurgy', reqRank:3, gold:75,  inputs:{ tempered_alloy:2, volatile_amber:1 } },
  { id:'ref_astral_prism',      outId:'astral_prism',      qty:1, skill:'metallurgy', reqRank:5, gold:180, inputs:{ sun_forged_bar:2, moon_crystal:1 } },
  // Tailoring
  { id:'ref_resin_cord',        outId:'resin_bound_cord',  qty:2, skill:'tailoring',  reqRank:1, gold:25,  inputs:{ gossamer_silk:2, amber_sap:2 } },
  { id:'ref_glow_silk',         outId:'glow_silk_bolt',    qty:1, skill:'tailoring',  reqRank:2, gold:55,  inputs:{ gossamer_silk:3, biolume_gland:1 } },
  { id:'ref_shadow_weave',      outId:'shadow_weave_cloth',qty:1, skill:'tailoring',  reqRank:4, gold:120, inputs:{ hex_silk_thread:3, void_silk:1 } },
  // Alchemy
  { id:'ref_distilled_dew',     outId:'distilled_dew',     qty:2, skill:'alchemy',    reqRank:1, gold:20,  inputs:{ spring_dew:2, wild_clover:2 } },
  { id:'ref_venom_extract',     outId:'venom_extract',     qty:1, skill:'alchemy',    reqRank:2, gold:50,  inputs:{ wasp_venom_sac:1, venom_sap:1 } },
  { id:'ref_ember_powder',      outId:'ember_powder',      qty:2, skill:'alchemy',    reqRank:3, gold:65,  inputs:{ cinder_charcoal:2, ember_dust:1 } },
  // Arcane
  { id:'ref_glow_pollen',       outId:'glow_pollen',       qty:2, skill:'arcane',     reqRank:1, gold:25,  inputs:{ spore_cap:2, moth_dust:1 } },
  { id:'ref_runic_dust',        outId:'runic_dust',        qty:2, skill:'arcane',     reqRank:2, gold:55,  inputs:{ ironwood_ore:2, glow_pollen:2 } },
  { id:'ref_soul_shard',        outId:'soul_shard',        qty:1, skill:'arcane',     reqRank:3, gold:100, inputs:{ royal_honeycore:1, weaver_fang:1 } },
  { id:'ref_moon_crystal',      outId:'moon_crystal',      qty:1, skill:'arcane',     reqRank:5, gold:175, inputs:{ velvet_moth_wing:1, rime_dew:2, runic_dust:2 } }
];

// ============================================================================
// BIOME 1 MONSTER ANATOMY DROP TABLES (Keyed by species[] index)
// ============================================================================
const MONSTER_DROP_TABLES = {
  // Biome 1 — Bramblewood
  0:  { shared:{ id:'bramblewood_ore', min:2, max:3 }, common:{ id:'briar_carapace', chance:0.85, min:1, max:2 }, rares:[] }, // Thornback Bruiser
  15: { shared:{ id:'bramblewood_ore', min:1, max:2 }, common:{ id:'acorn_shell', chance:0.85, min:1, max:2 }, rares:[] }, // Acorn Lobber
  6:  { shared:{ id:'bramblewood_ore', min:1, max:1 }, common:{ id:'wasp_stinger', chance:0.82, min:1, max:2 }, rares:[{ id:'wasp_venom_sac', chance:0.32 }] }, // Thornwing
  14: { shared:{ id:'bramblewood_ore', min:2, max:4 }, common:{ id:'ironcurl_plate', chance:0.85, min:1, max:2 }, rares:[{ id:'moss_iron_core', chance:0.30 }] }, // Barkhide Sowbug
  1:  { shared:{ id:'bramblewood_ore', min:1, max:2 }, common:{ id:'spore_cap', chance:0.85, min:1, max:2 }, rares:[{ id:'biolume_gland', chance:0.30 }] }, // Sporewick
  17: { shared:{ id:'bramblewood_ore', min:1, max:1 }, common:{ id:'dew_carapace', chance:0.82, min:1, max:2 }, rares:[{ id:'crystal_dewdrop', chance:0.32 }] }, // Dewdrop Strider
  16: { shared:{ id:'bramblewood_ore', min:2, max:3 }, common:{ id:'sticky_sap_glob', chance:0.85, min:1, max:2 }, rares:[{ id:'volatile_amber', chance:0.30 }] }, // Sap Mortar
  18: { shared:{ id:'bramblewood_ore', min:1, max:1 }, common:{ id:'moth_dust', chance:0.85, min:1, max:2 }, rares:[{ id:'velvet_moth_wing', chance:0.32 }] }, // Dusk Moth
  19: { shared:{ id:'bramblewood_ore', min:1, max:2 }, common:{ id:'hex_silk_thread', chance:0.85, min:1, max:2 }, rares:[{ id:'weaver_fang', chance:0.30 }, { id:'void_silk', chance:0.18 }] }, // Bramble Weaver
  20: { shared:{ id:'bramblewood_ore', min:2, max:3 }, common:{ id:'hive_wax', chance:0.88, min:1, max:2 }, rares:[{ id:'royal_honeycore', chance:0.28 }, { id:'brood_amber', chance:0.22 }] }, // Hollow Hive-Mother
  21: { shared:{ id:'bramblewood_ore', min:1, max:1 }, common:{ id:'barbed_burr_spine', chance:0.75, min:1, max:1 }, rares:[] }, // Burr Mite
  4:  { shared:{ id:'bramblewood_ore', min:3, max:5 }, common:{ id:'ancient_bark', chance:1.0, min:2, max:3 }, rares:[{ id:'moss_iron_core', chance:0.65 }, { id:'mossback_heartstone', chance:1.0 }], bossShard:true }, // Mossback Boss
  // Biomes 2–8 Species (Thematic drops across all 22 species)
  2:  { shared:{ id:'bramblewood_ore', min:1, max:2 }, common:{ id:'moth_dust', chance:0.85, min:1, max:2 }, rares:[{ id:'velvet_moth_wing', chance:0.34 }, { id:'rime_dew', chance:0.30 }] }, // Lunaflutter
  3:  { shared:{ id:'bramblewood_ore', min:1, max:2 }, common:{ id:'acorn_shell', chance:0.82, min:1, max:2 }, rares:[{ id:'cinder_charcoal', chance:0.34 }, { id:'ember_dust', chance:0.24 }] }, // Cindergrub
  5:  { shared:{ id:'bramblewood_ore', min:2, max:4 }, common:{ id:'wasp_stinger', chance:0.90, min:2, max:3 }, rares:[{ id:'wasp_venom_sac', chance:0.55 }, { id:'royal_honeycore', chance:0.35 }], bossShard:true }, // Ruby Queen
  7:  { shared:{ id:'bramblewood_ore', min:1, max:3 }, common:{ id:'hive_wax', chance:0.85, min:1, max:2 }, rares:[{ id:'royal_honeycore', chance:0.32 }, { id:'amber_sap', chance:0.35 }] }, // Honeybolt
  8:  { shared:{ id:'ironwood_ore',    min:1, max:3 }, common:{ id:'dew_carapace', chance:0.85, min:1, max:2 }, rares:[{ id:'crystal_dewdrop', chance:0.34 }, { id:'moss_iron_core', chance:0.25 }] }, // Reefclaw
  9:  { shared:{ id:'ironwood_ore',    min:1, max:3 }, common:{ id:'hex_silk_thread', chance:0.85, min:1, max:2 }, rares:[{ id:'weaver_fang', chance:0.34 }, { id:'void_silk', chance:0.24 }] }, // Hexcoil
  10: { shared:{ id:'ironwood_ore',    min:2, max:3 }, common:{ id:'cinder_charcoal', chance:0.85, min:1, max:2 }, rares:[{ id:'volatile_amber', chance:0.32 }, { id:'ember_dust', chance:0.30 }] }, // Embertail
  11: { shared:{ id:'ironwood_ore',    min:2, max:3 }, common:{ id:'rime_dew', chance:0.85, min:1, max:2 }, rares:[{ id:'crystal_dewdrop', chance:0.34 }, { id:'moss_iron_core', chance:0.22 }] }, // Snowfang
  12: { shared:{ id:'ironwood_ore',    min:3, max:5 }, common:{ id:'ironcurl_plate', chance:1.0, min:2, max:3 }, rares:[{ id:'volatile_amber', chance:0.60 }, { id:'ancient_bark', chance:0.50 }], bossShard:true }, // Basalt King
  13: { shared:{ id:'ironwood_ore',    min:3, max:5 }, common:{ id:'ember_dust', chance:1.0, min:2, max:3 }, rares:[{ id:'velvet_moth_wing', chance:0.55 }, { id:'brood_amber', chance:0.50 }, { id:'void_silk', chance:0.40 }], bossShard:true }, // Dawnfire
  22: { shared:{ id:'ironwood_ore',    min:3, max:5 }, common:{ id:'spore_cap', chance:1.0, min:2, max:4 }, rares:[{ id:'biolume_gland', chance:0.75 }, { id:'crystal_dewdrop', chance:0.60 }, { id:'mossback_heartstone', chance:0.35 }], bossShard:true }, // Sporewick Sovereign (Biome 2 Boss)
  23: { shared:{ id:'ironwood_ore',    min:2, max:3 }, common:{ id:'ironcurl_plate', chance:0.86, min:1, max:2 }, rares:[{ id:'moss_iron_core', chance:0.34 }] }, // Mireback Snail
  24: { shared:{ id:'bramblewood_ore', min:2, max:3 }, common:{ id:'spore_cap', chance:0.88, min:1, max:2 }, rares:[{ id:'biolume_gland', chance:0.34 }] }, // Puffcap Lobber
  25: { shared:{ id:'bramblewood_ore', min:1, max:2 }, common:{ id:'dew_carapace', chance:0.84, min:1, max:2 }, rares:[{ id:'crystal_dewdrop', chance:0.35 }] }, // Glimmerdarter
  26: { shared:{ id:'ironwood_ore',    min:2, max:4 }, common:{ id:'ironcurl_plate', chance:0.86, min:1, max:2 }, rares:[{ id:'crystal_dewdrop', chance:0.32 }, { id:'moss_iron_core', chance:0.28 }] }, // Bogsnapper
  27: { shared:{ id:'ironwood_ore',    min:1, max:2 }, common:{ id:'moth_dust', chance:0.86, min:1, max:2 }, rares:[{ id:'biolume_gland', chance:0.35 }, { id:'lantern_glass', chance:0.28 }] }, // Lanternfly Mystic
  28: { shared:{ id:'bramblewood_ore', min:1, max:2 }, common:{ id:'dew_carapace', chance:0.84, min:1, max:2 }, rares:[{ id:'venom_sap', chance:0.36 }, { id:'crystal_dewdrop', chance:0.28 }] }, // Fenleech Siphon
  29: { shared:{ id:'ironwood_ore',    min:2, max:3 }, common:{ id:'sticky_sap_glob', chance:0.86, min:1, max:2 }, rares:[{ id:'wasp_venom_sac', chance:0.34 }, { id:'volatile_amber', chance:0.25 }] }, // Cauldron Toadbug
  30: { shared:{ id:'bramblewood_ore', min:1, max:2 }, common:{ id:'moth_dust', chance:0.86, min:1, max:2 }, rares:[{ id:'velvet_moth_wing', chance:0.35 }] }, // Will-o-Midge
  31: { shared:{ id:'ironwood_ore',    min:2, max:3 }, common:{ id:'hex_silk_thread', chance:0.86, min:1, max:2 }, rares:[{ id:'weaver_fang', chance:0.36 }, { id:'void_silk', chance:0.24 }] }, // Mycelium Mantis
  32: { shared:{ id:'ironwood_ore',    min:2, max:4 }, common:{ id:'spore_cap', chance:0.90, min:2, max:3 }, rares:[{ id:'biolume_gland', chance:0.42 }, { id:'brood_amber', chance:0.28 }] }, // Broodshroom Matron
  33: { shared:{ id:'bramblewood_ore', min:1, max:1 }, common:{ id:'spore_cap', chance:0.78, min:1, max:1 }, rares:[] }, // Sporeling Puff
  // Biome 3 — Ambersteppe Cliffs
  34: { shared:{ id:'ironwood_ore',    min:4, max:6 }, common:{ id:'hive_wax', chance:1.0, min:2, max:4 }, rares:[{ id:'royal_honeycore', chance:0.80 }, { id:'volatile_amber', chance:0.65 }, { id:'brood_amber', chance:0.50 }], bossShard:true }, // Honeybolt Matriarch (Biome 3 Boss)
  35: { shared:{ id:'ironwood_ore',    min:2, max:4 }, common:{ id:'ironcurl_plate', chance:0.88, min:1, max:2 }, rares:[{ id:'volatile_amber', chance:0.36 }, { id:'moss_iron_core', chance:0.28 }] }, // Amberback Scarab
  36: { shared:{ id:'ironwood_ore',    min:2, max:3 }, common:{ id:'hive_wax', chance:0.88, min:1, max:2 }, rares:[{ id:'amber_sap', chance:0.38 }, { id:'volatile_amber', chance:0.28 }] }, // Honeycomb Mortar
  37: { shared:{ id:'ironwood_ore',    min:1, max:2 }, common:{ id:'wasp_stinger', chance:0.86, min:1, max:2 }, rares:[{ id:'wasp_venom_sac', chance:0.36 }, { id:'ember_dust', chance:0.25 }] }, // Sunlance Hornet
  38: { shared:{ id:'ironwood_ore',    min:2, max:4 }, common:{ id:'ironcurl_plate', chance:0.86, min:1, max:2 }, rares:[{ id:'cinder_charcoal', chance:0.35 }, { id:'moss_iron_core', chance:0.28 }] }, // Canyon Antlion
  39: { shared:{ id:'ironwood_ore',    min:1, max:3 }, common:{ id:'hive_wax', chance:0.86, min:1, max:2 }, rares:[{ id:'ember_dust', chance:0.36 }, { id:'royal_honeycore', chance:0.24 }] }, // Pollen Weaver
  40: { shared:{ id:'ironwood_ore',    min:1, max:3 }, common:{ id:'amber_sap', chance:0.88, min:1, max:2 }, rares:[{ id:'royal_honeycore', chance:0.34 }, { id:'crystal_dewdrop', chance:0.28 }] }, // Nectar Apothecary
  41: { shared:{ id:'ironwood_ore',    min:2, max:4 }, common:{ id:'sticky_sap_glob', chance:0.88, min:1, max:2 }, rares:[{ id:'volatile_amber', chance:0.38 }, { id:'cinder_charcoal', chance:0.26 }] }, // Resin Crusher
  42: { shared:{ id:'ironwood_ore',    min:1, max:2 }, common:{ id:'moth_dust', chance:0.86, min:1, max:2 }, rares:[{ id:'velvet_moth_wing', chance:0.36 }, { id:'ember_dust', chance:0.26 }] }, // Gilded Cicada
  43: { shared:{ id:'ironwood_ore',    min:2, max:3 }, common:{ id:'wasp_stinger', chance:0.88, min:1, max:2 }, rares:[{ id:'weaver_fang', chance:0.38 }, { id:'ember_dust', chance:0.30 }] }, // Sunblade Mantis
  44: { shared:{ id:'ironwood_ore',    min:2, max:4 }, common:{ id:'hive_wax', chance:0.90, min:2, max:3 }, rares:[{ id:'royal_honeycore', chance:0.40 }, { id:'brood_amber', chance:0.32 }] }, // Waxguard Sentinel
  45: { shared:{ id:'bramblewood_ore', min:1, max:2 }, common:{ id:'amber_sap', chance:0.80, min:1, max:1 }, rares:[] }, // Honey Mite
  // Biome 4 — Wildmint Ruins
  46: { shared:{ id:'ironwood_ore',    min:5, max:7 }, common:{ id:'runic_dust', chance:1.0, min:2, max:4 }, rares:[{ id:'void_silk', chance:0.75 }, { id:'crystal_dewdrop', chance:0.65 }, { id:'moss_iron_core', chance:0.55 }], bossShard:true }, // Hexcoil Warden (Biome 4 Boss)
  47: { shared:{ id:'ironwood_ore',    min:3, max:5 }, common:{ id:'ironcurl_plate', chance:0.88, min:2, max:3 }, rares:[{ id:'moss_iron_core', chance:0.42 }, { id:'runic_dust', chance:0.32 }] }, // Runestone Golem
  48: { shared:{ id:'ironwood_ore',    min:2, max:4 }, common:{ id:'runic_dust', chance:0.88, min:1, max:3 }, rares:[{ id:'lantern_glass', chance:0.36 }, { id:'crystal_dewdrop', chance:0.28 }] }, // Obelisk Mortar
  49: { shared:{ id:'ironwood_ore',    min:2, max:3 }, common:{ id:'wasp_stinger', chance:0.86, min:1, max:2 }, rares:[{ id:'velvet_moth_wing', chance:0.36 }, { id:'runic_dust', chance:0.30 }] }, // Bonewing Striker
  50: { shared:{ id:'ironwood_ore',    min:3, max:4 }, common:{ id:'ironcurl_plate', chance:0.88, min:1, max:3 }, rares:[{ id:'moss_iron_core', chance:0.38 }, { id:'weaver_fang', chance:0.30 }] }, // Tombguard Beetle
  51: { shared:{ id:'ironwood_ore',    min:2, max:3 }, common:{ id:'runic_dust', chance:0.90, min:1, max:2 }, rares:[{ id:'void_silk', chance:0.34 }, { id:'biolume_gland', chance:0.30 }] }, // Cursed Mint-Totem
  52: { shared:{ id:'ironwood_ore',    min:2, max:3 }, common:{ id:'rime_dew', chance:0.88, min:1, max:2 }, rares:[{ id:'crystal_dewdrop', chance:0.40 }, { id:'lantern_glass', chance:0.30 }] }, // Reliquary Wisp-Monk
  53: { shared:{ id:'ironwood_ore',    min:3, max:5 }, common:{ id:'ironcurl_plate', chance:0.88, min:2, max:3 }, rares:[{ id:'moss_iron_core', chance:0.42 }, { id:'runic_dust', chance:0.36 }] }, // Monolith Crusher
  54: { shared:{ id:'ironwood_ore',    min:2, max:3 }, common:{ id:'moth_dust', chance:0.88, min:1, max:2 }, rares:[{ id:'lantern_glass', chance:0.38 }, { id:'void_silk', chance:0.30 }] }, // Lantern Phantom
  55: { shared:{ id:'ironwood_ore',    min:2, max:4 }, common:{ id:'hex_silk_thread', chance:0.90, min:2, max:3 }, rares:[{ id:'weaver_fang', chance:0.42 }, { id:'void_silk', chance:0.34 }] }, // Cryptweaver Spider
  56: { shared:{ id:'ironwood_ore',    min:2, max:4 }, common:{ id:'runic_dust', chance:0.90, min:2, max:3 }, rares:[{ id:'void_silk', chance:0.38 }, { id:'velvet_moth_wing', chance:0.32 }] }, // Ossuary Caller
  57: { shared:{ id:'ironwood_ore',    min:1, max:2 }, common:{ id:'barbed_burr_spine', chance:0.80, min:1, max:2 }, rares:[] }, // Skullmite
  58: { shared:{ id:'ironwood_ore',    min:1, max:1 }, common:{ id:'hex_silk_thread', chance:0.85, min:1, max:2 }, rares:[] }, // Spider Egg Sac
  59: { shared:{ id:'ironwood_ore',    min:1, max:2 }, common:{ id:'hex_silk_thread', chance:0.82, min:1, max:1 }, rares:[{ id:'weaver_fang', chance:0.25 }] }, // Crypt Spiderling
  // Biome 5 - Frostbell Highlands
  60: { shared:{ id:'ironwood_ore',    min:6, max:8 }, common:{ id:'rime_dew', chance:1.0, min:3, max:5 }, rares:[{ id:'crystal_dewdrop', chance:0.80 }, { id:'moss_iron_core', chance:0.65 }, { id:'void_silk', chance:0.55 }], bossShard:true }, // Rimebore (Biome 5 Boss)
  61: { shared:{ id:'ironwood_ore',    min:3, max:5 }, common:{ id:'barbed_burr_spine', chance:0.90, min:2, max:3 }, rares:[{ id:'moss_iron_core', chance:0.42 }, { id:'amber_sap', chance:0.36 }] }, // Pinecone Hedgehog
  62: { shared:{ id:'ironwood_ore',    min:2, max:4 }, common:{ id:'heartwood', chance:0.90, min:2, max:3 }, rares:[{ id:'volatile_amber', chance:0.38 }, { id:'lantern_glass', chance:0.32 }] }, // Sled Weevil
  63: { shared:{ id:'ironwood_ore',    min:2, max:3 }, common:{ id:'moth_dust', chance:0.90, min:2, max:3 }, rares:[{ id:'velvet_moth_wing', chance:0.42 }, { id:'rime_dew', chance:0.36 }] }, // Hoarfrost Owl-Moth
  64: { shared:{ id:'ironwood_ore',    min:3, max:5 }, common:{ id:'ironcurl_plate', chance:0.90, min:2, max:3 }, rares:[{ id:'moss_iron_core', chance:0.42 }, { id:'rime_dew', chance:0.40 }] }, // Snowball Beetle
  65: { shared:{ id:'ironwood_ore',    min:2, max:4 }, common:{ id:'rime_dew', chance:0.90, min:1, max:3 }, rares:[{ id:'crystal_dewdrop', chance:0.44 }, { id:'weaver_fang', chance:0.38 }] }, // Glass Mantis
  66: { shared:{ id:'ironwood_ore',    min:3, max:5 }, common:{ id:'rime_dew', chance:0.92, min:2, max:3 }, rares:[{ id:'crystal_dewdrop', chance:0.42 }, { id:'moss_iron_core', chance:0.38 }] }, // Glacier Tardigrade
  67: { shared:{ id:'ironwood_ore',    min:2, max:4 }, common:{ id:'runic_dust', chance:0.90, min:1, max:3 }, rares:[{ id:'void_silk', chance:0.36 }, { id:'crystal_dewdrop', chance:0.34 }] }, // Frostbell Ringer
  68: { shared:{ id:'ironwood_ore',    min:3, max:5 }, common:{ id:'ironcurl_plate', chance:0.90, min:1, max:3 }, rares:[{ id:'ember_dust', chance:0.42 }, { id:'volatile_amber', chance:0.36 }] }, // Vent Snail
  69: { shared:{ id:'ironwood_ore',    min:2, max:3 }, common:{ id:'rime_dew', chance:0.90, min:1, max:3 }, rares:[{ id:'crystal_dewdrop', chance:0.42 }, { id:'biolume_gland', chance:0.36 }] }, // Aurora Prism-Wisp
  70: { shared:{ id:'ironwood_ore',    min:3, max:6 }, common:{ id:'ironcurl_plate', chance:0.90, min:1, max:3 }, rares:[{ id:'lantern_glass', chance:0.44 }, { id:'moss_iron_core', chance:0.36 }] }, // Lantern Mole-Cricket
  71: { shared:{ id:'ironwood_ore',    min:3, max:5 }, common:{ id:'ancient_bark', chance:0.88, min:1, max:2 }, rares:[{ id:'crystal_dewdrop', chance:0.42 }, { id:'moss_iron_core', chance:0.40 }] }, // Ice-Antler Stag
  72: { shared:{ id:'ironwood_ore',    min:1, max:2 }, common:{ id:'rime_dew', chance:0.85, min:1, max:2 }, rares:[{ id:'crystal_dewdrop', chance:0.22 }] } // Grim Snowman
};

// ============================================================================
// DESTRUCTIBLE BATTLEFIELD PROP HARVEST TABLES (Biome 1 + Extensible)
// ============================================================================
const PROP_HARVEST_TABLES = {
  log: {
    name: 'Fallen Log', col: '#8a5a32', accent: '#c99153', r: 28,
    clean: [{ id:'heartwood', min:2, max:3 }, { id:'amber_sap', min:1, max:2 }],
    blast: [{ id:'bramblewood_ore', min:3, max:6 }],
    fire:  [{ id:'cinder_charcoal', min:2, max:4 }, { id:'bramblewood_ore', min:1, max:2 }]
  },
  mushroom: {
    name: 'Spore Mushroom', col: '#d9483b', accent: '#ffdfd6', r: 24,
    clean: [{ id:'spore_cap', min:1, max:2 }, { id:'wild_clover', min:1, max:2 }],
    blast: [{ id:'wild_clover', min:2, max:4 }],
    poison:[{ id:'venom_sap', min:2, max:3 }, { id:'spore_cap', min:1, max:2 }]
  },
  flower: {
    name: 'Dew Bluebell', col: '#58b8ff', accent: '#d0f4ff', r: 22,
    clean: [{ id:'spring_dew', min:2, max:3 }, { id:'glow_pollen', min:1, max:1 }],
    blast: [{ id:'spring_dew', min:2, max:4 }],
    frost: [{ id:'rime_dew', min:2, max:3 }, { id:'spring_dew', min:1, max:2 }]
  },
  lantern: {
    name: 'Forest Lantern', col: '#f0b842', accent: '#fff2a6', r: 24,
    clean: [{ id:'lantern_glass', min:1, max:2 }, { id:'copper_shard', min:1, max:2 }],
    blast: [{ id:'ironwood_ore', min:2, max:5 }],
    fire:  [{ id:'ember_dust', min:2, max:3 }, { id:'copper_shard', min:1, max:2 }]
  },
  bramble: {
    name: 'Acorn Bramble', col: '#6d8a3c', accent: '#c8a056', r: 26,
    clean: [{ id:'acorn_shell', min:1, max:2 }, { id:'woven_sinew', min:1, max:2 }],
    blast: [{ id:'bramblewood_ore', min:3, max:5 }],
    fire:  [{ id:'cinder_charcoal', min:2, max:3 }, { id:'woven_sinew', min:1, max:1 }]
  }
};

// ============================================================================
// MATERIAL STORAGE, HARVEST BONUS & REFINING HELPERS
// ============================================================================

function migrateMaterialsState(st) {
  if (!st.mats || typeof st.mats !== 'object') st.mats = {};
  if (!st.craftSkills || typeof st.craftSkills !== 'object') {
    st.craftSkills = { metallurgy: 0, tailoring: 0, alchemy: 0, arcane: 0 };
  }
  if (!st.craftXp || typeof st.craftXp !== 'object') {
    st.craftXp = { metallurgy: 0, tailoring: 0, alchemy: 0, arcane: 0 };
  }
  if (typeof st.forgeMastery !== 'number' || st.forgeMastery < 0) {
    st.forgeMastery = 0;
  }
  if (!st.blueprints || typeof st.blueprints !== 'object') {
    st.blueprints = {};
  }
  if (!st.arrows || typeof st.arrows !== 'object') {
    st.arrows = { arrow_bodkin: 24 };
  }
  if (!st.activeArrow || typeof st.activeArrow !== 'string') {
    st.activeArrow = 'arrow_bodkin';
  }
  if (st.socketUnlocked === undefined) st.socketUnlocked = false;
  // Ore and boss shards are counted twice (material stock and HUD): older saves let the two drift apart, so bring them together
  if (st.matVer >= 2) for (const [k, id] of [['o', 'ironwood_ore'], ['fr', 'boss_shard']]) st[k] = st.mats[id] = Math.max(st[k] || 0, st.mats[id] || 0);
  if (!st.matVer || st.matVer < 2) {
    // Carry over any existing legacy stockpiles cleanly
    const map = [
      ['o', 'ironwood_ore'], ['wood', 'heartwood'], ['silk', 'gossamer_silk'],
      ['resin', 'amber_sap'], ['plate', 'briar_carapace'], ['spore', 'spore_cap'],
      ['wing', 'velvet_moth_wing'], ['fr', 'boss_shard'], ['dust', 'glow_pollen'],
      ['cord', 'resin_bound_cord'], ['moon', 'moon_crystal']
    ];
    for (const [oldK, newId] of map) {
      if ((st[oldK] || 0) > 0) st.mats[newId] = (st.mats[newId] || 0) + st[oldK];
    }
    st.matVer = 2;
  }
  return st;
}

function getMat(id) {
  if (id === 'gold') return S.g || 0;
  if (id === 'gems') return S.d || 0;
  if (!S.mats) S.mats = {};
  return S.mats[id] || 0;
}

function addMat(id, qty = 1) {
  if (qty <= 0) return;
  if (id === 'gold') { S.g += qty; return; }
  if (id === 'gems') { S.d += qty; return; }
  if (!S.mats) S.mats = {};
  S.mats[id] = (S.mats[id] || 0) + qty;
  // Keep legacy HUD ore/shard counters synced
  if (id === 'ironwood_ore') S.o = S.mats[id];
  if (id === 'boss_shard') S.fr = S.mats[id];
}

function hasMats(costMap) {
  for (const id in costMap) {
    if (getMat(id) < costMap[id]) return false;
  }
  return true;
}

function spendMats(costMap) {
  if (!hasMats(costMap)) return false;
  for (const id in costMap) {
    const n = costMap[id];
    if (id === 'gold') S.g -= n;
    else if (id === 'gems') S.d -= n;
    else {
      S.mats[id] = Math.max(0, (S.mats[id] || 0) - n);
      if (id === 'ironwood_ore') S.o = S.mats[id];
      if (id === 'boss_shard') S.fr = S.mats[id];
    }
  }
  return true;
}

function getHarvestBonus(eq = S.eq) {
  let bonus = 0;
  if (!Array.isArray(eq) || typeof resolveItemRecord !== 'function') return 0;
  for (const ref of eq) {
    if (ref == null || ref < 0) continue;
    const x = resolveItemRecord(ref);
    if (!x || x.isBroken) continue;
    if (x.passive && x.passive.harvest) bonus += x.passive.harvest;
    const aw = x.awakenTier >= 0 && AWAKEN_SKILLS[x.awaken]; // Forager aspect
    if (aw) bonus += (x.awakenTier >= 2 ? aw.master : x.awakenTier >= 1 ? aw.major : aw.minor).stats?.harvest || 0;
  }
  return bonus; // e.g., +1 extra prop mat & +10% rare drop chance per point
}

function rollRange(min, max) {
  return min + Math.floor(Math.random() * (max - min + 1));
}

function rollPropHarvest(propType, method = 'clean', harvestBonus = 0) {
  const tbl = PROP_HARVEST_TABLES[propType] || PROP_HARVEST_TABLES.log;
  const pool = tbl[method] || tbl.clean;
  const out = [];
  for (const entry of pool) {
    let qty = rollRange(entry.min, entry.max);
    if (harvestBonus > 0 && Math.random() < 0.45 + harvestBonus * 0.15) qty += Math.max(1, Math.floor(harvestBonus));
    out.push({ id: entry.id, qty });
  }
  return out;
}

function rollMonsterDrops(speciesType, isBoss = false, harvestBonus = 0) {
  const tbl = MONSTER_DROP_TABLES[speciesType] || {
    shared: { id: 'bramblewood_ore', min: 1, max: 2 },
    common: { id: 'ironwood_ore', chance: 0.7, min: 1, max: 1 },
    rares: []
  };
  const luckMult = 1 + harvestBonus * 0.15;
  const out = [];
  if (tbl.shared) {
    out.push({ id: tbl.shared.id, qty: rollRange(tbl.shared.min, tbl.shared.max) });
  }
  if (tbl.common && Math.random() < Math.min(1, tbl.common.chance * luckMult)) {
    out.push({ id: tbl.common.id, qty: rollRange(tbl.common.min, tbl.common.max) });
  }
  for (const r of (tbl.rares || [])) {
    if (Math.random() < Math.min(1, r.chance * luckMult)) {
      out.push({ id: r.id, qty: 1 });
    }
  }
  if (isBoss || tbl.bossShard) {
    out.push({ id: 'boss_shard', qty: 1 });
  }
  return out;
}

const TOTEM_DROP_POOL = ['totem_ember', 'totem_venom', 'totem_gale', 'totem_aegis', 'totem_vampiric', 'totem_forager'];

function rollEliteBonusDrops(hadBoss = false, isElite = false, stageNum = 0) {
  const out = [];
  if (hadBoss) {
    if (Math.random() < 0.65) {
      out.push({ id: TOTEM_DROP_POOL[Math.floor(Math.random() * TOTEM_DROP_POOL.length)], qty: 1 });
    }
    if (Math.random() < 0.55) out.push({ id: 'ward_scroll', qty: 1 });
    if (typeof S !== 'undefined' && (S.beltSlots || 2) < 5 && Math.random() < 0.25) {
      out.push({ id: 'belt_pouch_clasp', qty: 1 });
    }
  } else if (isElite) {
    if (Math.random() < 0.35) {
      out.push({ id: TOTEM_DROP_POOL[Math.floor(Math.random() * TOTEM_DROP_POOL.length)], qty: 1 });
    }
    if (Math.random() < 0.30) out.push({ id: 'ward_scroll', qty: 1 });
  } else if (stageNum >= 4 && Math.random() < 0.08) {
    out.push({ id: Math.random() < 0.5 ? 'ward_scroll' : 'totem_forager', qty: 1 });
  }
  return out;
}

function rollBattleArrowDrops(foes = []) {
  const hasSpineFoe = Array.isArray(foes) && foes.some(f => [6, 7, 15, 21].includes(f.type));
  if (!hasSpineFoe && Math.random() >= 0.28) return null;
  if (hasSpineFoe && foes.some(f => f.type === 21 || f.type === 6) && Math.random() < 0.45) {
    return { id: 'arrow_barbed', qty: rollRange(2, 4) };
  }
  return { id: 'arrow_bodkin', qty: rollRange(3, 6) };
}

const CRAFT_XP_THRESHOLDS = [0, 100, 260, 520, 900, 1450];
const FORGE_MASTERY_SP_COST = 2;

function breakthroughSpCost(nextRank) {
  return nextRank >= 4 ? 3 : 2; // 2 SP for Lv.1-3, 3 SP for Lv.4-5
}

function craftXpProgress(skillId) {
  if (!S.craftSkills) S.craftSkills = { metallurgy: 0, tailoring: 0, alchemy: 0, arcane: 0 };
  if (!S.craftXp) S.craftXp = { metallurgy: 0, tailoring: 0, alchemy: 0, arcane: 0 };
  const lv = Math.min(5, Math.max(0, S.craftSkills[skillId] || 0));
  const xp = S.craftXp[skillId] || 0;
  if (lv >= 5) return { lv: 5, xp, need: 0, pct: 1, halfReady: false, spCost: 0 };
  const need = CRAFT_XP_THRESHOLDS[lv + 1];
  const pct = Math.min(1, xp / Math.max(1, need));
  // The first rank costs SP only: at Lv.0 nothing can be made yet that would earn XP
  return { lv, xp, need, pct, halfReady: lv === 0 || pct >= 0.5, spCost: breakthroughSpCost(lv + 1) };
}

// Work at the bench also teaches the hero a little: about a third of the craft XP, never much at once
function forgeHeroXp(n) {
  if (typeof gainXp !== 'function') return;
  const xp = Math.max(4, Math.min(30, Math.round(n)));
  gainXp(xp);
  // told after the bench's own message has had its moment
  if (typeof toast === 'function') setTimeout(() => toast('+' + xp + ' EXP'), 1500);
}
function addCraftXp(skillId, amt, atBench = true) {
  if (!skillId || amt <= 0) return false;
  if (atBench) forgeHeroXp(amt * 0.35);
  if (typeof questDid === 'function') questDid('craft');
  if (!S.craftSkills) S.craftSkills = { metallurgy: 0, tailoring: 0, alchemy: 0, arcane: 0 };
  if (!S.craftXp) S.craftXp = { metallurgy: 0, tailoring: 0, alchemy: 0, arcane: 0 };
  let lv = S.craftSkills[skillId] || 0;
  if (lv >= 5) return false;
  S.craftXp[skillId] = (S.craftXp[skillId] || 0) + Math.round(amt);
  let leveled = false;
  while (lv < 5 && S.craftXp[skillId] >= CRAFT_XP_THRESHOLDS[lv + 1]) {
    S.craftXp[skillId] -= CRAFT_XP_THRESHOLDS[lv + 1];
    lv++;
    S.craftSkills[skillId] = lv;
    leveled = true;
    const sk = CRAFT_SKILLS.find(c => c.id === skillId);
    if (typeof chime === 'function') chime('loot');
    if (typeof toast === 'function') toast(`${sk ? sk.name : skillId} reached Lv.${lv}!`);
  }
  return leveled;
}

function canBreakthroughCraftSkill(skillId) {
  const prog = craftXpProgress(skillId);
  return prog.lv < 5 && prog.halfReady && (S.sp || 0) >= prog.spCost;
}

function learnCraftSkill(skillId) {
  const prog = craftXpProgress(skillId);
  if (prog.lv >= 5) { if (typeof toast === 'function') toast('Max profession rank reached'); return false; }
  if (!prog.halfReady) {
    const rem = Math.ceil(prog.need * 0.5 - prog.xp);
    return typeof toast === 'function' ? toast(`Earn ${rem} more Craft XP (50% bar) to unlock SP breakthrough`) : false;
  }
  if ((S.sp || 0) < prog.spCost) {
    { if (typeof toast === 'function') toast(`Need ${prog.spCost} SP for Lv.${prog.lv + 1} breakthrough`); return false; }
  }
  S.sp -= prog.spCost;
  S.craftSkills[skillId] = prog.lv + 1;
  S.craftXp[skillId] = 0;
  if (typeof save === 'function') save();
  if (typeof chime === 'function') chime('loot');
  const sk = CRAFT_SKILLS.find(c => c.id === skillId);
  if (typeof toast === 'function') toast(`${sk ? sk.name : skillId} Lv.${prog.lv + 1} breakthrough!`);
  if (typeof renderSmith === 'function' && page === 'smith') renderSmith();
  return true;
}

function maxEnhanceRankForMastery(masteryLv = (S.forgeMastery || 0)) {
  return Math.min(12, 2 + Math.max(0, Math.min(5, masteryLv)) * 2);
}

function learnForgeMastery() {
  const cur = S.forgeMastery || 0;
  if (cur >= 5) return typeof toast === 'function' ? toast('Forging Mastery is already at Grandmaster (Lv.5)') : false;
  if ((S.sp || 0) < FORGE_MASTERY_SP_COST) {
    { if (typeof toast === 'function') toast(`Need ${FORGE_MASTERY_SP_COST} SP for Forging Mastery Lv.${cur + 1}`); return false; }
  }
  S.sp -= FORGE_MASTERY_SP_COST;
  S.forgeMastery = cur + 1;
  if (typeof save === 'function') save();
  if (typeof chime === 'function') chime('loot');
  if (typeof toast === 'function') toast(`Forging Mastery Lv.${S.forgeMastery} unlocked! Max Gear Rank +${maxEnhanceRankForMastery(S.forgeMastery)}`);
  if (typeof renderSmith === 'function' && page === 'smith') renderSmith();
  return true;
}

function craftTierAllowed(profId) {
  const lv = (S.craftSkills && S.craftSkills[profId]) || 0;
  return lv - 1; // Lv.0 -> -1 (none), Lv.1 -> 0 (Common), Lv.2 -> 1 (Rare), Lv.3 -> 2 (Epic), Lv.4 -> 3 (Legendary), Lv.5 -> 4 (Astral)
}

function enhanceStoneForRank(u) {
  if (u < 4) return { id: 'whetstone', qty: 1 + u, gold: 70 * (1 + u) };
  if (u < 8) return { id: 'sunstone', qty: 3 + (u - 4) * 2, gold: 150 * (1 + u) }; // 3, 5, 7, 9
  return { id: 'astral_core', qty: 2 + (u - 8), gold: 240 * (1 + u) };
}

// ============================================================================
// STEP 2C: CONSUMABLES & TACTICAL BELT (Starts with 2 Slots · Expandable to 5)
// ============================================================================
const CONSUMABLE_CATALOG = [];
const CONS_BY_ID = Object.create(null);

function registerConsumable(def) {
  const rec = {
    ...def, // pct, amt, once, outside, gems, daily (see 03g-energy-and-potions.js)
    idx: CONSUMABLE_CATALOG.length,
    id: def.id,
    name: def.name,
    short: def.short || def.name.split(' ')[0],
    glyph: def.glyph || '🧪',
    col: def.col || '#7fff99',
    price: def.price ?? 60,
    effect: def.effect,
    desc: def.desc || ''
  };
  CONSUMABLE_CATALOG.push(rec);
  CONS_BY_ID[rec.id] = rec;
  return rec;
}

[
  { id:'cons_heal_s',   name:'Healing Tonic',  short:'Heal',    glyph:'🧪', col:'#6ef28c', price:60,  effect:'heal',     desc:'Restores 25% max HP (min 38 HP). Usable once per turn.' },
  { id:'cons_sp_s',     name:'Stamina Dew',    short:'SP Dew',  glyph:'💧', col:'#6ce4ff', price:65,  effect:'sp',       desc:'Restores +35 SP immediately for movement or skills.' },
  { id:'cons_antidote', name:'Briar Antidote', short:'Cleanse', glyph:'🌿', col:'#9eff7a', price:55,  effect:'antidote', desc:'Cleanses Poison, Scorch, Wither & Frailty and restores +15 HP.' },
  { id:'cons_rage',     name:'Rage Draught',   short:'Rage',    glyph:'🔥', col:'#ff9d3b', price:90,  effect:'rage',     desc:'Surges +35 Rage toward your Ultimate ability.' },
  { id:'cons_shield',   name:'Ironbark Flask', short:'Shield',  glyph:'🛡', col:'#ffd666', price:85,  effect:'shield',   desc:'Grants +32 Shield immediately to absorb incoming damage.' },
  { id:'cons_crit',     name:'Hawkeye Oil',    short:'Crit+',   glyph:'🎯', col:'#ffe45e', price:110, effect:'crit',     desc:'Grants +25% Crit Chance for your next attack this turn.' },
  { id:'cons_repair_kit', name:'Field Repair Kit', short:'Repair', glyph:'🔧', col:'#e0b060', price:95, effect:'repair', desc:'Restores +35% durability to all worn equipped gear outside battle.' }
].forEach(registerConsumable);

const BREW_RECIPES = [
  { id:'brew_heal',     outId:'cons_heal_s',   qty:2, reqAlchemy:0, gold:20, inputs:{ spring_dew:2, wild_clover:2 } },
  { id:'brew_sp',       outId:'cons_sp_s',     qty:2, reqAlchemy:1, gold:25, inputs:{ distilled_dew:1, crystal_dewdrop:1 } },
  { id:'brew_antidote', outId:'cons_antidote', qty:2, reqAlchemy:1, gold:25, inputs:{ bitter_root:2, venom_sap:1 } },
  { id:'brew_shield',   outId:'cons_shield',   qty:2, reqAlchemy:2, gold:35, inputs:{ distilled_dew:1, briar_carapace:2 } },
  { id:'brew_rage',     outId:'cons_rage',     qty:2, reqAlchemy:2, gold:40, inputs:{ ember_powder:1, amber_sap:2 } },
  { id:'brew_crit',     outId:'cons_crit',     qty:2, reqAlchemy:3, gold:50, inputs:{ glow_pollen:2, venom_extract:1 } },
  { id:'brew_repair',   outId:'cons_repair_kit', qty:1, reqAlchemy:1, gold:35, inputs:{ ironwood_ore:2, woven_sinew:2, amber_sap:1 } }
];

function migrateBeltState(st) {
  if (!st.cons || typeof st.cons !== 'object') st.cons = {};
  if (!st.beltSlots || st.beltSlots < 2) st.beltSlots = 2;
  if (!Array.isArray(st.belt)) st.belt = ['cons_heal_s', null];
  while (st.belt.length < st.beltSlots) st.belt.push(null);
  if (st.belt.length > st.beltSlots) st.belt.length = st.beltSlots;
  if (!st.beltVer || st.beltVer < 2) {
    if ((st.potions || 0) > 0 && !(st.cons.cons_heal_s > 0)) {
      st.cons.cons_heal_s = st.potions;
    }
    st.beltVer = 2;
  }
  st.potions = st.cons.cons_heal_s || 0;
  return st;
}

function getCons(id) {
  if (!S.cons) S.cons = {};
  return S.cons[id] || 0;
}

function addCons(id, qty = 1) {
  if (!S.cons) S.cons = {};
  S.cons[id] = Math.max(0, (S.cons[id] || 0) + qty);
  if (id === 'cons_heal_s') S.potions = S.cons[id];
}

function equipBeltSlot(slotIdx, consId) {
  migrateBeltState(S);
  if (slotIdx < 0 || slotIdx >= S.beltSlots) return false;
  if (consId && (!CONS_BY_ID[consId] || CONS_BY_ID[consId].outside)) return false;
  // Toggle off if already in that exact slot; otherwise move/place cleanly
  if (S.belt[slotIdx] === consId) S.belt[slotIdx] = null;
  else {
    for (let j = 0; j < S.belt.length; j++) if (S.belt[j] === consId) S.belt[j] = null;
    S.belt[slotIdx] = consId;
  }
  if (typeof save === 'function') save();
  if (typeof drawBag === 'function' && page === 'inventory') drawBag();
  return true;
}

function expandBeltSlots() {
  migrateBeltState(S);
  if (S.beltSlots >= 5) { if (typeof toast === 'function') toast('Tactical Belt is at max 5 slots'); return false; }
  const goldCost = 400 * S.beltSlots;
  if (!spendMats({ belt_pouch_clasp: 1, gold: goldCost })) {
    { if (typeof toast === 'function') toast(`Need 1 Belt Pouch Clasp + ${goldCost} Gold`); return false; }
  }
  S.beltSlots++;
  S.belt.push(null);
  if (typeof save === 'function') save();
  if (typeof chime === 'function') chime('loot');
  if (typeof toast === 'function') toast(`Tactical Belt expanded to ${S.beltSlots} slots!`);
  if (typeof drawBag === 'function' && page === 'inventory') drawBag();
  return true;
}

function buyConsumable(consId) {
  const c = CONS_BY_ID[consId];
  if (!c) return false;
  if (!consBuy(c)) return false;
  if (typeof toast === 'function') toast('Bought ' + c.name);
  if (typeof drawBag === 'function' && page === 'inventory') drawBag();
  return true;
}

function brewConsumable(idx) {
  const r = BREW_RECIPES[idx];
  if (!r) return false;
  const alch = (S.craftSkills && S.craftSkills.alchemy) || 0;
  if (alch < r.reqAlchemy) { if (typeof toast === 'function') toast('Requires Alchemy Lv.' + r.reqAlchemy); return false; }
  if (!spendMats({ ...r.inputs, gold: r.gold })) { if (typeof toast === 'function') toast('Missing ingredients or gold'); return false; }
  addCons(r.outId, r.qty);
  addCraftXp('alchemy', 18 + r.reqAlchemy * 10);
  if (typeof save === 'function') save();
  if (typeof chime === 'function') chime('loot');
  const c = CONS_BY_ID[r.outId];
  if (typeof toast === 'function') toast(`Brewed ${c?.name || r.outId} ×${r.qty}`);
  if (typeof renderSmith === 'function' && page === 'smith') renderSmith();
  return true;
}

// ============================================================================
// STEP 3A: BOW ARROW RESERVE, ELEMENTAL ARROWS & QUIVER CAPACITY
// ============================================================================
const ARROW_FALLBACK = {
  id: 'arrow_twig',
  name: 'Crude Twig Arrows',
  short: 'Twig',
  rar: 0,
  glyph: '🪵',
  col: '#9e8870',
  dmgMult: 0.50,     // -50% damage when quiver is empty
  wearMult: 2,       // 2x bow frame wear
  pierce: 0,
  critBonus: 0,
  critDmgBonus: 0,
  status: null,
  infinite: true,
  desc: 'Makeshift fallback shafts when out of arrows (-50% DMG, 2× bow durability wear).'
};

const ARROW_CATALOG = [
  { id:'arrow_bodkin', name:'Bodkin Arrows',       short:'Bodkin', rar:0, glyph:'🏹', col:'#d8c29d', reqBlueprint:false, dmgMult:1.00, wearMult:1, pierce:8,  critBonus:0,  critDmgBonus:0,  status:null,     desc:'Balanced iron-tipped arrows. Full bow damage, +8% Armor Pierce, normal wear.' },
  { id:'arrow_barbed', name:'Barbed Burr Arrows',  short:'Barbed', rar:1, glyph:'🌵', col:'#5fb8ff', reqBlueprint:true,  dmgMult:1.10, wearMult:1, pierce:4,  critBonus:6,  critDmgBonus:8,  status:'bleed',  desc:'Hooked burr shafts (+10% DMG, +6% Crit, causes bleeding wound).' },
  { id:'arrow_venom',  name:'Venom-Tipped Arrows', short:'Venom',  rar:2, glyph:'☠',  col:'#7ef056', reqBlueprint:true,  dmgMult:1.08, wearMult:1, pierce:0,  critBonus:2,  critDmgBonus:0,  status:'poison', desc:'Toxin-coated shafts (+8% DMG, inflicts Poison on hit).' },
  { id:'arrow_ember',  name:'Ember-Fletched Arrows',short:'Ember', rar:2, glyph:'🔥', col:'#ff853b', reqBlueprint:true,  dmgMult:1.12, wearMult:1, pierce:0,  critBonus:0,  critDmgBonus:6,  status:'scorch', desc:'Incendiary arrowheads (+12% DMG, inflicts Scorch & small ember splash).' },
  { id:'arrow_frost',  name:'Rime-Tipped Arrows',  short:'Frost',  rar:2, glyph:'❄',  col:'#7ae8ff', reqBlueprint:true,  dmgMult:1.08, wearMult:1, pierce:6,  critBonus:4,  critDmgBonus:12, status:'slow',   desc:'Crystallized rime tips (+8% DMG, +12% Crit DMG, inflicts Chill/Slow).' },
  { id:'arrow_astral', name:'Astral-Shaft Arrows', short:'Astral', rar:4, glyph:'✦',  col:'#ffd653', reqBlueprint:true,  dmgMult:1.22, wearMult:1, pierce:18, critBonus:15, critDmgBonus:15, status:'astral', desc:'Star-forged shafts (+22% DMG, +15% Crit, 18% Armor Pierce).' }
];
const ARROW_BY_ID = Object.create(null);
ARROW_CATALOG.forEach(a => { ARROW_BY_ID[a.id] = a; });

// Elemental/effect arrows are intentionally ingredient-heavy (modest gold, rich monster/refined mats)
const ARROW_RECIPES = [
  { id:'rec_arrow_bodkin', outId:'arrow_bodkin', qty:12, prof:'tailoring', reqRank:0, gold:15, inputs:{ heartwood:2, wasp_stinger:2 } },
  { id:'rec_arrow_barbed', outId:'arrow_barbed', qty:10, prof:'tailoring', reqRank:1, gold:20, inputs:{ heartwood:3, barbed_burr_spine:4, woven_sinew:2 } },
  { id:'rec_arrow_venom',  outId:'arrow_venom',  qty:8,  prof:'alchemy',   reqRank:2, gold:25, inputs:{ heartwood:3, wasp_stinger:3, venom_extract:2, wasp_venom_sac:2 } },
  { id:'rec_arrow_ember',  outId:'arrow_ember',  qty:8,  prof:'alchemy',   reqRank:3, gold:25, inputs:{ heartwood:3, cinder_charcoal:4, ember_powder:2, ember_dust:2 } },
  { id:'rec_arrow_frost',  outId:'arrow_frost',  qty:8,  prof:'arcane',    reqRank:2, gold:30, inputs:{ heartwood:3, rime_dew:4, crystal_dewdrop:2, runic_dust:1 } },
  { id:'rec_arrow_astral', outId:'arrow_astral', qty:6,  prof:'arcane',    reqRank:4, gold:45, inputs:{ sun_forged_bar:1, moon_crystal:1, runic_dust:2, velvet_moth_wing:2 } }
];

function getQuiverCapacity(eq = S.eq) {
  let base = 18;
  if (Array.isArray(eq) && eq[1] >= 0 && typeof resolveItemRecord === 'function') {
    const off = resolveItemRecord(eq[1]);
    if (off && off.subType === 'quiver') {
      base = [24, 32, 42, 52, 64][off.tier || 0] || 24;
    }
  }
  return base;
}

function getArrows(id) {
  if (!S.arrows) S.arrows = {};
  return S.arrows[id] || 0;
}

function getTotalArrows() {
  if (!S.arrows) return 0;
  let tot = 0;
  for (const a of ARROW_CATALOG) tot += (S.arrows[a.id] || 0);
  return tot;
}

function addArrows(id, qty = 1) {
  if (!ARROW_BY_ID[id]) return 0;
  if (!S.arrows) S.arrows = {};
  S.arrows[id] = Math.max(0, (S.arrows[id] || 0) + qty);
  return S.arrows[id];
}

function getActiveArrowType() {
  const id = S.activeArrow || 'arrow_bodkin';
  if (ARROW_BY_ID[id] && getArrows(id) > 0) return ARROW_BY_ID[id];
  // Auto-select any stocked arrow type before falling back to Crude Twig Arrows
  for (const a of ARROW_CATALOG) {
    if (getArrows(a.id) > 0) {
      S.activeArrow = a.id;
      return a;
    }
  }
  return ARROW_FALLBACK;
}

function setActiveArrowType(id) {
  if (id === ARROW_FALLBACK.id) {
    S.activeArrow = id;
    if (typeof save === 'function') save();
    return true;
  }
  if (!ARROW_BY_ID[id] || getArrows(id) <= 0) return false;
  S.activeArrow = id;
  if (typeof save === 'function') save();
  return true;
}

function consumeArrow() {
  const active = getActiveArrowType();
  if (active.infinite) return active;
  addArrows(active.id, -1);
  return active;
}

function canCraftArrows(idx) {
  const r = ARROW_RECIPES[idx];
  if (!r) return { ok: false, reason: 'Invalid recipe' };
  const a = ARROW_BY_ID[r.outId];
  if (a && a.reqBlueprint && !hasBlueprint(a.id)) {
    return { ok: false, reason: 'Blueprint required' };
  }
  const profLv = (S.craftSkills && S.craftSkills[r.prof]) || 0;
  if (profLv < r.reqRank) {
    return { ok: false, reason: `Requires ${CRAFT_SKILLS.find(c => c.id === r.prof)?.name || r.prof} Lv.${r.reqRank}` };
  }
  if (!hasMats({ ...r.inputs, gold: r.gold })) {
    return { ok: false, reason: 'Missing ingredients' };
  }
  return { ok: true, reason: '' };
}

function craftArrows(idx) {
  const r = ARROW_RECIPES[idx];
  const chk = canCraftArrows(idx);
  if (!chk.ok) { if (typeof toast === 'function') toast(chk.reason); return false; }
  spendMats({ ...r.inputs, gold: r.gold });
  addArrows(r.outId, r.qty);
  addCraftXp(r.prof, 16 + r.reqRank * 10);
  if (typeof save === 'function') save();
  if (typeof chime === 'function') chime('metal');
  const a = ARROW_BY_ID[r.outId];
  if (typeof toast === 'function') toast(`Fletched ${a?.name || r.outId} ×${r.qty}`);
  if (typeof renderSmith === 'function' && page === 'smith') renderSmith();
  return true;
}

// ============================================================================
// STEP 3A: ENHANCED GEAR AWAKENING SKILLS (+4 / +8 / +12) & FORGE TOTEMS
// ============================================================================
const AWAKEN_SKILLS = {
  ember: {
    key: 'ember', name: 'Ember Aspect', totemId: 'totem_ember', col: '#ff853b', icon: '🔥',
    minor:  { label: 'Kindled Edge (+4)',  desc: '+6% ATK', stats: { pctAtk: 6 } },
    major:  { label: 'Cinder Burst (+8)',  desc: 'Crits ignite target with Scorch', activeId: 'awaken_ember_t1' },
    master: { label: 'Solar Nova (+12)',   desc: 'Crits ignite + 25% ember splash', activeId: 'awaken_ember_t2' }
  },
  venom: {
    key: 'venom', name: 'Venom Aspect', totemId: 'totem_venom', col: '#7ef056', icon: '☠',
    minor:  { label: 'Barbed Coating (+4)', desc: '+6% Crit Chance', stats: { cc: 6 } },
    major:  { label: 'Venomous Edge (+8)',  desc: '35% chance to Poison on hit', activeId: 'awaken_venom_t1' },
    master: { label: 'Plaguefang (+12)',    desc: '55% Poison + 15% bonus DMG vs poisoned', activeId: 'awaken_venom_t2' }
  },
  gale: {
    key: 'gale', name: 'Gale Aspect', totemId: 'totem_gale', col: '#6ce8ff', icon: '🍃',
    minor:  { label: 'Featherlight (+4)',  desc: '+4 AGI, +10 Max SP', stats: { agi: 4, sta: 10 } },
    major:  { label: 'Gale Step (+8)',     desc: '+12 SP on crit or kill', activeId: 'awaken_gale_t1' },
    master: { label: 'Tempest Stride (+12)', desc: '+20 SP & +10% Crit DMG on crit/kill', activeId: 'awaken_gale_t2' }
  },
  aegis: {
    key: 'aegis', name: 'Aegis Aspect', totemId: 'totem_aegis', col: '#ffd45c', icon: '🛡',
    minor:  { label: 'Ironbark Plate (+4)', desc: '+6 DEF, +25 Max HP', stats: { def: 6, hp: 25 } },
    major:  { label: 'Briar Aegis (+8)',    desc: '+12 Shield & 12% thorns reflect when hit', activeId: 'awaken_aegis_t1' },
    master: { label: 'Bastion of Thorns (+12)', desc: '+22 Shield & 22% thorns reflect', activeId: 'awaken_aegis_t2' }
  },
  vampiric: {
    key: 'vampiric', name: 'Vampiric Aspect', totemId: 'totem_vampiric', col: '#e6557a', icon: '🩸',
    minor:  { label: 'Sanguine Bond (+4)',  desc: '+5% ATK, +20 Max HP', stats: { pctAtk: 5, hp: 20 } },
    major:  { label: 'Blood Siphon (+8)',   desc: 'Heal 8% of attack damage dealt', activeId: 'awaken_vampiric_t1' },
    master: { label: 'Crimson Harvest (+12)', desc: 'Heal 14% DMG + 8 Shield on crit', activeId: 'awaken_vampiric_t2' }
  },
  forager: {
    key: 'forager', name: 'Forager Aspect', totemId: 'totem_forager', col: '#8de87a', icon: '🌿',
    minor:  { label: 'Sturdy Craft (+4)',    desc: '+1 Harvest Yield, -25% durability wear', stats: { harvest: 1, wearReduce: 0.25 } },
    major:  { label: 'Master Scavenger (+8)', desc: '+2 Harvest Yield, -35% wear', stats: { harvest: 2, wearReduce: 0.35 }, activeId: 'awaken_forager_t1' },
    master: { label: 'Gilded Harvester (+12)', desc: '+3 Harvest Yield, -50% wear', stats: { harvest: 3, wearReduce: 0.50 }, activeId: 'awaken_forager_t2' }
  }
};

const TOTEM_RECIPES = [
  { id:'rec_totem_ember',    outId:'totem_ember',    qty:1, prof:'arcane',     reqRank:2, gold:90,  inputs:{ ember_powder:2, runic_dust:2, volatile_amber:1 } },
  { id:'rec_totem_venom',    outId:'totem_venom',    qty:1, prof:'alchemy',    reqRank:2, gold:90,  inputs:{ venom_extract:2, wasp_venom_sac:2, amber_sap:2 } },
  { id:'rec_totem_gale',     outId:'totem_gale',     qty:1, prof:'tailoring',  reqRank:2, gold:90,  inputs:{ glow_silk_bolt:1, velvet_moth_wing:2, resin_bound_cord:2 } },
  { id:'rec_totem_aegis',    outId:'totem_aegis',    qty:1, prof:'metallurgy', reqRank:2, gold:90,  inputs:{ tempered_alloy:2, moss_iron_core:2, briar_carapace:2 } },
  { id:'rec_totem_vampiric', outId:'totem_vampiric', qty:1, prof:'arcane',     reqRank:3, gold:150, inputs:{ soul_shard:1, weaver_fang:2, runic_dust:2 } },
  { id:'rec_totem_forager',  outId:'totem_forager',  qty:1, prof:'tailoring',  reqRank:1, gold:65,  inputs:{ resin_bound_cord:2, lantern_glass:2, wild_clover:3 } }
];

function craftTotem(idx) {
  const r = TOTEM_RECIPES[idx];
  if (!r) return false;
  const lv = (S.craftSkills && S.craftSkills[r.prof]) || 0;
  if (lv < r.reqRank) { if (typeof toast === 'function') toast(`Requires ${r.prof} Lv.${r.reqRank}`); return false; }
  if (!spendMats({ ...r.inputs, gold: r.gold })) { if (typeof toast === 'function') toast('Missing ingredients or gold'); return false; }
  addMat(r.outId, r.qty);
  addCraftXp(r.prof, 30 + r.reqRank * 14);
  if (typeof save === 'function') save();
  if (typeof chime === 'function') chime('loot');
  const m = MAT_BY_ID[r.outId];
  if (typeof toast === 'function') toast(`Crafted ${m?.name || r.outId}!`);
  if (typeof renderSmith === 'function' && page === 'smith') renderSmith();
  return true;
}

function imprintTotem(uid, key) {
  const aw = AWAKEN_SKILLS[key];
  const inst = typeof getInstance === 'function' ? getInstance(uid) : null;
  if (!aw || !inst) return false;
  if ((inst.u || 0) < 4) { if (typeof toast === 'function') toast('Gear must be at least +4 to awaken with a Totem'); return false; }
  const goldCost = 80 + (inst.u || 4) * 20;
  if (!spendMats({ [aw.totemId]: 1, gold: goldCost })) {
    const m = MAT_BY_ID[aw.totemId];
    { if (typeof toast === 'function') toast(`Need 1 ${m?.name || aw.totemId} + ${goldCost} Gold`); return false; }
  }
  inst.awaken = key;
  addCraftXp('arcane', 35);
  if (typeof save === 'function') save();
  if (typeof chime === 'function') chime('loot');
  if (typeof toast === 'function') toast(`Imprinted ${aw.name}!`);
  if (typeof renderSmith === 'function' && page === 'smith') renderSmith();
  return true;
}

// ============================================================================
// STEP 3A: STRICT BLUEPRINT REGISTRY & ELEVATED 3-PART GEAR RECIPES
// ============================================================================
function hasBlueprint(id) {
  if (!id || !S.blueprints) return false;
  return !!S.blueprints[id];
}

function unlockBlueprint(id, silent = false) {
  if (!id) return false;
  if (!S.blueprints) S.blueprints = {};
  if (S.blueprints[id]) return false;
  S.blueprints[id] = 1;
  if (typeof save === 'function') save();
  if (!silent && typeof toast === 'function') {
    const nm = (typeof ITEM_BY_ID !== 'undefined' && ITEM_BY_ID[id]?.name) || ARROW_BY_ID[id]?.name || id;
    toast(`Blueprint unlocked: ${nm}!`);
  }
  return true;
}

// Gear that has a page in the workshop; drops and chest finds are not craftable
const BLUEPRINT_SOURCES = ['craft', 'market', 'boss'];

function rollBlueprintDrop(maxTier = 1, includeArrows = true) {
  const pool = [];
  if (typeof ITEM_CATALOG !== 'undefined') {
    for (const c of ITEM_CATALOG) {
      if (c.tier <= maxTier && BLUEPRINT_SOURCES.includes(c.source) && !hasBlueprint(c.id)) pool.push(c.id);
    }
  }
  if (includeArrows) {
    for (const a of ARROW_CATALOG) {
      if (a.reqBlueprint && a.rar <= maxTier && !hasBlueprint(a.id)) pool.push(a.id);
    }
  }
  if (!pool.length) return null;
  return pool[Math.floor(Math.random() * pool.length)];
}

function gearProfession(def) {
  if (!def) return 'metallurgy';
  if (def.slot === 0) {
    if (['shortbow','longbow','crossbow','boomerang'].includes(def.subType)) return 'tailoring';
    if (['warhammer','maul','battleaxe','cannon','mortar','clockwork','grenade','sling'].includes(def.subType)) return 'metallurgy';
    return 'arcane';
  }
  if (def.slot === 1) {
    if (def.subType === 'quiver') return 'tailoring';
    if (def.subType === 'shield') return 'metallurgy';
    return 'arcane'; // totem & summoner relics
  }
  if (def.slot === 2) return 'metallurgy'; // helmets
  if (def.slot === 3 || def.slot >= 8) return 'arcane'; // masks & jewelry
  if (def.slot === 7) return 'tailoring'; // cloaks & wings
  // Body (4), Gloves (5), Boots (6): match armor weight by classes
  if (Array.isArray(def.classes) && def.classes.every(c => c === 2 || c === 4)) return 'metallurgy';
  if (Array.isArray(def.classes) && def.classes.every(c => c === 1 || c === 3 || c === 5)) return 'arcane';
  return 'tailoring';
}

function getGearRecipe(defOrCid) {
  const def = typeof defOrCid === 'string'
    ? (typeof ITEM_BY_ID !== 'undefined' ? ITEM_BY_ID[defOrCid] : null)
    : (typeof defOrCid === 'object' ? defOrCid : (typeof ITEM_CATALOG !== 'undefined' ? ITEM_CATALOG[defOrCid] : null));
  if (!def) return null;
  const t = Math.max(0, Math.min(4, def.tier || 0));
  const prof = gearProfession(def);
  const reqRank = t + 1; // Lv.1 Common, Lv.2 Rare, Lv.3 Epic, Lv.4 Legendary, Lv.5 Astral
  const gold = [60, 180, 420, 950, 2200][t];
  const inputs = {};

  // Part 1: Refined Core (or base core for Tier 0 Common)
  if (prof === 'metallurgy') {
    if (t === 0) inputs.ironwood_ore = 4;
    else if (t === 1) inputs.tempered_alloy = 2;
    else if (t === 2) inputs.tempered_alloy = 4;
    else if (t === 3) inputs.sun_forged_bar = 3;
    else inputs.astral_prism = 2;
  } else if (prof === 'tailoring') {
    if (t === 0) inputs.heartwood = 4;
    else if (t === 1) inputs.resin_bound_cord = 2;
    else if (t === 2) inputs.glow_silk_bolt = 2;
    else if (t === 3) inputs.shadow_weave_cloth = 2;
    else { inputs.shadow_weave_cloth = 2; inputs.moon_crystal = 1; }
  } else {
    if (t === 0) inputs.gossamer_silk = 4;
    else if (t === 1) inputs.glow_pollen = 3;
    else if (t === 2) inputs.runic_dust = 3;
    else if (t === 3) inputs.soul_shard = 2;
    else inputs.moon_crystal = 2;
  }

  // Part 2: Thematic Monster Anatomy Drop (archetype & slot-matched so every anatomy drop has a purpose)
  const clsArr = Array.isArray(def.classes) ? def.classes : [];
  let mPool;
  if (def.slot === 0) {
    if (['shortbow', 'longbow', 'crossbow', 'boomerang'].includes(def.subType)) {
      mPool = ['wasp_stinger', 'barbed_burr_spine', 'velvet_moth_wing', 'royal_honeycore', 'mossback_heartstone'];
    } else if (['cannon', 'mortar', 'clockwork', 'grenade', 'sling'].includes(def.subType)) {
      mPool = ['acorn_shell', 'sticky_sap_glob', 'volatile_amber', 'ancient_bark', 'mossback_heartstone'];
    } else if (['warhammer', 'maul', 'battleaxe'].includes(def.subType)) {
      mPool = ['briar_carapace', 'ironcurl_plate', 'moss_iron_core', 'ancient_bark', 'mossback_heartstone'];
    } else if (clsArr.includes(3)) {
      mPool = ['dew_carapace', 'crystal_dewdrop', 'biolume_gland', 'royal_honeycore', 'mossback_heartstone'];
    } else if (clsArr.includes(5)) {
      mPool = ['hex_silk_thread', 'weaver_fang', 'void_silk', 'brood_amber', 'mossback_heartstone'];
    } else {
      mPool = ['spore_cap', 'biolume_gland', 'weaver_fang', 'brood_amber', 'mossback_heartstone'];
    }
  } else if (def.slot === 1) {
    if (def.subType === 'quiver') {
      mPool = ['barbed_burr_spine', 'wasp_venom_sac', 'velvet_moth_wing', 'brood_amber', 'mossback_heartstone'];
    } else if (def.subType === 'shield') {
      mPool = ['briar_carapace', 'ironcurl_plate', 'moss_iron_core', 'ancient_bark', 'mossback_heartstone'];
    } else {
      mPool = ['hive_wax', 'crystal_dewdrop', 'royal_honeycore', 'brood_amber', 'mossback_heartstone'];
    }
  } else if (def.slot === 7) {
    mPool = ['moth_dust', 'velvet_moth_wing', 'void_silk', 'royal_honeycore', 'mossback_heartstone'];
  } else if (def.slot === 3 || def.slot >= 8) {
    mPool = ['moth_dust', 'wasp_venom_sac', 'crystal_dewdrop', 'brood_amber', 'mossback_heartstone'];
  } else if (prof === 'metallurgy') {
    mPool = ['briar_carapace', 'ironcurl_plate', 'moss_iron_core', 'ancient_bark', 'mossback_heartstone'];
  } else if (prof === 'tailoring') {
    mPool = ['dew_carapace', 'acorn_shell', 'velvet_moth_wing', 'royal_honeycore', 'mossback_heartstone'];
  } else {
    mPool = ['hex_silk_thread', 'biolume_gland', 'weaver_fang', 'void_silk', 'mossback_heartstone'];
  }
  const mId = mPool[t];
  inputs[mId] = (inputs[mId] || 0) + [3, 3, 3, 2, 2][t];

  // Part 3: Prop Harvest / Catalyst (+ Boss Shard for Legendary/Astral)
  const propByProfTier = {
    metallurgy: ['copper_shard',  'cinder_charcoal', 'ember_dust',    'volatile_amber', 'sunstone'],
    tailoring:  ['woven_sinew',   'amber_sap',       'lantern_glass', 'rime_dew',       'sunstone'],
    arcane:     ['spring_dew',    'lantern_glass',   'rime_dew',      'void_silk',      'astral_core']
  };
  const pId = propByProfTier[prof][t];
  inputs[pId] = (inputs[pId] || 0) + [2, 3, 3, 2, 2][t];

  if (t >= 3) {
    inputs.boss_shard = (inputs.boss_shard || 0) + (t === 4 ? 3 : 1);
  }

  return { itemId: def.id, cid: def.cid, name: def.name, tier: t, prof, reqRank, gold, inputs };
}

function canCraftGear(defOrCid) {
  const rec = getGearRecipe(defOrCid);
  if (!rec) return { ok: false, reason: 'Invalid recipe' };
  if (!hasBlueprint(rec.itemId)) return { ok: false, reason: 'Blueprint required' };
  const lv = (S.craftSkills && S.craftSkills[rec.prof]) || 0;
  if (lv < rec.reqRank) {
    const sk = CRAFT_SKILLS.find(c => c.id === rec.prof);
    return { ok: false, reason: `Requires ${sk ? sk.name : rec.prof} Lv.${rec.reqRank}` };
  }
  if (!hasMats({ ...rec.inputs, gold: rec.gold })) {
    return { ok: false, reason: 'Missing ingredients or gold' };
  }
  return { ok: true, reason: '' };
}

function craftGear(defOrCid) {
  const rec = getGearRecipe(defOrCid);
  const chk = canCraftGear(defOrCid);
  if (!chk.ok) { if (typeof toast === 'function') toast(chk.reason); return false; }
  spendMats({ ...rec.inputs, gold: rec.gold });
  const uid = typeof grantItem === 'function' ? grantItem(rec.itemId) : -1;
  addCraftXp(rec.prof, 35 + rec.tier * 30);
  if (typeof save === 'function') save();
  if (typeof chime === 'function') chime('metal');
  if (typeof toast === 'function') toast(`Crafted ${rec.name}!`);
  if (typeof renderSmith === 'function' && page === 'smith') renderSmith();
  return uid;
}

// ============================================================================
// ADDING RECIPES LATER
// One call is enough. The recipe then shows up by itself in the right place (Refine, Totems, Brew or Arrows), in the list of
// what each craft rank opens, and with a "New" mark until the player has looked at it.
//
//   registerRecipe({ kind:'brew', qty:2, rank:2, gold:45, inputs:{ spring_dew:3, amber_sap:1 },
//     out:{ id:'cons_frost', name:'Frost Tonic', price:95, effect:'shield', desc:'...', icon:'images/icons/frost_tonic.webp' } })
//
//   kind   'refine' | 'totem' | 'brew' | 'arrow'
//   out    the id of a material, potion or arrow the game knows, or a full description of a new one ("icon" = its own picture)
//   prof   metallurgy | tailoring | alchemy | arcane (potions are always alchemy)
//
// Gear needs no recipe at all: every piece added with registerItem or registerArmorSet gets one from its slot and tier.
// ============================================================================
function registerRecipe(def) {
  const lists = { refine: REFINED_RECIPES, totem: TOTEM_RECIPES, brew: BREW_RECIPES, arrow: ARROW_RECIPES };
  const list = lists[def.kind], bad = why => { console.warn('[Bramblebound] recipe skipped:', why, def); return null; };
  if (!list) return bad('unknown kind "' + def.kind + '"');
  const isNew = def.out && typeof def.out === 'object', outId = isNew ? def.out.id : def.out;
  if (!outId) return bad('no product');
  const known = () => def.kind === 'brew' ? CONS_BY_ID[outId] : def.kind === 'arrow' ? ARROW_BY_ID[outId] : MAT_BY_ID[outId];
  const missing = Object.keys(def.inputs || {}).filter(k => !MAT_BY_ID[k]);
  if (!Object.keys(def.inputs || {}).length) return bad('no ingredients');
  if (missing.length) return bad('unknown ingredients: ' + missing.join(', '));
  if (def.kind !== 'brew' && !CRAFT_SKILLS.some(c => c.id === def.prof)) return bad('unknown craft "' + def.prof + '"');
  if (isNew && !known()) {
    if (def.kind === 'brew') registerConsumable(def.out);
    else if (def.kind === 'arrow') { const a = { rar: 1, glyph: '➶', col: '#d8c29d', reqBlueprint: false, dmgMult: 1, wearMult: 1, pierce: 0, critBonus: 0, critDmgBonus: 0, status: null, ...def.out }; ARROW_CATALOG.push(a); ARROW_BY_ID[a.id] = a; }
    else registerMaterial({ cat: def.kind === 'totem' ? 'totem' : 'refined', ...def.out });
    if (def.out.icon) ICON_ATLAS[outId] = [ICON_SHEETS.push([def.out.icon, 1, 1]) - 1, 0, 0];
  }
  if (!known()) return bad('unknown product "' + outId + '"');
  const id = def.id || 'rec_' + outId, rank = Math.max(0, Math.min(5, def.rank || 0));
  const rec = { id, outId, qty: def.qty || 1, gold: def.gold || 0, inputs: { ...def.inputs } };
  if (def.kind === 'refine') Object.assign(rec, { skill: def.prof, reqRank: rank });
  else if (def.kind === 'brew') rec.reqAlchemy = rank;
  else Object.assign(rec, { prof: def.prof, reqRank: rank });
  const at = list.findIndex(r => r.id === id);
  if (at >= 0) list[at] = rec; else list.push(rec);
  return rec;
}
// Recipes the player has not looked at yet. The first time the game runs with this, everything already there counts as seen.
function recipeSeen(outId, mark = false) {
  if (!S.seenRecipes) { S.seenRecipes = {}; for (const l of [REFINED_RECIPES, TOTEM_RECIPES, BREW_RECIPES, ARROW_RECIPES]) for (const r of l) if (RECIPES_AT_START.has(r.id)) S.seenRecipes[r.outId] = 1; }
  if (mark) S.seenRecipes[outId] = 1;
  return !!S.seenRecipes[outId];
}
const RECIPES_AT_START = new Set([...REFINED_RECIPES, ...TOTEM_RECIPES, ...BREW_RECIPES, ...ARROW_RECIPES].map(r => r.id));
