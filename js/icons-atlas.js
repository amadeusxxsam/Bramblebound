// Bramblebound 0.9 — Unified 348-Icon Sprite Atlas Registry (v96)
const ICON_SHEETS = [["images/icons/sheet_materials.webp?v=atlas156",8,8],["images/icons/sheet_weapons1.webp?v=atlas156",8,8],["images/icons/sheet_weapons2_offhands.webp?v=atlas156",8,8],["images/icons/sheet_armor_masks_cons.webp?v=atlas156",8,8],["images/icons/sheet_gloves_boots_back_jewel.webp?v=atlas156",8,8],["images/icons/sheet_jewelry_final.webp?v=atlas156",4,3],["images/icons/sheet_ui_general.webp?v=atlas156",4,4]];
const ICON_ATLAS = {"bramblewood_ore":[0,0,0],"ironwood_ore":[0,1,0],"copper_shard":[0,2,0],"heartwood":[0,3,0],"gossamer_silk":[0,4,0],"woven_sinew":[0,5,0],"spring_dew":[0,6,0],"wild_clover":[0,7,0],"amber_sap":[0,0,1],"bitter_root":[0,1,1],"lantern_glass":[0,2,1],"cinder_charcoal":[0,3,1],"venom_sap":[0,4,1],"rime_dew":[0,5,1],"ember_dust":[0,6,1],"briar_carapace":[0,7,1],"acorn_shell":[0,0,2],"wasp_stinger":[0,1,2],"wasp_venom_sac":[0,2,2],"ironcurl_plate":[0,3,2],"moss_iron_core":[0,4,2],"spore_cap":[0,5,2],"biolume_gland":[0,6,2],"dew_carapace":[0,7,2],"crystal_dewdrop":[0,0,3],"sticky_sap_glob":[0,1,3],"volatile_amber":[0,2,3],"moth_dust":[0,3,3],"velvet_moth_wing":[0,4,3],"hex_silk_thread":[0,5,3],"weaver_fang":[0,6,3],"void_silk":[0,7,3],"hive_wax":[0,0,4],"royal_honeycore":[0,1,4],"brood_amber":[0,2,4],"barbed_burr_spine":[0,3,4],"ancient_bark":[0,4,4],"mossback_heartstone":[0,5,4],"tempered_alloy":[0,6,4],"sun_forged_bar":[0,7,4],"astral_prism":[0,0,5],"resin_bound_cord":[0,1,5],"glow_silk_bolt":[0,2,5],"shadow_weave_cloth":[0,3,5],"distilled_dew":[0,4,5],"venom_extract":[0,5,5],"ember_powder":[0,6,5],"glow_pollen":[0,7,5],"runic_dust":[0,0,6],"soul_shard":[0,1,6],"moon_crystal":[0,2,6],"whetstone":[0,3,6],"sunstone":[0,4,6],"astral_core":[0,5,6],"ward_scroll":[0,6,6],"gem_ruby":[0,7,6],"gem_emerald":[0,0,7],"gem_sapphire":[0,1,7],"gem_topaz":[0,2,7],"boss_shard":[0,3,7],"belt_pouch_clasp":[0,4,7],"ui_gold_coin":[0,5,7],"ui_sp_star":[0,6,7],"ui_rebirth_crest":[0,7,7],"wpn_r0_sproutbow":[1,0,0],"wpn_r0_twiglong":[1,1,0],"wpn_r0_barkrang":[1,2,0],"wpn_r1_thornbow":[1,3,0],"wpn_r1_swiftxbow":[1,4,0],"wpn_r1_galerang":[1,5,0],"wpn_r1_heirloom":[1,6,0],"wpn_r2_venombow":[1,7,0],"wpn_r2_galebow":[1,0,1],"wpn_r2_twinrang":[1,1,1],"wpn_r3_sunbow":[1,2,1],"wpn_r3_stormxbow":[1,3,1],"wpn_r4_starbow":[1,4,1],"wpn_r4_comet":[1,5,1],"wpn_m0_dew_wand":[1,6,1],"wpn_m0_glint_orb":[1,7,1],"wpn_m0_oak_rod":[1,0,2],"wpn_m1_rime_staff":[1,1,2],"wpn_m1_moth_wand":[1,2,2],"wpn_m1_star_orb":[1,3,2],"wpn_m1_spark_rod":[1,4,2],"wpn_m2_glacier":[1,5,2],"wpn_m2_grav_orb":[1,6,2],"wpn_m2_arc_wand":[1,7,2],"wpn_m3_aurora":[1,0,3],"wpn_m3_solaris":[1,1,3],"wpn_m4_chronos":[1,2,3],"wpn_m4_celestia":[1,3,3],"wpn_g0_acorn_ham":[1,4,3],"wpn_g0_berry_slg":[1,5,3],"wpn_g0_bark_axe":[1,6,3],"wpn_g1_shell_maul":[1,7,3],"wpn_g1_bramble_ham":[1,0,4],"wpn_g1_triple_slg":[1,1,4],"wpn_g1_oath_axe":[1,2,4],"wpn_g2_quake_maul":[1,3,4],"wpn_g2_thorn_slg":[1,4,4],"wpn_g2_iron_axe":[1,5,4],"wpn_g3_titan_ham":[1,6,4],"wpn_g3_sun_axe":[1,7,4],"wpn_g4_worldbreak":[1,0,5],"wpn_g4_star_slg":[1,1,5],"wpn_h0_seed_rod":[1,2,5],"wpn_h0_dew_bell":[1,3,5],"wpn_h0_herb_censer":[1,4,5],"wpn_h1_bloom_rod":[1,5,5],"wpn_h1_amber_bell":[1,6,5],"wpn_h1_pollen_cen":[1,7,5],"wpn_h1_seed_heir":[1,0,6],"wpn_h2_vital_rod":[1,1,6],"wpn_h2_heart_bell":[1,2,6],"wpn_h2_sanct_staff":[1,3,6],"wpn_h3_worldtree":[1,4,6],"wpn_h3_sun_heart":[1,5,6],"wpn_h4_eden_rod":[1,6,6],"wpn_h4_soul_bell":[1,7,6],"wpn_b0_acorn_can":[1,0,7],"wpn_b0_sap_mort":[1,1,7],"wpn_b0_cog_lob":[1,2,7],"wpn_b1_amber_can":[1,3,7],"wpn_b1_gear_lnch":[1,4,7],"wpn_b1_iron_mort":[1,5,7],"wpn_b1_spark_lob":[1,6,7],"wpn_b2_crater_can":[1,7,7],"wpn_b2_rico_gear":[2,0,0],"wpn_b2_siege_mort":[2,1,0],"wpn_b3_vulcan":[2,2,0],"wpn_b3_chrono_cog":[2,3,0],"wpn_b4_nova_can":[2,4,0],"wpn_b4_orbit_cog":[2,5,0],"wpn_n0_hex_staff":[2,6,0],"wpn_n0_vine_scythe":[2,7,0],"wpn_n0_bone_wand":[2,0,1],"wpn_n1_spore_scy":[2,1,1],"wpn_n1_weaver_stf":[2,2,1],"wpn_n1_soul_lant":[2,3,1],"wpn_n1_crypt_wand":[2,4,1],"wpn_n2_venom_scy":[2,5,1],"wpn_n2_void_staff":[2,6,1],"wpn_n2_wraith_lan":[2,7,1],"wpn_n3_reaper":[2,0,2],"wpn_n3_lich_stf":[2,1,2],"wpn_n4_eclipse":[2,2,2],"wpn_n4_astral_lan":[2,3,2],"shd_t0_bark":[2,4,2],"shd_t0_acorn":[2,5,2],"shd_t1_sowbug":[2,6,2],"shd_t1_blast":[2,7,2],"shd_t2_bramble":[2,0,3],"shd_t2_moss":[2,1,3],"shd_t3_titan":[2,2,3],"shd_t3_forge":[2,3,3],"shd_t4_astral":[2,4,3],"shd_t4_comet":[2,5,3],"quv_t0_leaf":[2,6,3],"quv_t0_reed":[2,7,3],"quv_t1_bodkin":[2,0,4],"quv_t1_wind":[2,1,4],"quv_t2_venom":[2,2,4],"quv_t2_hawk":[2,3,4],"quv_t3_gale":[2,4,4],"quv_t3_solar":[2,5,4],"quv_t4_star":[2,6,4],"quv_t4_eclipse":[2,7,4],"tot_t0_pebble":[2,0,5],"tot_t0_twig":[2,1,5],"tot_t1_atk":[2,2,5],"tot_t1_sp":[2,3,5],"tot_t1_heal":[2,4,5],"tot_t1_minion":[2,5,5],"tot_t2_tempo":[2,6,5],"tot_t2_ward":[2,7,5],"tot_t2_venom":[2,0,6],"tot_t3_solar":[2,1,6],"tot_t3_world":[2,2,6],"tot_t3_sovereign":[2,3,6],"tot_t4_chrono":[2,4,6],"tot_t4_aether":[2,5,6],"tot_t4_nexus":[2,6,6],"sum_r1_sproutling":[2,7,6],"sum_e2_emberfly":[2,0,7],"sum_e2_dewwisp":[2,1,7],"sum_e2_pebble":[2,2,7],"sum_e2_sporemite":[2,3,7],"sum_l3_sunstag":[2,4,7],"sum_l3_frostmoth":[2,5,7],"sum_a4_starweaver":[2,6,7],"sum_a4_hollowking":[2,7,7],"set_c_fern_light_s2":[3,0,0],"set_c_briar_light_s2":[3,1,0],"set_c_bark_heavy_s2":[3,2,0],"set_c_acorn_heavy_s2":[3,3,0],"set_c_moss_robe_s2":[3,4,0],"set_c_dew_robe_s2":[3,5,0],"set_r_wasp_light_s2":[3,6,0],"set_r_wind_light_s2":[3,7,0],"set_r_sow_heavy_s2":[3,0,1],"set_r_amber_heavy_s2":[3,1,1],"set_r_moth_robe_s2":[3,2,1],"set_r_spore_robe_s2":[3,3,1],"set_e_sharpshot_s2":[3,4,1],"set_e_frostweave_s2":[3,5,1],"set_e_mossguard_s2":[3,6,1],"set_e_verdant_s2":[3,7,1],"set_e_pyro_s2":[3,0,2],"set_e_hollow_s2":[3,1,2],"set_l_sunstrider_s2":[3,2,2],"set_l_basalt_s2":[3,3,2],"set_l_dawnfire_s2":[3,4,2],"set_a_starwind_s2":[3,5,2],"set_a_celestial_s2":[3,6,2],"set_a_astralweave_s2":[3,7,2],"set_c_fern_light_s4":[3,0,3],"set_c_briar_light_s4":[3,1,3],"set_c_bark_heavy_s4":[3,2,3],"set_c_acorn_heavy_s4":[3,3,3],"set_c_moss_robe_s4":[3,4,3],"set_c_dew_robe_s4":[3,5,3],"set_r_wasp_light_s4":[3,6,3],"set_r_wind_light_s4":[3,7,3],"set_r_sow_heavy_s4":[3,0,4],"set_r_amber_heavy_s4":[3,1,4],"set_r_moth_robe_s4":[3,2,4],"set_r_spore_robe_s4":[3,3,4],"set_e_sharpshot_s4":[3,4,4],"set_e_frostweave_s4":[3,5,4],"set_e_mossguard_s4":[3,6,4],"set_e_verdant_s4":[3,7,4],"set_e_pyro_s4":[3,0,5],"set_e_hollow_s4":[3,1,5],"set_l_sunstrider_s4":[3,2,5],"set_l_basalt_s4":[3,3,5],"set_l_dawnfire_s4":[3,4,5],"set_a_starwind_s4":[3,5,5],"set_a_celestial_s4":[3,6,5],"set_a_astralweave_s4":[3,7,5],"msk_t0_leaf":[3,0,6],"msk_t0_bark":[3,1,6],"msk_t1_wasp":[3,2,6],"msk_t1_moth":[3,3,6],"msk_t2_hawk":[3,4,6],"msk_t2_weaver":[3,5,6],"msk_t3_solar":[3,6,6],"msk_t3_void":[3,7,6],"msk_t4_astral":[3,0,7],"msk_t4_eclipse":[3,1,7],"cons_heal_s":[3,2,7],"cons_sp_s":[3,3,7],"cons_antidote":[3,4,7],"cons_rage":[3,5,7],"cons_shield":[3,6,7],"cons_crit":[3,7,7],"set_c_fern_light_s5":[4,0,0],"set_c_briar_light_s5":[4,1,0],"set_c_bark_heavy_s5":[4,2,0],"set_c_acorn_heavy_s5":[4,3,0],"set_c_moss_robe_s5":[4,4,0],"set_c_dew_robe_s5":[4,5,0],"set_r_wasp_light_s5":[4,6,0],"set_r_wind_light_s5":[4,7,0],"set_r_sow_heavy_s5":[4,0,1],"set_r_amber_heavy_s5":[4,1,1],"set_r_moth_robe_s5":[4,2,1],"set_r_spore_robe_s5":[4,3,1],"set_e_sharpshot_s5":[4,4,1],"set_e_frostweave_s5":[4,5,1],"set_e_mossguard_s5":[4,6,1],"set_e_verdant_s5":[4,7,1],"set_e_pyro_s5":[4,0,2],"set_e_hollow_s5":[4,1,2],"set_l_sunstrider_s5":[4,2,2],"set_l_basalt_s5":[4,3,2],"set_l_dawnfire_s5":[4,4,2],"set_a_starwind_s5":[4,5,2],"set_a_celestial_s5":[4,6,2],"set_a_astralweave_s5":[4,7,2],"set_c_fern_light_s6":[4,0,3],"set_c_briar_light_s6":[4,1,3],"set_c_bark_heavy_s6":[4,2,3],"set_c_acorn_heavy_s6":[4,3,3],"set_c_moss_robe_s6":[4,4,3],"set_c_dew_robe_s6":[4,5,3],"set_r_wasp_light_s6":[4,6,3],"set_r_wind_light_s6":[4,7,3],"set_r_sow_heavy_s6":[4,0,4],"set_r_amber_heavy_s6":[4,1,4],"set_r_moth_robe_s6":[4,2,4],"set_r_spore_robe_s6":[4,3,4],"set_e_sharpshot_s6":[4,4,4],"set_e_frostweave_s6":[4,5,4],"set_e_mossguard_s6":[4,6,4],"set_e_verdant_s6":[4,7,4],"set_e_pyro_s6":[4,0,5],"set_e_hollow_s6":[4,1,5],"set_l_sunstrider_s6":[4,2,5],"set_l_basalt_s6":[4,3,5],"set_l_dawnfire_s6":[4,4,5],"set_a_starwind_s6":[4,5,5],"set_a_celestial_s6":[4,6,5],"set_a_astralweave_s6":[4,7,5],"wng_t1_dew":[4,0,6],"wng_t2_moth":[4,1,6],"wng_t3_aurora":[4,2,6],"wng_t4_astral":[4,3,6],"clk_t1_fern":[4,4,6],"clk_t2_gale":[4,5,6],"clk_t3_solar":[4,6,6],"clk_t4_star":[4,7,6],"glv_r1_forager":[4,0,7],"nck_t0_amber":[4,1,7],"nck_t1_dew":[4,2,7],"nck_t2_thorn":[4,3,7],"nck_t3_sun":[4,4,7],"nck_t4_astral":[4,5,7],"rng_t0_twig":[4,6,7],"rng_t0_quartz":[4,7,7],"rng_t1_fang":[5,0,0],"rng_t1_pollen":[5,1,0],"rng_t2_venom":[5,2,0],"rng_t2_iron":[5,3,0],"rng_t3_solar":[5,0,1],"rng_t4_astral":[5,1,1],"rng_e2_scavenger":[5,2,1],"brc_t0_vine":[5,3,1],"brc_t1_shell":[5,0,2],"brc_t2_gale":[5,1,2],"brc_t3_titan":[5,2,2],"brc_t4_star":[5,3,2],"ui_gems":[6,0,0],"ui_ore":[6,1,0],"ui_arena_token":[6,2,0],"ui_chrysalis_crest":[6,3,0],"ui_map":[6,0,1],"ui_forge":[6,1,1],"ui_bag":[6,2,1],"ui_arena":[6,3,1],"ui_skills":[6,0,2],"ui_quests":[6,1,2],"ui_market":[6,2,2],"ui_bestiary":[6,3,2],"ui_profile":[6,0,3],"ui_chest":[6,1,3],"ui_heart":[6,2,3],"ui_stamina":[6,3,3]};

