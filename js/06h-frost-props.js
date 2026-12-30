/* Bramblebound 0.9 - Biome 5, second part: the cold, lanterns that go out, what each frost creature does with the scenery,
   the snowman that comes closer, and foes that fade into the blizzard. Builds on 06g-biome5.js. */

Object.assign(B2_SFX, {
  lamp_out: [['n', 'bandpass', 900, 200, .34, .26], ['t', 'sine', 330, 110, .3, .1]],
  lamp_lit: [['n', 'lowpass', 400, 2400, .4, .16], ['t', 'sine', 392, 587, .3, .1], ['t', 'sine', 784, 880, .4, .05, .1]],
  freeze: [['t', 'triangle', 1900, 3200, .24, .12], ['t', 'triangle', 2500, 4100, .26, .1, .08], ['n', 'highpass', 3000, 8000, .4, .16], ['t', 'sine', 160, 60, .4, .2]],
  thud: [['t', 'sine', 58, 34, .3, .42], ['t', 'sine', 52, 30, .34, .36, .26]],
  pine_shake: [['n', 'bandpass', 1900, 700, .34, .24], ['t', 'triangle', 180, 90, .16, .22], ['n', 'highpass', 4200, 2200, .4, .12, .1]],
  geyser: [['n', 'lowpass', 300, 3200, .7, .34], ['n', 'highpass', 2400, 6000, 1.1, .18, .3], ['t', 'sine', 70, 150, .6, .24]],
  beam5: [['t', 'sine', 988, 1480, .7, .07], ['t', 'sine', 1480, 1975, .7, .05, .05], ['t', 'triangle', 494, 740, .7, .06], ['n', 'highpass', 5200, 8600, .7, .08]]
});
const R5_ICONS = ['find_65', 'find_68']; // the pictures of Cold and Frozen on the name plate
const R5_CONE = B5_ART.cone = imageOf('images/projectiles/b5-cone.webp?v=atlas194');

/* ---------- Scenery: what stands where ---------- */
const r5Here = () => !!B && B.biomeIdx === 4 && !!B.propLayout;
const r5Scale = slot => BIOME_PROP_FX[4][slot]?.sc || 1;
const r5PropY = (o, k) => floorAt(o.x) - o.w * r5Scale(o.slot) * k; // 0 its foot, 1 the top of its cell
const r5Near = (u, slot, reach, ok) => r5Props(slot).filter(o => Math.abs(o.x - u.x) < reach && (!ok || ok(o))).sort((a, b) => Math.abs(a.x - u.x) - Math.abs(b.x - u.x))[0] || null;
const r5Between = (u, hero) => r5Near(u, R5_SLOT.snowman, 1e4, o => (o.x - u.x) * (o.x - hero.x) < 0 && Math.abs(o.x - hero.x) > 150);
// every creature finds what it works with within reach, the hero finds a lantern
function r5PlaceProps(layout) {
  if (!B || B.biomeIdx !== 4) return;
  for (const o of layout) o.r5 = false;
  const hero = B.units.find(u => !u.npc) || B.units[0], W = worldW(), mid = W / 2;
  const ensure = (u, slot, near, far, count = 1) => {
    const d = v => Math.abs(v.x - u.x), have = layout.filter(o => o.slot === slot && !o.uprooted && d(o) >= near && d(o) < far).slice(0, count);
    have.forEach(o => o.r5 = true);
    for (let n = have.length; n < count; n++) {
      const spot = layout.filter(o => !o.r5 && !o.uprooted && d(o) >= near && d(o) < far).sort((a, b) => d(a) - d(b))[0];
      if (spot) { spot.slot = slot; spot.w = Math.max(spot.w, 150); spot.r5 = true; delete spot.b; continue; }
      // no prop to swap: a free place, looking from the creature towards the middle of the field first
      let x = null; const s = u.x > mid ? -1 : 1;
      for (let r = near + 20; r < far && x === null; r += 40) for (const k of [s, -s]) { const c = u.x + k * r; if (c > 80 && c < W - 80 && !isLavaAt(c) && layout.every(o => o.uprooted || Math.abs(o.x - c) > 135)) { x = c; break; } }
      if (x !== null) layout.push({ x: Math.round(x), w: 150, slot, j: layout.length, uprooted: false, r5: true });
    }
  };
  const has = t => B.units.some(u => u.type === t && u.hp > 0);
  for (const u of B.units) {
    if (u.hp <= 0) continue;
    if (u.type === 61) ensure(u, R5_SLOT.pine, 90, 620);
    if (u.type === 62 || u.type === 68) ensure(u, R5_SLOT.stump, 80, 620);
    if (u.type === 64) ensure(u, R5_SLOT.snowman, 120, 640);
    if (u.type === 65) ensure(u, R5_SLOT.crystal, 80, 760, 2);
    if (u.type === 66 || u.type === 71) ensure(u, R5_SLOT.boulder, 90, 640, u.type === 71 ? 2 : 1);
    if (u.type === 67) ensure(u, R5_SLOT.bells, 90, 900, 2);
    if (u.type === 69) ensure(u, R5_SLOT.crystal, 160, 900);
    if (u.type === 70) ensure(u, R5_SLOT.cairn, 120, 900);
    if (u.type === 60) { ensure(u, R5_SLOT.boulder, 260, 1100); ensure(u, R5_SLOT.cairn, 260, 1100); }
  }
  // warmth is a walk away: no lantern right where the hero starts
  if (B.turn <= 1) for (const o of layout) if (o.slot === R5_SLOT.lantern && Math.abs(o.x - hero.x) < R5_HEAT + 70) o.slot = R5_SLOT.pine;
  ensure(hero, R5_SLOT.lantern, R5_HEAT + 80, 820);
  if (has(63) || has(60)) ensure(hero, R5_SLOT.lantern, 640, 1500);
  if (has(60)) ensure(hero, R5_SLOT.boulder, 200, 640); // rock to run to
  if (r5Haunted()) ensure(hero, R5_SLOT.snowman, 480, 1300);
}

