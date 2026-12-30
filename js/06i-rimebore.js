/* Bramblebound 0.9 - Biome 5, third part: the hunt of Rimebore.
   The Maw Below: it goes under and circles the hero for one turn. Only rock holds. On rock its teeth break and it is dazed, on snow it bites.
   Below 58% health the lanterns die, the blizzard comes and it breathes rime. Builds on 05g-big-attacks.js, 06g and 06h. */

const RB_REACH = 78, RB_RAGE = .58, RB_FULL = 1.98; // how close to a rock counts as on it; when it rages; seconds of the burrow sheet
Object.assign(B2_SFX, {
  teeth: [['t', 'triangle', 1700, 500, .12, .2], ['t', 'triangle', 2300, 700, .14, .16, .06], ['n', 'highpass', 4200, 1200, .3, .26], ['t', 'sine', 90, 34, .5, .4], ['t', 'triangle', 1300, 380, .16, .14, .2]],
  rime: [['n', 'bandpass', 700, 3800, 1.1, .3], ['n', 'highpass', 5200, 8200, 1, .12, .1], ['t', 'sine', 110, 62, 1, .16]]
});
const rbRocks = () => [...r5Props(R5_SLOT.boulder), ...r5Props(R5_SLOT.cairn)];
const rbRockAt = x => rbRocks().filter(o => Math.abs(o.x - x) <= RB_REACH).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0] || null;
const rbUp = u => { u._hidden = false; u._under = false; u._castSlot = 'attack'; u._castMirror = 0; u._bossAnimT = 0; };