function hasAtlasIcon(id) {
  return !!(id && ICON_ATLAS[id]);
}

function atlasIcon(id, size = 44, extraClass = '') {
  const e = ICON_ATLAS[id];
  if (!e) return '';
  const s = ICON_SHEETS[e[0]];
  const cols = s[1], rows = s[2];
  const px = cols > 1 ? ((e[1] / (cols - 1)) * 100).toFixed(4) : '0';
  const py = rows > 1 ? ((e[2] / (rows - 1)) * 100).toFixed(4) : '0';
  const cls = extraClass ? 'atlas-ico ' + extraClass : 'atlas-ico';
  return `<i class="${cls}" aria-hidden="true" style="display:inline-block;vertical-align:middle;width:${size}px;height:${size}px;flex-shrink:0;background-image:url('${s[0]}');background-size:${cols*100}% ${rows*100}%;background-position:${px}% ${py}%;background-repeat:no-repeat;image-rendering:auto;"></i>`;
}

function registerAtlasIcon(id, sheetIdx, col, row) {
  ICON_ATLAS[id] = [sheetIdx, col, row];
}

// ============================================================================
// STEP 3B: FORGE ICONS (Sheet 7) & TIERED SLOT BLUEPRINTS (Sheets 8..13)
// ============================================================================
(function registerStep3ForgeAtlas() {
  const ver = 'v=atlas156';
  const sForge = ICON_SHEETS.push([`images/icons/sheet_forge_icons.webp?${ver}`, 6, 4]) - 1;
  const forgeKeys = [
    // Row 0: Craft & Mastery Emblems + Repair Kit
    'prof_metallurgy','prof_tailoring','prof_alchemy','prof_arcane','prof_forge_mastery','cons_repair_kit',
    // Row 1: 6 Forge Awakening Totems
    'totem_ember','totem_venom','totem_gale','totem_aegis','totem_vampiric','totem_forager',
    // Row 2: 6 Craftable Arrow Bundles
    'arrow_bodkin','arrow_barbed','arrow_venom','arrow_ember','arrow_frost','arrow_astral',
    // Row 3: Fallback Twig, Base Scrolls & Workshop UI Badges
    'arrow_twig','bp_gear_scroll','bp_arrow_scroll','ui_durability_anvil','ui_broken_crack','ui_awaken_star'
  ];
  forgeKeys.forEach((k, idx) => registerAtlasIcon(k, sForge, idx % 6, Math.floor(idx / 6)));

  const tierSheets = [
    ['common',    `images/icons/sheet_bp_common.webp?${ver}`],
    ['rare',      `images/icons/sheet_bp_rare.webp?${ver}`],
    ['epic',      `images/icons/sheet_bp_epic.webp?${ver}`],
    ['legendary', `images/icons/sheet_bp_legendary.webp?${ver}`],
    ['astral',    `images/icons/sheet_bp_astral.webp?${ver}`]
  ];
  const bpSlots = [
    'wpn_bow','wpn_wand','wpn_hammer','wpn_rod','wpn_cannon','wpn_scythe',
    'helm','mask','body','gloves','boots','shield',
    'quiver','totem','wings','cloak','necklace','ring'
  ];
  tierSheets.forEach(([tName, url], tIdx) => {
    const sIdx = ICON_SHEETS.push([url, 6, 3]) - 1;
    bpSlots.forEach((slotKey, i) => {
      registerAtlasIcon(`bp_t${tIdx}_${slotKey}`, sIdx, i % 6, Math.floor(i / 6));
    });
  });

  const sArrowBp = ICON_SHEETS.push([`images/icons/sheet_bp_arrows.png?${ver}`, 3, 2]) - 1;
  ['bp_arrow_barbed','bp_arrow_venom','bp_arrow_ember','bp_arrow_frost','bp_arrow_astral','bp_mystery']
    .forEach((k, i) => registerAtlasIcon(k, sArrowBp, i % 3, Math.floor(i / 3)));
})();

