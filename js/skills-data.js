'use strict';

const LEVEL_CAP = 200;
const CLASS_MILESTONES = [1, 50, 100, 150];

const CLASSES = [
  {
    id: 0,
    name: 'Ranger',
    sheet: 'ranger', accent: '#5be38c',
    title: 'Swift Marksman',
    badge: 14,
    hue: 0,
    identity: 'Direct hits fill the Rage meter faster',
    branches: ['Sharpshooter', 'Windrunner'],
    weapons: [0, 5],
  },
  {
    id: 1,
    name: 'Mage',
    sheet: 'mage', accent: '#6cb8ff',
    title: 'Elemental Arcanist',
    badge: 2,
    hue: 65,
    identity: 'Every Mage skill gives 5 extra Rage',
    branches: ['Pyromancy & Storm', 'Frost & Chrono'],
    weapons: [7, 9],
  },
  {
    id: 2,
    name: 'Guardian',
    sheet: 'guardian', accent: '#f07c4a',
    title: 'Armored Juggernaut',
    badge: 7,
    hue: 135,
    identity: 'Taking a hit gives twice the Rage',
    branches: ['Fortress', 'Earthshaker'],
    weapons: [1, 2],
  },
  {
    id: 3,
    name: 'Healer',
    sheet: 'healer', accent: '#4fe3c1',
    title: 'Grove Botanist',
    badge: 15,
    hue: 205,
    identity: 'Mend and Bloom also give 5 Rage',
    branches: ['Grove Sanctuary', 'Briar & Venom'],
    weapons: [10, 11],
  },
  {
    id: 4,
    name: 'Bombardier',
    sheet: 'bombardier', accent: '#ffb03a',
    title: 'Ordnance & Laser Tech',
    badge: 11,
    hue: 25,
    identity: 'Blasts are 10% wider, and normal shots into the ground give 3 extra Rage',
    branches: ['Demolition', 'Precision Tech'],
    weapons: [4, 8],
  },
  {
    id: 5,
    name: 'Necromancer',
    sheet: 'necromancer', accent: '#c57cff',
    title: 'Dark Mage & Summoner',
    badge: 12,
    hue: 280,
    identity: 'Every fallen foe gives 7 Rage and heals 8% of your health',
    branches: ['Soulreaper', 'Dominion'],
    weapons: [3, 6],
  },
];

// 12-node layout per class:
// Branch A (top):    0:T1 -> 1:T2a, 2:T2p(Passive) -> 3:T3a(from 1), 4:T3b(from 2) -> 5:UltA(from 3 & 4)
// Branch B (bottom): 6:T1 -> 7:T2a, 8:T2p(Passive) -> 9:T3a(from 7), 10:T3b(from 8) -> 11:UltB(from 9 & 10)
const TREE_SLOTS = [
  // Branch A (top half of 656x428 canvas)
  { branch: 0, tier: 1, x: 144, y: 115, parents: [],       pRank: 0, classSp: 0,  lv: 1  },
  { branch: 0, tier: 2, x: 272, y: 70,  parents: [0],      pRank: 2, classSp: 0,  lv: 1  },
  { branch: 0, tier: 2, x: 272, y: 158, parents: [0],      pRank: 2, classSp: 0,  lv: 1  },
  { branch: 0, tier: 3, x: 422, y: 70,  parents: [1],      pRank: 3, classSp: 12, lv: 10 },
  { branch: 0, tier: 3, x: 422, y: 158, parents: [2],      pRank: 2, classSp: 16, lv: 12 },
  { branch: 0, tier: 4, x: 568, y: 115, parents: [3, 4],   pRank: 3, classSp: 35, lv: 25 },
  // Branch B (bottom half of 656x428 canvas)
  { branch: 1, tier: 1, x: 144, y: 325, parents: [],       pRank: 0, classSp: 0,  lv: 1  },
  { branch: 1, tier: 2, x: 272, y: 280, parents: [6],      pRank: 2, classSp: 0,  lv: 1  },
  { branch: 1, tier: 2, x: 272, y: 368, parents: [6],      pRank: 2, classSp: 0,  lv: 1  },
  { branch: 1, tier: 3, x: 422, y: 280, parents: [7],      pRank: 3, classSp: 12, lv: 10 },
  { branch: 1, tier: 3, x: 422, y: 368, parents: [8],      pRank: 2, classSp: 16, lv: 12 },
  { branch: 1, tier: 4, x: 568, y: 325, parents: [9, 10],  pRank: 3, classSp: 35, lv: 25 },
];

