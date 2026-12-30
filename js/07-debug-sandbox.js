'use strict';

// === BRAMBLEBOUND DEBUG SANDBOX (All 72 Skills in Battle + Hidden 999,999 HP Stage) ===
// To disable for production, simply remove the <script src="js/07-debug-sandbox.js"></script> line from index.html.

(function initDebugSandbox() {
  const DBG = window.DBG = {
    open: false,
    tab: 0,
    freeCast: true,       // in the hidden stage
    freeCastBattle: false, // in normal battles: off until you switch it on in the drawer
    rankMode: 'max', // 'max' | 1 | 2 | 3
    dummyAttacks: false,
  };

  // Inject self-contained styles for the hidden map stage & in-battle All-Skills drawer
  const style = document.createElement('style');
  style.textContent = `
    .dbg-secret-pin {
      position: absolute; left: 89%; top: 14%; transform: translate(-50%, -50%);
      background: radial-gradient(circle at 35% 30%, #4b1f6e, #1a0c2e 78%);
      border: 2px dashed #e2a4ff; border-radius: 14px; padding: 6px 10px;
      color: #f6e4ff; font: 700 12px/1.2 Nunito, sans-serif; cursor: pointer;
      box-shadow: 0 0 18px rgba(197, 124, 255, 0.55), inset 0 0 10px rgba(255, 224, 130, 0.2);
      transition: transform .15s, box-shadow .15s; z-index: 4; text-align: center;
    }
    .dbg-secret-pin:hover { transform: translate(-50%, -50%) scale(1.07); box-shadow: 0 0 24px rgba(226, 164, 255, 0.85); }
    .dbg-secret-pin strong { display: block; color: #ffe07d; font-size: 13px; }
    .dbg-secret-pin span { display: block; font-size: 10px; opacity: .9; color: #d9b8ff; }

    .dbg-toggle-btn {
      position: absolute; top: 10px; right: 222px; z-index: 25;
      background: linear-gradient(180deg, #362c2b 0%, #1d1719 52%, #130f11 100%);
      border: 1.5px solid #9c8c7e; border-radius: 3px; color: #f7dfa6;
      padding: 6px 12px; font: 700 11.5px/1 round, sans-serif; cursor: pointer;
      box-shadow: inset 0 1px 0 rgba(255,235,195,.25), 0 0 0 2px #090607, 0 5px 14px rgba(0,0,0,.85);
      text-shadow: 0 1px 2px #000;
      transition: transform .12s, border-color .15s, box-shadow .15s;
    }
    .dbg-toggle-btn:hover { transform: translateY(-1px); border-color: #d6a752; box-shadow: inset 0 1px 0 rgba(255,240,192,.4), 0 0 0 2px #090607, 0 0 14px rgba(214,167,82,.45); }
    .dbg-toggle-btn.active { border-color: #ffe07d; color: #ffe07d; box-shadow: 0 0 16px rgba(255,224,125,0.45); }

    .dbg-drawer {
      position: absolute; left: 50%; bottom: 134px; transform: translateX(-50%);
      width: min(980px, 95vw); z-index: 26;
      background: rgba(16, 11, 28, 0.94); border: 1.5px solid rgba(212, 165, 255, 0.45);
      border-radius: 16px; padding: 10px 12px; color: #f3ecff;
      box-shadow: 0 14px 36px rgba(0, 0, 0, 0.65), inset 0 1px 0 rgba(255, 255, 255, 0.08);
      backdrop-filter: blur(8px); font-family: Nunito, sans-serif;
    }
    .dbg-head {
      display: flex; align-items: center; justify-content: space-between; gap: 8px;
      flex-wrap: wrap; margin-bottom: 8px; padding-bottom: 8px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    }
    .dbg-tabs { display: flex; gap: 6px; flex-wrap: wrap; }
    .dbg-tab {
      display: inline-flex; align-items: center; gap: 5px;
      padding: 4px 10px; border-radius: 999px; cursor: pointer;
      background: rgba(255, 255, 255, 0.06); border: 1px solid rgba(255, 255, 255, 0.14);
      color: #d9d0eb; font: 700 12px/1 Nunito, sans-serif; transition: all .12s;
    }
    .dbg-tab:hover { background: rgba(255, 255, 255, 0.13); color: #fff; }
    .dbg-tab.sel {
      background: rgba(255, 255, 255, 0.16); color: #fff;
      border-color: var(--acc, #ffe07d); box-shadow: 0 0 12px color-mix(in srgb, var(--acc, #ffe07d) 45%, transparent);
    }
    .dbg-tools { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; }
    .dbg-pill {
      padding: 4px 9px; border-radius: 8px; border: 1px solid rgba(255,255,255,0.18);
      background: rgba(255,255,255,0.08); color: #efe7ff; font: 700 11px/1.2 Nunito, sans-serif;
      cursor: pointer; transition: background .12s;
    }
    .dbg-pill:hover { background: rgba(255,255,255,0.18); }
    .dbg-pill.on { border-color: #7effb0; color: #9effc4; background: rgba(87, 227, 137, 0.14); }
    .dbg-pill.warn { border-color: #ffbe4f; color: #ffe08a; background: rgba(255, 190, 79, 0.14); }

    .dbg-grid {
      display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 7px;
    }
    .dbg-sk {
      display: flex; align-items: center; gap: 8px; padding: 6px 8px;
      border-radius: 10px; background: rgba(255,255,255,0.05);
      border: 1px solid rgba(255,255,255,0.12); color: #f6f2ff;
      cursor: pointer; text-align: left; transition: transform .1s, border-color .12s, background .12s;
    }
    .dbg-sk:hover { background: rgba(255,255,255,0.12); border-color: rgba(255,255,255,0.32); transform: translateY(-1px); }
    .dbg-sk.armed {
      background: rgba(255, 214, 83, 0.18); border-color: #ffd653;
      box-shadow: 0 0 14px rgba(255, 214, 83, 0.35);
    }
    .dbg-sk.ult { border-color: rgba(255, 184, 69, 0.45); background: rgba(255, 160, 48, 0.08); }
    .dbg-sk.ult.armed { border-color: #ffe27a; background: rgba(255, 184, 69, 0.24); }
    .dbg-sk-info { min-width: 0; flex: 1; }
    .dbg-sk-name { display: block; font: 800 12px/1.15 Nunito, sans-serif; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .dbg-sk-meta { display: block; font: 700 10px/1.2 Nunito, sans-serif; color: #b7abcf; margin-top: 2px; }
    .dbg-sk.ult .dbg-sk-meta { color: #ffd470; }

    .dbg-passives {
      display: flex; align-items: center; justify-content: space-between; gap: 10px;
      margin-top: 8px; padding-top: 6px; border-top: 1px solid rgba(255,255,255,0.08);
      font-size: 11px; color: #bfb4d9; flex-wrap: wrap;
    }
    .dbg-passive-list { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
    .dbg-b1-box {
      margin-top: 8px; padding-top: 7px; border-top: 1px solid rgba(255,255,255,0.1);
      display: flex; flex-direction: column; gap: 6px;
    }
    .dbg-b1-row {
      display: flex; align-items: center; gap: 5px; flex-wrap: wrap;
    }
    .dbg-b1-label {
      font: 800 10.5px/1 Nunito, sans-serif; color: #ffe08a; letter-spacing: 0.4px;
      text-transform: uppercase; margin-right: 4px;
    }
    .dbg-b1-btn {
      padding: 3px 8px; border-radius: 7px; border: 1px solid rgba(155, 224, 130, 0.32);
      background: rgba(66, 128, 56, 0.18); color: #e2ffd6; font: 700 11px/1.25 Nunito, sans-serif;
      cursor: pointer; transition: all .12s;
    }
    .dbg-b1-btn:hover { background: rgba(96, 178, 82, 0.32); border-color: #a4ff8a; color: #fff; }
    .dbg-b1-btn.sel { background: rgba(255, 206, 84, 0.24); border-color: #ffd866; color: #fff4c2; box-shadow: 0 0 10px rgba(255,216,102,0.35); }
    .dbg-b1-btn.boss { border-color: rgba(255, 166, 77, 0.55); background: rgba(180, 92, 28, 0.24); color: #ffdfb8; }
    .dbg-pose-btn {
      padding: 3px 8px; border-radius: 7px; border: 1px solid rgba(180, 155, 255, 0.32);
      background: rgba(110, 75, 185, 0.18); color: #e8dcff; font: 700 10.5px/1.2 Nunito, sans-serif;
      cursor: pointer; transition: all .12s;
    }
    .dbg-pose-btn:hover { background: rgba(145, 105, 225, 0.35); }
    .dbg-pose-btn.on { border-color: #7effb0; color: #a9ffd0; background: rgba(87, 227, 137, 0.2); }
    .dbg-passive-tag {
      display: inline-flex; align-items: center; gap: 5px;
      padding: 2px 8px; border-radius: 999px;
      background: rgba(126, 255, 176, 0.12); border: 1px solid rgba(126, 255, 176, 0.35);
      color: #a9ffd0; font-weight: 700;
    }
  `;
  document.head.appendChild(style);

  const freeCast = () => !!B && (B.isDebugDummy ? DBG.freeCast : DBG.freeCastBattle);

  function getDebugRank(id) {
    const sk = skillById(id);
    if (!sk) return 1;
    if (DBG.rankMode === 'max') return sk.maxRank;
    return Math.min(sk.maxRank, Number(DBG.rankMode) || 1);
  }

  // 1. Unlock all 6 classes & passives ONLY inside the Hidden Debug Dummy stage (never in normal battles!)
  const _origHasClass = window.hasClass;
  window.hasClass = function(job) {
    if (B && B.isDebugDummy) return true;
    return _origHasClass(job);
  };

  const _origPassiveRank = window.passiveRank;
  window.passiveRank = function(u, id) {
    if (B && B.isDebugDummy && u && !u.npc) return getDebugRank(id);
    return _origPassiveRank(u, id);
  };

  // 2. Hidden Stage on the Adventure Map (999,999 HP Training Dummy)
  const _origGlobe = window.globe;
  window.globe = function(w) {
    _origGlobe(w);
    const chart = document.querySelector('#modal .chart');
    if (chart) {
      const pin = document.createElement('button');
      pin.className = 'plain dbg-secret-pin';
      pin.title = 'Hidden Debug Stage · 999,999 HP Training Dummy';
      pin.innerHTML = '<strong>★ ? Secret</strong><span>999,999 HP Dummy</span>';
      pin.onclick = () => window.startDebugDummy();
      chart.appendChild(pin);
    }
    const footer = document.getElementById('atlasFooter') || (() => {
      const rows = document.querySelectorAll('#modal .row');
      return rows[rows.length - 1] || null;
    })();
    if (footer) {
      const b = document.createElement('button');
      b.className = footer.id === 'atlasFooter' ? 'af-btn af-secret' : 'sm';
      if (footer.id !== 'atlasFooter') b.style.cssText = 'border:1.5px solid #c57cff;color:#f3d6ff;background:#2a1448;';
      b.textContent = '🧪 Hidden Stage';
      b.title = 'Hidden Debug Stage · 999,999 HP Training Dummy';
      b.onclick = () => window.startDebugDummy();
      footer.prepend(b);
    }
  };

  window.startDebugDummy = function() {
    DBG.open = true;
    start(0, 0, 0);
    mode = 99;
    B.isDebugDummy = true;
    B.weather = 0;
    B.wind = 0;
    B.immovable = false;

    // Flat, clean test arena so every shot, beam, minion, and crater is easy to see
    for (let x = 0; x < worldW(); x++) {
      const edge = x < 90 ? (90 - x) * 0.45 : x > 1830 ? (x - 1830) * 0.45 : 0;
      B.h[x] = 525 - edge;
    }
    B.initial = B.h.slice();

    // Position Hero cleanly on the left with full Rage
    const hero = B.units[0];
    hero.x = 320;
    hero.y = floorAt(hero.x);
    hero.dir = 1;
    hero.rage = 100;
    hero.sp = hero.sta;
    hero.hp = hero.max;

    // Replace enemy with the 999,999 HP Training Dummy
    const dummy = unit(1, 1260, 1, true, true);
    dummy.name = 'Training Dummy · 999,999 HP';
    dummy.hp = 999999;
    dummy.max = 999999;
    dummy.def = 0;
    dummy.atk = 8;
    dummy.agi = 4;
    dummy.dir = -1;
    dummy.y = floorAt(dummy.x);
    B.units = [hero, dummy];
    B.index = 0;
    B.pan = 790;
    B.watch = 790;

    initBattleDrop2();
    hero.rage = 100;
    controls();
    toast('Hidden Debug Stage · 999,999 HP Dummy ready · All 72 skills unlocked!');
  };

  // Helper actions inside the Debug Sandbox
  window.dbgCycleBiome = function() {
    if (!B) return;
    const next = ((B.biomeIdx ?? world ?? 0) + 1) % 8;
    world = next; B.biomeIdx = next; B.subIdx = (B.subIdx || 0);
    B.dirty = true; B.lo = 0; B.hi = worldW();
    const nm = (typeof WORLD_BIOMES !== 'undefined' && WORLD_BIOMES[next]) ? WORLD_BIOMES[next].name : ('Biome ' + (next + 1));
    toast('🗺 Switched to ' + nm);
    if (typeof renderDebugDrawer === 'function') renderDebugDrawer();
  };
  const BIOME1_ROSTER = [
    { type: 0,  name: 'Thornback Bruiser',  icon: '🪲', role: 'Vanguard',   def: 6, atk: 16, size: 0.46, kind: 4 },
    { type: 14, name: 'Barkhide Sowbug',    icon: '🛡️', role: 'Vanguard',   def: 8, atk: 14, size: 0.45, kind: 4 },
    { type: 15, name: 'Acorn Lobber',       icon: '🌰', role: 'Artillery',  def: 4, atk: 16, size: 0.43, kind: 2 },
    { type: 16, name: 'Sap Mortar',         icon: '🍯', role: 'Artillery',  def: 5, atk: 17, size: 0.44, kind: 3 },
    { type: 6,  name: 'Thornwing',          icon: '🐝', role: 'Flier',      def: 3, atk: 15, size: 0.42, kind: 6 },
    { type: 17, name: 'Dewdrop Strider',    icon: '💧', role: 'Skirmisher', def: 4, atk: 15, size: 0.43, kind: 7 },
    { type: 18, name: 'Dusk Moth',          icon: '🦋', role: 'Flier',      def: 3, atk: 15, size: 0.42, kind: 9 },
    { type: 1,  name: 'Sporewick',          icon: '🍄', role: 'Hexer',      def: 4, atk: 15, size: 0.42, kind: 6 },
    { type: 19, name: 'Bramble Weaver',     icon: '🕷️', role: 'Hexer',      def: 4, atk: 16, size: 0.44, kind: 6 },
    { type: 20, name: 'Hollow Hive-Mother', icon: '🪵', role: 'Summoner',   def: 6, atk: 15, size: 0.47, kind: 4 },
    { type: 21, name: 'Burr Mite',          icon: '🌰', role: 'Swarmer',    def: 2, atk: 12, size: 0.36, kind: 4 },
    { type: 4,  name: 'Mossback (Boss)',    icon: '👑', role: 'Boss',       def: 7, atk: 18, size: 0.57, kind: 4, boss: true },
    { type: 23, name: 'Mireback Snail',     icon: '🐌', role: 'B2 Tank',    def: 9, atk: 17, size: 0.46, kind: 4 },
    { type: 24, name: 'Puffcap Lobber',     icon: '🍄', role: 'B2 Artill.', def: 5, atk: 18, size: 0.44, kind: 6 },
    { type: 25, name: 'Glimmerdarter',      icon: '🪰', role: 'B2 Flier',   def: 4, atk: 16, size: 0.42, kind: 7 },
    { type: 26, name: 'Bogsnapper',         icon: '🦞', role: 'B2 Bruiser', def: 9, atk: 18, size: 0.46, kind: 4 },
    { type: 27, name: 'Lanternfly Mystic',  icon: '🏮', role: 'B2 Hexer',   def: 5, atk: 18, size: 0.44, kind: 9 },
    { type: 28, name: 'Fenleech Siphon',    icon: '🧪', role: 'B2 Drain',   def: 5, atk: 16, size: 0.43, kind: 6 },
    { type: 29, name: 'Cauldron Toadbug',   icon: '🐸', role: 'B2 Siege',   def: 7, atk: 18, size: 0.46, kind: 6 },
    { type: 30, name: 'Will-o-Midge',       icon: '🦋', role: 'B2 Flier',   def: 4, atk: 17, size: 0.42, kind: 9 },
    { type: 31, name: 'Mycelium Mantis',    icon: '🦗', role: 'B2 Assassin',def: 6, atk: 19, size: 0.45, kind: 6 },
    { type: 32, name: 'Broodshroom Matron', icon: '🦀', role: 'B2 Summon',  def: 8, atk: 17, size: 0.48, kind: 6 },
    { type: 33, name: 'Sporeling Puff',     icon: '🫧', role: 'B2 Swarm',   def: 3, atk: 14, size: 0.36, kind: 6 },
    { type: 22, name: 'Sporewick Sovereign (B2 Boss)', icon: '👑', role: 'B2 Boss', def: 9, atk: 20, size: 0.59, kind: 6, boss: true },
    { type: 35, name: 'Amberback Scarab',   icon: '🪲', role: 'B3 Tank',    def: 10, atk: 19, size: 0.46, kind: 4 },
    { type: 36, name: 'Honeycomb Mortar',   icon: '🍯', role: 'B3 Artill.', def: 6,  atk: 20, size: 0.45, kind: 2 },
    { type: 37, name: 'Sunlance Hornet',    icon: '🐝', role: 'B3 Flier',   def: 5,  atk: 18, size: 0.42, kind: 2 },
    { type: 38, name: 'Canyon Antlion',     icon: '🏜️', role: 'B3 Bruiser', def: 10, atk: 20, size: 0.46, kind: 4 },
    { type: 39, name: 'Pollen Weaver',      icon: '☀️', role: 'B3 Hexer',   def: 6,  atk: 20, size: 0.44, kind: 9 },
    { type: 40, name: 'Nectar Apothecary',  icon: '🧪', role: 'B3 Healer',  def: 6,  atk: 18, size: 0.43, kind: 7 },
    { type: 41, name: 'Resin Crusher',      icon: '🔥', role: 'B3 Siege',   def: 8,  atk: 20, size: 0.47, kind: 3 },
    { type: 42, name: 'Gilded Cicada',      icon: '🔔', role: 'B3 Flier',   def: 5,  atk: 19, size: 0.42, kind: 9 },
    { type: 43, name: 'Sunblade Mantis',    icon: '⚔️', role: 'B3 Assassin',def: 7,  atk: 21, size: 0.45, kind: 4 },
    { type: 44, name: 'Waxguard Sentinel',  icon: '🛡️', role: 'B3 Summon',  def: 9,  atk: 19, size: 0.48, kind: 4 },
    { type: 45, name: 'Honey Mite',         icon: '🍯', role: 'B3 Swarm',   def: 4,  atk: 16, size: 0.36, kind: 2 },
    { type: 34, name: 'Honeybolt Matriarch (B3 Boss)', icon: '👑', role: 'B3 Boss', def: 11, atk: 22, size: 0.59, kind: 2, boss: true },
    { type: 47, name: 'Runestone Golem',    icon: '🪨', role: 'B4 Tank',    def: 12, atk: 21, size: 0.47, kind: 4 },
    { type: 48, name: 'Obelisk Mortar',     icon: '🗿', role: 'B4 Artill.', def: 7,  atk: 22, size: 0.45, kind: 9 },
    { type: 49, name: 'Bonewing Striker',   icon: '🦴', role: 'B4 Flier',   def: 6,  atk: 20, size: 0.42, kind: 7 },
    { type: 50, name: 'Tombguard Beetle',   icon: '🪲', role: 'B4 Bruiser', def: 11, atk: 22, size: 0.46, kind: 4 },
    { type: 51, name: 'Cursed Mint-Totem',  icon: '🗿', role: 'B4 Hexer',   def: 7,  atk: 22, size: 0.44, kind: 9 },
    { type: 52, name: 'Reliquary Wisp-Monk',icon: '🏺', role: 'B4 Healer',  def: 7,  atk: 20, size: 0.43, kind: 7 },
    { type: 53, name: 'Monolith Crusher',   icon: '🏛️', role: 'B4 Siege',   def: 10, atk: 23, size: 0.48, kind: 3 },
    { type: 54, name: 'Lantern Phantom',    icon: '👻', role: 'B4 Flier',   def: 6,  atk: 21, size: 0.42, kind: 9 },
    { type: 55, name: 'Cryptweaver Spider', icon: '🕷️', role: 'B4 Brood',   def: 8,  atk: 22, size: 0.45, kind: 6 },
    { type: 56, name: 'Ossuary Caller',     icon: '💀', role: 'B4 Summon',  def: 10, atk: 21, size: 0.47, kind: 9 },
    { type: 57, name: 'Skullmite',          icon: '💀', role: 'B4 Swarm',   def: 4,  atk: 18, size: 0.36, kind: 4 },
    { type: 58, name: 'Spider Egg Sac',     icon: '🥚', role: 'B4 Egg',     def: 2,  atk: 10, size: 0.35, kind: 6 },
    { type: 59, name: 'Crypt Spiderling',   icon: '🕷️', role: 'B4 Runner',  def: 3,  atk: 19, size: 0.35, kind: 6 },
    { type: 46, name: 'Hexcoil Warden (B4 Boss)', icon: '👑', role: 'B4 Boss', def: 13, atk: 24, size: 0.59, kind: 9, boss: true },
  ];

  window.dbgSpawnBiome1 = function(typeId) {
    if (!B) return;
    if (typeId === 22 && typeof chime === 'function') chime('boss2_idle');
    if (typeId === 34 && typeof chime === 'function') chime('boss3_idle');
    if (typeId === 46 && typeof chime === 'function') chime('boss4_idle');
  if (typeId === 60 && typeof chime === 'function') chime('boss5_idle');
    const spec = BIOME1_ROSTER.find(e => e.type === typeId) || BIOME1_ROSTER[0];
    const hero = B.units[0];
    if (hero) { hero.hp = hero.max; hero.rage = 100; hero.sp = hero.sta; hero.cd = {}; }
    const ex = clamp((hero?.x || 320) + 540, 260, 1740);
    const foe = unit(1, ex, 1, true, !!spec.boss);
    foe.name = spec.name;
    foe.type = spec.type;
    foe.gear = { monster: spec.type, kind: spec.kind };
    foe.hp = 999;
    foe.max = 999;
    foe.def = spec.def;
    foe.shield = 0;
    foe.atk = spec.atk;
    foe.agi = 6;
    foe.size = spec.size;
    foe.dir = -1;
    foe.y = floorAt(foe.x);
    foe._dbgPose = '';
    foe._dbgPhase = 0;
    foe._atkCount = 0;
    B.units = [hero, foe];
    B.units.forEach((u, idx) => { u.i = idx; });
    B.index = 0;
    B.watch = foe.x;
    DBG.dummyAttacks = true;
    DBG.activeB1 = spec.type;
    burst(foe.x, foe.y - 60, (typeof ENEMY_3STATE !== 'undefined' && ENEMY_3STATE[spec.type]?.glowCol) || '#a4ff8a', 22);
    controls();
    toast(`${spec.icon} ${spec.name} spawned solo · 999 HP (${spec.role} · AI active)`);
  };

  window.dbgSetEnemyPose = function(pose) {
    if (!B) return;
    const foe = B.units.find(u => u.npc && u.hp > 0);
    if (!foe) return;
    foe._dbgPose = pose || '';
    if (pose === 'hit') { foe.hitPose = 0.68; foe.hitFlash = 0.14; }
    controls();
    toast(`Pose preview: ${pose ? pose.toUpperCase() : 'LIVE COMBAT'}`);
  };

  window.dbgToggleBossPhase = function() {
    if (!B) return;
    const foe = B.units.find(u => u.npc && u.hp > 0);
    if (!foe) return;
    foe._dbgPhase = (foe._dbgPhase === 2) ? 1 : 2;
    burst(foe.x, foe.y - 80, foe._dbgPhase === 2 ? '#6bff8a' : '#ffb84a', 28);
    controls();
    toast(foe._dbgPhase === 2 ? '👑 Mossback Phase II: Awakened Grove' : '👑 Mossback Phase I: Elder Bramble');
  };

  window.dbgSpawnThornback = function() {
    window.dbgSpawnBiome1(0);
  };

  window.dbgSpawnFodder = function() {
    if (!B) return;
    const idx = B.units.length;
    const x = clamp(880 + ((idx - 2) % 4) * 110, 520, 1680);
    const f = unit(idx, x, 1, true, false);
    f.name = 'Kill Target · 1 HP';
    f.hp = 1;
    f.max = 1;
    f.def = 0;
    f.atk = 2;
    f.at = (actor()?.at || 0) + 120;
    f.y = floorAt(f.x);
    B.units.push(f);
    burst(f.x, f.y - 40, '#c57cff', 20);
    controls();
    toast('Spawned 1 HP Kill Target (test Reaper\'s Tally, Soulcraft, Death Sentence & Mind Control!)');
  };

  window.dbgResetArena = function() {
    if (!B) return;
    for (let x = 0; x < worldW(); x++) {
      const edge = x < 90 ? (90 - x) * 0.45 : x > 1830 ? (x - 1830) * 0.45 : 0;
      B.h[x] = 525 - edge;
    }
    B.dirty = true;
    B.zones = [];
    for (const u of B.units) {
      u.y = floorAt(u.x);
      if (u.team === 0) { u.hp = u.max; u.rage = 100; u.sp = u.sta; u.cd = {}; }
      else if (u.max === 999999) { u.hp = 999999; u.poison = 0; u.wither = 0; u.frailty = 0; u.mindControl = 0; }
    }
    controls();
    toast('Dummy HP, Hero stats, and terrain reset!');
  };

  window.dbgToggle = function() {
    DBG.open = !DBG.open;
    controls();
  };

  window.dbgSetTab = function(job) {
    DBG.tab = job;
    controls();
  };

  window.dbgToggleFree = function() {
    if (!B) return;
    const key = B.isDebugDummy ? 'freeCast' : 'freeCastBattle';
    DBG[key] = !DBG[key];
    if (freeCast() && !actor().npc) {
      const u = actor();
      u.rage = 100; u.sp = u.sta; u.cd = {};
    }
    controls();
  };

  window.dbgCycleRank = function() {
    const order = ['max', 1, 2, 3];
    DBG.rankMode = order[(order.indexOf(DBG.rankMode) + 1) % order.length];
    controls();
    toast('Debug Skill Rank set to ' + (DBG.rankMode === 'max' ? 'MAX' : 'Rank ' + DBG.rankMode));
  };

  window.dbgToggleDummyAI = function() {
    DBG.dummyAttacks = !DBG.dummyAttacks;
    controls();
    toast('Dummy AI: ' + (DBG.dummyAttacks ? 'Attacks back (8 ATK)' : 'Pacifist (skips turn)'));
  };

  window.dbgPickSkill = function(id) {
    if (!ready()) return;
    const sk = skillById(id);
    const u = actor();
    if (freeCast()) {
      u.cd[id] = 0;
      u.sp = u.sta;
      if (sk?.kind === 'ultimate') u.rage = 100;
    }
    const isSelfInstant = sk && (sk.kind === 'instant' || (sk.kind === 'ultimate' && !isTargetedSkill(id)));
    B._dbgPickedSkill = id;
    // Clicking an already-armed instant/self-ult casts it immediately and collapses drawer to show the VFX!
    if (B.chosen === id && isSelfInstant) {
      DBG.open = false;
      launch();
      return;
    }
    B.mark = null;
    B.chosen = id;
    if (!isSelfInstant) DBG.open = false; // Auto-collapse for aimed/targeted skills so the arena is unobstructed
    toast(`${sk.name} (R${getDebugRank(id)}) · ${isSelfInstant ? 'Click again or press Fire to cast' : isTargetedSkill(id) ? 'Click arena target or press Cast' : 'Aim & Fire (press T to reopen All Skills)'}`);
    controls();
  };

  // 3. Inject "All Skills (72)" toggle & drawer into Battle HUD
  const _origHudMarkup = window.hudMarkup;
  window.hudMarkup = function(can, label) {
    const displayLabel = B?.isDebugDummy ? '🧪 Debug · Training Ground' : label;
    let html = _origHudMarkup(can, displayLabel);
    if (!B) return html;

    const u = actor();
    const toggleBtn = `<button class="dbg-toggle-btn${DBG.open ? ' active' : ''}" onclick="dbgToggle()" title="Toggle All 72 Skills Sandbox (Hotkey: T)">🧪 All Skills (72)${DBG.open ? ' ▾' : ' ▸'}</button>`;
    if (!DBG.open) return html + toggleBtn;

    const cls = CLASSES[DBG.tab] || CLASSES[0];
    const classSkills = SKILLS.filter(s => s.job === DBG.tab);
    const actives = classSkills.filter(s => s.kind !== 'passive');
    const passives = classSkills.filter(s => s.kind === 'passive');

    const tabsHtml = CLASSES.map((c, idx) =>
      `<button class="dbg-tab${DBG.tab === idx ? ' sel' : ''}" style="--acc:${c.accent}" onclick="dbgSetTab(${idx})">${classEmblem(idx, 18)}<span>${c.name}</span></button>`
    ).join('');

    const gridHtml = actives.map(sk => {
      const armed = B.chosen === sk.id;
      const isUlt = sk.kind === 'ultimate';
      const kindTag = isUlt ? 'ULT' : sk.kind === 'targeted' ? 'TARGET' : sk.kind === 'instant' ? 'INSTANT' : 'SHOT';
      return `<button class="dbg-sk${isUlt ? ' ult' : ''}${armed ? ' armed' : ''}" title="${sk.name} · ${sk.desc}" onclick="dbgPickSkill(${sk.id})" ${can ? '' : 'disabled'}>
        ${rune(sk.id, 38)}
        <div class="dbg-sk-info">
          <span class="dbg-sk-name">${sk.name}</span>
          <span class="dbg-sk-meta">${kindTag} · R${getDebugRank(sk.id)}</span>
        </div>
      </button>`;
    }).join('');

    const passivesHtml = passives.map(p =>
      `<span class="dbg-passive-tag" title="${p.desc}">✦ ${p.name} (R${getDebugRank(p.id)} Active)</span>`
    ).join('');

    const rankLabel = DBG.rankMode === 'max' ? 'Rank: MAX' : 'Rank: R' + DBG.rankMode;
    const drawer = `
      <div class="dbg-drawer" style="--acc:${cls.accent}">
        <div class="dbg-head">
          <div class="dbg-tabs">${tabsHtml}</div>
          <div class="dbg-tools">
            <button class="dbg-pill${freeCast() ? ' on' : ''}" onclick="dbgToggleFree()">⚡ Free Cast: ${freeCast() ? 'ON' : 'OFF'}</button>
            <button class="dbg-pill warn" onclick="dbgCycleRank()">${rankLabel}</button>
            <button class="dbg-pill" onclick="dbgSpawnFodder()">+ 1 HP Foe</button>
            <button class="dbg-pill" onclick="dbgCycleBiome()">🗺 Next Biome</button>
            ${B.isDebugDummy ? `<button class="dbg-pill${DBG.dummyAttacks ? ' warn' : ''}" onclick="dbgToggleDummyAI()">Dummy AI: ${DBG.dummyAttacks ? 'Attack' : 'Pacifist'}</button>` : ''}
            ${B.isDebugDummy ? `<button class="dbg-pill" onclick="dbgResetArena()">↺ Reset Dummy</button>` : ''}
          </div>
        </div>
        <div class="dbg-grid">${gridHtml}</div>
        <div class="dbg-b1-box">
          <div class="dbg-b1-row">
            <span class="dbg-b1-label">🌿 Monsters Solo (999 HP):</span>
            ${BIOME1_ROSTER.map(e => {
              const isSel = B.units.some(x => x.npc && x.hp > 0 && x.type === e.type);
              return `<button class="dbg-b1-btn${e.boss ? ' boss' : ''}${isSel ? ' sel' : ''}" onclick="dbgSpawnBiome1(${e.type})" title="Respawn ${e.name} alone at 999 HP (${e.role})">${e.icon} ${e.name}</button>`;
            }).join('')}
          </div>
          ${(() => {
            const foe = B.units.find(x => x.npc && x.hp > 0);
            if (!foe) return '';
            const curP = foe._dbgPose || '';
            const isMoss = foe.type === 4;
            const isP2 = foe._dbgPhase === 2 || (!foe._dbgPhase && isMoss && foe.hp <= foe.max * 0.55);
            return `<div class="dbg-b1-row">
              <span class="dbg-b1-label">🎭 Inspect Pose:</span>
              <button class="dbg-pose-btn${curP === '' ? ' on' : ''}" onclick="dbgSetEnemyPose('')">Live AI</button>
              <button class="dbg-pose-btn${curP === 'idle' ? ' on' : ''}" onclick="dbgSetEnemyPose('idle')">Idle</button>
              <button class="dbg-pose-btn${curP === 'attack' ? ' on' : ''}" onclick="dbgSetEnemyPose('attack')">Attack</button>
              ${isMoss ? `<button class="dbg-pose-btn${curP === 'attack2' ? ' on' : ''}" onclick="dbgSetEnemyPose('attack2')">Attack 2 (Roots)</button>` : ''}
              <button class="dbg-pose-btn${curP === 'hit' ? ' on' : ''}" onclick="dbgSetEnemyPose('hit')">Hit</button>
              ${isMoss ? `<button class="dbg-pose-btn${isP2 ? ' on' : ''}" onclick="dbgToggleBossPhase()">${isP2 ? '✦ Phase II (Active)' : '✦ Toggle Phase II'}</button>` : ''}
            </div>`;
          })()}
        </div>
        <div class="dbg-passives">
          <div class="dbg-passive-list">${passivesHtml}</div>
          <span>Click any skill to arm · Click an armed Instant skill again (or press Fire/Enter) to cast · Hotkey <b>T</b> toggles drawer</span>
        </div>
      </div>`;

    return html + toggleBtn + drawer;
  };

  // 4. Hook newTurn, launch, ai, end, and hotkey T
  const _origNewTurn = window.newTurn;
  window.newTurn = function() {
    _origNewTurn();
    if (!B) return;
    const u = actor();
    if (B.isDebugDummy) B.wind = 0;
    if (freeCast() && u && !u.npc) {
      u.rage = 100;
      u.sp = u.sta;
      u.cd = {};
      controls();
    }
  };

  const _origLaunch = window.launch;
  window.launch = function() {
    if (!B || B.state !== 'ready' || M.firstChild) return;
    const u = actor();
    const rawId = B.chosen;
    const isDebugSkillCast = !u.npc && rawId >= 0 && (B.isDebugDummy || B._dbgPickedSkill === rawId);
    const prevRank = isDebugSkillCast ? S.skills[rawId] : undefined;

    if (isDebugSkillCast) {
      S.skills[rawId] = getDebugRank(rawId);
      if (freeCast()) {
        u.sp = u.sta;
        u.cd[rawId] = 0;
        if (skillById(rawId)?.kind === 'ultimate') u.rage = 100;
      }
    }
    try {
      _origLaunch();
    } finally {
      if (isDebugSkillCast) {
        if (prevRank === undefined) delete S.skills[rawId];
        else S.skills[rawId] = prevRank;
      }
      B._dbgPickedSkill = -1;
    }
    // If an instant skill didn't end the turn, refill Rage/SP/CD immediately so you can chain-test!
    if (B && B.state === 'ready' && !actor().npc && freeCast()) {
      const cur = actor();
      cur.sp = cur.sta;
      cur.rage = 100;
      cur.cd = {};
      controls();
    }
  };

  const _origAi = window.ai;
  window.ai = function() {
    const u = actor();
    if (B?.isDebugDummy && u?.npc && !DBG.dummyAttacks) {
      label(u, '💤 Dummy', '#d9b8ff');
      u.at += 75;
      B.state = 'wait';
      B.elapsed = 0;
      setTimeout(() => { if (B && B.state !== 'end') newTurn(); }, 320);
      return;
    }
    _origAi();
  };

  const _origEnd = window.end;
  window.end = function(win) {
    if (B?.isDebugDummy) {
      B.state = 'end';
      modal('Debug Sandbox Ended', `<div class="stack center"><p>The 999,999 HP Training Dummy was ${win ? 'defeated!' : 'victorious.'}</p><div class="flex center">${uiBtn('Restart Dummy', 'startDebugDummy()', 'primary')}${uiBtn('Back to Town', 'home()')}</div></div>`, false);
      return;
    }
    _origEnd(win);
  };

  window.addEventListener('keydown', e => {
    if (!B || B.state === 'end' || M.firstChild) return;
    if (e.key.toLowerCase() === 't' && !e.repeat) {
      e.preventDefault();
      dbgToggle();
    }
  });
})();
