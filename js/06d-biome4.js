/* Biome 4 (Wildmint Ruins): rune-lit shots and their sounds, the two timed casters, and the stone-and-spirit look */

function isB4(u) { return !!(u && u.type >= 46 && u.type <= 59); }

/* ---------- Shots ---------- */
// col drives the tail, glow and impact of each kind, so they always match the shot itself
const B4_SHOTS = {
  bolt:   { col: '#7ff4ff', fire: 'rune_fire',  hit: 'rune_hit' },
  hex:    { col: '#7dffc2', fire: 'hex4_fire',  hit: 'rune_hit' },
  shard:  { col: '#6fe8ff', fire: 'stone_fire', hit: 'stone_hit' },
  pillar: { col: '#a6e6d4', fire: 'stone_fire', hit: 'stone_hit' },
  bone:   { col: '#d3f6ff', fire: 'bone_fire',  hit: 'bone_hit' },
  web:    { col: '#bffff0', fire: 'web_fire',   hit: 'web_hit' },
  mist:   { col: '#8dffd8', fire: 'mist_fire',  hit: 'mist_hit' },
  ember:  { col: '#5ff6e0', fire: 'kindle',     hit: 'stone_hit' }
};
const B4_ART = {
  bolt: imageOf('images/projectiles/b4-bolt.webp?v=atlas168'),
  shard: imageOf('images/projectiles/b4-shard.webp?v=atlas168'),
  pillar: imageOf('images/projectiles/b4-pillar.webp?v=atlas168'),
  bone: imageOf('images/projectiles/b4-bone.webp?v=atlas168'),
  web: imageOf('images/enemies/spider-egg-sac-idle.webp?v=atlas168')
};
B4_ART.hex = B4_ART.bolt;
B4_ART.ember = B4_ART.shard;

// The woodland shot kinds are swapped for ruin ones: rune light, broken stone, bone and web
function b4Shot(u, cfg) {
  if (!isB4(u)) return cfg;
  let kind = { moon: 'bolt', acorn: 'pillar', bramble: 'bone', dew: 'mist', spore: 'web' }[cfg.b1Proj] || 'bolt';
  if (u.type === 47) kind = 'shard';
  if (u.type === 48 && cfg.b1Split) kind = 'shard';
  if (u.type === 53 && cfg.b1Effect === 'rune_zone') kind = 'shard';
  if (u.type === 51) kind = 'hex';
  if (cfg.b4Kind) kind = cfg.b4Kind;
  return { ...cfg, b1Proj: kind, b4: true, tail: B4_SHOTS[kind].col };
}

// launch sound; the Matriarch-style casters release on a later frame, so theirs waits for it
function b4FireCue(u, cfg) {
  if (!cfg.b4 || u.type === 46) return; // the Hexcoil Warden plays its recorded casts
  const cue = B4_SHOTS[cfg.b1Proj].fire;
  if (u.type === 53 && S.fx) setTimeout(() => b2Sfx(cue), (u._castDelay || 0) * 1000);
  else b2Sfx(cue);
}