const REG_COSTS = [1, 1, 2, 2, 3];
const ULT_COSTS = [3, 5, 7];
const MIND_COSTS = [1, 1, 2, 2, 5]; // the last rank of Mind Control may hold a foe for two turns, so it costs more

function mkSkill(job, slot, name, kind, target, stamina, cd, icon, desc, extra = {}) {
  const layout = TREE_SLOTS[slot];
  const isUlt = kind === 'ultimate';
  const isPassive = kind === 'passive';
  return {
    id: job * 12 + slot,
    job,
    slot,
    branch: layout.branch,
    tier: layout.tier,
    x: layout.x,
    y: layout.y,
    parents: layout.parents.map(p => job * 12 + p),
    pRank: layout.pRank,
    classSp: layout.classSp,
    reqLv: layout.lv,
    name,
    kind,      // 'shot' | 'targeted' | 'instant' | 'passive' | 'ultimate'
    target,    // 'aim' | 'foe' | 'ground' | 'line' | 'all' | 'self' | 'dir'
    maxRank: isUlt ? 3 : 5,
    spCosts: extra.costs || (isUlt ? ULT_COSTS : REG_COSTS),
    stamina: isPassive ? 0 : stamina,
    cd: isPassive ? 0 : cd,
    rage: isUlt ? 100 : 0,
    icon,
    desc,
    legacy: extra.legacy ?? -1,
    key: extra.key || name.toLowerCase().replace(/[^a-z0-9]+/g, '_'),
  };
}