/* ---------- The Maw Below ---------- */
function rbGather(u, h) {
  const plan = bigPlan(u);
  // the hero can always walk to a rock: breath for the way, and a rock within it
  h.snared = 0; h.sp = Math.max(h.sp, Math.min(h.sta, 55));
  if (!rbRocks().some(o => Math.abs(o.x - h.x) < 340)) {
    const W = worldW(), s = u.x >= h.x ? -1 : 1, free = x => x > 90 && x < W - 90 && !isLavaAt(x) && B.propLayout.every(o => o.uprooted || Math.abs(o.x - x) > 105);
    let x = null; for (let r = 210; r < 330 && x === null; r += 20) for (const k of [s, -s]) if (x === null && free(h.x + k * r)) x = h.x + k * r;
    if (x === null) { // every place is taken: something that stands there turns out to be rock
      const o = B.propLayout.filter(o => !o.uprooted && Math.abs(o.x - h.x) < 340).sort((a, b) => Math.abs(b.x - h.x) - Math.abs(a.x - h.x))[0];
      if (o) { o.slot = R5_SLOT.boulder; delete o.b; x = o.x; } else { x = b5X(h.x + (h.x > W / 2 ? -240 : 240)); }
    }
    if (!rbRocks().some(o => Math.abs(o.x - x) < 4)) B.propLayout.push({ x: Math.round(x), w: 160, slot: R5_SLOT.boulder, j: B.propLayout.length, uprooted: false });
    b5Snow(x, 14, 1.8); spawnDebris(x, floorAt(x), 8, 1);
  }
  B.big = { u, h, plan, rock: true, zones: [{ x: h.x, r: 150 }], need: Infinity, hurt: 0, turns: B.turns, t: 0, on: false, done: false, trail: [] };
  B.bigSeen = (B.bigSeen || 0) + 1;
  Object.assign(u, { _castSlot: 'attack2', _castMirror: 0, _bossAnimT: .001, _bossAnimDur: 99 });
  chime('telegraph'); b5Voice('boss5_idle', 0, 'bore_roar'); runBanner(plan.name, plan.say); // nothing says where to stand or where it will bite: the book of monsters and a broken tooth tell those who look
  B.watch = u.x;
  bigPass(2.7);
}
function rbFall(b) {
  b.on = true; b.t = 0; b.ph = 'rush'; b.speed = Math.max(620, Math.abs(b.h.x - b.ridge) / .8);
  b2Sfx('tunnel'); bigPass(9); // rbTick ends the wait when the jaws are done
}
// the snow that lifts over its back
function rbRidge(b, x, dt) {
  b.ridge = x; const last = b.trail.at(-1);
  if (!last || Math.abs(last.x - x) > 7 || time - last.t > .06) { b.trail.push({ x, t: time }); if (b.trail.length > 60) b.trail.shift(); }
  if (rand() < dt * 5) b5Snow(x, 1, 1);
  if ((b.rumble = (b.rumble || 0) + dt) > (b.on ? .6 : 2.6)) { b.rumble = 0; b2Sfx('tunnel'); B.shake = S.fx ? Math.max(B.shake, b.on ? 6 : 3) : 0; }
}
function rbTick(dt) {
  const b = B.big, u = b.u, h = b.h; b.t += dt;
  if (u.hp <= 0 || h.hp <= 0 && !b.on) { rbUp(u); B.big = null; bigBadgeDraw(); return; }
  b.zones[0].x = h.x;
  if (!b.on) {
    if (!u._under) {
      u._bossAnimT = Math.max(.001, Math.min(RB_FULL, b.t * 1.35));
      if (b.t > .5 && rand() < dt * 16) b5Snow(u.x + (rand() - .5) * 160, 1, 1.6);
      if (b.t > .5 && !b.bore) { b.bore = true; b2Sfx('dig'); B.shake = S.fx ? 8 : 0; }
      if (b.t * 1.35 >= RB_FULL) { u._under = u._hidden = true; b.ridge = u.x; B.watch = h.x; rbDecoys(u, h); }
      return;
    }
    Object.assign(u, { _bossAnimT: RB_FULL, hit: 0, hitPose: 0, hitFlash: 0 });
    // round and round the hero, never quite there
    const goal = clamp(h.x + Math.sin(b.t * .75) * 340, 60, worldW() - 60), d = goal - b.ridge;
    rbRidge(b, b.ridge + Math.sign(d) * Math.min(Math.abs(d), 420 * dt), dt);
    return;
  }
  b.pt = (b.pt || 0) + dt; const next = p => { b.ph = p; b.pt = 0; };
  Object.assign(u, { hitFlash: 0 });
  B.watch = b.ph === 'up' ? (u.x + h.x) / 2 : h.x;
  if (b.ph === 'rush') {
    Object.assign(u, { _bossAnimT: RB_FULL, hit: 0, hitPose: 0 });
    const d = h.x - b.ridge; rbRidge(b, b.ridge + Math.sign(d) * Math.min(Math.abs(d), b.speed * dt), dt);
    if (Math.abs(h.x - b.ridge) < 6) {
      b.stone = rbRockAt(h.x); next('still');
      const side = u.x >= h.x ? 1 : -1; u.x = b5Emerge(h, side, 190); u.y = floorAt(u.x); u._seenX = u.x; u.dir = h.x >= u.x ? 1 : -1;
      u._castSlot = 'rise'; u._bossAnimT = .001; b5Voice('boss5_slam', 0, 'erupt');
    }
    return;
  }
  if (b.ph === 'still') { // silence, then the mound
    u._bossAnimT = Math.max(.001, b.pt - .5);
    if (b.pt > .5) { B.shake = S.fx ? Math.max(B.shake, 6) : 0; if (rand() < dt * 34) b5Snow(h.x + (rand() - .5) * 160, 1, 1.4); }
    if (b.pt > 1) { next('up'); u._under = u._hidden = false; b5Snow(u.x, 22, 3); spawnDebris(h.x, floorAt(h.x), 24, 1.5); B.shake = S.fx ? 24 : 0; }
    return;
  }
  u._bossAnimT = .5 + b.pt;
  if (!b.done && b.pt > .12) { b.done = true; b.stone && !b.stone.uprooted ? rbTeeth(b) : rbBite(b); }
  if (b.pt > (b.stone ? 1.9 : 1.5)) { rbUp(u); B.big = null; B.waitHold = B.elapsed + .5; }
}
function rbBite(b) {
  const { u, h } = b, guard = h.shield > 0; if (h.hp <= 0) return;
  label(h, guard ? 'Shield: half damage' : '🕳 The Maw!', guard ? '#a8e4ff' : '#ff8a6a', true); B.bigHit = (B.bigHit || 0) + 1;
  B.flash = S.fx ? .4 : 0; B.flashCol = b.plan.col; chime('heavy_hit');
  damage(h, Math.round(h.max * (BIG_PART[S.ai] ?? .45) * (u._rage5 ? 1.1 : 1) * (guard ? .5 : 1)), u);
  if (h.hp > 0) { r4Knock(h, u.dir, 120); b5Effect(h, 'chill', u); controls(); }
}
function rbTeeth(b) {
  const { u, h, stone } = b, [x, y] = [stone.x, floorAt(stone.x) - 70];
  r5Shatter(stone, h, u, 0, 0, 'ice_hit'); b2Sfx('teeth'); B.shake = S.fx ? 20 : 0; triggerHitstop(80);
  for (let k = 0; k < 7; k++) r5Throw({ x, y, at: x + (rand() - .5) * 460, T: .6 + rand() * .5, im: B5_ART.crystal, size: 26 + rand() * 16, target: u, by: h, sfx: 'ice_hit', col: '#dff4ff' });
  spawnSparks(x, y, '#ffe2a0', 44, 420); label(h, 'The rock holds!', '#a8ffb0', true);
  B.bigBroken = (B.bigBroken || 0) + 1; runBanner('Its teeth break!', 'Rimebore is dazed: strike now');
  damage(u, Math.round(u.max * .07), null); if (u.hp > 0) { u._bigDazed = true; u.hitPose = 1.3; u._bossAnimT = 0; }
}

