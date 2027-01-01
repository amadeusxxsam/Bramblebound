/* Wildmint Ruins: prop interactions, the reworked skills, solid bodies, and night glows */

const R4_SLOT = { column: 0, obelisk: 1, brazier: 2, orb: 7 };

// size and movement changes to the creature sheets
ENEMY_3STATE[47].scale *= 1.2;
Object.assign(ENEMY_3STATE[51], { scale: ENEMY_3STATE[51].scale * 1.25, flying: true, hoverY: 58 });
ENEMY_3STATE[53].scale *= 2;
Object.assign(ENEMY_3STATE[54], { atkZoom: 0.9, hitZoom: 0.9, idleFps: 10 });

Object.assign(B2_SFX, {
  warp: [['t', 'sine', 220, 1320, .4, .12], ['t', 'sine', 330, 1980, .4, .07, .03], ['n', 'bandpass', 400, 3800, .4, .14]],
  kindle: [['n', 'lowpass', 300, 2600, .7, .24], ['t', 'sine', 196, 392, .6, .11], ['t', 'sine', 587, 880, .5, .06, .1]],
  vase_hop: [['t', 'sine', 190, 95, .14, .22], ['n', 'bandpass', 1800, 700, .1, .14]],
  beam4: [['t', 'sawtooth', 220, 330, .7, .07], ['t', 'sine', 880, 1320, .7, .08], ['n', 'bandpass', 1400, 3600, .7, .16]],
  twirl4: [['n', 'bandpass', 420, 1900, .55, .13], ['n', 'bandpass', 1900, 500, .5, .1, .4], ['t', 'sine', 392, 784, .7, .05], ['t', 'sine', 587, 1175, .6, .035, .16]],
  stone_step: [['n', 'lowpass', 260, 70, .16, .2], ['t', 'sine', 70, 38, .16, .16]],
  quake4: [['n', 'lowpass', 420, 60, .8, .42], ['t', 'sine', 76, 30, .7, .36], ['n', 'bandpass', 900, 300, .5, .14, .1]]
});

/* ---------- Scenery: what stands where ---------- */
function r4Scale(slot) { return BIOME_PROP_FX?.[3]?.[slot]?.sc || 1; }
function r4Props(slot) {
  if (!B || B.biomeIdx !== 3 || !B.propLayout) return [];
  return B.propLayout.filter(o => o.slot === slot && !o.uprooted && !o.fall);
}
function r4Near(u, slot, reach) {
  return r4Props(slot).filter(o => Math.abs(o.x - u.x) < reach).sort((a, b) => Math.abs(a.x - u.x) - Math.abs(b.x - u.x))[0] || null;
}
// The mortar only travels to a stone that stands well away from it. Of those it takes the nearest that is not right on top of its target.
const R4_FAR = 450;
function r4FarStone(u, hero) {
  const far = r4Props(R4_SLOT.obelisk).filter(o => Math.abs(o.x - u.x) >= R4_FAR).sort((a, b) => Math.abs(a.x - u.x) - Math.abs(b.x - u.x));
  return far.find(o => !hero || Math.abs(o.x - hero.x) > 260) || far[0] || null;
}
const r4Soft = q => { q = clamp(q, 0, 1); return q * q * (3 - 2 * q); };
// The Wisp-Monk in thin bands: the urn stands still, the spirit above its rim sways like smoke. sink 0..1 lets it flow down into the urn,
// the lowest part first, narrower and fainter as it goes. The raised lid at the left stays outside.
function wispBody(c, im, w, h, footY, t, sink) {
  const W = im.naturalWidth, H = im.naturalHeight, RIM = 0.5, LID = [0.12, 0.27], N = 34, base = c.globalAlpha, top = -h * footY, mouth = -0.23 * w, amp = h * 0.017 * (1 - r4Soft(sink * 2.5));
  const band = (u0, u1, v0, v1, x, y0, y1, k) => c.drawImage(im, u0 * W, v0 * H, (u1 - u0) * W, (v1 - v0) * H, x, y0, (u1 - u0) * w * k, y1 - y0 + 0.4);
  const gone = v => r4Soft(sink * 1.7 - (1 - v / RIM) * 0.7), at = v => top + h * (v + (RIM - v) * gone(v));
  for (let i = 0; i < N; i++) {
    const v0 = i / N * RIM, v1 = (i + 1) / N * RIM, k = 1 - (v0 + v1) / 2 / RIM, g = gone((v0 + v1) / 2);
    const dx = amp * Math.pow(k, 1.2) * (Math.sin(t * 1.5 - k * 2.2) + 0.35 * Math.sin(t * 2.6 - k * 4.1)), lid = v1 > LID[0];
    if (!sink) { band(0, 1, v0, v1, -w / 2 + dx, top + v0 * h, top + v1 * h, 1); continue; }
    if (lid) band(0, LID[1], v0, v1, -w / 2 + dx, top + v0 * h, top + v1 * h, 1);
    const a = 1 - r4Soft((g - 0.5) / 0.5); if (a < 0.01) continue;
    const u0 = lid ? LID[1] : 0, slim = 1 - 0.82 * g, X = (u0 - 0.5) * w;
    c.globalAlpha = base * a; band(u0, 1, v0, v1, mouth + (X - mouth) * slim + dx + Math.sin(k * 6 + t * 7) * 30 * g * (1 - g), at(v0), at(v1), slim); c.globalAlpha = base;
  }
  c.drawImage(im, 0, RIM * H, W, H * (1 - RIM), -w / 2, top + RIM * h, w, h * (1 - RIM));
}
// height of a point on a prop: 0 is its foot, 1 the top of its cell
function r4PropY(o, k) { return floorAt(o.x) - o.w * r4Scale(o.slot) * k; }

// every user of a prop finds one within reach
function r4PlaceProps(layout) {
  if (!B || B.biomeIdx !== 3) return;
  const keep = [R4_SLOT.column, R4_SLOT.obelisk, R4_SLOT.brazier, R4_SLOT.orb];
  const ensure = (u, slot, reach, count) => {
    for (let n = layout.filter(o => o.slot === slot && Math.abs(o.x - u.x) < reach).length; n < count; n++) {
      const spot = layout.filter(o => !keep.includes(o.slot) && Math.abs(o.x - u.x) > 70 && Math.abs(o.x - u.x) < reach)
        .sort((a, b) => Math.abs(a.x - u.x) - Math.abs(b.x - u.x))[0];
      if (spot) { spot.slot = slot; spot.w = Math.max(spot.w, 150); }
      else layout.push({ x: clamp(u.x + (n % 2 ? 1 : -1) * (u.x > worldW() / 2 ? -1 : 1) * (170 + n * 90), 90, worldW() - 90), w: 150, slot, j: n, uprooted: false });
    }
  };
  for (const u of B.units || []) {
    if (u.type === 47 || u.type === 51 || u.type === 52) ensure(u, R4_SLOT.brazier, 520, 1);
    if (u.type === 48) { // one stone at its side, and one far off to travel to
      ensure(u, R4_SLOT.obelisk, 300, 1);
      const gap = o => Math.abs(o.x - u.x);
      if (!layout.some(o => o.slot === R4_SLOT.obelisk && gap(o) >= 760 && gap(o) <= 1500)) {
        const spot = layout.filter(o => !keep.includes(o.slot) && gap(o) >= 760 && gap(o) <= 1500).sort((a, b) => gap(a) - gap(b))[0];
        if (spot) { spot.slot = R4_SLOT.obelisk; spot.w = Math.max(spot.w, 150); }
        else layout.push({ x: clamp(u.x + (u.x > worldW() / 2 ? -860 : 860), 90, worldW() - 90), w: 150, slot: R4_SLOT.obelisk, j: 3, uprooted: false });
      }
    }
    if (u.type === 53) ensure(u, R4_SLOT.column, 380, 2);
    if (u.type === 46) { ensure(u, R4_SLOT.obelisk, 900, 2); ensure(u, R4_SLOT.orb, 900, 1); }
  }
}