const SKILLS = [
  // ================= 0: RANGER =================
  // Branch A: Sharpshooter
  mkSkill(0, 0,  'Volley',           'shot',     'aim',    20, 2, 0,  'Fires a fan of arrows that spread out as they fly.', { legacy: 0 }),
  mkSkill(0, 1,  'Double Tap',       'shot',     'aim',    26, 2, 4,  'Fires two rapid high-accuracy shots along the same path.', { legacy: 4 }),
  mkSkill(0, 2,  'Eagle Eye',        'passive',  'self',   0,  0, 20, 'Passive: More critical hits, and stronger shots at far targets.'),
  mkSkill(0, 3,  'Piercing Arrow',   'shot',     'aim',    28, 2, 1,  'High-velocity arrow that ignores wind and pierces shields.', { legacy: 4 }),
  mkSkill(0, 4,  'Hailstorm',        'shot',     'aim',    32, 3, 1,  'Splits high overhead into a rain of arrows over a wide area.', { legacy: 1 }),
  mkSkill(0, 5,  'Starfall Barrage', 'ultimate', 'ground', 0,  5, 20, 'Ultimate (100 Rage): Calls a blazing storm of starlight arrows across a wide radius.', { legacy: 20 }),
  // Branch B: Windrunner
  mkSkill(0, 6,  'Blink',            'instant',  'self',   18, 2, 2,  'Jumps forward, even across gaps, without ending your turn.', { legacy: 2 }),
  mkSkill(0, 7,  'Brushcloak',       'instant',  'self',   22, 2, 21, 'Grants evasion (dodge next hit) and a leaf shield.', { legacy: 21 }),
  mkSkill(0, 8,  'Windstride',       'passive',  'self',   0,  0, 3,  'Passive: Moving costs less stamina and boosts your next shot after moving.'),
  mkSkill(0, 9,  'Trail Food',       'instant',  'self',   20, 3, 22, 'Restores HP and advances your next turn on the turn bar.', { legacy: 22 }),
  mkSkill(0, 10, 'Windflight',       'instant',  'self',   26, 3, 3,  'Long-range reposition that boosts your next shot velocity.', { legacy: 3 }),
  mkSkill(0, 11, 'Gale Phantom',     'ultimate', 'all',    0,  5, 21, 'Ultimate (100 Rage): 2-turn evasion and guaranteed emerald wind-blades slicing through all foes.', { legacy: 4 }),

  // ================= 1: MAGE =================
  // Branch A: Pyromancy & Storm
  mkSkill(1, 0,  'Fireball',         'shot',     'aim',    22, 2, 5,  'Blazing fireball shot that scorches targets for 2 turns.', { legacy: 5 }),
  mkSkill(1, 1,  'Chain Spark',      'shot',     'aim',    24, 2, 6,  'Lightning orb that leaps on to other foes close to the first.', { legacy: 6 }),
  mkSkill(1, 2,  'Elemental Surge',  'passive',  'self',   0,  0, 5,  'Passive: Boosts spell damage and burn/frost durations; crits restore stamina.'),
  mkSkill(1, 3,  'Gravity Well',     'shot',     'aim',    28, 3, 9,  'Pulls nearby enemies toward the impact point.', { legacy: 9 }),
  mkSkill(1, 4,  'Arcane Nova',      'targeted', 'ground', 32, 3, 6,  'Blasts a ring of pure magic that ignores partial defense.', { legacy: 6 }),
  mkSkill(1, 5,  'Meteor Shower',    'ultimate', 'ground', 0,  5, 23, 'Ultimate (100 Rage): Calls massive meteors that shatter terrain and scorch foes.', { legacy: 23 }),
  // Branch B: Frost & Chrono
  mkSkill(1, 6,  'Frost Bolt',       'shot',     'aim',    20, 2, 7,  'Chills the target and delays their next turn.', { legacy: 7 }),
  mkSkill(1, 7,  'Mana Well',        'instant',  'self',   18, 2, 25, 'Restores HP and surges +14 Rage toward your Ultimate.', { legacy: 25 }),
  mkSkill(1, 8,  'Temporal Echo',    'passive',  'self',   0,  0, 8,  'Passive: Chance to trim cooldowns by 1 turn and increases max stamina.'),
  mkSkill(1, 9,  'Time Rift',        'instant',  'self',   26, 3, 8,  'Pulls your next turn forward and trims active cooldowns.', { legacy: 8 }),
  mkSkill(1, 10, 'Ice Spires',       'targeted', 'ground', 30, 3, 24, 'Erupts jagged frost pillars from below, delaying nearby foes.', { legacy: 24 }),
  mkSkill(1, 11, 'Absolute Zero',    'ultimate', 'all',    0,  5, 24, 'Ultimate (100 Rage): Freezes all foes back on the turn bar and grants a reflective ice shield.', { legacy: 24 }),

  // ================= 2: GUARDIAN =================
  // Branch A: Fortress
  mkSkill(2, 0,  'Iron Shield',      'instant',  'self',   20, 2, 10, 'Raises a sturdy shell barrier that absorbs incoming damage.', { legacy: 10 }),
  mkSkill(2, 1,  'Mirror Carapace',  'instant',  'self',   24, 2, 11, 'Throws a part of the next hit back at whoever struck you.', { legacy: 11 }),
  mkSkill(2, 2,  'Thornshell',       'passive',  'self',   0,  0, 27, 'Passive: Boosts defense & shield power; foes hitting your shield take recoil damage.'),
  mkSkill(2, 3,  'Resolve',          'instant',  'self',   22, 3, 28, 'Grants a burst of shield and +10 Rage.', { legacy: 28 }),
  mkSkill(2, 4,  'Veil of Stone',    'instant',  'self',   26, 3, 14, 'Grants evasion and heavy damage reduction for 1-2 turns.', { legacy: 14 }),
  mkSkill(2, 5,  'Unbreakable Bastion','ultimate','self',  0,  5, 27, 'Ultimate (100 Rage): Massive shield, 2-turn damage reflection, debuff cleanse, and empowered counter.', { legacy: 27 }),
  // Branch B: Earthshaker
  mkSkill(2, 6,  'Dash',             'targeted', 'dir',    24, 2, 26, 'Charges into the first enemy for damage, heavy knockback, and turn delay.', { legacy: 26 }),
  mkSkill(2, 7,  'Tornado',          'shot',     'aim',    26, 2, 13, 'Summons a cyclone on impact that flings foes across the map.', { legacy: 13 }),
  mkSkill(2, 8,  'Heavy Impact',     'passive',  'self',   0,  0, 12, 'Passive: Boosts knockback distance, crater size, and wall-slam bonus damage.'),
  mkSkill(2, 9,  'Seismic Slam',     'targeted', 'ground', 28, 3, 12, 'Colossal molten gauntlet slams down, shattering terrain beneath enemies and slowing their turn.', { legacy: 12 }),
  mkSkill(2, 10, 'Quake',            'targeted', 'all',    34, 3, 12, 'Splits the terrain beneath every enemy, dropping them into craters.', { legacy: 12 }),
  mkSkill(2, 11, 'Cataclysm Shatter','ultimate', 'all',    0,  5, 12, 'Ultimate (100 Rage): Map-wide tectonic rift dealing heavy earth damage, knockback, and turn delay.', { legacy: 12 }),

  // ================= 3: HEALER =================
  // Branch A: Grove Sanctuary
  mkSkill(3, 0,  'Mend',             'instant',  'self',   20, 2, 15, 'Restores HP and cleanses 1 debuff or poison.', { legacy: 15 }),
  mkSkill(3, 1,  'Sanctum',          'instant',  'self',   24, 2, 30, 'Wraps you and all allies (including minions) in a petal shield.', { legacy: 30 }),
  mkSkill(3, 2,  'Verdant Roots',    'passive',  'self',   0,  0, 31, 'Passive: Regenerates HP at the start of each turn and boosts healing power.'),
  mkSkill(3, 3,  'Revive',           'instant',  'self',   28, 4, 19, 'Plants a Rebirth Seed. If you fall, it brings you back once.', { legacy: 19 }),
  mkSkill(3, 4,  'Bloom',            'instant',  'self',   30, 3, 31, 'Heavy team-wide heal plus a 2-turn regeneration buff.', { legacy: 31 }),
  mkSkill(3, 5,  'Worldtree Blessing','ultimate','self',   0,  5, 31, 'Ultimate (100 Rage): Massive team heal, full cleanse, Sanctum shield, Rebirth Seed, and haste.', { legacy: 31 }),
  // Branch B: Briar & Venom
  mkSkill(3, 6,  'Venom Spore',      'shot',     'aim',    20, 2, 17, 'Coats the target in stacking poison for 2-3 turns.', { legacy: 17 }),
  mkSkill(3, 7,  'Life Drain',       'shot',     'aim',    24, 2, 16, 'Leeching orb that steals HP from the enemy to heal you.', { legacy: 16 }),
  mkSkill(3, 8,  'Toxic Sap',        'passive',  'self',   0,  0, 29, 'Passive: Poisoned foes deal less damage and take extra damage from your attacks.'),
  mkSkill(3, 9,  'Briar Lash',       'targeted', 'foe',    26, 2, 29, 'Strikes a chosen foe with thorny vines, draining HP and applying venom.', { legacy: 29 }),
  mkSkill(3, 10, 'Thorn Sprite',     'instant',  'self',   30, 3, 18, 'Summons a nature sprite (max 2) that attacks foes and heals you.', { legacy: 18 }),
  mkSkill(3, 11, 'Plague of Thorns', 'ultimate', 'all',    0,  5, 29, 'Ultimate (100 Rage): Erupts brambles under all foes for heavy venom damage and team life drain.', { legacy: 29 }),

  // ================= 4: BOMBARDIER =================
  // Branch A: Demolition
  mkSkill(4, 0,  'Cluster Bomb',     'shot',     'aim',    22, 2, 1,  'Splits mid-air into small bombs that blanket a wide zone and carve craters.', { legacy: 0 }),
  mkSkill(4, 1,  'Homing Rocket',    'shot',     'aim',    26, 2, 5,  'A rocket that learns to steer itself towards your foe as it grows.', { legacy: 5 }),
  mkSkill(4, 2,  'Blast Plating',    'passive',  'self',   0,  0, 10, 'Passive: Reduces splash/self-damage taken and deepens your craters.'),
  mkSkill(4, 3,  'Kamikaze Beetle',  'instant',  'self',   30, 3, 18, 'Sends out a walking bomb that marches to the nearest foe and blows up after two turns.', { legacy: 18 }),
  mkSkill(4, 4,  'Napalm Shell',     'shot',     'aim',    30, 3, 23, 'Ignites the crater for 2-3 turns, scorching enemies inside.', { legacy: 5 }),
  mkSkill(4, 5,  'Carpet Airstrike', 'ultimate', 'ground', 0,  5, 23, 'Ultimate (100 Rage): Clockwork squadron drops heavy bombs across a wide strip.', { legacy: 23 }),
  // Branch B: Precision Tech
  mkSkill(4, 6,  'Burst Rifle',      'shot',     'aim',    20, 2, 4,  'Rapid 3-round linear burst with low gravity drop and bonus crit chance.', { legacy: 4 }),
  mkSkill(4, 7,  'Piercing Laser',   'targeted', 'line',   26, 2, 6,  'Aimable 2D rail-laser piercing shields, lined-up foes, and props. Higher ranks extend beam reach.', { legacy: 6 }),
  mkSkill(4, 8,  'Overclock',        'passive',  'self',   0,  0, 8,  'Passive: Every hit in a row adds 5% damage, up to 5 times. At full power, your skills come back a turn sooner. Starts again with every wave.'),
  mkSkill(4, 9,  'Auto-Turret',      'targeted', 'ground', 28, 3, 18, 'Sets up a clockwork turret (max 1) that fires at foes in range for 3 turns. Higher ranks reach further.', { legacy: 18 }),
  mkSkill(4, 10, 'EMP Pulse',        'targeted', 'ground', 30, 3, 9,  'Strips enemy shields, drains enemy Rage, and adds +1 turn to their cooldowns.', { legacy: 9 }),
  mkSkill(4, 11, 'Orbital Solar Beam','ultimate','ground', 0,  5, 20, 'Ultimate (100 Rage): Giant sky-to-ground laser dealing heavy true damage and carving a deep trench.', { legacy: 23 }),

  // ================= 5: NECROMANCER =================
  // Branch A: Soulreaper
  mkSkill(5, 0,  'Shadow Bolt',      'shot',     'aim',    20, 2, 17, 'Cursed orb dealing dark damage and applying Wither (-def/-heal for 2 turns).', { legacy: 17 }),
  mkSkill(5, 1,  'Soul Siphon',      'targeted', 'foe',    24, 2, 16, 'Drains HP from a foe within range, healing you and granting Rage. Higher ranks expand reach.', { legacy: 16 }),
  mkSkill(5, 2,  "Reaper's Tally",   'passive',  'self',   0,  0, 29, 'Passive: Every enemy you defeat makes your Attack stronger, up to 5 times. Starts again with every wave.'),
  mkSkill(5, 3,  'Plague Cloud',     'targeted', 'ground', 28, 3, 17, 'Lingering dark miasma for 3 turns that poisons and delays foes inside.', { legacy: 17 }),
  mkSkill(5, 4,  'Hex of Frailty',   'targeted', 'foe',    26, 3, 14, 'Curses a foe: its shield breaks and every hit hurts it more.', { legacy: 17 }),
  mkSkill(5, 5,  'Death Sentence',   'ultimate', 'foe',    0,  6, 29, 'Ultimate (100 Rage): Ends a weakened foe at once. Bosses take massive damage, and fall when little health is left.', { legacy: 5 }),
  // Branch B: Dominion
  mkSkill(5, 6,  'Raise Husk',       'instant',  'self',   22, 2, 18, 'Raises a bone beetle for 4 turns: horn up close, soul breath from afar. Rank 3 raises the Horned Husk, whose horn throws foes back, rank 5 the Dread Husk, whose horn also withers.', { legacy: 18 }),
  mkSkill(5, 7,  'Bone Ward',        'instant',  'self',   22, 2, 11, 'Wraps you and your minions in bone armor that reflects incoming damage.', { legacy: 11 }),
  mkSkill(5, 8,  'Dark Pact',        'passive',  'self',   0,  0, 27, 'Passive: Boosts minion HP/damage; minions explode in dark splash damage when killed.'),
  mkSkill(5, 9,  'Mind Control',     'targeted', 'foe',    30, 3, 9,  'On its next turn the enemy fights for you: it uses its own attacks and spells on its friends, and whatever it summons stays on your side. Alone, it strikes itself and loses Rage. Rank 5: 30% chance to control it for 2 turns.', { legacy: 9, costs: MIND_COSTS }),
  mkSkill(5, 10, 'Soul Detonate',    'instant',  'self',   24, 3, 23, 'Sacrifices active minions for heavy dark blasts and restores stamina + Rage.', { legacy: 23 }),
  mkSkill(5, 11, 'Legion of the Hollow','ultimate','self', 0,  6, 18, 'Ultimate (100 Rage): Summons 3 empowered spectral beetles + Bone Ward that immediately volley foes.', { legacy: 18 }),
];