/* ---------- Cold ---------- */
// It builds up in the snow and with every icy hit. At 5 the hero freezes for one turn. A lit lantern warms.
const R5_FREEZE = 5, R5_HEAT = 250;
const r5Fair = () => r5Here() && !duelOn() && mode !== 4 && !B.training; // not between two players
const r5Lit = x => r5Props(R5_SLOT.lantern).some(o => !o.out && Math.abs(o.x - x) < R5_HEAT);
function r5Cold(v, n) {
  if (!r5Fair() || v.npc || v.hp <= 0 || v.immune > 0 || v.frozen > 0) return;
  const was = v.cold || 0; v.cold = clamp(was + n, 0, R5_FREEZE);
  if (!B.r5Told && n > 0) { B.r5Told = true; toast('The cold creeps in. At 5 you freeze: warm up beside a lit lantern.'); }
  if (n > 0 && v.cold === R5_FREEZE && was < R5_FREEZE) label(v, 'Freezing!', '#a8e8ff', true);
}
function r5HeroTurn(u) {
  if (!r5Here()) return;
  fogClear(u); u._fogSaid = false; // steam that still hangs over the field: see fogAim in 06k
  r5CreepTurn(u);
  if (!r5Fair()) return;
  const dark = r5Props(R5_SLOT.lantern).find(o => o.out && Math.abs(o.x - u.x) < 120);
  if (dark) { dark.out = false; b2Sfx('lamp_lit'); label(u, 'Lantern lit again', '#ffd47a'); burst(dark.x, r5PropY(dark, .55), '#ffc65a', 22); }
  else if (r5Lit(u.x)) { if (u.cold > 0) { r5Cold(u, -2); label(u, 'Warmed up', '#ffd47a'); burst(u.x, u.y - 50, '#ffc65a', 12); } }
  else if ((B.weather || 0) >= 2 || u._b1Turns % 2 === 0) r5Cold(u, 1);
  // while the ground is about to open the hero always keeps the legs to run
  if ((u.cold || 0) >= R5_FREEZE && !B.big) {
    u.cold = 0; u.frozen = 1; u.sp = Math.round((u.sp || 0) * .5); u._iceT = time; b2Sfx('freeze'); label(u, 'Frozen stiff!', '#a8e8ff', true);
    burst(u.x, u.y - 50, '#c8f2ff', 30); B.shake = S.fx ? Math.max(B.shake, 8) : 0;
  }
}

/* ---------- Things in the air: cones, rubble, a boulder ---------- */
// at: where it comes down. hit: share of the attack if the hero is there
function r5Throw(o) {
  const T = o.T || .8, g = 900, ty = floorAt(clamp(o.at, 10, worldW() - 10)) - (o.hit ? 34 : 6);
  (B.r5Bits ??= []).push({ size: 44, t: -(o.wait || 0), spin: (rand() - .5) * 12, ang: rand() * 6, ...o, T, g, vx: (o.at - o.x) / T, vy: (ty - o.y - .5 * g * T * T) / T });
}
function r5StepBits(dt) {
  if (!B.r5Bits?.length) return;
  for (const d of B.r5Bits) {
    d.t += dt; if (d.t < 0) continue;
    const h = Math.min(dt, d.t); d.vy += d.g * h; d.x += d.vx * h; d.y += d.vy * h;
    if (d.t < d.T) continue;
    d.dead = true; b2Sfx(d.sfx || 'pine_hit'); burst(d.x, d.y, d.col || '#cfe8f4', d.big ? 26 : 8); b5Snow(d.x, d.big ? 10 : 2, d.big ? 1.8 : 1);
    const v = d.target;
    if (d.hit && v?.hp > 0 && Math.abs(v.x - d.x) < (d.reach || 62)) {
      damage(v, Math.max(5, Math.round(mitigateDef(d.by.atk * d.hit, v.def))), d.by); if (d.eff) b5Effect(v, d.eff, d.by);
      if (d.big) { B.shake = S.fx ? 16 : 0; r4Knock(v, Math.sign(d.vx) || 1, 90); label(v, d.big, d.col, true); }
    }
  }
  B.r5Bits = B.r5Bits.filter(d => !d.dead);
}
// a prop bursts into pieces of its own painting; some of them reach the hero
function r5Shatter(o, by, hero, hits, mul, sfx) {
  const W = o.w * r5Scale(o.slot), top = floorAt(o.x) - W * .82; o.uprooted = true;
  for (let k = 0; k < 9; k++) {
    const cx = k % 3, cy = k / 3 | 0, aimed = k < hits, x = o.x + (cx - 1) * W * .16;
    r5Throw({ x, y: top + (cy + .5) * W * .26, at: aimed ? hero.x + (rand() - .5) * 70 : o.x + (rand() - .5) * 420, T: aimed ? .7 + k * .09 : .5 + rand() * .3, slot: o.slot, sx: .28 + cx * .15, sy: .2 + cy * .24, size: W * .24, hit: aimed ? mul : 0, target: hero, by, sfx, col: '#cfe0ec' });
  }
  b2Sfx('ice_crash'); b5Snow(o.x, 12, 2); B.shake = S.fx ? 12 : 0;
}

/* ---------- Two that hunt together ---------- */
// what one of them does calls the other one to act at once
function r5Together(u, type, msg) {
  const v = alive().find(a => a.type === type && a.team === u.team && a !== u), first = alive().filter(a => a !== u).reduce((m, a) => Math.min(m, a.at), 1e9);
  if (v && v.at > first) { v.at = first - 1; B.orderCache = null; label(v, msg, '#ffd47a', true); }
}

/* ---------- Planning ---------- */
function r5Plan(u) {
  const it = B.aiIntent, hero = closest(u); if (!it || !hero || !r5Here()) return;
  const cd = u._b1Cd, free = !(u.snared > 0), hp = u.hp / Math.max(1, u.max);
  const set = (s, txt, col, kind = 'ult') => Object.assign(it, { b1Skill: 'r5_' + s, txt, col, kind });
  if (u._ice) return set('ambush', '⚔ OUT OF THE ICE', '#8fe9ff');
  if ((cd.prop || 0) > 0 || (u._b1Turns || 0) < 2) return;
  switch (u.type) {
    case 61: if (free && r5Near(u, R5_SLOT.pine, 760)) set('cones', '🌲 CONE RAIN', '#c9e8b4'); break;
    case 62: if (free && r5Near(u, R5_SLOT.stump, 760)) set('stock', '🛢 HOT BARRELS', '#ffc98a'); break;
    case 63: if (r5Props(R5_SLOT.lantern).some(o => !o.out)) set('snuff', '🦉 LIGHTS OUT', '#9fb8ff'); break;
    case 64: if (free && r5Between(u, hero)) set('roll', '⛄ SNOWMAN ROLL', '#dff4ff'); break;
    case 65: if (free && r5Near(u, R5_SLOT.crystal, 900, o => Math.abs(o.x - hero.x) > 170)) set('hide', '🧊 INTO THE ICE', '#8fe9ff'); break;
    case 66: if (free && hp < .72 && r5Near(u, R5_SLOT.boulder, 760)) set('den', '🧊 BOULDER DEN', '#bff2ff', 'buff'); break;
    case 67: if (r5Props(R5_SLOT.bells).length) set('choir', '🔔 FROSTBELL CHOIR', '#b8f6ea'); break;
    case 68: if (free && r5Near(u, R5_SLOT.stump, 760)) set('geyser', '♨ GEYSER', '#d8fbf6'); break;
    case 69: if (r5Fan(u, hero)) set('fan', '✦ CRYSTAL FAN', '#9df5d8'); break;
    case 70: if (free && r5Near(u, R5_SLOT.cairn, 1e4)) set('undermine', '🕳 UNDERMINE', '#ffcf7a'); break;
    case 71: if (free && r5Near(u, R5_SLOT.boulder, 760)) set('toss', '🦌 BOULDER TOSS', '#7fe6f2'); break;
  }
}
const r5Fan = (u, hero) => r5Near(hero, R5_SLOT.crystal, 1e4, o => Math.abs(o.x - hero.x) > 140 && Math.abs(o.x - u.x) > 110);