function blueprintIconId(itemOrId) {
  if (!itemOrId) return 'bp_mystery';
  const id = typeof itemOrId === 'string' ? itemOrId : itemOrId.id;
  if (id && id.startsWith('arrow_')) {
    const k = 'bp_' + id;
    return hasAtlasIcon(k) ? k : 'bp_arrow_scroll';
  }
  const def = typeof itemOrId === 'object' ? itemOrId : (typeof ITEM_BY_ID !== 'undefined' ? ITEM_BY_ID[id] : null);
  if (!def) return 'bp_mystery';
  const t = Math.max(0, Math.min(4, def.tier || 0));
  let slotKey = 'helm';
  if (def.slot === 0) {
    const st = def.subType || '';
    if (['shortbow','longbow','crossbow','boomerang'].includes(st)) slotKey = 'wpn_bow';
    else if (['wand','froststaff','novaorb','runicrod'].includes(st)) slotKey = 'wpn_wand';
    else if (['warhammer','maul','sling','battleaxe'].includes(st)) slotKey = 'wpn_hammer';
    else if (['seedrod','chimebell','censer','bloomstaff'].includes(st)) slotKey = 'wpn_rod';
    else if (['cannon','mortar','clockwork','grenade'].includes(st)) slotKey = 'wpn_cannon';
    else slotKey = 'wpn_scythe';
  } else if (def.slot === 1) {
    slotKey = def.subType === 'quiver' ? 'quiver' : (def.subType === 'shield' ? 'shield' : 'totem');
  } else if (def.slot === 2) slotKey = 'helm';
  else if (def.slot === 3) slotKey = 'mask';
  else if (def.slot === 4) slotKey = 'body';
  else if (def.slot === 5) slotKey = 'gloves';
  else if (def.slot === 6) slotKey = 'boots';
  else if (def.slot === 7) slotKey = def.subType === 'wings' ? 'wings' : 'cloak';
  else if (def.slot === 8) slotKey = 'necklace';
  else slotKey = 'ring';
  const full = `bp_t${t}_${slotKey}`;
  return hasAtlasIcon(full) ? full : 'bp_gear_scroll';
}

for (const s of ICON_SHEETS) s[0] = artUrl(s[0]); // smaller sheets on phones