const WEAPON_CLASS = [0, 2, 2, 5, 4, 0, 5, 1, 4, 1, 3, 3];

function skillById(id) { return SKILLS[id] || null; }
function maxBattleSlots(lv = S.lv) { return lv >= 150 ? 6 : lv >= 100 ? 5 : lv >= 50 ? 4 : 3; }
function maxUnlockedClasses(lv = S.lv) { return lv >= 150 ? 4 : lv >= 100 ? 3 : lv >= 50 ? 2 : 1; }
function maxEquippedUlts(lv = S.lv) { return lv >= 100 ? 2 : 1; }
function unlockedClasses() { return Array.isArray(S.classes) && S.classes.length ? S.classes : [S.job || 0]; }
function hasClass(job) { return unlockedClasses().includes(job); }

function spSpentInSkill(id) {
  const sk = skillById(id);
  const r = S.skills[id] || 0;
  if (!sk || !r) return 0;
  let total = 0;
  for (let k = 0; k < Math.min(r, sk.maxRank); k++) total += sk.spCosts[k];
  return total;
}

function classSpSpent(job) {
  let total = 0;
  for (let s = 0; s < 12; s++) total += spSpentInSkill(job * 12 + s);
  return total;
}

function nextSkillCost(id) {
  const sk = skillById(id);
  const r = S.skills[id] || 0;
  if (!sk || r >= sk.maxRank) return 0;
  return sk.spCosts[r];
}