/* ---------- Starting a skill ---------- */
function r5Exec(u, intent) {
  const hero = closest(u), sk = intent.b1Skill.slice(3), cd = (u._b1Cd ??= {});
  if (!hero) return false;
  u.dir = hero.x >= u.x ? 1 : -1;
  const side = u.x >= hero.x ? 1 : -1, say = (m, c) => label(u, m, c, true);
  const start = a => { cd.prop = 3; B.b1Act = { kind: 'r5_' + sk, u, target: hero, t: 0, phase: 'ready', startX: u.x, side, ...a }; B.state = 'b1act'; B.elapsed = 0; return true; };
  // beside the prop, on the side away from the hero
  const beside = (o, gap) => clamp(o.x + (o.x >= hero.x ? 1 : -1) * gap, 60, worldW() - 60);
  const plain = () => { b5Plan(u); return b5Exec(u, B.aiIntent); }; // the prop is gone since it was planned
  let o;
  switch (sk) {
    case 'cones': if (!(o = r5Near(u, R5_SLOT.pine, 800))) return plain(); say('🌲 Cone Rain!', '#c9e8b4'); return start({ o, toX: beside(o, 78) });
    case 'stock': if (!(o = r5Near(u, R5_SLOT.stump, 800))) return plain(); say('🛢 Hot Barrels!', '#ffc98a'); b2Sfx('sled'); return start({ o, toX: beside(o, 96) });
    case 'snuff': {
      o = r5Props(R5_SLOT.lantern).filter(l => !l.out).sort((a, b) => Math.abs(a.x - hero.x) - Math.abs(b.x - hero.x))[0]; if (!o) return plain();
      say('🦉 Lights Out!', '#9fb8ff'); b2Sfx('owl'); u._flyGlide = 0; return start({ o, alt0: u.flyAlt || 0, toX: clamp(o.x + side * 60, 70, worldW() - 70) });
    }
    case 'roll': if (!(o = r5Between(u, hero))) return plain(); say('⛄ Snowman Roll!', '#dff4ff'); b2Sfx('snow_crash'); return start({ o, r: 46, stopX: b5X(hero.x + side * 120), backX: safeSpawnX(b5X(u.x + side * 40), 90, worldW() - 90) });
    case 'hide': if (!(o = r5Near(u, R5_SLOT.crystal, 950, l => Math.abs(l.x - hero.x) > 170))) return plain(); say('🧊 Into the Ice!', '#8fe9ff'); return start({ o, hop: clamp(Math.abs(o.x - u.x) / 1500, .3, .6) });
    case 'ambush': r5Unhide(u); cd.prop = 3; say('⚔ Out of the Ice!', '#8fe9ff'); u._dig = 0; B.b1Act = { kind: 'b5_leap', u, target: hero, t: 0, phase: 'ready', startX: u.x, side, mul: 1.75, stopX: b5X(hero.x + side * 84) }; B.state = 'b1act'; B.elapsed = 0; return true;
    case 'den': if (!(o = r5Near(u, R5_SLOT.boulder, 800))) return plain(); say('🧊 Boulder Den!', '#bff2ff'); b2Sfx('ice_crash'); return start({ o, toX: beside(o, 92) });
    case 'choir': if (!r5Props(R5_SLOT.bells).length) return plain(); say('🔔 Frostbell Choir!', '#b8f6ea'); b2Sfx('toll'); return start({ waves: r5Props(R5_SLOT.bells).slice(0, 3).map((l, i) => ({ o: l, x: l.x, dir: hero.x >= l.x ? 1 : -1, t: -.75 - i * .4 })) });
    case 'geyser': if (!(o = r5Near(u, R5_SLOT.stump, 800))) return plain(); say('♨ Geyser!', '#d8fbf6'); return start({ o, toX: beside(o, 74) });
    case 'fan': if (!(o = r5Fan(u, hero))) return plain(); say('✦ Crystal Fan!', '#9df5d8'); u.dir = o.x >= u.x ? 1 : -1; b2Sfx('shards'); return start({ o });
    case 'undermine': if (!(o = r5Near(u, R5_SLOT.cairn, 1e4))) return plain(); say('🕳 Undermine!', '#ffcf7a'); b2Sfx('dig'); return start({ o, toX: o.x });
    case 'toss': if (!(o = r5Near(u, R5_SLOT.boulder, 800))) return plain(); say('🦌 Boulder Toss!', '#7fe6f2'); return start({ o, toX: beside(o, 84) });
  }
  return false;
}