/* ---------- Broken stone ---------- */
// a prop breaks into slices of its own painting; some of them are flung at whoever is near
function r4Shatter(o, attacker, hero) {
  if (!o || o.uprooted) return;
  o.uprooted = true;
  const W = o.w * r4Scale(o.slot), top = floorAt(o.x) - W * 0.82, flying = hero && Math.abs(hero.x - o.x) < 620;
  if (!B.r4Debris) B.r4Debris = [];
  for (let k = 0; k < 9; k++) {
    const cx = k % 3, cy = (k / 3) | 0, x = o.x + (cx - 1) * W * 0.16, y = top + (cy + 0.5) * W * 0.26;
    const aimed = flying && k % 3 === 1;
    const T = 0.62 + rand() * 0.25, g = 900;
    const tx = aimed ? hero.x + (rand() - 0.5) * 60 : x + (rand() - 0.5) * 300, ty = aimed ? hero.y - 40 : floorAt(clamp(tx0(x), 10, worldW() - 10));
    B.r4Debris.push({
      slot: o.slot, sx: 0.28 + cx * 0.15, sy: 0.2 + cy * 0.24, size: W * 0.22, x, y,
      vx: (tx - x) / T, vy: (ty - y - 0.5 * g * T * T) / T, g, t: 0, life: T, spin: (rand() - 0.5) * 12,
      dmg: aimed ? Math.max(6, Math.round(mitigateDef(attacker.atk * 0.28, hero.def))) : 0, target: aimed ? hero : null, by: attacker
    });
  }
  function tx0(v) { return v + (rand() - 0.5) * 300; }
  b2Sfx('stone_hit');
  burst(o.x, floorAt(o.x) - W * 0.4, '#d9d4c2', 22);
  if (typeof spawnSmoke === 'function') for (let k = -3; k <= 3; k++) spawnSmoke(o.x + k * 14, floorAt(o.x) - 12, k * 36, -40, 18, 'rgba(176,170,150,0.55)', 0.7, 2);
}
function r4StepDebris(dt) {
  if (!B.r4Debris || !B.r4Debris.length) return;
  for (const d of B.r4Debris) {
    d.t += dt; d.vy += d.g * dt; d.x += d.vx * dt; d.y += d.vy * dt;
    if (d.t >= d.life) {
      d.dead = true;
      if (d.target && d.target.hp > 0 && Math.abs(d.x - d.target.x) < 90) { damage(d.target, d.dmg, d.by); label(d.target, '🪨 Rubble −' + d.dmg, '#e8e0c8'); b2Sfx('stone_hit'); }
      burst(d.x, d.y, '#cfc9b4', 7);
    }
  }
  B.r4Debris = B.r4Debris.filter(d => !d.dead);
}
function r4Piece(slot, sx, sy, x, y, size, ang, im = BIOME_PROP_ARTS[3]) {
  if (!im?.naturalWidth) return;
  const cw = im.naturalWidth / 4, ch = im.naturalHeight / 2;
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  // a jagged outline, so the slice reads as a broken chunk
  ctx.beginPath();
  for (let k = 0; k < 7; k++) { const a = k * 0.9, r = size * (0.42 + 0.2 * Math.abs(Math.sin(k * 3.7 + sx * 20))); ctx[k ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
  ctx.closePath(); ctx.clip();
  ctx.drawImage(im, (slot % 4) * cw + sx * cw, (slot >> 2) * ch + sy * ch, cw * 0.22, ch * 0.22, -size / 2, -size / 2, size, size);
  ctx.restore();
}

/* ---------- Planning ---------- */
const R4_CLOSE = 560; // measured between the middles, and the Crusher alone is some 300 wide
function r4Plan(u) {
  const hero = closest(u);
  if (!hero || !B.aiIntent) return;
  const cd = u._b1Cd, dist = Math.abs(hero.x - u.x);
  const set = (b1Skill, txt, col, kind = 'heavy', slot = 'attack') => { Object.assign(B.aiIntent, { b1Skill, txt, col, kind, chosen: -1 }); u._castSlot = slot; };
  const ready = k => (cd[k] || 0) <= 0;
  const turns = u._b1Turns || 0;
  switch (u.type) {
    case 46: {
      const p2 = u.hp <= u.max * 0.55 || u.phase === 2;
      if (B.aiIntent.b1Skill === 'b4_boss_summon') break;
      const stones = r4Props(R4_SLOT.obelisk).length + r4Props(R4_SLOT.orb).length;
      if (ready('commune') && stones && turns >= 1) set('r4_commune', '💠 OBELISK COMMUNION', '#c9a8ff', 'ult');
      else if (ready('quake') && turns % 2 === 0) set('r4_coil', p2 ? '🦂 HEXCOIL CATACLYSM' : '🦂 CRYSTAL COIL', '#78ffe8', 'ult', 'attack2');
      else set('r4_beam', p2 ? '🌀 ARCANE TORRENT' : '🌀 RUNE BEAM', '#8ef5ff');
      break;
    }
    case 47:
      if (ready('stones') && r4Near(u, R4_SLOT.brazier, 620)) set('r4_stones', '🔥 EMBER STONES', '#7ff4ff', 'ult');
      break;
    case 48:
      if (ready('phase') && r4FarStone(u, hero)) set('r4_phase', '🗿 OBELISK PHASE', '#74f4ff', 'ult');
      break;
    case 50:
      if (ready('pounce')) set('r4_pounce', '🪲 TOMB POUNCE', '#9ff8ff');
      break;
    case 51:
      if (ready('kindle') && r4Near(u, R4_SLOT.brazier, 620)) set('r4_kindle', '🔥 KINDLE BRAZIER', '#8dffd8', 'buff');
      else set('r4_trihex', '🗿 THREEFOLD HEX', '#7dffc2');
      break;
    case 52: {
      const hurt = alive().some(v => v.team === u.team && v.hp < v.max * 0.85);
      if (hurt && ready('brew') && r4Near(u, R4_SLOT.brazier, 620)) set('r4_brew', '🏺 BRAZIER BLESSING', '#8dffd8', 'buff');
      else if (ready('vase') && !(u.snared > 0)) set('r4_vase', '🏺 VASE STEP', '#8dffd8', 'ult');
      break;
    }
    case 53:
      // close by it brings its fists down; a pillar is only thrown at someone far enough away
      if (dist < R4_CLOSE) set('r4_quake', ready('quake') ? '💥 GROUND BREAKER' : '🏛️ MONOLITH SLAM', '#8ef4ff', ready('quake') ? 'ult' : 'heavy');
      else if (ready('hurl') && r4Near(u, R4_SLOT.column, 420) && turns % 2 === 1) set('r4_hurl', '🏛️ PILLAR HURL', '#d8f0e0', 'ult');
      else if (ready('quake')) set('r4_quake', '💥 GROUND BREAKER', '#8ef4ff', 'ult');
      break;
  }
}

/* ---------- Starting a skill ---------- */
function r4Hit(u, t, mul, tag, col) {
  if (!t || t.hp <= 0) return;
  const def = t.wither > 0 ? t.def * 0.75 : t.def;
  damage(t, Math.max(12, Math.round(mitigateDef(u.atk * mul, def))), u);
  label(t, tag, col, true);
  if (isB5(u)) col = '#cfeaf8'; // cold blows are cold, whatever the name of the move is coloured
  const [mx, my] = unitCenter(t);
  burst(mx, my, col, isB5(u) ? 10 : 22);
  if (!isB5(u)) B.fx.push({ ring: 90, life: 0.34, max: 0.34, x: mx, y: my, col, vx: 0, vy: 0 });
  B.shake = S.fx ? 12 : 0;
  triggerHitstop(48);
}
// whoever else stands in the way of a blow that is not meant for one alone: minions beside their master, or the master beside them
function r4Bystanders(u, hit, x, reach, mul) {
  for (const t of [...enemies(u), ...foeMinions(u)]) if (t !== hit && t.hp > 0 && Math.abs(t.x - x) <= reach) damage(t, Math.max(8, Math.round(mitigateDef(u.atk * mul * 0.75, t.def || 0))), u);
}
function r4Knock(t, dir, dist) {
  let to = clamp(t.x + dir * dist, 40, worldW() - 40);
  if (isLavaAt(to)) to = t.x;
  t._slide = (t._slide || 0) + t.x - to; // seen sliding there, not jumping
  t.x = to; t.y = floorAt(to); t._seenX = to;
}
function r4Exec(u, intent) {
  const hero = closest(u), cd = u._b1Cd || (u._b1Cd = {}), sk = intent.b1Skill;
  if (!hero) return false;
  u.dir = hero.x >= u.x ? 1 : -1;
  const side = u.x >= hero.x ? 1 : -1, safeX = x => clamp(x, 70, worldW() - 70);
  const start = a => { B.b1Act = { u, target: hero, t: 0, phase: 'ready', startX: u.x, side, ...a }; B.state = 'b1act'; B.elapsed = 0; return true; };
  const say = (msg, col) => label(u, msg, col, true);

  if (sk === 'r4_beam') { b4Pose(u, 'attack'); chime('boss4_cast'); return start({ kind: 'r4_beam' }); }
  if (sk === 'r4_coil') { cd.quake = 2; b4Pose(u, 'attack2'); chime('boss4_slam'); return start({ kind: 'r4_coil' }); }
  if (sk === 'r4_commune') {
    cd.commune = 4; b4Pose(u, 'attack'); chime('boss4_cast'); b2Sfx('rune_ward'); say('💠 The stones answer!', '#c9a8ff');
    return start({ kind: 'r4_commune', stones: [...r4Props(R4_SLOT.obelisk), ...r4Props(R4_SLOT.orb)].slice(0, 3), lances: [] });
  }
  if (sk === 'r4_stones') {
    const pot = r4Near(u, R4_SLOT.brazier, 700); if (!pot) return false;
    cd.stones = 3; say('🔥 Ember Stones!', '#7ff4ff');
    const from = hero.x >= pot.x ? 1 : -1;
    return start({ kind: 'r4_stones', pot, toX: safeX(pot.x + from * 72) });
  }
  if (sk === 'r4_phase') {
    const rock = r4FarStone(u, hero); if (!rock) return false;
    cd.phase = 3; say('🗿 Obelisk Phase!', '#74f4ff'); b2Sfx('warp');
    return start({ kind: 'r4_phase', rock, toX: safeX(rock.x + (hero.x >= rock.x ? 1 : -1) * 68) });
  }
  if (sk === 'r4_pounce') {
    cd.pounce = 3; say('🪲 Tomb Pounce!', '#9ff8ff'); b2Sfx('leap');
    return start({ kind: 'r4_pounce', strikeX: safeX(hero.x + side * 76) });
  }
  if (sk === 'r4_kindle') {
    const pot = r4Near(u, R4_SLOT.brazier, 700); if (!pot) return false;
    cd.kindle = 4; say('🔥 Kindle!', '#8dffd8'); b2Sfx('warp');
    u.dir = pot.x >= u.x ? 1 : -1;
    return start({ kind: 'r4_kindle', pot });
  }
  if (sk === 'r4_trihex') return start({ kind: 'r4_trihex' });
  if (sk === 'r4_brew') {
    const pot = r4Near(u, R4_SLOT.brazier, 700); if (!pot) return false;
    cd.brew = 3; say('🏺 Brazier Blessing!', '#8dffd8'); u.dir = pot.x >= u.x ? 1 : -1; b2Sfx('spirit_mend');
    return start({ kind: 'r4_brew', pot });
  }
  if (sk === 'r4_vase') {
    cd.vase = 3; say('🏺 Vase Step!', '#8dffd8'); b2Sfx('warp');
    // to the far side of the hero; where there is no room, further off on its own side
    let landX = hero.x - side * 260;
    if (landX < 90 || landX > worldW() - 90) landX = safeX(hero.x + side * 420);
    if (isLavaAt(landX)) landX = safeSpawnX(safeX(landX), 90, worldW() - 90);
    return start({ kind: 'r4_vase', landX, hops: 0 });
  }
  if (sk === 'r4_quake') {
    const small = (cd.quake || 0) > 0; if (!small) cd.quake = 3;
    say(small ? '🏛️ Monolith Slam!' : '💥 Ground Breaker!', '#8ef4ff'); b4Pose(u, 'attack'); return start({ kind: 'r4_quake', small });
  }
  if (sk === 'r4_hurl') {
    const col = r4Near(u, R4_SLOT.column, 520); if (!col) return false;
    cd.hurl = 3; say('🏛️ Pillar Hurl!', '#d8f0e0');
    return start({ kind: 'r4_hurl', col, toX: safeX(col.x + (hero.x >= col.x ? -1 : 1) * 60) });
  }
  return false;
}

// hands the turn back to the normal projectile flow, from wherever the creature now stands
function r4Volley(u, hero, cfg, angles) {
  B.b1Act = null;
  solveBallisticAi(u, hero, { angles });
  fireBiome1Projectile(u, cfg);
}

// The totem's turn: it rises a little, its heads spin apart in turn and close again with a flash
function r4Twirl(u, act, dur) {
  if (!act.sung) { act.sung = true; b2Sfx('twirl4'); }
  const p = clamp(act.t / dur, 0, 1);
  u._twirl = Math.max(0.001, p); u._jumpY = Math.sin(p * Math.PI) * 24;
  if (p < 1) return false;
  u._twirl = 0; u._jumpY = 0;
  const [cx, cy] = unitCenter(u);
  B.fx.push({ ring: 120, life: 0.5, max: 0.5, x: cx, y: cy, col: '#7dffc2', vx: 0, vy: 0 });
  if (S.fx) { spawnSparks(cx, cy, '#a6ffd8', 16, 260); B.shake = Math.max(B.shake || 0, 4); }
  return true;
}

/* ---------- Playing a skill ---------- */
function r4Step(act, dt) {
  const u = act.u, hero = act.target && act.target.hp > 0 ? act.target : closest(u);
  const reset = () => { u._spin = 0; u._sink = 0; u._shrink = null; u._jumpY = 0; u._crouch = 0; u._walking = false; u._twirl = 0; };
  const end = (hold = 0.45) => { reset(); B.b1Act = null; B.state = 'wait'; B.elapsed = 0; B.waitHold = hold; };
  if (!hero || u.hp <= 0) return end(0.2);
  const next = p => { act.phase = p; act.t = 0; };
  const place = x => { u.x = clamp(x, 40, worldW() - 40); u.y = floorAt(u.x); u._seenX = u.x; };
  const walk = (toX, speed) => {
    const d = toX - u.x;
    if (Math.abs(d) < 6 || act.t > 2.6) { u._walking = false; return true; }
    u.dir = d >= 0 ? 1 : -1; place(u.x + Math.sign(d) * Math.min(Math.abs(d), speed * dt)); u._walking = true; u.moving = 1;
    if (rand() < dt * 14 && typeof spawnSmoke === 'function') spawnSmoke(u.x, u.y - 8, -Math.sign(d) * 50, -26, 12, 'rgba(170,166,148,0.5)', 0.4, 1.4);
    return false;
  };
  const at = enemy3StateDrawBox(u);
  const point = (pu, pv) => [u.x + u.dir * (pu - 0.5) * at.w, u.y - at.hoverY - (u._jumpY || 0) - at.h * (at.footY - pv)];
  B.watch = (B.watch ?? u.x) + (u.x - (B.watch ?? u.x)) * Math.min(1, dt * 5);
  const release = u._castDelay || 0.5;

  if (act.kind === 'r4_beam') {
    if (!act.fired && act.t >= release) { act.fired = true; act.beam = 0; act.hits = 0; b2Sfx('beam4'); B.shake = S.fx ? 9 : 0; }
    if (act.fired) {
      act.beam += dt;
      const p2 = u.hp <= u.max * 0.55, marks = p2 ? [0.16, 0.36, 0.56] : [0.18, 0.46];
      if (act.hits < marks.length && act.beam >= marks[act.hits]) { act.hits++; r4Hit(u, hero, p2 ? 0.55 : 0.68, '🌀 Rune Beam!', '#8ef5ff'); hero.gravity = Math.max(hero.gravity || 0, 1); }
    }
    if (act.t >= (u._bossAnimDur || 1.43) + 0.1) end();
    return;
  }
  if (act.kind === 'r4_coil') {
    const front = point(0.86, 0.9)[0];
    if (!act.fired && act.t >= release) { act.fired = true; act.wave = { x: front, t: 0, speed: 1500, reach: worldW(), dir: u.dir }; b2Sfx('quake4'); B.shake = S.fx ? 18 : 0; }
    if (act.wave) {
      const w = act.wave; w.t += dt;
      if (!w.hit && w.t * w.speed >= Math.abs(hero.x - w.x) - 40 && Math.abs(hero.x - w.x) <= w.reach) {
        w.hit = true; r4Hit(u, hero, 1.45, '🦂 Crystal Coil!', '#78ffe8'); r4Bystanders(u, hero, hero.x, 260, 1.1); r4Knock(hero, w.dir, 70);
      }
    }
    if (act.t >= (u._bossAnimDur || 1.5) + 0.25 && (!act.wave || act.wave.hit || act.wave.t * act.wave.speed > worldW())) end(0.55);
    return;
  }
  if (act.kind === 'r4_commune') {
    if (!act.fired && act.t >= 0.95) {
      act.fired = true; b2Sfx('beam4');
      act.lances = act.stones.filter(o => !o.uprooted).map((o, i) => ({ x0: o.x, y0: r4PropY(o, o.slot === 7 ? 0.82 : 0.9), t: -i * 0.22, dur: 0.55 }));
      if (!act.lances.length) label(u, 'The stones are broken!', '#c9a8ff');
    }
    for (const l of act.lances) {
      l.t += dt;
      if (!l.done && l.t >= l.dur) { l.done = true; r4Hit(u, hero, 0.62, '💠 Rune Lance!', '#c9a8ff'); b2Sfx('rune_hit'); }
    }
    if (act.t >= 2.0 && act.lances.every(l => l.done)) { u.shield = Math.max(u.shield || 0, 18); end(0.6); }
    return;
  }
  if (act.kind === 'r4_stones') {
    if (act.phase === 'ready') { if (walk(act.toX, 190)) { next('scoop'); u.dir = act.pot.x >= u.x ? 1 : -1; b2Sfx('kindle'); } return; }
    if (act.phase === 'scoop') {
      u.kick = Math.max(u.kick, 0.5);
      if (act.t > 0.7) r4Volley(u, hero, { b1Proj: 'acorn', b4Kind: 'ember', b1Scale: 38, count: 3, delay: 0.22, spread: 0.07, dmgMul: 0.62, rad: 78 }, [52, 60, 45, 68]);
      return;
    }
  }
  if (act.kind === 'r4_phase') {
    if (act.phase === 'ready') {
      u._shrink = Math.max(0.02, 1 - act.t / 0.42);
      if (act.t >= 0.46) { burst(u.x, u.y - 60, '#74f4ff', 20); place(act.toX); u.dir = hero.x >= u.x ? 1 : -1; b2Sfx('warp'); next('arrive'); }
      return;
    }
    if (act.phase === 'arrive') {
      u._shrink = Math.min(1, 0.05 + act.t / 0.36);
      if (act.t >= 0.4) { u._shrink = null; b2Sfx('rune_ward'); next('draw'); }
      return;
    }
    u.kick = Math.max(u.kick, 0.6); // draws power from the stone beside it
    if (act.t > 0.75) r4Volley(u, hero, { b1Proj: 'acorn', b4Kind: 'shard', b1Scale: 36, count: 3, delay: 0.16, spread: 0.06, dmgMul: 0.6, rad: 80 }, [50, 58, 44, 66]);
    return;
  }
  if (act.kind === 'r4_pounce') {
    if (act.phase === 'ready') { u._shrink = null; u.kick = 0.6; if (act.t > 0.34) next('leap'); return; }
    if (act.phase === 'leap') {
      const p = clamp(act.t / 0.52, 0, 1);
      place(act.startX + (act.strikeX - act.startX) * p); u._jumpY = Math.sin(p * Math.PI) * 190; u.kick = 1;
      if (p >= 1) {
        u._jumpY = 0; next('slam'); b2Sfx('quake4'); B.shake = S.fx ? 16 : 0;
        const x = u.x + u.dir * 50;
        act.spikes = { x, t: 0 };
        burst(x, floorAt(x) - 14, '#8ef4ff', 30);
        if (typeof spawnSmoke === 'function') for (let k = -4; k <= 4; k++) spawnSmoke(x + k * 16, floorAt(x) - 8, k * 44, -34, 18, 'rgba(168,160,136,0.55)', 0.6, 2);
        if (Math.abs(hero.x - x) < 150) { r4Hit(u, hero, 1.35, '🪲 Crushed!', '#9ff8ff'); r4Knock(hero, u.dir, 90); }
      }
      return;
    }
    if (act.spikes) act.spikes.t += dt;
    if (act.phase === 'slam') { u.kick = 0.8; if (act.t > 0.55) next('back'); return; }
    const p = clamp(act.t / 0.5, 0, 1);
    place(act.strikeX + (act.startX - act.strikeX) * p); u._jumpY = Math.sin(p * Math.PI) * 120;
    if (p >= 1) end();
    return;
  }
  if (act.kind === 'r4_kindle') {
    // the heads turn one after another round their axle, then the three of them breathe into the bowl
    if (act.phase === 'ready') {
      if (r4Twirl(u, act, 1.15)) { next('fire'); b2Sfx('hex4_fire'); }
      return;
    }
    u.kick = 0.8;
    if (act.phase === 'fire') {
      act.heads = [0.16, 0.45, 0.72].map(v => point(0.68, v));
      if (act.t > 0.5) {
        next('blaze'); b2Sfx('kindle'); B.shake = S.fx ? 8 : 0;
        if (!B.r4Flames) B.r4Flames = [];
        B.r4Flames.push({ o: act.pot, turns: 3, born: time });
        burst(act.pot.x, r4PropY(act.pot, 0.55), '#8dffd8', 34);
        for (const v of alive()) if (v.team === u.team) {
          if (!v._kindled) { v._kindled = true; v.atk = Math.round(v.atk * 1.18); }
          v.shield = Math.max(v.shield || 0, 16); label(v, '🔥 Kindled!', '#8dffd8');
        }
      }
      return;
    }
    if (act.t > 0.8) end();
    return;
  }
  if (act.kind === 'r4_trihex') {
    if (act.phase === 'ready') {
      if (r4Twirl(u, act, 1.05)) { next('charge'); b2Sfx('rune_ward'); }
      return;
    }
    u.kick = 0.8;
    act.heads = [0.16, 0.45, 0.72].map(v => point(0.68, v));
    if (act.t > 0.42) {
      const heads = act.heads;
      r4Volley(u, hero, { b1Proj: 'moon', b1Scale: 32, count: 3, delay: 0.13, spread: 0.035, dmgMul: 0.46, rad: 76 }, [38, 46, 30, 56]);
      B.shots.slice(-3).forEach((p, i) => { p.x = heads[i][0]; p.y = heads[i][1]; });
    }
    return;
  }
  if (act.kind === 'r4_brew') {
    u.kick = 0.8 * r4Soft(act.t / 0.45) * (1 - r4Soft((act.t - 1.2) / 0.5));
    if (!act.done && act.t > 0.8) {
      act.done = true; b2Sfx('spirit_mend');
      for (const v of alive()) if (v.team === u.team) { heal(v, Math.round(v.max * 0.16)); label(v, '✚ Blessed +' + Math.round(v.max * 0.16), '#8dffd8'); burst(v.x, v.y - 60, '#8dffd8', 18); }
    }
    if (act.t > 1.7) end();
    return;
  }
  if (act.kind === 'r4_vase') {
    if (act.phase === 'ready') { // the spirit pours itself into the urn
      u._sink = r4Soft(act.t / 0.8); u._crouch = 0.5 * r4Soft((act.t - 0.55) / 0.3);
      if (act.t > 0.9) { next('hop'); act.fromX = u.x; b2Sfx('vase_hop'); }
      return;
    }
    if (act.phase === 'hop') {
      u._sink = 1;
      const HOPS = 3, T = 0.46, REST = 0.13, p = clamp((act.t - REST) / T, 0, 1), a = act.fromX + (act.landX - act.fromX) * (act.hops / HOPS), b = act.fromX + (act.landX - act.fromX) * ((act.hops + 1) / HOPS);
      // it settles, pushes off, leans into the rise and straightens before it lands
      const way = (b >= a ? 1 : -1) * u.dir; place(a + (b - a) * (p * 0.7 + r4Soft(p) * 0.3));
      u._crouch = p > 0 ? 0.5 * (1 - r4Soft(p / 0.25)) : 0.5 + 0.5 * Math.sin(Math.PI * act.t / REST);
      u._jumpY = 4 * p * (1 - p) * (act.hops === 1 ? 135 : 62); u._spin = Math.sin(p * Math.PI * 2) * (1 - p * 0.4) * 0.11 * way;
      if (p >= 1) {
        act.hops++; act.t = 0; u._jumpY = 0; u._spin = 0; b2Sfx('vase_hop'); burst(u.x, u.y - 8, '#8dffd8', 10);
        if (act.hops >= HOPS) { u.dir = hero.x >= u.x ? 1 : -1; next('rise'); b2Sfx('warp'); }
      }
      return;
    }
    u._sink = 1 - r4Soft(act.t / 0.85); u._crouch = 0.5 * (1 - r4Soft(act.t / 0.35));
    if (act.t > 1.05) { u._sink = 0; u._crouch = 0; r4Volley(u, hero, { b1Proj: 'dew', b1Scale: 42, dmgMul: 1.2, rad: 90, b1Effect: 'gravity_hex' }, [42, 50, 34, 60]); }
    return;
  }
  if (act.kind === 'r4_quake') {
    const x = point(0.86, 0.9)[0];
    if (!act.fired && act.t >= release) {
      act.fired = true; act.wave = { x, t: 0, speed: 1400, reach: act.small ? 640 : worldW(), both: true };
      b2Sfx('quake4'); B.shake = S.fx ? 24 : 0; burst(x, floorAt(x) - 12, '#8ef4ff', 40);
      if (typeof spawnSmoke === 'function') for (let k = -6; k <= 6; k++) spawnSmoke(x + k * 24, floorAt(x) - 8, k * 52, -40, 24, 'rgba(160,154,132,0.55)', 0.8, 2.2);
    }
    if (act.wave) {
      const w = act.wave; w.t += dt;
      const front = w.t * w.speed;
      if (!w.hit && front >= Math.abs(hero.x - w.x) && Math.abs(hero.x - w.x) <= w.reach) {
        // full force close by; it has spent some of itself by the far end of the field
        const near = Math.abs(hero.x - w.x) <= 700;
        w.hit = true; r4Hit(u, hero, act.small ? 1.25 : near ? 1.3 : 0.8, act.small ? '🏛️ Monolith Slam!' : '💥 Shockwave!', '#8ef4ff'); r4Bystanders(u, hero, w.x, act.small ? 640 : 700, 1); r4Knock(hero, hero.x >= w.x ? 1 : -1, near ? 110 : 45);
      }
      for (const o of B.propLayout || []) if (!o.uprooted && Math.abs(o.x - w.x) <= Math.min(front, act.small ? 170 : 520)) r4Shatter(o, u, hero);
    }
    if (act.t >= (u._bossAnimDur || 1.25) + 0.7 && (!act.wave || act.wave.hit || act.wave.t * act.wave.speed > act.wave.reach)) end(0.55);
    return;
  }
  if (act.kind === 'r4_hurl') {
    if (act.phase === 'ready') { if (walk(act.toX, 170)) { if (act.col.uprooted) return end(); next('lift'); u.dir = hero.x >= u.x ? 1 : -1; act.col.uprooted = true; b2Sfx('stone_fire'); } return; }
    const W = act.col.w * r4Scale(0), box = enemy3StateDrawBox(u), hand = [u.x + u.dir * box.w * 0.08, u.y - box.h * 0.92];
    if (act.phase === 'lift') {
      const p = clamp(act.t / 0.6, 0, 1), e = p * p * (3 - 2 * p);
      u.kick = 0.9;
      act.pos = [act.col.x + (hand[0] - act.col.x) * e, floorAt(act.col.x) - W * 0.45 + (hand[1] - floorAt(act.col.x) + W * 0.45) * e];
      act.ang = -u.dir * e * 0.5;
      if (act.t > 0.85) { next('throw'); act.from = act.pos.slice(); b2Sfx('leap'); }
      return;
    }
    const p = clamp(act.t / 0.66, 0, 1);
    const [hx, hy] = unitCenter(hero);
    act.pos = [act.from[0] + (hx - act.from[0]) * p, act.from[1] + (hy - act.from[1]) * p - Math.sin(p * Math.PI) * 170];
    act.ang = u.dir * (p * 7 - 0.5);
    if (p >= 1) {
      r4Hit(u, hero, 3, '🏛️ Pillar Strike!', '#d8f0e0'); r4Knock(hero, u.dir, 110); r4Bystanders(u, hero, hero.x, 150, 1.2); b2Sfx('quake4');
      act.col.uprooted = false; const x0 = act.col.x; act.col.x = hero.x; r4Shatter(act.col, u, null); act.col.x = x0;
      end(0.6);
    }
    return;
  }
}

/* ---------- Solid bodies: the stone giants cannot be walked through ---------- */
function r4Solid() {
  if (!B || B.biomeIdx !== 3) return;
  const giants = B.units.filter(u => u.hp > 0 && (u.type === 47 || u.type === 53));
  if (!giants.length) return;
  for (const h of B.units) {
    if (h.npc || h.hp <= 0) continue;
    for (const g of giants) {
      const box = enemy3StateDrawBox(g), half = box.w * (g.type === 53 ? 0.24 : 0.22) + 24, dx = h.x - g.x;
      if (Math.abs(dx) >= half || h.y < g.y - box.h * 0.6) continue;
      const side = dx === 0 ? -(g.dir || 1) : Math.sign(dx);
      let to = g.x + side * half;
      if (to < 40 || to > worldW() - 40) to = g.x - side * half;
      h.x = to; h.y = floorAt(to); h._seenX = to;
    }
  }
}

/* ---------- Effects on the field ---------- */
function r4Glow(x, y, r, col, a) {
  if (r <= 0 || a <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, col); g.addColorStop(1, col.slice(0, 7) + '00');
  ctx.globalAlpha = Math.min(1, a); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
}
// a flat turning circle of rune marks
function r4Circle(x, y, rx, ry, col, t, a) {
  ctx.save(); ctx.translate(x, y); ctx.scale(1, ry / rx); ctx.globalAlpha = a; ctx.strokeStyle = col; ctx.fillStyle = col;
  fxHalo(0, 0, rx, rx, rx * .08, col); ctx.globalAlpha = a * .5; fxHalo(0, 0, rx * .74, rx * .74, rx * .05, col); ctx.globalAlpha = a;
  ctx.font = Math.round(rx * 0.17) + 'px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const glyphs = 'ᚠᚢᚦᚨᚱᚲᛃᛇᛉᛊᛏᛒᛖᛗ';
  for (let k = 0; k < 14; k++) { const q = t + k * Math.PI / 7; ctx.save(); ctx.translate(Math.cos(q) * rx * 0.87, Math.sin(q) * rx * 0.87); ctx.rotate(q + Math.PI / 2); ctx.fillText(glyphs[k], 0, 0); ctx.restore(); }
  ctx.restore();
}
function r4Shard(x, y, len, ang, a) {
  const im = B4_ART.shard;
  if (!im.complete || !im.naturalWidth) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.globalAlpha = a;
  const w = len * im.naturalWidth / im.naturalHeight;
  ctx.drawImage(im, -w / 2, -len, w, len);
  ctx.restore();
}
// a ribbon of spirit light from one point to another, with motes running along it
function r4Stream(x0, y0, x1, y1, col, t, a, wide = 7) {
  const mx = (x0 + x1) / 2, my = Math.min(y0, y1) - 70;
  const at = p => [(1 - p) * (1 - p) * x0 + 2 * (1 - p) * p * mx + p * p * x1, (1 - p) * (1 - p) * y0 + 2 * (1 - p) * p * my + p * p * y1];
  ctx.lineCap = 'round';
  for (const [w, al, c] of [[wide * 3.4, 0.08, col], [wide * 2.4, 0.1, col], [wide * 1.6, 0.14, col], [wide, 0.18, col], [wide * 0.5, 0.26, '#d6fbff']]) {
    ctx.globalAlpha = al * a; ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(mx, my, x1, y1); ctx.stroke();
  }
  for (let k = 0; k < 7; k++) { const p = (t * 0.9 + k / 7) % 1, [x, y] = at(p); ctx.globalAlpha = a; fxDot(x + Math.sin(t * 9 + k) * 5, y, 3.4, 3.4, '#e8ffff'); }
  ctx.globalAlpha = 1;
}
function r4Spikes(x, dir, front, age, step = 66, height = 96) {
  for (let d = 0; d <= front; d += step) {
    const sx = x + dir * d;
    if (sx < 10 || sx > worldW() - 10) continue;
    const k = age - d / 900;
    if (k < 0 || k > 0.75) continue;
    const up = Math.min(1, k / 0.12) * (1 - Math.max(0, (k - 0.45) / 0.3)), h = height * up * (0.75 + 0.35 * Math.abs(Math.sin(d * 0.7)));
    r4Glow(sx, floorAt(sx) - h * 0.3, 40, '#5ff0e0aa', up * 0.7);
    r4Shard(sx - 14, floorAt(sx) + 8, h * 0.62, -0.38, up);
    r4Shard(sx + 14, floorAt(sx) + 8, h * 0.55, 0.42, up);
    r4Shard(sx, floorAt(sx) + 8, h, Math.sin(d) * 0.12, up);
  }
}
function r4Ring(w) {
  const front = Math.min(w.t * w.speed, w.reach), a = Math.max(0, 1 - w.t * w.speed / (w.reach * 1.1));
  if (a <= 0) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const d of w.both ? [-1, 1] : [w.dir]) {
    const x = clamp(w.x + d * front, 10, worldW() - 10), y = floorAt(x);
    r4Glow(x, y - 26, 74, '#6ff6ffcc', a);
    for (let k = 0; k < 5; k++) { ctx.globalAlpha = a * (1 - k * 0.16); const bx = clamp(x - d * k * 26, 10, worldW() - 10); fxDot(bx, floorAt(bx) - 10 - k * 3, 20 - k * 3, 34 - k * 5, k ? '#4fd8d0' : '#d8ffff'); }
  }
  ctx.restore();
}

function r4DrawAct(t) {
  const act = B.b1Act;
  if (!act || !act.kind.startsWith('r4_')) return;
  const u = act.u, hero = act.target, box = enemy3StateDrawBox(u);
  const point = (pu, pv) => [u.x + u.dir * (pu - 0.5) * box.w, u.y - box.hoverY - (u._jumpY || 0) - box.h * (box.footY - pv)];
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  if (act.kind === 'r4_beam') {
    const [x0, y0] = point(1.04, 0.42);
    if (!act.fired) {
      const k = clamp(act.t / (u._castDelay || 0.57), 0, 1);
      r4Glow(x0, y0, 20 + 60 * k, '#7ff4ffcc', k);
      for (let i = 0; i < 9; i++) { const q = i * 0.7 + t * 3, r = 130 * (1 - ((k + i * 0.11) % 1)); ctx.globalAlpha = k; fxDot(x0 + Math.cos(q) * r, y0 + Math.sin(q) * r, 4, 4, '#dffcff'); }
    } else {
      const a = Math.min(1, act.beam / 0.1) * clamp((0.85 - act.beam) / 0.2, 0, 1), [x1, y1] = unitCenter(hero), p = Math.min(1, act.beam / 0.16);
      const ex = x0 + (x1 - x0) * p, ey = y0 + (y1 - y0) * p, len = Math.hypot(ex - x0, ey - y0), ang = Math.atan2(ey - y0, ex - x0);
      ctx.save(); ctx.translate(x0, y0); ctx.rotate(ang);
      for (const [h, al, c] of [[70, 0.2, '#38c8e8'], [36, 0.45, '#6ef2ff'], [13, 0.95, '#f4ffff']]) {
        ctx.globalAlpha = al * a; ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(0, -h * 0.25);
        for (let k = 1; k <= 14; k++) ctx.lineTo(len * k / 14, -h / 2 * (0.8 + 0.25 * Math.sin(k * 2.1 - t * 26)));
        for (let k = 14; k >= 1; k--) ctx.lineTo(len * k / 14, h / 2 * (0.8 + 0.25 * Math.sin(k * 1.7 - t * 22)));
        ctx.lineTo(0, h * 0.25); ctx.fill();
      }
      // the comet painting streams along the core
      const im = B4_ART.bolt;
      if (im.naturalWidth) for (let k = 0; k < 4; k++) { const q = (t * 2.2 + k / 4) % 1; ctx.globalAlpha = a * 0.8; ctx.save(); ctx.translate(len * q, 0); ctx.scale(-1, 1); ctx.drawImage(im, -90, -30, 120, 60); ctx.restore(); }
      ctx.restore();
      r4Glow(ex, ey, 90, '#8ef8ffdd', a); r4Glow(x0, y0, 60, '#b8fcffdd', a);
    }
  }
  if (act.kind === 'r4_coil') {
    if (!act.wave) r4Circle(u.x, u.y - 4, box.w * 0.55, box.w * 0.13, '#78ffe8', t * 1.6, Math.min(1, act.t / 0.3));
    else { const w = act.wave; r4Spikes(w.x, w.dir, Math.min(w.t * w.speed, w.reach), w.t, 72, 128); ctx.globalCompositeOperation = 'lighter'; r4Ring(w); }
  }
  if (act.kind === 'r4_commune') {
    const [sx, sy] = point(0.62, 0.12);
    r4Circle(u.x, u.y - 4, box.w * 0.6, box.w * 0.14, '#c9a8ff', -t * 1.4, 0.9);
    r4Glow(sx, sy, 40 + 70 * Math.min(1, act.t / 0.9), '#c9a8ffcc', act.fired ? clamp(2 - act.t, 0, 1) : 1);
    for (const o of act.stones) {
      if (o.uprooted) continue;
      const tx = o.x, ty = r4PropY(o, o.slot === 7 ? 0.82 : 0.9);
      r4Circle(o.x, floorAt(o.x) - 6, o.w * 0.55, o.w * 0.14, '#c9a8ff', t * 2, 0.8);
      r4Glow(tx, ty, 54, '#d8c0ffdd', 1);
      if (!act.fired) r4Stream(tx, ty, sx, sy, '#b88cff', t, Math.min(1, act.t / 0.4), 6);
    }
    for (const l of act.lances) {
      if (l.t < 0 || l.done) continue;
      const p = l.t / l.dur, x = l.x0 + (hero.x - l.x0) * p, y = l.y0 + (hero.y - 56 - l.y0) * p - Math.sin(p * Math.PI) * 120;
      const q = Math.max(0, p - 0.14), px = l.x0 + (hero.x - l.x0) * q, py = l.y0 + (hero.y - 56 - l.y0) * q - Math.sin(q * Math.PI) * 120;
      r4Glow(x, y, 46, '#c9a8ffee', 1);
      const im = B4_ART.bolt;
      if (im.naturalWidth) { ctx.save(); ctx.translate(x, y); ctx.rotate(Math.atan2(y - py, x - px)); ctx.filter = 'hue-rotate(75deg)'; ctx.drawImage(im, -104, -47, 140, 94); ctx.restore(); }
    }
  }
  if (act.kind === 'r4_stones' && act.phase === 'scoop') {
    const px = act.pot.x, py = r4PropY(act.pot, 0.55), k = clamp(act.t / 0.7, 0, 1);
    r4Glow(px, py, 70, '#6ff6ffcc', 1);
    for (let i = 0; i < 3; i++) {
      const p = clamp(k * 1.3 - i * 0.14, 0, 1), [hx, hy] = point(0.42 + i * 0.16, -0.02);
      const x = px + (hx - px) * p, y = py + (hy - py) * p - Math.sin(p * Math.PI) * 60;
      r4Glow(x, y, 30, '#8ef8ffdd', 1); ctx.globalCompositeOperation = 'source-over'; r4Shard(x, y + 14, 30, t * 5 + i, 1); ctx.globalCompositeOperation = 'lighter';
    }
  }
  if (act.kind === 'r4_phase') {
    const rock = act.rock, tx = rock.x, ty = r4PropY(rock, 0.86);
    r4Glow(u.x, u.y - box.h * 0.4, 90, '#74f4ffaa', 0.9);
    ctx.globalAlpha = 0.5; fxDot(u.x, u.y - box.h * 0.6, 20, box.h * 0.8, '#aefaff');
    r4Circle(act.toX, floorAt(act.toX) - 4, 70, 18, '#74f4ff', t * 3, 1);
    r4Circle(act.startX, floorAt(act.startX) - 4, 70, 18, '#74f4ff', -t * 3, act.phase === 'ready' ? 1 : Math.max(0, 1 - act.t * 2));
    r4Glow(tx, ty, 70, '#8ef8ffee', 1);
    if (act.phase === 'draw') { const [mx, my] = point(0.45, 0.06); r4Stream(tx, ty, mx, my, '#5fe8ff', t, 1, 8); r4Glow(mx, my, 30 + act.t * 70, '#b8fcffee', 1); }
  }
  if (act.kind === 'r4_pounce' && act.spikes) r4Spikes(act.spikes.x - u.dir * 60, u.dir, 190, act.spikes.t, 54, 92);
  if (act.kind === 'r4_kindle' && act.phase === 'fire') {
    const px = act.pot.x, py = r4PropY(act.pot, 0.55);
    for (const [x, y] of act.heads || []) { r4Stream(x, y, px, py, '#4fe8b0', t, Math.min(1, act.t / 0.2), 5); r4Glow(x, y, 26, '#9dffd8ee', 1); }
  }
  if ((act.kind === 'r4_trihex' || act.kind === 'r4_kindle') && act.phase === 'ready' && u._twirl > 0) {
    // under the turning heads a wheel of runes opens, light rises out of it, and motes are drawn up the column
    const open = Math.sin(Math.PI * clamp(u._twirl, 0, 1)), gy = floorAt(u.x) - 4;
    r4Circle(u.x, gy, 60 + 70 * open, 15 + 17 * open, '#7dffc2', t * 2.4, open);
    r4Circle(u.x, gy, 34 + 40 * open, 9 + 10 * open, '#e4fff2', -t * 3.2, open * 0.7);
    ctx.globalAlpha = open * 0.4; fxShaft(u.x, u.y - box.hoverY - box.h * 1.05, gy, 70 + 30 * open, '#58e8b8');
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 18; i++) { const q = (t * 0.9 + i / 18) % 1, an = i * 2.4 + q * 9, r = 105 * (1 - q * 0.6); ctx.globalAlpha = open * Math.sin(q * Math.PI); fxDot(u.x + Math.cos(an) * r, gy - q * (box.h + box.hoverY), 3.6, 3.6, i % 3 ? '#9dffd8' : '#f2fff8'); }
    ctx.globalAlpha = 1;
  }
  if (act.kind === 'r4_trihex' && act.heads) for (const [x, y] of act.heads) {
    const k = clamp(act.t / 0.4, 0, 1);
    r4Glow(x, y, 14 + 28 * k, '#7dffc2ee', 1); r4Circle(x + u.dir * 14, y, 10 + 14 * k, (10 + 14 * k) * 0.9, '#c8ffe4', t * 6, k);
  }
  if (act.kind === 'r4_brew') {
    const px = act.pot.x, py = r4PropY(act.pot, 0.55), a = Math.min(1, act.t / 0.3) * clamp((1.7 - act.t) / 0.4, 0, 1), [hx, hy] = point(0.82, 0.3);
    r4Circle(u.x, u.y - 4, 90, 24, '#8dffd8', t * 2, a);
    r4Glow(px, py, 90, '#8dffd8cc', a); r4Stream(hx, hy, px, py, '#4fe8b0', t, a, 6);
    if (act.t > 0.6) for (const v of alive()) if (v.team === u.team) r4Stream(px, py, v.x, v.y - 60, '#8dffd8', t, a * 0.9, 5);
  }
  if (act.kind === 'r4_vase') {
    const mouth = point(0.27, 0.5);
    if (act.phase !== 'hop') {
      const k = act.phase === 'ready' ? r4Soft(act.t / 0.6) : 1 - r4Soft(act.t / 1);
      for (let i = 0; i < 16; i++) { const p = (t * 1.3 + i / 16) % 1, q = i * 1.9 + p * 7, r = 82 * (act.phase === 'ready' ? 1 - p : p); ctx.globalAlpha = 0.9 * k; fxDot(mouth[0] + Math.cos(q) * r, mouth[1] - 40 * (act.phase === 'ready' ? 1 - p : p) + Math.sin(q) * r * 0.4, 5, 5, '#b8ffe8'); }
      r4Glow(mouth[0], mouth[1], 60, '#8dffd8cc', 0.4 + k * 0.5);
    } else { const [gx, gy] = point(0.27, 0.62); r4Glow(gx, gy, 46, '#8dffd8cc', 0.45); }
    r4Circle(act.landX, floorAt(act.landX) - 4, 64, 17, '#8dffd8', t * 3, act.phase === 'rise' ? Math.max(0, 1 - act.t) : 0.8);
  }
  if (act.kind === 'r4_quake') {
    if (!act.wave) { const [x] = point(0.86, 0.9); r4Circle(x, floorAt(x) - 4, 70 + act.t * 130, 20 + act.t * 30, '#8ef4ff', t * 2, Math.min(1, act.t / 0.3)); }
    else { r4Ring(act.wave); ctx.globalCompositeOperation = 'lighter'; const f = Math.min(act.wave.t * act.wave.speed, 420); r4Spikes(act.wave.x, 1, f, act.wave.t, 84, 74); r4Spikes(act.wave.x, -1, f, act.wave.t, 84, 74); }
  }
  ctx.restore();
  if (act.kind === 'r4_hurl' && act.pos) {
    const im = BIOME_PROP_ARTS[3], W = act.col.w * r4Scale(0);
    if (im?.naturalWidth) { const cw = im.naturalWidth / 4, ch = im.naturalHeight / 2; ctx.save(); ctx.translate(act.pos[0], act.pos[1]); ctx.rotate(act.ang); ctx.drawImage(im, 0, 0, cw, ch, -W / 2, -W / 2, W, W); ctx.restore(); }
  }
}