function canLearnSkill(id) {
  const sk = skillById(id);
  if (!sk) return { ok: false, reason: 'Unknown skill', cost: 0 };
  const r = S.skills[id] || 0;
  if (!hasClass(sk.job)) return { ok: false, reason: 'Unlock ' + CLASSES[sk.job].name + ' first', cost: 0 };
  if (r >= sk.maxRank) return { ok: false, reason: 'Max rank', cost: 0 };
  if (S.lv < sk.reqLv) return { ok: false, reason: 'Requires Lv ' + sk.reqLv, cost: sk.spCosts[r] };
  const spent = classSpSpent(sk.job);
  if (spent < sk.classSp) return { ok: false, reason: 'Requires ' + sk.classSp + ' SP in ' + CLASSES[sk.job].name + ' (' + spent + '/' + sk.classSp + ')', cost: sk.spCosts[r] };
  for (let pid of sk.parents) {
    if ((S.skills[pid] || 0) < sk.pRank) {
      return { ok: false, reason: 'Requires ' + skillById(pid).name + ' Rank ' + sk.pRank, cost: sk.spCosts[r] };
    }
  }
  const cost = sk.spCosts[r];
  if (S.sp < cost) return { ok: false, reason: 'Need ' + cost + ' SP', cost };
  return { ok: true, reason: '', cost };
}

