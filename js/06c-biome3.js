/* Biome 3 (Ambersteppe Cliffs): moves that walk, leap and dash, the potions, the honey pots, and the sun-and-honey look */

const B3_SKILLS = new Set(['antlion_hop', 'resin_dash', 'honey_sip', 'mantis_charge', 'mantis_hop', 'wax_march', 'honey_fountain', 'crystal_bask', 'resin_barrel']);
// colour of each shot kind: tail, glow and launch burst all follow it
const SHOT_HUE = { acorn: '#e0a058', sap: '#ffc02e', spore: '#b072ff', bramble: '#6aff74', dew: '#64ebff', moon: '#cfb2ff', sun: '#ffd83a', amber: '#ffa62a' };
const B3_HONEY_SLOT = 3;
// scenery the Mortar can draw honey from: the comb, the barrel and the dripping stump
const B3_HONEY_PROPS = [0, 3, 7];
const B3_CRYSTAL_SLOT = 4;

function isB3(u) { return !!(u && u.type >= 34 && u.type <= 45); }

// Projectiles in this biome are sun and amber: the woodland kinds are swapped out
function b3Shot(u, cfg) {
  if (!isB3(u)) return cfg;
  const swap = { moon: 'sun', bramble: 'amber', acorn: 'amber' }[cfg.b1Proj];
  const out = { ...cfg, b1Proj: swap || cfg.b1Proj, b3: true };
  if (u.type === 38 || u.type === 39) out.tail = '#ffe436';
  return out;
}

/* ---------- Shots ---------- */
function drawShotTail(p) {
  const t = p.trail;
  if (!t || t.length < 2 || p.b5 && (p.b1Proj === 'steam' || p.b1Proj === 'frost')) return; // those two are clouds: vapourShot
  const col = p.tail || SHOT_HUE[p.b1Proj] || '#ffe28a';
  const width = Math.max(7, (p.b1Scale || 40) * 0.34);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineCap = 'round';
  ctx.strokeStyle = col;
  const n = t.length;
  for (let i = 1; i <= n; i++) {
    const f = i / n, a = t[i - 1], b = i === n ? [p.x, p.y] : t[i];
    const x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2, l = Math.hypot(b[0] - a[0], b[1] - a[1]), r = Math.atan2(b[1] - a[1], b[0] - a[0]), w = width * f;
    ctx.save(); ctx.translate(x, y); ctx.rotate(r); // blurred light that melts into the next stretch
    ctx.globalAlpha = f * f * 0.42; light(0, 0, l * 1.1 + w * 1.6, col, w * 1.9);
    ctx.globalAlpha = f * 0.42; light(0, 0, l * 1.1 + w * .7, col, w * .75); ctx.restore();
  }
  ctx.globalAlpha = 1;
  ctx.restore();
  light(p.x, p.y, (p.b1Scale || 40) * 1.3, col + '66');
}

function drawSunOrb(x, y, r, t) {
  light(x, y, r * 3.2, '#ffd83a88');
  ctx.save();
  ctx.translate(x, y);
  ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = '#ffd83a'; ctx.lineCap = 'round';
  for (let k = 0; k < 8; k++) {
    const a = t * 2.6 + k * Math.PI / 4, len = r * (1.55 + 0.3 * Math.sin(t * 9 + k * 2));
    ctx.lineWidth = r * 0.16;
    ctx.beginPath(); ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r); ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len); ctx.stroke();
  }
  fxDot(0, 0, r * 1.05, r * 1.05, '#ffb21e');
  fxDot(0, 0, r * 0.68, r * 0.68, '#ffe66a');
  fxDot(0, 0, r * 0.32, r * 0.32, '#ffffff');
  ctx.restore();
}

function drawBiome3Shot(p) {
  if (p.b1Proj === 'sun') { drawSunOrb(p.x, p.y, (p.b1Scale || 40) * 0.36, time); return true; }
  if (p.b1Proj === 'amber') {
    const r = (p.b1Scale || 40) * 0.42;
    light(p.x, p.y, r * 3, '#ffa62a77');
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate((p.age || 0) * (p.vx >= 0 ? 11 : -11));
    ctx.beginPath();
    [[1.15, 0], [0.4, 0.78], [-0.72, 0.66], [-1.02, -0.18], [-0.3, -0.9], [0.66, -0.62]].forEach(([x, y], i) => i ? ctx.lineTo(x * r, y * r) : ctx.moveTo(x * r, y * r));
    ctx.closePath();
    const g = ctx.createLinearGradient(-r, -r, r, r);
    g.addColorStop(0, '#fff0a0'); g.addColorStop(0.45, '#ffad2c'); g.addColorStop(1, '#a84f08');
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = '#6e3306'; ctx.lineWidth = 2; ctx.stroke();
    ctx.strokeStyle = '#fff4c0'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-r * 0.6, -r * 0.2); ctx.lineTo(r * 0.1, -r * 0.55); ctx.lineTo(r * 0.55, -r * 0.3); ctx.stroke();
    ctx.restore();
    return true;
  }
  return false;
}

function onBiome3Blast(p) {
  if (!p.b3) return;
  const col = p.tail || SHOT_HUE[p.b1Proj] || '#ffc838';
  b2Sfx(p.b1Proj === 'sun' ? 'sun_hit' : p.b1Proj === 'sap' ? 'honey_splat' : 'amber_hit');
  burst(p.x, p.y, col, 18);
  if (typeof spawnSparks === 'function') spawnSparks(p.x, p.y - 8, col, 12, 210);
}

/* ---------- Honey pots in the scenery ---------- */
function b3Pots(slots = [B3_HONEY_SLOT]) {
  if (!B || B.biomeIdx !== 2 || !B.propLayout) return [];
  return B.propLayout.filter(o => slots.includes(o.slot) && !o.uprooted && !o.fall).map(o => {
    const sc = BIOME_PROP_FX?.[2]?.[o.slot]?.sc || 1;
    return { o, x: o.x, top: floorAt(o.x) - o.w * sc * (o.slot === 7 ? 0.42 : 0.78) };
  });
}
function b3HoneyProp(u) {
  return b3Pots([B3_HONEY_SLOT]).filter(o => Math.abs(o.x - u.x) < 460).sort((a, b) => Math.abs(a.x - u.x) - Math.abs(b.x - u.x))[0] || null;
}
function b3PotNear(u) {
  return b3Pots().filter(o => Math.abs(o.x - u.x) < 620).sort((a, b) => Math.abs(a.x - u.x) - Math.abs(b.x - u.x))[0] || null;
}
// a barrel close enough to the hero that knocking it over will catch them
function b3Barrel(u) {
  const hero = closest(u);
  if (!hero) return null;
  return b3Pots().filter(o => Math.abs(o.x - u.x) < 2400 && Math.abs(o.x - hero.x) < 380).sort((a, b) => Math.abs(a.x - hero.x) - Math.abs(b.x - hero.x))[0] || null;
}
function b3Crystal(u) {
  return b3Pots([B3_CRYSTAL_SLOT]).filter(o => Math.abs(o.x - u.x) < 520).sort((a, b) => Math.abs(a.x - u.x) - Math.abs(b.x - u.x))[0] || null;
}
// every cicada, mortar and Amberback gets the scenery it uses somewhere within its reach
function b3PlacePots(layout) {
  if (!B || B.biomeIdx !== 2) return;
  for (const u of B.units || []) {
    const need = { 42: [[B3_HONEY_SLOT], 520], 36: [[B3_HONEY_SLOT], 420], 35: [[B3_CRYSTAL_SLOT], 320], 41: [[B3_HONEY_SLOT], 520] }[u.type];
    if (!need) continue;
    const [slots, reach] = need;
    // the Crusher's barrel belongs between it and the hero, where toppling it counts
    const hero = u.type === 41 && closest(u);
    if (hero) {
      if (layout.some(o => o.slot === B3_HONEY_SLOT && Math.abs(o.x - hero.x) < 360)) continue;
      const x = clamp(hero.x + (u.x >= hero.x ? 250 : -250), 90, worldW() - 90);
      const near = layout.filter(o => ![...B3_HONEY_PROPS, B3_CRYSTAL_SLOT].includes(o.slot) && Math.abs(o.x - x) < 140)[0];
      if (near) { near.slot = B3_HONEY_SLOT; near.w = Math.max(near.w, 158); }
      else layout.push({ x, w: 158, slot: B3_HONEY_SLOT, j: 1, uprooted: false });
      continue;
    }
    if (layout.some(o => slots.includes(o.slot) && Math.abs(o.x - u.x) < reach)) continue;
    // turn a nearby piece of scenery into it, or stand a new one a short walk toward the middle
    const want = u.type === 35 ? B3_CRYSTAL_SLOT : B3_HONEY_SLOT, taken = [...B3_HONEY_PROPS, B3_CRYSTAL_SLOT];
    const spot = layout.filter(o => !taken.includes(o.slot) && Math.abs(o.x - u.x) > 60 && Math.abs(o.x - u.x) < reach).sort((a, b) => Math.abs(a.x - u.x) - Math.abs(b.x - u.x))[0];
    if (spot) { spot.slot = want; spot.w = Math.max(spot.w, 158); }
    else layout.push({ x: clamp(u.x + (u.x > worldW() / 2 ? -210 : 210), 90, worldW() - 90), w: 158, slot: want, j: 1, uprooted: false });
  }
}