/* ---------- Playing a skill ---------- */
function r5Step(act, dt) {
  const u = act.u, hero = act.target && act.target.hp > 0 ? act.target : closest(u), o = act.o;
  const end = (hold = .5, keep) => { Object.assign(u, { _jumpY: 0, _walking: false, _curlSpin: 0, _flyRot: null }); if (!keep) { u._dig = 0; u._curled = false; } B.b1Act = null; B.state = 'wait'; B.elapsed = 0; B.waitHold = hold; if (hero) u.dir = hero.x >= u.x ? 1 : -1; };
  if (!hero || u.hp <= 0) return end(.2);
  const next = p => { act.phase = p; act.t = 0; }, place = x => { u.x = clamp(x, 40, worldW() - 40); u.y = floorAt(u.x); u._seenX = u.x; }, face = x => u.dir = x >= u.x ? 1 : -1;
  const walk = (toX, speed) => {
    const d = toX - u.x; if (Math.abs(d) < 6 || act.t > 2.6) { u._walking = false; return true; }
    u.dir = d >= 0 ? 1 : -1; place(u.x + Math.sign(d) * Math.min(Math.abs(d), speed * dt)); u._walking = true; u.moving = 1; if (rand() < dt * 14) b5Snow(u.x, 1); return false;
  };
  const shake = (l, f) => { const ph = B.propPhys?.['4_' + l.slot + '_' + Math.round(l.x)]; if (ph) ph.vang += f; };
  const volley = (kind, cfg, angles, opts) => { B.b1Act = null; u._walking = false; u.dir = hero.x >= u.x ? 1 : -1; b5Fire(u, hero, kind, cfg, angles, opts); };
  B.watch = (B.watch ?? u.x) + (u.x - (B.watch ?? u.x)) * Math.min(1, dt * 6);

  switch (act.kind) {
    case 'r5_cones':
      if (act.phase === 'ready') { if (walk(act.toX, 420)) { face(o.x); act.x0 = u.x; next('ram'); act.n = 0; } return; }
      if (act.phase === 'ram') { // three knocks against the trunk
        const q = act.t / .3, k = Math.floor(q); place(act.x0 + u.dir * 26 * Math.sin(Math.min(1, q - k) * Math.PI)); u.kick = Math.max(u.kick, .5);
        if (k >= act.n + 1 || q - k > .5 && act.n === k) { act.n++; b2Sfx('pine_shake'); shake(o, u.dir * 3.4); b5Snow(o.x, 4, 1.4); }
        if (q >= 3) { place(act.x0); next('fall'); const top = r5PropY(o, .62); for (let i = 0; i < 8; i++) r5Throw({ x: o.x + (rand() - .5) * o.w * .7, y: top + (rand() - .5) * o.w * .4, at: hero.x + (i < 5 ? (rand() - .5) * 110 : (i % 2 ? 1 : -1) * (110 + rand() * 90)), T: .95 + rand() * .15, wait: i * .1, im: R5_CONE, size: 42, hit: .3, target: hero, by: u, sfx: 'pine_hit', col: '#d8b48a' }); }
        return;
      }
      act.look = hero.x; if (act.t > 2) end(); return;

    case 'r5_stock':
      if (act.phase === 'ready') { if (walk(act.toX, 560)) { face(o.x); next('fill'); b2Sfx('steam_fire'); } return; }
      if (rand() < dt * 30 && S.fx) spawnSmoke(o.x + (rand() - .5) * 50, r5PropY(o, .5), (rand() - .5) * 30, -70, 15, 'rgba(214,244,240,.5)', .7, 1.9);
      if (act.t > .85) volley('barrel', { count: 2, delay: .34, spread: .05, b1Scale: 46, dmgMul: .82, rad: 96, b5Effect: 'scald', tails: ['#ffc98a'] }, [46, 54, 38, 60]);
      return;

    case 'r5_snuff': {
      if (act.phase === 'ready') {
        const T = clamp(Math.abs(act.toX - act.startX) / 900, .45, 1), p = clamp(act.t / T, 0, 1), s = p * p * (3 - 2 * p);
        u.dir = act.toX >= act.startX ? 1 : -1; place(act.startX + (act.toX - act.startX) * s); u.flyAlt = act.alt0 * (1 - s) + Math.sin(p * Math.PI) * 60;
        if (p >= 1) { u.flyAlt = 0; face(o.x); next('blow'); }
        return;
      }
      u.kick = Math.max(u.kick, .6);
      if (!act.done && act.t > .3) {
        act.done = true; o.out = true; b2Sfx('lamp_out'); B.r5Dark = time; b5Snow(o.x, 6, 1.4); if (S.fx) for (let k = 0; k < 4; k++) spawnSmoke(o.x, r5PropY(o, .55), (rand() - .5) * 20, -40 - k * 14, 10 + k * 3, 'rgba(70,74,92,.6)', .9, 1.8);
        r5Together(u, 67, 'The bell answers!');
      }
      if (act.t > .95) { B.b1Act = null; b5Exec(u, { b1Skill: 'b5_swoop' }); }
      return;
    }

    case 'r5_roll': { // the ball runs in front of it and swallows the snowman
      const dir = -act.side; act.ball = u.x + dir * (58 + act.r);
      if (act.phase === 'ready') { place(act.startX + act.side * 26 * Math.min(1, act.t / .4)); act.spin = (act.spin || 0) - dt * 3 * dir; if (act.t > .5) next('go'); return; }
      if (act.phase === 'go') {
        const goal = act.stopX + act.side * act.r, d = goal - u.x; place(u.x + Math.sign(d) * Math.min(Math.abs(d), (act.fed ? 1150 : 820) * dt)); u._walking = true; u.moving = 1; act.spin += dt * 13 * dir; act.r = Math.min(act.fed ? 96 : 62, act.r + dt * (act.fed ? 130 : 22));
        if (rand() < dt * 40) b5Snow(act.ball, 1, 1.3);
        if (!act.fed && !o.uprooted && (act.ball - o.x) * dir > -20) { act.fed = true; o.uprooted = true; b2Sfx('snow_crash'); b5Snow(o.x, 12, 1.8); burst(o.x, r5PropY(o, .4), '#ffffff', 24); label(u, 'It grows!', '#dff4ff'); B.shake = S.fx ? 8 : 0; }
        if (Math.abs(goal - u.x) < 8 || act.t > 2.4) {
          if (Math.abs(hero.x - act.ball) < 190) { r4Hit(u, hero, act.fed ? 1.62 : 1.2, '⛄ Snowman Roll!', '#dff4ff'); r4Knock(hero, dir, 150); b5Effect(hero, 'chill', u); }
          b2Sfx('snow_crash'); b5Snow(act.ball, 18, 2.4); B.shake = S.fx ? 18 : 0; act.ball = null; act.gone = true; next('rest');
        } else return;
      }
      act.ball = null;
      if (act.phase === 'rest') { u._walking = false; if (act.t > .4) next('back'); return; }
      if (walk(act.backX, 760)) end(); return;
    }

    case 'r5_hide':
      if (act.phase === 'ready') { u._crouch = Math.min(1, act.t / .2); if (act.t > .25) { u._crouch = 0; b2Sfx('leap'); next('hop'); } return; }
      if (act.phase === 'hop') { u.dir = o.x >= act.startX ? 1 : -1; if (b2Hop(u, act.startX, o.x, act.t, act.hop, 130)) { u._seenX = u.x; b2Sfx('shards'); shake(o, 2); next('in'); } return; }
      u._dig = Math.min(1, act.t / .3); if (rand() < dt * 40) burst(o.x + (rand() - .5) * 60, r5PropY(o, .4), '#bff2ff', 3);
      if (act.t > .75) { u._dig = 1; u._ice = o; label(u, 'Where did it go?', '#8fe9ff'); end(.5, true); }
      return;

    case 'r5_den':
      if (act.phase === 'ready') { u._curled = true; u._curlSpin = (u._curlSpin || 0) + dt * 13 * (act.toX > u.x ? 1 : -1); if (walk(act.toX, 620)) { u._curled = true; u._curlSpin = 0; next('rest'); b2Sfx('frost_ward'); } return; }
      u._curled = true;
      if (!act.done && act.t > .45) { act.done = true; u.ironCurl = 2; heal(u, Math.round(u.max * .17)); u.shield = Math.max(u.shield || 0, Math.round(u.max * .1)); burst(u.x, u.y - 60, '#bff2ff', 30); B.fx.push({ ring: 110, life: .5, max: .5, x: u.x, y: u.y - 60, col: '#bff2ff', vx: 0, vy: 0 }); }
      if (act.t > 1.2) end(.5, true); return;

    case 'r5_choir': {
      u.kick = Math.max(u.kick, .7); let busy = false;
      for (const w of act.waves) {
        const was = w.t; w.t += dt; if (w.done) continue; busy = true; if (w.t < 0) continue;
        if (was < 0) { b2Sfx('toll'); shake(w.o, 3 * w.dir); }
        w.x += w.dir * 900 * dt; if (rand() < dt * 30) b5Snow(w.x, 1);
        if ((w.x - hero.x) * w.dir >= 0 || w.t > 2.4) {
          w.done = true;
          if (Math.abs(w.x - hero.x) < 90) { r4Hit(u, hero, act.hits ? .42 : .72, '🔔 Shock Wave!', '#b8f6ea'); if (!act.hits) b5Effect(hero, 'toll', u); act.hits = 1; b2Sfx('toll_hit'); }
        }
      }
      { // the camera travels with the wave that is next to arrive, and closes in as it nears you
        const lead = act.waves.filter(w => !w.done && w.t >= 0).sort((a, b) => Math.abs(a.x - hero.x) - Math.abs(b.x - hero.x))[0], wait = act.waves.find(w => !w.done);
        if (act.lead?.done) act.lead = null; act.lead ??= lead; const l = act.lead, gap = l ? Math.abs(l.x - hero.x) : 0;
        act.look = l ? l.x + l.dir * Math.min(150, gap) : wait && !act.hits ? wait.x : hero.x; act.lookZoom = l ? clamp(1280 / (gap * .4 + 960), .84, 1.05) : .9;
      }
      if (!busy && (act.rest = (act.rest || 0) + dt) > .5) end(.4); return;
    }

    case 'r5_geyser':
      if (act.phase === 'ready') { if (walk(act.toX, 330)) { face(o.x); next('plug'); b2Sfx('dig'); } return; }
      if (act.phase === 'plug') { u.kick = Math.max(u.kick, .5); shake(o, (rand() - .5) * 40 * dt); B.shake = S.fx ? Math.max(B.shake, act.t * 7) : 0; if (act.t > .8) { next('blow'); b2Sfx('geyser'); B.shake = S.fx ? 14 : 0; burst(o.x, r5PropY(o, .5), '#ffffff', 26); } return; }
      act.jet = act.t; act.look = hero.x;
      if (!act.done && act.t > .9) { act.done = true; fogAdd(hero.x, 210, 2); b2Sfx('steam_hit'); r4Hit(u, hero, .85, '♨ Geyser!', '#d8fbf6'); b5Effect(hero, 'scald', u); }
      if (act.t > 1.6) end(); return;

    case 'r5_fan':
      u.kick = Math.max(u.kick, .7);
      if (act.phase === 'ready') { if (act.t > .4) { next('beam'); b2Sfx('beam5'); } return; }
      act.beam = act.t; if (rand() < dt * 30) burst(o.x, r5PropY(o, .5), '#ffffff', 2);
      if (act.t > .5) act.look = hero.x;
      if (!act.done && act.t > .62) { act.done = true; b2Sfx('ice_hit'); r4Hit(u, hero, 1.28, '✦ Crystal Fan!', '#9df5d8'); b5Effect(hero, 'dazzle', u); }
      if (act.t > 1.25) end(); return;

    case 'r5_undermine':
      if (act.phase === 'ready') { u._dig = b5Sink(act.t / .5); if (rand() < dt * 14) b5Snow(u.x, 1, 1.1); wakeAdd(u.x + (rand() - .5) * 110, rand() < .5 ? -1 : 1, .55); if (act.t > .55) { act.ridge = u.x; next('under'); b2Sfx('tunnel'); } return; }
      if (act.phase === 'under') { if (b5Tunnel(act, dt, 1400)) { act.ridge = null; place(act.toX); next('shake'); b2Sfx('dig'); } return; }
      if (act.phase === 'shake') { shake(o, (rand() - .5) * 90 * dt); B.shake = S.fx ? Math.max(B.shake, 5) : 0; if (act.t > .55) { r5Shatter(o, u, hero, 5, .3, 'ice_crash'); b2Sfx('erupt'); next('up'); } return; }
      u._dig = Math.max(0, 1 - act.t / .2); u.kick = Math.max(u.kick, .5); act.look = hero.x;
      if (!act.done) { act.done = true; r5Together(u, 65, 'Now!'); }
      if (act.t > 1.6) end(); return;

    case 'r5_toss': {
      if (act.phase === 'ready') { if (walk(act.toX, 520)) { face(o.x); next('dig'); b2Sfx('dig'); } return; }
      const W = o.w * r5Scale(o.slot), up = u.size * 420;
      if (act.phase === 'dig') { u._crouch = Math.min(1, act.t / .3); shake(o, (rand() - .5) * 90 * dt); if (rand() < dt * 30) b5Snow(o.x, 1, 1.4); if (act.t > .6) { u._crouch = 0; o.uprooted = true; act.from = [o.x, floorAt(o.x) - W * .4]; act.held = act.from; b2Sfx('ice_crash'); b5Snow(o.x, 12, 1.8); B.shake = S.fx ? 10 : 0; next('lift'); } return; }
      if (act.phase === 'lift') { u.dir = hero.x >= u.x ? 1 : -1; const p = clamp(act.t / .45, 0, 1), s = p * p * (3 - 2 * p), tx = u.x + u.dir * 62, ty = u.y - up; act.held = [act.from[0] + (tx - act.from[0]) * s, act.from[1] + (ty - act.from[1]) * s]; act.W = W * (1 - .25 * s); if (act.t > .8) { u.kick = 1; r5Throw({ x: act.held[0], y: act.held[1], at: hero.x, T: .95, slot: o.slot, whole: true, size: W * .75, spin: 5 * u.dir, hit: 1.5, target: hero, by: u, reach: 120, eff: 'chill', big: '🦌 Boulder Toss!', sfx: 'ice_crash', col: '#7fe6f2' }); act.held = null; b2Sfx('snow_fire'); next('fly'); } return; }
      act.look = hero.x; if (act.t > 1.5) end(); return;
    }
  }
  end(.2);
}
// out of the crystals, by its own will or because somebody struck them
function r5Unhide(u) { const o = u._ice; if (!o) return; u._ice = null; u._dig = 0; b2Sfx('ice_crash'); burst(u.x, u.y - 60, '#bff2ff', 34); if (S.fx) spawnSparks(u.x, u.y - 60, '#e8fbff', 16, 300); }