/* ---------- Below 58%: the lights die ---------- */
const rbFury = u => u.type === 60 && r5Here() && u.hp <= u.max * RB_RAGE;
function rbExec(u, sk) {
  const hero = closest(u); if (!hero) return false;
  u.dir = hero.x >= u.x ? 1 : -1;
  const start = a => { B.b1Act = { u, target: hero, t: 0, phase: 'ready', startX: u.x, side: -u.dir, ...a }; B.state = 'b1act'; B.elapsed = 0; return true; };
  Object.assign(u, { _castSlot: 'rage', _castMirror: 0, _bossAnimT: .001, _bossAnimDur: 99, _lean: 0 });
  if (sk === 'b5_rage') {
    u._rage5 = true; b5Voice('boss5_cast', 0, 'bore_roar'); label(u, 'The lights die!', '#ff9a5a', true); runBanner('The lights die', 'Stand beside a dark lantern to light it again');
    return start({ kind: 'b5_rage', lamps: r5Props(R5_SLOT.lantern).filter(o => !o.out).sort((a, b) => Math.abs(a.x - u.x) - Math.abs(b.x - u.x)) });
  }
  if (sk === 'b5_maul') { Object.assign(u, { _castSlot: 'attack', _bossAnimT: 0 }); b5Voice('boss5_idle', 0, 'bore_roar'); label(u, '🦷 Crushing Lunge!', '#ffb09a', true); return start({ kind: 'b5_maul' }); }
  u._castSlot = 'attack'; u._b1Cd.rime = 3; b5Voice('boss5_cast', .3, 'bore_cast'); label(u, '❄ Rime Breath!', '#8feaff', true); return start({ kind: 'b5_rime' });
}
const RB_BLOW = .95, rbEase = (a, b, q) => a + (b - a) * b5Sink(q);
function rbStep(act, dt) {
  const u = act.u, hero = act.target?.hp > 0 ? act.target : closest(u), end = hold => { rbUp(u); u._lean = 0; B.b1Act = null; B.state = 'wait'; B.elapsed = 0; B.waitHold = hold; }, q = act.t;
  if (!hero || u.hp <= 0) return end(.2);
  if (act.kind === 'b5_maul') { // whoever stands within reach of its neck
    if (q < .62) { u._lean = rbEase(0, -.95, q / .5); if (q > .4) u._lean += Math.sin(q * 70) * .03; if (rand() < dt * 10) b5Snow(u.x + u.dir * 60, 1, 1); return; }
    if (q < .76) u._lean = rbEase(-.95, 1.45, (q - .62) / .13);
    if (q >= .74 && !act.hit) {
      act.hit = true; u._lean = 1.45; const x = hero.x, d = u.dir;
      B.rbMaul = { x: x, dir: d, t: time }; wakeCrash(x, d, 1.7); b2Sfx('teeth'); b2Sfx('erupt'); chime('heavy_hit'); spawnDebris(x, floorAt(x), 26, 1.5); b5Snow(x, 12, 2.4);
      // severe, but never the whole of a healthy hero
      damage(hero, Math.max(12, Math.min(Math.round(hero.max * .5), Math.round(mitigateDef(u.atk * 2.2, hero.def)))), u); label(hero, 'Crushed!', '#ffb09a', true); triggerHitstop(110); B.shake = S.fx ? 28 : 0; B.flash = S.fx ? .12 : 0; B.flashCol = '#dff4ff';
      if (hero.hp > 0) { r4Knock(hero, d, 330); b5Effect(hero, 'chill', u); }
    }
    if (q > .76) u._lean = q < 1.1 ? 1.45 + Math.sin((q - .76) * 60) * .06 * (1.1 - q) : rbEase(1.45, 0, (q - 1.1) / .6);
    if (q > 1.8) end(.5);
    return;
  }
  if (act.kind === 'b5_rage') {
    u._bossAnimT = Math.max(.001, q); const last = 1.9 + act.lamps.length * .45, roar = clamp((q - .5) * 5, 0, 1) * clamp((last - .35 - q) * 4, 0, 1);
    u._lean = q < .5 ? rbEase(0, -.8, q / .45) : q < last - .45 ? rbEase(-.8, .55, (q - .5) / .16) + (Math.sin(q * 38) * .035 + Math.sin(q * 5) * .16) * roar : rbEase(.55, 0, (q - last + .45) / .4);
    act.jet = roar; if (q > .5 && !act.roared) { act.roared = true; b2Sfx('rime'); b2Sfx('bore_roar'); }
    if (roar > .2) { B.shake = S.fx ? Math.max(B.shake, 7) : 0; const x = u.x + u.dir * enemy3StateDrawBox(u).w * .42; if (rand() < dt * 22) b5Snow(x, 1, 1.8); }
    if (q > .4 && !act.storm) { act.storm = true; if (!B.arenaBg) B.weather = 3; b2Sfx('gust'); }
    act.n ??= 0; // one after the other, the nearest to it first
    if (act.n < act.lamps.length && q > .7 + act.n * .45) { const o = act.lamps[act.n++]; o.out = true; b2Sfx('lamp_out'); b5Snow(o.x, 5, 1.3); if (S.fx) for (let k = 0; k < 4; k++) spawnSmoke(o.x, r5PropY(o, .55), (rand() - .5) * 20, -40 - k * 14, 10 + k * 3, 'rgba(70,74,92,.6)', .9, 1.8); }
    if (q > last) end(.4);
    return;
  }
  // Rime Breath: it draws in the cold, throws its head forward and keeps blowing while the head swings
  const T = q < RB_BLOW ? 12 * Math.min(1, q / (RB_BLOW - .08)) : q < RB_BLOW + .16 ? 12 + 8 * (q - RB_BLOW) / .16 : 21.6 - 1.6 * Math.cos((q - RB_BLOW - .16) * 6);
  u._bossAnimT = Math.max(.001, T / 15);
  act.jet = clamp((q - RB_BLOW) * 7, 0, 1) * clamp((2.75 - q) * 4, 0, 1);
  u._lean = q < RB_BLOW ? rbEase(0, -.7, q / .8) + Math.sin(q * 46) * .02 * q : q < 2.6 ? rbEase(-.7, .6, (q - RB_BLOW) / .18) + (Math.sin(q * 41) * .025 + Math.sin(q * 6.5) * .12) * act.jet : rbEase(.6, 0, (q - 2.6) / .4);
  if (q > RB_BLOW && !act.blow) { act.blow = true; b2Sfx('rime'); b2Sfx('breath'); B.shake = S.fx ? 14 : 0; }
  if (act.jet > .1) { B.shake = S.fx ? Math.max(B.shake, 5) : 0; if (rand() < dt * 24) b5Snow(hero.x + (rand() - .5) * 120, 1, 1.4); hero.vibe = Math.max(hero.vibe || 0, .05); }
  if (q > RB_BLOW + .32 && !act.hit) { act.hit = true; act.cold = time; r4Hit(u, hero, 1.18, '❄ Rime Breath!', '#8feaff'); if (hero.hp > 0) { b5Effect(hero, 'chill', u); r5Cold(hero, 1); hero._slide = 0; } }
  if (q > 3.05) end(.45);
}
// While it is under the snow, others keep you busy: two to four snowmen rise on both sides of you
function rbDecoys(u, h) {
  const have = activeSummonCount(u, 72), n = Math.min(2 + (u._rage5 ? 1 : 0) + (S.ai === 2 ? 1 : 0), Math.max(1, 6 - have)), W = worldW(), used = [h.x]; let s = rand() < .5 ? -1 : 1, up = 0;
  for (let k = 0; k < n; k++, s = -s) {
    let x = null; for (let i = 0; i < 24 && x === null; i++) { const c = h.x + (i < 14 ? s : -s) * (210 + rand() * 420 + i * 8); if (c > 90 && c < W - 90 && !isLavaAt(c) && used.every(v => Math.abs(v - c) > (v === h.x ? 190 : 120))) x = c; }
    if (x === null) continue; used.push(x);
    const m = spawnBiome1Summon(u, 72, x); if (!m) continue;
    m.x = x; m.y = floorAt(x); m._seenX = x; m.dir = h.x >= x ? 1 : -1; m.hp = m.max = Math.max(20, Math.round(m.max * .6)); m.atk = Math.round(m.atk * .7); m._dig = 1; m._riseT = time + k * .24; b5Snow(x, 6, 1.4); up++;
  }
  if (up) { b2Sfx('snow_rise'); toast(up > 1 ? `${['', '', 'Two', 'Three', 'Four'][up]} snowmen rise around you.` : 'A snowman rises.'); }
}