/* ---------- Apothecary potions ---------- */
function b3DropPotions(u) {
  if (!B) return;
  if (!B.potions) B.potions = [];
  const back = u.x - (u.dir || 1) * 26;
  B.potions.push({
    x: clamp(back, 60, worldW() - 60), born: time, fuse: false, rad: 380,
    dmg: Math.max(24, Math.round(u.atk * 1.5)),
    fromY: floorAt(u.x) - 150
  });
  b2Sfx('glass');
  label(u, '🧪 Potions dropped!', '#ffcf54', true);
}

// the fuse lets the hero take one whole turn to get clear
function b3TurnStart(actorUnit) {
  // a toppled barrel lies there through one turn, then it is gone
  for (const o of (B && B.propLayout) || []) {
    if (!o.fall || o.uprooted || ++o.fall.turns < 2) continue;
    o.uprooted = true;
    burst(o.x, floorAt(o.x) - 30, '#c9a26a', 18);
    if (typeof spawnSmoke === 'function') for (let k = 0; k < 6; k++) spawnSmoke(o.x + (k - 3) * 16, floorAt(o.x) - 20, (k - 3) * 26, -34, 16, 'rgba(176,138,92,0.5)', 0.6, 1.7);
  }
  if (!B || !B.potions || !B.potions.length) return;
  for (const p of [...B.potions]) {
    if (p.fuse && actorUnit.npc) b3Explode(p);
    else if (p.fuse === false && !actorUnit.npc) p.fuse = true;
    else if (p.fuse && !actorUnit.npc) b3Explode(p);
  }
}

function b3Explode(p) {
  B.potions = B.potions.filter(q => q !== p);
  const y = floorAt(p.x);
  b2Sfx('potion_blast');
  B.shake = S.fx ? 28 : 0;
  if (S.fx) { B.flash = Math.max(B.flash || 0, 0.3); B.flashCol = '#ffd060'; }
  if (typeof triggerHitstop === 'function') triggerHitstop(80);
  if (!B.splats) B.splats = [];
  B.splats.push({ x: p.x, t: time, rad: p.rad });
  for (const v of alive()) {
    const [cx, cy] = unitCenter(v);
    if (Math.hypot(cx - p.x, cy - (y - 40)) > p.rad) continue;
    damage(v, p.dmg, null);
    label(v, '🍯 Honey Burst −' + p.dmg, '#ffc02e', true);
  }
}

/* ---------- The Matriarch ---------- */
// timed to her sheets (15 fps): the bolt leaves the staff on frame 20 of 42, the ground ring bursts on frame 28 of 48
function b3BossPose(u, slot) {
  const slam = slot === 'attack2';
  u._castSlot = slot;
  u._castMirror = 0;
  u._bossAnimT = 0.001;
  u._bossAnimDur = slam ? 48 / 15 : 42 / 15;
  u._castDelay = slam ? 28 / 15 : 20 / 15;
}
function b3Matriarch(u, slot, fn) {
  b3BossPose(u, slot);
  chime('boss3_cast');
  B.b1Act = { kind: 'matriarch', u, t: 0, release: u._castDelay, dur: u._bossAnimDur, fn };
  B.state = 'b1act'; B.elapsed = 0;
  return true;
}

// while an act runs: the view eases in on whoever is working a prop, or takes in the Matriarch and her mark
function b3Camera() {
  const a = B && B.state === 'b1act' && B.b1Act;
  if (!a || !a.u || !isB3(a.u)) return null;
  const u = a.u, hero = a.target || closest(u);
  if (a.kind === 'b3_fountain') {
    if (a.phase !== 'gush' || !hero) return { x: u.x, zoom: 0.96 };
    const k = clamp((a.clock || 0) / 0.75, 0, 1), e = k * k * (3 - 2 * k);
    // swings across with the downpour, ending a little past the middle so the hero is well inside the frame
    return { x: u.x + (hero.x - u.x) * (0.3 + 0.7 * e), zoom: 0.86 };
  }
  if (a.kind === 'b3_barrel') return a.phase === 'topple' ? { x: a.rollTo, zoom: 0.96, fast: true } : { x: u.x + (u.dir || 1) * 110, zoom: 0.92, fast: true };
  if (a.kind === 'b3_sip') return { x: (u.x + a.pot.x) / 2, zoom: 1.0 };
  if (a.kind === 'b3_bask') return { x: a.gem.x, zoom: 1.04 };
  if (a.kind === 'matriarch' && hero) {
    const gap = Math.abs(hero.x - u.x);
    return { x: (u.x + hero.x) / 2, zoom: clamp(1280 / (gap + 620), 0.68, 0.95) };
  }
  return null;
}

// the bolt on her sheet, carried on from the staff to whoever it is aimed at
function b3Sunbolt(u, hero, p2) {
  const act = B.b1Act;
  const hits = p2 ? [0, 0.22, 0.44] : [0, 0.34], mul = p2 ? 0.52 : 0.68;
  act.beam = { t: 0, max: 0.74 };
  b2Sfx('sun_hit'); b2Sfx('gush');
  B.shake = S.fx ? 10 : 0;
  let next = 0;
  act.tick = dt => {
    act.beam.t += dt;
    while (next < hits.length && act.beam.t >= hits[next] && hero.hp > 0) {
      next++;
      b3Hit(u, hero, mul, '⚡ Sunbolt!', '#ffe464');
      hero.dot = Math.max(hero.dot || 0, Math.max(10, Math.round(u.atk * 0.24)));
      if (p2) { hero.frailty = Math.max(hero.frailty || 0, 2); hero.frailtyPct = 0.28; }
    }
  };
}

// the ring she strikes into the ground runs out both ways along it
function b3Shockwave(u, hero) {
  const act = B.b1Act, box = enemy3StateDrawBox(u), x = u.x + u.dir * box.w * 0.5;
  act.wave = { x, t: 0, speed: 1000, reach: 920 };
  b2Sfx('potion_blast'); b2Sfx('mud_hit');
  B.shake = S.fx ? 22 : 0;
  burst(x, floorAt(x) - 12, '#ffe464', 34);
  act.tick = dt => {
    const w = act.wave;
    w.t += dt;
    const front = w.t * w.speed;
    if (!w.hit && hero.hp > 0 && front >= Math.abs(hero.x - w.x) && Math.abs(hero.x - w.x) <= w.reach) {
      w.hit = true;
      b3Hit(u, hero, 1.5, '⚡ Amber Slam!', '#ffb838');
      hero.dot = Math.max(hero.dot || 0, Math.max(10, Math.round(u.atk * 0.24)));
    }
  };
}

// her summons drop out of a shaft of light where the bolt ends
function b3SummonArrival(u, type) {
  const box = enemy3StateDrawBox(u), hero = closest(u);
  let x = u.x + u.dir * box.w * 1.4;
  if (hero && (x - hero.x) * u.dir > -130) x = hero.x - u.dir * 130;
  x = clamp(x, 90, worldW() - 90);
  if (isLavaAt(x)) x = safeSpawnX(x, 90, worldW() - 90);
  const m = spawnBiome1Summon(u, type, x);
  if (!m) return;
  m.x = x; m.y = floorAt(x); m._jumpY = 420;
  if (!B.arrivals) B.arrivals = [];
  B.arrivals.push({ m, t: time });
  b2Sfx('summon'); b2Sfx('shine');
}