// the casters gather light where their shot will leave
function r4CastFlourish(u, t) {
  if (![48, 51, 52, 54, 55, 56].includes(u.type) || u !== actor() || u._sink) return;
  const gathering = B.state === 'ready' && B.aiIntent, firing = B.state === 'cast';
  const loosed = B.state === 'flight' && B.elapsed < 0.45;
  if (!gathering && !firing && !loosed) { return; }
  const box = enemy3StateDrawBox(u), m = ENEMY_3STATE[u.type].muzzle || [0.75, 0.4];
  const x = u.x + u.dir * (m[0] - 0.5) * box.w, y = u.y - box.hoverY - (u._jumpY || 0) - box.h * (box.footY - m[1]);
  const col = u.type === 51 || u.type === 52 ? '#7dffc2' : '#74f4ff', big = u.type === 48 || u.type === 52 ? 1.35 : 1;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  if (loosed) {
    const k = B.elapsed / 0.45;
    r4Glow(x, y, (50 + 90 * k) * big, col + 'ee', 1 - k);
    r4Circle(x, y, (20 + 74 * k) * big, (20 + 74 * k) * big * 0.42, col, t * 4, 1 - k);
    for (let i = 0; i < 12; i++) { const q = i * Math.PI / 6; ctx.globalAlpha = 1 - k; fxDot(x + Math.cos(q) * 110 * k * big, y + Math.sin(q) * 80 * k * big, 5, 5, '#eaffff'); }
  } else {
    const k = clamp(firing ? 1 : B.elapsed / 0.9, 0, 1);
    r4Glow(x, y, (20 + 36 * k) * big, col + 'dd', 0.5 + 0.5 * k);
    r4Circle(x, y, (18 + 22 * k) * big, (18 + 22 * k) * big * 0.42, col, t * 3, k);
    for (let i = 0; i < 10; i++) { const q = i * 0.63 + t * 4, r = (80 * (1 - ((t * 1.4 + i * 0.1) % 1))) * big; ctx.globalAlpha = k; fxDot(x + Math.cos(q) * r, y + Math.sin(q) * r * 0.7, 3.6, 3.6, '#e4ffff'); }
  }
  ctx.restore();
}