function drawBiome4Shot(p, ang) {
  if (!p.b4) return false;
  const kind = p.b1Proj, look = B4_SHOTS[kind], img = B4_ART[kind], sc = p.b1Scale || 40;
  const ready = img && img.complete && img.naturalWidth;
  light(p.x, p.y, sc * 1.6, look.col + '70');
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.imageSmoothingEnabled = true;
  if (kind === 'mist') {
    ctx.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 6; k++) {
      const a = time * 4 + k * 1.05, r = sc * (0.26 + 0.05 * Math.sin(time * 7 + k));
      ctx.globalAlpha = 0.45;
      fxDot(Math.cos(a) * sc * 0.24, Math.sin(a) * sc * 0.18, r, r, k % 2 ? '#5fe8c0' : look.col);
    }
    ctx.globalAlpha = 1;
    fxDot(0, 0, sc * 0.2, sc * 0.2, '#f2fffb');
  } else if (!ready) {
    fxDot(0, 0, sc * 0.3, sc * 0.3, look.col);
  } else if (kind === 'bolt' || kind === 'hex') {
    // painted comet: the bright head sits on the shot, the tail streams behind
    ctx.rotate(ang);
    if (kind === 'hex') ctx.filter = 'hue-rotate(-38deg)';
    const w = sc * 2.5 * (1 + 0.05 * Math.sin(time * 30)), h = w * 2 / 3;
    ctx.drawImage(img, -w * 0.74, -h * 0.5, w, h);
  } else if (kind === 'bone') {
    ctx.rotate(ang);
    const w = sc * 2, h = w * img.naturalHeight / img.naturalWidth;
    ctx.drawImage(img, -w * 0.5, -h * 0.5, w, h);
  } else {
    if (kind === 'ember') { ctx.globalCompositeOperation = 'lighter'; fxDot(0, 0, sc * 0.62, sc * 0.62, '#38d8c8'); fxDot(-p.vx * 0.03, -p.vy * 0.03, sc * 0.42, sc * 0.42, look.col); ctx.globalCompositeOperation = 'source-over'; }
    ctx.rotate((p.age || 0) * (p.vx >= 0 ? 7 : -7));
    const h = sc * (kind === 'web' ? 1.15 : 1.3), w = h * img.naturalWidth / img.naturalHeight;
    ctx.drawImage(img, -w * 0.5, -h * 0.5, w, h);
  }
  ctx.restore();
  return true;
}

function onBiome4Blast(p) {
  if (!p.b4) return;
  const look = B4_SHOTS[p.b1Proj];
  b2Sfx(look.hit);
  burst(p.x, p.y, look.col, 20);
  if (typeof spawnSparks === 'function') spawnSparks(p.x, p.y - 8, look.col, 14, 220);
  B.fx.push({ ring: 70, life: 0.34, max: 0.34, x: p.x, y: p.y, col: look.col, vx: 0, vy: 0 });
}

/* ---------- Sounds: hollow stone, dry bone and glassy spirit tones ---------- */
Object.assign(B2_SFX, {
  rune_fire: [['t', 'sine', 520, 1040, .34, .11], ['t', 'sine', 784, 1568, .3, .07, .05], ['t', 'triangle', 196, 392, .24, .08], ['n', 'bandpass', 900, 3400, .3, .1]],
  rune_hit: [['t', 'sine', 1480, 520, .32, .11], ['t', 'sine', 990, 660, .42, .07, .04], ['t', 'triangle', 220, 82, .28, .18], ['n', 'highpass', 4200, 7600, .22, .08]],
  hex4_fire: [['t', 'sine', 311, 622, .4, .11], ['t', 'sine', 330, 660, .4, .09], ['n', 'bandpass', 600, 1800, .34, .1]],
  stone_fire: [['n', 'lowpass', 520, 160, .28, .24], ['t', 'sine', 120, 64, .24, .2], ['t', 'triangle', 300, 190, .08, .1]],
  stone_hit: [['n', 'lowpass', 900, 90, .46, .34], ['t', 'sine', 84, 36, .42, .32], ['t', 'triangle', 250, 120, .12, .16, .03], ['n', 'bandpass', 1500, 700, .14, .12, .09]],
  bone_fire: [['t', 'triangle', 920, 420, .09, .14], ['n', 'highpass', 2400, 5200, .13, .1]],
  bone_hit: [['t', 'triangle', 640, 250, .07, .2], ['t', 'triangle', 500, 190, .08, .16, .05], ['n', 'bandpass', 2300, 1100, .12, .16]],
  web_fire: [['n', 'bandpass', 320, 1100, .24, .2], ['t', 'sine', 340, 190, .2, .1]],
  web_hit: [['n', 'bandpass', 1200, 260, .26, .24], ['t', 'sine', 210, 90, .2, .14]],
  mist_fire: [['t', 'sine', 440, 523, .6, .07], ['t', 'sine', 659, 784, .6, .06, .06], ['n', 'lowpass', 500, 2200, .55, .1]],
  mist_hit: [['t', 'sine', 784, 392, .5, .08], ['n', 'lowpass', 2400, 300, .45, .14]],
  rune_ward: [['t', 'sine', 330, 660, .42, .12], ['t', 'sine', 495, 990, .46, .09, .08], ['t', 'sine', 1320, 1320, .5, .05, .18], ['n', 'lowpass', 300, 900, .3, .14]],
  spirit_mend: [['t', 'sine', 659, 659, .46, .08], ['t', 'sine', 880, 880, .5, .08, .1], ['t', 'sine', 1109, 1109, .55, .07, .2], ['n', 'highpass', 6000, 9000, .55, .05, .1]],
  bones_rise: [['n', 'lowpass', 180, 620, .5, .26], ['t', 'triangle', 420, 300, .07, .16, .12], ['t', 'triangle', 520, 360, .07, .15, .22], ['t', 'triangle', 610, 430, .07, .14, .34], ['t', 'sine', 130, 260, .55, .1, .1]],
  web_lay: [['n', 'bandpass', 240, 900, .34, .2], ['t', 'sine', 150, 90, .26, .16, .18]],
  egg_crack: [['n', 'highpass', 2600, 4800, .05, .22], ['n', 'highpass', 3200, 5600, .05, .2, .11], ['n', 'highpass', 2200, 4200, .07, .26, .24], ['t', 'triangle', 300, 110, .16, .14, .26]]
});