/* ---------- The snowman that comes closer ---------- */
const r5Haunted = () => r5Here0() && !B.arenaBg && !duelOn() && mode !== 4 && !B.training && (B.isNight || (B.weather || 0) >= 2);
const r5Here0 = () => !!B && B.biomeIdx === 4;
// every other round at the latest it has moved: unseen if it can, else in a blink of darkness
function r5CreepTurn(hero) {
  const c = B.r5Creep; if (!c || c.o.uprooted) return;
  if (c.due) { c.due = false; if (S.fx) B.r5Blink = time; else r5CreepMove(c, hero); c.blink = true; } else c.due = true;
}
function r5CreepMove(c, hero) {
  const o = c.o, d = hero.x - o.x, back = (o.x - hero.x) * hero.dir < 0, stepLen = back ? 300 : 190, left = Math.abs(d) - stepLen;
  c.seen = true; o.x = Math.round(hero.x - Math.sign(d || 1) * Math.max(170, left)); b2Sfx('thud');
  if (left > 230) return;
  // near enough: it was never only a snowman
  const by = alive().find(a => a.npc && a.team !== hero.team); if (!by) return;
  o.uprooted = true; B.r5Creep = { o, over: true };
  const m = spawnBiome1Summon(by, 72, o.x); if (!m) return;
  m.x = clamp(o.x, 90, worldW() - 90); m.y = floorAt(m.x); m._seenX = m.x; b5Snow(m.x, 12, 1.6); b2Sfx('snow_rise'); toast('The snowman turns its head.');
}
function r5CreepStep() {
  if (!r5Haunted()) return;
  let c = B.r5Creep; const hero = B.units[0]; if (!hero || hero.hp <= 0) return;
  if (!c) { const o = r5Near(hero, R5_SLOT.snowman, 1500, l => Math.abs(l.x - hero.x) > 420 && !(B.units.some(u => u.type === 64) && r5Props(R5_SLOT.snowman).length < 2)); if (o) B.r5Creep = c = { o, due: false }; else return; }
  if (c.over || c.o.uprooted) return;
  if (c.blink && time - (B.r5Blink ?? -9) > .17) { c.blink = false; r5CreepMove(c, hero); return; }
  if (c.due && B.state !== 'cinema' && Math.abs(c.o.x - B.pan) > VW / 2 / B.zoom + 120) { c.due = false; r5CreepMove(c, hero); }
}
// a shot that lands beside it while it still pretends ends the story
function r5Smash(x, rad) {
  const c = B.r5Creep, a = actor(); if (!c || c.over || c.o.uprooted || !a || a.npc || Math.abs(c.o.x - x) > (rad || 80) * .7 + 40) return;
  const o = c.o; r5Shatter(o, a, a, 0, 0, 'snow_hit'); B.r5Creep = { o, over: true }; label(a, 'Only snow, this time', '#dff4ff');
}

