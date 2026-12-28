// Bramblebound 0.9 - Biome 2, Sporefen Marshes. Every creature's skills, shots, splashes, ground hazards, sounds and night glow.
// Turn flow and damage live in 05-core-and-combat.js, the Biome 1 skills in 06-skills-combat.js; this file plugs into both.

const B2_NAMES = { 22: 'Sporewick Sovereign', 23: 'Mireback Snail', 24: 'Puffcap Lobber', 25: 'Glimmerdarter', 26: 'Bogsnapper', 27: 'Lanternfly Mystic', 28: 'Fenleech Siphon', 29: 'Cauldron Toadbug', 30: 'Will-o-Midge', 31: 'Mycelium Mantis', 32: 'Broodshroom Matron', 33: 'Sporeling Puff' };
const isBiome2Ai = u => !!(u && u.npc && u.type >= 22 && u.type <= 33);

/* ---------- Where things are on a sprite ---------- */
// muzzle: the spot on the picture each shot leaves from. night: [colour, spots that glow, spots while attacking]; a spot is [u, v, size].
// Spots are measured on the idle picture's square (0 to 1, facing right).
const B2_ART = {
  22: { muzzle: [.73, .53], night: ['#6ffff0', [[.47, .32, 58], [.52, .43, 18], [.73, .43, 30], [.45, .55, 26]], [[.47, .32, 58], [.52, .43, 18], [.73, .53, 70], [.45, .55, 26]]] },
  23: { footY: .946, muzzle: [.83, .41], night: ['#6ff6ff', [[.24, .29, 30], [.55, .45, 28], [.36, .49, 22], [.52, .28, 24]]] },
  24: { footY: .95, muzzle: [.62, .17], night: ['#6fdcff', [[.37, .27, 76], [.2, .34, 30], [.55, .2, 30]]] },
  25: { muzzle: [.665, .275], night: ['#7dfff0', [[.34, .38, 44], [.85, .57, 16], [.6, .56, 20]], [[.36, .34, 40], [.69, .3, 26]]] },
  26: { footY: .946, muzzle: [.72, .57], night: ['#7ee6c8', [[.65, .52, 16], [.9, .76, 14]]] },
  27: { footY: .95, muzzle: [.93, .18], night: ['#9ef6ff', [[.83, .1, 34], [.73, .25, 30], [.27, .66, 28]], [[.91, .19, 40], [.77, .37, 32], [.22, .2, 30]]] },
  28: { footY: .95, muzzle: [.975, .485], night: ['#6fffd0', [[.34, .52, 44], [.25, .55, 30]], [[.34, .66, 44], [.95, .49, 14]]] },
  29: { footY: .935, muzzle: [.87, .43], night: ['#9cff4a', [[.34, .34, 38], [.47, .28, 32], [.22, .42, 28]], [[.34, .34, 38], [.47, .28, 32], [.83, .57, 36]]] },
  30: { muzzle: [1, .61], night: ['#8ffcf4', [[.69, .74, 40], [.3, .66, 30]], [[1, .61, 56], [.42, .5, 30]]] },
  31: { footY: .95, muzzle: [.86, .5], night: ['#6ff6ff', [[.84, .36, 24], [.74, .62, 30], [.38, .5, 32]], [[.91, .34, 26], [.87, .62, 30], [.38, .5, 32]]] },
  32: { footY: .946, muzzle: [.45, .1], night: ['#6fffe0', [[.24, .57, 26], [.38, .57, 28], [.36, .14, 42], [.56, .2, 28]]] },
  33: { footY: .95, muzzle: [.78, .74], night: ['#6ff8ff', [[.32, .22, 34], [.62, .16, 34], [.48, .36, 24]]] }
};
for (const k in B2_ART) if (ENEMY_3STATE[k]) Object.assign(ENEMY_3STATE[k], B2_ART[k]);

// Wide creatures lean with the ground so that both ends stand on it
function b2Slope(u) {
  const box = enemy3StateDrawBox(u);
  if (!box) return 0;
  const half = box.w * .3, lo = clamp(u.x - half, 2, worldW() - 2), hi = clamp(u.x + half, 2, worldW() - 2);
  return clamp(Math.atan2(floorAt(hi) - floorAt(lo), Math.max(1, hi - lo)) * .9, -.34, .34);
}
function b2Point(u, pu, pv) {
  const box = enemy3StateDrawBox(u);
  if (!box) return [u.x, u.y - 60];
  const dx = u.dir * (pu - 0.5) * box.w, dy = -box.hoverY - (u._jumpY || 0) - box.h * (box.footY - pv);
  const a = box.e3.flying || u._curled ? 0 : b2Slope(u), c = Math.cos(a), s = Math.sin(a);
  return [u.x + dx * c - dy * s, u.y + dx * s + dy * c];
}