/* ---------- Its body: a spine through every painted picture ---------- */
// u._lean: -1 drawn back, 1 thrown forward. The coils stay in the snow, the head goes furthest. In: how far down the picture. Out: shift as a share of width and height
function rbBend(L, v) { const q = clamp((.84 - v) / .74, 0, 1), b = q * q * (3 - 2 * q); return [L * .17 * b, (L > 0 ? .1 : .035) * L * b]; }
const rbLean = (u, t) => (u._lean || 0) + (u._under ? 0 : Math.sin(t * 1.9) * .07 + Math.sin(t * 3.1 + 1) * .025);
function rbBody(c, im, sx, sy, fw, fh, w, h, y0, u, t) {
  const L = u ? rbLean(u, t) : 0, n = PHONE ? 22 : 36, end = .84; if (u) u._leanNow = L;
  for (let i = 0; i < n; i++) { const a = i / n * end, b = (i + 1) / n * end, [d0, e0] = rbBend(L, a), [, e1] = rbBend(L, b); c.drawImage(im, sx, sy + a * fh, fw, (b - a) * fh, (d0 - .5) * w, y0 + (a + e0) * h, w, (b + e1 - a - e0) * h + .9); }
  c.drawImage(im, sx, sy + end * fh, fw, (1 - end) * fh, -w * .5, y0 + end * h, w, (1 - end) * h);
}
// the painted jet of the enraged picture stood still: it is taken out, and rbJet blows in its place
let _rageArt = null;
function rbRageArt(im) {
  if (!im?.complete || !im.naturalWidth) return im; if (_rageArt) return _rageArt;
  const c = document.createElement('canvas'), W = c.width = im.naturalWidth, H = c.height = im.naturalHeight, q = c.getContext('2d', { willReadFrequently: true }); q.drawImage(im, 0, 0);
  try {
    const d = q.getImageData(0, 0, W, H), p = d.data, x0 = .65, y0 = .38, x1 = .85, y1 = .7, L = Math.hypot(x1 - x0, y1 - y0);
    for (let y = Math.floor(.34 * H); y < .76 * H; y++) for (let x = Math.floor(.63 * W); x < .92 * W; x++) {
      const u = x / W - x0, v = y / H - y0, a = (u * (x1 - x0) + v * (y1 - y0)) / L / L, off = Math.abs(u * (y1 - y0) - v * (x1 - x0)) / L; if (a < -.05 || off > .035 + .11 * clamp(a, 0, 1)) continue;
      const i = (y * W + x) * 4; if (a > .62 || p[i + 2] > 120 && p[i + 2] > p[i] + 14 || p[i] > 215 && p[i + 2] > 225) p[i + 3] = 0;
    }
    q.putImageData(d, 0, 0);
  } catch (e) { return im; }
  c.naturalWidth = W; c.naturalHeight = H; c.complete = true; return _rageArt = c;
}
const rbPoint = (u, pu, pv) => { const [dx, dy] = rbBend(u._leanNow || 0, pv); return posePoint(u, pu + dx, pv + dy); };
// where its eye is in each picture of its sheets; 0: shut, hidden or behind the light in its mouth
const RB_EYE = {
  idle: [[.677, .308], [.683, .314], [.688, .319], [.692, .323], [.694, .326], [.695, .327], [.695, .327], [.694, .32], [.692, .321], [.689, .313], [.686, .312], [.681, .313], [.677, .315], [.671, .319], [.667, .325], [.661, .33], [.655, .334], [.652, .338], [.648, .34], [.644, .338], [.642, .334], [.641, .328], [.642, .326], [.643, .315], [.646, .309], [.649, .302], [.654, .298], [.66, .298], [.666, .3], [.671, .303]],
  attack: [[.64, .299], ...Array(17).fill(0), [.783, .391], [.776, .394], [.767, .39], [.757, .381], [.747, .374], [.736, .366], [.726, .358]],
  attack2: [[.631, .284], [.629, .285], [.632, .286], [.642, .294], [.654, .313], [.661, .334], [.668, .356], [.668, .372], [.666, .382], [.668, .424], [.672, .473], [.677, .531], [.677, .609], ...Array(17).fill(0)],
  rise: [...Array(14).fill(0), [.547, .269], [.604, .273], [.66, .277], [.72, .287], [.732, .293], [.72, .293], [.695, .3], [.682, .314], [.67, .328], [.665, .336], [.66, .328], [.668, .317], [.674, .305], [.674, .302], [.676, .306], [.677, .308]],
};
function rbEyeAt(u) {
  if (u._under || u._hidden || u.hitPose > .02) return null; const on = u._bossAnimT > 0; if (on && u._castSlot === 'rage') return [.667, .307];
  const s = RB_EYE[on ? RB_EYE[u._castSlot] ? u._castSlot : 'attack' : 'idle'], f = u._pose?.f || 0, i = Math.min(s.length - 1, Math.floor(f)), a = s[i], b = s[on ? Math.min(s.length - 1, i + 1) : (i + 1) % s.length]; if (!a) return null; if (!b) return a;
  let k = f - i; if (!on) k = k * k * (3 - 2 * k); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
}
// the ground closes over the foot of its slab, and loose snow lies along the edge
function rbSeat(t) {
  const W = worldW(), gy = x => floorAt(clamp(x, 2, W - 2));
  for (const u of alive()) {
    if (u.type !== 60 || u._arrive > 0 || u._under) continue;
    const box = enemy3StateDrawBox(u), r = box.w * .47, x0 = Math.max(0, Math.floor(u.x - r)), x1 = Math.min(W, Math.ceil(u.x + r)), cut = x => gy(x) + 5 + 2.5 * Math.sin(x * .09) + 1.5 * Math.sin(x * .23);
    let lo = 1e9; ctx.save(); ctx.beginPath(); for (let x = x0; x <= x1; x += 8) { const y = cut(x); lo = Math.min(lo, y); ctx.lineTo(x, y); } ctx.lineTo(x1, cut(x1)); ctx.lineTo(x1, u.y + box.h * .3); ctx.lineTo(x0, u.y + box.h * .3); ctx.closePath(); ctx.clip();
    const top = Math.max(0, Math.floor(lo) - 2), hh = Math.min(land.height - top, Math.ceil(box.h * .34) + 90); if (hh > 0 && x1 > x0) ctx.drawImage(land, x0, top, x1 - x0, hh, x0, top, x1 - x0, hh); ctx.restore();
    ctx.save(); for (let k = 0; k < 26; k++) { const q = k / 25 * 2 - 1, x = u.x + q * box.w * .36, s = 9 + (k * .618 % 1) * 15; ctx.globalAlpha = (.5 + .4 * (k * .377 % 1)) * (u._fade ?? 1); fxDot(x, cut(x) + 1, s * 1.7, s * .42, k % 3 ? '#eef5fb' : '#cddcea'); } ctx.restore();
  }
}
/* ---------- What you see ---------- */
// a stream of cold: a blurred heart of light, veils that roll out of it, motes, and the cloud where it lands. No edges anywhere
function rbJet(x0, y0, x1, y1, k, t, wide = 1, hitGround = true) {
  if (k <= 0) return; const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), an = Math.atan2(dy, dx), C = Math.cos(an), Q = Math.sin(an), reach = Math.min(1, k * 1.15), puff = puffOf('frost');
  const at = (q, off) => { const c = Math.sin(q * 7 - t * 15) * 9 * q * wide + off; return [x0 + dx * q - Q * c, y0 + dy * q + C * c]; }, half = q => (7 + Math.pow(q, .75) * 46) * wide * (1 + .14 * Math.sin(q * 13 - t * 26));
  ctx.save(); light(x0, y0, 110 * wide, '#8feaffcc'); light(x1, y1, 190 * wide * k, '#5fd0f588');
  const n = PHONE ? 8 : 13, step = L * reach / n;
  ctx.globalCompositeOperation = 'lighter';
  for (const [s, a, col] of [[1.6, .15, '#1f7fb8'], [.95, .2, '#3f9fd0'], [.4, .2, '#9adcf5']]) for (let i = 0; i < n; i++) { const q = (i + .5) / n * reach, [x, y] = at(q, 0), h = half(q) * s; ctx.globalAlpha = a * Math.min(1, k * 1.4) * (1 - q * q * .55); ctx.save(); ctx.translate(x, y); ctx.rotate(an); light(0, 0, step * 1.7 + h * .5, col, h * 1.5); ctx.restore(); }
  ctx.globalCompositeOperation = 'source-over';
  const m = Math.round((PHONE ? 7 : 15) * few() + 3); if (puff) for (let i = 0; i < m; i++) { const q = (i / m + t * 1.7) % 1; if (q > reach) continue; const side = i % 2 ? 1 : -1, [x, y] = at(q, side * half(q) * (.55 + .35 * (i * .618 % 1))), s = (16 + q * 56) * wide; ctx.globalAlpha = k * .5 * Math.sin(Math.min(1, q * 1.25 + .1) * Math.PI); ctx.save(); ctx.translate(x, y); ctx.rotate(i + t * side * 3); ctx.drawImage(puff, -s, -s, s * 2, s * 2); ctx.restore(); }
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 14; i++) { const q = (i * .618 + t * 2.2) % 1; if (q > reach) continue; const [x, y] = at(q, (i % 5 - 2) * half(q) * .5), s = 12 + 20 * q; ctx.globalAlpha = k * .26 * Math.sin(q * Math.PI); fxDot(x, y, s, 5 + (i % 3) * 2, '#8fdcf8', an); } // light that rushes along it
  ctx.globalCompositeOperation = 'source-over';
  if (reach >= 1 || k > .8) { // it breaks on whatever it meets and rolls on over the ground
    const away = Math.sign(dx) || 1, gy = x => floorAt(clamp(x, 2, worldW() - 2)); if (puff) for (let i = 0; i < 14; i++) { const q = (t * 1.5 + i / 14) % 1, a = -.25 - (i * .618 % 1) * 1.5, r = (26 + q * 130) * wide, x = x1 + away * Math.cos(a) * r * (i % 4 ? 1 : -.6), y = Math.min(gy(x) - 6, y1 + Math.sin(a) * r * .8 + q * q * 40), s = (20 + q * 40) * wide; ctx.globalAlpha = k * .5 * (1 - q); ctx.save(); ctx.translate(x, y); ctx.rotate(i + q * 3); ctx.drawImage(puff, -s, -s, s * 2, s * 2); ctx.restore(); }
    if (hitGround) rbPlumes(x1 - away * 70, away, k, .8, 7, t);
  }
  ctx.restore();
}
// cold light that shoots up out of the ground, one plume after the other; grow 0..1, k: how strong
function rbPlumes(x, dir, grow, k, n, t) {
  if (k <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const g = clamp(grow * (n + 2) * .5 - i * .5, 0, 1); if (g <= 0) continue; const X = x + dir * i * 27, y = floorAt(clamp(X, 2, worldW() - 2)), s = (54 + (i * .618 % 1) * 82) * (1 - i / n * .4) * (1 - (1 - g) ** 3) * (1 + .08 * Math.sin(t * 13 + i * 2)), a = -Math.PI / 2 + dir * (.1 + (i * .377 % 1) * .45), C = Math.cos(a), Q = Math.sin(a);
    ctx.globalAlpha = k * .2; fxDot(X, y, 30, 10, '#5fc8f0');
    for (const [l, w, al, col] of [[1, 19, .2, '#3fa9dc'], [.85, 10, .22, '#7fd0ee'], [.55, 5, .22, '#c9f2ff']]) { ctx.globalAlpha = k * al; fxDot(X + C * s * l * .5, y + Q * s * l * .5, s * l * .5, w, col, a); }
  }
  ctx.restore();
}
function rbDraw() {} // no marks: the swell in the snow (06j) is all there is to see
function rbEyes(t) {
  if (!B.isNight && (B.weather || 0) < 2 && !B.units.some(u => u._rage5)) return;
  for (const u of alive()) { if (u.type !== 60) continue; const e = rbEyeAt(u); if (!e || u._arrive > 0) continue; const [x, y] = rbPoint(u, ...e), h = enemy3StateDrawBox(u).h, k = .82 + .18 * Math.sin(t * 2.6), hot = u._rage5; r4Glow(x, y, h * (hot ? .1 : .075), hot ? '#ff7a2acc' : '#ffc24a88', .75 * k); r4Glow(x, y, h * .022, '#fff1cc', .9 * k); }
}
function rbBreath(t) {
  if (B.ultShow || B.ultIntro || B.state === 'cinema') return; const act = B.state === 'b1act' && B.b1Act;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; rbEyes(t);
  for (const u of alive()) if (u.type === 60 && u._castSlot === 'rage' && u._bossAnimT > 0) for (const [px, py, r, d] of [[.47, .36, 90, 0], [.45, .47, 110, .8], [.52, .6, 120, 1.6], [.55, .72, 110, 2.4], [.57, .82, 90, 3.2]]) { const [x, y] = rbPoint(u, px, py), k = .45 + .55 * Math.max(0, Math.sin(t * 9 + d)); r4Glow(x, y, r, '#4fc4f688', .7 * k); } // the cold runs up its throat
  ctx.restore();
  if (act?.kind === 'b5_rage' && act.jet > 0) { const u = act.u, [x, y] = rbPoint(u, .665, .43), w = enemy3StateDrawBox(u).w, x1 = u.x + u.dir * w * (.5 + .07 * Math.sin(t * 3)), y1 = floorAt(clamp(x1, 2, worldW() - 2)) - 8; rbJet(x, y, x1, y1, act.jet, t, 1.05); }
  if (act?.kind === 'b5_rime') {
    const u = act.u, h = act.target, e = RB_EYE.attack[Math.min(24, Math.floor(u._pose?.f || 0))], [x, y] = rbPoint(u, ...(e ? [e[0] + .015, e[1] + .115] : [act.t < RB_BLOW ? .6 : .76, act.t < RB_BLOW ? .43 : .5]));
    if (act.t < RB_BLOW) { // the air runs into its mouth
      const c = act.t / RB_BLOW; ctx.save(); ctx.globalCompositeOperation = 'lighter'; r4Glow(x, y, 40 + 90 * c, '#8feaffaa', .8 * c); ctx.lineCap = 'round';
      for (let k = 0; k < (PHONE ? 14 : 28); k++) { const q = (t * 1.5 + k * .618) % 1, a = (u.dir > 0 ? 0 : Math.PI) + Math.sin(k * 2.4) * 1.25, r = 290 * (1 - q) ** 1.5 + 12, X = x + Math.cos(a) * r, Y = y + Math.sin(a) * r * .8, l = 26 * (1 - q) + 5; ctx.globalAlpha = c * Math.sin(q * Math.PI); fxStreak(X, Y, X + Math.cos(a) * l * 1.6, Y + Math.sin(a) * l * 1.3, 3.2, k % 3 ? '#8feaff' : '#ffffff'); }
      ctx.restore();
    } else rbJet(x, y, h.x, h.y - 46, act.jet, t, clamp(Math.hypot(h.x - x, h.y - y) / 460, .75, 1.25));
  }
  const m = B.rbMaul, ma = m ? time - m.t : 9; if (ma < 1.5) rbMaulDraw(m, ma);
}
function rbMaulDraw(m, age) {
  const gy = x => floorAt(clamp(x, 2, worldW() - 2)), y0 = gy(m.x), q = Math.min(1, age / .55), out = 1 - (1 - q) ** 2.4, fade = clamp((1.5 - age) * 1.8, 0, 1), puff = puffOf('frost'); ctx.save();
  // the ground glows where it broke
  ctx.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 9; k++) { const s = k % 2 ? 1 : -1, len = (110 + (k * .618 % 1) * 190) * Math.min(1, age / .16); for (let i = 0; i < 4; i++) { const x = m.x + s * len * (i + .5) / 4; ctx.globalAlpha = fade * .3 * (1 - i / 5); fxDot(x, gy(x) + 4 + k * 3 + Math.sin(i * 2.3 + k * 5) * 5, len / 6, 4.5, '#6fd2f5'); } }
  rbPlumes(m.x + m.dir * 20, m.dir, Math.min(1, age / .4), fade * .85, 11, time); // a row of cold light chases the hero away
  if (age < .34) { const f = 1 - age / .34; ctx.globalAlpha = f * .7; light(m.x, y0 - 40, 230, '#6fc4ee88'); light(m.x, y0 - 40, 90 * f, '#dff6ffaa'); }
  if (q < 1) for (let k = 0; k < 2; k++) { const p = clamp(out * 1.15 - k * .2, 0, 1); if (p <= 0) continue; ctx.globalAlpha = (1 - p) * .34; fxHalo(m.x, y0 - 4, 60 + p * 340, (60 + p * 340) * .26, 46 * (1 - p * .4), '#7fd0f2'); }
  ctx.globalCompositeOperation = 'source-over';
  if (puff && age < 1.1) for (let i = 0; i < (PHONE ? 10 : 20); i++) { const p = age / 1.1, s = i % 2 ? 1 : -1, r = (.3 + (i * .618 % 1) * .7) * 330 * (1 - (1 - p) ** 3), x = m.x + s * r, w = (26 + (i * .377 % 1) * 30) * (1 + p); ctx.globalAlpha = .4 * (1 - p) * Math.min(1, age * 7); ctx.save(); ctx.translate(x, gy(x) - 14 - (i * .377 % 1) * 40 * Math.sin(p * Math.PI)); ctx.rotate(i + p * 2 * s); ctx.drawImage(puff, -w, -w * .8, w * 2, w * 1.6); ctx.restore(); } // snow driven out along the ground
  ctx.restore();
}
/* ---------- Hooks ---------- */
{
  const gather = bigGather, fall = bigFall, tick = bigTick, draw = bigDraw, badge = bigBadge, hitTest = checkUnitHit, dist = distToUnitBody, dmg = damage, plan = planBiome1Intent, exec = executeBiome1Skill, stepAct = stepBiome1Act, glow = drawBiome3Glow;
  bigGather = function (u, h) { return u.type === 60 && r5Here() ? rbGather(u, h) : gather(u, h); };
  bigFall = function (b) { return b.rock ? rbFall(b) : fall(b); };
  bigTick = function (dt) { return B.big?.rock ? rbTick(dt) : tick(dt); };
  bigDraw = function (t) { return B.big?.rock ? rbDraw(t) : draw(t); };
  bigBadge = function () {
    const b = B?.big; if (!b?.rock) return badge();
    return ''; // it does not give itself away
  };
  // under the snow nothing reaches it
  checkUnitHit = function (v, x, y) { return v._under ? false : hitTest(v, x, y); };
  distToUnitBody = function (v, x, y) { return v._under ? 1e6 : dist(v, x, y); };
  damage = function (v, d, attacker, opts) { if (v._under && attacker) { label(v, 'Too deep!', '#a8e8ff'); return; } return dmg(v, d, attacker, opts); };
  planBiome1Intent = function (u) {
    plan(u); if (u.type !== 60 || !B.aiIntent) return;
    const near = closest(u), box = enemy3StateDrawBox(u), set = (s, txt, col) => { u._castSlot = 'attack'; Object.assign(B.aiIntent, { b1Skill: s, txt, col, kind: 'ult' }); };
    if (rbFury(u) && !u._rage5) set('b5_rage', '🔥 THE LIGHTS DIE', '#ff9a5a');
    else if (near && Math.abs(near.x - u.x) < box.w * .46) set('b5_maul', '🦷 CRUSHING LUNGE', '#ffb09a'); // too close
    else if (!rbFury(u)) return; else if (B.aiIntent.b1Skill === 'b5_orb' && !(u._b1Cd.rime > 0)) set('b5_rime', '❄ RIME BREATH', '#8feaff');
  };
  executeBiome1Skill = function (u, intent) { const s = intent?.b1Skill; return s === 'b5_rage' || s === 'b5_rime' || s === 'b5_maul' ? rbExec(u, s) : exec(u, intent); };
  stepBiome1Act = function (dt) { const a = B.b1Act; if (a && (a.kind === 'b5_rage' || a.kind === 'b5_rime' || a.kind === 'b5_maul')) { a.t += dt; return rbStep(a, dt); } return stepAct(dt); };
  drawBiome3Glow = function (t) { glow(t); if (B) rbBreath(t); };
}