/* ---------- Foes that fade into the blizzard ---------- */
function r5FadeStep(dt) {
  const hero = B.units[0], storm = r5Here() && !B.arenaBg && S.fx && (B.weather || 0) >= 2 ? (B.b5Air?.surge || 0) * (B.weather === 3 ? 1.5 : 1.15) : 0;
  for (const u of B.units) {
    if (!isB5(u)) continue;
    const busy = u === actor() && B.state !== 'ready' || u.hit > .05 || u.hitPose > 0 || u._bossAnimT > 0 || !hero || Math.abs(u.x - hero.x) < 300 || r5Lit(u.x);
    const goal = busy ? 1 : clamp(1.12 - storm, u.type === 60 ? .3 : .07, 1);
    u._fade = (u._fade ?? 1) + (goal - (u._fade ?? 1)) * Math.min(1, dt * (goal > (u._fade ?? 1) ? 6 : 2.4));
  }
}
const _fadeCv = document.createElement('canvas');
// the creature is painted on a small sheet of its own first, so that all of it thins out evenly
// ctx.setTransform counts in the 1280 wide picture, getTransform in real dots of the screen: the copy goes back in real dots
function fadedAnt(a, box, t, opt) {
  const m = ctx.getTransform(), k = Math.hypot(m.a, m.b), w = Math.min(1500, Math.ceil(Math.max(box.w, box.h) * 1.5 * k)), h = Math.min(1500, Math.ceil((box.h * 1.35 + box.hoverY) * k)), fy = h * .9;
  if (_fadeCv.width < w) _fadeCv.width = w; if (_fadeCv.height < h) _fadeCv.height = h;
  const c = _fadeCv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, h); c.setTransform(m.a, m.b, m.c, m.d, w / 2, fy);
  ant(c, 0, 0, a.size * UNIT_SCALE, t + a.i, opt);
  ctx.save(); CanvasRenderingContext2D.prototype.setTransform.call(ctx, 1, 0, 0, 1, 0, 0); ctx.globalAlpha = a._fade; ctx.drawImage(_fadeCv, 0, 0, w, h, m.e - w / 2, m.f - fy, w, h); ctx.restore();
}