/* ---------- Sounds ---------- */
// Each cue is built from short tones and filtered noise: ['t', wave, from, to, seconds, loudness, delay] or ['n', filter, from, to, seconds, loudness, delay]
const B2_SFX = {
  slime_fire: [['t', 'sine', 190, 82, .2, .2], ['n', 'lowpass', 900, 180, .18, .2], ['t', 'sine', 260, 620, .09, .07, .05]],
  slime_hit: [['n', 'lowpass', 1600, 110, .3, .34], ['t', 'sine', 125, 46, .24, .24], ['t', 'sine', 420, 160, .1, .08, .07]],
  shell: [['t', 'triangle', 240, 130, .16, .22], ['t', 'sine', 96, 62, .28, .24], ['n', 'bandpass', 1900, 700, .07, .12]],
  puff_fire: [['n', 'bandpass', 1900, 520, .3, .26], ['t', 'sine', 150, 70, .2, .12]],
  spore_burst: [['n', 'lowpass', 2600, 190, .46, .3], ['t', 'sine', 210, 70, .3, .18], ['t', 'triangle', 640, 900, .34, .035, .06]],
  needle_fire: [['n', 'highpass', 7200, 3200, .07, .16], ['t', 'triangle', 1500, 720, .09, .11]],
  needle_hit: [['n', 'highpass', 5200, 2000, .05, .14], ['t', 'sine', 920, 310, .12, .14]],
  mud_fire: [['t', 'sine', 145, 58, .22, .24], ['n', 'lowpass', 760, 130, .2, .22]],
  mud_hit: [['n', 'lowpass', 950, 80, .34, .4], ['t', 'sine', 90, 38, .3, .28]],
  chomp: [['n', 'bandpass', 3200, 420, .08, .34], ['t', 'square', 120, 62, .11, .1], ['t', 'sine', 80, 36, .26, .3, .03]],
  leap: [['n', 'bandpass', 320, 1700, .2, .6], ['t', 'sine', 170, 330, .14, .08]],
  slash: [['n', 'highpass', 8200, 1900, .14, .24], ['t', 'triangle', 2300, 780, .12, .1, .01]],
  wave: [['n', 'bandpass', 1100, 5200, .2, .18], ['t', 'sine', 980, 1960, .22, .08]],
  hex_fire: [['t', 'sine', 540, 290, .42, .1], ['t', 'sine', 573, 316, .42, .09], ['n', 'bandpass', 2400, 900, .3, .07]],
  hex_hit: [['t', 'triangle', 720, 170, .38, .14], ['t', 'sine', 180, 60, .3, .16]],
  flare: [['t', 'sine', 620, 1850, .3, .1], ['t', 'sine', 1240, 2500, .3, .05, .04], ['n', 'highpass', 9000, 5000, .22, .08, .1]],
  thorn: [['n', 'highpass', 6000, 2600, .05, .18], ['n', 'highpass', 6200, 2800, .05, .14, .07], ['n', 'highpass', 6400, 3000, .05, .12, .14]],
  lash: [['n', 'bandpass', 420, 3200, .2, .24], ['n', 'highpass', 4200, 900, .06, .3, .2], ['t', 'sine', 150, 60, .16, .18, .2]],
  drain: [['t', 'sine', 210, 720, .48, .11], ['n', 'bandpass', 340, 2300, .44, .09], ['t', 'sine', 420, 1440, .48, .04, .05]],
  glob_fire: [['t', 'sine', 280, 92, .16, .24], ['t', 'triangle', 96, 250, .14, .14, .14], ['n', 'lowpass', 1200, 260, .2, .16]],
  glob_hit: [['n', 'lowpass', 2000, 140, .38, .34], ['t', 'sine', 135, 44, .28, .24], ['t', 'sine', 300, 520, .08, .06, .18], ['t', 'sine', 360, 640, .07, .05, .3]],
  wisp_fire: [['t', 'sine', 880, 1330, .5, .12], ['t', 'sine', 1320, 1780, .5, .08, .08], ['n', 'bandpass', 2600, 5200, .4, .09]],
  wisp_hit: [['t', 'sine', 1560, 420, .4, .1], ['t', 'sine', 990, 260, .4, .08, .05]],
  brood: [['t', 'sine', 300, 700, .11, .14], ['t', 'sine', 360, 820, .11, .12, .12], ['t', 'sine', 420, 940, .11, .1, .24], ['t', 'sine', 90, 55, .5, .2]],
  ward: [['t', 'sine', 392, 396, .7, .07], ['t', 'sine', 523, 527, .7, .06, .08], ['t', 'sine', 659, 664, .7, .05, .16]],
  pop: [['t', 'sine', 520, 88, .14, .26], ['n', 'lowpass', 3000, 300, .22, .24]],
  rain: [['n', 'bandpass', 4200, 800, 1.1, .16], ['t', 'sine', 110, 52, .9, .12]],
  // Ambersteppe: warm sun chords, thick honey, glass and horn
  sun_fire: [['t', 'sine', 660, 990, .34, .11], ['t', 'sine', 832, 1248, .34, .08, .04], ['t', 'triangle', 990, 1485, .36, .05, .08], ['n', 'highpass', 5200, 9000, .3, .07]],
  sun_hit: [['t', 'sine', 1320, 880, .42, .13], ['t', 'sine', 1662, 1108, .42, .08, .02], ['t', 'sine', 180, 70, .2, .2], ['n', 'highpass', 8000, 2400, .34, .14]],
  honey_fire: [['t', 'sine', 240, 90, .2, .24], ['t', 'sine', 130, 330, .12, .12, .12], ['n', 'lowpass', 900, 220, .2, .16]],
  honey_splat: [['n', 'lowpass', 1500, 120, .34, .34], ['t', 'sine', 120, 42, .26, .24], ['t', 'sine', 240, 520, .08, .08, .16], ['t', 'sine', 300, 660, .07, .06, .27]],
  // Apothecary's flasks: the glass cracks and shatters, a heavy thump, then thick honey slaps down and drips
  potion_blast: [['n', 'highpass', 9000, 5200, .05, .42], ['t', 'triangle', 3400, 2900, .09, .16], ['t', 'triangle', 2650, 2100, .14, .13, .03], ['t', 'triangle', 4200, 3700, .08, .11, .06], ['n', 'highpass', 7200, 2600, .34, .24, .04],
    ['t', 'sine', 150, 28, .55, .5, .05], ['n', 'lowpass', 2600, 60, .7, .55, .05], ['n', 'bandpass', 1400, 240, .28, .4, .16], ['t', 'sine', 330, 80, .22, .2, .18],
    ['t', 'triangle', 3900, 3500, .1, .06, .3], ['t', 'triangle', 3100, 2800, .12, .05, .42], ['t', 'sine', 260, 620, .08, .13, .5], ['t', 'sine', 220, 540, .08, .11, .66], ['t', 'sine', 300, 700, .07, .08, .84]],
  amber_fire: [['t', 'triangle', 320, 180, .14, .2], ['t', 'sine', 1175, 880, .12, .07], ['n', 'bandpass', 2200, 700, .12, .18]],
  amber_hit: [['t', 'triangle', 1568, 1046, .18, .13], ['t', 'sine', 110, 46, .22, .28], ['n', 'bandpass', 3400, 600, .14, .22]],
  glass: [['t', 'triangle', 2400, 1900, .12, .13], ['t', 'triangle', 3100, 2600, .14, .1, .1], ['n', 'highpass', 6500, 4200, .08, .12, .22], ['t', 'triangle', 2700, 2300, .1, .08, .28]],
  summon: [['t', 'sawtooth', 147, 147, .7, .09], ['t', 'sawtooth', 220, 221, .7, .06, .06], ['t', 'sine', 294, 588, .5, .1, .22], ['t', 'sine', 440, 880, .45, .07, .34], ['n', 'bandpass', 500, 2600, .7, .1]],
  charge: [['n', 'bandpass', 240, 2400, .42, .42], ['t', 'sawtooth', 70, 190, .36, .1]],
  buzz: [['t', 'sawtooth', 190, 230, .55, .045], ['t', 'sawtooth', 197, 238, .55, .045], ['n', 'bandpass', 900, 1500, .5, .05]],
  sip: [['t', 'sine', 260, 720, .14, .16], ['n', 'bandpass', 700, 1900, .12, .09, .03]],
  spit: [['n', 'bandpass', 2600, 500, .16, .32], ['t', 'sine', 420, 120, .16, .18, .02]],
  stomp: [['t', 'sine', 95, 45, .14, .26], ['n', 'lowpass', 600, 120, .1, .16]],
  shine: [['t', 'sine', 1319, 1319, .5, .09], ['t', 'sine', 1661, 1661, .5, .08, .12], ['t', 'sine', 1976, 1976, .55, .08, .24], ['t', 'sine', 2637, 2637, .7, .07, .4], ['t', 'triangle', 660, 1320, .6, .05], ['n', 'highpass', 7000, 11000, .7, .06, .2]],
  gush: [['n', 'bandpass', 260, 1800, .9, .34], ['t', 'sine', 70, 210, .7, .2], ['t', 'sine', 180, 520, .16, .12, .12], ['t', 'sine', 220, 600, .14, .1, .34], ['n', 'lowpass', 2200, 300, .5, .2, .5]]
};
let b2Noise = null;
function b2Sfx(name) {
  if (typeof S === 'undefined' || !S.volume || !window.AudioContext || !B2_SFX[name]) return;
  try {
    ac ??= new AudioContext();
    if (ac.state === 'suspended') ac.resume().catch(() => {});
    const now = ac.currentTime;
    if (!b2Noise) {
      b2Noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
      const d = b2Noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    for (const [kind, shape, from, to, dur, vol, delay = 0] of B2_SFX[name]) {
      const at = now + delay, gain = ac.createGain();
      gain.gain.value = .0001; // silent until its cue starts, so delayed tones don't click
      let src;
      if (kind === 't') {
        src = ac.createOscillator(); src.type = shape;
        src.frequency.setValueAtTime(from, at); src.frequency.exponentialRampToValueAtTime(to, at + dur);
        src.connect(gain);
      } else {
        src = ac.createBufferSource(); src.buffer = b2Noise;
        const f = ac.createBiquadFilter(); f.type = shape; f.Q.value = shape === 'bandpass' ? 1.4 : .7;
        f.frequency.setValueAtTime(from, at); f.frequency.exponentialRampToValueAtTime(to, at + dur);
        src.connect(f); f.connect(gain);
      }
      gain.gain.setValueAtTime(.0001, at);
      gain.gain.exponentialRampToValueAtTime(vol * .8, at + .012);
      gain.gain.exponentialRampToValueAtTime(.0001, at + dur);
      gain.connect(ac.destination);
      src.start(at); src.stop(at + dur + .03);
    }
  } catch {}
}

/* ---------- Shots ---------- */
// look: how it is drawn. col: its light. fire and hit: sounds.
const B2_SHOTS = {
  slime: { col: '#5ef2d0', fire: 'slime_fire', hit: 'slime_hit' },
  sporesac: { col: '#a583ff', fire: 'puff_fire', hit: 'spore_burst' },
  puff: { col: '#b79bff', fire: 'puff_fire', hit: 'spore_burst' },
  needle: { col: '#7dfff0', fire: 'needle_fire', hit: 'needle_hit' },
  mud: { col: '#9a8a4e', fire: 'mud_fire', hit: 'mud_hit' },
  hex: { col: '#c06bff', fire: 'hex_fire', hit: 'hex_hit' },
  flare: { col: '#ff9ee8', fire: 'flare', hit: 'flare' },
  spark: { col: '#d79bff', fire: 'hex_fire', hit: 'needle_hit' },
  thorn: { col: '#63f0a0', fire: 'thorn', hit: 'needle_hit' },
  glob: { col: '#86f03c', fire: 'glob_fire', hit: 'glob_hit' },
  wisp: { col: '#6ff5ee', fire: 'wisp_fire', hit: 'wisp_hit' },
  wave: { col: '#54f7ff', fire: 'wave', hit: 'slash' },
  pod: { col: '#5cf5d0', fire: 'brood', hit: 'pop' },
  pellet: { col: '#54ffe8', fire: 'puff_fire', hit: 'pop' },
  bomb: { col: '#8f7bff', fire: 'puff_fire', hit: 'spore_burst' },
  rain: { col: '#a6f26a', fire: null, hit: 'needle_hit' }
};

function fireBiome2(u, cfg) {
  const [x, y] = origin(u), v = speed(u), a = u.angle * Math.PI / 180, look = B2_SHOTS[cfg.b2], n = cfg.count || 1;
  B.state = S.fx ? 'cast' : 'flight';
  B.elapsed = 0; u.kick = S.fx ? 0 : 1;
  b2Sfx(look.fire);
  if (u.type === 22) B.b2Flash = { u, t: time, col: look.col };
  for (let k = 0; k < n; k++) {
    const spread = n > 1 ? (k - (n - 1) / 2) * (cfg.spread || .055) : 0, sp = n > 1 ? 1 + (k - (n - 1) / 2) * (cfg.powSpread || .03) : 1;
    B.shots.push({
      x, y, vx: v * sp * Math.cos(a + spread) * u.dir, vy: -v * sp * Math.sin(a + spread),
      i: -1, k: -1, rad: cfg.rad || 76, power: u.atk * (cfg.dmgMul || 1), trail: [], age: -k * (cfg.delay ?? .12),
      b2: cfg.b2, col: look.col, scale: cfg.scale || 1, b2Effect: cfg.effect || null, ignoreWind: !!cfg.ignoreWind, lowGrav: !!cfg.lowGrav, bonusCrit: cfg.crit || 0
    });
  }
}

// A soft ribbon along the last places the shot has been
function b2Trail(p, col, width, alpha) {
  const t = p.trail;
  if (t.length < 2) return;
  ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = col;
  for (let i = 1; i < t.length; i++) {
    const f = i / t.length;
    ctx.globalAlpha = f * f * alpha; ctx.lineWidth = width * f;
    ctx.beginPath(); ctx.moveTo(t[i - 1][0], t[i - 1][1]); ctx.lineTo(t[i][0], t[i][1]); ctx.stroke();
  }
  ctx.restore();
}
// A lumpy drop of liquid: dark skin, lit body, wet shine
function b2Blob(rx, ry, dark, body, shine, seed) {
  const path = grow => {
    ctx.beginPath();
    for (let i = 0; i <= 30; i++) {
      const a = i / 30 * Math.PI * 2, w = 1 + .09 * Math.sin(a * 3 + time * 13 + seed) + .05 * Math.sin(a * 5 - time * 9);
      const px = Math.cos(a) * (rx + grow) * w, py = Math.sin(a) * (ry + grow) * w;
      i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.closePath(); ctx.fill();
  };
  ctx.fillStyle = dark; path(2);
  const g = ctx.createRadialGradient(rx * .15, -ry * .35, 1, 0, 0, rx * 1.1);
  g.addColorStop(0, shine); g.addColorStop(.5, body); g.addColorStop(1, dark);
  ctx.fillStyle = g; path(0);
  fxDot(rx * .28, -ry * .4, rx * .16, ry * .12, '#ffffff');
}
// A thin spike that flies point first: needle or thorn
function b2Spike(len, wide, base, mid, tip) {
  const g = ctx.createLinearGradient(-len, 0, len * .55, 0);
  g.addColorStop(0, base); g.addColorStop(.55, mid); g.addColorStop(1, tip);
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(len * .55, 0); ctx.quadraticCurveTo(-len * .1, -wide, -len, -wide * .22); ctx.quadraticCurveTo(-len * .55, 0, -len, wide * .22);
  ctx.quadraticCurveTo(-len * .1, wide, len * .55, 0); ctx.fill();
}

function drawBiome2Projectile(p, ang) {
  const s = p.scale || 1, look = p.b2;
  if (p.age < 0) return true;
  ctx.save();
  if (look === 'needle' || look === 'thorn') {
    const thorn = look === 'thorn';
    b2Trail(p, thorn ? '#7dffb0' : '#a8fff4', thorn ? 5 : 4, .65);
    ctx.translate(p.x, p.y); ctx.rotate(ang);
    light(0, 0, 30 * s, p.col + '66');
    b2Spike(30 * s, (thorn ? 6.5 : 4.2) * s, thorn ? '#1f5b36' : '#1c6f78', thorn ? '#4fd27e' : '#6ff2e6', thorn ? '#e4ffd8' : '#ffffff');
    if (thorn) { ctx.fillStyle = '#2f8a52'; for (const [bx, d] of [[-12, -1], [-4, 1]]) { ctx.beginPath(); ctx.moveTo(bx * s, d * 3 * s); ctx.lineTo((bx - 9) * s, d * 10 * s); ctx.lineTo((bx - 3) * s, d * 2 * s); ctx.fill(); } }
    fxGlint(16 * s, 0, 8 * s, p.col, time * 6);
  } else if (look === 'slime' || look === 'glob' || look === 'mud') {
    const c = look === 'slime' ? ['#0f5f58', '#3fe0bd', '#c8fff0', '#63f2d2'] : look === 'glob' ? ['#27590f', '#72d22c', '#e6ffa8', '#8cf044'] : ['#2d2410', '#6f6030', '#c9b977', '#8d7c42'];
    const speedNow = Math.hypot(p.vx, p.vy), stretch = clamp(speedNow / 1500, 0, .34), r = (look === 'glob' ? 19 : look === 'slime' ? 15 : 14) * s;
    b2Trail(p, c[3], r * .85, .42);
    for (let k = 3; k < p.trail.length; k += 3) { const [tx, ty] = p.trail[k]; fxDot(tx, ty + (p.trail.length - k) * 1.3, r * .18 * k / p.trail.length + 1.5, r * .24 * k / p.trail.length + 2, c[3]); }
    ctx.translate(p.x, p.y);
    light(0, 0, r * 2.6, p.col + (look === 'mud' ? '2e' : '55'));
    ctx.rotate(ang);
    b2Blob(r * (1 + stretch), r * (1 - stretch * .55), c[0], c[1], c[2], p.x * .01);
    if (look === 'glob') for (let k = 0; k < 3; k++) fxBubble(Math.sin(time * 9 + k * 2.3) * r * .45, Math.cos(time * 7 + k * 2) * r * .35, r * .2, '#eaffb0');
    if (look === 'mud') for (const [mx, my] of [[-5, -4], [4, 5], [-2, 6]]) fxDot(mx * s, my * s, 2.6, 2.2, '#2a200c');
  } else if (look === 'sporesac' || look === 'puff' || look === 'bomb' || look === 'pellet' || look === 'pod') {
    const r = { sporesac: 17, puff: 10, bomb: 18, pellet: 9, pod: 11 }[look] * s;
    const c = look === 'pellet' || look === 'pod' ? ['#0d5a55', '#35d8c4', '#d6fff8'] : look === 'bomb' ? ['#2c1d5e', '#7d5ce8', '#e2d8ff'] : ['#35205f', '#8d63d8', '#ece0ff'];
    for (let k = 2; k < p.trail.length; k += 2) { const [tx, ty] = p.trail[k], f = k / p.trail.length; ctx.globalAlpha = f * .5; fxPuff(tx + Math.sin(time * 8 + k) * 4, ty + Math.cos(time * 7 + k) * 4, r * f, r * f * .85, c[1], 0, k); }
    ctx.globalAlpha = 1;
    ctx.translate(p.x, p.y);
    light(0, 0, r * 3, p.col + '55');
    ctx.rotate((p.age || 0) * (p.vx >= 0 ? 7 : -7));
    b2Blob(r, r * .94, c[0], c[1], c[2], p.y * .01);
    for (let k = 0; k < (look === 'pellet' ? 3 : 6); k++) { const a = k * 1.9 + .6, d = r * (.3 + .4 * (k % 2)); fxDot(Math.cos(a) * d, Math.sin(a) * d, r * .14, r * .14, look === 'bomb' ? '#8ffff0' : '#e9fbff'); }
    if (look === 'sporesac' || look === 'bomb') { ctx.strokeStyle = look === 'bomb' ? '#8ffff0' : '#c9a8ff'; ctx.lineWidth = 2; ctx.globalAlpha = .55; fxArc(0, 0, r + 6, time * 5, time * 5 + 2.4); fxArc(0, 0, r + 6, time * 5 + Math.PI, time * 5 + Math.PI + 2.4); }
    if (look === 'pod') { ctx.fillStyle = '#2aa894'; ctx.beginPath(); ctx.ellipse(0, -r * .55, r * 1.05, r * .55, 0, Math.PI, 0); ctx.fill(); }
  } else if (look === 'hex' || look === 'spark') {
    const r = (look === 'hex' ? 14 : 9) * s;
    b2Trail(p, '#b061ff', r * 1.1, .55);
    ctx.translate(p.x, p.y);
    light(0, 0, r * 4.2, '#b86bff77');
    fxDot(0, 0, r * 1.05, r * 1.05, '#9a4dff');
    fxDot(0, 0, r * .55, r * .55, look === 'hex' ? '#2a0a45' : '#ffffff');
    ctx.strokeStyle = '#e6c2ff'; ctx.lineWidth = 2;
    if (look === 'hex') { fxRing(0, 0, r * 1.45, r * .55, time * 4); fxRing(0, 0, r * 1.45, r * .55, -time * 4 + 1.6); }
    for (let k = 0; k < 4; k++) { const a = time * 9 + k * 1.57; fxGlint(Math.cos(a) * r * 1.5, Math.sin(a) * r * 1.2, 4.5, '#e8ccff', a); }
  } else if (look === 'flare') {
    b2Trail(p, '#ffb0ee', 13, .55);
    ctx.translate(p.x, p.y);
    light(0, 0, 96, '#ff9ee866');
    fxDot(0, 0, 16 * s, 16 * s, '#ff8fe0'); fxDot(0, 0, 8 * s, 8 * s, '#fff6c8');
    fxGlint(0, 0, 34 * s, '#ffd9f6', time * 3); fxGlint(0, 0, 22 * s, '#ffe7a0', -time * 5);
  } else if (look === 'wisp') {
    for (let k = 2; k < p.trail.length; k += 2) { const [tx, ty] = p.trail[k], f = k / p.trail.length; ctx.globalAlpha = f * .42; fxPuff(tx, ty + Math.sin(time * 10 + k) * 6, 13 * f, 10 * f, '#4fd8d2', 0, k); }
    ctx.globalAlpha = 1;
    ctx.translate(p.x, p.y);
    light(0, 0, 74, '#5ff5ee77');
    fxDot(0, 0, 14 * s, 14 * s, '#41d9d2'); fxDot(2, -2, 7 * s, 7 * s, '#eaffff');
    ctx.strokeStyle = '#bffffb'; ctx.lineWidth = 1.8; fxArc(0, 0, 18 * s, time * 7, time * 7 + 2.2); fxArc(0, 0, 22 * s, -time * 5, -time * 5 + 1.6);
    for (let k = 0; k < 2; k++) { const a = time * 8 + k * Math.PI; fxDot(Math.cos(a) * 24, Math.sin(a) * 9, 3, 3, '#d8fffc'); }
  } else if (look === 'wave') {
    ctx.translate(p.x, p.y); ctx.rotate(ang);
    light(0, 0, 80, '#54f7ff55');
    for (const [dx, r, w, a] of [[-24, 24, 3, .35], [-11, 29, 5, .6], [3, 34, 8, 1]]) { ctx.globalAlpha = a; ctx.strokeStyle = w > 6 ? '#8dfcff' : '#2fbfe0'; ctx.lineWidth = w * s; fxArc(dx - r * .5, 0, r * s, -1.15, 1.15); }
  } else if (look === 'rain') {
    // a falling drop of venom: bright bead with a fading streak behind it
    ctx.translate(p.x, p.y); ctx.rotate(ang);
    light(0, 0, 30, '#a6f26a55');
    const g = ctx.createLinearGradient(-34, 0, 4, 0);
    g.addColorStop(0, '#b79bff00'); g.addColorStop(.5, '#7fd04a99'); g.addColorStop(1, '#d8ff9a');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(-34, 0); ctx.quadraticCurveTo(-6, -3.4, 2, -5.6); ctx.arc(2, 0, 5.6, -Math.PI / 2, Math.PI / 2); ctx.quadraticCurveTo(-6, 3.4, -34, 0); ctx.fill();
    fxDot(4, -1.6, 2, 1.6, '#f6ffe0');
  }
  ctx.restore();
  return true;
}

// The splash where a shot lands, in place of the fiery burst other shots make
function onBiome2Splash(p) {
  const { x, y } = p, look = B2_SHOTS[p.b2], col = look.col, wet = p.b2 === 'slime' || p.b2 === 'glob' || p.b2 === 'mud';
  b2Sfx(look.hit);
  B.b2Splats ??= [];
  B.b2Splats.push({ x, y, col, life: wet ? .9 : .6, max: wet ? .9 : .6, kind: wet ? 'wet' : 'dust', r: clamp((p.rad || 76) * .62, 26, 70), seed: Math.random() * 9 });
  burst(x, y, col, wet ? 16 : 12);
  burst(x, y, '#ffffff', 5);
  B.shake = S.fx ? Math.min(B.shake || 0, 4) + (p.rad > 90 ? 5 : 2) : 0;
}

// What a landed shot leaves behind or does to whoever it caught
function onBiome2Blast(p) {
  const eff = p.b2Effect, src = actor(), x = p.x, y = p.y;
  // a siphon needle that finds flesh feeds whoever on its side is weakest
  if (p.drain && enemies(src).some(v => distToUnitBody(v, x, y) <= (p.rad || 76) + 46)) {
    const friend = alive().filter(a => a.team === src.team && a.hp < a.max).sort((a, b) => a.hp / a.max - b.hp / b.max)[0];
    if (friend) { b2Sfx('drain'); heal(friend, Math.max(3, Math.round(p.power * p.drain))); }
  }
  if (!eff) return;
  if (eff === 'mire') addB2Zone('mire', x, 108, 3);
  else if (eff === 'patch') addB2Zone('mire', x, 66, 2);
  else if (eff === 'cloud') addB2Zone('spore', x, 92, 3);
  for (const v of enemies(src)) {
    if (distToUnitBody(v, x, y) > (p.rad || 76) + 46) continue;
    const dot = Math.max(7, Math.round(src.atk * .18));
    if (eff === 'poison' || eff === 'cloud') { v.poison = Math.max(v.poison || 0, 2); v.dot = Math.max(v.dot || 0, dot); v.scorch = 0; label(v, 'Poisoned!', '#b6ff7a'); }
    else if (eff === 'slime') { v.slimed = 1; label(v, 'Slimed!', '#6ff2d2'); }
    else if (eff === 'wither') { v.wither = 2; label(v, 'Withered!', '#d08aff'); }
    else if (eff === 'dazzle') { v.moonDust = Math.max(v.moonDust || 0, 1); label(v, 'Dazzled!', '#ffc2f0'); }
    else if (eff === 'blind') { v.windCurse = 1; v.at += 40; label(v, 'Wisp-blind!', '#8ffcf4'); }
    else if (eff === 'mark') { v.sporeMark = 2; label(v, 'Spore Mark!', '#7ff6ff'); }
  }
}

/* ---------- Ground hazards ---------- */
function addB2Zone(type, x, rad, turns) {
  B.b2Zones ??= [];
  const near = B.b2Zones.find(z => z.type === type && Math.abs(z.x - x) < rad * .6);
  if (near) { near.turns = Math.max(near.turns, turns); near.rad = Math.max(near.rad, rad); return; }
  B.b2Zones.push({ type, x, rad, turns, born: time });
  if (B.b2Zones.length > 3) B.b2Zones.shift();
}
const isInMire = x => !!(B && B.b2Zones && B.b2Zones.some(z => z.type === 'mire' && Math.abs(x - z.x) < z.rad));

/* ---------- Turn rules ---------- */
// At the start of a unit's turn (skill waits are already counted down by onBiome1TurnStart)
function onBiome2TurnStart(u) {
  if (u.shellTurns > 0 && --u.shellTurns === 0) u._curled = false;
  if (!u.npc && B.b2Zones && B.b2Zones.length) {
    const here = B.b2Zones.filter(z => Math.abs(u.x - z.x) < z.rad);
    for (const z of B.b2Zones) z.turns--;
    B.b2Zones = B.b2Zones.filter(z => z.turns > 0);
    const hurt = Math.max(6, Math.round(6 + (stage % 13) * 1.1));
    if (here.some(z => z.type === 'mire')) { b2Sfx('glob_hit'); damage(u, hurt, null); label(u, 'Corrosive mire', '#9cf04a'); }
    if (here.some(z => z.type === 'spore') && u.hp > 0) { b2Sfx('spore_burst'); u.poison = Math.max(u.poison || 0, 1); u.dot = Math.max(u.dot || 0, hurt); label(u, 'Spore cloud', '#c0a0ff'); }
  }
  // Sporelings hop closer on their own turn
  if (u.type === 33 && u.npc && u.hp > 0) {
    const hero = closest(u);
    if (hero && Math.abs(hero.x - u.x) > 230) u._walkTargetX = clamp(u.x + Math.sign(hero.x - u.x) * 110, 95, worldW() - 95);
  }
}
// After the wind for this turn is rolled
function onBiomeWind(u) {
  if (u.windCurse > 0) {
    u.windCurse--;
    B.wind = (Math.random() < .5 ? -1 : 1) * Math.round(120 + Math.random() * 60);
    label(u, 'Cursed wind!', '#8ffcf4');
  }
}
// At the end of a unit's turn: what only lasts through that one turn
function onBiomeTurnEnd(u) {
  if (u.snared > 0) u.snared--;
  if (u.moonDust > 0) u.moonDust--;
  if (u.slimed > 0) u.slimed--;
  if (u.sporeMark > 0) u.sporeMark--;
}

function onBiome2DamageMod(v, d, attacker) {
  if (v.shellTurns > 0) d *= .6;
  if (v.sporeMark > 0 && attacker && attacker.npc) { d *= 1.3; v.sporeMark = 0; label(v, 'Mark bursts!', '#7ff6ff'); }
  if (v.type === 25 && attacker && !attacker.npc && Math.abs(B.wind) >= 40 && Math.random() < .4) { d *= .5; label(v, 'Wind-dodge!', '#8ffcf4'); }
  return d;
}
// The shelled snail spits slime back at whoever struck it
function onBiome2PostDamage(v, dealt, attacker) {
  if (!(v.shellTurns > 0) || v.hp <= 0 || !attacker || attacker === v || attacker.npc || !(dealt > 0) || v._countered === B.turn) return;
  v._countered = B.turn;
  attacker.slimed = 2;
  const [cx, cy] = unitCenter(attacker);
  onBiome2Splash({ x: cx, y: cy, b2: 'slime', rad: 70 });
  damage(attacker, Math.max(6, Math.round(v.atk * .3)), null);
  label(attacker, 'Counter-slime!', '#6ff2d2');
}
// A Sporeling Puff bursts into poison when it dies
function onBiome2Death(v) {
  if (v.type !== 33) return;
  const [cx, cy] = unitCenter(v);
  b2Sfx('pop');
  burst(cx, cy, '#54ffe8', 30); burst(cx, cy, '#b79bff', 20);
  B.b2Splats ??= [];
  B.b2Splats.push({ x: cx, y: cy, col: '#54ffe8', life: .9, max: .9, kind: 'dust', r: 90, seed: v.i });
  for (const h of enemies(v)) {
    if (Math.hypot(h.x - v.x, h.y - v.y) > 170) continue;
    h.poison = Math.max(h.poison || 0, 2); h.dot = Math.max(h.dot || 0, Math.max(6, Math.round(v.atk * .3)));
    label(h, 'Poison burst!', '#8ffcf4');
  }
}

/* ---------- Choosing a skill ---------- */
function planBiome2Intent(u) {
  u._b1Cd ??= {};
  const cd = u._b1Cd, hero = closest(u), dist = hero ? Math.abs(hero.x - u.x) : 600, hp = u.hp / Math.max(1, u.max), ready = k => (cd[k] || 0) <= 0;
  let b2Skill, kind = 'attack', txt = 'ATTACK', col = '#ff9a76';
  const pick = (s, t, c, k = 'heavy') => { b2Skill = s; txt = t; col = c; kind = k; };
  const allies = alive().filter(v => v.team === u.team);
  switch (u.type) {
    case 23:
      if (ready('shell') && !(u.shellTurns > 0) && (hp < .8 || (B.turn >= 4 && Math.random() < .35))) pick('shell', '🛡 SHELL RETREAT', '#6ff2d2', 'buff');
      else pick('slime', '💧 SLIME SPIT', '#5ef2d0', 'attack');
      break;
    case 24:
      if (ready('sac')) pick('sac', '☁ SPORE SAC', '#a583ff');
      else pick('puff', 'SPORE PUFF', '#b79bff', 'attack');
      break;
    case 25:
      if (ready('twin')) pick('twin', '✦ TWIN STRAFE', '#7dfff0');
      else pick('needle', 'TAIL NEEDLE', '#7dfff0', 'attack');
      break;
    case 26:
      if (ready('lunge') && !(u.snared > 0)) pick('lunge', '⚔ MIRE LUNGE', '#d9b25c');
      else pick('mud', 'MUD SHOT', '#c9b36a', 'attack');
      break;
    case 27:
      if (ready('wither') && !(hero && hero.wither > 0)) pick('wither', '☠ WITHER HEX', '#c06bff');
      else if (ready('flare')) pick('flare', '✦ BOG FLARE', '#ff9ee8');
      else pick('spark', 'LANTERN SPARK', '#d79bff', 'attack');
      break;
    case 28:
      if (ready('lash') && !(u.snared > 0)) pick('lash', '〰 SIPHON LASH', '#63f0a0');
      else pick('thorns', 'NEEDLE SPRAY', '#8ff5b4', 'attack');
      break;
    case 29:
      if (!u._darterCalled && B.turn >= 3) pick('call', '✦ BOG CALL', '#c6ff6a', 'ult');
      else if (ready('mire')) pick('mire', '☣ MIRE BOIL', '#86f03c');
      else pick('gulp', 'BOG GULP', '#a2f060', 'attack');
      break;
    case 30:
      if (ready('blind')) pick('blind', '◎ MARSH BLIND', '#6ff5ee');
      else pick('wisp', 'WISP ORB', '#9ffcf6', 'attack');
      break;
    case 31:
      if (ready('leap') && !(u.snared > 0)) pick('leap', '⚔ SCYTHE LEAP', '#54f7ff', 'ult');
      else pick('wave', 'SCYTHE WAVE', '#8dfcff', 'attack');
      break;
    case 32:
      if (ready('brood') && activeSummonCount(u, 33) < 2) pick('brood', '✿ BROOD PODS', '#7dffc8', 'ult');
      else if (ready('ward') && allies.some(a => !(a.shield > 0))) pick('ward', '🛡 SPORE WARD', '#5cf5e8', 'buff');
      else pick('pods', 'POD VOLLEY', '#8ff5d8', 'attack');
      break;
    case 33:
      if (dist < 320 && !(u.snared > 0)) pick('hop', '⚔ PUFF BITE', '#54ffe8');
      else pick('pellet', 'SPORE SPIT', '#8ffcee', 'attack');
      break;
    default: { // the Sovereign
      const low = u.hp < u.max * .5;
      u._bossTurn = (u._bossTurn || 0) + 1;
      if (low && !u._bloomed) pick('overbloom', '☣ BIOLUME OVERBLOOM', '#a6f26a', 'ult');
      else if (ready('brood') && activeSummonCount(u, 33) < (low ? 2 : 1) && B.turn >= 2) pick('boss_brood', '✿ SPORELING CALL', '#7dffc8', 'ult');
      else if (ready('quake') && u.sp >= costSkill(12) && (u.rage >= 100 || u._bossTurn % 3 === 0)) pick('quake', '🌊 ROOT-QUAKE', '#7cffd4', 'ult');
      else if (low && ready('rain')) pick('rain', '☂ TOXIC RAIN', '#a6f26a');
      else pick('barrage', '🍄 SPORE BARRAGE', '#4ef2d8');
    }
  }
  u._castSlot = b2Skill === 'quake' || b2Skill === 'overbloom' ? 'attack2' : 'attack';
  B.aiIntent = { chosen: -1, b2Skill, kind, txt, col, t: 0 };
  if (u.type === 22) { u._bossAnimT = .001; u._bossAnimDur = u._castSlot === 'attack2' ? 1.9 : 1.8; }
  chime('telegraph');
}

// the view takes in the Sovereign and her mark while she winds up, casts and summons
function b2Camera() {
  if (!B) return null;
  const a = B.b1Act, u = B.state === 'b1act' && a && a.kind === 'b2_summon' ? a.u : (B.state === 'ready' && B.aiIntent || B.state === 'cast') ? actor() : null;
  if (!u || u.type !== 22) return null;
  const hero = closest(u);
  if (!hero) return null;
  return { x: (u.x + hero.x) / 2, zoom: clamp(1280 / (Math.abs(hero.x - u.x) + 620), 0.68, 0.95) };
}

/* ---------- Doing it ---------- */
function b2Rest(hold) { B.state = 'wait'; B.elapsed = 0; B.waitHold = hold; }
function b2Aim(u, hero, angles, extra) { solveBallisticAi(u, hero, { angles, ...extra }); }

function b2ToxicRain(u, hero, n) {
  b2Sfx('rain');
  B.state = 'flight'; B.elapsed = 0;
  for (let k = 0; k < n; k++) {
    const x = clamp(hero.x + (k - (n - 1) / 2) * 62 + (Math.random() - .5) * 30, 30, worldW() - 30);
    B.shots.push({ x, y: floorAt(x) - 520 - Math.random() * 60, vx: (Math.random() - .5) * 20, vy: 190, i: -1, k: -1, rad: 52, power: u.atk * .34, trail: [], age: -k * .11, b2: 'rain', col: B2_SHOTS.rain.col, scale: 1, b2Effect: k % 3 === 0 ? 'poison' : null, ignoreWind: true });
  }
}

function b2Summon(u, type, count, hold, shout) {
  B.b1Act = { kind: 'b2_summon', u, type, count, t: 0, dur: hold, done: false, shout };
  B.state = 'b1act'; B.elapsed = 0;
  u.kick = 1;
  b2Sfx('brood');
}

function executeBiome2Skill(u, it) {
  const cd = (u._b1Cd ??= {}), hero = closest(u);
  if (!hero) return false;
  u.dir = hero.x >= u.x ? 1 : -1;
  switch (it.b2Skill) {
    case 'shell':
      cd.shell = 4; u.shellTurns = 1; u._curled = true; u._curlSpin = 0;
      u.shield = Math.max(u.shield || 0, Math.round(u.max * .14));
      b2Sfx('shell'); burst(u.x, u.y - 50, '#6ff2d2', 22); label(u, 'Shell Retreat!', '#8ffce8', true);
      b2Rest(.8); return true;
    case 'slime': b2Aim(u, hero, [34, 42, 28, 50]); fireBiome2(u, { b2: 'slime', dmgMul: 1.08, rad: 76, effect: 'slime' }); return true;
    case 'sac': cd.sac = 3; b2Aim(u, hero, [58, 66, 52, 72]); fireBiome2(u, { b2: 'sporesac', scale: 1.15, dmgMul: .95, rad: 90, effect: 'cloud' }); return true;
    case 'puff': b2Aim(u, hero, [50, 58, 42]); fireBiome2(u, { b2: 'puff', dmgMul: 1.05, rad: 74, effect: 'poison' }); return true;
    case 'twin': cd.twin = 3; b2Aim(u, hero, [22, 30, 14, 38], { ignoreWind: true }); fireBiome2(u, { b2: 'needle', count: 2, delay: .2, spread: .045, dmgMul: .68, rad: 46, ignoreWind: true }); u.kick = 1.4; return true;
    case 'needle': b2Aim(u, hero, [22, 30, 14, 38], { ignoreWind: true }); fireBiome2(u, { b2: 'needle', scale: 1.15, dmgMul: 1.05, rad: 52, ignoreWind: true }); return true;
    case 'mud': b2Aim(u, hero, [38, 46, 32, 56]); fireBiome2(u, { b2: 'mud', dmgMul: 1.1, rad: 80 }); return true;
    case 'lunge':
      cd.lunge = 4;
      b2Leap(u, hero, { height: 46, gap: 74, dmgMul: 1.36, crit: 0, style: 'ram' });
      return true;
    case 'wither': cd.wither = 3; b2Aim(u, hero, [36, 44, 28, 52]); fireBiome2(u, { b2: 'hex', dmgMul: 1, rad: 78, effect: 'wither' }); return true;
    case 'flare': cd.flare = 4; b2Aim(u, hero, [46, 54, 38, 62]); fireBiome2(u, { b2: 'flare', dmgMul: .95, rad: 100, effect: 'dazzle' }); return true;
    case 'spark': b2Aim(u, hero, [30, 40, 22, 50]); fireBiome2(u, { b2: 'spark', scale: 1.15, dmgMul: 1.06, rad: 64 }); return true;
    case 'thorns': b2Aim(u, hero, [26, 34, 42, 18]); fireBiome2(u, { b2: 'thorn', count: 3, delay: .09, spread: .06, dmgMul: .46, rad: 44 }); B.shots.slice(-3).forEach(p => p.drain = .4); return true;
    case 'lash': {
      cd.lash = 3; u.kick = 1;
      const side = u.x >= hero.x ? 1 : -1, far = Math.abs(hero.x - u.x) > 700;
      B.b1Act = { kind: 'b2_lash', u, target: hero, t: 0, hit: false, side, phase: far ? 'near' : 'whip', moved: far, homeX: u.x, stopX: far ? clamp(hero.x + side * 520, 60, worldW() - 60) : u.x };
      B.state = 'b1act'; B.elapsed = 0; b2Sfx(far ? 'leap' : 'lash'); label(u, 'Siphon Lash!', '#8ff5b4', true);
      return true;
    }
    case 'call':
      u._darterCalled = true;
      b2Summon(u, 25, 1, .95, 'The Toadbug calls a Glimmerdarter!');
      return true;
    case 'mire': cd.mire = 3; b2Aim(u, hero, [54, 62, 46, 68]); fireBiome2(u, { b2: 'glob', scale: 1.3, dmgMul: 1.08, rad: 92, effect: 'mire' }); return true;
    case 'gulp': b2Aim(u, hero, [42, 50, 34, 58]); fireBiome2(u, { b2: 'glob', dmgMul: 1.05, rad: 76, effect: 'patch' }); return true;
    case 'blind': cd.blind = 4; b2Aim(u, hero, [30, 40, 22, 50], { ignoreWind: true }); fireBiome2(u, { b2: 'wisp', scale: 1.25, dmgMul: .82, rad: 82, effect: 'blind', ignoreWind: true }); return true;
    case 'wisp': b2Aim(u, hero, [28, 38, 20, 48]); fireBiome2(u, { b2: 'wisp', dmgMul: 1.02, rad: 66 }); return true;
    case 'leap':
      cd.leap = 3;
      b2Leap(u, hero, { height: 150, gap: 70, dmgMul: 1.2, crit: .5, style: 'slash' });
      return true;
    case 'wave': b2Aim(u, hero, [16, 24, 32, 10], { ignoreWind: true, grav: 180 }); fireBiome2(u, { b2: 'wave', dmgMul: 1.02, rad: 62, ignoreWind: true, lowGrav: true, crit: .2, effect: (cd.mark || 0) <= 0 ? 'mark' : null }); if ((cd.mark || 0) <= 0) cd.mark = 3; return true;
    case 'brood':
      cd.brood = 4;
      b2Summon(u, 33, Math.max(1, 2 - activeSummonCount(u, 33)), .9, 'Sporelings tumble from the pods!');
      return true;
    case 'ward':
      cd.ward = 4; u.kick = 1; b2Sfx('ward');
      for (const a of alive()) if (a.team === u.team && Math.abs(a.x - u.x) < 620) {
        a.shield = Math.max(a.shield || 0, Math.round(a.max * .12));
        const [cx, cy] = unitCenter(a);
        burst(cx, cy, '#5cf5e8', 16); B.fx.push({ ring: 78, life: .5, max: .5, x: cx, y: cy, col: '#5cf5e8', vx: 0, vy: 0 });
        label(a, 'Spore Ward!', '#8ffcee');
      }
      b2Rest(.85); return true;
    case 'pods': b2Aim(u, hero, [52, 60, 44]); fireBiome2(u, { b2: 'pod', count: 3, delay: .11, spread: .07, powSpread: .045, dmgMul: .46, rad: 58 }); return true;
    case 'hop':
      b2Leap(u, hero, { height: 80, gap: 52, dmgMul: 1.1, crit: 0, style: 'bite' });
      return true;
    case 'pellet': b2Aim(u, hero, [40, 50, 32]); fireBiome2(u, { b2: 'pellet', dmgMul: 1, rad: 62 }); return true;
    case 'barrage': b2Aim(u, hero, [50, 58, 42, 64]); fireBiome2(u, { b2: 'bomb', count: 3, delay: .16, spread: .06, powSpread: .05, dmgMul: .52, rad: 80, effect: 'poison' }); return true;
    case 'rain': cd.rain = 3; b2ToxicRain(u, hero, 6); return true;
    case 'overbloom':
      u._bloomed = true; cd.rain = 3;
      u.shield = Math.max(u.shield || 0, Math.round(u.max * .14));
      B.b2Bloom = { u, t: 0 };
      b2Sfx('ward'); burst(u.x, u.y - 120, '#a6f26a', 46); toast('Biolume Overbloom!'); label(u, 'Overbloom!', '#c6ff8a', true);
      b2ToxicRain(u, hero, 8);
      return true;
    case 'boss_brood':
      cd.brood = 4;
      b2Summon(u, 33, 1 + (u.hp < u.max * .5 ? 1 : 0), 1.0, 'The Sovereign calls its Sporelings!');
      return true;
    case 'quake':
      // its own wait, and it spends the rage, so it cannot be cast turn after turn
      cd.quake = 3; u.rage = 0;
      B.chosen = 12;
      solveBallisticAi(u, hero, { angles: [38, 46, 32, 54] });
      chime('boss2_slam');
      launch();
      return true;
  }
  return false;
}

/* ---------- Moves that take a moment ---------- */
// An arc from one spot to another; true once it has landed
function b2Hop(u, from, to, t, air, height) {
  const p = clamp(t / air, 0, 1), s = p * p * (3 - 2 * p);
  u.x = from + (to - from) * s;
  u.y = floorAt(from) + (floorAt(to) - floorAt(from)) * s;
  u._jumpY = Math.sin(Math.PI * p) * height;
  if (p >= 1) { u._jumpY = 0; u.y = floorAt(u.x); }
  return p >= 1;
}
function b2Leap(u, target, o) {
  const side = u.x >= target.x ? 1 : -1;
  B.b1Act = { kind: 'b2_leap', u, target, o, side, phase: 'crouch', t: 0, homeX: u.x, stopX: clamp(target.x + side * o.gap, 60, worldW() - 60), hit: false };
  B.state = 'b1act'; B.elapsed = 0;
  label(u, o.style === 'ram' ? 'Mire Lunge!' : o.style === 'slash' ? 'Scythe Leap!' : 'Puff Bite!', o.style === 'ram' ? '#e8c470' : '#7ff6ff', true);
}
function b2Strike(u, target, o) {
  const crit = Math.random() < o.crit, defEff = target.wither > 0 ? target.def * .75 : target.def;
  damage(target, Math.max(10, Math.round(mitigateDef(u.atk * o.dmgMul * (crit ? 1.6 : 1), defEff))), u, { crit });
  const [cx, cy] = unitCenter(target);
  B.shake = S.fx ? (o.style === 'bite' ? 6 : 14) : 0;
  triggerHitstop(o.style === 'bite' ? 30 : 56);
  if (o.style === 'ram') {
    b2Sfx('chomp'); burst(cx, cy, '#d9c27a', 26);
    B.b2Splats ??= []; B.b2Splats.push({ x: target.x, y: floorAt(target.x), col: '#8d7c42', life: 1, max: 1, kind: 'wet', r: 74, seed: u.i });
    const push = clamp(target.x - (u.x >= target.x ? 1 : -1) * 70, 40, worldW() - 40);
    if (!isLavaAt(push)) target._slide = (target.x - push), target.x = push;
    if (!B.immovable) deformTerrain(target.x, 96, 34, 'char');
    label(target, 'Dragged under!', '#e8c470', true);
  } else if (o.style === 'slash') {
    b2Sfx('slash'); burst(cx, cy, '#7ff6ff', 22);
    B.b2Splats ??= []; B.b2Splats.push({ x: cx, y: cy, col: '#8dfcff', life: .42, max: .42, kind: 'cut', r: 66, seed: u.dir });
    if (target.hp > 0) { target.sporeMark = 2; label(target, 'Spore Mark!', '#7ff6ff'); }
  } else {
    b2Sfx('chomp'); burst(cx, cy, '#54ffe8', 14);
  }
}

function stepBiome2Act(act, dt) {
  const u = act.u;
  if (act.kind === 'b2_leap') {
    const o = act.o, far = Math.abs(act.stopX - (act.phase === 'back' ? act.homeX : act.fromX ?? act.homeX)), air = clamp(far / 1900, o.style === 'slash' ? .46 : .34, .8);
    B.watch += (clamp((u.x + act.target.x) / 2, 180, worldW() - 180) - B.watch) * Math.min(1, dt * 6);
    if (act.phase === 'crouch') {
      if (act.t < .24) return;
      act.fromX = u.x; act.t = 0;
      // the blade mantis runs up first and only leaps when it is close
      const runX = clamp(act.target.x + act.side * 250, 60, worldW() - 60);
      if (o.style === 'slash' && (u.x - runX) * act.side > 90) { act.phase = 'run'; act.runX = runX; b2Sfx('charge'); }
      else { act.phase = 'go'; b2Sfx('leap'); }
    } else if (act.phase === 'run') {
      const dx = act.runX - u.x, stepX = Math.min(Math.abs(dx), (380 + Math.min(1, act.t / .35) * 420) * dt);
      u.x += Math.sign(dx) * stepX; u.y = floorAt(u.x); u._walking = true; u.moving = 1; u.dir = act.side > 0 ? -1 : 1;
      if (rand() < dt * 34) spawnSmoke(u.x, u.y - 8, -Math.sign(dx) * 70, -30, 13, 'rgba(120,150,140,0.5)', .4, 1.4);
      if (Math.abs(act.runX - u.x) < 4 || act.t > 3) { u._walking = false; act.fromX = u.x; act.phase = 'go'; act.t = 0; b2Sfx('leap'); }
    } else if (act.phase === 'go' || act.phase === 'back') {
      const go = act.phase === 'go';
      const landed = b2Hop(u, go ? act.fromX : act.stopX, go ? act.stopX : act.homeX, act.t, air, o.height + far * .05);
      u.dir = act.side > 0 ? -1 : 1;
      if (go && act.t > air * .84 && !act.hit) { act.hit = true; if (act.target.hp > 0) b2Strike(u, act.target, o); }
      if (landed) {
        if (go) { act.phase = 'hold'; act.t = 0; }
        else { B.b1Act = null; b2Rest(.35); }
      }
    } else if (act.phase === 'hold' && act.t >= .3) { act.phase = 'back'; act.t = 0; }
    return;
  }
  if (act.kind === 'b2_lash') {
    B.watch += (clamp((u.x + act.target.x) / 2, 180, worldW() - 180) - B.watch) * Math.min(1, dt * 5);
    if (act.phase === 'near') {
      if (b2Hop(u, act.homeX, act.stopX, act.t, .5, 80)) { act.phase = 'whip'; act.t = 0; b2Sfx('lash'); }
      return;
    }
    if (act.phase === 'back') {
      if (b2Hop(u, act.stopX, act.homeX, act.t, .5, 80)) { B.b1Act = null; b2Rest(.35); }
      return;
    }
    if (act.t >= .34 && !act.hit && act.target.hp > 0) {
      act.hit = true;
      const defEff = act.target.wither > 0 ? act.target.def * .75 : act.target.def, dealt = Math.max(8, Math.round(mitigateDef(u.atk * 1.14, defEff)));
      damage(act.target, dealt, u);
      const [cx, cy] = unitCenter(act.target);
      burst(cx, cy, '#63f0a0', 20);
      B.b2Splats ??= []; B.b2Splats.push({ x: cx, y: cy, col: '#63f0a0', life: .5, max: .5, kind: 'dust', r: 48, seed: u.i });
      const friend = alive().filter(a => a.team === u.team).sort((a, b) => a.hp / a.max - b.hp / b.max)[0] || u;
      if (friend.hp < friend.max) {
        b2Sfx('drain');
        heal(friend, Math.max(6, Math.round(dealt * .7)));
        if (friend !== u) { const [ax, ay] = unitCenter(u), [bx, by] = unitCenter(friend); (B.b2Splats ??= []).push({ x: ax, y: ay, x2: bx, y2: by, col: '#8ff5b4', life: .7, max: .7, kind: 'thread', r: 0, seed: 1 }); }
      }
    }
    if (act.t >= .8) {
      if (act.moved) { act.phase = 'back'; act.t = 0; b2Sfx('leap'); }
      else { B.b1Act = null; b2Rest(.35); }
    }
    return;
  }
  if (act.kind === 'b2_summon') {
    B.watch += (u.x - B.watch) * Math.min(1, dt * 5);
    if (!act.done && act.t >= act.dur * .5) {
      act.done = true;
      for (let k = 0; k < act.count; k++) {
        const m = spawnBiome1Summon(u, act.type, u.x + u.dir * (110 + k * 85));
        if (m) { m.dir = u.dir; m._jumpY = 150; (B.b2Arrivals ??= []).push({ m, t: time }); }
      }
      toast(act.shout);
    }
    if (act.t >= act.dur) { B.b1Act = null; b2Rest(.35); }
  }
}

/* ---------- Drawn over the battlefield ---------- */
// Hazards on the ground, splashes, the siphon's lash and the summoning rings
function drawBiome2Overlay(t) {
  for (const z of B.b2Zones || []) {
    ctx.save();
    const grow = clamp((time - z.born) * 3, .25, 1), rad = z.rad * grow;
    if (z.type === 'mire') {
      // a lumpy, glossy slick: many overlapping puddles merged into one shape, lying along the ground
      const at = x => floorAt(clamp(x, 2, worldW() - 2)), n = 13, blobs = [];
      for (let k = 0; k < n; k++) {
        const f = k / (n - 1) * 2 - 1, h = Math.abs(Math.sin(k * 12.9898 + z.x * .013) * 43758.5453) % 1;
        const x = z.x + f * rad * .98 + (h - .5) * 12, rx = (13 + h * 15) * (1 - Math.abs(f) * .42) * grow;
        blobs.push({ x, y: at(x) + 2 + (h - .5) * 4, rx, ry: rx * (.44 + h * .14) + Math.sin(t * 2.4 + k) * .8, a: Math.atan2(at(x + 14) - at(x - 14), 28), h });
      }
      for (const [col, al, grown, lift] of [['#1f4a0c', .9, 1.16, 1], ['#56a51f', .92, 1, -1], ['#8fdc34', .8, .62, -3]]) {
        ctx.globalAlpha = al; ctx.fillStyle = col; ctx.beginPath();
        for (const q of blobs) { ctx.moveTo(q.x + q.rx * grown * Math.cos(q.a), q.y + lift + q.rx * grown * Math.sin(q.a)); ctx.ellipse(q.x, q.y + lift, q.rx * grown, q.ry * grown, q.a, 0, Math.PI * 2); }
        ctx.fill();
      }
      ctx.globalAlpha = .85;
      for (const q of blobs) if (q.h > .45) fxDot(q.x - q.rx * .2, q.y - q.ry * .85, q.rx * .26, q.ry * .2, '#eaffa8', q.a);
      for (let k = 0; k < 7; k++) {
        const ph = (t * .7 + k * .143) % 1, x = z.x + Math.sin(k * 2.7 + z.x * .02) * rad * .78, gy = at(x), s = Math.sin(ph * Math.PI);
        ctx.globalAlpha = s;
        fxBubble(x, gy - 4 - ph * 17, 2.5 + s * 5, '#c4ff6a');
        ctx.globalAlpha = s * .34;
        fxPuff(x + Math.sin(t + k) * 6, gy - 18 - ph * 44, 8 + ph * 9, 6 + ph * 7, '#9be04a', 0, k);
      }
      ctx.globalAlpha = 1;
      light(z.x, at(z.x) - 6, rad * .8, '#86f03c2c');
    } else {
      for (let k = 0; k < 9; k++) {
        const f = k / 8 * 2 - 1, x = z.x + f * rad * .86 + Math.sin(t * .9 + k * 1.7) * 11, gy = floorAt(clamp(x, 2, worldW() - 2)), r = (30 - Math.abs(f) * 13) * grow;
        ctx.globalAlpha = .34;
        fxPuff(x, gy - 22 - (k % 3) * 14 + Math.sin(t * 1.4 + k) * 4, r * 1.25, r, k % 2 ? '#8d63d8' : '#6fae54', 0, k);
        const ph = (t * .5 + k * .137) % 1;
        ctx.globalAlpha = Math.sin(ph * Math.PI) * .75;
        fxDot(x + Math.sin(k + t * 2) * 8, gy - 8 - ph * 62, 2.6, 2.6, '#d9c2ff');
      }
    }
    ctx.restore();
  }

  for (const s of B.b2Splats || []) {
    const left = clamp(s.life / s.max, 0, 1), p = 1 - left, out = 1 - Math.pow(1 - p, 3);
    ctx.save();
    if (s.kind === 'wet') {
      ctx.globalAlpha = left * .8;
      fxDot(s.x, s.y, s.r * (.3 + out * .5), s.r * (.14 + out * .2), s.col);
      for (let k = 0; k < 9; k++) {
        const a = -Math.PI * (.08 + k / 9 * .86) + Math.sin(s.seed + k) * .12, d = s.r * out * (.7 + (k % 3) * .28);
        ctx.globalAlpha = left;
        fxDot(s.x + Math.cos(a) * d, s.y + Math.sin(a) * d * .8 + p * p * 46, 5.4 * left + 1.4, 7 * left + 1.6, s.col);
      }
    } else if (s.kind === 'dust') {
      for (let k = 0; k < 8; k++) {
        const a = k * .785 + s.seed, d = s.r * out;
        ctx.globalAlpha = left * .55;
        fxPuff(s.x + Math.cos(a) * d, s.y + Math.sin(a) * d * .7 - p * 16, s.r * .28 * (.5 + out), s.r * .24 * (.5 + out), s.col, 0, k);
      }
    } else if (s.kind === 'cut') {
      ctx.globalAlpha = left; ctx.strokeStyle = s.col;
      for (const [rot, r] of [[-.55, 1], [.5, .72]]) { ctx.lineWidth = 7 * left + 1; fxArc(s.x, s.y, s.r * r * (.6 + out * .5), rot - 1.2 + out * .5, rot + .9 + out * .5); }
    } else if (s.kind === 'thread') {
      const mx = (s.x + s.x2) / 2, my = Math.min(s.y, s.y2) - 70;
      for (let k = 0; k < 9; k++) {
        const f = (p * 1.3 + k / 9) % 1, i = 1 - f;
        ctx.globalAlpha = left * Math.sin(f * Math.PI);
        fxDot(i * i * s.x + 2 * i * f * mx + f * f * s.x2, i * i * s.y + 2 * i * f * my + f * f * s.y2, 4.5, 4.5, s.col);
      }
    }
    ctx.restore();
  }

  const act = B.b1Act;
  if (act && act.kind === 'b2_lash' && act.phase === 'whip') {
    const [sx, sy] = b2Point(act.u, ...(ENEMY_3STATE[28].muzzle)), [tx, ty] = unitCenter(act.target);
    const reach = act.t < .34 ? Math.pow(act.t / .34, 1.6) : act.t < .5 ? 1 : clamp(1 - (act.t - .5) / .3, 0, 1);
    const cx = (sx + tx) / 2, cy = Math.min(sy, ty) - 90 * (1 - Math.min(1, act.t / .34)) - 18;
    const at = f => { const i = 1 - f; return [i * i * sx + 2 * i * f * cx + f * f * tx, i * i * sy + 2 * i * f * cy + f * f * ty + Math.sin(f * 13 - act.t * 30) * 9 * Math.sin(f * Math.PI)]; };
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const [w, col, al] of [[23, '#1e7a4a', .34], [14, '#2fae68', .95], [6.5, '#8ff5b4', 1], [2.2, '#eafff2', 1]]) {
      ctx.strokeStyle = col; ctx.globalAlpha = al;
      let prev = at(0);
      for (let i = 1; i <= 22; i++) {
        const q = at(i / 22 * reach);
        ctx.lineWidth = w * (1 - i / 22 * .55);
        ctx.beginPath(); ctx.moveTo(prev[0], prev[1]); ctx.lineTo(q[0], q[1]); ctx.stroke();
        prev = q;
      }
    }
    ctx.globalAlpha = 1;
    for (let k = 2; k < 20; k += 4) { const [lx, ly] = at(k / 22 * reach), d = k % 8 === 2 ? -1 : 1; fxDot(lx, ly + d * 11, 4, 8, '#63f0a0', d * .5); }
    const [ex, ey] = at(reach);
    light(ex, ey, 40, '#63f0a077'); fxGlint(ex, ey, 15, '#c8ffdc', time * 8);
    // what it drinks runs back along the whip
    if (act.hit) for (let k = 0; k < 5; k++) { const f = 1 - ((act.t * 2.4 + k / 5) % 1), [bx, by] = at(f * reach); fxDot(bx, by, 5, 5, '#c8ffdc'); }
    ctx.restore();
  }
  if (act && act.kind === 'b2_summon') {
    const p = clamp(act.t / act.dur, 0, 1), u = act.u;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let k = 0; k < act.count; k++) {
      const x = clamp(u.x + u.dir * (110 + k * 85), 60, worldW() - 60), gy = floorAt(x), r = 30 + Math.sin(p * Math.PI) * 30;
      ctx.strokeStyle = '#7dffc8'; ctx.lineWidth = 3; ctx.globalAlpha = Math.sin(p * Math.PI);
      fxRing(x, gy - 2, r, r * .3, 0);
      light(x, gy - 24, r * 1.6, '#54ffe855');
      for (let j = 0; j < 4; j++) { const ph = (p * 2 + j / 4) % 1; fxDot(x + Math.sin(j * 2.2) * r * .6, gy - ph * 70, 3.4, 3.4, '#c8fff0'); }
    }
    ctx.restore();
  }

  // the Sovereign's bloom hangs over it for a moment
  if (B.b2Bloom && B.b2Bloom.u.hp > 0) {
    const u = B.b2Bloom.u, a = Math.max(0, 1 - B.b2Bloom.t / 2.4), [cx, cy] = unitCenter(u);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = a;
    light(cx, cy, 190, '#8dff6a38');
    for (let k = 0; k < 14; k++) { const ang = k * .449 + t * .8, d = 60 + B.b2Bloom.t * 70 + (k % 3) * 22; fxDot(cx + Math.cos(ang) * d, cy + Math.sin(ang) * d * .72, 4.5, 4.5, k % 2 ? '#c6ff8a' : '#b79bff'); }
    ctx.restore();
  }

  // Slime on a snagged hero's feet, and the mark a mantis leaves
  for (const v of alive()) {
    if (v.slimed > 0) { ctx.save(); ctx.globalAlpha = .75; for (let k = -2; k <= 2; k++) fxDot(v.x + k * 13, v.y - 4 - Math.abs(Math.sin(t * 3 + k)) * 4, 9, 5, '#4fdcb8'); ctx.restore(); }
    if (v.sporeMark > 0) { const [cx, cy] = unitCenter(v); ctx.save(); ctx.strokeStyle = '#7ff6ff'; ctx.lineWidth = 2.4; const y = cy - 66; fxRing(cx, y, 13, 13, 0); fxGlint(cx, y, 15, '#c8ffff', t * 2); ctx.restore(); }
  }
}