/* ---------- Skills that move the body ---------- */
function executeBiome3Skill(u, intent) {
  const sk = intent.b1Skill, cd = u._b1Cd, hero = closest(u);
  if (!hero) return false;
  const side = u.x >= hero.x ? 1 : -1;
  u.dir = -side;
  const start = a => { B.b1Act = { u, target: hero, t: 0, phase: 'ready', startX: u.x, side, ...a }; B.state = 'b1act'; B.elapsed = 0; return true; };
  const safeX = x => clamp(x, 70, worldW() - 70);

  if (sk === 'antlion_hop') {
    cd.hop = 3;
    label(u, '🏜 Pouncing Hop!', '#f2b25c', true);
    b2Sfx('leap');
    return start({ kind: 'b3_hop_strike', strikeX: safeX(hero.x + side * 70) });
  }
  if (sk === 'resin_dash') {
    cd.dash = 3;
    label(u, '🔥 Resin Charge!', '#ffb04a', true);
    b2Sfx('charge');
    return start({ kind: 'b3_charge', speed: 760, strikeX: safeX(hero.x + side * 80), dmgMul: 1.4, goo: true, tag: '💥 Resin Rammed!', col: '#ff9c34' });
  }
  if (sk === 'resin_barrel') {
    const pot = b3Barrel(u);
    if (!pot) return false;
    cd.barrel = 5; cd.dash = 2;
    const from = u.x >= pot.x ? 1 : -1;
    u.dir = -from;
    label(u, '🛢️ Barrel Breaker!', '#ffb04a', true);
    b2Sfx('charge');
    return start({ kind: 'b3_barrel', pot, strikeX: safeX(pot.x + from * 96), from });
  }
  if (sk === 'mantis_charge') {
    cd.charge = 2;
    label(u, '⚔ Blade Rush!', '#ffaa42', true);
    b2Sfx('charge');
    return start({ kind: 'b3_charge', speed: 720, strikeX: safeX(hero.x + side * 74), dmgMul: 1.25, tag: '⚔ Sliced!', col: '#ffaa42' });
  }
  if (sk === 'mantis_hop') {
    cd.hop = 3;
    // over the hero's head, to strike from the other side; back off instead where there is no room
    let landX = clamp(hero.x - side * 210, 60, worldW() - 60);
    if (Math.abs(landX - hero.x) < 90 || isLavaAt(landX)) landX = safeSpawnX(safeX(hero.x + side * 330), 90, worldW() - 90);
    label(u, '🦗 Vaulting Feint!', '#ffdf6e', true);
    b2Sfx('leap');
    return start({ kind: 'b3_vault', landX, hit: false });
  }
  if (sk === 'honey_sip') {
    const pot = b3PotNear(u);
    if (!pot) return false;
    cd.sip = 3;
    u._flyRot = 0;
    const hoverY = ENEMY_3STATE[u.type].hoverY || 132, startAlt = u.flyAlt || 0;
    label(u, '🍯 Honey Run!', '#ffdf6e', true);
    b2Sfx('buzz');
    return start({ kind: 'b3_sip', pot, hoverY, startAlt, startY: u.y - hoverY - startAlt, homeX: u.x });
  }
  if (sk === 'crystal_bask') {
    const gem = b3Crystal(u);
    if (!gem) return false;
    cd.bask = 3;
    // stands beside the crystal, on the side facing the hero
    let toX = safeX(gem.x + (hero.x >= gem.x ? 1 : -1) * 92);
    if (isLavaAt(toX)) toX = u.x;
    label(u, '💎 Amber Basking', '#ffe066', true);
    return start({ kind: 'b3_bask', gem, toX, step: 0 });
  }
  if (sk === 'honey_fountain') {
    const prop = b3HoneyProp(u);
    if (!prop) return false;
    cd.fountain = 4;
    label(u, '🍯 To the barrel!', '#ffc02e', true);
    return start({ kind: 'b3_fountain', phase: 'walk', pot: prop, toX: safeX(prop.x), drops: [], step: 0, flight: 1.05 });
  }
  if (sk === 'wax_march') {
    // walks up, and stabs as soon as the spear reaches
    const reach = 130, dist = Math.abs(hero.x - u.x);
    const walk = clamp(dist - 100, 0, 230);
    let toX = safeX(u.x - side * walk);
    if (isLavaAt(toX)) toX = u.x;
    return start({ kind: 'b3_march', toX, reach, step: 0 });
  }
  return false;
}

function b3Hit(u, t, mul, tag, col) {
  if (!t || t.hp <= 0) return;
  const def = t.wither > 0 ? t.def * 0.75 : t.def;
  damage(t, Math.max(12, Math.round(mitigateDef(u.atk * mul, def))), u);
  label(t, tag, col, true);
  burst(t.x, t.y - 48, col, 24);
  B.fx.push({ ring: 90, life: 0.34, max: 0.34, x: t.x, y: t.y - 48, col, vx: 0, vy: 0 });
  B.shake = S.fx ? 12 : 0;
  if (typeof triggerHitstop === 'function') triggerHitstop(48);
}

function b3Goo(u, x, rad = 96, turns = 3) {
  if (!B.sapZones) B.sapZones = [];
  B.sapZones.push({ x, rad, turns, t: 0, team: u.team, resin: true });
  if (B.sapZones.length > 6) B.sapZones.shift();
  b2Sfx('honey_splat');
  burst(x, floorAt(x) - 10, '#ff9c34', 24);
}