// Bonewing: a trail of pale afterimages and shed bone dust in the dive
function r4Wing(u, t) {
  const diving = B.b1Act && B.b1Act.u === u;
  const [cx, cy] = unitCenter(u);
  if (!u._trail) u._trail = [];
  if (diving) u._trail.push([cx, cy - (u._jumpY || 0), time]);
  u._trail = u._trail.filter(p => time - p[2] < 0.34);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  u._trail.forEach((p, i) => { const k = 1 - (time - p[2]) / 0.34; ctx.globalAlpha = k * 0.5; fxDot(p[0], p[1], 36 * k, 15 * k, '#9fe8ff'); if (i % 3 === 0) { ctx.globalAlpha = k; fxGlint(p[0], p[1] + (i % 5) * 7 - 14, 9, '#e8fbff', t * 3); } });
  for (let k = 0; k < 5; k++) { const q = (t * 0.8 + k * 0.2 + u.i) % 1; ctx.globalAlpha = (1 - q) * 0.75; fxDot(cx - u.dir * (20 + q * 46), cy + Math.sin(k * 3 + t * 2) * 16 + q * 30, 3, 3, '#dff6ff'); }
  ctx.restore();
}

// flames that stay in a kindled brazier
function r4Flame(x, y, t) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  r4Glow(x, y - 20, 90, '#4fe8c0aa', 0.9);
  for (let k = 0; k < 9; k++) {
    const q = (t * 1.5 + k * 0.111) % 1, fx = x + Math.sin(k * 5.1) * 26 * (1 - q) + Math.sin(t * 6 + k) * 4;
    ctx.globalAlpha = (1 - q) * 0.75; fxDot(fx, y - q * 66, 11 * (1 - q) + 2, 20 * (1 - q) + 3, k % 3 ? '#5ff0d0' : '#d8fff4');
  }
  ctx.restore();
}