// Timers of the passing effects, run once a frame
function stepBiome2Fx(dt) {
  if (B.b2Splats) { for (const s of B.b2Splats) s.life -= dt; B.b2Splats = B.b2Splats.filter(s => s.life > 0); }
  if (B.b2Bloom) { B.b2Bloom.t += dt; if (B.b2Bloom.t > 2.4) B.b2Bloom = null; }
}

// a soft additive pool of light
function b2Glow(x, y, rx, ry, rgb, a) {
  if (a <= 0.01 || rx < 1 || ry < 1) return;
  ctx.save();
  ctx.translate(x, y); ctx.scale(1, ry / rx);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
  g.addColorStop(0, 'rgba(' + rgb + ',' + Math.min(1, a) + ')');
  g.addColorStop(0.5, 'rgba(' + rgb + ',' + Math.min(1, a) * 0.45 + ')');
  g.addColorStop(1, 'rgba(' + rgb + ',0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(0, 0, rx, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

/* ---------- The Sovereign: effects only, nothing here changes what her skills do ---------- */
function drawB2Sovereign(t) {
  if (!B || B.ultShow || B.ultIntro || B.state === 'cinema') return;
  const night = B.isNight ? 0.6 : 1;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const u of alive()) {
    if (u.type !== 22) continue;
    const box = enemy3StateDrawBox(u);
    if (!box) continue;
    const h = box.h, casting = u._bossAnimT > 0, beat = 0.9 + 0.1 * Math.sin(t * 2.2);
    const [cx, cy] = b2Point(u, 0.48, 0.55);
    // presence: a faint aura, a lit patch of moss, spores drifting up
    b2Glow(cx, cy, h * 0.42 * beat, h * 0.46 * beat, '60,230,210', 0.028 * night);
    b2Glow(u.x, u.y - 4, h * 0.42, h * 0.08, '70,255,215', 0.18 * night);
    for (let k = 0; k < 14; k++) {
      const f = (t * (0.11 + (k % 4) * 0.03) + k * 0.29) % 1, s = Math.sin(f * Math.PI);
      const x = u.x + Math.sin(k * 2.4 + t * 0.6) * h * 0.3, y = u.y - 8 - f * h * 0.82;
      b2Glow(x, y, 9 - f * 3, 9 - f * 3, k % 3 ? '110,255,225' : '185,155,255', s * 0.8);
    }
    if (!casting && !(u.hitPose > 0.02)) { const [ox, oy] = b2Point(u, 0.73, 0.43); b2Glow(ox, oy, 34 * beat, 34 * beat, '130,255,245', 0.3 * night); light(ox, oy, 44 * beat, '#6ffff02a'); }

    // the staff strikes: a ring of root-light runs out along the ground
    if (!casting) u._struck = false;
    else if (u._castSlot === 'attack2' && u._bossAnimT >= 0.74 && !u._struck) {
      u._struck = true;
      const [sx] = b2Point(u, 0.66, 0.95);
      B.b2Strike = { x: sx, t: time };
      B.shake = S.fx ? Math.max(B.shake || 0, 14) : 0;
      burst(sx, floorAt(sx) - 10, '#7cffd4', 30); burst(sx, floorAt(sx) - 24, '#c6ff8a', 14);
    }

    // a ward of spore-light: flares when she is struck, hangs faintly while she is shielded
    const struck = Math.min(1, (u.hitPose || 0) / 0.5), guard = Math.max(struck, u.shield > 0 ? 0.32 + 0.08 * Math.sin(t * 3) : 0);
    if (struck <= 0) u._warded = false;
    if (guard > 0) {
      const [gx, gy] = b2Point(u, 0.58, 0.55), R = h * 0.34 * (1.07 - struck * 0.07);
      if (struck > 0 && !u._warded) { u._warded = true; b2Sfx('ward'); burst(gx + u.dir * R * 0.7, gy, '#8ffcee', 20); }
      b2Glow(gx + u.dir * R * 0.3, gy, R, R * 1.05, '80,255,220', guard * 0.22);
      for (let k = 0; k < 26; k++) {
        const a = -1.25 + (k % 13) / 12 * 2.5, ring = k < 13 ? 1 : 0.82;
        const x = gx + u.dir * Math.cos(a) * R * ring, y = gy + Math.sin(a) * R * ring * 1.08, pulse = 0.75 + 0.25 * Math.sin(t * 9 + k);
        b2Glow(x, y, (k < 13 ? 17 : 11) * pulse, (k < 13 ? 17 : 11) * pulse, '130,255,235', guard * 0.85);
      }
      ctx.strokeStyle = 'rgba(180,255,240,' + guard * 0.8 + ')'; ctx.lineWidth = 3;
      const mid = u.dir > 0 ? 0 : Math.PI;
      ctx.beginPath(); ctx.ellipse(gx, gy, R, R * 1.08, 0, mid - 1.25, mid + 1.25); ctx.stroke();
    }
  }

  // flash at the staff as a shot leaves
  const fl = B.b2Flash;
  if (fl && time - fl.t < 0.45) {
    const k = 1 - (time - fl.t) / 0.45, [x, y] = b2Point(fl.u, 0.73, 0.53);
    b2Glow(x, y, 120 * (1.2 - k * 0.5), 120 * (1.2 - k * 0.5), '130,255,235', k * 0.8);
    ctx.strokeStyle = fl.col; ctx.globalAlpha = k; ctx.lineWidth = 2 + 5 * k; fxRing(x, y, 20 + 80 * (1 - k), 26 + 96 * (1 - k), 0); ctx.globalAlpha = 1;
    fxGlint(x, y, 40 * k, '#eafffb', t * 6); light(x, y, 150 * k, '#6ffff088');
  }

  const st = B.b2Strike;
  if (st && time - st.t < 0.95) {
    const age = time - st.t, front = age * 760, fade = clamp(1 - age / 0.95, 0, 1), seed = Math.floor(t * 22);
    const ground = x => floorAt(clamp(x, 2, worldW() - 2));
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const side of [-1, 1]) {
      for (const [wide, col] of [[16, 'rgba(60,220,190,0.22)'], [6, 'rgba(110,255,220,0.65)'], [2.2, 'rgba(232,255,248,0.95)']]) {
        ctx.strokeStyle = col; ctx.lineWidth = wide * fade;
        ctx.beginPath();
        for (let d = Math.max(0, front - 200), i = 0; d <= front; d += 18, i++) {
          const x = st.x + side * d, y = ground(x) - 4 - Math.abs(Math.sin(i * 2.9 + seed)) * 8;
          ctx[i ? 'lineTo' : 'moveTo'](x, y);
        }
        ctx.stroke();
      }
      const x = st.x + side * front, y = ground(x);
      b2Glow(x, y - 16, 70, 52, '120,255,220', fade);
      for (let k = 0; k < 3; k++) { ctx.strokeStyle = 'rgba(170,255,225,' + fade + ')'; ctx.lineWidth = 2.6; b3Fork(x - side * k * 26, y - 2, x - side * (k * 26 + 6), y - 48 + k * 9, 12, seed + k * 5 + side); }
      light(x, y - 18, 100 * fade, '#54ffd877');
    }
    b2Glow(st.x, ground(st.x) - 8, 190 * (0.5 + age), 46, '110,255,225', fade * 0.8);
    for (let k = 0; k < 18; k++) {
      const x = st.x + (k - 8.5) * 24 * (0.6 + age), y = ground(x) - 12 - age * (70 + (k % 5) * 34);
      b2Glow(x, y, 11, 11, k % 3 ? '130,255,230' : '190,160,255', fade);
    }
  }

  // her brood: spores stream from the staff to where each one lands, then it floats down
  const act = B.b1Act;
  if (act && act.kind === 'b2_summon' && act.u.type === 22 && act.u.hp > 0) {
    const u = act.u, p = clamp(act.t / (act.dur * 0.5), 0, 1), [mx, my] = b2Point(u, 0.73, 0.53);
    for (let n = 0; n < act.count; n++) {
      const tx = clamp(u.x + u.dir * (110 + n * 85), 60, worldW() - 60), ty = floorAt(tx) - 110;
      for (let k = 0; k < 16; k++) {
        const f = clamp(p * 1.6 - k * 0.04, 0, 1);
        if (f <= 0 || f >= 1) continue;
        const i = 1 - f, qx = (mx + tx) / 2, qy = Math.min(my, ty) - 130;
        const x = i * i * mx + 2 * i * f * qx + f * f * tx + Math.sin(k * 2.1 + t * 9) * 9, y = i * i * my + 2 * i * f * qy + f * f * ty + Math.cos(k * 1.7 + t * 8) * 9;
        b2Glow(x, y, 15 - k * 0.5, 15 - k * 0.5, k % 3 ? '125,255,225' : '195,165,255', 0.95);
      }
    }
  }
  if (B.b2Arrivals) {
    B.b2Arrivals = B.b2Arrivals.filter(a => time - a.t < 1.3);
    for (const a of B.b2Arrivals) {
      const age = time - a.t, m = a.m, drop = clamp(age / 0.8, 0, 1), fade = clamp((1.3 - age) / 0.5, 0, 1);
      m._jumpY = 150 * Math.pow(1 - drop, 2);
      const gy = floorAt(m.x), body = gy - 48 - m._jumpY;
      b2Glow(m.x, gy - 130, 30, 200, '130,255,225', fade * 0.55);
      b2Glow(m.x, gy - 3, 100, 26, '90,255,210', fade * 0.9);
      b2Glow(m.x, body, 66, 66, '150,255,235', fade * 0.7);
      for (let k = 0; k < 16; k++) {
        const f = (age * (0.8 + (k % 4) * 0.2) + k * 0.23) % 1;
        b2Glow(m.x + Math.sin(k * 3.7 + age * 4) * (20 + (k % 5) * 10), gy - 190 + f * 190, 9, 9, k % 3 ? '125,255,225' : '195,165,255', Math.sin(f * Math.PI) * fade);
      }
      light(m.x, body, 110 * fade, '#54ffd866');
      if (drop >= 1 && !a.landed) { a.landed = true; burst(m.x, gy - 10, '#7dffc8', 20); }
    }
  }
  ctx.restore();
}

// At night the parts of a creature that glow in the picture glow on the battlefield too
function drawBiome2Glow(t) {
  drawB2Sovereign(t);
  if (!B || !B.isNight || B.ultShow || B.ultIntro || B.state === 'cinema') return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const u of alive()) {
    const e3 = ENEMY_3STATE[u.type];
    if (!e3?.night || u._curled && u.type !== 23) continue;
    const [col, calm, busy] = e3.night;
    for (const [pu, pv, r] of busy && u._petState === 'attack' ? busy : calm) {
      const [x, y] = b2Point(u, pu, pv), k = .86 + .14 * Math.sin(t * 2.6 + u.i * 1.7 + pu * 9), size = r * (u.size || .42) / .42 * k;
      light(x, y, size, col + '3c');
      light(x, y, size * .42, col + '55');
    }
  }
  ctx.restore();
}