function stepBiome3Act(act, dt) {
  const u = act.u, hero = act.target;
  const end = () => { u._crouch = 0; u._walking = false; u._jumpY = 0; u._flyRot = null; B.b1Act = null; B.state = 'wait'; B.elapsed = 0; B.waitHold = 0.4; if (hero) u.dir = hero.x >= u.x ? 1 : -1; };
  const place = x => { u.x = clamp(x, 40, worldW() - 40); u.y = floorAt(u.x); };
  const goal = act.pot ? (u.x + act.pot.x) / 2 : hero ? (u.x * 0.6 + hero.x * 0.4) : u.x;
  B.watch = (B.watch ?? goal) + (goal - (B.watch ?? goal)) * Math.min(1, dt * 5);
  const next = phase => { act.phase = phase; act.t = 0; };
  const ease = p => p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
  if (u.type === 43) b3MantisMotion(act);
  const jump = (from, to, p, height) => { place(from + (to - from) * p); u._jumpY = Math.sin(p * Math.PI) * height; };

  if (act.kind === 'b3_hop_strike') {
    if (act.phase === 'ready') { if (act.t > 0.18) next('out'); }
    else if (act.phase === 'out') {
      const p = clamp(act.t / 0.48, 0, 1);
      u.dir = -act.side;
      jump(act.startX, act.strikeX, p, 190);
      if (p >= 1) { u.kick = 1; b3Hit(u, hero, 1.35, '💥 Pounced!', '#f2b25c'); b2Sfx('mud_hit'); if (typeof spawnSmoke === 'function') for (let k = 0; k < 6; k++) spawnSmoke(u.x + (k - 3) * 14, u.y - 6, (k - 3) * 40, -30, 16, 'rgba(196,150,90,0.55)', 0.5, 1.6); next('strike'); }
    } else if (act.phase === 'strike') { if (act.t > 0.32) { next('back'); b2Sfx('leap'); } }
    else {
      const p = clamp(act.t / 0.52, 0, 1);
      jump(act.strikeX, act.startX, p, 160);
      if (p >= 1) { place(act.startX); end(); }
    }
    return;
  }

  if (act.kind === 'b3_charge') {
    if (act.phase === 'ready') { if (act.t > 0.22) next('out'); return; }
    const out = act.phase === 'out', toX = out ? act.strikeX : act.startX;
    if (act.phase === 'strike') { u._walking = false; if (act.t > 0.34) next('back'); return; }
    const speed = out ? act.speed : act.speed * 0.62, dx = toX - u.x;
    place(u.x + Math.sign(dx) * Math.min(Math.abs(dx), speed * dt));
    u.dir = out ? -act.side : (dx >= 0 ? 1 : -1);
    u._walking = true; u.kick = 0;
    if (rand() < dt * 34 && typeof spawnSmoke === 'function') spawnSmoke(u.x, u.y - 8, -Math.sign(dx) * 70, -30, 13, 'rgba(188,148,92,0.55)', 0.4, 1.4);
    if (Math.abs(toX - u.x) < 8 || act.t > 2.2) {
      u._jumpY = 0;
      if (out) {
        u.kick = 1;
        b3Hit(u, hero, act.dmgMul, act.tag, act.col);
        b2Sfx(act.goo ? 'mud_hit' : 'slash');
        if (act.goo) b3Goo(u, hero.x);
        next('strike');
      } else { place(act.startX); end(); }
    }
    return;
  }

  if (act.kind === 'b3_barrel') {
    const o = act.pot.o;
    if (act.phase === 'ready') { if (act.t > 0.3) next('out'); return; }
    if (act.phase === 'out' || act.phase === 'back') {
      const out = act.phase === 'out', toX = out ? act.strikeX : act.startX, dx = toX - u.x;
      place(u.x + Math.sign(dx) * Math.min(Math.abs(dx), (out ? 720 : 480) * dt));
      u.dir = dx >= 0 ? 1 : -1;
      u._walking = true; u.kick = 0;
      if (rand() < dt * 34 && typeof spawnSmoke === 'function') spawnSmoke(u.x, u.y - 8, -Math.sign(dx) * 70, -30, 14, 'rgba(188,148,92,0.55)', 0.4, 1.4);
      if (Math.abs(toX - u.x) < 8 || act.t > 3) {
        u._walking = false;
        if (!out) { place(act.startX); end(); return; }
        u.kick = 1;
        const dir = -act.from;
        // it goes over toward the hero and rolls as far as them, at most
        const toward = hero.x - o.x, roll = Math.sign(toward) === dir ? Math.min(Math.abs(toward), 230) : 90;
        o.fall = { t: time, dir, turns: 0 };
        act.rollFrom = o.x;
        act.rollTo = clamp(o.x + dir * roll, 70, worldW() - 70);
        b2Sfx('mud_hit'); b2Sfx('glass');
        B.shake = S.fx ? 14 : 0;
        burst(o.x, floorAt(o.x) - 60, '#c9a26a', 16);
        next('topple');
      }
      return;
    }
    const p = clamp(act.t / 0.7, 0, 1);
    o.x = act.rollFrom + (act.rollTo - act.rollFrom) * (1 - (1 - p) * (1 - p));
    if (!act.burst && p >= 0.55) {
      act.burst = true;
      const x = act.rollTo;
      b3Goo(u, x, 220, 4);
      b2Sfx('potion_blast');
      if (!B.splats) B.splats = [];
      B.splats.push({ x, t: time, rad: 230, shards: false });
      B.shake = S.fx ? 18 : 0;
      if (Math.abs(hero.x - x) < 220) b3Hit(u, hero, 1.0, '🍯 Honey Flood!', '#ffc02e');
    }
    if (act.t > 1.1) next('back');
    return;
  }

  if (act.kind === 'b3_vault') {
    if (act.phase === 'ready') {
      if (act.t <= 0.2) return;
      // it storms at the hero and only leaps when it is close
      act.runX = clamp(hero.x + act.side * 230, 70, worldW() - 70);
      next((u.x - act.runX) * act.side > 90 ? 'run' : 'over');
      if (act.phase === 'run') b2Sfx('charge');
      return;
    }
    if (act.phase === 'run') {
      const dx = act.runX - u.x;
      place(u.x + Math.sign(dx) * Math.min(Math.abs(dx), (400 + Math.min(1, act.t / 0.35) * 440) * dt));
      u.dir = -act.side; u._walking = true; u.kick = 0;
      if (rand() < dt * 34) spawnSmoke(u.x, u.y - 8, -Math.sign(dx) * 70, -30, 13, 'rgba(188,148,92,0.55)', 0.4, 1.4);
      if (Math.abs(act.runX - u.x) < 6 || act.t > 3) { u._walking = false; act.startX = u.x; b2Sfx('leap'); next('over'); }
      return;
    }
    if (act.phase === 'over') {
      const p = clamp(act.t / 0.74, 0, 1);
      jump(act.startX, act.landX, p, 230);
      u.dir = act.landX >= act.startX ? 1 : -1;
      if (p >= 1) { u._jumpY = 0; u.dir = hero.x >= u.x ? 1 : -1; u.kick = 1; b2Sfx('slash'); if (Math.abs(hero.x - u.x) < 260) b3Hit(u, hero, 0.7, '⚔ Flank Cut!', '#ffdf6e'); next('land'); }
      return;
    }
    if (act.t > 0.4) end();
    return;
  }

  if (act.kind === 'b3_march') {
    if (act.phase === 'ready') {
      const dx = act.toX - u.x;
      if (Math.abs(dx) > 3 && act.t < 2.4) {
        u.dir = dx >= 0 ? 1 : -1;
        place(u.x + Math.sign(dx) * Math.min(Math.abs(dx), 140 * dt));
        u._walking = true; // its own marching frames carry it
        act.step += dt;
        if (act.step > 0.33) { act.step = 0; b2Sfx('stomp'); }
        return;
      }
      u._walking = false; u.dir = hero.x >= u.x ? 1 : -1;
      if (Math.abs(hero.x - u.x) <= act.reach) { next('thrust'); b2Sfx('slash'); } else end();
      return;
    }
    // the lunge goes out and comes back
    const p = clamp(act.t / 0.46, 0, 1);
    u.kick = Math.max(u.kick, 0.6);
    place(act.toX + u.dir * Math.sin(p * Math.PI) * 34);
    if (!act.hit && p >= 0.5) {
      act.hit = true; b3Hit(u, hero, 1.3, '🔱 Speared!', '#ffd24c'); b2Sfx('amber_hit');
      // the blow throws the hero back
      let to = clamp(hero.x + u.dir * 120, 40, worldW() - 40);
      if (isLavaAt(to)) to = hero.x;
      act.knock = { from: hero.x, to };
    }
    if (act.knock) {
      const k = clamp((p - 0.5) / 0.5, 0, 1);
      hero.x = act.knock.from + (act.knock.to - act.knock.from) * (1 - (1 - k) * (1 - k));
      hero.y = floorAt(hero.x); hero._seenX = hero.x;
    }
    if (p >= 1) { place(act.toX); end(); }
    return;
  }

  if (act.kind === 'b3_bask') {
    if (act.phase === 'ready') {
      const dx = act.toX - u.x;
      if (Math.abs(dx) > 3 && act.t < 3) {
        u.dir = dx >= 0 ? 1 : -1;
        place(u.x + Math.sign(dx) * Math.min(Math.abs(dx), 170 * dt));
        u._jumpY = Math.abs(Math.sin(act.t * 11)) * 6;
        act.step += dt;
        if (act.step > 0.28) { act.step = 0; b2Sfx('stomp'); }
        return;
      }
      u._jumpY = 0; u.dir = hero.x >= u.x ? 1 : -1;
      next('shine'); b2Sfx('shine');
      return;
    }
    if (!act.healed && act.t > 0.6) {
      act.healed = true;
      const amt = Math.round(u.max * 0.14);
      heal(u, amt);
      label(u, '✨ Crystal Glow +' + amt, '#ffe066', true);
      burst(u.x, u.y - 55, '#fff0a0', 26);
      B.fx.push({ ring: 96, life: 0.45, max: 0.45, x: u.x, y: u.y - 55, col: '#ffe066', vx: 0, vy: 0 });
    }
    if (act.t > 1.3) end();
    return;
  }

  if (act.kind === 'b3_fountain') {
    // it first settles itself squarely over the barrel
    if (act.phase === 'walk') {
      const dx = act.toX - u.x;
      if (Math.abs(dx) > 3 && act.t < 3.2) {
        u.dir = dx >= 0 ? 1 : -1;
        place(u.x + Math.sign(dx) * Math.min(Math.abs(dx), 170 * dt));
        u._jumpY = Math.abs(Math.sin(act.t * 10)) * 6;
        act.step += dt;
        if (act.step > 0.3) { act.step = 0; b2Sfx('stomp'); }
        return;
      }
      u._jumpY = 0; u.dir = hero.x >= u.x ? 1 : -1; u.kick = 1;
      // aimed now: one on the hero, one on each way out, then a light rain around them
      const at = x => clamp(x, 60, worldW() - 60);
      act.drops = [[hero.x, 0.4, 310], [hero.x - 160, 0.62, 260], [hero.x + 160, 0.84, 350]].map(([x, delay, arc]) => ({ x: at(x), delay, arc, goo: true, size: 17 }));
      for (let i = 0; i < 14; i++) act.drops.push({ x: at(hero.x + (rand() - 0.5) * 520), delay: 0.3 + rand() * 0.85, arc: 220 + rand() * 170, size: 6 + rand() * 5 });
      label(u, '🍯 Honey Fountain!', '#ffc02e', true);
      b2Sfx('gush');
      next('gush');
      return;
    }
    act.clock = (act.clock || 0) + dt;
    u.kick = Math.max(u.kick, act.clock < 0.6 ? 0.5 : 0);
    let waiting = 0;
    for (const d of act.drops) {
      if (d.done) continue;
      if (act.clock < d.delay + act.flight) { waiting++; continue; }
      d.done = true;
      const y = floorAt(d.x);
      burst(d.x, y - 8, '#ffc02e', d.goo ? 14 : 4);
      if (!d.goo) continue;
      b3Goo(u, d.x, 84);
      // the hero is struck once, by whichever big glob lands on them
      if (!act.struck && Math.abs(d.x - hero.x) < 80) { act.struck = true; b3Hit(u, hero, 1.3, '🍯 Honey Downpour!', '#ffc02e'); }
    }
    if (!waiting && act.clock > 1.9) end();
    return;
  }

  if (act.kind === 'b3_sip') {
    const pot = act.pot, sipY = pot.top - 26, sipX = pot.x + (act.homeX >= pot.x ? 44 : -44);
    const fly = (x, wy) => { u.x = clamp(x, 44, worldW() - 44); u.y = floorAt(u.x); u.flyAlt = (u.y - act.hoverY) - wy; };
    if (act.phase === 'ready' || act.phase === 'back') {
      const back = act.phase === 'back';
      const p = clamp(act.t / 0.8, 0, 1), e = ease(p);
      const x0 = back ? sipX : act.startX, x1 = back ? act.startX : sipX, y0 = back ? sipY : act.startY, y1 = back ? act.startY : sipY;
      fly(x0 + (x1 - x0) * e, y0 + (y1 - y0) * e - Math.sin(p * Math.PI) * 60);
      u.dir = x1 >= x0 ? 1 : -1;
      if (p >= 1) {
        if (!back) { u.dir = pot.x >= u.x ? 1 : -1; next('drink'); }
        else {
          u.flyAlt = act.startAlt; u._flyRot = null; u.dir = hero.x >= u.x ? 1 : -1;
          if (act.spit) {
            B.b1Act = null; B.state = 'ready';
            label(u, '🍯 Sticky Spit!', '#ffc02e', true);
            solveBallisticAi(u, hero, { angles: [30, 38, 46, 22] });
            fireBiome1Projectile(u, { b1Proj: 'sap', b1Scale: 46, dmgMul: 1.05, rad: 92, b1Effect: 'sap_zone' });
            b2Sfx('spit');
          } else end();
        }
      }
      return;
    }
    // drinking: head down into the pot, honey streaming up to the mouth
    u._flyRot = 0.34 + Math.sin(act.t * 16) * 0.05;
    fly(sipX, sipY + Math.sin(act.t * 8) * 4);
    act.gulp = (act.gulp || 0) + dt;
    if (act.gulp > 0.34) { act.gulp = 0; b2Sfx('sip'); }
    if (act.t > 1.25) {
      u._flyRot = 0;
      if (u.hp < u.max * 0.78) {
        const amt = Math.round(u.max * 0.22);
        heal(u, amt); label(u, '🍯 Honey +' + amt, '#ffcf54', true); b2Sfx('ward');
      } else act.spit = true;
      next('back'); b2Sfx('buzz');
    }
    return;
  }
  end();
}