function r4Field(t) {
  if (!B || B.biomeIdx !== 3) return;
  for (const f of B.r4Flames || []) if (!f.o.uprooted) r4Flame(f.o.x, r4PropY(f.o, 0.56), t);
  r4DrawAct(t);
  for (const u of alive()) {
    if (!isB4(u)) continue;
    if (u.type === 49) r4Wing(u, t);
    r4CastFlourish(u, t);
  }
}
const r4DebrisDraw = () => { for (const d of B.r4Debris || []) r4Piece(d.slot, d.sx, d.sy, d.x, d.y, d.size, d.spin * d.t); }; // drawn before the night falls over the picture, see 06j

/* ---------- Night: every creature carries its own light, the Warden most of all ---------- */
// [across, down] on the drawn sheet, radius as a share of height
const R4_EYES = {
  46: [[0.56, 0.12, .1], [0.54, 0.34, .14], [0.92, 0.1, .13]], 47: [[0.62, 0.3, .14], [0.48, 0.55, .2]], 48: [[0.45, 0.07, .2], [0.7, 0.55, .12]],
  49: [[0.72, 0.36, .18]], 50: [[0.72, 0.52, .14], [0.4, 0.45, .14]], 51: [[0.66, 0.17, .13], [0.66, 0.45, .13], [0.66, 0.72, .13]],
  52: [[0.5, 0.3, .22], [0.82, 0.34, .14]], 53: [[0.66, 0.34, .1], [0.5, 0.5, .16]], 54: [[0.66, 0.32, .16], [0.55, 0.68, .24]],
  55: [[0.82, 0.62, .14], [0.4, 0.5, .2]], 56: [[0.62, 0.2, .14], [0.86, 0.2, .14]], 57: [[0.66, 0.6, .24]], 58: [[0.52, 0.55, .4]], 59: [[0.7, 0.6, .24]]
};
function r4NightGlow(t) {
  if (!B || B.biomeIdx !== 3 || B.ultShow || B.ultIntro || B.state === 'cinema') return;
  const night = B.isNight;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const u of alive()) {
    if (!isB4(u)) continue;
    const box = enemy3StateDrawBox(u), col = ENEMY_3STATE[u.type].glowCol || '#74f4ff', beat = 0.82 + 0.18 * Math.sin(t * 2.4 + u.i * 1.7);
    const at = (pu, pv) => [u.x + u.dir * (pu - 0.5) * box.w, u.y - box.hoverY - (u._jumpY || 0) - box.h * (box.footY - pv)];
    if (night && !u._sink) for (const [pu, pv, r] of R4_EYES[u.type] || []) { const [x, y] = at(pu, pv); r4Glow(x, y, box.h * r * beat * 0.8, col + '77', u.type === 46 ? 0.35 : 0.6); r4Glow(x, y, box.h * r * 0.24, '#eaffffcc', (u.type === 46 ? 0.3 : 0.5) * beat); }
    if (u.type === 46) {
      const p2 = u.hp <= u.max * 0.55, main = p2 ? '#d89cff' : '#7ff4ff', a = night ? 1 : 0.55;
      r4Circle(u.x, u.y - 2, box.w * 0.46, box.w * 0.11, main, t * 0.5, a * 0.75);
      r4Glow(u.x, u.y - box.h * 0.45, box.h * 0.62 * beat, main + '22', a * 0.7);
      for (let k = 0; k < (p2 ? 7 : 5); k++) {
        const q = t * 0.8 + k * Math.PI * 2 / (p2 ? 7 : 5), x = u.x + Math.cos(q) * box.w * 0.36, y = u.y - box.h * 0.4 + Math.sin(q) * box.h * 0.1 + Math.sin(t * 2 + k) * 8;
        ctx.globalAlpha = a * 0.55; fxDot(x, y, 7, 7, main); r4Shard(x, y + 14, 30, Math.sin(t + k) * 0.4, a * (Math.sin(q) > -0.3 ? 1 : 0.4));
      }
    }
  }
  ctx.globalAlpha = 1;
  if (night) for (const o of B.propLayout || []) {
    if (o.uprooted || o.fall) continue;
    const beat = 0.85 + 0.15 * Math.sin(t * 2 + o.x);
    const [k, col, r] = { 0: [0.5, '#9fd8ff', .34], 1: [0.5, '#7cf0ff', .55], 2: [0.56, '#68f0e0', .5], 3: [0.45, '#b49cff', .36], 4: [0.45, '#7cf0c8', .34], 5: [0.34, '#8dffb0', .34], 6: [0.4, '#7ff4ff', .34], 7: [0.8, '#c8e8ff', .46] }[o.slot] || [0.4, '#9fd8ff', .3];
    const y = r4PropY(o, k);
    r4Glow(o.x, y, o.w * r * beat, col + '77', 0.85);
    for (let i = 0; i < 3; i++) { const q = (t * 0.25 + i / 3 + o.x * 0.01) % 1; ctx.globalAlpha = Math.sin(q * Math.PI) * 0.9; fxDot(o.x + Math.sin(i * 4 + t) * o.w * 0.24, y + 20 - q * 80, 2.6, 2.6, col); }
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

/* ---------- Art ready before it is needed ---------- */
// a big sheet takes a moment to unpack the first time it is drawn, which froze the first cast of a fight
function r4Warm() {
  if (!B) return;
  const want = new Set(B.units.filter(u => u.npc).map(u => u.type));
  for (const [boss, extra] of [[46, [58, 57]], [34, [45, 37]], [55, [58, 59]], [56, [57]], [58, [59]]]) if (want.has(boss)) extra.forEach(k => want.add(k));
  for (const k of want) {
    const e = ENEMY_3STATE[k];
    if (e) for (const f of ['idle', 'attack', 'attack2', 'hit']) if (e[f] && e[f].decode) e[f].decode().catch(() => {});
  }
}

/* ---------- Hooks into the shared battle loop ---------- */
{
  const plan = planBiome1Intent, exec = executeBiome1Skill, stepAct = stepBiome1Act, stepAll = step, cam = b3Camera, glow = drawBiome3Glow;
  const begin = start;
  start = function (...args) { const out = begin.apply(this, args); r4Warm(); return out; };
  planBiome1Intent = function (u) { plan(u); if (isB4(u)) r4Plan(u); };
  executeBiome1Skill = function (u, intent) { return intent && String(intent.b1Skill).startsWith('r4_') ? r4Exec(u, intent) : exec(u, intent); };
  stepBiome1Act = function (dt) {
    const act = B.b1Act;
    if (act && act.kind.startsWith('r4_')) { act.t += dt; return r4Step(act, dt); }
    return stepAct(dt);
  };
  step = function (dt) {
    stepAll(dt);
    if (!B || B.biomeIdx !== 3) return;
    r4StepDebris(dt);
    r4Solid();
    // a kindled brazier burns for three of the hero's turns
    if (B.r4Flames && B._r4Turn !== B.turn) { B._r4Turn = B.turn; if (actor() && !actor().npc) B.r4Flames = B.r4Flames.filter(f => --f.turns > 0); }
  };
  b3Camera = function () {
    const a = B && B.state === 'b1act' && B.b1Act;
    if (a && a.kind.startsWith('r4_') && a.target) {
      // a travelling shockwave is followed down the field
      if (a.wave && a.wave.t > 0.2) return { x: a.wave.x + Math.sign(a.target.x - a.wave.x) * Math.min(a.wave.t * a.wave.speed, Math.abs(a.target.x - a.wave.x)), zoom: 0.7, fast: true };
      const gap = Math.abs(a.target.x - a.u.x);
      return { x: (a.u.x + a.target.x) / 2, zoom: clamp(1280 / (gap + 660), 0.62, a.u.type === 53 ? 0.74 : 0.92) };
    }
    return cam();
  };
  drawBiome3Glow = function (t) { glow(t); r4Field(t); r4NightGlow(t); };
}