/* ---------- On the field ---------- */
function r5Cell(slot, x, y, w, ang, alpha = 1) {
  const im = BIOME_PROP_ARTS[4]; if (!im?.naturalWidth) return; const c = im.naturalWidth / 4;
  ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(x, y); if (ang) ctx.rotate(ang); ctx.drawImage(im, slot % 4 * c, (slot >> 2) * c, c, c, -w / 2, -w / 2, w, w); ctx.restore();
}
function r5Ray(x0, y0, x1, y1, w, col, a, t) {
  const L = Math.hypot(x1 - x0, y1 - y0), an = Math.atan2(y1 - y0, x1 - x0), mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
  ctx.globalAlpha = a * .5; fxDot(mx, my, L * .56, w * 2.6, col, an); ctx.globalAlpha = a * .9; fxDot(mx, my, L * .58, w, col, an); ctx.globalAlpha = a; fxDot(mx, my, L * .6, w * .42, '#ffffff', an);
  for (let k = 0; k < 7; k++) { const q = (t * 2.2 + k / 7) % 1; ctx.globalAlpha = a * Math.sin(q * Math.PI); fxGlint(x0 + (x1 - x0) * q + Math.sin(k * 5 + t * 9) * w, y0 + (y1 - y0) * q + Math.cos(k * 3 + t * 8) * w, 9, col, t * 4 + k); }
}
// a ray that leaves the crystal at its own angle and bends down to where the others meet
function r5Bow(x0, y0, x1, y1, rise, w, col, a, f, t) {
  const n = 22, at = q => [x0 + (x1 - x0) * q, y0 + (y1 - y0) * q + Math.sin(q * Math.PI) * rise], L = Math.abs(x1 - x0) / n;
  for (let k = 0; k < n; k++) { const q = (k + .5) / n; if (q > f) break; const p = at(q), r = at(q + .02), an = Math.atan2(r[1] - p[1], r[0] - p[0]); ctx.globalAlpha = a * .4; fxDot(p[0], p[1], L * 1.1, w * 2.8, col, an); ctx.globalAlpha = a * .8; fxDot(p[0], p[1], L * 1.05, w, col, an); ctx.globalAlpha = a * .45; fxDot(p[0], p[1], L, w * .34, '#ffffff', an); }
  for (let k = 0; k < 6; k++) { const q = (t * 1.5 + k / 6) % 1; if (q > f) continue; const p = at(q); ctx.globalAlpha = a * Math.sin(q * Math.PI); fxGlint(p[0], p[1], 13, col, t * 4 + k); }
  if (f >= 1) { ctx.globalAlpha = a; light(x1, y1, 120, col + '88'); }
}
const r5Mist = () => B.isNight ? ['#8ea9c0', .72] : ['#e4f8f6', 1];
function r5Puffs(x, y, r, n, a, t, seed) { // steam: the painted puff, many times, each on its own slow way
  const im = B5_ART.steam, [mist, dim] = r5Mist(); a *= dim; for (let k = 0; k < n; k++) {
    const q = t * .32 + k * 2.4 + seed, px = x + Math.cos(q) * r * (.25 + .7 * ((k * .618) % 1)), py = y - (.1 + .75 * ((k * .377) % 1)) * r * .9 + Math.sin(q * 1.4) * 10, s = r * (.8 + .4 * Math.sin(k * 1.9));
    ctx.globalAlpha = a * .5; fxDot(px, py, s * .6, s * .42, mist, 0); if (im?.naturalWidth && k % 3 === 0) { ctx.globalAlpha = a * .34; ctx.save(); ctx.translate(px, py); ctx.rotate(Math.sin(q) * .5 - Math.PI / 2); ctx.drawImage(im, -s * .45, -s * .45 * im.naturalHeight / im.naturalWidth, s * .9, s * .9 * im.naturalHeight / im.naturalWidth); ctx.restore(); }
  }
}
function r5Field(t) {
  if (!r5Here() || B.ultShow || B.ultIntro || B.state === 'cinema') return;
  const act = B.state === 'b1act' && B.b1Act, hero = B.units[0];
  // a lit lantern is a small warm island in the night
  if (B.isNight) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const o of r5Props(R5_SLOT.lantern)) if (!o.out && Math.abs(o.x - B.pan) < VW / B.zoom) {
      const W = o.w * r5Scale(1), x = o.x + r5Flip(o) * .13 * W, y = r5PropY(o, .4), k = .9 + .06 * Math.sin(t * 7 + o.x) + .04 * Math.sin(t * 13.3 + o.x);
      r4Glow(x, y, W * 1.05 * k, '#ff9a3a66', .9); r4Glow(x, y, W * .34 * k, '#ffc86acc', .9); r4Glow(x, y, W * .1, '#fff2cc', .9); ctx.globalAlpha = .3 * k; fxDot(o.x, floorAt(o.x) - 4, W * .9, 22, '#ff9a3a');
    }
    ctx.restore();
  }
  // warmth: how far a lantern reaches, shown while it is needed
  if (S.fx && hero && !hero.npc && (hero.cold > 0 || hero.frozen > 0)) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const o of r5Props(R5_SLOT.lantern)) if (!o.out) {
      const a = .5 + .12 * Math.sin(t * 3 + o.x), y = floorAt(o.x); ctx.globalAlpha = a * .5; fxDot(o.x, y - 6, R5_HEAT, 34, '#ff9a3a'); ctx.globalAlpha = a * .34; fxDot(o.x, y - 60, R5_HEAT * .8, 120, '#ff8a2a');
      for (let k = 0; k < 9; k++) { const q = (t * .3 + k * .37) % 1, x = o.x + ((k * .618 + .1) % 1 * 2 - 1) * R5_HEAT * .92; ctx.globalAlpha = Math.sin(q * Math.PI) * .85; fxDot(x, floorAt(clamp(x, 2, worldW() - 2)) - q * 96, 3, 3, '#ffc65a'); }
    }
    ctx.restore();
  }
  ctx.save();
  for (const f of B.r5Fog || []) r5Puffs(f.x, floorAt(clamp(f.x, 2, worldW() - 2)), f.r, PHONE ? 9 : 16, (B.isNight ? .62 : .9) * Math.min(1, (time - f.born) * 1.6) * (f.gone ? clamp(1 - (time - f.gone), 0, 1) : f.turns > 1 ? 1 : .85), t, f.x);
  if (act && act.kind.startsWith('r5_')) {
    const u = act.u, o = act.o, [cx, cy] = unitCenter(u);
    if (act.held) light(act.held[0], act.held[1], 130, B.isNight ? '#7fe6f233' : '#7fe6f266');
    for (const w of act.waves || []) if (w.t > 0 && !w.done) {
      const im = B5_ART.wave, y = floorAt(clamp(w.x, 2, worldW() - 2)) - 46; light(w.x, y, 120, '#b8f6ea66');
      for (let k = 2; k >= 0; k--) { ctx.globalAlpha = [1, .5, .24][k]; const s = 128 - k * 18, x = w.x - w.dir * k * 46; if (im?.naturalWidth) { ctx.save(); ctx.translate(x, y); ctx.scale(w.dir, 1); ctx.drawImage(im, -s / 2, -s / 2 * im.naturalHeight / im.naturalWidth, s, s * im.naturalHeight / im.naturalWidth); ctx.restore(); } }
      ctx.globalAlpha = 1;
    }
    if (act.jet != null) { // out of the stump, over in an arc, down on the hero
      const x0 = o.x, y0 = r5PropY(o, .5), h = act.target, x1 = h.x, y1 = h.y - 40, n = PHONE ? 16 : 30, fade = clamp((1.6 - act.jet) * 2, 0, 1);
      for (let k = 0; k < n; k++) { const q = ((k / n + act.jet * 1.1) % 1), p = q * Math.min(1, act.jet / .8), s = 34 + 74 * p; ctx.globalAlpha = fade * (.62 - .2 * p) * r5Mist()[1]; fxDot(x0 + (x1 - x0) * p + Math.sin(k * 7 + t * 5) * 14, y0 + (y1 - y0) * p - Math.sin(p * Math.PI) * 250 + Math.cos(k * 5) * 14, s, s * .8, k % 4 ? r5Mist()[0] : '#ffffff'); }
      ctx.globalAlpha = fade * .9; light(x0, y0, 130, '#ffb06a88');
    }
    if (act.kind === 'r5_fan') {
      const X = o.x, Y = r5PropY(o, .5), h = act.target, m = b2Point(u, ...ENEMY_3STATE[69].muzzle), b = act.beam || 0, a = act.beam == null ? 0 : clamp(b * 7, 0, 1) * clamp((1.2 - b) * 3, 0, 1);
      ctx.globalCompositeOperation = 'lighter'; light(m[0], m[1], 60 + 40 * Math.min(1, act.t * 2), '#c8fff0aa');
      if (a > 0) { r5Ray(m[0], m[1], X, Y, 8, '#e8fff8', a, t); light(X, Y, 190, '#ffffff88'); const f = clamp((b - .22) * 5, 0, 1); if (f > 0) ['#6dffc4', '#a58bff', '#ff8fd2'].forEach((col, i) => r5Bow(X, Y, h.x, h.y - 46, [-250, -120, -10][i], 7, col, a, f, t + i)); }
      ctx.globalCompositeOperation = 'source-over';
    }
    if (act.kind === 'r5_choir') light(cx, cy, 130 + 30 * Math.sin(t * 9), '#b8f6ea55');
  }
  ctx.globalAlpha = 1;
  // eyes in the ice, and in the snowman that has moved
  ctx.globalCompositeOperation = 'lighter';
  for (const u of alive()) if (u._ice) { const y = r5PropY(u._ice, .42), k = Math.max(0, Math.sin(t * 1.3 + u.i)) ** 3; for (const s of [-1, 1]) { ctx.globalAlpha = .25 + .75 * k; fxGlint(u._ice.x + s * 9, y, 11, '#8fe9ff', 0); r4Glow(u._ice.x + s * 9, y, 16, '#8fe9ffcc', .7 * k + .15); } }
  const c = B.r5Creep; if (c?.seen && !c.over && !c.o.uprooted) { const o = c.o, W = o.w * r5Scale(4), at = B.propPhys?.['4_4_' + Math.round(o.x)]?.at; for (const e of R5_CREEP_EYES) { let x = o.x + (e[0] - .5) * W * r5Flip(o), y = r5PropY(o, 1 - e[1]) + W * .03; if (at) { const a = (e[0] - .5) * at.w * at.sx, b = (e[1] - .97) * at.w * at.sy, C = Math.cos(at.r), Q = Math.sin(at.r); x = at.x + a * C - b * Q; y = at.y + a * Q + b * C; } r4Glow(x, y, W * .05, '#8fe0ffcc', .9); r4Glow(x, y, W * .016, '#ffffff', 1); } }
  ctx.globalCompositeOperation = 'source-over';
  // the hero, frozen stiff: ice crystals grown up round the legs
  if (hero?.frozen > 0 && hero.hp > 0) { const p = clamp((time - (hero._iceT || 0)) * 4, 0, 1), w = 118 * p; ctx.globalAlpha = .3; fxDot(hero.x, hero.y - 48, 46, 66, '#a8e8ff'); ctx.globalAlpha = .9; r5Cell(0, hero.x - 20, hero.y - w * .3, w * .8, -.12); r5Cell(0, hero.x + 24, hero.y - w * .24, w * .66, .16); }
  // his breath, whiter the colder it gets
  if (S.fx && hero && hero.hp > 0 && hero.cold > 1) { const q = (t * .55) % 1; ctx.globalAlpha = Math.sin(q * Math.PI) * .12 * hero.cold; fxDot(hero.x + hero.dir * (24 + q * 44), hero.y - 84 - q * 16, 10 + q * 24, 7 + q * 14, '#ffffff'); }
  // over the whole picture: frost from the edges, and the blink of darkness
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const cold = hero?.frozen > 0 ? 5 : hero?.cold || 0; B.r5Rim = (B.r5Rim || 0) + (cold - (B.r5Rim || 0)) * .06;
  if (B.r5Rim > .4 && S.fx) { ctx.globalAlpha = clamp((B.r5Rim - .4) / 4.6, 0, 1) * (B.isNight ? .6 : .85); ctx.drawImage(b5RimeInk(), 0, 0, VW, 720); }
  const b = time - (B.r5Blink ?? -9); if (S.fx && b < .5) { ctx.globalAlpha = Math.sin(clamp(b / .5, 0, 1) * Math.PI) * .94; ctx.fillStyle = '#04070f'; ctx.fillRect(0, 0, VW, 720); }
  ctx.restore();
}
const R5_CREEP_EYES = [[.46, .265], [.56, .265]], r5Flip = o => (o.j + (B.subIdx || 0)) % 2 === 0 ? -1 : 1;