/* ---------- The Mantis's flourishes ---------- */
// called every step of its moves: a gathering crouch, after-images while it travels, a crescent when a blade lands
function b3MantisMotion(act) {
  const u = act.u;
  u._crouch = act.phase === 'ready' ? Math.sin(Math.min(1, act.t / 0.22) * Math.PI * 0.5) * 0.85 : act.phase === 'land' ? Math.max(0, 1 - act.t / 0.25) : 0;
  if (!u._ghosts) u._ghosts = [];
  const last = u._ghosts[u._ghosts.length - 1];
  if (act.phase !== 'ready' && (!last || Math.hypot(u.x - last.x, u.y - (u._jumpY || 0) - last.y) > 34)) {
    u._ghosts.push({ x: u.x, y: u.y - (u._jumpY || 0), dir: u.dir, t: time });
    if (u._ghosts.length > 9) u._ghosts.shift();
  }
  if ((act.phase === 'strike' || act.phase === 'land') && !act.arced) {
    act.arced = true;
    u._slash = { x: u.x + u.dir * 62, y: u.y - 72, dir: u.dir, t: time };
    if (typeof spawnSmoke === 'function') for (let k = -3; k <= 3; k++) spawnSmoke(u.x + k * 13, u.y - 5, k * 34, -20 - Math.abs(k) * 4, 14, 'rgba(206,170,112,0.42)', 0.55, 1.8);
  }
  if (act.phase === 'back' || act.phase === 'over') act.arced = false;
}
function drawB3Mantis(u, t) {
  const art = ENEMY_3STATE[43], box = enemy3StateDrawBox(u), img = art.attack;
  if (!box) return;
  ctx.save();
  // fading copies trail behind, warm and faint
  if (img?.complete && img.naturalWidth) {
    for (const g of u._ghosts || []) {
      const age = t - g.t;
      if (age > 0.34 || Math.hypot(g.x - u.x, g.y - (u.y - (u._jumpY || 0))) < 26) continue;
      ctx.save();
      ctx.translate(g.x, g.y);
      ctx.scale(g.dir, 1);
      ctx.globalAlpha = 0.3 * (1 - age / 0.34);
      ctx.globalCompositeOperation = 'lighter';
      ctx.drawImage(img, -box.w / 2, -box.h * box.footY, box.w, box.h);
      ctx.restore();
    }
  }
  const s = u._slash, sa = s ? t - s.t : 9;
  if (sa < 0.36) {
    const sweep = 1 - Math.pow(1 - Math.min(1, sa / 0.16), 3), fade = 1 - Math.max(0, sa - 0.14) / 0.22;
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i <= 34; i++) {
      const f = i / 34;
      if (f > sweep) break;
      const a = -1.45 + f * 2.5, thick = Math.sin(f * Math.PI), r = 74 + sa * 70;
      b3Put('glow', s.x + Math.cos(a) * r * s.dir, s.y + Math.sin(a) * r, 16 + thick * 34, 12 + thick * 22, fade * (0.2 + thick * 0.6), (a + Math.PI / 2) * s.dir);
    }
  }
  // turning stirs up a swirl of pollen and dry leaves
  const turn = t - (u._turnT ?? -9);
  if (turn < 0.6) {
    const f = turn / 0.6;
    ctx.globalCompositeOperation = 'source-over';
    for (let k = 0; k < 16; k++) {
      const a = k * 0.82 + f * 7 * (u.dir || 1), r = 30 + (k % 4) * 17 + f * 34, y = u.y - 14 - (k * 9 % 96) - f * 30;
      const x = u.x + Math.cos(a) * r;
      if (k % 3 === 0) {
        ctx.globalAlpha = (1 - f) * 0.85;
        ctx.fillStyle = k % 2 ? '#e8a838' : '#c98a2e';
        ctx.beginPath(); ctx.ellipse(x, y + Math.sin(a) * 9, 6, 2.6, a, 0, Math.PI * 2); ctx.fill();
      } else b3Put('glow', x, y + Math.sin(a) * 9, 14, 14, (1 - f) * 0.75);
    }
    b3Put('mist', u.x, u.y - 8, 120 + f * 70, 34, (1 - f) * 0.6);
  }
  ctx.restore();
}

/* ---------- Drawing ---------- */
const B3_FLASK_ART = imageOf('images/enemies/honey-flask.webp?v=atlas164');
// stands on (x, y); any flask picture dropped into that file is used as it is
function drawB3Flask(x, y, tilt) {
  const img = B3_FLASK_ART;
  if (!img.complete || !img.naturalWidth) return;
  const h = 74, w = h * img.naturalWidth / img.naturalHeight;
  ctx.save();
  ctx.translate(x, y - h / 2);
  ctx.rotate(tilt);
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(img, -w / 2, -h / 2, w, h);
  ctx.restore();
}
// soft textures painted once, then stamped many times: nothing in the blast has a hard outline
const b3Soft = {};
function b3Stamp(kind) {
  if (b3Soft[kind]) return b3Soft[kind];
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const blob = (x, y, r, stops) => {
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    for (const [at, col] of stops) gr.addColorStop(at, col);
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  };
  if (kind === 'mist') {
    // many faint puffs make a grainy cloud instead of one smooth circle
    for (let k = 0; k < 46; k++) {
      const a = k * 2.399, d = Math.sqrt(k / 46) * 38, r = 14 + (k * 37 % 17);
      blob(64 + Math.cos(a) * d, 64 + Math.sin(a) * d, r, [[0, k % 3 ? 'rgba(255,184,46,0.16)' : 'rgba(255,226,130,0.18)'], [1, 'rgba(225,135,10,0)']]);
    }
  } else if (kind === 'drop') {
    blob(64, 64, 62, [[0, 'rgba(255,214,90,1)'], [0.5, 'rgba(244,158,14,0.96)'], [0.78, 'rgba(198,108,4,0.8)'], [1, 'rgba(170,86,0,0)']]);
    blob(48, 46, 24, [[0, 'rgba(255,252,220,0.95)'], [1, 'rgba(255,240,170,0)']]);
  } else if (kind === 'shade') {
    blob(64, 64, 63, [[0, 'rgba(120,52,0,0.8)'], [0.6, 'rgba(134,62,0,0.55)'], [1, 'rgba(134,62,0,0)']]);
  } else if (kind === 'pool') {
    blob(64, 64, 63, [[0, 'rgba(255,190,44,0.92)'], [0.55, 'rgba(232,142,10,0.82)'], [0.82, 'rgba(172,90,4,0.45)'], [1, 'rgba(140,70,0,0)']]);
  } else {
    blob(64, 64, 63, [[0, 'rgba(255,250,225,1)'], [0.35, 'rgba(255,206,82,0.6)'], [1, 'rgba(255,150,0,0)']]);
  }
  return (b3Soft[kind] = c);
}
function b3Put(kind, x, y, w, h, alpha, ang = 0) {
  if (alpha <= 0.01 || w <= 0 || h <= 0) return;
  ctx.save();
  ctx.translate(x, y);
  if (ang) ctx.rotate(ang);
  ctx.globalAlpha = Math.min(1, alpha);
  ctx.drawImage(b3Stamp(kind), -w / 2, -h / 2, w, h);
  ctx.restore();
}