function respecCost(job) {
  return Math.max(150, classSpSpent(job) * 25);
}

function respecClass(job) {
  const spent = classSpSpent(job);
  if (!spent) return toast('No SP invested in ' + CLASSES[job].name);
  const fee = respecCost(job);
  gameConfirm('Reset Skills', 'Reset all <b>' + CLASSES[job].name + '</b> skills for <b>' + fee + ' gold</b> and refund <b>' + spent + ' SP</b>?', () => {
    if (!pay(fee)) return;
    for (let s = 0; s < 12; s++) {
      const id = job * 12 + s;
      delete S.skills[id];
      S.load = S.load.filter(x => x !== id);
    }
    S.sp += spent;
    ensureDefaultLoad();
    save();
    chime('loot');
    toast('Refunded ' + spent + ' SP');
    branches(job, job * 12);
  }, 'Reset Skills', true);
  branches(job, job * 12);
}

function ensureDefaultLoad() {
  const cap = maxBattleSlots(S.lv);
  S.load = (S.load || []).filter(id => {
    const sk = skillById(id);
    return sk && sk.kind !== 'passive' && hasClass(sk.job) && (S.skills[id] || 0) > 0;
  }).slice(0, cap);
  if (!S.load.length) {
    const b0 = unlockedClasses()[0] * 12;
    S.skills[b0] = Math.max(1, S.skills[b0] || 0);
    S.load = [b0];
  }
}