/* ---------- Hooks into the shared battle loop ---------- */
{
  const plan = planBiome1Intent, exec = executeBiome1Skill, stepAct = stepBiome1Act, stepAll = step, turn = onBiome1TurnStart, turnEnd = onBiomeTurnEnd, eff = b5Effect, dmg = damage, shock = shockProps, begin = start;
  start = function (...args) {
    const out = begin.apply(this, args);
    // the owl and the bell hunt in a blizzard
    if (B && B.biomeIdx === 4 && !mode && B.subIdx === 10) B.weather = 3;
    if (B?.biomeIdx === 4) for (const id of R5_ICONS) { const n = ICON_ATLAS[id]?.[0]; if (n != null) { const im = _atlasImg[n] ??= imageOf(ICON_SHEETS[n][0]); im.wake?.(); } }
    return out;
  };
  planBiome1Intent = function (u) { plan(u); if (isB5(u)) r5Plan(u); };
  executeBiome1Skill = function (u, intent) { return intent && String(intent.b1Skill).startsWith('r5_') ? r5Exec(u, intent) : exec(u, intent); };
  stepBiome1Act = function (dt) { const a = B.b1Act; if (a && a.kind.startsWith('r5_')) { a.t += dt; return r5Step(a, dt); } return stepAct(dt); };
  step = function (dt) {
    stepAll(dt); if (!B || B.hitstop > 0) return;
    if (B.biomeIdx === 4) { r5StepBits(dt); r5CreepStep(); }
    if (B.units.some(isB5)) r5FadeStep(dt);
    // its crystals are gone, or something moved it: no hiding any more
    for (const u of B.units) if (u._ice) { if (u.hp <= 0 || u._ice.uprooted || Math.abs(u.x - u._ice.x) > 40) r5Unhide(u); else u._dig = 1; }
  };
  onBiome1TurnStart = function (u) { turn(u); if (u && u.hp > 0 && !u.npc) r5HeroTurn(u); };
  onBiomeTurnEnd = function (u) { turnEnd(u); if (u.frozen > 0) { u.frozen = 0; b2Sfx('ice_hit'); burst(u.x, u.y - 40, '#c8f2ff', 26); if (S.fx) spawnSparks(u.x, u.y - 40, '#e8fbff', 12, 260); } };
  b5Effect = function (v, e, src) { eff(v, e, src); if (e === 'chill') r5Cold(v, 1); };
  damage = function (v, d, attacker, opts) { if (v._ice && attacker) { r5Unhide(v); d *= 1.4; label(v, 'Glass breaks!', '#8fe9ff', true); } return dmg(v, d, attacker, opts); };
  shockProps = function (x, rad) { shock(x, rad); if (r5Here()) r5Smash(x, rad); };
}