// a warm flash, shattering flasks, a billow of honey mist, fine spray, then pools that soak away
function drawPotionBlast(s, age) {
  if (age < 0 || age > 3.4) return;
  const x = s.x, y = floorAt(s.x), R = s.rad, ground = gx => floorAt(clamp(gx, 2, worldW() - 2));
  const big = Math.max(1, R / 190), reach = 0.55 + big * 0.45; // how much larger than a plain splash
  const noise = k => { const n = Math.sin(k * 91.7 + s.x) * 43758.5453; return n - Math.floor(n); };
  const out = q => 1 - Math.pow(1 - Math.min(1, q), 3);
  ctx.save();
  // pools where the honey settled, hugging the slope
  const stay = age < 2.4 ? Math.min(1, age / 0.6) : Math.max(0, 1 - (age - 2.4));
  if (stay > 0) {
    for (let k = 0; k < Math.round(12 * big); k++) {
      const gx = x + (noise(k) - 0.5) * 1.8 * R * out(age * 2), w = (36 + noise(k + 40) * 60) * reach * 0.8;
      const slope = Math.atan2(ground(gx + 14) - ground(gx - 14), 28);
      b3Put('pool', gx, ground(gx) - 3, w, w * 0.26, stay * 0.85, slope);
      b3Put('pool', gx + w * 0.3, ground(gx + w * 0.3) - 3, w * 0.55, w * 0.18, stay * 0.72, slope);
      b3Put('glow', gx - w * 0.14, ground(gx - w * 0.14) - 6, w * 0.34, w * 0.075, stay * 0.6, slope);
    }
  }
  // the swell that runs along the ground to the very edge of the blast
  if (age < 0.8) {
    const f = age / 0.8, n = Math.round(8 * big);
    for (let k = -n; k <= n; k++) {
      const gx = x + (k / n) * R * out(f * 1.3);
      b3Put('mist', gx, ground(gx) - 24, 110, (66 + noise(k + 60) * 50) * reach * 0.8, (1 - f) * 0.95);
      b3Put('glow', gx, ground(gx) - 10, 80, 34, (1 - f) * 0.55);
    }
  }
  // the billow: puffs that rise, swell and thin out, a dark heart first so it stands out from the amber ground
  if (age < 1.8) {
    const f = age / 1.8;
    for (let k = 0; k < 34; k++) {
      const a = -Math.PI * (0.03 + noise(k + 100) * 0.94), d = (30 + noise(k + 130) * 120) * out(age * 2.4) * reach;
      const size = (60 + noise(k + 160) * 70) * reach + age * 66;
      const px = x + Math.cos(a) * d * 1.35, py = y - 40 + Math.sin(a) * d - age * 30;
      if (k % 3 === 0) b3Put('pool', px, py, size * 0.8, size * 0.66, (1 - f) * (1 - f) * 0.5);
      b3Put('mist', px, py, size, size * 0.86, (1 - f) * (1 - f) * 1.0, noise(k) * 6);
      if (k % 4 === 0) b3Put('glow', px, py - 8, size * 0.6, size * 0.5, (1 - f) * (1 - f) * 0.6);
    }
  }
  // spray: drops, each drawn as a short tapering smear along its own arc
  for (let k = 0; k < Math.round(70 * big); k++) {
    const a = -Math.PI * (0.05 + noise(k + 3) * 0.9), v = (200 + noise(k + 17) * 520) * reach * 0.9, heft = noise(k + 29);
    const r = (3 + heft * heft * heft * 12) * (0.7 + reach * 0.3), born = age - noise(k + 200) * 0.1;
    if (born <= 0 || born > 1.6) continue;
    const at = q => [x + Math.cos(a) * v * q * 0.74, y - 30 + Math.sin(a) * v * q + 600 * q * q];
    if (at(born)[1] > ground(at(born)[0])) continue;
    const fade = Math.min(1, (1.6 - born) * 1.8);
    for (let n = 3; n >= 0; n--) {
      const [px, py] = at(Math.max(0, born - n * 0.017)), [qx, qy] = at(Math.max(0, born - n * 0.017 - 0.012));
      const size = r * 2.3 * (1 - n * 0.19);
      b3Put('drop', px, py, size * 1.55, size, fade * (1 - n * 0.24), Math.atan2(py - qy, px - qx));
    }
  }
  // the flasks themselves, broken into spinning shards
  const img = B3_FLASK_ART;
  if (s.shards !== false && age < 1.2 && img.complete && img.naturalWidth) {
    const sw = img.naturalWidth / 3, sh = img.naturalHeight / 4, h = 74, w = h * img.naturalWidth / img.naturalHeight, pw = w / 3, ph = h / 4;
    for (let flask = 0; flask < 3; flask++) {
      for (let n = 0; n < 12; n++) {
        const col = n % 3, row = Math.floor(n / 3), seed = flask * 12 + n;
        const vx = (col - 1) * 260 + (flask - 1) * 210 + (noise(seed) - 0.5) * 340, vy = -300 - (3 - row) * 100 - noise(seed + 50) * 320;
        const sx = x + (flask - 1) * 33 + (col - 1) * pw + vx * age, sy = y - h + (row + 0.5) * ph + vy * age + 720 * age * age;
        if (sy > ground(sx) + 4) continue;
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate((noise(seed + 80) - 0.5) * 18 * age);
        ctx.globalAlpha = Math.min(1, (1.2 - age) * 2.4) * 0.95;
        ctx.beginPath(); ctx.moveTo(-pw * 0.75, -ph * 0.52); ctx.lineTo(pw * 0.8, -ph * 0.2); ctx.lineTo(-pw * 0.1, ph * 0.8); ctx.closePath(); ctx.clip();
        ctx.drawImage(img, col * sw, row * sh, sw, sh, -pw * 0.72, -ph * 0.72, pw * 1.44, ph * 1.44);
        ctx.restore();
        if (seed % 4 === 0) b3Put('glow', sx, sy, 24, 24, (1.2 - age) * 0.8);
      }
    }
  }
  // the first instant is a soft bloom of light, not a shape
  if (age < 0.4) {
    const f = 1 - age / 0.4;
    ctx.globalCompositeOperation = 'lighter';
    b3Put('glow', x, y - 50, (170 + age * 640) * reach, (140 + age * 500) * reach, f * f * 0.95);
  }
  ctx.restore();
  if (age < 1) light(x, y - 50, R * (1 - age) + 60, '#ffc02e77');
}
function drawBiome3Overlay(t) {
  if (!B) return;
  for (const p of B.potions || []) {
    const age = t - p.born, ground = floorAt(p.x);
    const fall = Math.min(1, age / 0.45), y = p.fromY + (ground - p.fromY) * fall * fall;
    const bounce = fall >= 1 ? Math.abs(Math.sin((age - 0.45) * 12)) * Math.max(0, 14 - (age - 0.45) * 30) : 0;
    const beat = 0.5 + 0.5 * Math.sin(t * (p.fuse ? 14 : 6));
    if (fall >= 1) {
      // the reach of the blast, so there is something to step out of
      ctx.save();
      ctx.beginPath();
      for (let x = p.x - p.rad; x <= p.x + p.rad; x += 12) {
        const gy = floorAt(clamp(x, 2, worldW() - 2)) - 3;
        if (x === p.x - p.rad) ctx.moveTo(x, gy); else ctx.lineTo(x, gy);
      }
      ctx.globalAlpha = 0.6 + beat * 0.4;
      const a0 = ctx.globalAlpha; ctx.lineCap = 'round'; for (const [w, a, c] of [[24, .1, '#ff4a12'], [16, .14, '#ff5a1e'], [9, .22, '#ff7a2e'], [4, .5, '#ffc27a']]) { ctx.globalAlpha = a0 * a; ctx.lineWidth = w; ctx.strokeStyle = c; ctx.stroke(); }
      ctx.restore();
      light(p.x, ground - 16, 60 + beat * 30, '#ffb02e66');
    }
    // once armed they rattle and throb, a warning that the next turn breaks them
    const rattle = p.fuse && fall >= 1 ? Math.sin(t * 46) * 0.09 : 0;
    drawB3Flask(p.x - 34 + rattle * 22, y - bounce, fall >= 1 ? -0.34 + rattle : age * 5, t);
    drawB3Flask(p.x + 32 - rattle * 22, y - bounce * 0.7, fall >= 1 ? 0.28 - rattle : -age * 6, t);
    drawB3Flask(p.x, y - 4 - bounce * 1.2, fall >= 1 ? 0.04 + rattle * 0.6 : age * 4, t);
    if (fall >= 1) textAt('⚠', p.x, ground - 94 - beat * 4, 20, '#ffe066');
  }
}