function migrateSkillState(v) {
  if (!Array.isArray(v.classes) || !v.classes.length) {
    const c = [clamp(v.job || 0, 0, CLASSES.length - 1)];
    if (typeof v.second === 'number' && v.second >= 0 && v.second < CLASSES.length && !c.includes(v.second)) {
      c.push(v.second);
    }
    v.classes = c;
  }
  v.job = v.classes[0];
  v.crests = typeof v.crests === 'number' ? v.crests : 0;
  // Existing progressed saves keep their birth class; brand-new saves prompt birth class selection
  if (v.born === undefined) {
    v.born = (v.lv > 1 || v.clears > 0 || v.xp > 0) ? 1 : 0;
  }
  if (v.skillVer !== 2) {
    // Refund any old v1 SP cleanly so players can allocate in the new 12-node trees
    let oldSpent = 0;
    if (v.skills && typeof v.skills === 'object') {
      for (let r of Object.values(v.skills)) {
        if (typeof r === 'number' && r > 0) oldSpent += (r * (r + 1)) / 2;
      }
    }
    v.sp = Math.max(v.sp || 0, 3 + Math.max(0, (v.lv || 1) - 1) * 2);
    if (oldSpent > 0 && v.lv > 1) v.sp = Math.max(v.sp, 3 + (v.lv - 1) * 2);
    const start0 = v.classes[0] * 12;
    const start1 = v.classes[0] * 12 + 6;
    v.skills = { [start0]: 1, [start1]: 1 };
    v.load = [start0, start1];
    v.skillVer = 2;
  }
  v.reb = 0;
  v.second = v.classes[1] ?? -1;
  return v;
}

function classEmblem(job, size = 56) {
  const j = clamp(job || 0, 0, 5);
  return `<i aria-hidden="true" class="cls-emblem" style="width:${size}px;height:${size}px;background-position:${(j % 3) * 50}% ${Math.floor(j / 3) * 100}%"></i>`;
}

function uiBtn(label, onclick, cls = '', disabled = false) {
  return `<button type="button" class="ui-btn ${cls}" onclick="${onclick}"${disabled ? ' disabled' : ''}>${label}</button>`;
}