/* ---------- The two casters with timed sheets ---------- */
// [length, release], in seconds, matching the frames: the bolt leaves the staff, the tail strikes, the slab lands
const B4_TIMING = {
  46: { attack: [20 / 14, 8 / 14], attack2: [24 / 16, 11 / 16] },
  53: { attack: [20 / 16, 10 / 16] }
};
function b4Pose(u, slot) {
  const [dur, release] = B4_TIMING[u.type][slot];
  u._castSlot = slot;
  u._bossAnimT = 0.001;
  u._bossAnimDur = dur;
  u._castDelay = release;
}
function b4Summon(u, pick) {
  b4Pose(u, 'attack');
  chime('boss4_cast');
  B.b1Act = {
    kind: 'matriarch', u, t: 0, release: u._castDelay, dur: u._bossAnimDur,
    fn: () => {
      spawnBiome1Summon(u, pick, u.x + u.dir * 230);
      b2Sfx('bones_rise');
      toast('Hexcoil Warden summoned ' + species[pick][0] + '!');
    }
  };
  B.state = 'b1act'; B.elapsed = 0;
  return true;
}

/* ---------- On the field ---------- */
// the rift a slab leaves behind: light seeping out of a crack, pooled softly into the ground
function drawB4Rift(z, t) {
  const beat = 0.8 + 0.2 * Math.sin(t * 3 + z.x), at = x => [clamp(x, 2, worldW() - 2), floorAt(clamp(x, 2, worldW() - 2))];
  ctx.save();
  // a soft shade under the light, so it still shows on sunlit stone
  for (let k = 0; k <= 10; k++) {
    const f = k / 10 * 2 - 1, [x, y] = at(z.x + f * z.rad);
    ctx.save(); ctx.translate(x, y + 5); ctx.scale(1, 0.34);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 40);
    g.addColorStop(0, 'rgba(8,52,62,' + (0.24 * (1 - f * f * 0.7)).toFixed(3) + ')'); g.addColorStop(1, 'rgba(8,52,62,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 40, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }
  ctx.globalCompositeOperation = 'lighter';
  // overlapping soft pools that lie along the slope, fading out at both ends
  for (let k = 0; k <= 10; k++) {
    const f = k / 10 * 2 - 1, [x, y] = at(z.x + f * z.rad), fade = 1 - f * f * 0.75;
    ctx.save(); ctx.translate(x, y + 4); ctx.scale(1, 0.34);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 46);
    g.addColorStop(0, 'rgba(110,246,255,' + (0.42 * fade * beat).toFixed(3) + ')'); g.addColorStop(1, 'rgba(60,200,220,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 46, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }
  // the crack itself: a tapered branching line, thickest in the middle
  ctx.lineCap = 'round';
  for (const [wide, alpha, col] of [[15, 0.24, '#3fd8c8'], [7, 0.55, '#6ef2ff'], [2.6, 0.95, '#eaffff']]) {
    ctx.strokeStyle = col; ctx.globalAlpha = alpha * beat;
    for (let k = 0; k < 16; k++) {
      const f0 = k / 16 * 2 - 1, f1 = (k + 1) / 16 * 2 - 1, j = n => Math.sin(n * 7.3 + z.x) * 4.5;
      const [x0, y0] = at(z.x + f0 * z.rad), [x1, y1] = at(z.x + f1 * z.rad);
      ctx.lineWidth = wide * Math.max(0.25, 1 - Math.abs((f0 + f1) / 2));
      ctx.beginPath(); ctx.moveTo(x0, y0 + 3 + j(k)); ctx.lineTo(x1, y1 + 3 + j(k + 1)); ctx.stroke();
      if (k % 4 === 1) { ctx.beginPath(); ctx.moveTo(x1, y1 + 3 + j(k + 1)); ctx.lineTo(x1 + 12, y1 + 13 + j(k)); ctx.stroke(); }
    }
  }
  // tall motes and low wisps of light rising from it
  for (let k = 0; k < 14; k++) {
    const life = (t * 0.55 + k * 0.173) % 1, [x, y] = at(z.x + Math.sin(k * 4.7) * z.rad * 0.9);
    ctx.globalAlpha = Math.sin(life * Math.PI) * 0.9;
    fxDot(x, y - life * 90, 3.4, 9, '#c8fcff');
    if (k % 3 === 0) { ctx.globalAlpha *= 0.3; fxDot(x, y - 14 - life * 40, 16, 30, '#5fe8e0'); }
  }
  ctx.restore();
}
function drawBiome4Overlay(t) {
  if (!B || !B.units) return;
  for (const u of B.units) {
    if (u.hp <= 0 || !isB4(u)) continue;
    // Rune Guard: a turning six-sided ward
    if (u.ironCurl > 0 && !u._curled) {
      const m = unitAuraMetrics(u);
      ctx.save();
      ctx.translate(m.cx, m.cy);
      ctx.globalCompositeOperation = 'lighter';
      for (const [grow, alpha, wide] of [[1.12, 0.3, 9], [1.12, 0.85, 2.4], [0.96, 0.45, 1.4]]) {
        ctx.strokeStyle = '#6ef5ff'; ctx.lineWidth = wide; ctx.globalAlpha = alpha;
        ctx.beginPath();
        for (let k = 0; k <= 6; k++) {
          const a = t * (grow > 1 ? 0.5 : -0.7) + k * Math.PI / 3, x = Math.cos(a) * m.rx * grow, y = Math.sin(a) * m.ry * grow;
          if (k) ctx.lineTo(x, y); else ctx.moveTo(x, y);
        }
        ctx.stroke();
      }
      ctx.globalAlpha = 0.9;
      for (let k = 0; k < 6; k++) {
        const a = t * 0.5 + k * Math.PI / 3;
        fxDot(Math.cos(a) * m.rx * 1.12, Math.sin(a) * m.ry * 1.12, 4.2, 4.2, '#d8ffff');
      }
      ctx.restore();
    }
    // a waiting egg sac beats faster and brighter, so it reads as something to break
    if (u.type === 58) {
      const beat = 0.5 + 0.5 * Math.sin(t * 6.5);
      light(u.x, u.y - 34, 62 + beat * 26, '#7ffff040');
    }
  }
}