// the Matriarch's own light: an aura, a lit patch of ground, rising motes, and a honeycomb ward when struck
function drawB3Royal(u, box, at, t) {
  const night = B.isNight ? 1.7 : 1, beat = 0.9 + 0.1 * Math.sin(t * 2.6);
  const [cx, cy] = at(0.55, 0.52);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  b3Put('glow', cx, cy, box.h * 0.9 * beat, box.h * 1.0 * beat, 0.05 * night);
  b3Put('glow', u.x, u.y - 6, box.h * 0.8, box.h * 0.18, 0.2 * night);
  for (let k = 0; k < 11; k++) {
    const f = (t * (0.16 + (k % 4) * 0.035) + k * 0.37) % 1;
    const x = u.x + Math.sin(k * 2.4 + t * 0.7) * box.h * 0.34, y = u.y - 10 - f * box.h * 0.95;
    b3Put('glow', x, y, 11 - f * 5, 11 - f * 5, Math.sin(f * Math.PI) * 0.8);
  }
  if (!(u._bossAnimT > 0) && !(u.hitPose > 0.02)) { const [ox, oy] = at(0.89, 0.31); b3Put('glow', ox, oy, 62 * beat, 62 * beat, 0.5 * night); }
  ctx.restore();
  light(cx, cy, box.h * 0.5 * beat, B.isNight ? '#ffc84a44' : '#ffc84a1e');
  // the ward flares when she is struck, and hangs faintly while the Aegis holds
  const struck = Math.min(1, (u.hitPose || 0) / 0.5), guard = Math.max(struck, u.shield > 0 ? 0.3 + 0.08 * Math.sin(t * 3) : 0);
  if (struck <= 0) u._warded = false;
  if (guard <= 0) return;
  const [gx, gy] = at(0.66, 0.5), R = box.h * 0.42 * (1.08 - guard * 0.08);
  if (struck > 0 && !u._warded) { u._warded = true; b2Sfx('ward'); if (typeof spawnSparks === 'function') spawnSparks(gx + u.dir * R * 0.6, gy, '#ffe68a', 22, 260); }
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.translate(gx, gy);
  ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.clip();
  const cell = R * 0.19;
  for (let row = -4; row <= 4; row++) for (let col = -4; col <= 4; col++) {
    const x = col * cell * 1.74 + (row % 2) * cell * 0.87, y = row * cell * 1.5, d = Math.hypot(x, y) / R;
    // only the side facing the blow lights up
    const facing = clamp(x * u.dir / R + 0.45, 0, 1), a = guard * facing * clamp(1.15 - d, 0, 1) * 1.3;
    if (a < 0.03) continue;
    ctx.beginPath();
    for (let k = 0; k < 6; k++) { const q = Math.PI / 6 + k * Math.PI / 3; ctx[k ? 'lineTo' : 'moveTo'](x + Math.cos(q) * cell * 0.92, y + Math.sin(q) * cell * 0.92); }
    ctx.closePath();
    ctx.fillStyle = 'rgba(255,184,40,' + a * 0.3 + ')'; ctx.fill();
    ctx.strokeStyle = 'rgba(255,236,150,' + a * 0.8 + ')'; ctx.lineWidth = 2; ctx.stroke();
  }
  ctx.restore();
}

// forked light, redrawn every frame so it crackles
function b3Fork(x0, y0, x1, y1, amp, seed) {
  const n = 14, len = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / len, ny = (x1 - x0) / len;
  ctx.beginPath(); ctx.moveTo(x0, y0);
  for (let i = 1; i < n; i++) {
    const f = i / n, r = Math.sin(seed * 12.9 + i * 78.2) * 43758.5453, j = (r - Math.floor(r) - 0.5) * 2 * amp * Math.sin(f * Math.PI);
    ctx.lineTo(x0 + (x1 - x0) * f + nx * j, y0 + (y1 - y0) * f + ny * j);
  }
  ctx.lineTo(x1, y1); ctx.stroke();
}

function drawB3Beam(act, t) {
  const b = act.beam, u = act.u, hero = closest(u);
  if (!hero || b.t > b.max) return;
  const [x0, y0] = b2Point(u, 1.29, 0.34), [x1, y1] = unitCenter(hero);
  const fade = Math.min(1, b.t / 0.08) * clamp((b.max - b.t) / 0.2, 0, 1), seed = Math.floor(t * 30);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const [w, col] of [[30, 'rgba(255,170,30,0.2)'], [13, 'rgba(255,206,60,0.55)'], [4.5, 'rgba(255,255,225,0.95)']]) {
    ctx.strokeStyle = col; ctx.lineWidth = w * fade;
    b3Fork(x0, y0, x1, y1, 26, seed);
  }
  ctx.strokeStyle = 'rgba(255,226,110,0.8)'; ctx.lineWidth = 2.2 * fade;
  b3Fork(x0, y0, x1, y1, 54, seed + 7); b3Fork(x0, y0, x1, y1, 44, seed + 19);
  b3Put('glow', x0, y0, 90 * fade, 90 * fade, fade);
  b3Put('glow', x1, y1, 170 * fade, 170 * fade, fade);
  ctx.restore();
  light(x1, y1, 170 * fade, '#ffe46499'); light((x0 + x1) / 2, (y0 + y1) / 2, 140 * fade, '#ffd04a66');
  fxGlint(x1, y1, 34 * fade, '#ffffff', t * 5);
}

function drawB3Wave(act, t) {
  const w = act.wave, front = w.t * w.speed, seed = Math.floor(t * 30);
  if (front > w.reach + 260) return;
  const ground = gx => floorAt(clamp(gx, 2, worldW() - 2));
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const side of [-1, 1]) {
    const head = Math.min(front, w.reach), tail = Math.max(0, front - 260);
    if (head <= tail) continue;
    const fade = clamp(1 - (front - w.reach) / 260, 0, 1) * (1 - 0.4 * head / w.reach);
    for (const [wide, col] of [[20, 'rgba(255,170,30,0.25)'], [8, 'rgba(255,214,70,0.6)'], [3, 'rgba(255,255,220,0.95)']]) {
      ctx.strokeStyle = col; ctx.lineWidth = wide * fade;
      ctx.beginPath();
      for (let d = tail, i = 0; d <= head; d += 20, i++) {
        const x = w.x + side * d, y = ground(x) - 5 - Math.abs(Math.sin(i * 2.7 + seed)) * 9;
        ctx[i ? 'lineTo' : 'moveTo'](x, y);
      }
      ctx.stroke();
    }
    // tongues of lightning leaping off the front
    const fx = w.x + side * head, fy = ground(fx);
    ctx.strokeStyle = 'rgba(255,240,150,0.9)'; ctx.lineWidth = 3 * fade;
    for (let k = 0; k < 3; k++) b3Fork(fx - side * k * 22, fy - 4, fx - side * (k * 30 - 8), fy - 60 - (k === 0 ? 46 : 14), 16, seed + k * 5 + side);
    b3Put('glow', fx, fy - 18, 130 * fade, 90 * fade, fade);
    light(fx, fy - 20, 120 * fade, '#ffd04a77');
  }
  ctx.restore();
}

// a shaft of light from the sky, a flare where it lands, and honey-gold dust drifting down with the newcomer
function drawB3Arrivals(t) {
  if (!B.arrivals) return;
  B.arrivals = B.arrivals.filter(a => t - a.t < 1.5);
  for (const a of B.arrivals) {
    const age = t - a.t, m = a.m, drop = clamp(age / 0.95, 0, 1);
    m._jumpY = 420 * Math.pow(1 - drop, 3);
    const gy = floorAt(m.x), beam = Math.min(1, age / 0.15) * clamp((1.25 - age) / 0.5, 0, 1);
    const box = typeof enemy3StateDrawBox === 'function' && enemy3StateDrawBox(m);
    const body = box ? gy - box.hoverY - m._jumpY - box.h * 0.4 : gy - 50 - m._jumpY;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    b3Put('glow', m.x, gy - 330, 130, 760, beam * 0.6);
    b3Put('glow', m.x, gy - 250, 46, 640, beam * 0.9);
    b3Put('glow', m.x, gy - 4, 230 * beam, 62 * beam, beam);
    b3Put('glow', m.x, body, 150, 150, beam * 0.7);
    for (let k = 0; k < 30; k++) {
      const f = (age * (0.75 + (k % 5) * 0.14) + k * 0.217) % 1, sway = Math.sin(k * 4.1 + age * 5) * (16 + (k % 6) * 9);
      const x = m.x + sway, y = gy - 380 + f * 380, fade = Math.sin(f * Math.PI) * clamp((1.5 - age) / 0.45, 0, 1);
      b3Put('glow', x, y, 13, 13, fade);
      if (k % 7 === 0) fxGlint(x, y, 9 * fade, '#fff6c8', age * 6 + k);
    }
    ctx.restore();
    light(m.x, body, 150 * beam, '#ffe47899');
    if (age < 0.5) fxGlint(m.x, gy - 8, 44 * (1 - age * 2), '#ffffff', age * 9);
    if (drop >= 1 && !a.landed) { a.landed = true; burst(m.x, gy - 14, '#ffd24c', 22); if (typeof spawnSparks === 'function') spawnSparks(m.x, gy - 12, '#ffe478', 18, 230); }
  }
}

// light gathers in the crystal, pours onto the shell and glances off it in rays
function drawB3Shine(act) {
  const u = act.u, box = enemy3StateDrawBox(u), power = Math.sin(Math.min(1, act.t / 1.3) * Math.PI);
  const gx = act.gem.x, gy = act.gem.top + 30, sx = u.x, sy = u.y - box.h * 0.36;
  light(gx, gy, 130 * power, '#ffe06699');
  light(sx, sy, 110 * power, '#fff0a088');
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineCap = 'round';
  for (const [w, col] of [[26, 'rgba(255,190,50,0.25)'], [10, 'rgba(255,230,110,0.55)'], [3, 'rgba(255,255,230,0.95)']]) {
    ctx.strokeStyle = col; ctx.lineWidth = w * power;
    ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(sx, sy); ctx.stroke();
  }
  for (let k = 0; k < 7; k++) {
    const a = -Math.PI * (0.12 + k * 0.127) + Math.sin(act.t * 5 + k) * 0.08, len = (60 + (k % 3) * 34) * power;
    ctx.strokeStyle = 'rgba(255,236,140,' + 0.75 * power + ')'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(sx + Math.cos(a) * 30, sy + Math.sin(a) * 26); ctx.lineTo(sx + Math.cos(a) * (30 + len), sy + Math.sin(a) * (26 + len)); ctx.stroke();
  }
  ctx.restore();
  fxGlint(sx - 14, sy - 16, 30 * power, '#ffffff', act.t * 4);
  fxGlint(gx, gy, 24 * power, '#fff6c0', -act.t * 3);
}

// honey boils up through the Mortar's comb and arcs over, built from the same soft stamps as the blast
function drawB3Fountain(act) {
  if (act.phase !== 'gush') return;
  const c = act.clock || 0, u = act.u, [px, py] = b2Point(u, 0.5, 0.12);
  const gush = Math.min(1, c / 0.3) * Math.max(0, 1 - Math.max(0, c - 1.1) / 0.45);
  ctx.save();
  if (gush > 0) {
    light(px, py - 70, 170 * gush, '#ffc02e77');
    for (let k = 0; k < 26; k++) {
      const f = (c * 1.7 + k / 26) % 1, side = k % 2 ? 1 : -1, spread = (8 + (k % 5) * 9) * f * f * side;
      const x = px + spread + Math.sin(c * 9 + k) * 4, y = py - Math.sin(f * Math.PI * 0.72) * (120 + (k % 4) * 22) * gush;
      b3Put('mist', x, y, 30 + f * 34, 30 + f * 34, gush * (1 - f) * 0.7);
      b3Put('drop', x, y, (17 - f * 9) * gush, (24 - f * 11) * gush, gush * (1 - f * 0.5));
    }
    b3Put('glow', px, py - 6, 90 * gush, 46 * gush, gush * 0.8);
  }
  for (const d of act.drops) {
    const f = (c - d.delay) / act.flight;
    if (d.done || f <= 0 || f >= 1) continue;
    const at = q => [px + (d.x - px) * q, py - 90 + (floorAt(d.x) - py + 90) * q - Math.sin(q * Math.PI) * d.arc];
    for (let k = 7; k >= 0; k--) {
      const q = Math.max(0, f - k * 0.022), [x, y] = at(q), [x2, y2] = at(Math.max(0, q - 0.02));
      const s = d.size * 2.3 * (1 - k * 0.1), ang = Math.atan2(y - y2, x - x2);
      if (k % 3 === 0 && d.goo) b3Put('mist', x, y, s * 2.4, s * 1.8, 0.45 * (1 - k / 8));
      b3Put('drop', x + Math.sin(k * 7 + c * 20) * k * 0.7, y, s * 1.5, s, 1 - k * 0.11, ang);
    }
  }
  ctx.restore();
}

// sticky ground: soft glossy pools lying along the slope, a slow bubble here and there, no outlines
function drawB3Goo(z, t) {
  if (z.born == null) z.born = t;
  const grow = 1 - Math.pow(1 - clamp((t - z.born) / 0.5, 0, 1), 3), thin = z.turns > 1 ? 1 : 0.62;
  const ground = gx => floorAt(clamp(gx, 2, worldW() - 2)), R = z.rad * (0.35 + 0.65 * grow);
  const noise = k => { const n = Math.sin(k * 91.7 + z.x) * 43758.5453; return n - Math.floor(n); };
  const count = Math.round(z.rad / 9);
  ctx.save();
  for (let k = 0; k < count; k++) {
    const u = count > 1 ? k / (count - 1) * 2 - 1 : 0, gx = z.x + u * R * 0.86 + (noise(k) - 0.5) * 20;
    const edge = 1 - u * u * 0.6, w = (44 + noise(k + 5) * 34) * (0.55 + edge * 0.45), slope = Math.atan2(ground(gx + 14) - ground(gx - 14), 28);
    b3Put('shade', gx, ground(gx) + 3, w * 1.2, w * 0.5 * edge, thin * 0.75, slope);
    b3Put('pool', gx, ground(gx) + 1, w * 1.08, w * 0.42 * edge, thin * 0.85, slope);
    b3Put('pool', gx + 6, ground(gx + 6) - 3, w * 0.8, w * 0.25 * edge, thin * 0.95, slope);
    if (k % 2 === 0) b3Put('glow', gx - w * 0.16, ground(gx - w * 0.16) - 4, w * 0.4, w * 0.075, thin * (0.55 + 0.25 * Math.sin(t * 2 + k)), slope);
  }
  for (let k = 0; k < count / 2; k++) {
    const f = (t * (0.35 + noise(k + 20) * 0.3) + noise(k + 30)) % 1, gx = z.x + (noise(k + 40) - 0.5) * 1.6 * R;
    const size = 4 + noise(k + 50) * 8;
    b3Put('drop', gx, ground(gx) - 3 - f * 7, size * (0.6 + f * 0.6), size * (0.45 + f * 0.5), thin * Math.sin(f * Math.PI) * 0.85);
  }
  ctx.restore();
  light(z.x, ground(z.x) - 8, z.rad * 0.7, '#ffb02e2c');
}
// drawn after the night shade, so these keep shining in the dark
function drawBiome3Glow(t) {
  if (!B || B.biomeIdx !== 2) return;
  // bursts are drawn over everything, night shade included, so they are never lost
  for (const s of B.splats || []) drawPotionBlast(s, t - s.t);
  for (const u of alive()) {
    if (!isB3(u)) continue;
    if (u.type === 43) drawB3Mantis(u, t);
    const box = enemy3StateDrawBox(u);
    if (!box) continue;
    const at = (pu, pv) => [u.x + u.dir * (pu - 0.5) * box.w, u.y - box.hoverY - (u._jumpY || 0) - box.h * (box.footY - pv)];
    if (u.type === 34) drawB3Royal(u, box, at, t);
    if (u.type === 45 && B.isNight) {
      // the honeycomb on the Mite's back, and the honey in its shell
      const [cx, cy] = at(0.49, 0.2), [bx, by] = at(0.38, 0.46), beat = 0.85 + 0.15 * Math.sin(t * 3 + u.i);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const [x, y, r, a] of [[cx, cy, box.h * 0.26, 0.75], [bx, by, box.h * 0.42, 0.42]]) {
        const g = ctx.createRadialGradient(x, y, 1, x, y, r * beat);
        g.addColorStop(0, 'rgba(255,214,84,' + a + ')');
        g.addColorStop(0.5, 'rgba(255,164,32,' + a * 0.45 + ')');
        g.addColorStop(1, 'rgba(255,140,0,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * beat, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
    // a small sun gathers at the Weaver's hands before each cast
    if (u.type === 39 && u === actor() && (B.state === 'cast' || (B.state === 'ready' && B.aiIntent))) {
      const m = ENEMY_3STATE[39].muzzle, [x, y] = at(m[0], m[1]);
      drawSunOrb(x, y, 12 + Math.min(1, (B.aiIntent?.t ?? 1) * 1.4) * 8, t);
    }
  }
  const s = B.b1Act;
  if (s && s.kind === 'matriarch') { if (s.beam) drawB3Beam(s, t); if (s.wave) drawB3Wave(s, t); }
  drawB3Arrivals(t);
  if (s && s.kind === 'b3_fountain') drawB3Fountain(s);
  if (s && s.kind === 'b3_bask' && s.phase === 'shine') drawB3Shine(s);
  if (s && s.kind === 'b3_sip' && s.phase === 'drink') {
    const u = s.u, box = enemy3StateDrawBox(u), mx = u.x + u.dir * box.w * 0.24, my = u.y - box.hoverY - box.h * 0.12;
    for (let k = 0; k < 9; k++) {
      const f = (t * 2.2 + k / 9) % 1;
      fxDot(s.pot.x + (mx - s.pot.x) * f, s.pot.top + (my - s.pot.top) * f - Math.sin(f * Math.PI) * 10, 5.5 * (1 - f * 0.45), 5.5 * (1 - f * 0.45), k % 2 ? '#ffc02e' : '#ffe680');
    }
    light(s.pot.x, s.pot.top, 60, '#ffc02e77');
  }
}
