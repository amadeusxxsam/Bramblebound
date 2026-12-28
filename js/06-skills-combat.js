'use strict';

// === DROP 2: 72-SKILL COMBAT ENGINE, MINIONS, HAZARDS & VFX ===

// Optional custom sprite sheets (auto-used when present, procedural canvas fallback otherwise)
const vfxSheets = {
  minions: imageOf('images/vfx-minions.webp'),
  projectiles: imageOf('images/vfx-projectiles.webp'),
  ultimates: imageOf('images/vfx-ultimates.webp'),
  statuses: imageOf('images/vfx-statuses.webp'),
};

const animSheets = {
  worldtree: imageOf('images/anim-worldtree.webp'),
  turret: imageOf('images/anim-turret.webp'),
  monolith: imageOf('images/anim-monolith.webp'),
  napalm: imageOf('images/anim-napalm.webp'),
  bomber: imageOf('images/anim-bomber.webp'),
  cluster: imageOf('images/anim-cluster.webp'),
  husk: imageOf('images/anim-husk.webp'),
  kamikaze: imageOf('images/anim-kamikaze.webp'),
  rocket: imageOf('images/anim-rocket.webp'),
  plague_thorns: imageOf('images/anim-plague-thorns.webp'),
  sprite: imageOf('images/anim-sprite.webp'),
  scythe: imageOf('images/anim-scythe.webp'),
  hollow: imageOf('images/anim-hollow.webp'),
  mc_strings: imageOf('images/anim-mc-strings.webp'),
  mc_vortex: imageOf('images/anim-mc-vortex.webp'),
  seismic_fist: imageOf('images/anim-seismic-fist.webp'),
  seismic_shatter: imageOf('images/anim-seismic-shatter.webp'),
  bastion: imageOf('images/anim-bastion.webp'),
  abszero: imageOf('images/anim-abszero.webp'),
  gale_phantom: imageOf('images/anim-gale-phantom.webp'),
  meteor: imageOf('images/anim-meteor.webp'),
};

function drawAnimStrip(key, x, y, drawW, drawH, frameIdx, flip = 1, rot = 0, alpha = 1, frames = 15, anchorY = 0.5) {
  const img = animSheets[key];
  if (!img || !img.complete || !img.naturalWidth) return false;
  const fw = img.naturalWidth / frames;
  const fh = img.naturalHeight;
  const fi = ((Math.floor(frameIdx) % frames) + frames) % frames;
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.translate(x, y);
  if (rot) ctx.rotate(rot);
  if (flip < 0) ctx.scale(-1, 1);
  ctx.globalAlpha *= alpha;
  ctx.drawImage(img, fi * fw, 0, fw, fh, -drawW / 2, -drawH * anchorY, drawW, drawH);
  ctx.restore();
  return true;
}

function spawnUltBurst(ultIdx, x, y, size = 230, life = 0.82, spin = 0) {
  if (!B.ultBursts) B.ultBursts = [];
  B.ultBursts.push({ ultIdx, x, y, size, life, max: life, spin });
}

function drawProjectileVfx(p) {
  const ang = Math.atan2(p.vy, p.vx);
  if (p.b2 && typeof drawBiome2Projectile === 'function') return drawBiome2Projectile(p, ang);
  if (p.b1Proj && typeof drawBiome1Projectile === 'function' && drawBiome1Projectile(p, ang)) return true;
  if (p.rawId === 11) { // Gale Phantom: sleek razor-sharp emerald wind-crescent wave
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(ang);
    light(0, 0, 74, '#4fffa888');
    ctx.strokeStyle = '#38f29c'; ctx.lineWidth = 10; ctx.lineCap = 'round';
    
    fxArc(-14, 0, 34, -0.95, 0.95);
    ctx.strokeStyle = '#eafff5'; ctx.lineWidth = 4;
    fxArc(-10, 0, 31, -0.82, 0.82);
    ctx.globalAlpha = 0.55;
    ctx.strokeStyle = '#7effc4'; ctx.lineWidth = 3;
    fxArc(-28, 0, 26, -0.75, 0.75);
    ctx.restore();
    return true;
  }
  if (p.rawId === 12) { // Fireball: roaring, weighty, multi-layered molten fireball with billowing flame tail!
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(ang);
    for (let k = 10; k >= 1; k--) {
      const f = k / 10;
      const rx = 28 * (1 - f * 0.68);
      const ry = 24 * (1 - f * 0.62);
      const wy = sin(time * 34 + k * 1.1) * (4 + f * 6);
      ctx.globalAlpha = (1 - f) * 0.78;
      fxDot(-k * 9.5, wy, rx, ry, k > 5 ? '#e8380d' : '#ff941f');
    }
    ctx.globalAlpha = 1;
    light(0, 0, 96, '#ff7b1caa');
    const pulse = sin(time * 28) * 3;
    fxDot(-2, 0, 34 + pulse, 32 - pulse * 0.6, '#ff4810cc');
    fxDot(2, 0, 26 + pulse * 0.5, 25, '#ff9b24');
    fxDot(5, 0, 17, 16, '#ffe570');
    fxDot(7, 0, 10, 10, '#ffffff');
    for (let e = 0; e < 4; e++) {
      const ea = time * 16 + e * 1.57;
      fxDot(-12 + cos(ea) * 20, sin(ea) * 18, 4.5, 3, '#fff099');
    }
    ctx.restore();
    return true;
  }
  if (p.bare != null) return drawBareShot(p);
  if (p.rawId === 15) { // Gravity Well: deep cosmic purple singularity orb!
    ctx.save();
    ctx.translate(p.x, p.y);
    light(0, 0, 68, '#9d4dffaa');
    ctx.strokeStyle = '#d6a6ff'; ctx.lineWidth = 3;
    fxRing(0, 0, 28, 12, time * 5);
    fxRing(0, 0, 24, 10, -time * 4 + 1);
    oval(0, 0, 17, 17, '#7c2ae8');
    oval(0, 0, 11, 11, '#1d0736');
    ctx.restore();
    return true;
  }
  if (p.rawId === 48) { // Cluster Bomb: animated sizzling magma-cracked demolition bomb sprite!
    const drawSz = p.split ? 40 : 58;
    light(p.x, p.y, p.split ? 40 : 60, '#ff682066');
    if (drawAnimStrip('cluster', p.x, p.y, drawSz, drawSz, time * 16, 1, sin(time * (p.split ? 9 : 6)) * 0.28, 1, 15, 0.5)) {
      return true;
    }
    const sz = p.split ? 0.72 : 1.05;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(time * (p.split ? 14 : 9));
    ctx.scale(sz, sz);
    oval(0, 0, 17, 17, '#1f1816');
    oval(-3, -3, 12, 12, '#4a3123');
    ctx.strokeStyle = '#d93d18'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, 0, 14, -0.7, 0.7); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 14, Math.PI - 0.7, Math.PI + 0.7); ctx.stroke();
    rect(-4, -21, 8, 6, '#6e4c2e', 2);
    fxDot(0, -24, 5.5 + sin(time * 40) * 1.8, 5.5, '#ff8e24');
    fxDot(0, -24, 2.8, 2.8, '#fff2a6');
    ctx.restore();
    return true;
  }
  if (p.rawId === 49) { // Homing Rocket: +10% larger, bright fiery outer glow & crisp ballistic pitch!
    const flipX = p.vx < 0 ? -1 : 1;
    const drawAng = p.vx < 0 ? -Math.atan2(p.vy, -p.vx) : ang;
    light(p.x, p.y, 76, '#ff983277');
    light(p.x - cos(ang) * 26, p.y - sin(ang) * 26, 54, '#ffd25a66');
    if (drawAnimStrip('rocket', p.x, p.y, 128, 53, time * 18, flipX, drawAng, 1, 15, 0.5)) {
      return true;
    }
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(ang);
    light(-18, 0, 62, '#ff882877');
    const fl = 16 + sin(time * 48) * 5;
    ctx.fillStyle = '#ff6a1a';
    ctx.beginPath(); ctx.moveTo(-16, -6); ctx.lineTo(-16 - fl, 0); ctx.lineTo(-16, 6); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffe97d';
    ctx.beginPath(); ctx.moveTo(-16, -3); ctx.lineTo(-14 - fl * 0.65, 0); ctx.lineTo(-16, 3); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#a82218';
    ctx.beginPath(); ctx.moveTo(-14, -5); ctx.lineTo(-22, -13); ctx.lineTo(-8, -5); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-14, 5); ctx.lineTo(-22, 13); ctx.lineTo(-8, 5); ctx.closePath(); ctx.fill();
    rect(-16, -6, 26, 12, '#3d424a', 4);
    rect(-12, -4, 18, 3, '#89929e', 1);
    ctx.fillStyle = '#d93224';
    ctx.beginPath(); ctx.moveTo(9, -6); ctx.lineTo(24, 0); ctx.lineTo(9, 6); ctx.closePath(); ctx.fill();
    rect(4, -6, 3.5, 12, '#ffae38', 1);
    ctx.restore();
    return true;
  }
  if (p.rawId === 52) { // Napalm Shell: realistic ballistic pitch + blazing liquid-fire tail + billowing smoke!
    const flipX = p.vx < 0 ? -1 : 1;
    const drawAng = p.vx < 0 ? -Math.atan2(p.vy, -p.vx) : ang;
    // Blazing multi-layered napalm flame exhaust trailing behind the shell nozzle
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(ang);
    for (let k = 8; k >= 1; k--) {
      const f = k / 8;
      const wy = sin(time * 34 + k * 1.1) * (2.5 + f * 6.5);
      ctx.globalAlpha = (1 - f) * 0.85;
      fxDot(-22 - k * 9.5, wy, 17 * (1 - f * 0.45), 11 * (1 - f * 0.48), k > 4 ? '#b8240a' : '#ff6a14');
      if (k <= 5) fxDot(-20 - k * 8, wy * 0.5, 10 * (1 - f * 0.5), 6 * (1 - f * 0.5), '#ffd85c');
    }
    ctx.globalAlpha = 1;
    ctx.restore();
    light(p.x - cos(ang) * 24, p.y - sin(ang) * 24, 72, '#ff681455');
    if (drawAnimStrip('napalm', p.x, p.y, 112, 56, time * 16, flipX, drawAng, 1, 15, 0.5)) {
      return true;
    }
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(ang);
    for (let k = 5; k >= 1; k--) {
      ctx.globalAlpha = (1 - k / 6) * 0.78;
      fxDot(-10 - k * 8, sin(time * 32 + k) * 4, 13 - k * 1.4, 9 - k, k > 2 ? '#c42e0c' : '#ff941f');
    }
    ctx.globalAlpha = 1;
    rect(-15, -9, 28, 18, '#383024', 5);
    rect(-8, -7, 14, 14, '#ff5a14', 3);
    rect(-5, -4, 8, 8, '#ffd25a', 2);
    ctx.strokeStyle = '#1c1512'; ctx.lineWidth = 2.5;
    ctx.strokeRect(-15, -9, 28, 18);
    ctx.restore();
    return true;
  }
  if (p.rawId === 54) { // Burst Rifle: sleek brass-gold & hot-amber high-velocity tracer slugs!
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(ang);
    light(0, 0, 48, '#ffbe3888');
    const tg = ctx.createLinearGradient(-46, 0, 14, 0);
    tg.addColorStop(0, 'rgba(255, 130, 30, 0)');
    tg.addColorStop(0.55, 'rgba(255, 195, 65, 0.78)');
    tg.addColorStop(1, 'rgba(255, 250, 220, 0.98)');
    ctx.strokeStyle = tg; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-46, 0); ctx.lineTo(12, 0); ctx.stroke();
    ctx.fillStyle = '#e09826';
    ctx.beginPath(); ctx.moveTo(-8, -4); ctx.lineTo(10, -3.5); ctx.lineTo(18, 0); ctx.lineTo(10, 3.5); ctx.lineTo(-8, 4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff9d6';
    ctx.beginPath(); ctx.moveTo(2, -2); ctx.lineTo(16, 0); ctx.lineTo(2, 2); ctx.closePath(); ctx.fill();
    ctx.restore();
    return true;
  }
  if (p.rawId === 60) { // Shadow Bolt: glossy obsidian dark orb wrapped in swirling amethyst-magenta spectral flames!
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(ang);
    // Spectral amethyst-violet wavy flame tail
    for (let k = 11; k >= 1; k--) {
      const f = k / 11;
      const wy = sin(time * 26 + k * 0.95) * (5 + f * 9);
      ctx.globalAlpha = (1 - f) * 0.78;
      fxDot(-k * 9.5, wy, 22 * (1 - f * 0.62), 16 * (1 - f * 0.58), k > 5 ? '#5e1eb8' : '#b84dff');
      if (k % 2 === 0) fxDot(-k * 8.5, -wy * 0.65, 11 * (1 - f * 0.6), 8 * (1 - f * 0.5), '#e89cff');
    }
    ctx.globalAlpha = 1;
    // Radiant amethyst-magenta outer glow
    light(0, 0, 82, '#b84dff99');
    light(4, 0, 44, '#f0a6ff88');
    // Swirling outer violet flame aura around the obsidian core
    ctx.strokeStyle = '#d47aff'; ctx.lineWidth = 4; 
    fxRing(0, 0, 21);
    // Glossy obsidian dark orb body (matches Shadow Bolt icon!)
    const og = ctx.createRadialGradient(-5, -5, 2, 0, 0, 19);
    og.addColorStop(0, '#5a2a8c');
    og.addColorStop(0.45, '#220e38');
    og.addColorStop(0.85, '#0f051c');
    og.addColorStop(1, '#c86cff');
    ctx.fillStyle = og;
    fxDisc(0, 0, 19);
    // Swirling magenta highlight crescents inside the dark sphere
    ctx.strokeStyle = '#f2b8ff'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    fxArc(0, 0, 12, time * 7, time * 7 + 1.8);
    ctx.strokeStyle = '#9d4dff'; ctx.lineWidth = 2;
    fxArc(0, 0, 14, time * 7 + Math.PI, time * 7 + Math.PI + 1.6);
    fxDot(-6, -6, 4.5, 3, '#f7d6ff');
    ctx.restore();
    return true;
  }
  if (p.rawId === 13) { // Chain Spark: blazing electric sky-blue/white plasma lightning orb with crackling arcs!
    ctx.save();
    ctx.translate(p.x, p.y);
    light(0, 0, 74, '#5ceeff99');
    light(0, 0, 36, '#ffffffbb');
    // Crackling jagged electric arcs orbiting the bolt
    ctx.strokeStyle = '#9ef8ff'; ctx.lineWidth = 2.6; 
    for (let k = 0; k < 4; k++) {
      const a0 = time * 18 + k * 1.57;
      ctx.beginPath();
      ctx.moveTo(cos(a0) * 10, sin(a0) * 10);
      ctx.lineTo(cos(a0 + 0.35) * 24, sin(a0 + 0.35) * 24);
      ctx.lineTo(cos(a0 + 0.75) * 16, sin(a0 + 0.75) * 16);
      ctx.lineTo(cos(a0 + 1.15) * 26, sin(a0 + 1.15) * 26);
      ctx.stroke();
    }
    fxDot(0, 0, 14, 14, '#5ceeff');
    fxDot(0, 0, 8, 8, '#ffffff');
    ctx.restore();
    return true;
  }
  if (p.rawId === 31) { // Tornado Shot: spinning miniature earthy sandy-tan dust cyclone!
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(ang * 0.25);
    light(0, 0, 58, '#e8c89655');
    for (let k = 0; k < 5; k++) {
      const f = k / 4;
      const rw = 8 + f * 20;
      const ry = 18 - f * 36;
      const ox = sin(time * 22 + k * 1.4) * 5;
      ctx.strokeStyle = k % 2 ? 'rgba(248, 232, 198, 0.90)' : 'rgba(196, 146, 88, 0.85)';
      ctx.lineWidth = 3.5;
      fxRing(ox, ry, rw, 5.5, 0);
    }
    ctx.restore();
    return true;
  }
  // Handcrafted razor-clean procedural arrows per arrow skill (replaces glitched sprite sheet cells!)
  if (p.rawId === 0 || p.rawId === 1 || p.rawId === 3 || p.rawId === 4 || p.rawId === 18 || p.k === 0 || p.k === 7) {
    const isPierce = p.rawId === 3;
    const isFrost = p.rawId === 18 || p.k === 7;
    const isDouble = p.rawId === 1;
    const isHail = p.rawId === 4;
    const len = isPierce ? 64 : isFrost ? 58 : isDouble ? 54 : isHail ? 46 : 52;
    const shaftCol = isPierce ? '#7ce8ff' : isFrost ? '#c8f6ff' : isDouble ? '#d9a44a' : '#8c562c';
    const tipCol = isPierce ? '#ffffff' : isFrost ? '#e8fcff' : isDouble ? '#ffe066' : isHail ? '#b8ff6e' : '#e6f2d8';
    const edgeCol = isPierce ? '#28b8ff' : isFrost ? '#48d4ff' : isDouble ? '#ff9d1c' : isHail ? '#42d86e' : '#52cc6a';
    const fletchCol = isPierce ? '#52e2ff' : isFrost ? '#8eeeff' : isDouble ? '#ffd44a' : isHail ? '#74ff88' : '#7ae868';
    const glowCol = isPierce ? '#4ce4ff88' : isFrost ? '#7aeaff88' : isDouble ? '#ffc84277' : '#64ff8866';
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(ang);
    // Soft aerodynamic slipstream & elemental accent glow
    light(len * 0.25, 0, isPierce ? 56 : 40, glowCol);
    ctx.strokeStyle = edgeCol;
    ctx.globalAlpha = isPierce ? 0.55 : 0.34;
    ctx.lineWidth = isPierce ? 2.4 : 1.6;
    ctx.beginPath();
    ctx.moveTo(len * 0.45, 0);
    ctx.quadraticCurveTo(0, -10, -len * 0.95, -6);
    ctx.moveTo(len * 0.45, 0);
    ctx.quadraticCurveTo(0, 10, -len * 0.95, 6);
    ctx.stroke();
    ctx.globalAlpha = 1;
    // Tapered arrow shaft with crisp metallic/wood highlight
    ctx.strokeStyle = '#24140c';
    ctx.lineWidth = isPierce ? 5.2 : 4.2;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-len * 0.52, 0); ctx.lineTo(len * 0.36, 0); ctx.stroke();
    ctx.strokeStyle = shaftCol;
    ctx.lineWidth = isPierce ? 3.0 : 2.3;
    ctx.beginPath(); ctx.moveTo(-len * 0.52, 0); ctx.lineTo(len * 0.36, 0); ctx.stroke();
    // Crisp swept feather fletching (2 pairs)
    ctx.fillStyle = fletchCol;
    ctx.strokeStyle = '#18241c';
    ctx.lineWidth = 1.1;
    for (const sgn of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(-len * 0.52, sgn * 1.2);
      ctx.lineTo(-len * 0.68, sgn * (isPierce ? 9.5 : 8.0));
      ctx.lineTo(-len * 0.34, sgn * (isPierce ? 6.5 : 5.5));
      ctx.lineTo(-len * 0.24, sgn * 1.2);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    }
    // Beveled razor arrowhead
    ctx.fillStyle = tipCol;
    ctx.strokeStyle = edgeCol;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(len * 0.56, 0);
    ctx.lineTo(len * 0.20, isPierce ? -7.5 : -6.5);
    ctx.lineTo(len * 0.28, 0);
    ctx.lineTo(len * 0.20, isPierce ? 7.5 : 6.5);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    // Bright specular ridge down the arrowhead center
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(len * 0.26, 0); ctx.lineTo(len * 0.52, 0); ctx.stroke();
    ctx.restore();
    return true;
  }
  let idx = -1;
  if (p.k === 4) idx = 2;
  else if (p.rawId === 60 || p.k === 3) idx = 3;
  else if (p.i === -2) idx = 5;
  else if (p.rawId === 42 || p.rawId === 43 || p.k === 6) idx = 6;
  else if (p.rawId === 13 || p.k === 9) idx = 7;
  if (idx < 0) return false;
  const sz = p.i === -2 ? 78 : (idx === 1 || idx === 5 ? 68 : 58);
  return drawVfxCell('projectiles', idx, p.x, p.y, sz, 1, ang, 1);
}

// What a hero throws without a weapon: a painted picture for every class
const BARE_CELL = [0, 7, -1, -1, 2, 3];
const BARE_STONE = imageOf('images/projectiles/b4-pillar.webp?v=atlas168');
function drawBareShot(p) {
  const cell = BARE_CELL[p.bare], ang = Math.atan2(p.vy, p.vx), left = p.vx < 0;
  light(p.x, p.y, 44, BARE_TAIL[p.bare] + '66');
  if (cell >= 0) return drawVfxCell('projectiles', cell, p.x, p.y, 64, left ? -1 : 1, left ? Math.PI - ang : ang, 1);
  const im = p.bare === 2 ? BARE_STONE : BIOME1_PROJ_ARTS.acorn;
  if (!im?.naturalWidth) return false;
  const h = 34, w = h * im.naturalWidth / im.naturalHeight;
  ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.age * (left ? -7 : 7)); ctx.drawImage(im, -w / 2, -h / 2, w, h); ctx.restore();
  return true;
}
function stepProjectileFxDrop2(p, dt) {
  if (!B || !p || p.age < 0) return;
  p._fxT = (p._fxT || 0) + dt;
  const ang = Math.atan2(p.vy, p.vx);
  if (p.rawId === 49 && p._fxT >= 0.022) { // Homing Rocket: billowing white-gray rocket smoke plume!
    p._fxT = 0;
    const sx = p.x - cos(ang) * 20, sy = p.y - sin(ang) * 20;
    spawnSmoke(sx, sy, -cos(ang) * 35 + (rand() - 0.5) * 28, -sin(ang) * 35 - 18 + (rand() - 0.5) * 22, 10 + rand() * 5, rand() < 0.35 ? 'rgba(225, 228, 232, 0.72)' : 'rgba(176, 180, 188, 0.62)', 0.72 + rand() * 0.25, 2.3);
    if (rand() < 0.45) spawnSparks(sx, sy, '#ffaa38', 1, 140);
  } else if (p.rawId === 48 && p._fxT >= 0.045) { // Cluster Bomb: dark brown/black soot + red-orange sparks
    p._fxT = 0;
    spawnSmoke(p.x, p.y, (rand() - 0.5) * 25, -24, p.split ? 7 : 10, rand() < 0.5 ? 'rgba(54, 34, 24, 0.65)' : 'rgba(28, 22, 20, 0.58)', 0.52, 1.8);
    if (rand() < 0.6) spawnSparks(p.x, p.y, rand() < 0.5 ? '#ff5a1f' : '#ff9f2e', 1, 130);
  } else if (p.rawId === 60 && p._fxT >= 0.034) { // Shadow Bolt: curling dark-violet wisps & magenta sparks
    p._fxT = 0;
    spawnSmoke(p.x - cos(ang) * 14, p.y - sin(ang) * 14, -cos(ang) * 28 + (rand() - 0.5) * 20, -24 - rand() * 24, 11 + rand() * 5, 'rgba(72, 22, 128, 0.58)', 0.55, 1.9);
    if (rand() < 0.7) spawnSparks(p.x, p.y, rand() < 0.5 ? '#e59cff' : '#9d4dff', 2, 160);
  } else if (p.rawId === 13 && p._fxT >= 0.028) { // Chain Spark: crackling electric sparks in flight!
    p._fxT = 0;
    spawnSparks(p.x, p.y, rand() < 0.5 ? '#7cf5ff' : '#ffffff', 3, 210);
  } else if (p.rawId === 31 && p._fxT >= 0.032) { // Tornado shot: swirling sandy dust wisps & leaves!
    p._fxT = 0;
    spawnSmoke(p.x, p.y, (rand() - 0.5) * 45, -18 + (rand() - 0.5) * 28, 10 + rand() * 5, 'rgba(218, 182, 132, 0.52)', 0.52, 1.7);
    if (rand() < 0.5) spawnSparks(p.x, p.y, '#e8cda0', 1, 140);
  } else if (p.rawId === 52 && p._fxT >= 0.022) { // Napalm Shell: dense oily smoke plume & dripping burning napalm embers
    p._fxT = 0;
    const tx = p.x - cos(ang) * 32, ty = p.y - sin(ang) * 32;
    spawnSmoke(tx, ty, -cos(ang) * 32 + (rand() - 0.5) * 22, -sin(ang) * 24 - 22, 11 + rand() * 6, rand() < 0.35 ? 'rgba(225, 84, 20, 0.55)' : 'rgba(34, 26, 24, 0.72)', 0.76 + rand() * 0.22, 2.25);
    if (rand() < 0.75) spawnSparks(tx, ty, rand() < 0.5 ? '#ff5a14' : '#ffbf38', 2, 155);
  }
}

function onClusterSplitDrop2(p) {
  if (!B || !p) return;
  B.fx.push({ ring: 115, life: 0.40, max: 0.40, x: p.x, y: p.y, col: '#d94816', vx: 0, vy: 0 });
  for (let k = 0; k < 8; k++) {
    spawnSmoke(p.x + (rand() - 0.5) * 26, p.y + (rand() - 0.5) * 20, (rand() - 0.5) * 90, -35 - rand() * 55, 14 + rand() * 8, k % 2 ? 'rgba(36, 26, 22, 0.78)' : 'rgba(96, 48, 24, 0.72)', 0.75, 2.1);
  }
  spawnSparks(p.x, p.y, '#ff6a1a', 18, 340);
  burst(p.x, p.y, '#b83214', 16);
  chime('hit');
}

function drawVfxCell(sheetKey, idx, x, y, size, flip = 1, rot = 0, alpha = 1) {
  const img = vfxSheets[sheetKey];
  if (!img || !img.naturalWidth) return false;
  const cw = img.naturalWidth / 4, ch = img.naturalHeight / 2;
  const col = idx % 4, row = Math.floor(idx / 4);
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(x, y);
  if (rot) ctx.rotate(rot);
  if (flip < 0) ctx.scale(-1, 1);
  ctx.drawImage(img, col * cw, row * ch, cw, ch, -size / 2, -size / 2, size, size);
  ctx.restore();
  return true;
}

// Passive rank lookup (always active for player if class is unlocked & skill learned)
function passiveRank(u, id) {
  if (!u || u.npc) return 0;
  const sk = skillById(id);
  if (!sk || !kitHas(u, sk.job)) return 0;
  return kitOf(u).skills[id] || 0;
}

// How much of a burning or poisoned ground reaches a creature: flying ones feel a fifth
const groundShare = u => u.npc && ENEMY_3STATE[u.type]?.flying ? 0.2 : 1;
// Effective attack including Reaper's Tally & Overclock & Windstride
function effectiveAtk(u) {
  let mult = 1;
  if (u.tallyBonus) mult += u.tallyBonus;
  if (u.overclock) mult += u.overclock * 0.05;
  if (u.windstride) mult *= u.windstride;
  if (u.sapBoost) mult *= 1 + u.sapBoost; // Giant's Sap
  return u.atk * mult;
}

function isTargetedSkill(id) {
  const sk = skillById(id);
  if (!sk) return false;
  return (sk.kind === 'targeted' || sk.kind === 'ultimate') && (sk.target === 'ground' || sk.target === 'foe' || sk.target === 'line' || sk.target === 'dir' || sk.target === 'all');
}

function initBattleDrop2() {
  if (!B) return;
  B.minions = [];
  B.zones = [];
  B.beams = [];
  B.airstrikes = [];
  B.ultBursts = [];
  B.showers = [];
  B.ghosts = [];
  B.vortexes = [];
  B.delayed = [];
  B.bolts = [];
  B.sparks = [];
  B.auras = [];
  B.smokes = [];
  B.lashes = [];
  B.briars = [];
  B.muzzles = [];
  B.gather = [];
  B.cam = null;
  B.dim = 0;
  B.tilt = 0;
  B.panY = 480;
  B.flash = 0;
  B.flashCol = '#fff6d6';
  B.ultShow = null;
  B.ultIntro = null;
  B.scars = [];
  B.stuckArrows = [];
  B.debris = [];
  B.quakeWear = 0;
  B.h0 = B.h ? B.h.slice() : null;
  if (typeof document !== 'undefined' && document.body) document.body.classList.remove('ult-cinema');
  if (typeof document !== 'undefined' && document.fonts && document.fonts.load) {
    document.fonts.load('86px "Wyndham Gothic"').catch(() => {});
  }
  B.nextMinionId = 1;
  for (const u of B.units) {
    u.wither = 0;
    u.frailty = 0;
    u.frailtyPct = 0;
    u.mindControl = 0;
    u.regen = 0;
    u.regenAmt = 0;
    u.stoneDR = 0;
    u.velBoost = 0;
    u.boneWard = 0;
    u.tallyStacks = 0;
    u.tallyBonus = 0;
    u.overclock = 0;
    u.windstride = 1;
    u.movedThisTurn = 0;
    const te = passiveRank(u, 20); // Temporal Echo: +6*r max stamina
    if (te > 0) { u.sta += te * 6; u.sp = u.sta; }
    const ts = passiveRank(u, 26); // Thornshell: +3*r DEF
    if (ts > 0) u.def += ts * 3;
    if (!u.npc && typeof equipPassives === 'function') {
      const ep = equipPassives(kitOf(u).eq);
      if (ep.actives.has('battle_shield')) u.shield = (u.shield || 0) + 28;
      if (ep.actives.has('battle_shield_lg')) u.shield = (u.shield || 0) + 48;
      if (ep.actives.has('astral_aegis')) u.shield = (u.shield || 0) + 75;
      if (ep.actives.has('astral_nexus')) u.shield = (u.shield || 0) + 40;
      if (ep.summonId && typeof SUMMONER_RELICS !== 'undefined' && SUMMONER_RELICS[ep.summonId]) {
        const md = SUMMONER_RELICS[ep.summonId];
        const mScale = 1 + (ep.pctMinion || 0) / 100;
        const mx = clamp(u.x + (u.dir || 1) * 74, 48, worldW() - 48);
        const mhp = Math.max(30, Math.round(u.max * md.hpMult * mScale));
        B.minions.push({
          kind: 'relic_companion',
          summonId: ep.summonId,
          mDef: md,
          skillIdx: 0,
          owner: u,
          team: u.team,
          x: mx,
          y: floorAt(mx),
          dir: u.dir || 1,
          hp: mhp,
          max: mhp,
          atk: Math.max(8, Math.round(u.atk * md.atkMult * mScale)),
          rank: 1,
          turnsLeft: 99,
          bob: rand() * 6
        });
      }
    }
  }
}

// Called when any unit or minion dies on the battlefield
function onEntityKilled(victim, killer) {
  if (!B) return;
  if (victim && victim.kind) {
    evaporateMinion(victim);
  } else if (victim) {
    if (victim.type === 40) b3DropPotions(victim);
    // Sleek custom spectral death dissolution (replaces pixelated cyan twin-flame emit8(27))
    const [_dx, _dy] = typeof unitCenter === 'function' ? unitCenter(victim) : [victim.x, victim.y - 46];
    if (B.auras) B.auras.push({ kind: 'death_dissolve', u: { x: _dx, y: _dy + 42 }, life: 0.96, max: 0.96 });
    B.fx.push({ ring: 145, life: 0.52, max: 0.52, x: _dx, y: _dy, col: '#e8c4ff', vx: 0, vy: 0 });
    B.fx.push({ ring: 88, life: 0.38, max: 0.38, x: _dx, y: _dy, col: '#ffe596', vx: 0, vy: 0 });
    spawnSparks(_dx, _dy, '#ffd98a', 20, 310);
    spawnSparks(_dx, _dy, '#c584ff', 16, 260);
    for (let s = 0; s < 5; s++) {
      spawnSmoke(_dx + (rand() - 0.5) * 44, _dy + 12 - rand() * 28, (rand() - 0.5) * 32, -48 - rand() * 44, 16 + rand() * 10, s % 2 ? 'rgba(92, 46, 138, 0.42)' : 'rgba(255, 224, 152, 0.28)', 0.85, 1.9);
    }
  }
  for (const u of alive()) {
    if (u.team === victim.team) continue;
    // Necromancer class identity: a little Rage & heal 8% HP whenever any unit dies
    if (!u.npc && kitHas(u, 5)) {
      u.rage = Math.min(100, u.rage + RAGE.kill);
      const h = Math.max(4, Math.round(u.max * 0.08));
      heal(u, h);
    }
    // Awakening Gale Step / Tempest Stride: +12 / +20 SP on kill
    if (!u.npc && u === killer && typeof equipPassives === 'function') {
      const _ka = equipPassives(kitOf(u).eq).actives;
      if (_ka.has('awaken_gale_t2') || _ka.has('awaken_gale_t1')) {
        const _gSp = _ka.has('awaken_gale_t2') ? 20 : 12;
        u.sp = Math.min(u.sta, (u.sp || 0) + _gSp);
        label(u, '🍃 +' + _gSp + ' SP', '#6ce8ff');
      }
    }
    // Fallen Champion's Lantern: every kill makes the hero's minions hit 15% harder
    if (!u.npc && equipPassives(kitOf(u).eq).actives.has('minion_kill')) for (const m of B.minions || []) if (m.owner === u && m.hp > 0) { m.atk = Math.round(m.atk * 1.15); label(m, 'Stronger!', '#ffd766'); }
    // Astral Necro-Censer: a kill by the hero or a minion gives 18 SP
    if (!u.npc && (u === killer || (killer && killer.owner === u)) && equipPassives(kitOf(u).eq).actives.has('soul_echo')) {
      u.sp = Math.min(u.sta, (u.sp || 0) + 18);
      label(u, '+18 SP', '#6ce8ff');
    }
    // Reaper's Tally (ID 62): +5% ATK per kill at rank 1, +10% at rank 2, 2% more every rank after that
    const rt = passiveRank(u, 62);
    if (rt > 0) {
      const gain = rt >= 2 ? 0.06 + 0.02 * rt : 0.05;
      u.tallyStacks = (u.tallyStacks || 0) + 1;
      u.tallyBonus = (u.tallyBonus || 0) + gain;
      label(u, `☠ +${Math.round(gain * 100)}% ATK`, '#d99bff');
    }
  }
}

// Universal minion evaporation: dissolves ANY minion into swirling accent-colored sparkling dots!
function evaporateMinion(m) {
  if (!B || !m || m._evaporated) return;
  m._evaporated = true;
  const palettes = {
    hollow:   ['#38b6ff', '#7ce8ff', '#ffffff'],
    turret:   ['#ffae38', '#ffe07d', '#ffffff'],
    kamikaze: ['#ff7b24', '#ffcf5c', '#ffffff'],
    sprite:   ['#4eff9e', '#a8ffd6', '#fff4a8'],
    husk:     ['#b85cff', '#e2a8ff', '#ffffff'],
  };
  const pal = palettes[m.kind] || ['#7ce8ff', '#b8f5ff', '#ffffff'];
  const ox = m._drawX != null ? m._drawX : m.x;
  const oy = m._drawY != null ? m._drawY : (m.kind === 'hollow' ? m.y - (m.baseHoverY || 110) : m.y - 44);
  if (!B.gather) B.gather = [];
  for (let d = 0; d < 18; d++) {
    const ang = -Math.PI + (d / 17) * Math.PI + (rand() - 0.5) * 0.35; // disperse upward & outward above ground
    const dist = 85 + rand() * 120;
    B.gather.push({
      x0: ox + (rand() - 0.5) * 20, y0: oy + (rand() - 0.5) * 16,
      tx: ox + cos(ang) * dist, ty: Math.min(m.y - 14, oy + sin(ang) * dist - 22),
      swirl: (d % 2 ? 1 : -1) * (40 + rand() * 48),
      delay: (d % 5) * 0.022, dur: 0.50, t: 0,
      col: pal[d % 3],
      size: 4.5 + rand() * 2.6
    });
  }
  B.fx.push({ ring: 98, life: 0.44, max: 0.44, x: ox, y: oy, col: pal[0], vx: 0, vy: 0 });
  spawnSparks(ox, oy, pal[1], 14, 240);
}
const evaporateHollow = evaporateMinion;

// Start-of-turn passives, statuses, ground zones, and Mind Control check
function onTurnStartDrop2(u) {
  if (!B || !u) return false;
  u.windstride = 1;
  u.movedThisTurn = 0;
  if (u.wither > 0) u.wither--;
  if (u.frailty > 0) u.frailty--;
  if (u.stoneDR > 0) u.stoneDR--;
  if (u.boneWard > 0) u.boneWard--;
  // Idea 2: Tactical Ground Footing (Ember scorch on burn, soothing heal+shield on bloom)
  if (typeof getTerrainScarAt === 'function' && u.hp > 0) {
    const footing = getTerrainScarAt(u.x);
    if (footing === 'burn') {
      const eDmg = Math.max(u.npc && ENEMY_3STATE[u.type]?.flying ? 1 : 4, Math.round(Math.min(45, u.max * 0.035) * groundShare(u)));
      damage(u, eDmg);
      spawnSparks(u.x, u.y - 16, '#ff8e33', 10, 220);
      label(u, '🔥 Ember -' + eDmg, '#ff9842');
    } else if (footing === 'bloom') {
      const bHeal = Math.max(6, Math.min(55, Math.round(u.max * 0.045)));
      heal(u, bHeal);
      u.shield = Math.max(u.shield || 0, (u.shield || 0) + 10);
      spawnSparks(u.x, u.y - 24, '#8effc4', 12, 220);
      label(u, '🌿 Bloom +' + bHeal, '#8effc4');
    }
  }
  // Living Terrain: stuck arrows stay 2 player turns; elemental scars gently weather
  if (!u.npc) {
    if (B.stuckArrows && B.stuckArrows.length) {
      for (const ar of B.stuckArrows) ar.turns--;
    }
    if (B.scars && B.scars.length) {
      let changed = false;
      for (const sc of B.scars) { sc.turns -= 0.75; changed = true; }
      B.scars = B.scars.filter(sc => sc.turns > 0.15);
      if (changed) { B.dirty = true; B.lo = 0; B.hi = worldW(); }
    }
  }

  // Verdant Roots (ID 38): passive start-of-turn regen
  const vr = passiveRank(u, 38);
  if (vr > 0 && u.hp < u.max) {
    const amt = Math.max(4, Math.round(u.max * (0.04 + 0.02 * vr)));
    heal(u, amt);
  }
  // Bloom regen buff
  if (u.regen > 0) {
    u.regen--;
    heal(u, u.regenAmt || 16);
  }
  // Temporal Echo (ID 20): chance to trim cooldowns by 1 extra turn
  const te = passiveRank(u, 20);
  if (te > 0 && rand() < te * 0.10) {
    for (const k in u.cd) if (u.cd[k] > 0) u.cd[k]--;
    emit8(29, u.x, u.y - 58, 190, 0.65);
    label(u, '◷ Echo', '#8ff4ff');
  }
  if (!u.npc && typeof equipPassives === 'function') {
    const ep = equipPassives(kitOf(u).eq);
    if (ep.actives.has('turn_sp')) u.sp = Math.min(u.sta, (u.sp || 0) + 5);
    if (ep.actives.has('turn_sp_lg')) u.sp = Math.min(u.sta, (u.sp || 0) + 10);
    if (ep.actives.has('turn_shield')) { u.shield = (u.shield || 0) + 12; label(u, '+12 Shield', '#ffd670'); }
    if (ep.actives.has('cd_echo') && rand() < 0.25) {
      for (const k in u.cd) if (u.cd[k] > 0) u.cd[k]--;
      label(u, '◷ Chrono', '#8ff4ff');
    }
  }

  // Ground hazard ticks (Napalm Shell / Plague Cloud)
  for (const z of (B.zones || [])) {
    if (z.team === u.team) continue;
    if (Math.abs(u.x - z.x) <= z.rad) {
      if (groundShare(u) < 1) { // high above it: only the heat reaches a flyer, and it does not catch fire
        damage(u, Math.max(1, z.dmg * groundShare(u)));
        label(u, 'Hovering above it', '#a8f0ff');
        if (u.hp <= 0) return true;
        continue;
      }
      if (z.kind === 'napalm') {
        damage(u, z.dmg);
        u.scorch = true;
        u.poison = Math.max(u.poison, 2);
        u.dot = Math.max(u.dot || 0, Math.ceil(z.dmg * 0.55));
        for (let sm = 0; sm < 6; sm++) {
          spawnSmoke(u.x + (rand() - 0.5) * 62, u.y - 26 - rand() * 32, (rand() - 0.5) * 44, -44 - rand() * 44, 16 + rand() * 10, sm % 2 ? 'rgba(255, 134, 34, 0.44)' : 'rgba(42, 24, 18, 0.48)', 0.86, 2.0);
        }
        spawnSparks(u.x, u.y - 44, '#ffbe42', 18, 280);
        B.fx.push({ ring: 102, life: 0.38, max: 0.38, x: u.x, y: u.y - 42, col: '#ff8a28', vx: 0, vy: 0 });
      } else if (z.kind === 'plague') {
        damage(u, z.dmg);
        u.poison = Math.max(u.poison, 2);
        u.dot = Math.max(u.dot || 0, Math.ceil(z.dmg * 0.6));
        u.at += 28;
        emit8(28, u.x, u.y - 35, 205, 0.70);
        burst(u.x, u.y - 30, '#a64dff', 18);
      }
      if (u.hp <= 0) return true;
    }
  }
  // Age zones owned by this actor
  if (B.zones) {
    for (const z of B.zones) if (z.owner === u) z.turns--;
    B.zones = B.zones.filter(z => z.turns > 0);
  }

  // Mind Control (ID 69): enemy forced to shoot ally (or self-misfire in 1v1)
  if (u.mindControl > 0) {
    u.mindControl = 0;
    const allies = alive().filter(a => a.team === u.team && a !== u);
    if (allies.length) {
      const target = allies[0];
      const dmg = Math.round(u.atk * 1.15);
      B.beams.push({ x1: u.x, y1: u.y - 55, x2: target.x, y2: target.y - 55, col: '#d26bff', w: 12, life: 0.55, max: 0.55 });
      damage(target, dmg);
      emit8(28, u.x, u.y - 55, 210, 0.68);
      label(u, 'Mind Controlled!', '#e19cff');
      chime('hit');
    } else {
      const dmg = Math.round(u.atk * (u.mcMult || 0.95));
      u.rage = Math.max(0, u.rage - 35);
      damage(u, dmg);
      emit8(28, u.x, u.y - 55, 220, 0.68);
      label(u, 'Self-Misfire!', '#e19cff');
      burst(u.x, u.y - 50, '#c57cff', 24);
      chime('hit');
    }
    u.at += 70;
    if (!checkEnd()) setTimeout(() => { if (B && B.state !== 'end') newTurn(); }, 550);
    return true;
  }
  return false;
}

// Respectable, rank-scaling range for Soul Siphon & all targeted/wide skills!
function skillRange(rawId, rank = 1) {
  const sk = skillById(rawId);
  if (!sk) return 0;
  const r = Math.max(1, rank || 1);
  if (rawId === 61) return 620 + (r - 1) * 180; // Soul Siphon: 620 -> 1340px
  if (rawId === 45) return 600 + (r - 1) * 165; // Briar Lash: 600 -> 1260px
  if (rawId === 64 || rawId === 69) return 680 + (r - 1) * 185; // Hex / Mind Control
  if (rawId === 57) return 440 + (r - 1) * 115; // Auto-Turret deploy reach
  if (rawId === 55) return 820 + (r - 1) * 240; // Piercing Laser 2D reach: 820 -> 1780px
  if (rawId === 34) return 980 + (r - 1) * 240; // Quake wide tremor reach
  if (sk.kind === 'ultimate') {
    return 0; // All Ultimates bypass range/radius limits for full-map enemy/target selection!
  }
  if (sk.kind === 'targeted' && (sk.target === 'ground' || sk.target === 'foe')) {
    return 680 + (r - 1) * 190; // Arcane Nova, Ice Spires, Seismic Slam, EMP, Plague Cloud
  }
  return 0;
}

// Validate/clamp targeted & wide skill cast range BEFORE spending SP, Rage, or CD!
function checkSkillRangeBeforeCast(u, rawId, r) {
  const rng = skillRange(rawId, r);
  if (!rng) return false;
  const sk = skillById(rawId);
  if (!sk) return false;
  const foes = enemies(u);
  if (sk.target === 'foe') {
    const refX = B.mark ?? (closest(u)?.x ?? u.x);
    const foeNear = foes.slice().sort((a, b) => Math.abs(a.x - refX) - Math.abs(b.x - refX))[0];
    if (!foeNear) return false;
    const d = Math.abs(foeNear.x - u.x);
    if (d > rng) {
      label(u, 'Out of Range', '#ffb86b');
      toast(`${sk.name} · Target out of range (${Math.round(d)} / ${rng}px)`);
      return true;
    }
  } else if (sk.target === 'all') {
    const inRng = foes.some(f => Math.abs(f.x - u.x) <= rng);
    if (foes.length && !inRng) {
      const d = Math.min(...foes.map(f => Math.abs(f.x - u.x)));
      label(u, 'Out of Range', '#ffb86b');
      toast(`${sk.name} · No foe in range (${Math.round(d)} / ${rng}px)`);
      return true;
    }
  } else if (sk.target === 'ground') {
    const rawX = B.mark ?? (closest(u)?.x ?? clamp(u.x + u.dir * 320, 40, worldW() - 40));
    const dx = rawX - u.x;
    if (Math.abs(dx) > rng) {
      B.mark = clamp(u.x + Math.sign(dx || u.dir || 1) * rng, 40, worldW() - 40);
    }
  }
  return false;
}

// Compute 2D angled Piercing Laser ray from barrel (mx, y0) -> (endX, endY) within rank-scaled range!
function getLaserAimGeom(u, rank = 1, useHover = true) {
  const rng = skillRange(55, rank) || 820;
  const y0 = u.y - 56;
  const nearFoe = closest(u);
  const [nfx, nfy] = nearFoe ? centerOf(nearFoe) : [u.x + (u.dir || 1) * 420, y0];
  const ax = useHover ? (B.hoverX ?? B.mark ?? nfx) : (B.mark ?? B.hoverX ?? nfx);
  const ay = useHover ? (B.hoverY ?? B.markY ?? nfy) : (B.markY ?? B.hoverY ?? nfy);
  const dir = ax >= u.x ? 1 : -1;
  const mx = u.x + dir * 32;
  let rawAng = Math.atan2(ay - y0, Math.abs(ax - mx) || 1);
  rawAng = clamp(rawAng, -1.02, 1.02); // ±58° elevation/depression
  const ang = dir > 0 ? rawAng : (Math.PI - rawAng);
  const endX = clamp(mx + cos(ang) * rng, 16, worldW() - 16);
  const tEdge = Math.abs(cos(ang)) > 0.01 ? clamp((endX - mx) / (cos(ang) * rng), 0.05, 1) : 1;
  const endY = clamp(y0 + sin(ang) * rng * tEdge, 24, 900);
  return { mx, y0, endX, endY, dir, ang, rng };
}

// Target acquisition range per minion kind & skill rank (extends cleanly when upgraded!)
function minionRange(kind, rank = 1) {
  const r = Math.max(1, rank || 1);
  if (kind === 'turret')   return 520 + (r - 1) * 140;
  if (kind === 'sprite')   return 560 + (r - 1) * 120;
  if (kind === 'hollow')   return 540 + (r - 1) * 95;
  if (kind === 'husk')     return 420 + (r - 1) * 100;
  if (kind === 'kamikaze') return 680 + (r - 1) * 140;
  return 540 + (r - 1) * 120;
}

// End-of-turn minion actions for the current actor (cinematic sequential camera tracking & pacing!)
function runMinionsFor(u) {
  if (!B || !B.minions || !B.minions.length) return 0;
  const mine = B.minions.filter(m => m.owner === u && m.hp > 0);
  let cumDelay = 0.12;
  let anyActed = false;
  for (const m of mine) {
    if (m.skipFirstTurn) { m.skipFirstTurn = false; continue; }
    const foes = enemies(u);
    if (!foes.length) break;
    anyActed = true;
    const startAt = cumDelay;

    if (m.kind === 'relic_companion' && m.mDef) {
      scheduleBeat(startAt, () => {
        if (m.hp <= 0 || u.hp <= 0) return;
        const liveFoes = enemies(u);
        const skills = m.mDef.skills || [];
        if (!skills.length) return;
        const sk = skills[m.skillIdx % skills.length];
        m.skillIdx = (m.skillIdx + 1) % skills.length;
        const tgt = liveFoes.length ? liveFoes.slice().sort((a, b) => Math.abs(a.x - m.x) - Math.abs(b.x - m.x))[0] : null;
        if (tgt) m.dir = tgt.x >= m.x ? 1 : -1;
        label(m, sk.name, m.mDef.accent || '#ffe875');
        spawnSparks(m.x, m.y - 36, m.mDef.col || '#ffe875', 10, 200);
        const dmg = Math.max(4, Math.round(m.atk * (sk.mult || 0.85)));
        if (sk.type === 'heal_shield') {
          heal(u, Math.max(4, Math.round(u.max * (sk.healPct || 0.08))));
          u.shield = (u.shield || 0) + (sk.shield || 14);
        } else if (sk.type === 'shield_rage') {
          u.shield = (u.shield || 0) + (sk.shield || 28);
          u.rage = Math.min(100, (u.rage || 0) + (sk.rage || 12));
          label(u, `+${sk.shield} Shield`, '#ffd670');
        } else if (sk.type === 'heal_slow') {
          heal(u, Math.max(6, Math.round(u.max * (sk.healPct || 0.10))));
          if (tgt) { tgt.at += (sk.delay || 30); label(tgt, '❄ Slowed', '#8ce8ff'); }
        } else if (sk.type === 'heal_sp_cd') {
          heal(u, Math.max(8, Math.round(u.max * (sk.healPct || 0.12))));
          u.sp = Math.min(u.sta, (u.sp || 0) + (sk.sp || 14));
          for (const k in u.cd) if (u.cd[k] > 0) u.cd[k]--;
          label(u, `+${sk.sp} SP`, '#8ff4ff');
        } else if (sk.type === 'aoe_wither') {
          for (const f of liveFoes) {
            damage(f, Math.max(4, mitigateDef(dmg, f.def)), u);
            f.wither = 2;
            spawnSparks(f.x, f.y - 42, m.mDef.col, 10, 220);
          }
        } else if (tgt) {
          const pierce = sk.type === 'pierce_shot' || sk.type === 'crit_pierce';
          const isCrit = sk.type === 'crit_pierce' && rand() < 0.55;
          const dealt = Math.max(4, mitigateDef(dmg * (isCrit ? 1.55 : 1), tgt.def, pierce));
          damage(tgt, dealt, u, { crit: isCrit });
          spawnSparks(tgt.x, tgt.y - 44, m.mDef.col, 12, 240);
          if (sk.type === 'burn_shot') { tgt.scorch = true; tgt.poison = Math.max(tgt.poison || 0, 2); tgt.dot = Math.max(tgt.dot || 0, Math.ceil(m.atk * 0.35)); }
          if (sk.type === 'poison_shot') { tgt.scorch = false; tgt.poison = Math.max(tgt.poison || 0, 2); tgt.dot = Math.max(tgt.dot || 0, Math.ceil(m.atk * 0.35)); }
          if (sk.type === 'frost_shot') { tgt.at += 28; }
          if (sk.type === 'charge_shield') { u.shield = (u.shield || 0) + (sk.shield || 16); }
          if (sk.type === 'drain_rage') {
            heal(u, Math.max(4, Math.round(dealt * (sk.drainPct || 0.4))));
            u.rage = Math.min(100, (u.rage || 0) + (sk.rage || 16));
          }
        }
      });
      cumDelay += 0.65;
    } else if (m.kind === 'kamikaze') {
      const target = foes.slice().sort((a, b) => Math.abs(a.x - m.x) - Math.abs(b.x - m.x))[0];
      const dist = Math.abs(target.x - m.x);
      const willDetEst = (m.turnsLeft - 1) <= 0 || (dist * 0.48) <= 68;
      const stepDistEst = willDetEst ? Math.max(0, dist - 28) : dist * 0.52;
      const walkTime = Math.max(0.38, stepDistEst / 280);
      scheduleBeat(startAt, () => {
        if (m.hp <= 0) return;
        const liveFoes = enemies(u); if (!liveFoes.length) return;
        const tgt = liveFoes.slice().sort((a, b) => Math.abs(a.x - m.x) - Math.abs(b.x - m.x))[0];
        m.dir = tgt.x >= m.x ? 1 : -1;
        m.turnsLeft--;
        const d = Math.abs(tgt.x - m.x);
        const rng = minionRange('kamikaze', m.rank);
        const maxStep = d <= rng ? (m.turnsLeft <= 0 ? Math.max(0, d - 28) : d * 0.52) : Math.min(340, d * 0.45);
        const destX = clamp(m.x + m.dir * maxStep, 30, worldW() - 30);
        const willDet = m.turnsLeft <= 0 || Math.abs(destX - tgt.x) <= 68;
        m.walkTarget = destX; m.walkSpeed = 280; m.walkPhase = 0; m.pendingDetonate = willDet;
        if (!willDet) label(m, 'Tick… ' + m.turnsLeft, '#ffbe4f');
        B.watch = m.x;
        setCam({
          x: m.x, y: clamp(m.y - 36, 420, 760), zoom: 0.93, tilt: m.dir * 0.008,
          speed: 4.2, life: walkTime + (willDet ? 1.10 : 0.75),
          followFn: () => m.hp > 0 ? { x: m.x, y: clamp(m.y - 36, 420, 760) } : null
        });
      });
      cumDelay += walkTime + (willDetEst ? 0.85 : 0.46);
    } else if (m.kind === 'turret') {
      const shots = 3, spacing = 0.24;
      scheduleBeat(startAt, () => {
        if (m.hp <= 0) return;
        const liveFoes = enemies(u); if (!liveFoes.length) return;
        const rng = minionRange('turret', m.rank);
        const tgt = liveFoes.slice().sort((a, b) => Math.abs(a.x - m.x) - Math.abs(b.x - m.x))[0];
        m.dir = tgt.x >= m.x ? 1 : -1;
        B.watch = m.x;
        if (Math.abs(tgt.x - m.x) > rng) {
          setCam({ x: m.x, y: clamp(m.y - 42, 420, 760), zoom: 0.86, speed: 4.0, life: 0.70 });
          label(m, 'Out of Range', '#ffd27a');
          m.turnsLeft--;
          if (m.turnsLeft <= 0) scheduleBeat(0.55, () => { evaporateMinion(m); m.hp = 0; B.minions = B.minions.filter(x => x.hp > 0); });
          return;
        }
        setCam({ x: m.x + m.dir * 60, y: clamp(m.y - 42, 420, 760), zoom: 0.93, speed: 4.0, life: 0.75 });
        const totalDmg = Math.round(m.atk * (0.62 + 0.12 * m.rank));
        const perShot = Math.max(2, Math.round(totalDmg / 3));
        for (let s = 0; s < shots; s++) {
          scheduleBeat(0.24 + s * spacing, () => {
            if (m.hp <= 0 || tgt.hp <= 0) return;
            m.dir = tgt.x >= m.x ? 1 : -1;
            const aimAng = Math.atan2((tgt.y - 56) - (m.y - 68), tgt.x - m.x);
            m.aimAng = aimAng; m.recoil = 1.0; m.vibe = 0.28; m.fireAnim = 0.78;
            if (!m.firePhase) m.firePhase = 0;
            const mx = m.x + cos(aimAng) * 46, my = m.y - 68 + sin(aimAng) * 46;
            B.muzzles.push({ x: mx, y: my, ang: aimAng, life: 0.14, max: 0.14, col: '#ffae38' });
            for (let k = 0; k < 4; k++) spawnSmoke(mx + (rand() - 0.5) * 10, my + (rand() - 0.5) * 8, cos(aimAng) * (35 + rand() * 45) + (rand() - 0.5) * 25, -35 - rand() * 40, 10 + rand() * 6, k % 2 ? 'rgba(185, 180, 175, 0.65)' : 'rgba(92, 82, 76, 0.58)', 0.68, 2.2);
            for (let d = 0; d < 4; d++) spawnSmoke(m.x + (rand() - 0.5) * 68, m.y - 6, (rand() - 0.5) * 75, -18 - rand() * 24, 12 + rand() * 6, 'rgba(158, 126, 92, 0.52)', 0.62, 1.9);
            spawnSparks(mx, my, '#ffbe42', 8, 290);
            chime('shot');
            B.shake = Math.max(B.shake, 4.5);
            const tx = tgt.x + (rand() - 0.5) * 16, ty = tgt.y - 54 + (rand() - 0.5) * 16;
            if (s === 0) setCam({ x: (m.x + tgt.x) * 0.5, y: 458, zoom: 0.82, speed: 3.6, life: shots * spacing + 0.95 });
            B.showers.push({
              kind: 'turret_fire', x0: mx, y0: my, tx, ty, delay: 0, dur: 0.18, t: 0, hit: false,
              onImpact: () => {
                if (tgt.hp <= 0) return;
                B.watch = tgt.x;
                if (s === shots - 1) setCam({ x: tgt.x, y: clamp(tgt.y - 45, 420, 760), zoom: 0.91, tilt: m.dir * 0.010, speed: 4.0, life: 0.78 });
                damage(tgt, perShot);
                tgt.vibe = 0.28;
                B.camPunch = Math.max(B.camPunch || 0, 0.035);
                spawnSparks(tx, ty, '#ff8822', 14, 340);
                spawnSmoke(tx, ty, (rand() - 0.5) * 40, -35, 13, 'rgba(62, 40, 28, 0.62)', 0.55, 1.8);
                burst(tx, ty, '#ff781c', 14);
                B.fx.push({ ring: 54, life: 0.28, max: 0.28, x: tx, y: ty, col: '#ff962e', vx: 0, vy: 0 });
                chime('hit');
              }
            });
          });
        }
        m.turnsLeft--;
        if (m.turnsLeft <= 0) scheduleBeat(0.24 + shots * spacing + 0.45, () => { evaporateMinion(m); m.hp = 0; B.minions = B.minions.filter(x => x.hp > 0); });
      });
      cumDelay += 0.24 + shots * spacing + 0.58;
    } else if (m.kind === 'sprite') {
      scheduleBeat(startAt, () => {
        if (m.hp <= 0) return;
        const liveFoes = enemies(u); if (!liveFoes.length) return;
        const rng = minionRange('sprite', m.rank);
        const tgt = liveFoes.slice().sort((a, b) => Math.abs(a.x - m.x) - Math.abs(b.x - m.x))[0];
        m.dir = tgt.x >= m.x ? 1 : -1;
        if (Math.abs(tgt.x - m.x) > rng) {
          const stepX = clamp(m.x + m.dir * Math.min(340, Math.abs(tgt.x - m.x) - rng * 0.65), 85, worldW() - 85);
          m.flyTarget = { x: stepX, hoverY: 112 + rand() * 55, speed: 520 };
          B.watch = stepX;
          setCam({ x: stepX, y: clamp(floorAt(stepX) - 66, 395, 760), zoom: 0.88, speed: 4.0, life: 0.85 });
          label(m, 'Closing in…', '#8effc4');
          scheduleBeat(0.45, () => { heal(u, 12 + m.rank * 6); spawnSparks(u.x, u.y - 52, '#ffe875', 10, 220); });
          m.turnsLeft--;
          if (m.turnsLeft <= 0) scheduleBeat(0.75, () => { evaporateMinion(m); m.hp = 0; B.minions = B.minions.filter(x => x.hp > 0); });
          return;
        }
        const dmg = Math.round(m.atk * (0.54 + 0.11 * m.rank));
        const doMeleeDive = rand() < 0.50;
        let flyLead = 0.32;
        if (doMeleeDive) {
          const side = m.x <= tgt.x ? -1 : 1;
          const diveX = clamp(tgt.x + side * 68, 55, worldW() - 55);
          const diveDist = Math.abs(diveX - m.x);
          flyLead = clamp(diveDist / 660, 0.28, 0.62);
          m.flyTarget = { x: diveX, hoverY: 86, speed: Math.max(560, diveDist / flyLead) };
          setCam({ x: (m.x + tgt.x) * 0.5, y: clamp(tgt.y - 58, 405, 760), zoom: 0.91, speed: 4.4, life: flyLead + 0.92, followFn: () => m.hp > 0 ? { x: m._drawX ?? m.x, y: clamp((m._drawY ?? (m.y - 90)) + 20, 390, 760) } : null });
        } else {
          // Wander to a lively new aerial perch before firing twin leaf darts!
          const wanderX = clamp(m.x + (rand() - 0.5) * 340 + (tgt.x - m.x) * 0.16, 85, worldW() - 85);
          const wanderHover = 108 + rand() * 76;
          const wDist = Math.abs(wanderX - m.x);
          flyLead = clamp(wDist / 500, 0.25, 0.52);
          m.flyTarget = { x: wanderX, hoverY: wanderHover, speed: Math.max(450, wDist / flyLead) };
          setCam({ x: wanderX, y: clamp(floorAt(wanderX) - 66, 395, 760), zoom: 0.91, speed: 4.2, life: flyLead + 0.72 });
        }
        scheduleBeat(flyLead + 0.14, () => {
          if (m.hp <= 0 || tgt.hp <= 0) return;
          m.dir = tgt.x >= m.x ? 1 : -1;
          const ox = m._drawX != null ? m._drawX : m.x;
          const oy = m._drawY != null ? m._drawY : (m.y - 96);
          if (doMeleeDive) {
            B.watch = tgt.x;
            setCam({ x: tgt.x, y: clamp(tgt.y - 48, 415, 760), zoom: 0.93, tilt: m.dir * 0.011, speed: 4.4, life: 0.84 });
            B.auras.push({ kind: 'sprite_slash', u: tgt, dir: m.dir, life: 0.46, max: 0.46 });
            damage(tgt, Math.round(dmg * 1.15));
            tgt.vibe = 0.42;
            B.camPunch = Math.max(B.camPunch || 0, 0.055);
            B.shake = Math.max(B.shake, 7);
            B.fx.push({ ring: 118, life: 0.36, max: 0.36, x: tgt.x, y: tgt.y - 54, col: '#6effb8', vx: 0, vy: 0 });
            spawnSparks(tgt.x, tgt.y - 54, '#8effc4', 22, 420);
            spawnSparks(tgt.x, tgt.y - 54, '#ffe875', 14, 340);
            chime('hit');
            // Dart back to a fresh elevated aerial spot after slashing!
            scheduleBeat(0.24, () => {
              if (m.hp <= 0) return;
              const retreatX = clamp(tgt.x + (rand() < 0.5 ? -1 : 1) * (160 + rand() * 230), 90, worldW() - 90);
              m.flyTarget = { x: retreatX, hoverY: 112 + rand() * 72, speed: 540 };
            });
          } else {
            const perLeaf = Math.max(2, Math.round(dmg / 2));
            for (let k = 0; k < 2; k++) {
              const tx = tgt.x, ty = tgt.y - 54 + (k ? -12 : 12);
              B.showers.push({
                kind: 'leaf', x0: ox + m.dir * 20, y0: oy + (k ? -10 : 10), tx, ty,
                delay: 0.08 + k * 0.14, dur: 0.28, t: 0, hit: false,
                onImpact: () => {
                  if (tgt.hp <= 0) return;
                  B.watch = tgt.x;
                  if (k === 0) setCam({ x: tgt.x, y: clamp(tgt.y - 45, 420, 760), zoom: 0.91, speed: 3.8, life: 0.80 });
                  damage(tgt, perLeaf);
                  tgt.vibe = 0.25;
                  spawnSparks(tx, ty, '#7effb8', 12, 300);
                  B.fx.push({ ring: 62, life: 0.34, max: 0.34, x: tx, y: ty, col: '#69f5b0', vx: 0, vy: 0 });
                  chime('hit');
                }
              });
            }
          }
        });
        scheduleBeat(flyLead + 0.52, () => {
          heal(u, 12 + m.rank * 6);
          spawnSparks(u.x, u.y - 52, '#ffe875', 10, 220);
        });
        m.turnsLeft--;
        if (m.turnsLeft <= 0) scheduleBeat(flyLead + 0.72, () => { evaporateMinion(m); m.hp = 0; B.minions = B.minions.filter(x => x.hp > 0); });
      });
      cumDelay += 1.18;
    } else if (m.kind === 'husk' || m.kind === 'hollow') {
      const target = foes.slice().sort((a, b) => Math.abs(a.x - m.x) - Math.abs(b.x - m.x))[0];
      const dist = Math.abs(target.x - m.x);
      const destXEst = (m.kind === 'husk' && dist > 95) ? clamp(m.x + (target.x >= m.x ? 1 : -1) * Math.min(180, dist - 65), 30, worldW() - 30) : m.x;
      const walkT = Math.abs(destXEst - m.x) > 10 ? Math.abs(destXEst - m.x) / 235 : 0;
      const focusT = 0.22;
      scheduleBeat(startAt, () => {
        if (m.hp <= 0) return;
        const liveFoes = enemies(u); if (!liveFoes.length) return;
        const tgt = liveFoes.slice().sort((a, b) => Math.abs(a.x - m.x) - Math.abs(b.x - m.x))[0];
        m.dir = tgt.x >= m.x ? 1 : -1;
        const ox0 = (m.kind === 'hollow' && m._drawX != null) ? m._drawX : m.x;
        const oy0 = (m.kind === 'hollow' && m._drawY != null) ? m._drawY : (m.y - 46);
        B.watch = ox0;
        if (walkT > 0) {
          m.walkTarget = clamp(m.x + m.dir * Math.min(180, Math.max(24, Math.abs(tgt.x - m.x) - 65)), 30, worldW() - 30);
          m.walkSpeed = 235; m.walkPhase = 0;
          setCam({ x: m.x, y: clamp(m.y - 42, 420, 760), zoom: 0.93, speed: 4.0, life: walkT + 0.72, followFn: () => m.hp > 0 ? { x: m.x, y: clamp(m.y - 42, 420, 760) } : null });
        } else {
          setCam({ x: ox0, y: clamp(oy0, 385, 760), zoom: 0.94, speed: 4.2, life: focusT + 0.65 });
        }
        const mult = m.kind === 'hollow' ? (0.80 + 0.18 * m.rank) : (0.58 + 0.12 * m.rank);
        const dmg = Math.round(m.atk * mult);
        const rng = minionRange(m.kind, m.rank);
        const postMoveDist = m.kind === 'husk' ? Math.abs(tgt.x - (m.walkTarget ?? m.x)) : Math.abs(tgt.x - m.x);
        if (postMoveDist > rng) {
          if (m.kind === 'hollow') {
            const stepX = clamp(m.x + m.dir * Math.min(360, Math.abs(tgt.x - m.x) - rng * 0.65), 85, worldW() - 85);
            m.flyTarget = { x: stepX, hoverY: 118 + rand() * 55, speed: 540 };
            setCam({ x: stepX, y: clamp(floorAt(stepX) - 70, 395, 760), zoom: 0.88, speed: 4.0, life: 0.85 });
          }
          label(m, m.kind === 'hollow' ? 'Closing in…' : 'Advancing…', m.kind === 'hollow' ? '#7ce4ff' : '#d8a6ff');
          m.turnsLeft--;
          if (m.turnsLeft <= 0) scheduleBeat(walkT + 0.55, () => { evaporateMinion(m); m.hp = 0; B.minions = B.minions.filter(x => x.hp > 0); });
          return;
        }
        const doMeleeDive = m.kind === 'hollow' && rand() < 0.48;
        let flyLead = 0;
        if (m.kind === 'hollow') {
          if (doMeleeDive) {
            const side = m.x <= tgt.x ? -1 : 1;
            const diveX = clamp(tgt.x + side * 74, 55, worldW() - 55);
            const diveDist = Math.abs(diveX - m.x);
            flyLead = clamp(diveDist / 680, 0.28, 0.65);
            m.flyTarget = { x: diveX, hoverY: 88, speed: Math.max(580, diveDist / flyLead) };
            setCam({ x: (m.x + tgt.x) * 0.5, y: clamp(tgt.y - 60, 405, 760), zoom: 0.90, speed: 4.5, life: flyLead + 0.95, followFn: () => m.hp > 0 ? { x: m._drawX ?? m.x, y: clamp((m._drawY ?? (m.y - 90)) + 20, 390, 760) } : null });
          } else {
            // Wander to a lively new aerial vantage point before firing!
            const wanderX = clamp(m.x + (rand() - 0.5) * 340 + (tgt.x - m.x) * 0.18, 85, worldW() - 85);
            const wanderHover = 115 + rand() * 82;
            const wDist = Math.abs(wanderX - m.x);
            flyLead = clamp(wDist / 520, 0.26, 0.55);
            m.flyTarget = { x: wanderX, hoverY: wanderHover, speed: Math.max(460, wDist / flyLead) };
            setCam({ x: wanderX, y: clamp(floorAt(wanderX) - 70, 395, 760), zoom: 0.91, speed: 4.2, life: flyLead + 0.72 });
          }
        }
        const strikeAt = walkT + focusT + flyLead;
        scheduleBeat(strikeAt, () => {
          if (m.hp <= 0 || tgt.hp <= 0) return;
          m.dir = tgt.x >= m.x ? 1 : -1;
          if (m.kind === 'husk') { m.fireAnim = 0.72; m.firePhase = 0; }
          const ox = (m.kind === 'hollow' && m._drawX != null) ? m._drawX : m.x;
          const oy = (m.kind === 'hollow' && m._drawY != null) ? m._drawY : (m.y - 42);
          const mx = m.kind === 'hollow' ? (ox + m.dir * 52) : (ox + m.dir * 26);
          const my = m.kind === 'hollow' ? (oy + 6) : oy;
          B.watch = (mx + tgt.x) * 0.5;
          setCam({ x: tgt.x, y: clamp(tgt.y - 48, 415, 760), zoom: 0.93, tilt: m.dir * 0.012, speed: 4.4, life: 0.88 });
          if (m.kind === 'hollow' && doMeleeDive) {
            // Crisp spectral aerial melee dive-slash!
            B.auras.push({ kind: 'hollow_slash', u: tgt, dir: m.dir, life: 0.46, max: 0.46 });
            damage(tgt, Math.round(dmg * 1.12));
            tgt.vibe = 0.48;
            B.camPunch = Math.max(B.camPunch || 0, 0.065);
            B.shake = Math.max(B.shake, 9);
            B.fx.push({ ring: 132, life: 0.38, max: 0.38, x: tgt.x, y: tgt.y - 54, col: '#6ce8ff', vx: 0, vy: 0 });
            spawnSparks(tgt.x, tgt.y - 54, '#9ef6ff', 26, 440);
            burst(tgt.x, tgt.y - 54, '#38b6ff', 18);
            chime('shot');
            // Dart back to a fresh elevated aerial perch after slashing!
            scheduleBeat(0.24, () => {
              if (m.hp <= 0) return;
              const retreatX = clamp(tgt.x + (rand() < 0.5 ? -1 : 1) * (170 + rand() * 240), 90, worldW() - 90);
              m.flyTarget = { x: retreatX, hoverY: 120 + rand() * 75, speed: 560 };
            });
          } else if (m.kind === 'hollow') {
            B.beams.push({ kind: 'hollow_beam', x1: mx, y1: my, x2: tgt.x, y2: tgt.y - 52, col: '#38b6ff', w: 14, life: 0.48, max: 0.48 });
            B.fx.push({ ring: 54, life: 0.28, max: 0.28, x: mx, y: my, col: '#4cc8ff', vx: 0, vy: 0 });
            spawnSparks(mx, my, '#7ce4ff', 14, 240);
            damage(tgt, dmg);
            tgt.vibe = 0.34;
            B.camPunch = Math.max(B.camPunch || 0, 0.05);
            B.shake = Math.max(B.shake, 7);
            B.fx.push({ ring: 118, life: 0.40, max: 0.40, x: tgt.x, y: tgt.y - 52, col: '#38b6ff', vx: 0, vy: 0 });
            spawnSparks(tgt.x, tgt.y - 52, '#5cd6ff', 22, 380);
            burst(tgt.x, tgt.y - 52, '#38b6ff', 16);
            burst(tgt.x, tgt.y - 52, '#9c6eff', 10);
          } else {
            B.beams.push({ x1: mx, y1: my, x2: tgt.x, y2: tgt.y - 52, col: '#c57cff', w: 8, life: 0.42, max: 0.42 });
            spawnSparks(mx, my, '#d88aff', 10, 240);
            damage(tgt, dmg);
            tgt.vibe = 0.28;
            B.camPunch = Math.max(B.camPunch || 0, 0.04);
            B.shake = Math.max(B.shake, 5);
            spawnSparks(tgt.x, tgt.y - 52, '#d88aff', 16, 320);
            burst(tgt.x, tgt.y - 52, '#c57cff', 14);
          }
          chime('hit');
        });
        m.turnsLeft--;
        if (m.turnsLeft <= 0) scheduleBeat(strikeAt + 0.58, () => { evaporateMinion(m); m.hp = 0; B.minions = B.minions.filter(x => x.hp > 0); });
      });
      cumDelay += walkT + focusT + (m.kind === 'hollow' ? 1.15 : 0.62);
    }
  }
  B.minions = B.minions.filter(m => m.hp > 0);
  return anyActed ? cumDelay + 0.15 : 0;
}

// Bombardier signature: Kamikaze Beetle detonation (R1 normal, R2+ cluster shrapnel)
function detonateKamikaze(m, wasHitByEnemy) {
  if (!m || m.hp <= 0) return;
  m.hp = 0;
  const u = m.owner;
  const mult = m.rank >= 3 ? (1.65 + 0.15 * (m.rank - 3)) : 1.45;
  const rad = 128;
  emit8(21, m.x, m.y - 35, 290, 0.72);
  burst(m.x, m.y - 30, '#ff982b', 38);
  B.fx.push({ ring: rad, life: 0.45, x: m.x, y: m.y - 25, col: '#ffae38', vx: 0, vy: 0 });
  if (S.fx) B.shake = 10;
  chime('hit');
  const foes = enemies(u);
  for (const v of foes) {
    if (Math.abs(v.x - m.x) <= rad + 45) {
      damage(v, Math.round(m.atk * mult));
    }
  }
  // R2 (when hit) or R3+ (always): cluster shrapnel to distant foes!
  if ((m.rank === 2 && wasHitByEnemy) || m.rank >= 3) {
    label(m, '💥 CLUSTER!', '#ffde63');
    for (const v of foes) {
      const shrap = Math.round(m.atk * (0.55 + 0.10 * m.rank));
      B.beams.push({ x1: m.x, y1: m.y - 35, x2: v.x, y2: v.y - 48, col: '#ffae38', w: 5, life: 0.42, max: 0.42 });
      damage(v, shrap);
      emit8(21, v.x, v.y - 45, 200, 0.58);
      burst(v.x, v.y - 45, '#ff8d29', 16);
    }
  }
  if (!B.immovable) crack7(m.x, 76, 36);
}

// Splash damage vs minions (handles Kamikaze R2 explode-on-hit, R3+ dodge, and Dark Pact death-explosion)
function hitMinionsAt(x, y, rad, dmg, attacker) {
  if (!B || !B.minions || !B.minions.length) return;
  for (const m of B.minions.slice()) {
    if (m.hp <= 0 || m.team === attacker.team) continue;
    if (Math.hypot(m.x - x, m.y - y) > rad + 42) continue;
    // Kamikaze Beetle Rank 3+: always dodges enemy shots!
    if (m.kind === 'kamikaze' && m.dodgesAll) {
      m.x = clamp(m.x + m.dir * 38, 30, worldW() - 30);
      m.y = floorAt(m.x);
      emit8(32, m.x, m.y - 32, 160, 0.50);
      label(m, 'DODGE!', '#7effc4');
      continue;
    }
    // Kamikaze Beetle Rank 2: explodes immediately + cluster shrapnel if hit!
    if (m.kind === 'kamikaze' && m.rank === 2) {
      detonateKamikaze(m, true);
      continue;
    }
    m.hp = Math.max(0, m.hp - Math.round(dmg));
    m.hit = 1;
    label(m, '−' + Math.round(dmg), '#ffb8a0');
    if (m.hp <= 0) {
      onEntityKilled(m, attacker);
      // Necromancer Dark Pact (ID 68): minion explodes in dark splash on death
      const dp = passiveRank(m.owner, 68);
      if (dp > 0) {
        const boom = Math.round(m.owner.atk * (0.45 + 0.12 * dp));
        emit8(28, m.x, m.y - 35, 230, 0.72);
        burst(m.x, m.y - 30, '#b55cff', 28);
        B.fx.push({ ring: 125, life: 0.45, x: m.x, y: m.y - 25, col: '#c57cff', vx: 0, vy: 0 });
        for (const f of enemies(m.owner)) {
          if (Math.abs(f.x - m.x) <= 135) damage(f, boom);
        }
      }
    }
  }
  B.minions = B.minions.filter(m => m.hp > 0);
}


// Minion cap check BEFORE spending SP/CD: lets player replace lowest-HP minion or cancel cleanly!
function checkMinionCapBeforeCast(u, rawId, r) {
  const caps = {
    46: { kind: 'sprite',   max: 2, name: 'Thorn Sprite' },
    51: { kind: 'kamikaze', max: 2, name: 'Kamikaze Beetle' },
    57: { kind: 'turret',   max: 1, name: 'Auto-Turret' },
    66: { kind: 'husk',     max: r >= 4 ? 3 : 2, name: 'Bone Husk' },
  };
  const cfg = caps[rawId];
  if (!cfg) return false;
  const existing = (B.minions || []).filter(m => m.owner === u && m.kind === cfg.kind && m.hp > 0);
  if (existing.length < cfg.max) return false;
  // Find lowest-HP minion of this kind
  const lowest = existing.slice().sort((a, b) => (a.hp / a.max) - (b.hp / b.max))[0];
  const hpInfo = cfg.max === 1
    ? `Your current ${cfg.name} has ${lowest.hp}/${lowest.max} HP.`
    : `Your lowest-HP ${cfg.name} has ${lowest.hp}/${lowest.max} HP.`;
  const replaceLabel = cfg.max === 1 ? `Replace ${cfg.name}` : `Replace Lowest-HP (${lowest.hp} HP)`;
  const body = `<p style="margin:6px 0 14px;line-height:1.45">${cfg.name} limit reached (max ${cfg.max}). ${hpInfo}<br>Replace it to summon a fresh one, or cancel without spending SP or cooldown?</p>`
    + `<div style="display:flex;gap:10px;justify-content:center;margin-top:10px">`
    + `<button id="mcReplaceBtn" class="btn">♻ ${replaceLabel}</button>`
    + `<button id="mcCancelBtn" class="btn alt">✕ Cancel Skill</button>`
    + `</div>`;
  if (typeof modal === 'function') {
    modal('Minion Limit Reached', body, false);
    const rep = document.getElementById('mcReplaceBtn');
    const can = document.getElementById('mcCancelBtn');
    if (rep) rep.onclick = () => {
      lowest.hp = 0;
      B.minions = B.minions.filter(x => x.hp > 0);
      if (typeof closeModal === 'function') closeModal();
      else if (typeof M !== 'undefined' && M) M.innerHTML = '';
      launch();
    };
    if (can) can.onclick = () => {
      if (typeof closeModal === 'function') closeModal();
      else if (typeof M !== 'undefined' && M) M.innerHTML = '';
      B.chosen = -1;
      toast(cfg.name + ' cancelled — no SP spent');
      controls();
    };
  } else {
    toast(`${cfg.name} max (${cfg.max}) reached!`);
    B.chosen = -1;
    controls();
  }
  return true;
}

function spawnMinion(u, kind, rank, x, maxCount, turns, hpMult = 0.38) {
  if (!B.minions) B.minions = [];
  const same = B.minions.filter(m => m.owner === u && m.kind === kind && m.hp > 0);
  if (same.length >= maxCount) { evaporateMinion(same[0]); same[0].hp = 0; }
  B.minions = B.minions.filter(m => m.hp > 0);
  const dp = passiveRank(u, 68); // Dark Pact boosts minion HP & ATK
  const boost = 1 + dp * 0.15;
  const maxHp = Math.max(25, Math.round(u.max * hpMult * boost));
  let sx = clamp(x, 42, worldW() - 42);
  const occupied = (cx) => B.minions.some(o => o.hp > 0 && Math.abs(o.x - cx) < 68);
  if (occupied(sx)) {
    const dir = u.dir || 1;
    for (const off of [78 * dir, -78 * dir, 152 * dir, -152 * dir, 224 * dir, -224 * dir]) {
      const cand = clamp(sx + off, 42, worldW() - 42);
      if (!occupied(cand)) { sx = cand; break; }
    }
  }
  const m = {
    id: B.nextMinionId++,
    kind, owner: u, team: u.team,
    x: sx, y: floorAt(sx),
    hp: maxHp, max: maxHp,
    atk: effectiveAtk(u) * boost,
    flyPhase: rand() * Math.PI * 2,
    flySpeedX: 0.65 + rand() * 1.05,
    flySpeedY: 0.95 + rand() * 1.25,
    flyAmpX: kind === 'hollow' ? (32 + rand() * 36) : (16 + rand() * 20),
    flyAmpY: kind === 'hollow' ? (18 + rand() * 24) : (10 + rand() * 14),
    baseHoverY: kind === 'hollow' ? (78 + rand() * 105) : (58 + rand() * 38),
    flyDirSign: rand() < 0.5 ? 1 : -1,
    wingFps: 14 + rand() * 8,
    rank, turnsLeft: turns,
    dodgesAll: kind === 'kamikaze' && rank >= 3,
    dir: u.dir, hit: 0,
    spawnAnim: (kind === 'husk' || kind === 'kamikaze' || kind === 'turret') ? 0 : 1,
    spawnDur: kind === 'husk' ? 0.92 : kind === 'turret' ? 0.72 : kind === 'kamikaze' ? 0.64 : 0.45,
    _spawnLanded: false,
  };
  B.minions.push(m);
  if (kind === 'husk') {
    // Undead earth-rise: dusty soil burst + swirling necrotic violet magic wisps!
    if (typeof spawnDebris === 'function') spawnDebris(m.x, m.y, 12, 0.95);
    for (let k = 0; k < 10; k++) {
      spawnSmoke(m.x + (rand() - 0.5) * 76, m.y - 6, (rand() - 0.5) * 65, -35 - rand() * 55, 16 + rand() * 10, k % 2 ? 'rgba(116, 86, 62, 0.62)' : 'rgba(154, 82, 232, 0.48)', 1.05, 2.2);
    }
    for (let d = 0; d < 14; d++) {
      B.gather.push({
        x0: m.x + (rand() - 0.5) * 90, y0: m.y + 6,
        tx: m.x + (rand() - 0.5) * 40, ty: m.y - 55 - rand() * 55,
        swirl: (d % 2 ? 1 : -1) * (28 + rand() * 32),
        delay: d * 0.03, dur: 0.68, t: 0,
        col: d % 3 === 0 ? '#e6d4ff' : d % 2 ? '#b86cff' : '#8b5e3c',
        size: 4.5 + rand() * 2.5
      });
    }
    B.fx.push({ ring: 118, life: 0.48, max: 0.48, x: m.x, y: m.y - 6, col: '#b86cff', vx: 0, vy: 0 });
    B.shake = Math.max(B.shake || 0, 7); chime('summon');
  } else if (kind === 'kamikaze') {
    // Burrow pop-out: soil clods + gunpowder smoke + glowing fuse sparks!
    if (typeof spawnDebris === 'function') spawnDebris(m.x, m.y, 9, 0.9);
    for (let k = 0; k < 7; k++) {
      spawnSmoke(m.x + (rand() - 0.5) * 54, m.y - 8, (rand() - 0.5) * 60, -32 - rand() * 42, 13 + rand() * 8, k % 2 ? 'rgba(136, 98, 66, 0.58)' : 'rgba(255, 148, 42, 0.42)', 0.85, 1.9);
    }
    spawnSparks(m.x, m.y - 16, '#ffbe42', 18, 320);
    B.fx.push({ ring: 96, life: 0.40, max: 0.40, x: m.x, y: m.y - 8, col: '#ff9832', vx: 0, vy: 0 });
    chime('shot');
  } else if (kind === 'turret') {
    // Sky drop-pod deployment: high thruster steam puff!
    for (let k = 0; k < 6; k++) {
      spawnSmoke(m.x + (rand() - 0.5) * 32, m.y - 210 - rand() * 70, (rand() - 0.5) * 35, -25 - rand() * 35, 16 + rand() * 8, 'rgba(220, 212, 198, 0.48)', 0.78, 1.9);
    }
    spawnSparks(m.x, m.y - 230, '#ffd866', 14, 240);
    chime('shot');
  } else {
    burst(m.x, m.y - 30, kind === 'sprite' ? '#63f2ad' : '#c57cff', 22);
  }
  return m;
}

function setCam(opts) {
  if (!B) return;
  const life = opts.life ?? 1.2;
  B.cam = {
    x: opts.x ?? null,
    y: opts.y ?? 480,
    zoom: opts.zoom ?? null,
    span: opts.span ?? 0,
    tilt: opts.tilt ?? 0,
    dim: opts.dim ?? 0,
    dimCol: opts.dimCol || '#090616',
    lightX: opts.lightX ?? opts.x ?? null,
    lightY: opts.lightY ?? 460,
    lightR: opts.lightR ?? 280,
    lightCol: opts.lightCol || '#ffe49966',
    speed: opts.speed ?? 6.5,
    followFn: opts.followFn || null,
    life, max: life,
  };
}

function pulseFlash(alpha = 0.28, col = '#fff6d6') {
  if (!B) return;
  B.flash = Math.max(B.flash || 0, alpha);
  B.flashCol = col;
}

function centerOf(u) {
  if (!u || typeof u !== 'object' || !Number.isFinite(u.x) || !Number.isFinite(u.y)) return [0, 0];
  if (typeof unitCenter === 'function' && u.size != null) {
    const res = unitCenter(u);
    if (Array.isArray(res) && Number.isFinite(res[0]) && Number.isFinite(res[1])) return res;
  }
  return [u.x, u.y - (u.size ? u.size * 116 : 0)];
}

function spawnSmoke(x, y, vx, vy, r, col = 'rgba(180,180,185,0.65)', life = 0.72, grow = 1.8) {
  if (!B) return;
  if (!B.smokes) B.smokes = [];
  if (B.smokes.length >= 64) B.smokes.shift();
  B.smokes.push({ x, y, vx, vy, r, col, life, max: life, grow });
}

function playDivineReviveFx(u, isRebirth = false) {
  if (!B || !u) return;
  const cx = u.x, cy = u.y - 54;
  B.watch = cx;
  setCam({
    x: cx, y: clamp(u.y - 45, 425, 480), zoom: 0.95,
    dim: 0.58, dimCol: '#070c1a',
    lightX: cx, lightY: cy, lightR: 320, lightCol: '#ffe89988',
    speed: 5.5, life: 1.85
  });
  // Spawn 28 luminous soul-sprites across the entire battlefield converging to the hero!
  if (!B.gather) B.gather = [];
  for (let k = 0; k < 28; k++) {
    const spreadX = (rand() - 0.5) * 980;
    const spreadY = -60 - rand() * 380;
    const x0 = clamp(cx + spreadX, 40, worldW() - 40);
    const y0 = clamp(cy + spreadY, -120, floorAt(x0) - 18);
    B.gather.push({
      x0, y0, tx: cx, ty: cy,
      t: 0, delay: rand() * 0.35, dur: 0.72 + rand() * 0.28,
      col: k % 3 === 0 ? '#ffffff' : k % 2 ? '#ffe97d' : '#8effc8',
      size: 5 + rand() * 5, swirl: (rand() - 0.5) * 140
    });
  }
  chime('ult');
  scheduleBeat(0.92, () => {
    pulseFlash(0.34, '#eefce0');
    B.auras.push({ kind: 'mend', u, life: 1.55, max: 1.55 });
    B.fx.push({ ring: 220, life: 0.65, max: 0.65, x: cx, y: cy, col: '#ffe875', vx: 0, vy: 0 });
    B.fx.push({ ring: 140, life: 0.48, max: 0.48, x: cx, y: cy, col: '#ffffff', vx: 0, vy: 0 });
    spawnSparks(cx, cy, '#fff3a8', 34, 380);
    spawnSparks(cx, cy, '#8effc8', 22, 320);
    label(u, isRebirth ? '✦ DIVINE REBIRTH ✦' : '✦ REBIRTH SEED ✦', '#fff2a6');
    chime('loot');
  });
}
function onReviveTriggerDrop2(u) { playDivineReviveFx(u, true); }

const ULT_SKILL_HUES = {
  5: '#ffe46b',  // Starfall Barrage — starlight gold
  11: '#5effb8', // Gale Phantom — emerald wind
  17: '#ff6e24', // Meteor Shower — molten magma orange-red
  23: '#7ef4ff', // Absolute Zero — cryo-diamond ice cyan
  29: '#ffe066', // Unbreakable — imperial cathedral gold
  35: '#ff8c24', // Cataclysm Shatter — volcanic amber
  41: '#78ffad', // Worldtree Blessing — verdant sunlit emerald
  47: '#b85cff', // Plague of Thorns — venomous royal amethyst
  53: '#ff5c24', // Carpet Airstrike — incendiary crimson-orange
  59: '#ffdf5c', // Orbital Rail — solar plasma gold
  65: '#c86bff', // Death Sentence — spectral violet
  71: '#4cc8ff', // Legion of the Hollow — electric ghost cyan
};
function ultSkillHue(rawId, sk) {
  return ULT_SKILL_HUES[rawId] || CLASSES[sk?.job || 0]?.accent || '#ffd653';
}

function ultCamY(x, lift = 68) {
  return clamp(floorAt(clamp(x, 24, worldW() - 24)) - lift, 395, 660);
}
function ultFoeFrame(units, pad = 420, maxZ = 0.86) {
  const minZ = clamp(1280 / worldW(), 0.44, 2 / 3);
  if (!units || !units.length) return { x: worldW() * 0.5, y: 468, zoom: minZ };
  const xs = units.map(f => f.x);
  const lo = Math.min(...xs), hi = Math.max(...xs);
  const x = clamp((lo + hi) * 0.5, 220, worldW() - 220);
  const maxGround = Math.max(...units.map(f => floorAt(clamp(f.x, 24, worldW() - 24))));
  const y = clamp(maxGround - 72, 405, 650);
  const zoom = clamp(1140 / ((hi - lo) + pad), minZ, maxZ);
  return { x, y, zoom };
}
function ultOpeningFrame(u, rawId, savedMark) {
  const foes = enemies(u);
  const tx = savedMark ?? (closest(u)?.x ?? clamp(u.x + u.dir * 320, 60, worldW() - 60));
  const nearFoe = foes.slice().sort((a, b) => Math.abs(a.x - tx) - Math.abs(b.x - tx))[0];
  const col = ultSkillHue(rawId, skillById(rawId));
  if (rawId === 5) return { x: tx, y: ultCamY(tx, 72), zoom: 0.82, dim: 0.50, dimCol: '#09071a', lightX: tx, lightY: floorAt(tx) - 80, lightR: 360, lightCol: '#ffe87577' };
  if (rawId === 11) { const fr = ultFoeFrame([u, ...foes], 400, 0.86); return { ...fr, dim: 0.48, dimCol: '#061714', lightX: fr.x, lightY: fr.y - 25, lightR: 420, lightCol: '#5effb866' }; }
  if (rawId === 17) return { x: tx, y: ultCamY(tx, 82), zoom: 0.80, dim: 0.55, dimCol: '#140808', lightX: tx, lightY: floorAt(tx) - 85, lightR: 400, lightCol: '#ff882877' };
  if (rawId === 23) return { x: u.x, y: ultCamY(u.x, 62), zoom: 0.92, dim: 0.56, dimCol: '#051120', lightX: u.x, lightY: u.y - 55, lightR: 320, lightCol: '#7ef4ff88' };
  if (rawId === 29) return { x: u.x, y: ultCamY(u.x, 76), zoom: 0.96, dim: 0.60, dimCol: '#120d06', lightX: u.x, lightY: u.y - 62, lightR: 380, lightCol: '#ffe06699' };
  if (rawId === 35) { const fr = ultFoeFrame(foes, 420, 0.88); return { ...fr, dim: 0.56, dimCol: '#140a08', lightX: fr.x, lightY: fr.y - 25, lightR: 380, lightCol: '#ffae4288' }; }
  if (rawId === 41) return { x: u.x, y: ultCamY(u.x, 92), zoom: 0.94, dim: 0.58, dimCol: '#061811', lightX: u.x, lightY: u.y - 100, lightR: 420, lightCol: '#b8ffd6aa' };
  if (rawId === 47) { const fr = ultFoeFrame(foes, 420, 0.88); return { ...fr, dim: 0.58, dimCol: '#0e0718', lightX: fr.x, lightY: fr.y - 25, lightR: 380, lightCol: '#9e44ff77' }; }
  if (rawId === 53) return { x: u.x, y: ultCamY(u.x, 66), zoom: 0.92, dim: 0.48, dimCol: '#140c0a', lightX: u.x, lightY: u.y - 52, lightR: 320, lightCol: '#ff882877' };
  if (rawId === 59) return { x: tx, y: ultCamY(tx, 84), zoom: 0.82, dim: 0.66, dimCol: '#070414', lightX: tx, lightY: floorAt(tx) - 105, lightR: 400, lightCol: '#ffe68088' };
  if (rawId === 65) { const fx = nearFoe ? nearFoe.x : tx; return { x: fx, y: ultCamY(fx, 68), zoom: 0.94, dim: 0.74, dimCol: '#060110', lightX: fx, lightY: floorAt(fx) - 70, lightR: 340, lightCol: '#c57cff88' }; }
  if (rawId === 71) { const sx = clamp(u.x + u.dir * 90, 160, worldW() - 160); return { x: sx, y: ultCamY(sx, 84), zoom: 0.92, dim: 0.54, dimCol: '#070618', lightX: sx, lightY: floorAt(sx) - 90, lightR: 340, lightCol: '#38b6ff77' }; }
  return { x: u.x, y: ultCamY(u.x, 64), zoom: 0.88, dim: 0.50, dimCol: '#0a0718', lightX: u.x, lightY: u.y - 55, lightR: 300, lightCol: col + '66' };
}

function startUltShowcase(rawId, hold = 2.55, camOpts = null) {
  const sk = skillById(rawId);
  const col = ultSkillHue(rawId, sk);
  B.ultShow = { name: (sk?.name || 'ULTIMATE').toUpperCase(), col, life: hold, max: hold };
  if (typeof document !== 'undefined' && document.body) document.body.classList.add('ult-cinema');
  B.waitHold = Math.max(B.waitHold || 0.48, hold);
  const u = actor();
  if (u && camOpts !== false) {
    setCam({
      x: u.x, y: clamp(u.y - 35, 420, 485), zoom: 0.92,
      dim: 0.50, dimCol: camOpts?.dimCol || '#0a0718',
      lightX: u.x, lightY: u.y - 55, lightR: 260, lightCol: col + '66',
      speed: 7, life: Math.min(0.65, hold * 0.4), ...(camOpts || {})
    });
  }
}

function scheduleBeat(delay, fn) {
  if (!B.delayed) B.delayed = [];
  B.delayed.push({ t: delay, fn });
}

function spawnSparks(x, y, col, count = 24, speed = 420) {
  if (!B) return;
  if (!B.sparks) B.sparks = [];
  const cap = 96;
  const n = Math.min(count, 28);
  for (let k = 0; k < n; k++) {
    if (B.sparks.length >= cap) B.sparks.shift();
    const a = rand() * Math.PI * 2;
    const sp = speed * (0.45 + rand() * 0.85);
    const life = 0.28 + rand() * 0.36;
    B.sparks.push({ x, y, vx: cos(a) * sp, vy: sin(a) * sp - 95, col, life, max: life });
  }
}

// Enhanced ballistic impact VFX for Drop 2 shots
function onBlastDrop2(p, x, y, hitEnemy = true, hitTarget = null) {
  if (!B || !p) return;
  if (p.rawId === 1) { // Double Tap: emerald arrow + golden-amber bullseye ring
    B.fx.push({ ring: 102, life: 0.36, max: 0.36, x, y, col: '#ffd65c', vx: 0, vy: 0 });
    spawnSparks(x, y, '#ffd65c', 12, 320);
    burst(x, y, '#8eff4f', 14);
  } else if (p.rawId === 42) { // Venom Spore: toxic lime-emerald spore cloud & bubbles
    B.fx.push({ ring: 138, life: 0.48, max: 0.48, x, y, col: '#7cff36', vx: 0, vy: 0 });
    spawnSparks(x, y, '#a4ff4f', 18, 300);
    burst(x, y, '#48d624', 22);
    for (let k = 0; k < 5; k++) spawnSmoke(x + (rand() - 0.5) * 44, y - 10, (rand() - 0.5) * 42, -26 - rand() * 34, 14 + rand() * 8, 'rgba(98, 224, 48, 0.56)', 0.78, 1.9);
  } else if (p.rawId === 43) { // Life Drain: full crimson/emerald leech centered on the enemy's real core, or gentle dissolve on miss!
    const caster = actor();
    if (hitEnemy) {
      const [lx, ly] = hitTarget ? centerOf(hitTarget) : [x, y];
      B.auras.push({ kind: 'life_drain_hit', u: hitTarget || { x: lx, y: ly }, life: 0.72, max: 0.72 });
      B.fx.push({ ring: 152, life: 0.50, max: 0.50, x: lx, y: ly, col: '#ff3864', vx: 0, vy: 0 });
      B.fx.push({ ring: 94, life: 0.38, max: 0.38, x: lx, y: ly, col: '#4effb8', vx: 0, vy: 0 });
      spawnSparks(lx, ly, '#ff426c', 20, 360);
      spawnSparks(lx, ly, '#4effb8', 16, 320);
      burst(lx, ly, '#d9244e', 16);
      if (caster) {
        const [cx, cy] = centerOf(caster);
        for (let o = 0; o < 7; o++) {
          B.gather.push({ x0: lx + (rand() - 0.5) * 28, y0: ly + (rand() - 0.5) * 22, tx: cx, ty: cy, swirl: (rand() - 0.5) * 150, delay: o * 0.045, dur: 0.52, t: 0, col: o % 2 ? '#ff4268' : '#4effb8', size: 6.5 });
        }
      }
    } else {
      B.fx.push({ ring: 68, life: 0.36, max: 0.36, x, y, col: '#8effd2', vx: 0, vy: 0 });
      spawnSparks(x, y, '#9effd8', 14, 180);
      spawnSparks(x, y, '#ff98b4', 10, 150);
      for (let k = 0; k < 14; k++) {
        B.fx.push({ x: x + (rand() - 0.5) * 36, y: y + (rand() - 0.5) * 24, vx: (rand() - 0.5) * 70, vy: -95 - rand() * 110, col: k % 3 === 0 ? '#ffffff' : k % 2 ? '#6effc4' : '#ff789a', life: 0.55 + rand() * 0.4 });
      }
    }
  } else if (p.rawId === 3) { // Piercing Arrow: crisp cyan-blue piercing burst
    B.fx.push({ ring: 125, life: 0.42, max: 0.42, x, y, col: '#5cd6ff', vx: 0, vy: 0 });
    B.fx.push({ ring: 68, life: 0.30, max: 0.30, x, y, col: '#d6f7ff', vx: 0, vy: 0 });
    burst(x, y, '#5cd6ff', 24);
    burst(x, y, '#ffffff', 10);
  } else if (p.rawId === 4) { // Hailstorm: crisp emerald-green arrow impact
    B.fx.push({ ring: 95, life: 0.38, max: 0.38, x, y, col: '#5eff8a', vx: 0, vy: 0 });
    burst(x, y, '#5eff8a', 18);
    burst(x, y, '#c8ffd6', 8);
  } else if (p.rawId === 11) { // Gale Phantom: crisp emerald X-slash + sonic ring (zero clutter!)
    B.beams.push({ x1: x - 58, y1: y - 52, x2: x + 58, y2: y + 52, col: '#5effb8', w: 12, life: 0.38, max: 0.38 });
    B.beams.push({ x1: x + 58, y1: y - 52, x2: x - 58, y2: y + 52, col: '#5effb8', w: 12, life: 0.38, max: 0.38 });
    B.fx.push({ ring: 165, life: 0.48, max: 0.48, x, y, col: '#5effb8', vx: 0, vy: 0 });
    burst(x, y, '#6effc2', 26);
    burst(x, y, '#ffffff', 12);
  } else if (p.rawId === 12) { // Fireball: weighty, satisfying fiery detonation + glowing embers
    emit8(21, x, y - 24, 285, 0.70);
    B.fx.push({ ring: 165, life: 0.52, max: 0.52, x, y: y - 16, col: '#ff8a24', vx: 0, vy: 0 });
    B.fx.push({ ring: 92, life: 0.38, max: 0.38, x, y: y - 16, col: '#fff099', vx: 0, vy: 0 });
    spawnSparks(x, y - 16, '#ffb838', 22, 360);
    burst(x, y - 16, '#ff6a1a', 24);
    B.shake = 10;
  } else if (p.rawId === 13) { // Chain Spark: silky-smooth procedural plasma discharge + multi-ring electric halo!
    const [cx, cy] = (hitEnemy && hitTarget) ? centerOf(hitTarget) : [x, y];
    B.auras.push({ kind: 'chain_spark_hit', u: (hitEnemy && hitTarget) ? hitTarget : { x: cx, y: cy }, life: 0.58, max: 0.58 });
    B.fx.push({ ring: 148, life: 0.42, max: 0.42, x: cx, y: cy, col: '#5ceeff', vx: 0, vy: 0 });
    B.fx.push({ ring: 88, life: 0.30, max: 0.30, x: cx, y: cy, col: '#e8fcff', vx: 0, vy: 0 });
    spawnSparks(cx, cy, '#6cf2ff', 18, 460);
    spawnSparks(cx, cy, '#ffffff', 10, 380);
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2 + rand() * 0.55;
      B.bolts.push({ x1: cx, y1: cy, x2: cx + cos(a) * (76 + rand() * 48), y2: cy + sin(a) * (54 + rand() * 34), col: '#7cf5ff', life: 0.38, max: 0.38 });
    }
    const foes = enemies(actor()).filter(f => f.hp > 0 && Math.abs(f.x - cx) <= 380);
    let prev = [cx, cy];
    for (const f of foes) {
      const [fx, fy] = centerOf(f);
      if (f !== hitTarget) {
        B.bolts.push({ x1: prev[0], y1: prev[1], x2: fx, y2: fy, col: '#7cf5ff', life: 0.56, max: 0.56 });
        B.auras.push({ kind: 'chain_spark_hit', u: f, life: 0.46, max: 0.46 });
        B.fx.push({ ring: 96, life: 0.36, max: 0.36, x: fx, y: fy, col: '#84f3ff', vx: 0, vy: 0 });
        spawnSparks(fx, fy, '#8cf7ff', 12, 400);
      }
      prev = [fx, fy];
    }
    scheduleBeat(0.18, () => {
      for (const f of foes) {
        if (f.hp <= 0) continue;
        const [fx, fy] = centerOf(f);
        for (let k = 0; k < 2; k++) {
          const a = rand() * Math.PI * 2;
          B.bolts.push({ x1: fx, y1: fy, x2: fx + cos(a) * 62, y2: fy + sin(a) * 44, col: '#b8fbff', life: 0.28, max: 0.28 });
        }
        spawnSparks(f.x, f.y - 55, '#8cf7ff', 8, 360);
      }
    });
    B.waitHold = Math.max(B.waitHold || 0.48, 0.72);
  } else if (p.rawId === 15) { // Gravity Well: cosmic purple singularity implosion!
    if (!B.vortexes) B.vortexes = [];
    B.vortexes.push({ kind: 'gravity', x, y: y - 42, vx: 0, rad: 360, col: '#a95cff', life: 2.1, max: 2.1 });
    B.waitHold = Math.max(B.waitHold || 0.48, 2.35);
    emit8(13, x, y - 15, 290, 0.78);
    B.fx.push({ ring: 185, life: 0.55, max: 0.55, x, y: y - 10, col: '#a95cff', vx: 0, vy: 0 });
    B.fx.push({ ring: 105, life: 0.42, max: 0.42, x, y: y - 10, col: '#e2c2ff', vx: 0, vy: 0 });
    burst(x, y - 10, '#b266ff', 30);
    burst(x, y - 10, '#e8c4ff', 12);
  } else if (p.rawId === 31) { // Tornado: earthy sandy-tan & ochre dust cyclone dealing sweeping AoE damage!
    const dir = p.vx >= 0 ? 1 : -1;
    const caster = actor();
    const tickDmg = Math.max(6, Math.round(effectiveAtk(caster) * (0.24 + 0.05 * (p.rank || 1))));
    B.vortexes.push({ kind: 'tornado', x, y: floorAt(x), vx: dir * 64, height: 275, col: '#d8b07a', life: 1.85, max: 1.85, owner: caster, dmgTick: 0.30, tickDmg });
    B.fx.push({ ring: 125, life: 0.48, max: 0.48, x, y: floorAt(x) - 24, col: '#d8b07a', vx: 0, vy: 0 });
    burst(x, floorAt(x) - 80, '#e8cda0', 24);
    burst(x, floorAt(x) - 45, '#9c6e42', 16);
    B.shake = Math.max(B.shake, 10);
    B.waitHold = Math.max(B.waitHold || 0.48, 1.65);
  } else if (p.rawId === 33) { // Seismic Slam: clean molten earth crater
    const py = floorAt(x);
    emit8(24, x, py - 40, 295, 0.82);
    spawnUltBurst(4, x, py - 44, 265, 1.0, 0);
    B.fx.push({ ring: 165, life: 0.52, max: 0.52, x, y: py - 20, col: '#ff9638', vx: 0, vy: 0 });
    if (!B.immovable) crack7(x, 82, 42);
    burst(x, py - 24, '#ff8f33', 28);
    burst(x, py - 18, '#7a4f36', 22);
    B.shake = 12;
    B.waitHold = Math.max(B.waitHold || 0.48, 0.95);
  } else if (p.rawId === 48) { // Cluster Bomb: gritty red, orange, dark brown & black demolition plumes!
    B.fx.push({ ring: p.split ? 105 : 145, life: 0.46, max: 0.46, x, y: y - 10, col: '#d93d18', vx: 0, vy: 0 });
    B.fx.push({ ring: p.split ? 62 : 88, life: 0.34, max: 0.34, x, y: y - 10, col: '#ff8a24', vx: 0, vy: 0 });
    for (let k = 0; k < (p.split ? 7 : 11); k++) {
      const cols = ['rgba(28, 20, 18, 0.84)', 'rgba(84, 44, 24, 0.78)', 'rgba(196, 46, 18, 0.75)', 'rgba(255, 118, 28, 0.72)'];
      spawnSmoke(x + (rand() - 0.5) * 44, y - 10 - rand() * 18, (rand() - 0.5) * 115, -55 - rand() * 95, 16 + rand() * 14, cols[k % 4], 0.78 + rand() * 0.32, 2.2);
    }
    spawnSparks(x, y - 12, '#ff6a1a', p.split ? 14 : 24, 410);
    burst(x, y - 14, '#59331d', 16);
    burst(x, y - 14, '#c92a14', 18);
    B.shake = Math.max(B.shake, p.split ? 7 : 11);
  } else if (p.rawId === 49) { // Homing Rocket: punchy missile warhead detonation + billowing smoke!
    emit8(21, x, y - 22, 255, 0.65);
    B.fx.push({ ring: 145, life: 0.46, max: 0.46, x, y: y - 14, col: '#ff7a24', vx: 0, vy: 0 });
    for (let k = 0; k < 8; k++) {
      spawnSmoke(x + (rand() - 0.5) * 32, y - 12, (rand() - 0.5) * 95, -50 - rand() * 80, 16 + rand() * 10, k % 2 ? 'rgba(185, 185, 190, 0.70)' : 'rgba(55, 45, 42, 0.76)', 0.85, 2.3);
    }
    spawnSparks(x, y - 14, '#ffae38', 22, 420);
    pulseFlash(0.16, '#ffd285');
    B.shake = 10;
  } else if (p.rawId === 52) { // Napalm Shell: roaring liquid-fire incendiary splash!
    const py = floorAt(x);
    emit8(21, x, py - 28, 300, 0.74);
    B.fx.push({ ring: 185, life: 0.56, max: 0.56, x, y: py - 12, col: '#ff5214', vx: 0, vy: 0 });
    B.fx.push({ ring: 110, life: 0.42, max: 0.42, x, y: py - 12, col: '#ffbe38', vx: 0, vy: 0 });
    for (let k = 0; k < 12; k++) {
      spawnSmoke(x + (rand() - 0.5) * 140, py - 16 - rand() * 20, (rand() - 0.5) * 65, -60 - rand() * 85, 18 + rand() * 14, k % 3 === 0 ? 'rgba(26, 18, 16, 0.84)' : 'rgba(225, 72, 18, 0.68)', 0.92 + rand() * 0.3, 2.2);
    }
    spawnSparks(x, py - 18, '#ff7a1f', 34, 480);
    pulseFlash(0.20, '#ff8f38');
    B.shake = 12;
  } else if (p.rawId === 54) { // Burst Rifle: crisp brass-gold supersonic bullet impact sparks!
    B.fx.push({ ring: 68, life: 0.30, max: 0.30, x, y, col: '#ffd366', vx: 0, vy: 0 });
    spawnSparks(x, y, '#ffcf54', 16, 440);
    spawnSparks(x, y, '#ffffff', 8, 360);
    spawnSmoke(x, y, (rand() - 0.5) * 40, -28, 10, 'rgba(180, 175, 168, 0.52)', 0.46, 1.8);
    B.shake = Math.max(B.shake, 4);
  } else if (p.rawId === 60) { // Shadow Bolt: violent obsidian void-flame detonation centered on enemy core!
    const [sx, sy] = (hitEnemy && hitTarget) ? centerOf(hitTarget) : [x, y];
    B.auras.push({ kind: 'shadow_impact', u: (hitEnemy && hitTarget) ? hitTarget : { x: sx, y: sy }, life: 0.68, max: 0.68 });
    B.fx.push({ ring: 155, life: 0.48, max: 0.48, x: sx, y: sy, col: '#c85cff', vx: 0, vy: 0 });
    B.fx.push({ ring: 92, life: 0.36, max: 0.36, x: sx, y: sy, col: '#f2b8ff', vx: 0, vy: 0 });
    for (let k = 0; k < 8; k++) {
      spawnSmoke(sx + (rand() - 0.5) * 34, sy + (rand() - 0.5) * 26, (rand() - 0.5) * 95, -45 - rand() * 75, 14 + rand() * 9, k % 2 ? 'rgba(26, 10, 44, 0.84)' : 'rgba(148, 52, 224, 0.65)', 0.78, 2.0);
    }
    spawnSparks(sx, sy, '#e89cff', 22, 420);
    spawnSparks(sx, sy, '#9d4dff', 16, 340);
    burst(sx, sy, '#4a1478', 16);
    B.shake = Math.max(B.shake, 9);
  }
}

// Unified Drop 2 skill dispatcher — returns true if handled directly, false to fall through to ballistic shot
function executeDrop2Skill(u, rawId, r, _afterIntro = false) {
  const sk = skillById(rawId);
  if (!sk) return false;

  // Cinematic Black-Screen Gothic Title Card before EVERY Ultimate executes!
  if (sk.kind === 'ultimate' && !_afterIntro) {
    const savedMark = B.mark;
    const cls = CLASSES[sk.job || 0] || {};
    const col = ultSkillHue(rawId, sk);
    const sub = ((cls.name || 'ULTIMATE') + '  •  ULTIMATE').toUpperCase();
    if (typeof document !== 'undefined' && document.body) document.body.classList.add('ult-cinema');
    $('toast').textContent = '';
    B.state = 'wait'; B.elapsed = 0; B.charge = false; B.drag = null;
    B.waitHold = 4.6;
    const _stage = ultOpeningFrame(u, rawId, savedMark);
    controls();
    chime('ult');
    B.ultIntro = {
      name: sk.name || 'Ultimate',
      sub,
      col,
      t: 0,
      dur: 1.98,
      execAt: 1.54,
      executed: false,
      camCut: false,
      camStage: _stage,
      motes: Array.from({ length: 28 }, (_, idx) => ({
        x: 160 + rand() * 960,
        y: 180 + rand() * 360,
        vx: (rand() - 0.5) * 32,
        vy: -16 - rand() * 36,
        r: 1.4 + rand() * 2.6,
        ph: idx * 0.85 + rand() * 3
      })),
      onExec: () => {
        if (!B || B.state === 'end') return;
        B.mark = savedMark;
        B.elapsed = 0;
        B.waitHold = 0.48;
        executeDrop2Skill(u, rawId, r, true);
      }
    };
    return true;
  }

  const atk = effectiveAtk(u);
  const targetX = B.mark ?? (closest(u)?.x ?? clamp(u.x + u.dir * 320, 40, worldW() - 40));
  const foes = enemies(u);
  const foeNear = foes.slice().sort((a, b) => Math.abs(a.x - targetX) - Math.abs(b.x - targetX))[0];
  const shieldMult = 1 + passiveRank(u, 26) * 0.10;
  const healMult = 1 + passiveRank(u, 38) * 0.08;
  const spellMult = 1 + passiveRank(u, 14) * 0.05;

  const finishInstant = (endTurn = true) => {
    u.kick = 1;
    $('toast').textContent = '';
    if (endTurn) {
      B.state = 'wait'; B.elapsed = 0; B.charge = false; B.drag = null;
    } else {
      if (_afterIntro) B.state = 'ready';
      B.chosen = -1;
    }
    controls();
    return true;
  };

  // --- RANGER ---
  if (rawId === 5) { // Starfall Barrage (Ultimate — calm staggered star-meteor shower)
    const count = 4 + r;
    const hold = 1.25 + count * 0.26 + 0.85;
    const f5 = ultOpeningFrame(u, 5, targetX);
    B.watch = f5.x;
    startUltShowcase(5, hold, { ...f5, speed: 2.6, life: hold + 0.12 });
    chime('ult');
    for (let k = 0; k < count; k++) {
      const px = clamp(targetX + (k - (count - 1) / 2) * 68, 45, worldW() - 45);
      const py = floorAt(px);
      B.showers.push({
        kind: 'star', x0: px - 220, y0: -140, tx: px, ty: py - 18,
        delay: 0.62 + k * 0.24, dur: 0.52, t: 0, hit: false,
        onImpact: () => {
          B.auras.push({ kind: 'star_burst', u: { x: px, y: py - 36 }, life: 0.62, max: 0.62 });
          B.fx.push({ ring: 148, life: 0.48, max: 0.48, x: px, y: py - 36, col: '#ffe875', vx: 0, vy: 0 });
          B.fx.push({ ring: 82, life: 0.34, max: 0.34, x: px, y: py - 36, col: '#ffffff', vx: 0, vy: 0 });
          spawnSparks(px, py - 38, '#fff7c2', 22, 380);
          spawnSparks(px, py - 38, '#ffd44d', 16, 300);
          for (let sm = 0; sm < 4; sm++) {
            spawnSmoke(px + (rand() - 0.5) * 52, py - 14, (rand() - 0.5) * 65, -42 - rand() * 52, 14 + rand() * 8, sm % 2 ? 'rgba(42, 26, 20, 0.55)' : 'rgba(255, 204, 76, 0.40)', 0.78, 1.9);
          }
          if (!B.immovable && typeof deformTerrain === 'function') deformTerrain(px, 76, 26, 'burn');
          else if (typeof addTerrainScar === 'function') addTerrainScar(px, 84, 'burn', 0.95, 5);
          B.shake = 12; chime('hit');
          for (const f of foes) if (f.hp > 0 && Math.abs(f.x - px) <= 105) {
            damage(f, Math.round(atk * (0.85 + 0.18 * r)));
            f.vibe = 0.46;
            f.x = clamp(f.x + (rand() - 0.5) * 14, 26, worldW() - 26);
            f.y = floorAt(f.x);
            B.bolts.push({ x1: px, y1: py - 38, x2: f.x, y2: f.y - 54, col: '#fff2a6', life: 0.36, max: 0.36 });
            B.fx.push({ ring: 108, life: 0.38, max: 0.38, x: f.x, y: f.y - 52, col: '#ffe875', vx: 0, vy: 0 });
            spawnSparks(f.x, f.y - 54, '#fff7c2', 14, 340);
          }
        }
      });
    }
    return finishInstant(true);
  }
  if (rawId === 6) { // Blink (afterimage + glowing warp ribbon)
    const oldX = u.x, oldY = u.y;
    u.x = clamp(u.x + u.dir * (90 + r * 16), 34, worldW() - 34);
    u.y = floorAt(u.x);
    B.ghosts.push({ kind: 'blink', u, x: oldX, y: oldY, x2: u.x, y2: u.y, dir: u.dir, col: '#5cf7ff', life: 0.65, max: 0.65 });
    emit8(14, oldX, oldY - 52, 185, 0.52);
    emit8(14, u.x, u.y - 52, 220, 0.58);
    burst(oldX, oldY - 48, '#62ffe4', 16);
    burst(u.x, u.y - 48, '#a6ffff', 22);
    chime('shot');
    return finishInstant(false);
  }
  if (rawId === 7) { // Brushcloak (swirling emerald leaf vortex + jade veil)
    u.veil = 1;
    u.shield = Math.max(u.shield, Math.round((20 + r * 10) * shieldMult));
    u.shieldStyle = 'cloak';
    B.vortexes.push({ kind: 'cloak', x: u.x, y: u.y, vx: 0, height: 120, col: '#5ef29e', life: 1.15, max: 1.15, follow: u });
    emit8(18, u.x, u.y - 58, 240, 0.78);
    burst(u.x, u.y - 52, '#7affb8', 22);
    label(u, 'Evasion + Shield', '#88ffb8');
    chime('loot');
    return finishInstant(false);
  }
  if (rawId === 9) { // Trail Food (golden honeycomb + green berries)
    heal(u, Math.round((24 + r * 10) * healMult));
    u.at = Math.max(0, u.at - (18 + r * 6));
    emit8(30, u.x, u.y - 55, 210, 0.72);
    spawnSparks(u.x, u.y - 48, '#ffd452', 16, 240);
    spawnSparks(u.x, u.y - 48, '#6ef58a', 10, 200);
    label(u, 'Haste!', '#ffd966');
    return finishInstant(false);
  }
  if (rawId === 10) { // Windflight (multi-ghost wind dash + slipstream ribbons)
    const oldX = u.x, oldY = u.y;
    u.x = clamp(u.x + u.dir * (145 + r * 20), 34, worldW() - 34);
    u.y = floorAt(u.x);
    u.velBoost = 1.22 + r * 0.04;
    for (let k = 0; k < 4; k++) {
      const gx = oldX + (u.x - oldX) * (k / 4);
      B.ghosts.push({ kind: 'wind', u, x: gx, y: floorAt(gx), x2: u.x, y2: u.y, dir: u.dir, col: '#69ffb8', life: 0.45 + k * 0.09, max: 0.45 + k * 0.09 });
    }
    emit8(4, oldX, oldY - 52, 210, 0.55);
    emit8(4, u.x, u.y - 52, 235, 0.62);
    burst(u.x, u.y - 45, '#88ffd4', 24);
    label(u, 'Velocity +', '#88ffd4');
    chime('shot');
    return finishInstant(false);
  }
  if (rawId === 11) { // Gale Phantom (Ultimate — guaranteed hit emerald wind-blades through ALL foes!)
    u.veil = 2;
    const waves = 3;
    const hold = 1.20 + waves * 0.30 + 0.85;
    const f11 = ultOpeningFrame(u, 11, targetX);
    B.watch = f11.x;
    startUltShowcase(11, hold, { ...f11, speed: 2.8, life: hold + 0.12 });
    for (let k = 1; k <= 2; k++) {
      const gx = clamp(u.x - u.dir * k * 48, 30, worldW() - 30);
      B.ghosts.push({ kind: 'gale', u, x: gx, y: floorAt(gx), x2: u.x, y2: u.y, dir: u.dir, col: '#5effb8', life: 0.80 + k * 0.14, max: 0.80 + k * 0.14 });
    }
    B.fx.push({ ring: 145, life: 0.45, max: 0.45, x: u.x, y: u.y - 52, col: '#5effb8', vx: 0, vy: 0 });
    spawnSparks(u.x, u.y - 52, '#6effc4', 20, 380);
    label(u, 'Gale Phantom!', '#7effc4');
    chime('ult');
    for (let w = 0; w < waves; w++) {
      for (const f of foes) {
        const tx = f.x, ty = f.y - f.size * 130;
        B.showers.push({
          kind: 'gale', x0: u.x + u.dir * 35, y0: u.y - 58 + (w - 1) * 26, tx, ty,
          delay: 0.58 + w * 0.28, dur: 0.36, t: 0, hit: false,
          onImpact: () => {
            if (f.hp <= 0) return;
            B.beams.push({ x1: tx - 62, y1: ty - 54, x2: tx + 62, y2: ty + 54, col: '#5effb8', w: 12, life: 0.36, max: 0.36 });
            B.beams.push({ x1: tx + 62, y1: ty - 54, x2: tx - 62, y2: ty + 54, col: '#5effb8', w: 12, life: 0.36, max: 0.36 });
            B.fx.push({ ring: 165, life: 0.46, max: 0.46, x: tx, y: ty, col: '#5effb8', vx: 0, vy: 0 });
            B.fx.push({ ring: 95, life: 0.34, max: 0.34, x: tx, y: ty, col: '#d8fff0', vx: 0, vy: 0 });
            spawnSparks(tx, ty, '#6effc4', 24, 480);
            burst(tx, ty, '#3ce896', 16);
            damage(f, Math.round(atk * (0.78 + 0.16 * r)));
            f.vibe = 0.44;
            f.x = clamp(f.x + u.dir * 16, 26, worldW() - 26);
            f.y = floorAt(f.x);
            B.shake = 9; chime('hit');
          }
        });
      }
    }
    return finishInstant(true);
  }

  // --- MAGE ---
  // Fireball (rawId === 12) now falls through to the calm ballistic artillery shot path!
  if (rawId === 16) { // Arcane Nova (Rebuilt 2-Beat Majestic Cosmic Mandala -> Magenta-Cyan Starburst Detonation!)
    const dmg = Math.round(atk * (1.28 + 0.18 * (r - 1)) * spellMult);
    const snapped = foeNear && Math.abs(foeNear.x - targetX) <= 185;
    const cx = snapped ? foeNear.x : clamp(targetX, 60, worldW() - 60);
    const cy = snapped ? (foeNear.y - foeNear.size * 135) : (floorAt(cx) - 65);
    B.watch = cx;
    B.waitHold = Math.max(B.waitHold || 0.48, 1.38);
    setCam({ x: cx, y: 465, zoom: 0.92, dim: 0.48, dimCol: '#0d061c', lightX: cx, lightY: cy, lightR: 320, lightCol: '#d45cff88', speed: 7, life: 1.25 });
    B.auras.push({ kind: 'arcane_nova_charge', u: { x: cx, y: cy }, life: 0.36, max: 0.36 });
    chime('ult');
    scheduleBeat(0.32, () => {
      pulseFlash(0.28, '#e8c8ff');
      B.auras.push({ kind: 'arcane_nova_blast', u: { x: cx, y: cy }, life: 0.88, max: 0.88 });
      B.fx.push({ ring: 285, life: 0.62, max: 0.62, x: cx, y: cy, col: '#d45cff', vx: 0, vy: 0 });
      B.fx.push({ ring: 205, life: 0.50, max: 0.50, x: cx, y: cy, col: '#5ceeff', vx: 0, vy: 0 });
      B.fx.push({ ring: 115, life: 0.38, max: 0.38, x: cx, y: cy, col: '#ffffff', vx: 0, vy: 0 });
      spawnSparks(cx, cy, '#d45cff', 32, 480);
      spawnSparks(cx, cy, '#5ceeff', 28, 440);
      burst(cx, cy, '#e8a6ff', 24);
      for (const f of foes) if (f.hp > 0 && Math.abs(f.x - cx) <= 225) {
        damage(f, dmg);
        f.vibe = 0.50;
      }
      B.shake = 13; chime('hit');
    });
    return finishInstant(true);
  }
  if (rawId === 17) { // Meteor Shower (Ultimate — staggered meteors with crisp molten impact!)
    const n = 3 + r;
    const hold = 1.50 + n * 0.38 + 1.05;
    const f17 = ultOpeningFrame(u, 17, targetX);
    B.watch = f17.x;
    startUltShowcase(17, hold, { ...f17, speed: 2.6, life: hold + 0.12 });
    chime('ult');
    for (let k = 0; k < n; k++) {
      const px = clamp(targetX + (k - (n - 1) / 2) * 84, 55, worldW() - 55);
      const py = floorAt(px);
      B.showers.push({
        kind: 'meteor', x0: px + 340, y0: -120, tx: px, ty: py - 20,
        delay: 0.58 + k * 0.36, dur: 0.92, t: 0, hit: false,
        onImpact: () => {
          B.watch = px;
          pulseFlash(0.24, '#ffd28a');
          B.camPunch = Math.max(B.camPunch || 0, 0.042);
          B.camTiltKick = (k % 2 ? 1 : -1) * 0.010;
          emit8(21, px, py - 42, 290, 0.72);
          spawnUltBurst(4, px, py - 42, 235, 0.86, 0);
          B.fx.push({ ring: 205, life: 0.56, max: 0.56, x: px, y: py - 24, col: '#ff6e1c', vx: 0, vy: 0 });
          B.fx.push({ ring: 118, life: 0.42, max: 0.42, x: px, y: py - 24, col: '#ffe888', vx: 0, vy: 0 });
          for (let sm = 0; sm < 6; sm++) {
            spawnSmoke(px + (rand() - 0.5) * 76, py - 18 - rand() * 20, (rand() - 0.5) * 95, -62 - rand() * 88, 18 + rand() * 12, sm % 2 ? 'rgba(42, 22, 16, 0.72)' : 'rgba(245, 98, 22, 0.54)', 0.92, 2.2);
          }
          spawnSparks(px, py - 32, '#ffbe42', 32, 500);
          burst(px, py - 30, '#ff8824', 30);
          burst(px, py - 24, '#ff3d12', 22);
          if (!B.immovable) crack7(px, 92, 34, 'burn');
          else if (typeof addTerrainScar === 'function') addTerrainScar(px, 96, 'burn', 1.0, 5);
          B.shake = 18; chime('heavy_hit'); if (typeof triggerHitstop === 'function') triggerHitstop(48);
          for (const f of foes) if (f.hp > 0 && Math.abs(f.x - px) <= 135) {
            damage(f, Math.round(atk * (0.95 + 0.22 * r) * spellMult));
            f.vibe = 0.62;
            f.scorch = true; f.poison = 2; f.dot = Math.ceil(atk * 0.32);
          }
        }
      });
    }
    return finishInstant(true);
  }
  if (rawId === 19) { // Mana Well (Full-sky descending sapphire-blue divine mana ray!)
    heal(u, Math.round((22 + r * 10) * healMult));
    u.rage = Math.min(100, u.rage + 20);
    B.auras.push({ kind: 'mana_well', u, life: 1.45, max: 1.45 });
    B.fx.push({ ring: 155, life: 0.54, max: 0.54, x: u.x, y: u.y - 48, col: '#52b8ff', vx: 0, vy: 0 });
    B.fx.push({ ring: 95, life: 0.42, max: 0.42, x: u.x, y: u.y - 48, col: '#fff2b8', vx: 0, vy: 0 });
    spawnSparks(u.x, u.y - 52, '#6ed4ff', 22, 280);
    spawnSparks(u.x, u.y - 52, '#fff0a8', 14, 240);
    label(u, '+20 Rage', '#7ee8ff');
    chime('loot');
    return finishInstant(false);
  }
  if (rawId === 21) { // Time Rift (aqua-teal + antique brass-gold clockwork)
    u.at = Math.max(0, u.at - (25 + r * 7));
    for (const k in u.cd) if (u.cd[k] > 0) u.cd[k]--;
    emit8(29, u.x, u.y - 58, 235, 0.72);
    B.fx.push({ ring: 145, life: 0.50, max: 0.50, x: u.x, y: u.y - 52, col: '#ffd166', vx: 0, vy: 0 });
    spawnSparks(u.x, u.y - 52, '#ffd166', 14, 260);
    spawnSparks(u.x, u.y - 52, '#5ef5e8', 14, 280);
    label(u, 'Time Rift!', '#75f8ff');
    return finishInstant(false);
  }
  if (rawId === 22) { // Ice Spires (9 beveled crystal spires + glacial frost-shatter after-hit!)
    B.mark = targetX;
    begin7(u, 2, r);
    if (typeof addTerrainScar === 'function') addTerrainScar(targetX, 130, 'frost', 0.92, 5);
    scheduleBeat(0.58, () => {
      for (const f of foes) {
        if (f.hp > 0 && Math.abs(f.x - targetX) <= 210) {
          f.vibe = 0.46;
          B.fx.push({ ring: 132, life: 0.48, max: 0.48, x: f.x, y: f.y - 52, col: '#7cf5ff', vx: 0, vy: 0 });
          B.fx.push({ ring: 74, life: 0.36, max: 0.36, x: f.x, y: f.y - 52, col: '#ffffff', vx: 0, vy: 0 });
          spawnSparks(f.x, f.y - 54, '#a6f8ff', 22, 380);
          spawnSmoke(f.x, f.y - 42, (rand() - 0.5) * 35, -24, 18, 'rgba(185, 246, 255, 0.45)', 0.78, 1.9);
        }
      }
    });
    return true;
  }
  if (rawId === 23) { // Absolute Zero (4-Beat: Collect Frozen Air Dust -> Player -> Direct Cryo Stream to Enemy -> Freeze Sprite!)
    const f23 = ultOpeningFrame(u, 23, targetX);
    B.watch = f23.x;
    startUltShowcase(23, 3.65, { ...f23, speed: 3.0, life: 0.85 });
    u.shield = Math.max(u.shield, Math.round((45 + r * 20) * shieldMult));
    u.mirror = true; u.shieldStyle = 'frost';
    // Beat 1: Collect glowing crystalline ice snowflakes from ALL directions strictly ABOVE ground level!
    if (!B.gather) B.gather = [];
    for (let d = 0; d < 32; d++) {
      const ang = -Math.PI + (d / 31) * Math.PI + (rand() - 0.5) * 0.14; // upper hemisphere: all directions above ground!
      const dist = 145 + rand() * 240;
      const sx = u.x + cos(ang) * dist;
      const sy = Math.min(floorAt(clamp(sx, 20, worldW() - 20)) - 22, u.y - 42 + sin(ang) * (dist * 0.85));
      B.gather.push({
        x0: sx, y0: sy,
        tx: u.x, ty: u.y - 56,
        swirl: (d % 2 ? 1 : -1) * (48 + rand() * 58),
        delay: (d % 8) * 0.032, dur: 0.58, t: 0,
        col: d % 3 === 0 ? '#ffffff' : d % 2 ? '#b8fbff' : '#64e8ff',
        size: 7.5 + rand() * 5.0,
        shape: 'snowflake',
        rot: rand() * Math.PI
      });
    }
    B.fx.push({ ring: 175, life: 0.55, max: 0.55, x: u.x, y: u.y - 52, col: '#84f3ff', vx: 0, vy: 0 });
    spawnSparks(u.x, u.y - 54, '#c8fbff', 18, 240);
    chime('ice');
    // Beat 2: Direct the gathered frozen dust stream from the player into each enemy while camera glides across!
    scheduleBeat(0.72, () => {
      if (foes.length) {
        const fr = ultFoeFrame(foes, 420, 0.90);
        B.watch = fr.x;
        setCam({ x: fr.x, y: fr.y, zoom: fr.zoom, dim: 0.58, dimCol: '#051120', lightX: fr.x, lightY: fr.y - 20, lightR: 380, lightCol: '#7ef4ff88', speed: 3.2, life: 3.05 });
      }
      for (const f of foes) {
        if (f.hp <= 0) continue;
        for (let s = 0; s < 24; s++) {
          B.gather.push({
            x0: u.x + (rand() - 0.5) * 34, y0: u.y - 56 + (rand() - 0.5) * 34,
            tx: f.x + (rand() - 0.5) * 28, ty: f.y - 58 + (rand() - 0.5) * 26,
            swirl: (s % 2 ? 1 : -1) * (32 + rand() * 48),
            delay: s * 0.018, dur: 0.52, t: 0,
            col: s % 3 === 0 ? '#ffffff' : s % 2 ? '#c4fcff' : '#64e8ff',
            size: 7.5 + rand() * 4.5,
            shape: 'snowflake',
            rot: rand() * Math.PI
          });
        }
      }
      chime('shot');
    });
    // Beat 3: Frozen dust converges on enemy -> cryo flash + abszero sprite & shatter animation!
    scheduleBeat(1.36, () => {
      pulseFlash(0.30, '#d2fbff');
      B.camPunch = Math.max(B.camPunch || 0, 0.036);
      for (const f of foes) {
        if (f.hp <= 0) continue;
        B.auras.push({ kind: 'abszero', u: f, life: 1.55, max: 1.55, scale: 1.15 });
        if (typeof addTerrainScar === 'function') addTerrainScar(f.x, 125, 'frost', 1.05, 5);
        B.fx.push({ ring: 220, life: 0.58, max: 0.58, x: f.x, y: f.y - 55, col: '#84f3ff', vx: 0, vy: 0 });
        B.fx.push({ ring: 128, life: 0.44, max: 0.44, x: f.x, y: f.y - 55, col: '#ffffff', vx: 0, vy: 0 });
        spawnSparks(f.x, f.y - 55, '#d6fcff', 28, 420);
        burst(f.x, f.y - 55, '#a8f7ff', 30);
        damage(f, Math.round(atk * (1.45 + 0.28 * r) * spellMult));
        f.vibe = 0.56;
        f.at += 65 + r * 15;
      }
      B.shake = 11; chime('ice');
    });
    return finishInstant(true);
  }

  // --- GUARDIAN ---
  if (rawId === 24) { // Iron Shield (Majestic golden hexagonal Aegis Dome)
    u.shield = Math.max(u.shield, Math.round((28 + r * 12) * shieldMult));
    u.shieldStyle = 'aegis';
    B.auras.push({ kind: 'aegis', u, life: 1.35, max: 1.35 });
    B.fx.push({ ring: 135, life: 0.50, max: 0.50, x: u.x, y: u.y - 52, col: '#ffd670', vx: 0, vy: 0 });
    spawnSparks(u.x, u.y - 52, '#ffe07d', 18, 280);
    label(u, '+' + u.shield + ' Shield', '#ffd670');
    chime('metal');
    return finishInstant(false);
  }
  if (rawId === 25) { // Mirror Carapace (Orbiting crystalline prism shards)
    u.mirror = true; u.mirrorPct = 0.35 + 0.10 * r; u.shieldStyle = 'mirror';
    B.auras.push({ kind: 'prism', u, life: 1.40, max: 1.40 });
    B.fx.push({ ring: 135, life: 0.50, max: 0.50, x: u.x, y: u.y - 52, col: '#9ef4ff', vx: 0, vy: 0 });
    spawnSparks(u.x, u.y - 52, '#c8fbff', 18, 300);
    label(u, 'Reflect!', '#a6f0ff');
    chime('ice');
    return finishInstant(false);
  }
  if (rawId === 27) { // Resolve (Rising golden spirit pillar + runic seal)
    u.shield += Math.round((18 + r * 8) * shieldMult);
    u.shieldStyle = 'aegis';
    u.rage = Math.min(100, u.rage + 15);
    B.auras.push({ kind: 'resolve', u, life: 1.35, max: 1.35 });
    B.fx.push({ ring: 155, life: 0.52, max: 0.52, x: u.x, y: u.y - 30, col: '#ffbe4f', vx: 0, vy: 0 });
    spawnSparks(u.x, u.y - 45, '#ffd466', 24, 340);
    label(u, '+15 Rage', '#ffbe4f');
    chime('ult');
    return finishInstant(false);
  }
  if (rawId === 28) { // Veil of Stone (Orbiting rune-carved monolith stone slabs)
    u.veil = 1;
    u.stoneDR = r >= 4 ? 2 : 1;
    u.shieldStyle = 'stone';
    B.auras.push({ kind: 'stone', u, life: 1.45, max: 1.45 });
    B.fx.push({ ring: 145, life: 0.50, max: 0.50, x: u.x, y: u.y - 38, col: '#d9b589', vx: 0, vy: 0 });
    burst(u.x, u.y - 25, '#c49d72', 20);
    label(u, 'Stone Veil', '#e6c9a8');
    chime('metal');
    return finishInstant(false);
  }
  if (rawId === 29) { // Unbreakable Bastion (Ultimate Buff — Player-Focused Zoom + Majestic Golden Air Clusters!)
    const hold = 2.65;
    const f29 = ultOpeningFrame(u, 29, targetX);
    startUltShowcase(29, hold, { ...f29, speed: 2.8, life: hold + 0.12 });
    B.watch = u.x;
    u.shield += Math.round((75 + r * 35) * shieldMult);
    u.mirror = true; u.stoneDR = 2; u.shieldStyle = 'bastion';
    u.poison = 0; u.wither = 0; u.frailty = 0;
    B.auras.push({ kind: 'bastion', u, life: hold - 0.15, max: hold - 0.15 });
    // Majestic golden & ivory air clusters swirling inward and ascending around the Guardian!
    if (!B.gather) B.gather = [];
    for (let d = 0; d < 32; d++) {
      const ang = (d / 32) * Math.PI * 2 + rand() * 0.4;
      const dist = 135 + rand() * 210;
      B.gather.push({
        x0: u.x + cos(ang) * dist, y0: u.y - 72 + sin(ang) * (dist * 0.62) - 42,
        tx: u.x + (rand() - 0.5) * 44, ty: u.y - 58 - rand() * 48,
        swirl: (d % 2 ? 1 : -1) * (62 + rand() * 75),
        delay: (d % 8) * 0.055, dur: 0.78, t: 0,
        col: d % 4 === 0 ? '#ffffff' : d % 3 === 0 ? '#ff9642' : '#ffe470',
        size: 5.5 + rand() * 3.8
      });
    }
    B.fx.push({ ring: 235, life: 0.68, max: 0.68, x: u.x, y: u.y - 48, col: '#ffe470', vx: 0, vy: 0 });
    B.fx.push({ ring: 145, life: 0.52, max: 0.52, x: u.x, y: u.y - 48, col: '#ff6e42', vx: 0, vy: 0 });
    spawnSparks(u.x, u.y - 55, '#ffe885', 28, 360);
    scheduleBeat(0.68, () => {
      pulseFlash(0.24, '#fff2b8');
      B.camPunch = Math.max(B.camPunch || 0, 0.034);
      B.fx.push({ ring: 265, life: 0.72, max: 0.72, x: u.x, y: u.y - 52, col: '#ffe470', vx: 0, vy: 0 });
      spawnSparks(u.x, u.y - 58, '#fff7cc', 26, 380);
      if (typeof addTerrainScar === 'function') addTerrainScar(u.x, 155, 'bloom', 0.85, 5);
      label(u, '✦ UNBREAKABLE ✦', '#ffe470');
      B.shake = 8; chime('metal');
    });
    chime('ult');
    return finishInstant(false);
  }
  if (rawId === 30) { // Dash
    begin7(u, 4, r);
    return true;
  }
  if (rawId === 33) { // Seismic Slam (Rebuilt 2-Part: Colossal Molten Gauntlet Slam -> Tectonic Ground Shatter!)
    const sx = clamp(targetX, 60, worldW() - 60);
    const sy = floorAt(sx);
    B.watch = sx;
    B.waitHold = Math.max(B.waitHold || 0.48, 1.55);
    setCam({ x: sx, y: 462, zoom: 0.94, dim: 0.44, dimCol: '#140a08', lightX: sx, lightY: sy - 90, lightR: 320, lightCol: '#ff9e3877', speed: 7, life: 1.35 });
    B.auras.push({ kind: 'seismic_fist', u: { x: sx, y: sy }, life: 0.62, max: 0.62 });
    chime('ult');
    scheduleBeat(0.38, () => {
      pulseFlash(0.28, '#ffe09c');
      B.auras.push({ kind: 'seismic_shatter', u: { x: sx, y: sy }, life: 1.08, max: 1.08 });
      B.fx.push({ ring: 165, life: 0.54, max: 0.54, x: sx, y: sy - 16, col: '#ff9824', vx: 0, vy: 0 });
      B.fx.push({ ring: 98, life: 0.42, max: 0.42, x: sx, y: sy - 16, col: '#fff0a8', vx: 0, vy: 0 });
      for (let sm = 0; sm < 8; sm++) {
        spawnSmoke(sx + (rand() - 0.5) * 84, sy - 14 - rand() * 20, (rand() - 0.5) * 100, -65 - rand() * 90, 16 + rand() * 10, sm % 2 ? 'rgba(42, 26, 18, 0.78)' : 'rgba(235, 118, 28, 0.62)', 0.9, 2.2);
      }
      spawnSparks(sx, sy - 24, '#ffbe42', 34, 480);
      burst(sx, sy - 20, '#7a4b2a', 24);
      if (!B.immovable) crack7(sx, 68, 42);
      const dmg = Math.round(atk * (1.28 + 0.18 * (r - 1)));
      const kb = 1 + passiveRank(u, 32) * 0.15;
      for (const f of foes) {
        if (f.hp > 0 && Math.abs(f.x - sx) <= 125) {
          damage(f, dmg);
          f.vibe = 0.56;
          f.at += 32 + r * 6;
          f.x = clamp(f.x + Math.sign(f.x - sx || u.dir) * 42 * kb, 26, worldW() - 26);
          f.y = floorAt(f.x);
        }
      }
      B.shake = 16; chime('hit');
    });
    return finishInstant(true);
  }
  if (rawId === 34) { // Quake
    begin7(u, 3, r);
    return true;
  }
  if (rawId === 35) { // Cataclysm Shatter (Ultimate — 3-Act Cinematic Titan Monolith Drop!)
    const kb = 1 + passiveRank(u, 32) * 0.15;
    const hold = 2.25 + foes.length * 0.42 + 0.95;
    const f35 = ultOpeningFrame(u, 35, targetX);
    B.watch = f35.x;
    startUltShowcase(35, hold, { ...f35, speed: 2.8, life: hold + 0.12 });
    B.auras.push({ kind: 'cataclysm_glow', u, life: 1.45, max: 1.45 });
    B.fx.push({ ring: 220, life: 0.60, max: 0.60, x: u.x, y: u.y - 30, col: '#ffae42', vx: 0, vy: 0 });
    spawnSparks(u.x, u.y - 35, '#ffbe4f', 24, 340);
    chime('ult');
    foes.forEach((f, idx) => {
      const fx = f.x, fy = floorAt(f.x);
      B.showers.push({
        kind: 'monolith', x0: fx, y0: -280, tx: fx, ty: fy - 12,
        delay: 0.78 + idx * 0.40, dur: 0.76, t: 0, hit: false,
        onImpact: () => {
          const hitX = f.hp > 0 ? f.x : fx;
          const hitY = floorAt(hitX);
          B.watch = hitX;
          B.camPunch = Math.max(B.camPunch || 0, 0.036); B.camTiltKick = (idx % 2 ? 1 : -1) * 0.008;
          pulseFlash(0.36, '#ffe8a8');
          if (f.hp <= 0) return;
          B.auras.push({ kind: 'seismic_shatter', u: { x: hitX, y: hitY }, life: 1.15, max: 1.15, scale: 1.24 });
          B.auras.push({ kind: 'cataclysm_impact', u: { x: hitX, y: hitY }, life: 0.92, max: 0.92 });
          B.fx.push({ ring: 275, life: 0.68, max: 0.68, x: hitX, y: hitY - 20, col: '#ffae42', vx: 0, vy: 0 });
          B.fx.push({ ring: 165, life: 0.50, max: 0.50, x: hitX, y: hitY - 20, col: '#fff1a8', vx: 0, vy: 0 });
          spawnSparks(hitX, hitY - 35, '#ffbe4f', 42, 560);
          spawnSparks(hitX, hitY - 35, '#fff4b8', 22, 460);
          damage(f, Math.round(atk * (1.65 + 0.30 * r)));
          f.vibe = 0.68;
          f.x = clamp(f.x + Math.sign(f.x - u.x || u.dir) * 58 * kb, 25, worldW() - 25);
          f.y = floorAt(f.x);
          f.at += 45 + r * 10;
          if (!B.immovable) crack7(hitX, 120, 65);
          B.shake = 18; chime('hit');
        }
      });
    });
    return finishInstant(true);
  }

  // --- HEALER ---
  if (rawId === 36) { // Mend (Optimistic sunlit blessing with rising golden starlight glints!)
    heal(u, Math.round((28 + r * 14) * healMult));
    u.poison = 0; u.wither = 0;
    B.auras.push({ kind: 'mend', u, life: 1.45, max: 1.45 });
    B.fx.push({ ring: 145, life: 0.54, max: 0.54, x: u.x, y: u.y - 50, col: '#ffe875', vx: 0, vy: 0 });
    B.fx.push({ ring: 95, life: 0.42, max: 0.42, x: u.x, y: u.y - 50, col: '#8effc8', vx: 0, vy: 0 });
    spawnSparks(u.x, u.y - 48, '#fff299', 22, 260);
    spawnSparks(u.x, u.y - 48, '#7effb8', 14, 210);
    chime('loot');
    return finishInstant(false);
  }
  if (rawId === 37) { // Sanctum
    const sh = Math.round((24 + r * 10) * shieldMult);
    for (const a of alive().filter(x => x.team === u.team)) {
      a.shield = Math.max(a.shield, sh); a.shieldStyle = 'sanctum';
      B.auras.push({ kind: 'mend', u: a, life: 1.15, max: 1.15 });
      B.fx.push({ ring: 135, life: 0.48, max: 0.48, x: a.x, y: a.y - 52, col: '#8effd2', vx: 0, vy: 0 });
    }
    for (const m of (B.minions || []).filter(x => x.team === u.team)) m.hp = Math.min(m.max, m.hp + sh);
    label(u, 'Sanctum +' + sh, '#8effd2');
    chime('loot');
    return finishInstant(false);
  }
  if (rawId === 39) { // Revive (Divine battlefield soul-gathering ritual with dimming & spotlight!)
    u.revive = 1; u.revivePct = 0.25 + 0.10 * r;
    playDivineReviveFx(u, false);
    return finishInstant(false);
  }
  if (rawId === 40) { // Bloom (pink-magenta & teal-mint blossoms + golden stardust)
    const amt = Math.round((36 + r * 14) * healMult);
    for (const a of alive().filter(x => x.team === u.team)) {
      heal(a, amt);
      B.auras.push({ kind: 'mend', u: a, life: 1.35, max: 1.35 });
      B.fx.push({ ring: 165, life: 0.56, max: 0.56, x: a.x, y: a.y - 52, col: '#ff6ec7', vx: 0, vy: 0 });
      B.fx.push({ ring: 112, life: 0.46, max: 0.46, x: a.x, y: a.y - 52, col: '#5ef5d8', vx: 0, vy: 0 });
      spawnSparks(a.x, a.y - 54, '#ff78cc', 18, 280);
      spawnSparks(a.x, a.y - 54, '#5ef5d8', 14, 240);
      spawnSparks(a.x, a.y - 54, '#ffe566', 12, 220);
      a.regen = 2; a.regenAmt = Math.round((14 + r * 5) * healMult);
    }
    chime('loot');
    return finishInstant(false);
  }
  if (rawId === 41) { // Worldtree Blessing (Ultimate Buff — Player-Focused Zoom + Luminous Air Clusters + Worldtree!)
    const hold = 3.45;
    const f41 = ultOpeningFrame(u, 41, targetX); startUltShowcase(41, hold, { ...f41, speed: 2.8, life: hold + 0.12 });
    B.watch = u.x;
    B.auras.push({ kind: 'worldtree', u, life: 3.25, max: 3.25 });
    // Majestic floating sunlit-gold & emerald air clusters converging around the player & canopy!
    if (!B.gather) B.gather = [];
    for (let d = 0; d < 32; d++) {
      const ang = (d / 32) * Math.PI * 2 + rand() * 0.4;
      const dist = 155 + rand() * 220;
      B.gather.push({
        x0: u.x + cos(ang) * dist, y0: u.y - 110 + sin(ang) * (dist * 0.58) - 45,
        tx: u.x + (rand() - 0.5) * 68, ty: u.y - 68 - rand() * 90,
        swirl: (d % 2 ? 1 : -1) * (65 + rand() * 70),
        delay: (d % 8) * 0.06, dur: 0.88, t: 0,
        col: d % 3 === 0 ? '#fff5ad' : d % 2 ? '#7effb8' : '#d8ffec',
        size: 5.2 + rand() * 3.6
      });
    }
    chime('ult');
    scheduleBeat(0.85, () => {
      pulseFlash(0.28, '#d6ffe6');
      const amt = Math.round((75 + r * 35) * healMult);
      for (const a of alive().filter(x => x.team === u.team)) {
        heal(a, amt);
        a.poison = 0; a.wither = 0; a.frailty = 0;
        a.shield = Math.max(a.shield, Math.round((45 + r * 18) * shieldMult));
        a.shieldStyle = 'sanctum'; a.revive = 1;
        a.at = Math.max(0, a.at - 35);
        B.auras.push({ kind: 'mend', u: a, life: 1.65, max: 1.65 });
        B.fx.push({ ring: 235, life: 0.68, max: 0.68, x: a.x, y: a.y - 52, col: '#ffe875', vx: 0, vy: 0 });
        B.fx.push({ ring: 155, life: 0.52, max: 0.52, x: a.x, y: a.y - 52, col: '#8effc4', vx: 0, vy: 0 });
        spawnSparks(a.x, a.y - 60, '#fff299', 30, 340);
        spawnSparks(a.x, a.y - 60, '#78ffb8', 24, 300);
      }
      if (typeof addTerrainScar === 'function') addTerrainScar(u.x, 195, 'bloom', 1.0, 6);
      label(u, '✦ WORLDTREE BLESSING ✦', '#b8ffd6');
      chime('loot');
    });
    return finishInstant(false);
  }
  if (rawId === 45) { // Briar Lash (Real animated whipping thorny vine + sap burst!)
    if (foeNear) {
      const dmg = Math.round(atk * (1.10 + 0.16 * (r - 1)));
      B.watch = foeNear.x;
      B.waitHold = Math.max(B.waitHold || 0.48, 0.92);
      B.lashes.push({ x1: u.x + u.dir * 22, y1: u.y - 56, x2: foeNear.x, y2: foeNear.y - 54, life: 0.88, max: 0.88 });
      chime('shot');
      scheduleBeat(0.24, () => {
        if (foeNear.hp <= 0) return;
        B.fx.push({ ring: 120, life: 0.42, max: 0.42, x: foeNear.x, y: foeNear.y - 52, col: '#5eff8a', vx: 0, vy: 0 });
        spawnSparks(foeNear.x, foeNear.y - 52, '#62f588', 22, 380);
        spawnSparks(foeNear.x, foeNear.y - 52, '#ff6885', 10, 290);
        burst(foeNear.x, foeNear.y - 52, '#2ec45c', 22);
        damage(foeNear, dmg);
        foeNear.vibe = 0.42;
        // Whip-yank pull: draws enemy closer toward the Healer!
        const pullSign = Math.sign(u.x - foeNear.x);
        if (Math.abs(foeNear.x - u.x) > 120) {
          foeNear.x = clamp(foeNear.x + pullSign * Math.min(78, Math.abs(foeNear.x - u.x) - 108), 26, worldW() - 26);
          foeNear.y = floorAt(foeNear.x);
          spawnSmoke(foeNear.x, foeNear.y - 8, -pullSign * 45, -18, 12, 'rgba(148, 134, 110, 0.48)', 0.55, 1.7);
        }
        foeNear.poison = 2; foeNear.dot = Math.ceil(atk * 0.28);
        B.shake = 14;
        B.camPunch = Math.max(B.camPunch || 0, 0.065);
        B.camTiltKick = (rand() < 0.5 ? 1 : -1) * 0.018;
        chime('hit');
      });
      scheduleBeat(0.46, () => {
        heal(u, Math.round(dmg * 0.45 * healMult));
        spawnSparks(u.x, u.y - 52, '#8effb8', 12, 220);
      });
    }
    return finishInstant(true);
  }
  if (rawId === 46) { // Thorn Sprite (Lush blossoming petal summon swirl!)
    const sx = clamp(u.x + u.dir * 88, 40, worldW() - 40), sy = floorAt(sx);
    spawnMinion(u, 'sprite', r, sx, 2, 3, 0.34);
    B.fx.push({ ring: 115, life: 0.52, max: 0.52, x: sx, y: sy - 58, col: '#78ffb8', vx: 0, vy: 0 });
    spawnSparks(sx, sy - 58, '#8effc8', 24, 260);
    spawnSparks(sx, sy - 58, '#ffe97d', 14, 210);
    burst(sx, sy - 58, '#54e892', 20);
    label(u, 'Thorn Sprite!', '#7effb0');
    chime('loot');
    return finishInstant(false);
  }
  if (rawId === 47) { // Plague of Thorns (Ultimate — Custom Procedural Briar Cataclysm!)
    const hold = 3.35;
    const f47 = ultOpeningFrame(u, 47, targetX);
    B.watch = f47.x;
    startUltShowcase(47, hold, { ...f47, speed: 2.8, life: hold + 0.12 });
    B.fx.push({ ring: 185, life: 0.52, max: 0.52, x: u.x, y: u.y - 45, col: '#a84dff', vx: 0, vy: 0 });
    chime('ult');
    scheduleBeat(0.72, () => {
      B.watch = f47.x;
      let totalDrain = 0;
      foes.forEach((f, idx) => {
        if (f.hp <= 0) return;
        const bx = f.x, by = f.y;
        B.briars.push({ x: bx, y: by, life: 2.35, max: 2.35, seed: idx * 3.1 + 1.2 });
        if (typeof addTerrainScar === 'function') addTerrainScar(bx, 145, 'venom', 0.95, 5);
        scheduleBeat(0.46 + idx * 0.22, () => {
          if (f.hp <= 0) return;
          B.watch = bx;
          pulseFlash(0.24, '#9dffb8');
          const dmg = Math.round(atk * (1.50 + 0.28 * r));
          B.fx.push({ ring: 215, life: 0.62, max: 0.62, x: bx, y: by - 48, col: '#52e87a', vx: 0, vy: 0 });
          B.fx.push({ ring: 125, life: 0.45, max: 0.45, x: bx, y: by - 48, col: '#ff5277', vx: 0, vy: 0 });
          for (let s = 0; s < 7; s++) {
            spawnSmoke(bx + (rand() - 0.5) * 90, by - 24 - rand() * 55, (rand() - 0.5) * 60, -45 - rand() * 55, 16 + rand() * 12, s % 2 ? 'rgba(42, 168, 84, 0.58)' : 'rgba(138, 42, 178, 0.46)', 0.95, 2.0);
          }
          spawnSparks(bx, by - 55, '#68ff96', 28, 440);
          spawnSparks(bx, by - 55, '#ff5c7c', 16, 360);
          damage(f, dmg);
          f.poison = 3; f.dot = Math.ceil(atk * 0.38);
          totalDrain += Math.round(dmg * 0.35);
          B.shake = 13; chime('hit');
        });
      });
      scheduleBeat(0.95, () => {
        if (totalDrain > 0) {
          heal(u, Math.round(totalDrain * healMult));
          B.auras.push({ kind: 'mend', u, life: 1.15, max: 1.15 });
        }
      });
    });
    return finishInstant(true);
  }

  // --- BOMBARDIER ---
  if (rawId === 51) { // Kamikaze Beetle (Signature!)
    spawnMinion(u, 'kamikaze', r, u.x + u.dir * 75, 2, 2, 0.35);
    label(u, r >= 3 ? 'Kamikaze MK-III!' : r === 2 ? 'Kamikaze MK-II!' : 'Kamikaze Beetle!', '#ffbe4f');
    chime('loot');
    return finishInstant(false);
  }
  if (rawId === 53) { // Carpet Airstrike (Ultimate — Player Call-in -> Drone-Tracking Camera -> Enemy Bombing!)
    const bombs = 4 + r;
    const airDir = targetX >= u.x ? 1 : -1;
    const startX = airDir > 0 ? Math.min(u.x - 360, -180) : Math.max(u.x + 360, worldW() + 180);
    const airSpeed = 680;
    const firstDropX = clamp(targetX - ((bombs - 1) / 2) * 78 * airDir, 45, worldW() - 45) - airDir * 125;
    const approachT = Math.max(0.55, Math.abs(firstDropX - startX) / airSpeed);
    const hold = 0.70 + approachT + bombs * 0.24 + 1.25;
    const f53 = ultOpeningFrame(u, 53, targetX);
    B.watch = u.x;
    startUltShowcase(53, hold, { ...f53, speed: 3.0, life: 0.72 });
    chime('ult');
    scheduleBeat(0.18, () => {
      const ty = floorAt(targetX);
      B.fx.push({ ring: 120, life: 0.55, max: 0.55, x: targetX, y: ty - 10, col: '#ff3b28', vx: 0, vy: 0 });
      for (let s = 0; s < 8; s++) {
        scheduleBeat(s * 0.08, () => spawnSmoke(targetX + (rand() - 0.5) * 18, ty - 14, (rand() - 0.5) * 28, -58 - rand() * 35, 11 + rand() * 6, 'rgba(225, 42, 34, 0.58)', 0.85, 2.1));
      }
    });
    scheduleBeat(0.66, () => {
      const flyLife = Math.max(4.6, ((worldW() + 980) / airSpeed));
      const drone = { x: startX, y: 132, vx: airDir * airSpeed, life: flyLife, max: flyLife };
      B.airstrikes.push(drone);
      setCam({
        x: clamp(u.x, 220, worldW() - 220), y: 390, zoom: 0.84, tilt: airDir * 0.008,
        dim: 0.48, dimCol: '#140c0a', lightX: u.x, lightY: u.y - 60, lightR: 380, lightCol: '#ff8a3055',
        speed: 4.0, life: approachT + 0.15,
        followFn: () => {
          const leadX = airDir > 0 ? Math.min(drone.x + 110, targetX) : Math.max(drone.x - 110, targetX);
          const dx = clamp(leadX, 200, worldW() - 200);
          B.watch = dx;
          return { x: dx, y: 392, lightX: clamp(drone.x, 80, worldW() - 80), lightY: 225 };
        }
      });
      for (let k = 0; k < bombs; k++) {
        const px = clamp(targetX + (k - (bombs - 1) / 2) * 78 * airDir, 45, worldW() - 45);
        const py = floorAt(px);
        const dropX = px - airDir * 125;
        const passDelay = Math.max(0.35, Math.abs(dropX - startX) / airSpeed);
        if (k === 0) {
          scheduleBeat(Math.max(0.15, passDelay - 0.08), () => {
            B.watch = targetX;
            setCam({ x: targetX, y: ultCamY(targetX, 74), zoom: 0.88, dim: 0.48, dimCol: '#140c0a', lightX: targetX, lightY: floorAt(targetX) - 55, lightR: 380, lightCol: '#ff782088', speed: 3.6, life: bombs * 0.24 + 1.40 });
          });
        }
        B.showers.push({
          kind: 'bomb', x0: dropX, y0: 148, tx: px, ty: py - 12,
          delay: passDelay, dur: 0.56, t: 0, hit: false,
          onImpact: () => {
            B.watch = px;
            B.camPunch = Math.max(B.camPunch || 0, 0.040);
            B.camTiltKick = (k % 2 ? 1 : -1) * 0.010;
            pulseFlash(0.22, '#ffcf8a');
            emit8(21, px, py - 38, 285, 0.74);
            B.fx.push({ ring: 165, life: 0.52, max: 0.52, x: px, y: py - 16, col: '#ff6a1a', vx: 0, vy: 0 });
            for (let sm = 0; sm < 8; sm++) {
              const cols = ['rgba(26, 18, 16, 0.85)', 'rgba(92, 46, 22, 0.78)', 'rgba(225, 62, 18, 0.75)', 'rgba(255, 148, 36, 0.70)'];
              spawnSmoke(px + (rand() - 0.5) * 48, py - 16 - rand() * 24, (rand() - 0.5) * 95, -75 - rand() * 110, 18 + rand() * 15, cols[sm % 4], 0.95 + rand() * 0.35, 2.3);
            }
            spawnSparks(px, py - 24, '#ff982b', 26, 480);
            burst(px, py - 18, '#54301c', 18);
            for (const f of foes) if (f.hp > 0 && Math.abs(f.x - px) <= 110) { damage(f, Math.round(atk * (0.82 + 0.18 * r))); f.vibe = 0.58; }
            if (!B.immovable) crack7(px, 68, 36);
            B.shake = 18; chime('hit');
          }
        });
      }
    });
    return finishInstant(true);
  }
  if (rawId === 55) { // Piercing Laser (Enhanced 2D Angled Rail-Laser: rank-scaled range, true 2D piercing + prop slicing!)
    const geom = getLaserAimGeom(u, r, false);
    const { mx, y0, endX, endY, dir, ang, rng } = geom;
    u.dir = dir;
    B.waitHold = Math.max(B.waitHold || 0.48, 1.42);
    B.watch = (mx + endX) * 0.5;
    B.beams.push({ kind: 'sight', x1: mx, y1: y0, x2: endX, y2: endY, col: '#ffae38', w: 3.2, life: 0.36, max: 0.36 });
    B.auras.push({ kind: 'laser_charge', u, x: mx, y: y0, dir, life: 0.38, max: 0.38 });
    const lSpan = Math.abs(endX - mx);
    setCam({ x: (mx + endX) * 0.5, y: clamp((y0 + endY) * 0.5, 420, 520), span: lSpan, zoom: clamp(1280 / (lSpan + 360), clamp(1280 / worldW(), 0.44, 0.66), 0.86), dim: 0.32, dimCol: '#120b18', lightX: mx, lightY: y0, lightR: 220, lightCol: '#ffbe4277', speed: 7.5, life: 1.15 });
    chime('metal');
    scheduleBeat(0.36, () => {
      B.beams.push({ kind: 'rail', x1: mx, y1: y0, x2: endX, y2: endY, col: '#ff9624', w: 34 + (r - 1) * 3, life: 0.74, max: 0.74 });
      pulseFlash(0.24, '#ffebb8');
      for (let k = 0; k < 7; k++) {
        spawnSmoke(mx, y0, cos(ang) * (50 + rand() * 85), sin(ang) * 45 - 20 + (rand() - 0.5) * 40, 12 + rand() * 8, 'rgba(215, 200, 185, 0.55)', 0.65, 2.0);
      }
      spawnSparks(mx, y0, '#ffcf5c', 22, 460);
      // Slice & scorch any props intersected by the angled laser beam!
      if (typeof laserHitProps === 'function') laserHitProps(mx, y0, endX, endY);
      const bdx = endX - mx, bdy = endY - y0, blen2 = bdx * bdx + bdy * bdy || 1;
      let firstHitX = (mx + endX) * 0.5;
      for (const f of foes) {
        const [fcx, fcy] = centerOf(f);
        const proj = clamp(((fcx - mx) * bdx + (fcy - y0) * bdy) / blen2, 0, 1);
        const cx = mx + bdx * proj, cy = y0 + bdy * proj;
        const hitDist = Math.hypot(fcx - cx, fcy - cy);
        const hitRad = (f.size || 0.4) * 142 + 24;
        if (hitDist <= hitRad && proj > 0.01) {
          firstHitX = f.x;
          const prevShield = f.shield; f.shield = 0;
          damage(f, Math.round(atk * (1.24 + 0.16 * (r - 1))));
          f.shield = prevShield;
          f.vibe = 0.78;
          B.auras.push({ kind: 'solar_burn', u: f, life: 1.25, max: 1.25 });
          B.fx.push({ ring: 145, life: 0.46, max: 0.46, x: fcx, y: fcy, col: '#ffae38', vx: 0, vy: 0 });
          spawnSparks(fcx, fcy, '#ffe07d', 30, 520);
          spawnSparks(fcx + cos(ang) * 26, fcy + sin(ang) * 26, '#ff681c', 22, 440);
          burst(fcx, fcy, '#ffd86b', 22);
          scheduleBeat(0.32, () => {
            if (f.hp <= 0) return;
            emit8(21, fcx, fcy, 235, 0.62);
            B.fx.push({ ring: 130, life: 0.44, max: 0.44, x: fcx, y: fcy, col: '#ff681c', vx: 0, vy: 0 });
            for (let sm = 0; sm < 6; sm++) spawnSmoke(fcx + (rand() - 0.5) * 32, fcy, (rand() - 0.5) * 65, -45 - rand() * 60, 14 + rand() * 8, 'rgba(42, 28, 22, 0.75)', 0.82, 2.0);
            spawnSparks(fcx, fcy, '#ff8e24', 24, 420);
            B.shake = Math.max(B.shake, 9); chime('hit');
          });
        }
      }
      B.watch = firstHitX;
      B.shake = 13; chime('shot');
    });
    return finishInstant(true);
  }
  if (rawId === 57) { // Auto-Turret (Heavy tactical deployment with dust puff!)
    const tx = clamp(targetX, u.x - 260, u.x + 260), ty = floorAt(tx);
    spawnMinion(u, 'turret', r, tx, 1, 3, 0.40);
    for (let d = 0; d < 7; d++) {
      spawnSmoke(tx + (rand() - 0.5) * 70, ty - 8, (rand() - 0.5) * 85, -24 - rand() * 32, 14 + rand() * 7, 'rgba(158, 126, 92, 0.58)', 0.68, 2.0);
    }
    B.fx.push({ ring: 115, life: 0.42, max: 0.42, x: tx, y: ty - 28, col: '#ffcf6b', vx: 0, vy: 0 });
    label(u, 'Auto-Turret Deployed!', '#ffcf6b');
    chime('metal');
    return finishInstant(false);
  }
  if (rawId === 58) { // EMP Pulse (Rebuilt: Magnetic Ion Implosion -> Spherical Plasma Lattice Shock-Dome + Tesla Arcs!)
    const rad = 205;
    const py = floorAt(targetX);
    B.watch = targetX;
    B.waitHold = Math.max(B.waitHold || 0.48, 1.52);
    B.auras.push({ kind: 'emp_charge', u: { x: targetX, y: py }, life: 0.34, max: 0.34 });
    // Ionized particles rapidly vacuuming inward into the magnetic singularity
    if (!B.gather) B.gather = [];
    for (let d = 0; d < 20; d++) {
      const ang = (d / 20) * Math.PI * 2;
      const dist = 140 + rand() * 90;
      B.gather.push({
        x0: targetX + cos(ang) * dist, y0: py - 46 + sin(ang) * (dist * 0.62),
        tx: targetX, ty: py - 46,
        swirl: (d % 2 ? 1 : -1) * 48,
        delay: (d % 4) * 0.02, dur: 0.28, t: 0,
        col: d % 3 === 0 ? '#ffd04d' : '#6cf0ff',
        size: 4.0 + rand() * 2.5
      });
    }
    setCam({ x: targetX, y: 465, zoom: 0.96, dim: 0.48, dimCol: '#04101c', lightX: targetX, lightY: py - 48, lightR: 310, lightCol: '#5ce8ff88', speed: 5.5, life: 1.32 });
    chime('ice');
    scheduleBeat(0.30, () => {
      pulseFlash(0.28, '#bdf9ff');
      B.camPunch = Math.max(B.camPunch || 0, 0.085);
      B.camTiltKick = (rand() < 0.5 ? 1 : -1) * 0.016;
      B.auras.push({ kind: 'emp_dome', u: { x: targetX, y: py }, rad, life: 1.18, max: 1.18 });
      if (typeof addTerrainScar === 'function') addTerrainScar(targetX, rad * 0.92, 'shock', 0.95, 5);
      B.fx.push({ ring: rad * 1.24, life: 0.62, max: 0.62, x: targetX, y: py - 44, col: '#5ce8ff', vx: 0, vy: 0 });
      B.fx.push({ ring: rad * 0.85, life: 0.48, max: 0.48, x: targetX, y: py - 44, col: '#ffd04d', vx: 0, vy: 0 });
      B.fx.push({ ring: rad * 0.50, life: 0.36, max: 0.36, x: targetX, y: py - 44, col: '#ffffff', vx: 0, vy: 0 });
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2 + rand() * 0.25;
        B.bolts.push({ x1: targetX, y1: py - 44, x2: targetX + cos(a) * rad, y2: py - 44 + sin(a) * (rad * 0.62), col: k % 2 ? '#5ce8ff' : '#ffd04d', life: 0.54, max: 0.54 });
      }
      spawnSparks(targetX, py - 46, '#6cf0ff', 22, 480);
      spawnSparks(targetX, py - 46, '#ffd04d', 14, 420);
      for (const f of foes) {
        if (Math.abs(f.x - targetX) <= rad) {
          f.shield = 0;
          f.rage = Math.max(0, f.rage - (40 + r * 10));
          for (const k in f.cd) if (f.cd[k] > 0) f.cd[k]++;
          damage(f, Math.round(atk * (0.75 + 0.12 * r)));
          f.vibe = 0.48;
          B.bolts.push({ x1: targetX, y1: py - 44, x2: f.x, y2: f.y - 55, col: '#ffffff', life: 0.62, max: 0.62 });
          spawnSparks(f.x, f.y - 55, '#8ef7ff', 18, 400);
          label(f, '⚡ EMP DISABLED!', '#73f5ff');
        }
      }
      B.shake = 13; chime('hit');
    });
    return finishInstant(true);
  }
  if (rawId === 59) { // Orbital Solar Beam (Ultimate — Slower 3-Act Eclipse Lock-On + Vibration + Solar Burn After-Effect!)
    const hold = 3.65;
    const py = floorAt(targetX);
    const f59 = ultOpeningFrame(u, 59, targetX);
    B.watch = f59.x;
    startUltShowcase(59, hold, { ...f59, speed: 2.6, life: hold + 0.12 });
    chime('ult');
    scheduleBeat(0.45, () => {
      B.watch = targetX;
      setCam({ x: f59.x, y: f59.y, zoom: 0.85, dim: 0.70, dimCol: '#070414', lightX: f59.x, lightY: py - 115, lightR: 420, lightCol: '#ffe87577', speed: 2.4, life: hold - 0.30 });
      B.auras.push({ kind: 'orbital_lock', u: { x: targetX, y: py }, life: 0.92, max: 0.92 });
      B.beams.push({ kind: 'sight', x1: targetX, y1: -220, x2: targetX, y2: py + 8, col: '#fff2a6', w: 5, life: 0.88, max: 0.88 });
      chime('metal');
    });
    scheduleBeat(1.48, () => {
      pulseFlash(0.44, '#fff8d6');
      setCam({ x: f59.x, y: f59.y + 8, zoom: 0.90, tilt: 0.006, dim: 0.68, dimCol: '#070414', lightX: f59.x, lightY: py - 70, lightR: 480, lightCol: '#fff0a8bb', speed: 2.6, life: hold - 1.35 });
      B.beams.push({ kind: 'orbital', x1: targetX, y1: -240, x2: targetX, y2: py + 18, col: '#ffcf4d', w: 126, life: 1.48, max: 1.48 });
      B.fx.push({ ring: 300, life: 0.78, max: 0.78, x: targetX, y: py - 24, col: '#ffe875', vx: 0, vy: 0 });
      B.fx.push({ ring: 195, life: 0.58, max: 0.58, x: targetX, y: py - 24, col: '#ffffff', vx: 0, vy: 0 });
      spawnSparks(targetX, py - 35, '#fff099', 52, 620);
      spawnSparks(targetX, py - 35, '#ff8e24', 36, 520);
      for (let sm = 0; sm < 14; sm++) {
        spawnSmoke(targetX + (rand() - 0.5) * 160, py - 15, (rand() - 0.5) * 115, -75 - rand() * 125, 22 + rand() * 14, sm % 2 ? 'rgba(255, 240, 200, 0.58)' : 'rgba(255, 148, 42, 0.54)', 1.35, 2.4);
      }
      for (const f of foes) {
        if (Math.abs(f.x - targetX) <= 145) {
          const prevShield = f.shield; f.shield = 0;
          damage(f, Math.round(atk * (2.15 + 0.35 * r)));
          f.shield = prevShield;
          f.vibe = 1.45;
          B.auras.push({ kind: 'solar_burn', u: f, life: 1.95, max: 1.95 });
          scheduleBeat(0.95, () => {
            if (f.hp <= 0) return;
            B.fx.push({ ring: 145, life: 0.48, max: 0.48, x: f.x, y: f.y - 48, col: '#ffae38', vx: 0, vy: 0 });
            spawnSparks(f.x, f.y - 52, '#fff099', 26, 420);
            for (let s = 0; s < 6; s++) spawnSmoke(f.x + (rand() - 0.5) * 40, f.y - 40, (rand() - 0.5) * 45, -60 - rand() * 60, 15 + rand() * 8, 'rgba(245, 230, 195, 0.52)', 0.95, 2.1);
          });
        }
      }
      if (!B.immovable) crack7(targetX, 128, 48, 'burn');
      if (typeof addTerrainScar === 'function') addTerrainScar(targetX, 155, 'burn', 1.1, 6);
      B.shake = 22; chime('hit');
    });
    return finishInstant(true);
  }

  // --- NECROMANCER ---
  if (rawId === 61) { // Soul Siphon (Rebuilt: wide-framed sinuous ghostly cyan-violet soul-streams + orb extraction!)
    if (foeNear) {
      const dmg = Math.round(atk * (1.12 + 0.15 * (r - 1)));
      B.watch = (foeNear.x + u.x) * 0.5;
      B.waitHold = Math.max(B.waitHold || 0.48, 1.42);
      const [fcx, fcy] = centerOf(foeNear);
      const sipSpan = Math.abs(fcx - u.x);
      const minZ = clamp(1280 / worldW(), 0.44, 2 / 3);
      const sipZoom = clamp(1280 / (sipSpan + 380), minZ, 0.84);
      setCam({ x: (fcx + u.x) * 0.5, y: 468, zoom: sipZoom, span: sipSpan, dim: 0.34, dimCol: '#090418', lightX: fcx, lightY: fcy, lightR: 260, lightCol: '#9ef2ff66', speed: 6.5, life: 1.32 });
      B.auras.push({ kind: 'soul_siphon', u, from: foeNear, life: 1.22, max: 1.22 });
      foeNear.vibe = 0.75;
      chime('ult');
      scheduleBeat(0.32, () => {
        if (foeNear.hp <= 0) return;
        damage(foeNear, dmg);
        // Soul-tug pull: draws enemy closer toward the Necromancer!
        const pullSign = Math.sign(u.x - foeNear.x);
        if (Math.abs(foeNear.x - u.x) > 120) {
          foeNear.x = clamp(foeNear.x + pullSign * Math.min(68, Math.abs(foeNear.x - u.x) - 108), 26, worldW() - 26);
          foeNear.y = floorAt(foeNear.x);
          spawnSmoke(foeNear.x, foeNear.y - 10, -pullSign * 40, -20, 12, 'rgba(148, 86, 224, 0.45)', 0.58, 1.7);
        }
        const [scx, scy] = centerOf(foeNear);
        spawnSparks(scx, scy, '#a6f4ff', 20, 340);
        spawnSparks(scx, scy, '#c57cff', 16, 280);
        chime('hit');
      });
      scheduleBeat(0.76, () => {
        heal(u, Math.round(dmg * 0.60 * healMult));
        u.rage = Math.min(100, u.rage + 10);
        const [ucx, ucy] = centerOf(u);
        B.fx.push({ ring: 135, life: 0.46, max: 0.46, x: ucx, y: ucy, col: '#b8f4ff', vx: 0, vy: 0 });
        spawnSparks(ucx, ucy, '#d8b4ff', 20, 260);
        chime('loot');
      });
    }
    return finishInstant(true);
  }
  if (rawId === 63) { // Plague Cloud (Billowing purple toxic cloud + glowing acid-emerald miasma!)
    const py = floorAt(targetX);
    B.watch = targetX;
    B.zones.push({ kind: 'plague', owner: u, team: u.team, x: targetX, y: py, rad: 155, turns: 3, dmg: Math.round(atk * (0.42 + 0.08 * r)) });
    if (typeof addTerrainScar === 'function') addTerrainScar(targetX, 155, 'venom', 0.95, 5);
    B.fx.push({ ring: 175, life: 0.58, max: 0.58, x: targetX, y: py - 24, col: '#6cf070', vx: 0, vy: 0 });
    for (let k = 0; k < 12; k++) {
      spawnSmoke(targetX + (rand() - 0.5) * 190, py - 20 - rand() * 55, (rand() - 0.5) * 45, -35 - rand() * 45, 22 + rand() * 14, k % 3 === 0 ? 'rgba(92, 232, 108, 0.55)' : 'rgba(138, 62, 204, 0.68)', 1.15, 2.2);
    }
    spawnSparks(targetX, py - 45, '#7cff78', 24, 320);
    label({ x: targetX, y: py, size: 0.4 }, 'Plague Cloud', '#8eff82');
    chime('hit');
    return finishInstant(true);
  }
  if (rawId === 64) { // Hex of Frailty (Rebuilt: iron shield shattered by neon-magenta spider-curse rune!)
    if (foeNear) {
      foeNear.frailty = 2;
      foeNear.frailtyPct = 0.25 + 0.05 * (r - 1);
      foeNear.shield = 0;
      foeNear.vibe = 0.48;
      B.watch = foeNear.x;
      B.waitHold = Math.max(B.waitHold || 0.48, 0.95);
      const [hcx, hcy] = centerOf(foeNear);
      B.auras.push({ kind: 'hex_frailty', u: foeNear, life: 1.18, max: 1.18 });
      B.fx.push({ ring: 155, life: 0.48, max: 0.48, x: hcx, y: hcy, col: '#ff52d4', vx: 0, vy: 0 });
      spawnSparks(hcx, hcy, '#ff73e0', 22, 400);
      spawnSparks(hcx, hcy, '#c8d4e8', 14, 360);
      label(foeNear, 'FRAILTY +' + Math.round(foeNear.frailtyPct * 100) + '%', '#ff73e0');
      B.shake = 7; chime('hit');
    }
    return finishInstant(false);
  }
  if (rawId === 65) { // Death Sentence (Ultimate — Centered Enemy Zoom -> Scythe Execution -> Soul Stream Pull-Back to Player!)
    const hold = 3.25;
    const f65 = ultOpeningFrame(u, 65, targetX);
    B.watch = f65.x;
    startUltShowcase(65, hold, { ...f65, speed: 2.8, life: hold + 0.12 });
    chime('ult');
    if (foeNear) {
      const fx = foeNear.x, fy = foeNear.y;
      const nonBossCap = r >= 3 ? 1.0 : r === 2 ? 0.85 : 0.65;
      const bossExecCap = r >= 3 ? 0.30 : r === 2 ? 0.25 : 0.20;
      B.watch = fx;

      if (typeof addTerrainScar === 'function') addTerrainScar(fx, 135, 'void', 1.0, 5);
      scheduleBeat(0.28, () => {
        const [dcx, dcy] = centerOf(foeNear);
        B.auras.push({ kind: 'death_mark', u: foeNear, life: 1.05, max: 1.05 });
        B.fx.push({ ring: 220, life: 0.56, max: 0.56, x: dcx, y: dcy, col: '#b84dff', vx: 0, vy: 0 });
        label(foeNear, '☠ CONDEMNED ☠', '#e8a6ff');
      });
      scheduleBeat(0.78, () => {
        B.auras.push({ kind: 'death_scythe', u: { x: fx, y: fy }, life: 1.48, max: 1.48 });
        B.fx.push({ ring: 195, life: 0.62, max: 0.62, x: fx, y: fy - 42, col: '#6cf0ff', vx: 0, vy: 0 });
      });
      scheduleBeat(1.44, () => {
        if (foeNear.hp <= 0) return;
        pulseFlash(0.42, '#ebd0ff');
        B.camPunch = 0.032;
        B.camTiltKick = -0.008;
        setCam({ x: fx, y: ultCamY(fx, 64), zoom: 0.98, tilt: -0.006, dim: 0.68, dimCol: '#060110', lightX: fx, lightY: fy - 65, lightR: 400, lightCol: '#e08affbb', speed: 2.8, life: hold - 1.30 });
        const [dcx, dcy] = centerOf(foeNear);
        const [ucx, ucy] = centerOf(u);
        B.beams.push({ x1: dcx - 145, y1: dcy - 115, x2: dcx + 145, y2: dcy + 85, col: '#d47aff', w: 26, life: 0.44, max: 0.44 });
        B.beams.push({ x1: dcx - 135, y1: dcy - 105, x2: dcx + 135, y2: dcy + 75, col: '#8ef5ff', w: 12, life: 0.38, max: 0.38 });
        B.auras.push({ kind: 'shadow_impact', u: foeNear, life: 0.78, max: 0.78 });
        for (let o = 0; o < 12; o++) {
          B.gather.push({ x0: dcx + (rand() - 0.5) * 56, y0: dcy + (rand() - 0.5) * 32, tx: ucx, ty: ucy, swirl: (rand() - 0.5) * 210, delay: 0.24 + o * 0.045, dur: 0.82, t: 0, col: o % 2 ? '#8ef5ff' : '#d88aff', size: 7.5 });
        }

        scheduleBeat(1.16, () => {
          B.fx.push({ ring: 145, life: 0.46, max: 0.46, x: u.x, y: u.y - 52, col: '#c57cff', vx: 0, vy: 0 });
          spawnSparks(u.x, u.y - 52, '#a8f6ff', 18, 260);
        });
        spawnSparks(fx, fy - 58, '#e5a6ff', 42, 540);
        spawnSparks(fx, fy - 58, '#6cf0ff', 28, 460);
        burst(fx, fy - 55, '#c57cff', 45);
        foeNear.vibe = 0.75;
        B.shake = 18; chime('hit');
        if (!foeNear.boss && (foeNear.hp / foeNear.max) <= nonBossCap) {
          foeNear.shield = 0; foeNear.revive = 0;
          damage(foeNear, foeNear.hp + 999);
          label(foeNear, '☠ EXECUTED!', '#f0a6ff');
        } else {
          const prevShield = foeNear.shield; foeNear.shield = 0;
          const dmg = Math.round(atk * (2.40 + 0.40 * r));
          damage(foeNear, dmg);
          foeNear.shield = prevShield;
          if (foeNear.boss && foeNear.hp > 0 && (foeNear.hp / foeNear.max) <= bossExecCap) {
            foeNear.shield = 0;
            damage(foeNear, foeNear.hp + 999);
            label(foeNear, '☠ EXECUTED!', '#f0a6ff');
          }
        }
      });
    }
    return finishInstant(true);
  }
  if (rawId === 66) { // Raise Husk
    spawnMinion(u, 'husk', r, u.x + u.dir * 86, r >= 4 ? 3 : 2, 4, 0.36);
    label(u, 'Raise Husk!', '#c57cff');
    chime('loot');
    return finishInstant(false);
  }
  if (rawId === 67) { // Bone Ward (Rebuilt: orbiting carved ivory bone armor plates + purple hexagram ward!)
    const sh = Math.round((28 + r * 12) * shieldMult);
    u.shield = Math.max(u.shield, sh);
    u.boneWard = 2;
    u.mirror = true;
    for (const m of (B.minions || []).filter(x => x.owner === u)) {
      m.hp = Math.min(m.max, m.hp + sh);
      B.auras.push({ kind: 'bone_ward', u: m, life: 1.55, max: 1.55, scale: 0.72 });
    }
    B.auras.push({ kind: 'bone_ward', u, life: 1.85, max: 1.85, scale: 1.0 });
    B.fx.push({ ring: 145, life: 0.52, max: 0.52, x: u.x, y: u.y - 52, col: '#e8dec8', vx: 0, vy: 0 });
    spawnSparks(u.x, u.y - 54, '#d69cff', 20, 280);
    spawnSparks(u.x, u.y - 54, '#f0e6d2', 14, 240);
    label(u, 'Bone Ward', '#f0e6d2');
    chime('metal');
    return finishInstant(false);
  }
  if (rawId === 69) { // Mind Control (Layered 2-GIF Choreography: Hypnotic Vortex + Marionette Cross-Bar & Strings!)
    if (foeNear) {
      foeNear.mindControl = 1;
      foeNear.mcMult = 0.85 + 0.10 * r;
      const fx = foeNear.x, fy = foeNear.y;
      B.watch = fx;
      B.waitHold = Math.max(B.waitHold || 0.48, 1.85);
      setCam({ x: fx, y: 462, zoom: 0.96, dim: 0.56, dimCol: '#12041c', lightX: fx, lightY: fy - 75, lightR: 320, lightCol: '#ff5ce877', speed: 6, life: 1.75 });
      B.auras.push({ kind: 'mind_control', u: foeNear, life: 1.85, max: 1.85 });
      B.fx.push({ ring: 165, life: 0.62, max: 0.62, x: fx, y: fy - 62, col: '#ff5ce8', vx: 0, vy: 0 });
      chime('ult');
      scheduleBeat(0.45, () => {
        if (foeNear.hp <= 0) return;
        foeNear.vibe = 0.58;
        pulseFlash(0.22, '#f5b8ff');
        spawnSparks(fx, fy - 68, '#ff85f0', 26, 360);
        spawnSparks(fx, fy - 68, '#b866ff', 18, 280);
        label(foeNear, 'MIND CONTROLLED!', '#ff85f0');
        B.shake = 8; chime('hit');
      });
    }
    return finishInstant(true);
  }
  if (rawId === 70) { // Soul Detonate (Rebuilt: 2-beat cyan-violet implosion + radiant starburst nova + soul return!)
    const mine = (B.minions || []).filter(m => m.owner === u && m.hp > 0);
    if (!mine.length) { toast('No active minions to detonate'); return finishInstant(false); }
    B.waitHold = Math.max(B.waitHold || 0.48, 1.35);
    const snap = mine.map(m => ({ m, x: m.x, y: m.y }));
    B.watch = snap[0].x;
    for (const s of snap) {
      B.auras.push({ kind: 'soul_charge', u: { x: s.x, y: s.y }, life: 0.30, max: 0.30 });
    }
    chime('ult');
    scheduleBeat(0.28, () => {
      pulseFlash(0.28, '#e2c4ff');
      for (const s of snap) {
        s.m.hp = 0;
        const boom = Math.round(atk * (1.25 + 0.22 * r));
        B.auras.push({ kind: 'soul_nova', u: { x: s.x, y: s.y }, life: 0.78, max: 0.78 });
        B.fx.push({ ring: 205, life: 0.54, max: 0.54, x: s.x, y: s.y - 44, col: '#78f0ff', vx: 0, vy: 0 });
        B.fx.push({ ring: 155, life: 0.44, max: 0.44, x: s.x, y: s.y - 44, col: '#d47aff', vx: 0, vy: 0 });
        spawnSparks(s.x, s.y - 44, '#8ef5ff', 30, 520);
        spawnSparks(s.x, s.y - 44, '#d88aff', 24, 460);
        for (let k = 0; k < 6; k++) {
          spawnSmoke(s.x + (rand() - 0.5) * 45, s.y - 36, (rand() - 0.5) * 90, -50 - rand() * 70, 16 + rand() * 10, 'rgba(78, 28, 138, 0.65)', 0.85, 2.2);
        }
        for (const f of foes) if (Math.abs(f.x - s.x) <= 185) { damage(f, boom); f.vibe = 0.42; }
        // Stream reclaimed soul-orbs back to the Necromancer!
        for (let o = 0; o < 5; o++) {
          B.gather.push({ x0: s.x + (rand() - 0.5) * 40, y0: s.y - 42 + (rand() - 0.5) * 30, tx: u.x, ty: u.y - 52, swirl: (rand() - 0.5) * 160, delay: o * 0.05, dur: 0.48, t: 0, col: o % 2 ? '#8ef5ff' : '#d88aff', size: 6.5 });
        }
        u.sp = Math.min(u.sta, u.sp + 25);
        u.rage = Math.min(100, u.rage + 10);
      }
      B.minions = B.minions.filter(m => m.hp > 0);
      B.shake = 16; chime('hit');
    });
    return finishInstant(true);
  }
  if (rawId === 71) { // Legion of the Hollow (4-Act: Zoom Player -> One-by-One Sparkling Materialization -> Zoom Beetles -> Zoom Out Laser Volley!)
    const hold = 4.15;
    const f71 = ultOpeningFrame(u, 71, targetX);
    B.watch = f71.x;
    startUltShowcase(71, hold, { ...f71, speed: 2.8, life: 2.65 });
    u.shield = Math.max(u.shield, Math.round((45 + r * 18) * shieldMult));
    u.mirror = true; u.boneWard = 2; u.shieldStyle = 'bone';
    B.auras.push({ kind: 'bone_ward', u, life: 1.85, max: 1.85, scale: 1.0 });
    label(u, 'LEGION OF THE HOLLOW!', '#9ef6ff');
    chime('ult');
    const altitudes = [92, 152, 204];
    const xOffs = [72, 146, 214];
    const swarmCx = clamp(u.x + u.dir * 145, 140, worldW() - 140);
    const swarmCy = clamp(floorAt(swarmCx) - 140, 355, 455);

    // Max 3 flying ghost beetles: evaporate any existing Hollow beetles before respawning new ones!
    if (B.minions && B.minions.length) {
      const oldHollows = B.minions.filter(m => m.owner === u && m.kind === 'hollow' && m.hp > 0);
      oldHollows.forEach((om, idx) => {
        scheduleBeat(idx * 0.08, () => {
          evaporateHollow(om);
          om.hp = 0;
          B.minions = B.minions.filter(x => x.hp > 0);
        });
      });
    }
    const spawned = [];
    for (let k = 0; k < 3; k++) {
      const gx = clamp(u.x + u.dir * xOffs[k], 45, worldW() - 45);
      const gy = floorAt(gx) - altitudes[k];
      const gatherStart = 0.25 + k * 0.58;
      scheduleBeat(gatherStart, () => {
        for (let d = 0; d < 18; d++) {
          const ang = (d / 18) * Math.PI * 2 + rand() * 0.4;
          const dist = 85 + rand() * 115;
          B.gather.push({ x0: gx + cos(ang) * dist, y0: gy + sin(ang) * dist, tx: gx, ty: gy, swirl: (d % 2 ? 1 : -1) * (45 + rand() * 55), delay: (d % 5) * 0.025, dur: 0.40, t: 0, col: d % 3 === 0 ? '#ffffff' : d % 2 ? '#7ce8ff' : '#38b6ff', size: 4.5 + rand() * 2.5 });
        }
        B.fx.push({ ring: 72, life: 0.38, max: 0.38, x: gx, y: gy, col: '#5cd6ff', vx: 0, vy: 0 });
      });
      scheduleBeat(gatherStart + 0.42, () => {
        const m = spawnMinion(u, 'hollow', r, gx, 3, 4, 0.42);
        m.skipFirstTurn = true;
        m.spawnT = 0;
        m.baseHoverY = altitudes[k] + (rand() - 0.5) * 14;
        m.flyPhase = k * 2.15 + rand() * 0.8;
        m.flySpeedX = 0.72 + k * 0.34;
        m.flySpeedY = 1.05 + (2 - k) * 0.38;
        m.flyDirSign = k % 2 === 0 ? 1 : -1;
        spawned.push(m);
        B.fx.push({ ring: 112, life: 0.46, max: 0.46, x: gx, y: gy, col: '#8ef5ff', vx: 0, vy: 0 });
        spawnSparks(gx, gy, '#aef8ff', 22, 290);
        chime('loot');
      });
    }
    scheduleBeat(2.45, () => {
      const hRng = minionRange('hollow', r);
      const inRangeFoes = foes.filter(f => f.hp > 0 && Math.abs(f.x - swarmCx) <= hRng);
      if (inRangeFoes.length) {
        const fr = ultFoeFrame([{ x: swarmCx }, ...inRangeFoes], 420, 0.86);
        B.watch = fr.x;
        setCam({ x: fr.x, y: fr.y, zoom: fr.zoom, dim: 0.42, dimCol: '#070618', lightX: fr.x, lightY: fr.y - 25, lightR: 380, lightCol: '#38b6ff66', speed: 3.0, life: hold - 2.30 });
      }
      spawned.forEach((m, k) => {
        const nearAll = foes.filter(f => f.hp > 0).sort((a, b) => Math.abs(a.x - m.x) - Math.abs(b.x - m.x));
        const inRng = nearAll.filter(f => Math.abs(f.x - m.x) <= hRng);
        const t = inRng.length ? inRng[k % inRng.length] : nearAll[0];
        if (!t) return;
        scheduleBeat(0.18 + k * 0.30, () => {
          if (m.hp <= 0 || t.hp <= 0) return;
          m.dir = t.x >= m.x ? 1 : -1;
          if (Math.abs(t.x - m.x) > hRng) {
            const stepX = clamp(m.x + m.dir * Math.min(340, Math.abs(t.x - m.x) - hRng * 0.65), 85, worldW() - 85);
            m.flyTarget = { x: stepX, hoverY: 118 + k * 24, speed: 540 };
            if (k === 0 && !inRangeFoes.length) {
              B.watch = stepX;
              setCam({ x: stepX, y: ultCamY(stepX, 82), zoom: 0.88, dim: 0.42, dimCol: '#070618', lightX: stepX, lightY: floorAt(stepX) - 90, lightR: 340, lightCol: '#38b6ff66', speed: 3.0, life: hold - 2.30 });
            }
            label(m, 'Closing in…', '#7ce4ff');
            return;
          }
          const ox = m._drawX != null ? m._drawX : m.x;
          const oy = m._drawY != null ? m._drawY : (m.y - m.baseHoverY);
          const mx = ox + m.dir * 52;
          const my = oy + 6;
          B.watch = (mx + t.x) * 0.5;
          const dmg = Math.round(m.atk * (0.75 + 0.18 * r));
          B.beams.push({ kind: 'hollow_beam', x1: mx, y1: my, x2: t.x, y2: t.y - 52, col: '#38b6ff', w: 15, life: 0.52, max: 0.52 });
          B.fx.push({ ring: 58, life: 0.30, max: 0.30, x: mx, y: my, col: '#4cc8ff', vx: 0, vy: 0 });
          spawnSparks(mx, my, '#7ce4ff', 16, 260);
          damage(t, dmg);
          t.vibe = 0.42;
          B.camPunch = Math.max(B.camPunch || 0, 0.028);
          B.camTiltKick = (k % 2 ? 1 : -1) * 0.006;
          B.fx.push({ ring: 132, life: 0.44, max: 0.44, x: t.x, y: t.y - 52, col: '#38b6ff', vx: 0, vy: 0 });
          spawnSparks(t.x, t.y - 52, '#5cd6ff', 26, 400);
          burst(t.x, t.y - 52, '#38b6ff', 18);
          burst(t.x, t.y - 52, '#9c6eff', 12);
          B.shake = 12; chime('hit');
        });
      });
    });
    return finishInstant(true);
  }

  return false;
}

// Per-frame update for Drop 2 beams, airstrikes, and minion bobbing
function stepDrop2(dt) {
  if (!B) return;
  if (B.beams) {
    for (const b of B.beams) b.life -= dt;
    B.beams = B.beams.filter(b => b.life > 0);
  }
  if (B.ultBursts) {
    for (const ub of B.ultBursts) ub.life -= dt;
    B.ultBursts = B.ultBursts.filter(ub => ub.life > 0);
  }
  if (B.stuckArrows && B.stuckArrows.length) {
    for (const ar of B.stuckArrows) {
      if (ar.twang > 0) ar.twang = Math.max(0, ar.twang - dt * 2.4);
      if (ar.turns <= 0) ar.fade = Math.max(0, (ar.fade ?? 1) - dt * 2.2);
    }
    B.stuckArrows = B.stuckArrows.filter(ar => (ar.fade ?? 1) > 0.02);
  }
  if (B.debris && B.debris.length) {
    for (const d of B.debris) {
      d.life -= dt;
      if (!d.settled) {
        d.vy += 760 * dt;
        d.x = clamp(d.x + d.vx * dt, 10, worldW() - 10);
        d.y += d.vy * dt;
        d.rot += d.vrot * dt;
        const gy = floorAt(d.x);
        if (d.y >= gy) {
          d.y = gy;
          if (!d.bounced && Math.abs(d.vy) > 120) {
            d.bounced = true;
            d.vy = -Math.abs(d.vy) * 0.36;
            d.vx *= 0.45;
            d.vrot *= 0.5;
          } else {
            d.settled = true;
            d.vx = 0; d.vy = 0; d.vrot = 0;
          }
        }
      } else {
        d.y = floorAt(d.x);
      }
    }
    B.debris = B.debris.filter(d => d.life > 0);
  }
  if (B.ultIntro) {
    B.ultIntro.t += dt;
    if (!B.ultIntro.camCut && B.ultIntro.t >= 0.28 && B.ultIntro.camStage) {
      B.ultIntro.camCut = true;
      const cs = B.ultIntro.camStage;
      const W = worldW(), minZ = clamp(1280 / W, 0.44, 2 / 3);
      const zCut = clamp(cs.zoom || minZ, minZ, 1.22);
      const margin = 640 / zCut;
      B.zoom = zCut; B.zoomVel = 0;
      B.pan = clamp(cs.x ?? W * 0.5, margin, W - margin); B.panVel = 0;
      B.panY = cs.y ?? 468; B.panYVel = 0;
      B.tilt = 0; B.camPunch = 0; B.camTiltKick = 0;
      B.dim = cs.dim ?? 0.50;
      B.watch = cs.x ?? W * 0.5;
      B.lightX = cs.lightX ?? cs.x ?? null;
      B.lightY = cs.lightY ?? cs.y ?? 460;
      B.lightR = cs.lightR ?? 340;
      setCam({ ...cs, speed: 3.0, life: 1.50 });
    }
    if (!B.ultIntro.executed && B.ultIntro.t >= B.ultIntro.execAt) {
      B.ultIntro.executed = true;
      if (typeof B.ultIntro.onExec === 'function') B.ultIntro.onExec();
    }
    if (B.ultIntro && B.ultIntro.t >= B.ultIntro.dur) {
      B.ultIntro = null;
    }
  }
  if (B.ultShow) {
    B.ultShow.life -= dt;
    if (B.ultShow.life <= 0) B.ultShow = null;
  }
  if (typeof document !== 'undefined' && document.body) {
    const cinemaOn = !!(B.ultShow || B.ultIntro);
    if (cinemaOn !== document.body.classList.contains('ult-cinema')) {
      document.body.classList.toggle('ult-cinema', cinemaOn);
    }
  }
  if (B.delayed && B.delayed.length) {
    const due = [];
    for (const d of B.delayed) { d.t -= dt; if (d.t <= 0) due.push(d); }
    B.delayed = B.delayed.filter(d => d.t > 0);
    for (const d of due) d.fn();
  }
  if (B.showers && B.showers.length) {
    for (const sh of B.showers) {
      sh.t += dt;
      if (sh.kind === 'meteor' && !sh.hit && sh.t >= sh.delay && sh.t < sh.delay + sh.dur && perTick(0.65)) {
        const mp = clamp((sh.t - sh.delay) / sh.dur, 0, 1);
        const mx = sh.x0 + (sh.tx - sh.x0) * mp;
        const my = sh.y0 + (sh.ty - sh.y0) * mp;
        spawnSparks(mx + (rand() - 0.5) * 28, my + (rand() - 0.5) * 28, rand() < 0.5 ? '#ffdf80' : '#ff6e1c', 2, 160);
        if (rand() < 0.45) spawnSmoke(mx + 18, my - 18, 22 + rand() * 35, -35 - rand() * 30, 14 + rand() * 8, 'rgba(62, 26, 18, 0.52)', 0.62, 1.9);
      }
      if (!sh.hit && sh.t >= sh.delay + sh.dur) {
        sh.hit = true;
        if (sh.onImpact) sh.onImpact();
      }
    }
    B.showers = B.showers.filter(sh => !sh.hit);
  }
  if (B.auras && B.auras.length) {
    for (const a of B.auras) a.life -= dt;
    B.auras = B.auras.filter(a => a.life > 0);
  }
  if (B.sparks && B.sparks.length) {
    for (const sp of B.sparks) {
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.vy += 680 * dt;
      sp.vx *= slowBy(0.985);
      sp.life -= dt;
    }
    B.sparks = B.sparks.filter(sp => sp.life > 0);
  }
  if (B.bolts && B.bolts.length) {
    for (const b of B.bolts) b.life -= dt;
    B.bolts = B.bolts.filter(b => b.life > 0);
  }
  if (B.ghosts && B.ghosts.length) {
    for (const g of B.ghosts) g.life -= dt;
    B.ghosts = B.ghosts.filter(g => g.life > 0);
  }
  if (B.vortexes && B.vortexes.length) {
    for (const v of B.vortexes) {
      v.life -= dt;
      if (v.follow) { v.x = v.follow.x; v.y = v.follow.y; }
      else {
        v.x = clamp(v.x + (v.vx || 0) * dt, 30, worldW() - 30); v.y = floorAt(v.x);
        if (v.kind === 'tornado') {
          // Cyclone gravity pull + periodic sweeping AoE wind-shred damage to ALL enemies in radius!
          const pullDir = Math.sign(v.vx || 1);
          v.dmgTick = (v.dmgTick ?? 0.35) - dt;
          const doDmg = v.dmgTick <= 0;
          if (doDmg) v.dmgTick = 0.44;
          for (const f of enemies(v.owner || actor())) {
            if (f.hp <= 0) continue;
            const dist = v.x - f.x;
            if (Math.abs(dist) <= 185) {
              const str = (1 - Math.abs(dist) / 195) * 165 * dt;
              f.x = clamp(f.x + Math.sign(dist || pullDir) * str + pullDir * 36 * dt, 26, worldW() - 26);
              f.y = floorAt(f.x);
              if (doDmg && Math.abs(dist) <= 125 && v.tickDmg) {
                damage(f, v.tickDmg, v.owner || actor());
                f.vibe = Math.max(f.vibe || 0, 0.34);
                spawnSparks(f.x, f.y - 54, '#f0d4a4', 10, 260);
                B.shake = Math.max(B.shake, 5.5);
                chime('hit');
              }
            }
          }
        }
      }
    }
    B.vortexes = B.vortexes.filter(v => v.life > 0);
  }
  if (B.gather && B.gather.length) {
    for (const g of B.gather) g.t += dt;
    B.gather = B.gather.filter(g => g.t < g.delay + g.dur);
  }
  if (B.airstrikes) {
    for (const a of B.airstrikes) { a.x += a.vx * dt; a.life -= dt; }
    B.airstrikes = B.airstrikes.filter(a => a.life > 0);
  }
  if (B.smokes && B.smokes.length) {
    for (const sm of B.smokes) {
      sm.x += sm.vx * dt;
      sm.y += sm.vy * dt;
      sm.vx *= slowBy(0.96);
      sm.vy *= slowBy(0.97);
      sm.life -= dt;
    }
    B.smokes = B.smokes.filter(sm => sm.life > 0);
  }
  if (B.lashes && B.lashes.length) {
    for (const l of B.lashes) l.life -= dt;
    B.lashes = B.lashes.filter(l => l.life > 0);
  }
  if (B.briars && B.briars.length) {
    for (const br of B.briars) br.life -= dt;
    B.briars = B.briars.filter(br => br.life > 0);
  }
  if (B.muzzles && B.muzzles.length) {
    for (const mz of B.muzzles) mz.life -= dt;
    B.muzzles = B.muzzles.filter(mz => mz.life > 0);
  }
  if (B.flash > 0) B.flash = Math.max(0, B.flash - dt * 1.45);
  if (B.airstrikes) {
    for (const a of B.airstrikes) {
      a._ct = (a._ct || 0) + dt;
      if (a._ct >= 0.024) {
        a._ct = 0;
        for (let k = -1; k <= 1; k++) {
          const d = (a.vx || 1) >= 0 ? 1 : -1;
          const fx = a.x - Math.abs(k) * 96 * d - 52 * d + (rand() - 0.5) * 6;
          const fy = a.y + k * 54 + (rand() - 0.5) * 5;
          if (!B.smokes) B.smokes = [];
          if (B.smokes.length >= 96) B.smokes.shift();
          B.smokes.push({
            x: fx, y: fy,
            vx: -38 * d + (rand() - 0.5) * 14,
            vy: -5 + (rand() - 0.5) * 12,
            r: 12 + rand() * 7,
            col: rand() < 0.55 ? 'rgba(220, 226, 236, 0.16)' : 'rgba(182, 190, 204, 0.12)',
            life: 0.78 + rand() * 0.24, max: 0.96, grow: 2.55, soft: true
          });
        }
      }
    }
  }
  if (B.minions) {
    let anyDead = false;
    for (const m of B.minions) {
      m.hit = Math.max(0, (m.hit || 0) - dt * 3);
      if (m.spawnAnim != null && m.spawnAnim < 1) {
        m.spawnAnim = Math.min(1, m.spawnAnim + dt / (m.spawnDur || 0.75));
        if (m.kind === 'husk' && perTick(0.48)) {
          spawnSmoke(m.x + (rand() - 0.5) * 58, m.y - 6, (rand() - 0.5) * 44, -26 - rand() * 38, 12 + rand() * 8, rand() < 0.5 ? 'rgba(116, 86, 62, 0.55)' : 'rgba(176, 98, 255, 0.44)', 0.78, 1.9);
          spawnSparks(m.x + (rand() - 0.5) * 44, m.y - 8, '#d4a6ff', 2, 160);
        } else if (m.kind === 'turret') {
          if (m.spawnAnim < 0.62 && perTick(0.65)) {
            const dropY = m.y - (1 - Math.pow(m.spawnAnim / 0.62, 2)) * 310;
            spawnSmoke(m.x + (rand() - 0.5) * 20, dropY - 40, (rand() - 0.5) * 35, -35, 11 + rand() * 6, 'rgba(255, 214, 126, 0.42)', 0.48, 1.7);
          } else if (m.spawnAnim >= 0.62 && !m._spawnLanded) {
            m._spawnLanded = true;
            if (typeof spawnDebris === 'function') spawnDebris(m.x, m.y, 10, 1.0);
            for (let k = 0; k < 8; k++) spawnSmoke(m.x + (rand() - 0.5) * 76, m.y - 6, (rand() - 0.5) * 95, -24 - rand() * 36, 14 + rand() * 8, 'rgba(154, 126, 96, 0.55)', 0.82, 2.0);
            spawnSparks(m.x, m.y - 10, '#ffd466', 20, 340);
            B.fx.push({ ring: 132, life: 0.44, max: 0.44, x: m.x, y: m.y - 6, col: '#ffca42', vx: 0, vy: 0 });
            B.camPunch = Math.max(B.camPunch || 0, 0.048); B.shake = Math.max(B.shake || 0, 8); chime('metal');
          }
        }
      }
      m.recoil = Math.max(0, (m.recoil || 0) - dt * 5.2);
      m.vibe = Math.max(0, (m.vibe || 0) - dt);
      if ((m.fireAnim || 0) > 0) {
        m.fireAnim = Math.max(0, m.fireAnim - dt);
        m.firePhase = (m.firePhase || 0) + dt * 20;
      } else {
        m.firePhase = 0;
      }
      if (m.flyTarget) {
        const fdx = m.flyTarget.x - m.x;
        const fdy = (m.flyTarget.hoverY != null ? m.flyTarget.hoverY : (m.baseHoverY || 130)) - (m.baseHoverY || 130);
        const fspd = (m.flyTarget.speed || 540) * dt;
        const dist2d = Math.hypot(fdx, fdy);
        if (Math.abs(fdx) > 8) m.dir = fdx >= 0 ? 1 : -1;
        m._flySparkT = (m._flySparkT || 0) + dt;
        if (m._flySparkT >= 0.06) {
          m._flySparkT = 0;
          spawnSparks(m._drawX ?? m.x, m._drawY ?? (m.y - 110), m.kind === 'sprite' ? (rand() < 0.5 ? '#8effc4' : '#ffe875') : '#7ce8ff', 2, 95);
        }
        if (dist2d <= fspd) {
          m.x = clamp(m.flyTarget.x, 45, worldW() - 45);
          if (m.flyTarget.hoverY != null) m.baseHoverY = m.flyTarget.hoverY;
          m.y = floorAt(m.x);
          m.flyTarget = null;
        } else {
          m.x = clamp(m.x + (fdx / dist2d) * fspd, 45, worldW() - 45);
          m.baseHoverY = (m.baseHoverY || 130) + (fdy / dist2d) * fspd;
          m.y = floorAt(m.x);
        }
      } else if (m.walkTarget != null) {
        const diff = m.walkTarget - m.x;
        const step = (m.walkSpeed || 280) * dt;
        m.walkPhase = (m.walkPhase || 0) + dt * 18;
        m._dustT = (m._dustT || 0) + dt;
        if (m._dustT >= 0.11) {
          m._dustT = 0;
          spawnSmoke(m.x - m.dir * 16, m.y - 6, -m.dir * 35, -18 - rand() * 14, 9 + rand() * 4, 'rgba(156, 128, 96, 0.52)', 0.45, 1.7);
        }
        if (Math.abs(diff) <= step) {
          m.x = m.walkTarget;
          m.walkTarget = null;
          m.y = floorAt(m.x);
          if (m.pendingDetonate) {
            m.pendingDetonate = false;
            B.watch = m.x;
            detonateKamikaze(m, false);
            anyDead = true;
          }
        } else {
          m.x += Math.sign(diff) * step;
          m.y = floorAt(m.x);
          if (m.kind === 'kamikaze') B.watch = m.x;
        }
      } else {
        m.y += clamp(floorAt(m.x) - m.y, -dt * 400, dt * 400);
      }
    }
    if (anyDead) B.minions = B.minions.filter(m => m.hp > 0);
  }
}

// Render Drop 2 ground zones, minions, beams, airstrikes, and targeting reticle
function drawDrop2(u) {
  if (!B) return;
  // 0. Living Terrain Scars + Dynamic Turf Props (Idea 4: wildflowers, frost crystals, rising embers & venom spores!)
  if (B.scars && B.scars.length) {
    const nowT = Date.now() * 0.001;
    for (const sc of B.scars) {
      const lifeRatio = clamp(sc.turns / (sc.maxTurns || 5), 0, 1);
      if (lifeRatio <= 0.05) continue;
      const gy = floorAt(sc.x);
      ctx.save();
      if (sc.kind === 'burn' || sc.kind === 'char') {
        const pulse = 0.55 + 0.45 * Math.sin(nowT * 4.2 + sc.x * 0.07);
        if (sc.kind === 'burn') {
          ctx.globalCompositeOperation = 'lighter';
          const g = ctx.createRadialGradient(sc.x, gy + 4, 4, sc.x, gy + 4, sc.rad * 0.72);
          g.addColorStop(0, `rgba(255,142,46,${(0.24 * lifeRatio * pulse).toFixed(3)})`);
          g.addColorStop(0.6, `rgba(220,58,18,${(0.11 * lifeRatio * pulse).toFixed(3)})`);
          g.addColorStop(1, 'rgba(220,58,18,0)');
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.ellipse(sc.x, gy + 4, sc.rad * 0.75, 16, 0, 0, Math.PI * 2); ctx.fill();
        }
        // Rising tiny floating embers while hot (cools to ash as lifeRatio drops)
        if (lifeRatio > 0.35) {
          ctx.globalCompositeOperation = 'lighter';
          const count = sc.kind === 'burn' ? 5 : 3;
          for (let k = 0; k < count; k++) {
            const ph = (nowT * (0.55 + (k % 3) * 0.14) + sc.seed + k * 0.37) % 1;
            const ex = clamp(sc.x + Math.sin(sc.seed + k * 2.4) * sc.rad * 0.55 + Math.sin(nowT * 3 + k) * 6, 16, worldW() - 16);
            const ey = floorAt(ex) - 2 - ph * 34;
            const ea = Math.sin(ph * Math.PI) * lifeRatio * (sc.kind === 'burn' ? 0.85 : 0.48);
            ctx.fillStyle = k % 2 ? `rgba(255,186,74,${ea.toFixed(2)})` : `rgba(255,98,32,${ea.toFixed(2)})`;
            fxDisc(ex, ey, 1.8 + (k % 2) * 0.8);
          }
        }
      } else if (sc.kind === 'frost') {
        // Faceted crystalline ice shards sprouting along the frozen ridge
        const glint = 0.55 + 0.45 * Math.sin(nowT * 3.1 + sc.x * 0.11);
        for (let k = -2; k <= 2; k++) {
          const sx = clamp(sc.x + k * (sc.rad * 0.28) + Math.sin(sc.seed + k) * 8, 16, worldW() - 16);
          const sy = floorAt(sx) + 2;
          const h = (8 + (Math.abs(k * 3 + Math.floor(sc.seed)) % 7)) * lifeRatio;
          ctx.fillStyle = `rgba(176,244,255,${(0.68 * lifeRatio).toFixed(2)})`;
          ctx.beginPath(); ctx.moveTo(sx - 3.5, sy); ctx.lineTo(sx, sy - h); ctx.lineTo(sx + 3.5, sy); ctx.closePath(); ctx.fill();
          ctx.fillStyle = `rgba(235,254,255,${(0.75 * lifeRatio * glint).toFixed(2)})`;
          ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx, sy - h); ctx.lineTo(sx + 2.5, sy); ctx.closePath(); ctx.fill();
        }
      } else if (sc.kind === 'shock') {
        ctx.globalCompositeOperation = 'lighter';
        if (Math.sin(nowT * 17 + sc.x) > 0.72) {
          const sx = clamp(sc.x + Math.sin(nowT * 9.3 + sc.seed) * sc.rad * 0.55, 16, worldW() - 16);
          const sy = floorAt(sx);
          ctx.strokeStyle = `rgba(120,242,255,${(0.72 * lifeRatio).toFixed(3)})`;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(sx - 9, sy + 2); ctx.lineTo(sx - 1, sy - 8); ctx.lineTo(sx + 10, sy + 1);
          ctx.stroke();
        }
      } else if (sc.kind === 'venom') {
        // Bubbling acid-emerald micro-spores rising from blighted turf
        ctx.globalCompositeOperation = 'lighter';
        for (let k = 0; k < 4; k++) {
          const ph = (nowT * (0.45 + k * 0.08) + sc.seed + k * 0.29) % 1;
          const vx = clamp(sc.x + Math.cos(sc.seed + k * 2.1) * sc.rad * 0.58, 16, worldW() - 16);
          const vy = floorAt(vx) - 2 - ph * 28;
          const va = Math.sin(ph * Math.PI) * lifeRatio * 0.72;
          ctx.fillStyle = k % 2 ? `rgba(114,255,112,${va.toFixed(2)})` : `rgba(186,98,255,${va.toFixed(2)})`;
          fxDisc(vx, vy, 2.2);
        }
      } else if (sc.kind === 'bloom') {
        // Luminous regrowth: swaying emerald grass tufts & pastel wildflowers along the contour!
        const glow = 0.55 + 0.45 * Math.sin(nowT * 2.6 + sc.x * 0.05);
        ctx.globalCompositeOperation = 'lighter';
        const g = ctx.createRadialGradient(sc.x, gy + 2, 4, sc.x, gy + 2, sc.rad * 0.78);
        g.addColorStop(0, `rgba(148,255,196,${(0.20 * lifeRatio * glow).toFixed(3)})`);
        g.addColorStop(1, 'rgba(110,255,172,0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.ellipse(sc.x, gy + 2, sc.rad * 0.78, 15, 0, 0, Math.PI * 2); ctx.fill();
        ctx.globalCompositeOperation = 'source-over';
        for (let k = -3; k <= 3; k++) {
          const sx = clamp(sc.x + k * (sc.rad * 0.22) + Math.sin(sc.seed + k) * 6, 16, worldW() - 16);
          const sy = floorAt(sx) + 2;
          const sway = Math.sin(nowT * 2.8 + k + sc.seed) * 3.2;
          const h = (11 + (Math.abs(k * 5) % 6)) * lifeRatio;
          ctx.strokeStyle = `rgba(104,238,142,${(0.85 * lifeRatio).toFixed(2)})`;
          ctx.lineWidth = 2.0;
          ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(sx + sway * 0.5, sy - h * 0.6, sx + sway, sy - h); ctx.stroke();
          if (k % 2 === 0) {
            ctx.fillStyle = k === 0 ? `rgba(255,238,148,${(0.92 * lifeRatio).toFixed(2)})` : `rgba(255,192,232,${(0.88 * lifeRatio).toFixed(2)})`;
            fxDisc(sx + sway, sy - h, 2.8 * lifeRatio);
          }
        }
      }
      ctx.restore();
    }
  }
  // 0b. Stuck Arrows (~45% larger, crisp feathered silhouette, quiver on impact, fade after 2 turns)
  if (B.stuckArrows && B.stuckArrows.length) {
    for (const ar of B.stuckArrows) {
      const gy = floorAt(ar.x);
      const wobble = ar.twang > 0 ? Math.sin(ar.twang * 28) * ar.twang * 0.19 : 0;
      const ang = (ar.ang ?? (Math.PI * 0.35)) + wobble;
      ctx.save();
      ctx.globalAlpha = clamp(ar.fade ?? 1, 0, 1);
      ctx.translate(ar.x, gy + 4);
      ctx.rotate(ang);
      // Soft contact shadow in turf
      ctx.fillStyle = 'rgba(0,0,0,0.42)';
      ctx.beginPath(); ctx.ellipse(0, 1.5, 8.5, 3.4, -ang, 0, Math.PI * 2); ctx.fill();
      // Shaft sticking backward from embedded tip (46px long — 44% larger!)
      ctx.strokeStyle = '#341e0d';
      ctx.lineWidth = 5.4;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-2, 0); ctx.lineTo(-46, 0); ctx.stroke();
      ctx.strokeStyle = ar.col || '#e8d5a8';
      ctx.lineWidth = 3.0;
      ctx.beginPath(); ctx.moveTo(-2, 0); ctx.lineTo(-45, 0); ctx.stroke();
      // Fuller feathered fletching at tail
      ctx.fillStyle = ar.fletch || '#e05248';
      ctx.beginPath();
      ctx.moveTo(-32, 0); ctx.lineTo(-48, -9); ctx.lineTo(-42, 0); ctx.lineTo(-48, 9);
      ctx.closePath();
      ctx.fill();
      // Crisp metallic tip collar glint
      ctx.fillStyle = ar.col || '#fff2c2';
      ctx.beginPath(); ctx.arc(-5, 0, 2.9, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }
  // 0c. Ambient Settling Pebbles & Dirt Clods (bounce once and rest on newly carved crater floors!)
  if (B.debris && B.debris.length) {
    for (const d of B.debris) {
      const al = clamp(d.life / 0.55, 0, 1);
      ctx.save();
      ctx.globalAlpha = al;
      if (d.settled) {
        ctx.fillStyle = 'rgba(0,0,0,0.32)';
        ctx.beginPath(); ctx.ellipse(d.x, d.y + 1.5, d.size * 1.15, d.size * 0.45, 0, 0, Math.PI * 2); ctx.fill();
      }
      fxRock(d.x, d.y - d.size * 0.4, d.size, d.col, d.rot);
      ctx.restore();
    }
  }
  // 1. Ground Hazard Zones (Roaring Contour-Hugging Napalm Carpet & Plague Cloud)
  for (const z of (B.zones || [])) {
    const isNap = z.kind === 'napalm';
    ctx.save();
    if (isNap) {
      // Soft contour-hugging ambient heat haze (no flat oval cutoff or hard stroke line!)
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let k = -5; k <= 5; k++) {
        const px = clamp(z.x + (k / 5.4) * z.rad, 18, worldW() - 18);
        const py = floorAt(px) - 8;
        const fall = 1 - Math.abs(k) / 6.2;
        const hr = 48 + fall * 28;
        const hg = ctx.createRadialGradient(px, py, 2, px, py, hr);
        hg.addColorStop(0, `rgba(255, 142, 36, ${(0.22 * fall).toFixed(2)})`);
        hg.addColorStop(0.55, `rgba(220, 56, 14, ${(0.10 * fall).toFixed(2)})`);
        hg.addColorStop(1, 'rgba(160, 20, 6, 0)');
        ctx.fillStyle = hg;
        fxDisc(px, py, hr);
      }
      ctx.restore();
      if (perTick(0.38)) {
        const sx = z.x + (rand() - 0.5) * z.rad * 1.65;
        spawnSmoke(sx, floorAt(sx) - 28 - rand() * 16, (rand() - 0.5) * 28, -36 - rand() * 34, 16 + rand() * 12, rand() < 0.35 ? 'rgba(255, 118, 32, 0.26)' : 'rgba(38, 28, 26, 0.42)', 1.15, 2.25);
      }
      // Soft, organic contour-hugging napalm flame-mist & rounded licking plumes (zero harsh sawtooth triangles!)
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let k = -6; k <= 6; k++) {
        const px = clamp(z.x + (k / 6.3) * z.rad, 18, worldW() - 18);
        const py = floorAt(px);
        const wave = sin(time * 7.5 + k * 1.7);
        const wave2 = cos(time * 10.2 + k * 2.3);
        const falloff = 1 - Math.abs(k) / 7.4;
        const rBase = (20 + falloff * 24) + wave * 4;
        // Soft glowing ember-cloud bed hugging the slope seamlessly
        const bg = ctx.createRadialGradient(px, py - rBase * 0.25, 2, px + wave * 4, py - rBase * 0.45, rBase * 1.45);
        bg.addColorStop(0, `rgba(255, 224, 126, ${(0.42 * falloff).toFixed(2)})`);
        bg.addColorStop(0.45, `rgba(255, 118, 28, ${(0.30 * falloff).toFixed(2)})`);
        bg.addColorStop(0.8, `rgba(210, 42, 12, ${(0.14 * falloff).toFixed(2)})`);
        bg.addColorStop(1, 'rgba(160, 20, 6, 0)');
        ctx.fillStyle = bg;
        ctx.beginPath(); ctx.ellipse(px + wave * 3, py - rBase * 0.35, rBase * 1.35, rBase * 0.92, 0, 0, Math.PI * 2); ctx.fill();
        // Soft rising wisp tongue (translucent oval plume, no flat bottom edge)
        const wy = py - rBase * (0.85 + 0.28 * Math.abs(wave2));
        const wg = ctx.createRadialGradient(px + wave * 6, wy, 1, px + wave * 6, wy, rBase * 0.85);
        wg.addColorStop(0, `rgba(255, 244, 178, ${(0.38 * falloff).toFixed(2)})`);
        wg.addColorStop(0.55, `rgba(255, 126, 24, ${(0.22 * falloff).toFixed(2)})`);
        wg.addColorStop(1, 'rgba(200, 38, 10, 0)');
        ctx.fillStyle = wg;
        ctx.beginPath(); ctx.ellipse(px + wave * 6, wy, rBase * 0.52, rBase * 0.88, wave * 0.18, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
      for (let e = 0; e < 8; e++) {
        const ef = (time * 0.95 + e * 0.27) % 1;
        const ex = z.x + sin(e * 2.4 + time * 1.4) * (z.rad * 0.78);
        const ey = floorAt(ex) - 10 - ef * 78;
        ctx.fillStyle = `rgba(255, 214, 96, ${(0.9 * (1 - ef)).toFixed(2)})`;
        fxDisc(ex, ey, 2.4 * (1 - ef * 0.5));
      }
      light(z.x, z.y - 26, z.rad * 1.15, '#ff681855');
      textAt('🔥 ' + z.turns + 't', z.x, z.y - 76, 13, '#ffcf73');
    } else {
      const gy = z.y - 6;
      // Soft painterly ground miasma haze
      const gBase = ctx.createRadialGradient(z.x, gy, 8, z.x, gy, z.rad * 1.15);
      gBase.addColorStop(0, 'rgba(92, 232, 112, 0.24)');
      gBase.addColorStop(0.45, 'rgba(96, 36, 152, 0.20)');
      gBase.addColorStop(1, 'rgba(32, 10, 56, 0)');
      ctx.fillStyle = gBase;
      ctx.beginPath(); ctx.ellipse(z.x, gy, z.rad * 1.15, 22, 0, 0, Math.PI * 2); ctx.fill();
      if (perTick(0.22)) {
        const sx = z.x + (rand() - 0.5) * z.rad * 1.45;
        spawnSmoke(sx, floorAt(sx) - 188, (rand() - 0.5) * 20, 14 + rand() * 18, 22 + rand() * 14, rand() < 0.35 ? 'rgba(98, 232, 124, 0.16)' : 'rgba(92, 42, 148, 0.22)', 1.25, 1.9);
      }
      // Subtle vertical mist veil connecting cloud canopy to ground
      const veilGrad = ctx.createLinearGradient(z.x, gy - 205, z.x, gy);
      veilGrad.addColorStop(0, 'rgba(98, 42, 156, 0.20)');
      veilGrad.addColorStop(0.55, 'rgba(72, 196, 108, 0.10)');
      veilGrad.addColorStop(1, 'rgba(42, 16, 72, 0)');
      ctx.fillStyle = veilGrad;
      ctx.beginPath(); ctx.ellipse(z.x, gy - 96, z.rad * 0.88, 106, 0, 0, Math.PI * 2); ctx.fill();
      // Multi-layered soft volumetric storm cloud bank (zero hard edges!)
      const cloudLayers = [
        [-0.78, 182, 86, 48, 0.42], [-0.46, 206, 102, 58, 0.50], [-0.08, 222, 118, 66, 0.56],
        [0.32, 208, 104, 58, 0.50], [0.72, 184, 88, 48, 0.42],
        [-0.58, 174, 82, 42, 0.38], [-0.20, 190, 96, 48, 0.44], [0.22, 190, 96, 48, 0.44], [0.56, 174, 80, 42, 0.38]
      ];
      for (let i = 0; i < cloudLayers.length; i++) {
        const [fx, fy, rx, ry, al] = cloudLayers[i];
        const px = z.x + fx * z.rad + sin(time * 0.9 + i * 1.3) * 14;
        const py = floorAt(px) - fy + cos(time * 1.2 + i * 0.85) * 6;
        ctx.save();
        ctx.translate(px, py);
        ctx.scale(1, ry / rx);
        const cg = ctx.createRadialGradient(-rx * 0.14, -rx * 0.22, rx * 0.06, 0, 0, rx);
        cg.addColorStop(0, i % 3 === 1 ? `rgba(174, 118, 228, ${(al * 0.92).toFixed(2)})` : `rgba(118, 62, 182, ${al.toFixed(2)})`);
        cg.addColorStop(0.52, `rgba(54, 20, 96, ${(al * 0.72).toFixed(2)})`);
        cg.addColorStop(1, 'rgba(26, 8, 48, 0)');
        ctx.fillStyle = cg;
        fxDisc(0, 0, rx);
        ctx.restore();
      }
      // Soft bioluminescent emerald heart pulsing deep inside the cloud belly
      for (let g = -2; g <= 2; g++) {
        const gx = z.x + g * (z.rad * 0.30) + sin(time * 1.3 + g * 1.7) * 14;
        const gyc = floorAt(gx) - 182 - Math.abs(sin(time * 1.1 + g)) * 18;
        const pulse = 0.78 + 0.22 * sin(time * 3.2 + g * 2.1);
        const mg = ctx.createRadialGradient(gx, gyc, 2, gx, gyc, 58 * pulse);
        mg.addColorStop(0, 'rgba(136, 255, 148, 0.34)');
        mg.addColorStop(0.55, 'rgba(72, 214, 108, 0.12)');
        mg.addColorStop(1, 'rgba(42, 168, 78, 0)');
        ctx.fillStyle = mg;
        fxDisc(gx, gyc, 58 * pulse);
      }
      // Delicate translucent mist-rain streaks & softly drifting luminescent spores
      for (let s = 0; s < 16; s++) {
        const sx = z.x + sin(s * 2.3 + time * 0.38) * (z.rad * 0.82);
        const dropF = ((time * 0.95 + s * 0.17) % 1);
        const sy = floorAt(sx) - 178 + dropF * 172;
        const fade = Math.sin(dropF * Math.PI);
        ctx.strokeStyle = `rgba(154, 255, 168, ${(0.34 * fade).toFixed(2)})`;
        ctx.lineWidth = 1.35; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(sx - 2, sy - 16); ctx.lineTo(sx + 1, sy); ctx.stroke();
      }
      for (let sp = 0; sp < 10; sp++) {
        const spx = z.x + sin(sp * 1.9 + time * 0.7) * (z.rad * 0.78);
        const spf = (time * 0.55 + sp * 0.23) % 1;
        const spy = floorAt(spx) - 16 - spf * 155;
        const spa = Math.sin(spf * Math.PI) * 0.65;
        const sg = ctx.createRadialGradient(spx, spy, 0.5, spx, spy, 6.5);
        sg.addColorStop(0, `rgba(196, 255, 178, ${spa.toFixed(2)})`);
        sg.addColorStop(1, 'rgba(92, 224, 118, 0)');
        ctx.fillStyle = sg;
        fxDisc(spx, spy, 6.5);
      }
      textAt('☠ ' + z.turns + 't', z.x, z.y - 252, 13, '#98ff88');
    }
    ctx.restore();
  }

  // 2. Minions (All minions +40% larger; Auto-Turret +70% larger ~90% hero size with realistic fire recoil!)
  for (const m of (B.minions || [])) {
    if (m.hp <= 0) continue;
    const isFlier = m.kind === 'sprite' || m.kind === 'hollow';
    const isWalking = m.walkTarget != null;
    const bob = isWalking ? Math.abs(sin(m.walkPhase || 0)) * -9 : sin(time * (isFlier ? 7 : 5) + m.id) * (isFlier ? 9 : 2.5);
    const gSlope = !isFlier && typeof groundSlopeAt === 'function' ? clamp(groundSlopeAt(m.x) * 0.38, -0.26, 0.26) : 0;
    const tilt = (m.kind === 'turret' ? 0 : isWalking ? sin(m.walkPhase || 0) * 0.14 : sin(time * 6 + m.id) * (isFlier ? 0.08 : 0.05)) + gSlope;
    let barY = m.y - 102;

    if (m.kind === 'turret') {
      const vx = m.vibe > 0 ? (rand() - 0.5) * 6 : 0;
      const vy = m.vibe > 0 ? (rand() - 0.5) * 4 : 0;
      const kick = (m.recoil || 0) * 12;
      const isFiring = (m.fireAnim || 0) > 0 || (m.recoil || 0) > 0.02 || (m.vibe || 0) > 0.02;
      const tFrame = isFiring ? 2 + (Math.floor(m.firePhase || time * 20) % 13) : 0;
      const tSp = m.spawnAnim ?? 1;
      const tDropOff = tSp < 0.62 ? -(1 - Math.pow(tSp / 0.62, 2)) * 310 : 0;
      const tSquash = tSp >= 0.62 && tSp < 1 ? Math.sin(((tSp - 0.62) / 0.38) * Math.PI) * 0.14 : 0;
      const tShadowS = tSp < 0.62 ? (0.3 + 0.7 * (tSp / 0.62)) : 1;
      // Subtle targeting radius line around Auto-Turret (expands cleanly with skill rank!)
      if (tSp >= 0.62) {
        const tRng = minionRange('turret', m.rank);
        const hasInRange = enemies(m.owner).some(f => Math.abs(f.x - m.x) <= tRng);
        const rAlpha = isFiring ? 0.36 : hasInRange ? 0.24 : 0.14;
        const rCol = hasInRange ? `rgba(255, 198, 92, ${rAlpha})` : `rgba(195, 220, 240, ${rAlpha})`;
        ctx.save();
        ctx.strokeStyle = rCol;
        ctx.lineWidth = 1.6;
        ctx.setLineDash([10, 9]);
        ctx.beginPath();
        ctx.arc(m.x, m.y - 42, tRng, Math.PI, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        // Crisp ground-level range boundary ticks on left & right reach
        for (const side of [-1, 1]) {
          const rx = m.x + side * tRng;
          if (rx >= 8 && rx <= worldW() - 8) {
            const ry = floorAt(rx);
            ctx.strokeStyle = hasInRange ? `rgba(255, 206, 108, ${rAlpha + 0.22})` : `rgba(195, 220, 240, ${rAlpha + 0.16})`;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(rx, ry - 18); ctx.lineTo(rx, ry + 4);
            ctx.stroke();
          }
        }
        ctx.restore();
      }
      fxDot(m.x + vx, m.y - 2, 52 * tShadowS, 11 * tShadowS, '#12081866');
      if (tSp < 0.62) light(m.x, m.y + tDropOff - 32, 68, '#ffd46688');
      const drewTurret = drawAnimStrip('turret', m.x + vx - m.dir * kick * 0.65, m.y + vy + 5 + tDropOff, 196 * (1 + tSquash), 136 * (1 - tSquash), tFrame, m.dir, tSp < 0.62 ? 0 : gSlope, 1, 15, 0.94);
      if (drewTurret) {
        if ((m.recoil || 0) > 0.2) light(m.x + m.dir * 66, m.y - 68, 64, '#ffae3899');
      } else {
        const aim = m.aimAng != null ? m.aimAng : (m.dir > 0 ? -0.08 : Math.PI + 0.08);
        ctx.save();
        ctx.translate(m.x + vx, m.y + vy);
        ctx.strokeStyle = '#3b2b22'; ctx.lineWidth = 10; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-36, -4); ctx.lineTo(-10, -48); ctx.moveTo(36, -4); ctx.lineTo(10, -48); ctx.moveTo(0, -4); ctx.lineTo(0, -50); ctx.stroke();
        ctx.strokeStyle = '#785a38'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(-32, -8); ctx.lineTo(-10, -46); ctx.moveTo(32, -8); ctx.lineTo(10, -46); ctx.stroke();
        rect(-44, -10, 18, 8, '#543c26', 3); rect(26, -10, 18, 8, '#543c26', 3);
        rect(-28, -82, 56, 38, '#523b28', 8);
        rect(-24, -78, 48, 16, '#8a6234', 5);
        fxDot(0, -64, 11, 11, '#261812');
        fxDot(0, -64, 7.5, 7.5, m.recoil > 0.1 ? '#fff099' : '#ff982b');
        ctx.save();
        ctx.translate(0, -68);
        ctx.rotate(aim);
        rect(-6 - kick, -11, 56, 22, '#2e2b30', 4);
        rect(2 - kick, -8, 44, 6, '#6f747d', 2);
        rect(14 - kick, -13, 18, 26, '#9c6c32', 3);
        rect(46 - kick, -14, 11, 28, '#231f24', 3);
        if (m.recoil > 0.25) light(56 - kick, 0, 52, '#ffae3899');
        ctx.restore();
        ctx.restore();
      }
      barY = m.y - 140;
    } else if (m.kind === 'sprite') {
      const spPh = m.flyPhase || (m.id * 2.3);
      const spGliding = !!m.flyTarget;
      const spAmp = spGliding ? 0.22 : 1.0;
      const sx = clamp(m.x + sin(time * (m.flySpeedX || 1.15) * (m.flyDirSign || 1) + spPh) * (m.flyAmpX || 26) * spAmp, 32, worldW() - 32);
      const rawSy = floorAt(sx) - (m.baseHoverY || 105) + sin(time * (m.flySpeedY || 1.55) + spPh * 1.3) * (m.flyAmpY || 16) * spAmp;
      const sy = Math.min(rawSy, floorAt(sx) - 76);
      const spBank = clamp(cos(time * (m.flySpeedX || 1.15) + spPh) * 0.11 * m.dir, -0.16, 0.16);
      m._drawX = sx; m._drawY = sy;
      ctx.save();
      ctx.translate(sx, sy + 2);
      const spg = ctx.createRadialGradient(0, 0, 6, 0, 0, 52);
      spg.addColorStop(0, 'rgba(255, 240, 148, 0.54)');
      spg.addColorStop(0.58, 'rgba(94, 245, 168, 0.28)');
      spg.addColorStop(1, 'rgba(54, 220, 138, 0)');
      ctx.fillStyle = spg;
      fxDisc(0, 0, 52);
      ctx.restore();
      if (drawAnimStrip('sprite', sx, sy, 152, 152, time * 16 + m.id * 3, m.dir, spBank, 1, 15, 0.5)) {
        barY = sy - 76;
      } else {
      const flap = sin(time * 20 + m.id) * 0.45;
      ctx.save();
      ctx.translate(m.x, sy);
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.scale(side, 1);
        ctx.rotate(-0.35 + flap);
        ctx.fillStyle = 'rgba(142, 255, 208, 0.62)';
        ctx.strokeStyle = '#d8ffec'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(4, -2); ctx.quadraticCurveTo(38, -28, 44, -4); ctx.quadraticCurveTo(34, 18, 4, 6); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();
      }
      oval(0, 4, 20, 24, '#29b86c');
      oval(0, 0, 14, 18, '#6effb8');
      oval(-4, -6, 6, 7, '#eafff5');
      oval(6 * m.dir - 4, -3, 3.2, 3.8, '#fff7a8');
      oval(6 * m.dir + 4, -3, 3.2, 3.8, '#fff7a8');
      for (let k = 0; k < 4; k++) {
        const a = time * 4 + k * 1.57;
        fxDot(cos(a) * 32, sin(a) * 18, 3.5, 3.5, k % 2 ? '#ffe97d' : '#a8ffd6');
      }
      ctx.restore();
      barY = m.y - 118;
      }
    } else {
      const drawY = m.y - (isFlier ? 68 : 48) + bob;
      let drawn = false;
      if (m.kind === 'relic_companion' && m.mDef) {
        const bobY = Math.sin(time * 4.2 + (m.bob || 0)) * 5;
        const cx = m.x, cy = m.y - 34 + bobY;
        ctx.save();
        ctx.fillStyle = m.mDef.col || '#ffe875';
        ctx.shadowColor = m.mDef.accent || '#ffffff';
        ctx.shadowBlur = 14;
        fxDisc(cx, cy, 14);
        ctx.fillStyle = m.mDef.accent || '#ffffff';
        ctx.beginPath(); ctx.arc(cx - 4 * m.dir, cy - 3, 5, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#1b1124';
        ctx.beginPath(); ctx.arc(cx + 4 * m.dir, cy - 2, 2.4, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      } else if (m.kind === 'kamikaze') {
        const pulse = 0.45 + 0.55 * Math.abs(sin(time * (isWalking ? 18 : 6)));
        fxDot(m.x, m.y - 2, 38, 8, '#12081855');
        light(m.x, m.y - 54, 52 + pulse * 20, `rgba(255, 118, 28, ${(0.32 * pulse).toFixed(2)})`);
        const kamiFrame = isWalking ? (time * 24 + m.id * 3) : 0;
        const kBr = sin(time * 3.1 + m.id * 1.9);
        const kW = isWalking ? 142 : 142 * (1 - kBr * 0.022);
        const kH = isWalking ? 122 : 122 * (1 + kBr * 0.042);
        const kTilt = isWalking ? tilt * 0.35 : sin(time * 1.8 + m.id) * 0.026;
        if (!isWalking && perTick(0.09)) {
          spawnSparks(m.x - m.dir * 8, m.y - 98, rand() < 0.5 ? '#ffdf66' : '#ff7a1f', 1, 110);
        }
        const kSp = m.spawnAnim ?? 1;
        if (kSp < 1) {
          const hop = kSp < 0.25 ? (1 - kSp / 0.25) * 66 : -Math.sin(((kSp - 0.25) / 0.75) * Math.PI) * 52;
          const kSq = kSp > 0.80 ? Math.sin(((kSp - 0.80) / 0.20) * Math.PI) * 0.14 : 0;
          ctx.save();
          if (kSp < 0.28) { ctx.beginPath(); ctx.rect(m.x - 120, m.y - 240, 240, 246); ctx.clip(); }
          drawn = drawAnimStrip('kamikaze', m.x, m.y + 5 + hop, kW * (1 + kSq), kH * (1 - kSq), time * 24 + m.id * 3, m.dir, kTilt + (1 - kSp) * 0.28 * m.dir, 1, 15, 0.95);
          ctx.restore();
        } else {
          drawn = drawAnimStrip('kamikaze', m.x, m.y + 5, kW, kH, kamiFrame, m.dir, kTilt, 1, 15, 0.95);
        }
        barY = m.y - 128;
      } else if (m.kind === 'husk') {
        fxDot(m.x, m.y - 2, 48, 10, '#12081855');
        ctx.save();
        ctx.translate(m.x, m.y - 54);
        ctx.scale(1.18, 0.92);
        const hkg = ctx.createRadialGradient(0, 0, 8, 0, 0, 66);
        hkg.addColorStop(0, 'rgba(235, 212, 255, 0.56)');
        hkg.addColorStop(0.55, 'rgba(184, 102, 255, 0.28)');
        hkg.addColorStop(1, 'rgba(130, 58, 224, 0)');
        ctx.fillStyle = hkg;
        fxDisc(0, 0, 66);
        ctx.restore();
        const huskActive = isWalking || (m.fireAnim || 0) > 0;
        const huskFrame = huskActive ? (time * 20 + m.id * 3) : (time * 11 + m.id * 3);
        // Living undead animation always plays; walking adds unmistakable stride bob, gait rock & squash-stretch!
        const br = sin(time * 2.5 + m.id * 1.7);
        const walkBob = isWalking ? Math.abs(sin(m.walkPhase || 0)) * -11 : 0;
        const walkSquash = isWalking ? cos((m.walkPhase || 0) * 2) * 0.045 : 0;
        const brW = isWalking ? 148 * (1 + walkSquash) : 148 * (1 - br * 0.018);
        const brH = isWalking ? 122 * (1 - walkSquash) : 122 * (1 + br * 0.036);
        const brTilt = (isWalking ? sin(m.walkPhase || 0) * 0.11 : sin(time * 1.4 + m.id) * 0.022) + gSlope;
        if (!huskActive && perTick(0.06)) {
          spawnSmoke(m.x + (rand() - 0.5) * 36, m.y - 78, (rand() - 0.5) * 14, -28 - rand() * 18, 7 + rand() * 4, 'rgba(184, 102, 255, 0.42)', 0.72, 1.6);
        }
        const hSp = m.spawnAnim ?? 1;
        if (hSp < 1) {
          const easeRise = 1 - Math.pow(1 - hSp, 2.4);
          const riseOff = (1 - easeRise) * 116;
          const tremorX = Math.sin(hSp * 38) * (1 - hSp) * 5.5;
          // Glowing necromantic earth-rift beneath the rising Husk
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          const riftG = ctx.createRadialGradient(m.x, m.y, 4, m.x, m.y, 68 * (1 - hSp * 0.35));
          riftG.addColorStop(0, `rgba(206, 132, 255, ${(0.72 * (1 - hSp * 0.5)).toFixed(2)})`);
          riftG.addColorStop(1, 'rgba(130, 58, 224, 0)');
          ctx.fillStyle = riftG;
          ctx.beginPath(); ctx.ellipse(m.x, m.y, 68, 16, 0, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
          ctx.save();
          ctx.beginPath(); ctx.rect(m.x - 140, m.y - 260, 280, 266); ctx.clip();
          drawn = drawAnimStrip('husk', m.x + tremorX, m.y + 5 + riseOff, brW, brH, time * 16 + m.id * 3, m.dir, brTilt + tremorX * 0.015, 1, 15, 0.95);
          ctx.restore();
        } else {
          drawn = drawAnimStrip('husk', m.x, m.y + 5 + walkBob, brW, brH, huskFrame, m.dir, brTilt, 1, 15, 0.95);
        }
        barY = m.y - 128;
      } else if (m.kind === 'hollow') {
        if (m.spawnT != null && m.spawnT < 1) m.spawnT = Math.min(1, m.spawnT + 0.06);
        const sPop = m.spawnT != null ? (0.35 + 0.65 * m.spawnT) : 1;
        const ph = m.flyPhase || (m.id * 2.1);
        const sx = m.flySpeedX || 1.05;
        const sy = m.flySpeedY || 1.45;
        const fDir = m.flyDirSign || 1;
        const isGliding = !!m.flyTarget;
        const ampScale = isGliding ? 0.25 : 1.0;
        const hx = clamp(m.x + sin(time * sx * fDir + ph) * (m.flyAmpX || 44) * ampScale, 32, worldW() - 32);
        const rawHy = floorAt(hx) - (m.baseHoverY || 125) + sin(time * sy + ph * 1.4) * (m.flyAmpY || 22) * ampScale + cos(time * sx * 0.7 + ph) * 8 * ampScale;
        const hy = Math.min(rawHy, floorAt(hx) - 78);
        const hvx = cos(time * sx * fDir + ph) * sx * fDir;
        const bank = clamp(hvx * 0.11 * m.dir, -0.18, 0.18);
        m._drawX = hx; m._drawY = hy;
        // Centered tight electric-blue glow locked onto the beetle's thorax (~85% inside sprite, 10-20% rim)
        ctx.save();
        ctx.translate(hx + m.dir * 16, hy + 10);
        ctx.rotate(bank);
        ctx.scale(1.32, 0.78);
        const hg = ctx.createRadialGradient(0, 0, 6, 0, 0, 52);
        hg.addColorStop(0, 'rgba(72, 198, 255, 0.48)');
        hg.addColorStop(0.62, 'rgba(42, 156, 255, 0.20)');
        hg.addColorStop(1, 'rgba(28, 120, 255, 0)');
        ctx.fillStyle = hg;
        fxDisc(0, 0, 52);
        ctx.restore();
        drawn = drawAnimStrip('hollow', hx, hy, 160 * sPop, 118 * sPop, time * (m.wingFps || 17) + ph * 5, m.dir, bank, m.spawnT ?? 1, 15, 0.5);
        barY = hy - 68;
      }
      if (!drawn) {
        const spriteIdx = { kamikaze: 0, husk: 3, hollow: 4 }[m.kind] ?? 0;
        const sz = 104;
        const cellOk = drawVfxCell('minions', spriteIdx, m.x, drawY, sz, m.dir, tilt);
        if (!cellOk) {
          ctx.save();
          ctx.translate(m.x, drawY);
          if (m.kind === 'kamikaze') {
            oval(0, 8, 30, 18, '#8a5a26'); oval(0, -14, 20, 20, '#242029');
            oval(8 * m.dir, -30, 7, 7, '#ffda55');
          } else {
            const col = m.kind === 'hollow' ? '#8ef5ff' : '#d6c8e8';
            oval(0, 6, 28, 17, col); oval(16 * m.dir, -6, 14, 14, col);
            oval(19 * m.dir, -7, 4, 4, '#c57cff');
          }
          ctx.restore();
        }
        barY = m.y - (isFlier ? 116 : 98);
      }
    }
    const bxBar = ((m.kind === 'hollow' || m.kind === 'sprite') && m._drawX != null) ? m._drawX : m.x;
    const mBarCols = { kamikaze: '#ff8c24', turret: '#ffca42', sprite: '#5ef5a8', husk: '#c57cff', hollow: '#4cc8ff' };
    const mBarCol = m.team === 0 ? (mBarCols[m.kind] || '#57e389') : '#f25757';
    rect(bxBar - 28, barY, 56, 8, '#140c1e', 3);
    rect(bxBar - 27, barY + 1, 54 * (m.hp / m.max), 6, mBarCol, 2);
    if (m.dodgesAll) textAt('⚡', bxBar, barY - 6, 15, '#7effc4');
  }
}

// Post-night-lighting VFX overlay: persistent buff shields, beams/rays, spell pillars, auras, lightning & reticles!
function drawDrop2Overlay(u) {
  if (!B) return;
  // Persistent unit shields/buff domes drawn above night darkness so they shine at full vivid glow!
  if (B.isNight && typeof drawUnitShieldDrop2 === 'function') {
    for (const a of alive()) {
      if (a.shield || a.mirror || a.stoneDR > 0 || a.boneWard > 0) drawUnitShieldDrop2(a, time);
    }
  }

  // 3. Beams & Ultimate Overlays (Sightline, Helical Rail-Laser, Colossal Orbital Solar Pillar)
  for (const b of (B.beams || [])) {
    const p = clamp(b.life / b.max, 0, 1);
    ctx.save();
    if (b.kind === 'sight') {
      ctx.globalAlpha = 0.45 + 0.55 * Math.abs(sin(time * 28));
      ctx.strokeStyle = b.col; ctx.lineWidth = b.w; ctx.setLineDash([16, 10]);
      
      ctx.beginPath(); ctx.moveTo(b.x1, b.y1); ctx.lineTo(b.x2, b.y2); ctx.stroke();
      ctx.setLineDash([]);
    } else if (b.kind === 'rail') {
      const env = p > 0.82 ? (1 - p) / 0.18 * 0.5 + 0.5 : Math.min(1, p * 1.4);
      const w = b.w * (0.35 + 0.65 * env);
      ctx.globalAlpha = Math.min(1, p * 1.6);
      light(b.x1, b.y1, w * 2.2, '#ffb84a99');
      fxBeam(b.x1, b.y1, b.x2, b.y2, w * 0.95, '#ff8a22');
      fxGlint(b.x1, b.y1, w * 1.9 * env, '#ffd27a', time * 5);
      const len = Math.hypot(b.x2 - b.x1, b.y2 - b.y1);
      const ang = Math.atan2(b.y2 - b.y1, b.x2 - b.x1);
      ctx.save();
      ctx.translate(b.x1, b.y1); ctx.rotate(ang);
      ctx.globalAlpha *= 0.7; ctx.strokeStyle = '#fff5c2'; ctx.lineWidth = 2.2 * env;
      ctx.beginPath();
      for (let x = 0; x <= len; x += 22) {
        const y = sin(x * 0.045 - time * 32) * (w * 0.72);
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
    } else if (b.kind === 'orbital') {
      const env = p > 0.88 ? 1.15 : Math.min(1, p * 1.35);
      const w = b.w * env;
      const cx = b.x1;
      light(cx, -40, 260 * env, '#fff0a8aa');
      ctx.globalAlpha = Math.min(1, env);
      fxShaft(cx, b.y1, b.y2, w * 1.35, '#ffb638');
      fxBeam(cx, b.y1 - 60, cx, b.y2 - 4, w * 0.5, '#ffc64e');
      ctx.strokeStyle = `rgba(255, 238, 150, ${(0.85 * env).toFixed(3)})`;
      ctx.lineWidth = 4;
      for (let k = 0; k < 6; k++) {
        const ry = b.y1 + ((k * 135 + time * 420) % Math.max(100, b.y2 - b.y1));
        fxRing(cx, ry, w * 0.78, 14, 0);
      }
      light(cx, b.y2 - 20, w * 2.1, '#ffcf55cc');
      fxDot(cx, b.y2 - 6, w * 1.15, 24, `rgba(255, 235, 145, ${(0.78 * env).toFixed(3)})`);
      fxDot(cx, b.y2 - 6, w * 0.65, 13, `rgba(255, 255, 255, ${(0.92 * env).toFixed(3)})`);
    } else if (b.kind === 'hollow_beam') {
      const env = p > 0.80 ? (1 - p) / 0.20 * 0.4 + 0.6 : Math.min(1, p * 1.5);
      const w = b.w * (0.35 + 0.65 * env);
      const len = Math.hypot(b.x2 - b.x1, b.y2 - b.y1);
      const ang = Math.atan2(b.y2 - b.y1, b.x2 - b.x1);
      ctx.globalAlpha = Math.min(1, p * 1.6);
      // Beetle muzzle end: focused electric-blue charge flare & pulse ring
      light(b.x1, b.y1, 44 * env, '#38b6ffaa');
      ctx.strokeStyle = '#7ce8ff'; ctx.lineWidth = 2.4 * env;
      fxRing(b.x1, b.y1, 14 + (1 - p) * 20);
      fxDot(b.x1, b.y1, 11 * env, 11 * env, '#d6f8ff');
      // Beam shaft: cobalt outer aura -> electric cyan mid -> white-hot lance
      fxBeam(b.x1, b.y1, b.x2, b.y2, w, '#2ea6ff');
      // Crackling electric-blue energy helix spiraling along the beam
      ctx.save();
      ctx.translate(b.x1, b.y1); ctx.rotate(ang);
      ctx.strokeStyle = '#a6f4ff'; ctx.lineWidth = 2.2 * env;
      ctx.beginPath();
      for (let x = 0; x <= len; x += 18) {
        const y = sin(x * 0.065 - time * 38) * (w * 0.78);
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
      // Enemy impact end: shattering electric-blue & violet energy star + shockwave ring
      light(b.x2, b.y2, 76 * env, '#38b6ffbb');
      ctx.strokeStyle = '#5cd6ff'; ctx.lineWidth = 3 * env;
      fxRing(b.x2, b.y2, 18 + (1 - p) * 44);
      ctx.strokeStyle = '#c28fff'; ctx.lineWidth = 2.2 * env;
      for (let k = 0; k < 6; k++) {
        const sa = time * 8 + k * (Math.PI / 3);
        const r1 = 10 * env, r2 = (28 + (k % 2) * 16) * env;
        ctx.beginPath();
        ctx.moveTo(b.x2 + cos(sa) * r1, b.y2 + sin(sa) * r1);
        ctx.lineTo(b.x2 + cos(sa) * r2, b.y2 + sin(sa) * r2);
        ctx.stroke();
      }
      fxDot(b.x2, b.y2, 16 * env, 16 * env, '#ffffff');
    } else {
      ctx.globalAlpha = Math.min(1, p * 1.4);
      fxBeam(b.x1, b.y1, b.x2, b.y2, b.w * (0.25 + 0.75 * p), b.col);
      if (b.ultIdx !== undefined) drawVfxCell('ultimates', b.ultIdx, b.x2, b.y2 - 30, 180 * (1.2 - p * 0.3), 1, 0, p);
    }
    ctx.restore();
  }

  // 4. Airstrike Squadron Flyers (Animated Scarab Beetle-Bomber Gunships!)
  for (const a of (B.airstrikes || [])) {
    const dir = (a.vx || 1) >= 0 ? 1 : -1;
    for (let k = -1; k <= 1; k++) {
      const fx = a.x - Math.abs(k) * 96 * dir, fy = a.y + k * 54 + sin(time * 6 + k) * 5;
      // Wingtip exhaust contrails
      ctx.save();
      const cg = ctx.createLinearGradient(fx - dir * 185, fy, fx - dir * 48, fy);
      cg.addColorStop(0, 'rgba(230, 236, 246, 0)');
      cg.addColorStop(0.65, 'rgba(226, 232, 244, 0.10)');
      cg.addColorStop(1, 'rgba(234, 240, 248, 0.20)');
      ctx.strokeStyle = cg; ctx.lineWidth = 2.0; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(fx - dir * 165, fy - 18); ctx.lineTo(fx - dir * 48, fy - 18); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(fx - dir * 165, fy + 18); ctx.lineTo(fx - dir * 48, fy + 18); ctx.stroke();
      ctx.restore();
      if (!drawAnimStrip('bomber', fx, fy, 208, 115, time * 18 + k * 3, dir, 0, 1, 15, 0.5)) {
        ctx.save();
        ctx.translate(fx, fy);
        if (dir < 0) ctx.scale(-1, 1);
        ctx.fillStyle = '#382a22';
        ctx.beginPath(); ctx.moveTo(-34, 4); ctx.lineTo(-22, -12); ctx.lineTo(18, -10); ctx.lineTo(36, 2); ctx.lineTo(14, 12); ctx.lineTo(-26, 10); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#755232';
        ctx.beginPath(); ctx.moveTo(-12, -2); ctx.lineTo(-24, -22); ctx.lineTo(8, -6); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(-12, 6); ctx.lineTo(-24, 24); ctx.lineTo(8, 10); ctx.closePath(); ctx.fill();
        fxDot(14, -4, 10, 5, '#ffd875');
        fxDot(-2, 10, 12, 4, '#ff4820');
        ctx.strokeStyle = 'rgba(235, 240, 248, 0.75)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(37, -14 * sin(time * 55 + k)); ctx.lineTo(37, 14 * sin(time * 55 + k)); ctx.stroke();
        ctx.restore();
      }
    }
  }

  // 4b. Animated Ultimate Impact Bursts
  for (const ub of (B.ultBursts || [])) {
    const p = 1 - ub.life / ub.max; // 0 -> 1
    const punch = p < 0.25 ? (0.4 + p * 2.8) : (1.1 + (p - 0.25) * 0.25);
    const alpha = p > 0.65 ? clamp((1 - p) / 0.35, 0, 1) : 1;
    drawVfxCell('ultimates', ub.ultIdx, ub.x, ub.y, ub.size * punch, 1, ub.spin * p, alpha);
  }

  // 4c. Floating Status Effect Badges
  for (const a of alive()) {
    const badges = [];
    if (a.wither > 0) badges.push({ idx: 1, txt: '' });
    if (a.frailty > 0) badges.push({ idx: 2, txt: '' });
    if (a.mindControl > 0) badges.push({ idx: 3, txt: '' });
    if (a.tallyStacks > 0) badges.push({ idx: 4, txt: '×' + a.tallyStacks });
    if (a.boneWard > 0) badges.push({ idx: 5, txt: '' });
    if (a.overclock > 0) badges.push({ idx: 6, txt: '×' + a.overclock });
    if (a.stoneDR > 0) badges.push({ idx: 7, txt: '' });
    if (!badges.length) continue;
    const baseY = heroGrow(a) > 1 ? a.y - heroTop(a) - 86 : a.y - a.size * 310 - 82;
    const startX = a.x - ((badges.length - 1) * 30) / 2;
    badges.forEach((b, k) => {
      const bx = startX + k * 30, by = baseY + sin(time * 4 + k) * 2.5;
      drawVfxCell('statuses', b.idx, bx, by, 28, 1, 0, 0.96);
      if (b.txt) textAt(b.txt, bx + 11, by + 12, 11, '#ffe699');
    });
  }

  // 4d. Afterimage Ghosts & Warp Ribbons (Blink, Windflight, Gale Phantom)
  for (const g of (B.ghosts || [])) {
    const p = clamp(g.life / g.max, 0, 1);
    ctx.save();
    if (g.kind === 'blink') {
      ctx.globalAlpha = p * 0.72;
      ctx.strokeStyle = g.col; ctx.lineWidth = 8 * p; ctx.lineCap = 'round';
      
      ctx.beginPath(); ctx.moveTo(g.x, g.y - 52); ctx.quadraticCurveTo((g.x + g.x2) / 2, Math.min(g.y, g.y2) - 92, g.x2, g.y2 - 52); ctx.stroke();
    } else if (g.kind === 'gale' || g.kind === 'wind') {
      ctx.globalAlpha = p * 0.55;
      ctx.strokeStyle = g.col; ctx.lineWidth = 3.5 * p;
      ctx.beginPath(); ctx.moveTo(g.x - g.dir * 38, g.y - 44); ctx.lineTo(g.x + g.dir * 42, g.y - 44); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(g.x - g.dir * 26, g.y - 64); ctx.lineTo(g.x + g.dir * 34, g.y - 64); ctx.stroke();
    }
    ctx.globalAlpha = p * 0.52;
    light(g.x, g.y - 48, 64 * p, g.col + '77');
    if (g.u && typeof ant === 'function') {
      ant(ctx, g.x, g.y, g.u.size * UNIT_SCALE, time, { ...g.u.gear, side: true, dir: g.dir, ang: g.u.angle, move: 1 });
    } else {
      fxDot(g.x, g.y - 46, 22, 34, g.col + '66');
    }
    ctx.restore();
  }

  // 4e. Animated Falling Showers (Starfall Barrage & Meteor Shower)
  for (const sh of (B.showers || [])) {
    if (sh.t < sh.delay) continue;
    const p = clamp((sh.t - sh.delay) / sh.dur, 0, 1);
    const x = sh.x0 + (sh.tx - sh.x0) * p;
    const y = sh.y0 + (sh.ty - sh.y0) * p;
    const ang = Math.atan2(sh.ty - sh.y0, sh.tx - sh.x0);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    if (sh.kind === 'monolith') {
      // Sky-rift & golden target pillar above the impact point (drawn unrotated!)
      ctx.restore();
      ctx.save();
      const beamAlpha = Math.sin(p * Math.PI) * 0.72;
      const colGrad = ctx.createLinearGradient(sh.tx - 65, 0, sh.tx + 65, 0);
      colGrad.addColorStop(0, 'rgba(255, 184, 69, 0)');
      colGrad.addColorStop(0.5, `rgba(255, 206, 102, ${(beamAlpha * 0.55).toFixed(3)})`);
      colGrad.addColorStop(1, 'rgba(255, 184, 69, 0)');
      ctx.fillStyle = colGrad;
      ctx.fillRect(sh.tx - 65, -200, 130, sh.ty + 200);
      // Glowing runic target seal on the ground beneath the falling monolith
      ctx.strokeStyle = `rgba(255, 210, 96, ${(0.35 + p * 0.65).toFixed(3)})`;
      ctx.lineWidth = 3.5;
      fxRing(sh.tx, sh.ty + 10, 95 * (1.2 - p * 0.35), 18, 0);
      // Colossal rune-carved volcanic Titan Monolith plummeting from the heavens
      ctx.translate(x, y);
      light(0, 0, 135, '#ff982b99');
      // Blazing upward slipstream flames trailing behind the falling monolith
      for (let k = 8; k >= 1; k--) {
        ctx.globalAlpha = (1 - k / 9) * 0.75;
        fxDot(sin(time * 28 + k) * 6, -k * 20, 44 - k * 3.5, 22, k > 4 ? '#ff5514aa' : '#ffbe42');
      }
      ctx.globalAlpha = 1;
      // Animated colossal volcanic obsidian Titan Monolith sprite (with procedural fallback)
      if (!drawAnimStrip('monolith', 0, -14, 126, 236, time * 16, 1, 0, 1, 15, 0.5)) {
        ctx.fillStyle = '#2b1b22';
        ctx.beginPath();
        ctx.moveTo(0, 56); ctx.lineTo(-42, 12); ctx.lineTo(-34, -56); ctx.lineTo(0, -78); ctx.lineTo(34, -56); ctx.lineTo(42, 12);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#523438';
        ctx.beginPath();
        ctx.moveTo(0, 56); ctx.lineTo(0, -78); ctx.lineTo(34, -56); ctx.lineTo(42, 12);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#ffdf78'; ctx.lineWidth = 3; 
        ctx.beginPath();
        ctx.moveTo(0, 44); ctx.lineTo(0, -62);
        ctx.moveTo(-22, 8); ctx.lineTo(0, -14); ctx.lineTo(22, 8);
        ctx.moveTo(-16, -32); ctx.lineTo(0, -48); ctx.lineTo(16, -32);
        ctx.stroke();
        ctx.strokeStyle = '#ffb84d'; ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(0, 56); ctx.lineTo(-42, 12); ctx.lineTo(-34, -56); ctx.lineTo(0, -78); ctx.lineTo(34, -56); ctx.lineTo(42, 12); ctx.closePath();
        ctx.stroke();
      }
    } else if (sh.kind === 'bomb') {
      light(0, 0, 52, '#ff682055');
      if (!drawAnimStrip('cluster', 0, 0, 54, 54, time * 16, 1, -ang + sin(time * 8) * 0.2, 1, 15, 0.5)) {
        fxPuff(-18, 0, 16, 7, 'rgba(65, 58, 56, 0.45)');
        ctx.fillStyle = '#a82218';
        ctx.beginPath(); ctx.moveTo(-14, -4); ctx.lineTo(-22, -11); ctx.lineTo(-8, -4); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(-14, 4); ctx.lineTo(-22, 11); ctx.lineTo(-8, 4); ctx.closePath(); ctx.fill();
        oval(0, 0, 16, 9, '#241e1c');
        oval(4, -2, 8, 4, '#594236');
        fxDot(14, 0, 4, 4, '#ff7824');
      }
    } else if (sh.kind === 'turret_fire') {
      light(0, 0, 44, '#ff7b1c88');
      for (let k = 4; k >= 1; k--) {
        ctx.globalAlpha = (1 - k / 5) * 0.8;
        fxDot(-k * 9, 0, 11 - k * 1.5, 6 - k * 0.8, k > 2 ? '#e8380d' : '#ffaa28');
      }
      ctx.globalAlpha = 1;
      fxDot(4, 0, 12, 5.5, '#ffbe38');
      fxDot(7, 0, 6, 3, '#ffffff');
    } else if (sh.kind === 'leaf') {
      light(0, 0, 38, '#5effa877');
      ctx.fillStyle = '#3be882';
      ctx.beginPath(); ctx.moveTo(-14, 0); ctx.quadraticCurveTo(0, -10, 16, 0); ctx.quadraticCurveTo(0, 10, -14, 0); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#e0fff0'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(13, 0); ctx.stroke();
    } else if (sh.kind === 'gale') {
      light(0, 0, 74, '#4fffa888');
      ctx.strokeStyle = '#38f29c'; ctx.lineWidth = 10; ctx.lineCap = 'round';
      
      fxArc(-14, 0, 34, -0.95, 0.95);
      ctx.strokeStyle = '#eafff5'; ctx.lineWidth = 4;
      fxArc(-10, 0, 31, -0.82, 0.82);
      ctx.globalAlpha = 0.55;
      ctx.strokeStyle = '#7effc4'; ctx.lineWidth = 3;
      fxArc(-28, 0, 26, -0.75, 0.75);
    } else if (sh.kind === 'star') {
      // Tapered luminous starlight comet ribbon + sparkling stardust trail
      const tg = ctx.createLinearGradient(-185, 0, 14, 0);
      tg.addColorStop(0, 'rgba(255, 184, 52, 0)');
      tg.addColorStop(0.45, 'rgba(255, 214, 96, 0.42)');
      tg.addColorStop(0.82, 'rgba(255, 246, 178, 0.82)');
      tg.addColorStop(1, 'rgba(255, 255, 255, 0.98)');
      ctx.fillStyle = tg;
      ctx.beginPath();
      ctx.moveTo(14, 0); ctx.lineTo(-185, -13); ctx.lineTo(-148, 0); ctx.lineTo(-185, 13);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255, 252, 220, 0.92)'; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-120, 0); ctx.lineTo(8, 0); ctx.stroke();
      for (let k = 1; k <= 6; k++) {
        const sx = -k * 24 - (time * 90) % 18;
        const sy = sin(k * 2.1 + time * 18) * (4 + k * 1.4);
        const sr = 5.5 - k * 0.65;
        ctx.fillStyle = k % 2 ? '#ffffff' : '#ffe880';
        ctx.beginPath();
        ctx.moveTo(sx, sy - sr); ctx.lineTo(sx + sr * 0.25, sy - sr * 0.25); ctx.lineTo(sx + sr, sy);
        ctx.lineTo(sx + sr * 0.25, sy + sr * 0.25); ctx.lineTo(sx, sy + sr);
        ctx.lineTo(sx - sr * 0.25, sy + sr * 0.25); ctx.lineTo(sx - sr, sy); ctx.lineTo(sx - sr * 0.25, sy - sr * 0.25);
        ctx.closePath(); ctx.fill();
      }
      // Radiant golden-white 4-point celestial star head with diagonal glint rays
      light(0, 0, 88, '#ffe875aa');
      light(0, 0, 44, '#ffffffcc');
      ctx.save();
      ctx.rotate(time * 3.5);
      
      const draw4Star = (rOut, rIn, col) => {
        ctx.fillStyle = col;
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const rad = i % 2 === 0 ? rOut : rIn;
          const a = (i * Math.PI) / 4;
          if (i === 0) ctx.moveTo(cos(a) * rad, sin(a) * rad);
          else ctx.lineTo(cos(a) * rad, sin(a) * rad);
        }
        ctx.closePath(); ctx.fill();
      };
      draw4Star(36, 7.5, '#ffcf48');
      ctx.save(); ctx.rotate(Math.PI / 4); draw4Star(21, 5, '#ffe88a'); ctx.restore();
      draw4Star(24, 5.5, '#ffffff');
      fxDot(0, 0, 8.5, 8.5, '#ffffff');
      ctx.restore();
    } else {
      // Soft incandescent molten outer glow + brand-new 15-frame animated Meteor sprite (zero blocky artifacts!)
      light(-28, 0, 164, '#ff681888');
      light(14, 0, 82, '#ffdf88aa');
      if (!drawAnimStrip('meteor', -46, 0, 272, 272, time * 18 + (sh.delay || 0) * 10, 1, 0, 1, 15, 0.5)) {
        oval(0, 0, 32, 28, '#542014');
        fxDot(4, 0, 22, 18, '#ff781c');
        fxDot(8, 0, 12, 10, '#fff4b8');
      }
    }
    ctx.restore();
  }

  // 4f. Animated Swirling Vortexes (Real Tornado Funnel & Brushcloak Leaf Vortex)
  for (const v of (B.vortexes || [])) {
    const p = clamp(v.life / v.max, 0, 1);
    const fade = Math.min(1, p * 3.5, (1 - p) * 6 + 0.15);
    ctx.save();
    ctx.globalAlpha = fade;
    if (v.kind === 'tornado') {
      // 1. Shaded volumetric swaying funnel body
      const segs = 16;
      const leftPts = [], rightPts = [];
      for (let k = 0; k <= segs; k++) {
        const f = k / segs;
        const y = v.y - 6 - f * v.height;
        const sway = sin(time * 7 + f * 4.5) * (8 + f * 24);
        const halfW = 14 + Math.pow(f, 1.35) * 92;
        leftPts.push([v.x + sway - halfW, y]);
        rightPts.push([v.x + sway + halfW, y]);
      }
      const fGrad = ctx.createLinearGradient(v.x - 90, v.y - v.height, v.x + 90, v.y);
      fGrad.addColorStop(0, 'rgba(228, 198, 154, 0.54)');
      fGrad.addColorStop(0.5, 'rgba(182, 138, 88, 0.42)');
      fGrad.addColorStop(1, 'rgba(244, 224, 188, 0.58)');
      ctx.fillStyle = fGrad;
      ctx.beginPath();
      ctx.moveTo(leftPts[0][0], leftPts[0][1]);
      for (let k = 1; k <= segs; k++) ctx.lineTo(leftPts[k][0], leftPts[k][1]);
      for (let k = segs; k >= 0; k--) ctx.lineTo(rightPts[k][0], rightPts[k][1]);
      ctx.closePath();
      ctx.fill();

      // 2. Churning earthy dust cloud at the base
      for (let d = -2; d <= 2; d++) {
        const dx = v.x + d * 22 + sin(time * 12 + d) * 8;
        fxPuff(dx, v.y - 8 - Math.abs(sin(time * 9 + d)) * 10, 24, 12, 'rgba(196, 152, 102, 0.52)');
      }

      // 3. Ascending diagonal spiral wind ribbons wrapping the funnel
      for (let r = 0; r < 5; r++) {
        ctx.strokeStyle = r % 2 ? 'rgba(250, 236, 206, 0.85)' : 'rgba(208, 158, 96, 0.78)';
        ctx.lineWidth = 3.5 - r * 0.35;
        ctx.lineCap = 'round';
        ctx.beginPath();
        for (let step = 0; step <= 20; step++) {
          const f = ((step / 20) + (time * 1.15 + r * 0.2)) % 1;
          const y = v.y - 10 - f * v.height;
          const sway = sin(time * 7 + f * 4.5) * (8 + f * 24);
          const halfW = 15 + Math.pow(f, 1.35) * 90;
          const ang = f * Math.PI * 6 + time * 11 + r * 1.3;
          const rx = v.x + sway + cos(ang) * halfW;
          const ry = y + sin(ang) * (6 + f * 12);
          if (step === 0 || f < 0.06) ctx.moveTo(rx, ry); else ctx.lineTo(rx, ry);
        }
        ctx.stroke();
      }

      // 4. Orbiting leaves & wind-blown pebbles spiraling upward
      for (let k = 0; k < 14; k++) {
        const f = ((k / 14) + time * 0.75) % 1;
        const y = v.y - 14 - f * (v.height * 0.95);
        const sway = sin(time * 7 + f * 4.5) * (8 + f * 24);
        const halfW = 22 + Math.pow(f, 1.3) * 96;
        const ang = time * 10 + k * 2.1;
        const px = v.x + sway + cos(ang) * halfW;
        const py = y + sin(ang) * 10;
        ctx.save(); ctx.translate(px, py); ctx.rotate(ang);
        fxDot(0, 0, k % 3 ? 6 : 4, k % 3 ? 3 : 4, k % 3 ? '#98f5c4' : '#d6c4a8');
        ctx.restore();
      }
      // 5. Darker swirling inner core for real 3D funnel depth
      ctx.fillStyle = 'rgba(54, 118, 146, 0.32)';
      ctx.beginPath();
      for (let k = 0; k <= segs; k++) {
        const f = k / segs, y = v.y - 8 - f * v.height, sway = sin(time * 7 + f * 4.5) * (8 + f * 24), hw = 6 + Math.pow(f, 1.35) * 42;
        if (k === 0) ctx.moveTo(v.x + sway - hw, y); else ctx.lineTo(v.x + sway - hw, y);
      }
      for (let k = segs; k >= 0; k--) {
        const f = k / segs, y = v.y - 8 - f * v.height, sway = sin(time * 7 + f * 4.5) * (8 + f * 24), hw = 6 + Math.pow(f, 1.35) * 42;
        ctx.lineTo(v.x + sway + hw, y);
      }
      ctx.closePath(); ctx.fill();

      // 6. Billowing storm-cloud cap swirling at the top of the funnel
      const topSway = sin(time * 7 + 4.5) * 32;
      const topY = v.y - v.height - 6;
      for (let c = -3; c <= 3; c++) {
        const cx = v.x + topSway + c * 32 + sin(time * 5 + c) * 6;
        const cy = topY - Math.abs(c) * 4 + cos(time * 4 + c) * 4;
        fxPuff(cx, cy, 42 - Math.abs(c) * 4, 20 - Math.abs(c) * 2, c % 2 ? 'rgba(92, 132, 158, 0.55)' : 'rgba(182, 226, 240, 0.45)');
      }
      // 7. Bright swirling ground touchdown ring
      ctx.strokeStyle = 'rgba(210, 252, 255, 0.8)'; ctx.lineWidth = 3;
      fxRing(v.x, v.y - 5, 36 + sin(time * 16) * 6, 9, 0);
      light(v.x, v.y - 28, 115, '#8ef5ff77');
    } else if (v.kind === 'gravity') {
      // Cosmic singularity core + inward-collapsing gravitational lensing rings + orbiting debris
      const cy = v.y;
      const pulse = 0.88 + 0.12 * sin(time * 12);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      light(v.x, cy, 175 * pulse, '#8f3dff99');
      // 3 inward-collapsing concentric gravity rings
      for (let r = 0; r < 3; r++) {
        const phase = 1 - ((time * 1.45 + r / 3) % 1);
        const radR = 26 + phase * (v.rad * 0.62);
        ctx.globalAlpha = fade * (1 - Math.abs(phase - 0.5) * 1.8) * 0.72;
        ctx.strokeStyle = r % 2 ? '#e0b8ff' : '#a85cff';
        ctx.lineWidth = 2.6 - phase * 1.4;
        fxRing(v.x, cy, radR, radR * 0.42, sin(time * 2 + r) * 0.22);
      }
      // Spiraling accretion streaks pulled into the event horizon
      for (let k = 0; k < 10; k++) {
        const prog = 1 - ((time * 1.6 + k * 0.1) % 1);
        const ang = k * 0.628 + time * 6.5 + (1 - prog) * 3.4;
        const dist = 16 + prog * 155;
        const sx = v.x + cos(ang) * dist, sy = cy + sin(ang) * dist * 0.52;
        const sx2 = v.x + cos(ang + 0.35) * Math.max(8, dist - 22);
        const sy2 = cy + sin(ang + 0.35) * Math.max(4, dist - 22) * 0.52;
        ctx.globalAlpha = fade * (0.35 + 0.65 * (1 - prog));
        ctx.strokeStyle = k % 2 ? '#f0d8ff' : '#b264ff';
        ctx.lineWidth = 2.2; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx2, sy2); ctx.stroke();
      }
      ctx.restore();
      // Pitch-black singularity event horizon with luminous violet rim
      ctx.save();
      ctx.globalAlpha = fade;
      ctx.fillStyle = '#0c041a';
      ctx.beginPath(); ctx.arc(v.x, cy, 24 * pulse, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#e8c4ff'; ctx.lineWidth = 2.8;
      fxRing(v.x, cy, 25 * pulse);
      ctx.restore();
    } else if (v.kind === 'cloak') {
      // Translucent emerald stealth dome + orbiting leaves
      fxDot(v.x, v.y - 52, 46, 52, '#35d98840');
      ctx.strokeStyle = '#7effb899'; ctx.lineWidth = 2.5;
      fxRing(v.x, v.y - 52, 54, 62, 0);
      for (let k = 0; k < 10; k++) {
        const ang = time * 6.5 + (k * Math.PI * 2) / 10;
        const rx = 44 + sin(time * 4 + k) * 10;
        const lx = v.x + cos(ang) * rx;
        const ly = v.y - 18 - ((k * 12 + time * 55) % 96);
        ctx.save(); ctx.translate(lx, ly); ctx.rotate(ang);
        fxDot(0, 0, 8, 4, k % 2 ? '#7effb8' : '#3ee082');
        ctx.restore();
      }
    }
    ctx.restore();
  }

  // 4f-b. Majestic Guardian Fortress Auras (Aegis Dome, Prism Shards, Resolve Pillar, Stone Monoliths, Bastion Cathedral Light)
  for (const a of (B.auras || [])) {
    if (!a.u) continue;
    const p = clamp(a.life / a.max, 0, 1);
    const fade = Math.min(1, p * 3.2, (1 - p) * 6 + 0.12);
    const cx = a.u.x, cy = a.u.y - 52;
    ctx.save();
    ctx.globalAlpha = fade;
    if (a.kind === 'aegis' || a.kind === 'bastion') {
      if (a.kind === 'bastion') {
        // Golden Cathedral Light Pillar + Animated Winged Crimson-Gold Fortress Crest!
        fxShaft(cx, -520, a.u.y, 112, '#ffdc78b0');
        const bProg = clamp(1 - p, 0, 1);
        const bFrame = Math.min(14, Math.floor(bProg * 18));
        drawAnimStrip('bastion', cx, a.u.y - 76, 516, 290, bFrame, 1, 0, 1, 15, 0.5);
      }
      // Golden hexagonal Aegis Dome
      const rad = a.kind === 'bastion' ? 86 : 68;
      light(cx, cy, rad * 1.4, '#ffd96666');
      ctx.fillStyle = 'rgba(255, 214, 102, 0.14)';
      ctx.strokeStyle = '#ffe07d'; ctx.lineWidth = 3; 
      ctx.beginPath();
      for (let k = 0; k < 6; k++) {
        const ang = (k * Math.PI) / 3 + time * 0.7;
        const px = cx + cos(ang) * rad, py = cy + sin(ang) * rad;
        if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Rotating inner golden rune ring
      ctx.strokeStyle = '#fff3b8'; ctx.lineWidth = 1.8; ctx.setLineDash([10, 7]);
      fxArc(cx, cy, rad * 0.76, time * 2, time * 2 + Math.PI * 2);
      ctx.setLineDash([]);
      // Ground runic seal
      ctx.strokeStyle = '#ffd666'; ctx.lineWidth = 2.5;
      fxRing(cx, a.u.y - 4, rad * 0.95, 14, 0);
    } else if (a.kind === 'prism') {
      // Faceted Mirror Carapace cast: reflective silver-chrome hexagonal panes + diagonal mirror glint sweep!
      const prog = clamp(1 - p, 0, 1);
      const rad = 86 + (1 - Math.min(1, prog * 3)) * 28;
      light(cx, cy - 18, 130 * p, '#d8f6ff88');
      ctx.save();
      ctx.translate(cx, cy - 18);
      // Translucent beveled silver-mirror dome
      const mg = ctx.createLinearGradient(-rad, -rad, rad, rad);
      mg.addColorStop(0, 'rgba(245, 252, 255, 0.42)');
      mg.addColorStop(0.45, 'rgba(176, 224, 248, 0.18)');
      mg.addColorStop(0.55, 'rgba(255, 255, 255, 0.65)');
      mg.addColorStop(1, 'rgba(182, 212, 238, 0.34)');
      ctx.fillStyle = mg;
      ctx.strokeStyle = '#eefaff'; ctx.lineWidth = 3.2;
      
      ctx.beginPath();
      for (let k = 0; k < 6; k++) {
        const ha = (k * Math.PI) / 3 + prog * 0.45;
        const hx = cos(ha) * rad, hy = sin(ha) * rad;
        if (k === 0) ctx.moveTo(hx, hy); else ctx.lineTo(hx, hy);
      }
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Sweeping diagonal mirror reflection sheen
      const sweep = -rad * 1.4 + ((prog * 2.2) % 1) * (rad * 2.8);
      ctx.save(); ctx.clip();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)'; ctx.lineWidth = 22;
      ctx.beginPath(); ctx.moveTo(sweep - 45, -rad); ctx.lineTo(sweep + 45, rad); ctx.stroke();
      ctx.restore();
      ctx.restore();
      // 6 Orbiting silver-gold reflective mirror shards
      for (let k = 0; k < 6; k++) {
        const ang = time * 3.4 + (k * Math.PI * 2) / 6;
        const sx = cx + cos(ang) * (rad + 10), sy = cy - 18 + sin(ang) * (rad * 0.52);
        ctx.save(); ctx.translate(sx, sy); ctx.rotate(ang + Math.PI / 2);
        ctx.fillStyle = k % 2 ? 'rgba(235, 248, 255, 0.92)' : 'rgba(255, 236, 168, 0.86)';
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(11, 0); ctx.lineTo(0, 18); ctx.lineTo(-11, 0); ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.restore();
      }
    } else if (a.kind === 'soul_siphon') {
      // Silky, high-resolution quadratic-spline ghostly soul-streams + luminous comet orbs from enemy -> Necromancer!
      const [fx, fy] = centerOf(a.from);
      const [tx, ty] = centerOf(a.u);
      const prog = clamp(1 - p, 0, 1);
      const env = Math.sin(prog * Math.PI);
      const span = Math.hypot(tx - fx, ty - fy);
      const archBase = clamp(span * 0.085, 42, 118);
      const sampleStream = (s, f) => {
        const envF = Math.sin(f * Math.PI);
        const bx = fx + (tx - fx) * f;
        const arch = -envF * (archBase + (s - 2) * 18);
        const wave1 = sin(f * Math.PI * 3.0 - time * 14 + s * 1.45) * (18 * envF);
        const wave2 = cos(f * Math.PI * 5.0 + time * 10 + s * 2.1) * (6 * envF);
        const by = fy + (ty - fy) * f + arch + wave1 + wave2;
        return [bx, by];
      };
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      // Swirling soul-tear vortex at enemy chest
      light(fx, fy, 145 * env, '#a8f6ffbb');
      light(fx, fy, 88 * env, '#d88affcc');
      ctx.strokeStyle = 'rgba(216, 138, 255, 0.85)'; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
      fxArc(fx, fy, 42 * p + 12, time * 10, time * 10 + Math.PI * 1.55);
      ctx.strokeStyle = 'rgba(184, 248, 255, 0.90)'; ctx.lineWidth = 2.2;
      fxArc(fx, fy, 26 * p + 7, -time * 13, -time * 13 + Math.PI * 1.35);
      // 5 silky quadratic-Bézier ghostly energy streams (outer bloom + luminous inner core)
      const glowCols = ['rgba(155, 72, 255, 0.34)', 'rgba(112, 238, 255, 0.42)', 'rgba(198, 246, 255, 0.52)', 'rgba(218, 132, 255, 0.38)', 'rgba(102, 218, 255, 0.34)'];
      const coreCols = ['rgba(206, 146, 255, 0.78)', 'rgba(176, 250, 255, 0.92)', 'rgba(255, 255, 255, 0.96)', 'rgba(236, 178, 255, 0.86)', 'rgba(154, 242, 255, 0.78)'];
      const streamW = [8.5, 6.2, 3.6, 5.4, 4.6];
      const NSEG = 32;
      const headF = clamp(prog * 2.6, 0.08, 1);
      const tailF = clamp((prog - 0.68) / 0.32, 0, 0.92);
      for (let s = 0; s < 5; s++) {
        const pts = [];
        for (let k = 0; k <= NSEG; k++) {
          const f = tailF + (headF - tailF) * (k / NSEG);
          pts.push(sampleStream(s, f));
        }
        const traceSpline = () => {
          ctx.beginPath();
          ctx.moveTo(pts[0][0], pts[0][1]);
          for (let k = 1; k < pts.length - 1; k++) {
            const mx = (pts[k][0] + pts[k + 1][0]) * 0.5;
            const my = (pts[k][1] + pts[k + 1][1]) * 0.5;
            ctx.quadraticCurveTo(pts[k][0], pts[k][1], mx, my);
          }
          ctx.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
        };
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.strokeStyle = glowCols[s];
        ctx.lineWidth = streamW[s] * 2.4 * (0.55 + 0.55 * env);
        traceSpline(); ctx.stroke();
        ctx.strokeStyle = coreCols[s];
        ctx.lineWidth = streamW[s] * (0.50 + 0.55 * env);
        traceSpline(); ctx.stroke();
      }
      // 10 glowing comet-tailed soul-orbs streaming cleanly along the splines!
      for (let o = 0; o < 10; o++) {
        const f = clamp(prog * 1.55 - o * 0.072, 0, 1);
        if (f <= 0.02 || f >= 0.98) continue;
        const s = o % 5;
        const [bx, by] = sampleStream(s, f);
        const [px0, py0] = sampleStream(s, Math.max(0, f - 0.045));
        ctx.strokeStyle = o % 2 ? 'rgba(164, 248, 255, 0.65)' : 'rgba(224, 152, 255, 0.65)';
        ctx.lineWidth = 4.2;
        ctx.beginPath(); ctx.moveTo(px0, py0); ctx.lineTo(bx, by); ctx.stroke();
        light(bx, by, 38, o % 2 ? '#a8f6ffbb' : '#e09cffbb');
        fxDot(bx, by, 8.2, 8.2, o % 2 ? '#9ef5ff' : '#e5a8ff');
        fxDot(bx, by, 4.4, 4.4, '#ffffff');
      }
      // Radiant healing absorption surge around the Necromancer
      if (prog > 0.26) {
        const hp = Math.sin(clamp((prog - 0.26) / 0.74, 0, 1) * Math.PI);
        light(tx, ty, 155 * hp, '#c57cffaa');
        light(tx, ty, 92 * hp, '#b8f8ffaa');
        ctx.strokeStyle = '#a8f6ff'; ctx.lineWidth = 3.2;
        fxRing(tx, a.u.y - 8, 72 * hp + 16, 15 * hp + 4, 0);
        ctx.strokeStyle = '#e5a8ff'; ctx.lineWidth = 2.4;
        fxRing(tx, a.u.y - 24 - hp * 70, 52 * hp + 10, 11 * hp + 3, 0);
      }
      ctx.restore();
    } else if (a.kind === 'hex_frailty') {
      // Translucent iron shield shattered outward by a glowing neon-magenta spider-curse rune!
      const prog = clamp(1 - p, 0, 1);
      const [sx, sy] = centerOf(a.u);
      light(sx, sy, 125 * p, '#ff52d477');
      // 6 flying shattered iron shield shards bursting outward
      const burstDist = Math.pow(prog, 0.7) * 78;
      for (let k = 0; k < 6; k++) {
        const ang = (k / 6) * Math.PI * 2 + 0.3;
        const px = sx + cos(ang) * (16 + burstDist);
        const py = sy + sin(ang) * (20 + burstDist) + prog * prog * 28;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(ang + prog * 3.2);
        ctx.globalAlpha = clamp((1 - prog) * 1.4, 0, 1);
        ctx.fillStyle = k % 2 ? '#8f9bb0' : '#5e687a';
        ctx.strokeStyle = '#ff73e0'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-12, -8); ctx.lineTo(14, -4); ctx.lineTo(6, 12); ctx.lineTo(-10, 6); ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.restore();
      }
      // Jagged neon-magenta hex-curse sigil pulsing over the enemy
      ctx.save();
      ctx.translate(sx, sy);
      ctx.strokeStyle = '#ff52d4'; ctx.lineWidth = 4; 
      const s = 1 + sin(time * 22) * 0.08;
      ctx.scale(s, s);
      ctx.beginPath();
      ctx.moveTo(0, -34); ctx.lineTo(14, -12); ctx.lineTo(0, 34); ctx.lineTo(-14, -12); ctx.closePath();
      ctx.moveTo(-26, -18); ctx.lineTo(0, 0); ctx.lineTo(26, -18);
      ctx.moveTo(-22, 14); ctx.lineTo(0, -4); ctx.lineTo(22, 14);
      ctx.stroke();
      ctx.restore();
    } else if (a.kind === 'bone_ward') {
      // Intricate Gothic Bone Ward: double runic hexagram + crackling amethyst chain + 6 anatomical rib-and-skull bone plates!
      const sc = a.scale || 1.0;
      const bx = a.u.x, by = a.u.y - 56 * sc;
      light(bx, by, 115 * sc, '#b84dff55');
      // Double concentric rotating runic rings + neon-violet hexagram
      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(time * 1.2);
      ctx.strokeStyle = 'rgba(216, 138, 255, 0.85)'; ctx.lineWidth = 2.6;
      
      fxRing(0, 0, 56 * sc);
      ctx.setLineDash([7, 7]);
      fxRing(0, 0, 46 * sc);
      ctx.setLineDash([]);
      for (const rot of [0, Math.PI / 3]) {
        ctx.save(); ctx.rotate(rot);
        ctx.beginPath();
        for (let i = 0; i < 3; i++) {
          const ang = (i * Math.PI * 2) / 3 - Math.PI / 2;
          const x = cos(ang) * 48 * sc, y = sin(ang) * 48 * sc;
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.closePath(); ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
      // Compute 3D orbiting positions of all 6 interlocking bone plates & draw crackling energy chain between them
      const pts = [];
      for (let k = 0; k < 6; k++) {
        const ang = time * 2.6 + (k * Math.PI * 2) / 6;
        pts.push({ ang, ox: bx + cos(ang) * 70 * sc, oy: by + sin(ang) * 24 * sc, depth: 0.74 + 0.28 * sin(ang) });
      }
      ctx.save();
      ctx.strokeStyle = 'rgba(212, 122, 255, 0.72)'; ctx.lineWidth = 2.5;
      
      ctx.beginPath();
      pts.forEach((pt, i) => i === 0 ? ctx.moveTo(pt.ox, pt.oy) : ctx.lineTo(pt.ox, pt.oy));
      ctx.closePath(); ctx.stroke();
      ctx.restore();
      // Sort back-to-front by depth so foreground bone shields overlap cleanly!
      pts.sort((a1, a2) => a1.depth - a2.depth);
      for (const pt of pts) {
        ctx.save();
        ctx.translate(pt.ox, pt.oy);
        ctx.scale(pt.depth * sc, pt.depth * sc);
        ctx.rotate(cos(pt.ang) * 0.24);
        // Protruding curved rib-spikes flanking each bone plate
        ctx.fillStyle = '#d6cab2'; ctx.strokeStyle = '#3b2e28'; ctx.lineWidth = 1.8;
        for (const side of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(side * 12, -10); ctx.quadraticCurveTo(side * 24, -18, side * 22, -4);
          ctx.lineTo(side * 14, 2); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(side * 12, 6); ctx.quadraticCurveTo(side * 22, 16, side * 16, 20);
          ctx.lineTo(side * 10, 13); ctx.closePath(); ctx.fill(); ctx.stroke();
        }
        // Sculpted beveled ivory carapace-bone shield with dark fracture seams
        ctx.fillStyle = '#f2e8d4';
        ctx.strokeStyle = '#3b2e28'; ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(0, -24); ctx.lineTo(15, -15); ctx.lineTo(17, 4); ctx.lineTo(8, 22);
        ctx.lineTo(0, 26); ctx.lineTo(-8, 22); ctx.lineTo(-17, 4); ctx.lineTo(-15, -15);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        // Recessed bone-ridge shading & miniature carved beetle-skull crest
        ctx.fillStyle = '#cfc2a8';
        ctx.beginPath(); ctx.moveTo(0, -17); ctx.lineTo(10, -9); ctx.lineTo(11, 4); ctx.lineTo(0, 17); ctx.lineTo(-11, 4); ctx.lineTo(-10, -9); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#5e4c42'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(0, -17); ctx.lineTo(0, 17); ctx.moveTo(-10, -4); ctx.lineTo(10, -4); ctx.stroke();
        // Glowing amethyst eye sockets & central ward crystal
        oval(-4.5, -6, 2.6, 2.2, '#e07aff');
        oval(4.5, -6, 2.6, 2.2, '#e07aff');
        ctx.fillStyle = '#f2b8ff';
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(5, 6); ctx.lineTo(0, 12); ctx.lineTo(-5, 6); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
    } else if (a.kind === 'mind_control') {
      // Towering Layered 2-GIF Mind Control: Large Hypnotic Vortex + Elevated Marionette Cross-Bar & Blazing Crystal Hooks!
      const prog = clamp(1 - p, 0, 1);
      const [mx, my] = centerOf(a.u);
      const fade = prog > 0.84 ? clamp((1 - prog) / 0.16, 0, 1) : Math.min(1, prog * 5);
      // Layer 1: Large Hypnotic Neon-Magenta Vortex blooming behind & around the target
      const vScale = 0.78 + 0.34 * Math.min(1, prog * 2.2) + sin(time * 8) * 0.04;
      const vFrame = Math.floor(time * 15) % 15;
      light(mx, my, 185 * fade, '#ff48e888');
      const drewVortex = drawAnimStrip('mc_vortex', mx, my, 275 * vScale, 275 * vScale, vFrame, 1, 0, fade * 0.95, 15, 0.5);
      // Layer 2: Towering Gothic Marionette Cross-Bar raised high above the enemy (hooks hover right above head/shoulders!)
      const desc = Math.min(1, Math.max(0, (prog - 0.06) / 0.28));
      const easeDesc = 1 - Math.pow(1 - desc, 3);
      const dropY = (1 - easeDesc) * -190;
      const sway = sin(time * 3.8) * 0.055;
      const anchorHookY = a.u.y - 84 + dropY;
      const sFrame = Math.floor(time * 16) % 15;
      // Blazing magenta-white glow right behind the elevated cross-bar & all 4 crystal hooks!
      light(mx, anchorHookY - 340, 115 * fade, '#d866ff88');
      const drewStrings = drawAnimStrip('mc_strings', mx, anchorHookY, 245, 435, sFrame, 1, sway, fade, 15, 0.96);
      if (drewStrings && desc > 0.45) {
        const hookPulse = 0.75 + 0.25 * sin(time * 22);
        for (const hx of [-44, -15, 15, 44]) {
          const px = mx + hx + sin(time * 3.8) * 8;
          const py = anchorHookY - 12 + cos(time * 12 + hx) * 4;
          light(px, py, 46 * fade * hookPulse, '#ff48e8cc');
          fxDot(px, py, 6.5 * hookPulse, 6.5 * hookPulse, '#ffd6ff');
          fxDot(px, py, 3.2, 3.2, '#ffffff');
        }
      }
      if (!drewVortex && !drewStrings) {
        ctx.strokeStyle = '#ff73eb'; ctx.lineWidth = 2.5;
        for (let r = 0; r < 3; r++) {
          const rad = ((time * 70 + r * 26) % 76) + 12;
          ctx.globalAlpha = (1 - rad / 90) * p;
          fxRing(mx, my, rad);
        }
      }
    } else if (a.kind === 'soul_charge') {
      // Imploding cyan-violet ring pulling energy into the minion right before detonation
      const r = 78 * p + 10;
      light(a.u.x, a.u.y - 44, 95 * (1.2 - p * 0.4), '#8ef5ffaa');
      ctx.strokeStyle = '#8ef5ff'; ctx.lineWidth = 4;
      fxRing(a.u.x, a.u.y - 44, r);
      fxDot(a.u.x, a.u.y - 44, 18 * (1.3 - p * 0.5), 18 * (1.3 - p * 0.5), '#ffffff');
    } else if (a.kind === 'soul_nova') {
      // Cataclysmic 14-ray white-violet & electric-cyan starburst nova (matches Soul Detonate icon!)
      const prog = clamp(1 - p, 0, 1);
      const sx = a.u.x, sy = a.u.y - 44;
      light(sx, sy, 210 * p, '#c57cffaa');
      light(sx, sy, 130 * p, '#8ef5ffcc');
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(prog * 0.8);
      for (let i = 0; i < 14; i++) {
        const ang = (i / 14) * Math.PI * 2;
        const len = (95 + (i % 2) * 75) * (0.45 + prog * 0.75);
        const w = (i % 2 ? 12 : 7) * p;
        ctx.fillStyle = i % 2 ? 'rgba(224, 166, 255, 0.88)' : 'rgba(142, 245, 255, 0.92)';
        ctx.beginPath();
        ctx.moveTo(cos(ang - 0.08) * 14, sin(ang - 0.08) * 14);
        ctx.lineTo(cos(ang) * len, sin(ang) * len);
        ctx.lineTo(cos(ang + 0.08) * 14, sin(ang + 0.08) * 14);
        ctx.closePath(); ctx.fill();
      }
      fxDot(0, 0, 38 * p, 38 * p, '#ffffff');
      ctx.restore();
    } else if (a.kind === 'death_mark') {
      // Sinister rotating necromantic doom-seal & spectral chains locking onto condemned foe
      const prog = clamp(1 - p, 0, 1);
      const [mx, my] = centerOf(a.u);
      light(mx, my, 145 * p, '#b84dff88');
      ctx.save(); ctx.translate(mx, my); ctx.rotate(time * 2.4);
      ctx.strokeStyle = '#d47aff'; ctx.lineWidth = 3.5; 
      fxRing(0, 0, 74 * (1.2 - prog * 0.35));
      ctx.strokeStyle = '#8ef5ff'; ctx.lineWidth = 2.2;
      for (let k = 0; k < 4; k++) {
        const ang = (k * Math.PI) / 2;
        ctx.beginPath(); ctx.moveTo(cos(ang) * 44, sin(ang) * 44); ctx.lineTo(cos(ang) * 92, sin(ang) * 92); ctx.stroke();
      }
      ctx.restore();
    } else if (a.kind === 'death_scythe') {
      // Colossal animated Grim Reaper Scythe descending & slashing in violet-cyan soulfire!
      const prog = clamp(1 - p, 0, 1);
      const sFrame = Math.min(14, Math.floor(prog * 15));
      light(a.u.x, a.u.y - 95, 225 * Math.sin(prog * Math.PI), '#b866ff99');
      ctx.strokeStyle = '#c57cff'; ctx.lineWidth = 3.5;
      fxRing(a.u.x, a.u.y - 6, 138 * Math.min(1, prog * 2.2), 22, 0);
      if (!drawAnimStrip('scythe', a.u.x, a.u.y - 108, 460, 398, sFrame, 1, 0, 1, 15, 0.5)) {
        B.beams.push({ x1: a.u.x, y1: a.u.y - 240, x2: a.u.x, y2: a.u.y - 20, col: '#c57cff', w: 34, life: 0.4, max: 0.4, ultIdx: 2 });
      }
    } else if (a.kind === 'seismic_fist') {
      // Part 1 of Seismic Slam: gauntlet starts completely off-screen above viewport & slams straight down!
      const prog = clamp(1 - p, 0, 1);
      const drop = Math.min(1, prog * 1.62);
      const ease = drop * drop * drop;
      const fy = a.u.y - 680 + ease * 660;
      const fFrame = Math.min(14, Math.floor(prog * 15));
      light(a.u.x, fy - 50, 145, '#ff982477');
      drawAnimStrip('seismic_fist', a.u.x, fy, 255, 452, fFrame, 1, 0, 1, 15, 0.88);
    } else if (a.kind === 'seismic_shatter') {
      // Part 2 of Seismic Slam: molten basalt ground-shatter seated slightly below ground level!
      const prog = clamp(1 - p, 0, 1);
      const sc = a.scale || 1.0;
      const sFrame = Math.min(14, Math.floor(prog * 15));
      light(a.u.x, a.u.y - 18, 215 * sc * p, '#ff842088');
      drawAnimStrip('seismic_shatter', a.u.x, a.u.y + 20, 480 * sc, 270 * sc, sFrame, 1, 0, 1, 15, 0.72);
    } else if (a.kind === 'abszero') {
      // Absolute Zero: 20% larger, brighter, 1.5x faster crystalline cryo sigil & bloom!
      const prog = clamp(1 - p, 0, 1);
      const sc = (a.scale || 1.0) * 1.20;
      const aFrame = Math.min(14, Math.floor(prog * 24)); // 1.5x faster playback
      light(a.u.x, a.u.y - 72, 215 * sc * p, '#84f3ffaa');
      light(a.u.x, a.u.y - 72, 115 * sc * p, '#e8feffbb');
      drawAnimStrip('abszero', a.u.x, a.u.y - 72, 380 * sc, 214 * sc, aFrame, 1, 0, 1, 15, 0.5);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.42 * p;
      drawAnimStrip('abszero', a.u.x, a.u.y - 72, 380 * sc, 214 * sc, aFrame, 1, 0, 1, 15, 0.5);
      ctx.restore();
    } else if (a.kind === 'gale_phantom') {
      // Gale Phantom: swirling luminous emerald-mint wind vortex!
      const prog = clamp(1 - p, 0, 1);
      const sc = a.scale || 1.0;
      const gFrame = Math.floor(time * 22) % 15;
      light(a.u.x, a.u.y - 62, 145 * sc * p, '#5effb877');
      drawAnimStrip('gale_phantom', a.u.x, a.u.y - 62, 360 * sc, 202 * sc, gFrame, 1, 0, 1, 15, 0.5);
    } else if (a.kind === 'cataclysm_glow') {
      // Majestic molten-gold radial aura & tectonic ground rings around the Guardian (no vertical ray!)
      const pulse = 0.78 + 0.22 * sin(time * 16);
      light(cx, cy, 165 * pulse, '#ffae4299');
      light(cx, cy, 98 * pulse, '#fff0a888');
      ctx.strokeStyle = '#ffd25a'; ctx.lineWidth = 3.5;
      fxRing(cx, a.u.y - 4, 88 * (0.7 + (1 - p) * 0.45), 16, 0);
      ctx.strokeStyle = '#ff7b1c'; ctx.lineWidth = 2.5; ctx.setLineDash([12, 8]);
      fxRing(cx, a.u.y - 4, 118 * (0.65 + (1 - p) * 0.4), 21, 0, time * 2);
      ctx.setLineDash([]);
      for (let k = 0; k < 10; k++) {
        const ang = time * 4 + k * 0.628;
        const ex = cx + cos(ang) * (42 + sin(time * 6 + k) * 18);
        const ey = a.u.y - 12 - (((1 - p) * 1.6 + k * 0.1) % 1) * 120;
        fxDot(ex, ey, 4.5, 4.5, k % 2 ? '#fff2a6' : '#ff9824');
      }
    } else if (a.kind === 'resolve') {
      // Full-sky-to-ground golden-bronze Resolve pillar + ascending battle-spirit rings!
      const prog = clamp(1 - p, 0, 1);
      const topY = -520;
      fxShaft(cx, topY, a.u.y, 104, '#ffb43ce6');
      light(cx, a.u.y - 45, 160 * p, '#ffbe4f88');
      // Ground impact runic seal + 3 ascending shock rings
      ctx.strokeStyle = '#ffd25a'; ctx.lineWidth = 3.5;
      fxRing(cx, a.u.y - 4, 92, 17, 0);
      for (let k = 0; k < 3; k++) {
        const rf = (prog * 1.4 + k * 0.33) % 1;
        ctx.strokeStyle = k % 2 ? '#fff0a8' : '#ff9e36'; ctx.lineWidth = 3 * (1 - rf) + 1;
        fxRing(cx, a.u.y - 8 - rf * 210, 74 - rf * 22, 13 - rf * 4, 0);
      }
      for (let e = 0; e < 12; e++) {
        const ang = time * 4.5 + e * 0.52;
        const ef = (prog * 1.6 + e * 0.08) % 1;
        fxDot(cx + cos(ang) * 58, a.u.y - 10 - ef * 240, 4.5, 4.5, e % 2 ? '#fff4b8' : '#ff9e2c');
      }
    } else if (a.kind === 'stone') {
      // 6 Heavy beveled basalt-stone monolith shields rising from the earth with glowing golden runes!
      const prog = clamp(1 - p, 0, 1);
      const rise = Math.min(1, prog * 3.2);
      ctx.strokeStyle = '#ffb84d'; ctx.lineWidth = 3;
      fxRing(cx, a.u.y - 4, 96 * rise, 18 * rise, 0);
      const slabs = [];
      for (let k = 0; k < 6; k++) {
        const ang = time * 2.2 + (k * Math.PI * 2) / 6;
        slabs.push({ ang, sx: cx + cos(ang) * 84, sy: a.u.y - 68 * rise + sin(ang) * 24, depth: 0.76 + 0.26 * sin(ang) });
      }
      slabs.sort((a1, a2) => a1.depth - a2.depth);
      for (const s of slabs) {
        ctx.save(); ctx.translate(s.sx, s.sy); ctx.scale(s.depth, s.depth);
        ctx.fillStyle = '#3b3532'; ctx.strokeStyle = '#d9b589'; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(0, -32); ctx.lineTo(18, -18); ctx.lineTo(15, 24); ctx.lineTo(0, 32); ctx.lineTo(-15, 24); ctx.lineTo(-18, -18); ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#5a5049';
        ctx.beginPath(); ctx.moveTo(0, -25); ctx.lineTo(11, -14); ctx.lineTo(9, 17); ctx.lineTo(0, 23); ctx.lineTo(-9, 17); ctx.lineTo(-11, -14); ctx.closePath(); ctx.fill();
        // Glowing carved golden-amber rune in center of each stone slab
        ctx.strokeStyle = '#ffcf5c'; ctx.lineWidth = 2.4; 
        ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(0, 14); ctx.moveTo(-7, -4); ctx.lineTo(0, -10); ctx.lineTo(7, -4); ctx.moveTo(-6, 6); ctx.lineTo(6, 6); ctx.stroke();
        ctx.restore();
      }
    } else if (a.kind === 'sprite_slash') {
      const sp = 1 - p;
      const sx = a.u.x, sy = a.u.y - 54;
      const sdir = a.dir || 1;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.scale(sdir, 1);
      ctx.globalCompositeOperation = 'lighter';
      for (let k = 0; k < 2; k++) {
        const kp = clamp((sp - k * 0.14) / 0.72, 0, 1);
        if (kp <= 0 || kp >= 1) continue;
        const ka = Math.sin(kp * Math.PI);
        ctx.save();
        ctx.rotate((k === 0 ? -0.56 : 0.50) + kp * 0.34);
        const rad = 54 + k * 14 + kp * 24;
        ctx.strokeStyle = k === 0 ? `rgba(94, 245, 168, ${(0.95 * ka).toFixed(2)})` : `rgba(255, 224, 108, ${(0.90 * ka).toFixed(2)})`;
        ctx.lineWidth = (12 - k * 2.5) * ka;
        ctx.lineCap = 'round';
        fxArc(-10, 0, rad, -1.02 + kp * 0.4, 0.84 + kp * 0.3);
        ctx.strokeStyle = `rgba(240, 255, 228, ${(0.92 * ka).toFixed(2)})`;
        ctx.lineWidth = 3.8 * ka;
        fxArc(-10, 0, rad, -0.84 + kp * 0.4, 0.68 + kp * 0.3);
        ctx.restore();
      }
      ctx.restore();
    } else if (a.kind === 'hollow_slash') {
      const sp = 1 - p;
      const sx = a.u.x, sy = a.u.y - 54;
      const sdir = a.dir || 1;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.scale(sdir, 1);
      ctx.globalCompositeOperation = 'lighter';
      // Twin razor-luminous spectral-cyan & ice-white crescent claw slashes!
      for (let k = 0; k < 2; k++) {
        const kp = clamp((sp - k * 0.14) / 0.72, 0, 1);
        if (kp <= 0 || kp >= 1) continue;
        const ka = Math.sin(kp * Math.PI);
        ctx.save();
        ctx.rotate((k === 0 ? -0.52 : 0.48) + kp * 0.32);
        const rad = 58 + k * 14 + kp * 26;
        ctx.strokeStyle = k === 0 ? `rgba(82, 214, 255, ${(0.95 * ka).toFixed(2)})` : `rgba(176, 134, 255, ${(0.88 * ka).toFixed(2)})`;
        ctx.lineWidth = (13 - k * 3) * ka;
        ctx.lineCap = 'round';
        fxArc(-12, 0, rad, -1.05 + kp * 0.4, 0.85 + kp * 0.3);
        ctx.strokeStyle = `rgba(235, 252, 255, ${(0.92 * ka).toFixed(2)})`;
        ctx.lineWidth = 4.2 * ka;
        fxArc(-12, 0, rad, -0.88 + kp * 0.4, 0.72 + kp * 0.3);
        ctx.restore();
      }
      ctx.restore();
    } else if (a.kind === 'star_burst') {
      // Clean, luminous celestial Starfall impact (crisp 4-point star flare + concentric starlight rings)
      const prog = clamp(1 - p, 0, 1);
      const [sx, sy] = centerOf(a.u);
      light(sx, sy, 145 * p, '#ffe875aa');
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(prog * 0.45);
      // Crisp outer 4-point golden starlight cross
      const rLong = (92 + prog * 48) * p;
      const rWide = 16 * p;
      ctx.fillStyle = 'rgba(255, 224, 96, 0.88)';
      
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const ang = (i * Math.PI) / 4;
        const r = i % 2 === 0 ? rLong : rWide;
        if (i === 0) ctx.moveTo(cos(ang) * r, sin(ang) * r); else ctx.lineTo(cos(ang) * r, sin(ang) * r);
      }
      ctx.closePath(); ctx.fill();
      // Crisp inner pure-white 4-point star core
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const ang = (i * Math.PI) / 4;
        const r = i % 2 === 0 ? rLong * 0.62 : rWide * 0.48;
        if (i === 0) ctx.moveTo(cos(ang) * r, sin(ang) * r); else ctx.lineTo(cos(ang) * r, sin(ang) * r);
      }
      ctx.closePath(); ctx.fill();
      // Twinkling celestial motes expanding outward
      for (let k = 0; k < 8; k++) {
        const ang = (k / 8) * Math.PI * 2 + 0.35;
        const d = 24 + prog * 96;
        fxDot(cos(ang) * d, sin(ang) * d, 4.5 * p, 4.5 * p, k % 2 ? '#ffffff' : '#ffe875');
      }
      ctx.restore();
    } else if (a.kind === 'cataclysm_impact') {
      // Dramatic volumetric volcanic tectonic shatter (lava fissure + magma pillar + flying obsidian rock chunks!)
      const prog = clamp(1 - p, 0, 1);
      const ix = a.u.x, iy = a.u.y;
      // Glowing molten ground fissure crater
      light(ix, iy - 28, 220 * p, '#ff8824aa');
      fxDot(ix, iy - 4, 155 * Math.min(1, prog * 3.5), 24, `rgba(26, 12, 10, ${(0.88 * p).toFixed(2)})`);
      ctx.strokeStyle = '#ff9624'; ctx.lineWidth = 4 * p + 1; 
      fxRing(ix, iy - 4, 145 * Math.min(1, prog * 3), 21, 0);
      // Jagged glowing lava cracks radiating along ground
      for (let c = -3; c <= 3; c++) {
        if (c === 0) continue;
        ctx.strokeStyle = '#ffbe42'; ctx.lineWidth = 3 * p;
        ctx.beginPath();
        ctx.moveTo(ix + c * 14, iy - 4);
        ctx.lineTo(ix + c * 38, iy - 12 + (c % 2) * 8);
        ctx.lineTo(ix + c * 62, iy - 2);
        ctx.stroke();
      }
      // Tapered jagged molten magma eruption spikes (zero flat rectangle!)
      const pilH = (230 + prog * 80) * Math.sin(Math.min(1, prog * 1.35) * Math.PI);
      if (pilH > 8) {
        for (let sp = -2; sp <= 2; sp++) {
          const sx = ix + sp * 28;
          const sh = pilH * (1 - Math.abs(sp) * 0.22);
          const sw = 24 - Math.abs(sp) * 4;
          const sg = ctx.createLinearGradient(sx, iy, sx, iy - sh);
          sg.addColorStop(0, `rgba(255, 248, 192, ${(0.92 * p).toFixed(2)})`);
          sg.addColorStop(0.45, `rgba(255, 140, 28, ${(0.75 * p).toFixed(2)})`);
          sg.addColorStop(1, 'rgba(255, 72, 14, 0)');
          ctx.fillStyle = sg;
          ctx.beginPath();
          ctx.moveTo(sx - sw, iy);
          ctx.quadraticCurveTo(sx - sw * 0.3, iy - sh * 0.6, sx + sp * 10, iy - sh);
          ctx.quadraticCurveTo(sx + sw * 0.3, iy - sh * 0.6, sx + sw, iy);
          ctx.closePath(); ctx.fill();
        }
      }
      // 10 Jagged obsidian rock chunks blasted upward & tumbling outward with gravity
      for (let k = 0; k < 10; k++) {
        const side = (k % 2 ? 1 : -1) * (0.35 + (k % 5) * 0.24);
        const rx = ix + side * prog * 185;
        const ry = iy - 18 - (180 + (k % 3) * 65) * prog + 240 * prog * prog;
        ctx.save(); ctx.translate(rx, ry); ctx.rotate(prog * 6 * side + k);
        ctx.fillStyle = '#2a1e1c'; ctx.strokeStyle = '#ff8c24'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-12, -8); ctx.lineTo(10, -12); ctx.lineTo(14, 6); ctx.lineTo(-4, 12); ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.restore();
      }
    } else if (a.kind === 'mana_well') {
      // Full-sky descending sapphire-blue & sunlit-gold Mana Well beam!
      const prog = clamp(1 - p, 0, 1);
      const topY = -520;
      fxShaft(cx, topY, a.u.y, 102, '#48b4ffe6');
      light(cx, a.u.y - 45, 165 * p, '#52b8ff88');
      ctx.strokeStyle = '#6ed4ff'; ctx.lineWidth = 3.2;
      fxRing(cx, a.u.y - 4, 88, 16, 0);
      for (let k = 0; k < 3; k++) {
        const rf = (prog * 1.4 + k * 0.33) % 1;
        ctx.strokeStyle = k % 2 ? '#fff2b8' : '#5ce8ff'; ctx.lineWidth = 3 * (1 - rf) + 1;
        fxRing(cx, a.u.y - 8 - rf * 200, 70 - rf * 18, 12 - rf * 3, 0);
      }
    } else if (a.kind === 'arcane_nova_charge') {
      // Beat 1 of Arcane Nova: intricate rotating magenta-cyan arcane mandala pulling starlight inward!
      const prog = clamp(1 - p, 0, 1);
      const ax = a.u.x, ay = a.u.y;
      const rad = 128 * (1.15 - prog * 0.55);
      light(ax, ay, 150 * prog, '#d45cff88');
      ctx.save(); ctx.translate(ax, ay); ctx.rotate(time * 4.5);
      ctx.strokeStyle = '#d45cff'; ctx.lineWidth = 3.5; 
      fxRing(0, 0, rad);
      ctx.strokeStyle = '#5ceeff'; ctx.lineWidth = 2.6;
      for (const rot of [0, Math.PI / 3]) {
        ctx.save(); ctx.rotate(rot);
        ctx.beginPath();
        for (let i = 0; i < 3; i++) {
          const ang = (i * Math.PI * 2) / 3;
          i ? ctx.lineTo(cos(ang) * rad * 0.85, sin(ang) * rad * 0.85) : ctx.moveTo(cos(ang) * rad * 0.85, sin(ang) * rad * 0.85);
        }
        ctx.closePath(); ctx.stroke(); ctx.restore();
      }
      ctx.restore();
    } else if (a.kind === 'arcane_nova_blast') {
      // Beat 2 of Arcane Nova: blinding 12-ray cosmic magenta-cyan starburst & double rune shockwave!
      const prog = clamp(1 - p, 0, 1);
      const ax = a.u.x, ay = a.u.y;
      light(ax, ay, 240 * p, '#d45cffaa');
      light(ax, ay, 160 * p, '#5ceeffbb');
      ctx.save(); ctx.translate(ax, ay); ctx.rotate(prog * 0.65);
      for (let i = 0; i < 12; i++) {
        const ang = (i / 12) * Math.PI * 2;
        const len = (115 + (i % 2) * 95) * (0.4 + prog * 0.85);
        ctx.fillStyle = i % 2 ? 'rgba(218, 96, 255, 0.88)' : 'rgba(92, 238, 255, 0.92)';
        ctx.beginPath();
        ctx.moveTo(cos(ang - 0.08) * 18, sin(ang - 0.08) * 18);
        ctx.lineTo(cos(ang) * len, sin(ang) * len);
        ctx.lineTo(cos(ang + 0.08) * 18, sin(ang + 0.08) * 18);
        ctx.closePath(); ctx.fill();
      }
      fxDot(0, 0, 44 * p, 44 * p, '#ffffff');
      ctx.restore();
    } else if (a.kind === 'chain_spark_hit') {
      // Smooth vector electric plasma discharge: luminous cyan core + dual orbital plasma arcs + crackling tendrils!
      const prog = clamp(1 - p, 0, 1);
      const [ex, ey] = centerOf(a.u);
      light(ex, ey, (165 + prog * 35) * p, '#4ce8ffaa');
      light(ex, ey, 72 * p, '#ffffffcc');
      ctx.save();
      ctx.translate(ex, ey);
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      for (let ring = 0; ring < 2; ring++) {
        const rad = (26 + ring * 26) + prog * (64 + ring * 34);
        const dir = ring === 0 ? 1 : -1;
        const startA = time * 11 * dir + ring * 2.1;
        const span = Math.PI * (1.15 + 0.35 * sin(time * 16 + ring));
        ctx.globalAlpha = p * 0.42;
        ctx.strokeStyle = ring === 0 ? '#36cfff' : '#7cf5ff';
        ctx.lineWidth = 10 * p + 2;
        fxArc(0, 0, rad, startA, startA + span);
        ctx.globalAlpha = p * 0.92;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.4 * p + 0.6;
        fxArc(0, 0, rad, startA + 0.12, startA + span - 0.12);
      }
      for (let k = 0; k < 6; k++) {
        const ang = (k / 6) * Math.PI * 2 + prog * 0.8 + sin(time * 24 + k) * 0.15;
        const r1 = 14 + prog * 18;
        const r2 = 42 + prog * 44;
        const r3 = 68 + prog * 68;
        const j1 = sin(time * 42 + k * 2.3) * 0.24;
        const j2 = cos(time * 38 + k * 1.7) * 0.22;
        ctx.globalAlpha = p * 0.45;
        ctx.strokeStyle = '#40d8ff'; ctx.lineWidth = 6 * p + 1.2;
        ctx.beginPath();
        ctx.moveTo(cos(ang) * r1, sin(ang) * r1);
        ctx.lineTo(cos(ang + j1) * r2, sin(ang + j1) * r2);
        ctx.lineTo(cos(ang + j2) * r3, sin(ang + j2) * r3);
        ctx.stroke();
        ctx.globalAlpha = p;
        ctx.strokeStyle = '#f2ffff'; ctx.lineWidth = 1.8 * p + 0.5;
        ctx.stroke();
      }
      ctx.globalAlpha = p * 0.95;
      fxDot(0, 0, 22 * p, 22 * p, '#ffffff');
      ctx.restore();
    } else if (a.kind === 'life_drain_hit') {
      // Dedicated Life Drain crimson-red & emerald-teal twin spiraling leeching vortex!
      const prog = clamp(1 - p, 0, 1);
      const [lx, ly] = centerOf(a.u);
      light(lx, ly, 135 * p, '#ff386488');
      ctx.save(); ctx.translate(lx, ly);
      for (let s = 0; s < 2; s++) {
        ctx.strokeStyle = s === 0 ? '#ff3864' : '#4effb8';
        ctx.lineWidth = 4.2 * p + 1; 
        ctx.beginPath();
        for (let k = 0; k <= 18; k++) {
          const f = k / 18;
          const ang = f * Math.PI * 3.2 + time * 14 + s * Math.PI;
          const r = (12 + f * 68) * (0.65 + prog * 0.55);
          k ? ctx.lineTo(cos(ang) * r, sin(ang) * r) : ctx.moveTo(cos(ang) * r, sin(ang) * r);
        }
        ctx.stroke();
      }
      ctx.restore();
    } else if (a.kind === 'shadow_impact') {
      // Violent obsidian void-flame burst + 8 lashing amethyst shadow tendrils!
      const prog = clamp(1 - p, 0, 1);
      const [sx, sy] = centerOf(a.u);
      light(sx, sy, 155 * p, '#c85cff99');
      // Dark obsidian void core imploding then shattering
      const coreR = Math.max(4, 38 * (1 - prog * 0.75));
      fxDot(sx, sy, coreR * 1.25, coreR * 1.25, `rgba(184, 72, 255, ${(0.75 * p).toFixed(2)})`);
      fxDot(sx, sy, coreR * 0.8, coreR * 0.8, `rgba(16, 6, 28, ${(0.95 * p).toFixed(2)})`);
      // 8 Jagged lashing shadow-flame tendrils whipping outward
      for (let k = 0; k < 8; k++) {
        const ang = (k / 8) * Math.PI * 2 + prog * 0.6;
        const len = (45 + (k % 2) * 32) + prog * 78;
        ctx.strokeStyle = k % 2 ? '#e59cff' : '#8e2de2';
        ctx.lineWidth = (5.5 - prog * 3.5); ctx.lineCap = 'round';
        
        ctx.beginPath();
        ctx.moveTo(sx + cos(ang) * 10, sy + sin(ang) * 10);
        const mx = sx + cos(ang + 0.25) * (len * 0.55), my = sy + sin(ang + 0.25) * (len * 0.55);
        ctx.quadraticCurveTo(mx, my, sx + cos(ang) * len, sy + sin(ang) * len);
        ctx.stroke();
      }
    } else if (a.kind === 'mend') {
      // Full-sky descending divine sunbeam shaft starting from top of the heavens!
      fxShaft(cx, -500, a.u.y, 96, '#fff0a0b8');
      light(cx, cy, 130, '#ffe87566');
      ctx.strokeStyle = '#a8ffd6'; ctx.lineWidth = 2.5;
      fxRing(cx, a.u.y - 12 - (1 - p) * 125, 62, 12, 0);
      for (let k = 0; k < 10; k++) {
        const prog = ((1 - p) * 1.4 + k * 0.11) % 1;
        const sx = cx + sin(k * 2.3 + time * 3) * 56;
        const sy = a.u.y - 14 - prog * 155;
        const sr = (6 + (k % 3) * 3) * Math.sin(prog * Math.PI);
        ctx.fillStyle = k % 2 ? '#fff6a8' : '#8effc8';
        ctx.beginPath();
        ctx.moveTo(sx, sy - sr); ctx.lineTo(sx + sr * 0.28, sy - sr * 0.28); ctx.lineTo(sx + sr, sy);
        ctx.lineTo(sx + sr * 0.28, sy + sr * 0.28); ctx.lineTo(sx, sy + sr);
        ctx.lineTo(sx - sr * 0.28, sy + sr * 0.28); ctx.lineTo(sx - sr, sy); ctx.lineTo(sx - sr * 0.28, sy - sr * 0.28);
        ctx.closePath(); ctx.fill();
      }
    } else if (a.kind === 'solar_burn') {
      // Searing molten-solar after-effect burning & smoking off an enemy struck by Piercing Laser or Orbital Beam
      light(cx, cy, 88 * p, '#ff982477');
      if (perTick(0.35)) spawnSmoke(cx + (rand() - 0.5) * 36, cy - 10, (rand() - 0.5) * 28, -50 - rand() * 45, 11 + rand() * 7, 'rgba(65, 45, 38, 0.58)', 0.72, 1.9);
      for (let k = 0; k < 6; k++) {
        const fx = cx + sin(time * 14 + k * 1.9) * 28;
        const fy = a.u.y - 16 - ((time * 85 + k * 19) % 72);
        fxDot(fx, fy, 7 * p + 2, 11 * p + 3, k % 2 ? '#ffae38' : '#fff099');
      }
    } else if (a.kind === 'worldtree') {
      // Full-sky cathedral god-rays + richly sculpted, multi-tiered ancient luminous Worldtree!
      const grow = Math.min(1, (1 - p) * 2.8);
      const bx = a.u.x, by = a.u.y;
      // Full sky-high radiant cathedral beam from top of screen
      fxShaft(bx, -520, by, 250, '#d8ffc09c');
      // Angled secondary sunbeam shafts piercing through the canopy
      ctx.fillStyle = 'rgba(255, 248, 195, 0.14)';
      for (let r = -2; r <= 2; r++) {
        ctx.beginPath();
        ctx.moveTo(bx + r * 58 - 22, -480); ctx.lineTo(bx + r * 58 + 22, -480);
        ctx.lineTo(bx + r * 95 + 42, by + 8); ctx.lineTo(bx + r * 95 - 42, by + 8);
        ctx.closePath(); ctx.fill();
      }
      // Concentric sacred runic root-seals on ground
      ctx.strokeStyle = '#ffe875'; ctx.lineWidth = 3.5;
      fxRing(bx, by - 4, 185 * grow, 28 * grow, 0);
      ctx.strokeStyle = '#7effb8'; ctx.lineWidth = 2.2; ctx.setLineDash([14, 9]);
      fxRing(bx, by - 4, 138 * grow, 20 * grow, 0, time * 1.2);
      ctx.setLineDash([]);
      // Animated blooming Worldtree sprite (plays 0->14 on summon, then gently shimmers on frames 12..14)
      const h = 285 * grow;
      const prog = clamp(1 - p, 0, 1);
      const wtFrame = prog < 0.48 ? Math.floor((prog / 0.48) * 14) : 12 + (Math.floor(time * 5) % 3);
      if (!drawAnimStrip('worldtree', bx, by + 42, 675, 496, wtFrame, 1, 0, 1, 15, 0.98)) {
        ctx.fillStyle = '#5c3b20';
        ctx.beginPath();
        ctx.moveTo(bx - 52 * grow, by);
        ctx.quadraticCurveTo(bx - 26 * grow, by - h * 0.24, bx - 22 * grow, by - h * 0.62);
        ctx.quadraticCurveTo(bx - 16 * grow, by - h * 0.85, bx - 6 * grow, by - h);
        ctx.lineTo(bx + 12 * grow, by - h);
        ctx.quadraticCurveTo(bx + 20 * grow, by - h * 0.82, bx + 24 * grow, by - h * 0.58);
        ctx.quadraticCurveTo(bx + 30 * grow, by - h * 0.24, bx + 56 * grow, by);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#e8bd66'; ctx.lineWidth = 5 * grow; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(bx - 36 * grow, by - 2); ctx.quadraticCurveTo(bx - 14 * grow, by - h * 0.45, bx - 4 * grow, by - h * 0.92); ctx.stroke();
        ctx.strokeStyle = '#7effb8'; ctx.lineWidth = 2.5 * grow;
        ctx.beginPath(); ctx.moveTo(bx + 4 * grow, by - 6); ctx.quadraticCurveTo(bx - 6 * grow, by - h * 0.48, bx + 6 * grow, by - h * 0.88); ctx.stroke();
        ctx.lineCap = 'round';
        for (const side of [-1, 1]) {
          ctx.strokeStyle = '#694426'; ctx.lineWidth = 14 * grow;
          ctx.beginPath(); ctx.moveTo(bx + side * 8 * grow, by - h * 0.58); ctx.quadraticCurveTo(bx + side * 78 * grow, by - h * 0.86, bx + side * 165 * grow, by - h * 0.72); ctx.stroke();
          ctx.lineWidth = 10 * grow;
          ctx.beginPath(); ctx.moveTo(bx + side * 4 * grow, by - h * 0.78); ctx.quadraticCurveTo(bx + side * 56 * grow, by - h * 1.10, bx + side * 124 * grow, by - h * 0.98); ctx.stroke();
          ctx.strokeStyle = '#e6be6a'; ctx.lineWidth = 3.5 * grow;
          ctx.beginPath(); ctx.moveTo(bx + side * 8 * grow, by - h * 0.58); ctx.quadraticCurveTo(bx + side * 78 * grow, by - h * 0.86, bx + side * 162 * grow, by - h * 0.73); ctx.stroke();
        }
        const clusters = [
          [0, -h * 1.12, 92, 52], [-96 * grow, -h * 0.98, 76, 44], [96 * grow, -h * 0.98, 76, 44],
          [-152 * grow, -h * 0.76, 62, 36], [152 * grow, -h * 0.76, 62, 36],
          [-48 * grow, -h * 1.06, 68, 40], [48 * grow, -h * 1.06, 68, 40]
        ];
        for (const [ox, oy, rx, ry] of clusters) {
          fxPuff(bx + ox, by + oy + 8, rx * grow, ry * grow, 'rgba(18, 92, 54, 0.55)');
          fxPuff(bx + ox, by + oy, rx * 0.86 * grow, ry * 0.82 * grow, 'rgba(56, 212, 128, 0.48)');
          fxPuff(bx + ox, by + oy - 10, rx * 0.56 * grow, ry * 0.52 * grow, 'rgba(255, 245, 178, 0.42)');
        }
        ctx.strokeStyle = 'rgba(175, 255, 215, 0.48)'; ctx.lineWidth = 2;
        for (let v = -5; v <= 5; v++) {
          const vx = bx + v * 28 * grow;
          const vy = by - h * (0.72 + (1 - Math.abs(v) / 6) * 0.22);
          const len = (45 + (v * v % 3) * 18) * grow;
          ctx.beginPath(); ctx.moveTo(vx, vy); ctx.quadraticCurveTo(vx + sin(time * 2.5 + v) * 8, vy + len * 0.5, vx + sin(time * 2.5 + v) * 12, vy + len); ctx.stroke();
        }
      }
      // 36 swirling golden blossom petals & emerald leaves
      for (let k = 0; k < 36; k++) {
        const f = ((1 - p) * 1.05 + k / 36) % 1;
        const ang = time * 3.2 + k * 0.95;
        const lx = bx + cos(ang) * (44 + f * 165);
        const ly = by - 14 - f * 320;
        ctx.save(); ctx.translate(lx, ly); ctx.rotate(ang);
        fxDot(0, 0, 7.5, 3.8, k % 2 ? '#ffe97d' : '#7effb8');
        ctx.restore();
      }
      light(bx, by - h * 0.72, 260 * grow, '#b8ffd677');
    } else if (a.kind === 'laser_charge') {
      const mx = a.x, my = a.y;
      const shrink = p;
      light(mx, my, 88 * (1.2 - shrink * 0.5), '#ffae3899');
      ctx.strokeStyle = '#ffdf78'; ctx.lineWidth = 3;
      fxArc(mx, my, 52 * shrink + 6, time * 10, time * 10 + Math.PI * 1.5);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
      fxArc(mx, my, 28 * shrink + 4, -time * 12, -time * 12 + Math.PI * 1.4);
      fxDot(mx, my, 12 * (1.4 - shrink * 0.5), 12 * (1.4 - shrink * 0.5), '#ffffff');
    } else if (a.kind === 'emp_charge') {
      const r = 135 * p;
      ctx.strokeStyle = '#6cf0ff'; ctx.lineWidth = 3;
      fxRing(a.u.x, a.u.y - 44, r);
      fxDot(a.u.x, a.u.y - 44, 18 * (1.2 - p * 0.5), 18 * (1.2 - p * 0.5), '#d6fcff');
    } else if (a.kind === 'death_dissolve') {
      const prog = 1 - p;
      const dx = a.u.x, dy = a.u.y - 44;
      // Soft expanding spectral halo & golden-violet dissolution wave
      const dg = ctx.createRadialGradient(dx, dy, 6, dx, dy, 125 * (0.4 + prog * 0.9));
      dg.addColorStop(0, `rgba(255, 244, 210, ${(0.58 * p).toFixed(2)})`);
      dg.addColorStop(0.45, `rgba(198, 132, 255, ${(0.34 * p).toFixed(2)})`);
      dg.addColorStop(1, 'rgba(92, 36, 148, 0)');
      ctx.fillStyle = dg;
      fxDisc(dx, dy, 125 * (0.4 + prog * 0.9));
      ctx.strokeStyle = `rgba(240, 214, 255, ${(0.72 * p).toFixed(2)})`;
      ctx.lineWidth = 3.2 * p;
      fxRing(dx, a.u.y - 6, 26 + prog * 105, 8 + prog * 24, 0);
      // Ascending glowing soul-ember motes drifting softly skyward
      for (let k = 0; k < 14; k++) {
        const ang = k * 2.18 + prog * 2.4;
        const spread = (18 + (k % 5) * 14) * (0.45 + prog * 0.85);
        const mx = dx + Math.cos(ang) * spread;
        const my = dy + 22 - prog * (95 + (k % 4) * 38) - Math.sin(k * 1.7) * 18;
        const mr = (3.5 + (k % 3) * 1.6) * p;
        const mg = ctx.createRadialGradient(mx, my, 0.5, mx, my, mr * 2.8);
        mg.addColorStop(0, k % 2 ? `rgba(255, 240, 182, ${(0.92 * p).toFixed(2)})` : `rgba(218, 162, 255, ${(0.88 * p).toFixed(2)})`);
        mg.addColorStop(1, 'rgba(160, 96, 255, 0)');
        ctx.fillStyle = mg;
        fxDisc(mx, my, mr * 2.8);
      }
    } else if (a.kind === 'emp_dome') {
      const prog = 1 - p;
      const ease = 1 - Math.pow(1 - Math.min(1, prog * 2.4), 3);
      const rad = (a.rad || 205) * ease;
      const ex = a.u.x, ey = a.u.y - 44;
      light(ex, ey, rad * 1.45, '#5ce8ff77');
      // Radial hollow plasma-shell gradient (bright electric rim, clean translucent center)
      const dg = ctx.createRadialGradient(ex, ey, rad * 0.18, ex, ey, Math.max(12, rad));
      dg.addColorStop(0, `rgba(168, 250, 255, ${(0.14 * p).toFixed(3)})`);
      dg.addColorStop(0.68, `rgba(42, 198, 255, ${(0.18 * p).toFixed(3)})`);
      dg.addColorStop(0.92, `rgba(118, 245, 255, ${(0.48 * p).toFixed(3)})`);
      dg.addColorStop(1, 'rgba(62, 224, 255, 0)');
      ctx.fillStyle = dg;
      fxDisc(ex, ey, rad);
      // Spherical rotating latitude & longitude electromagnetic energy lattice
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = `rgba(128, 244, 255, ${(0.72 * p).toFixed(2)})`;
      ctx.lineWidth = 2.2 * p + 0.8;
      fxRing(ex, ey, rad);
      for (let m = 0; m < 3; m++) {
        const rx = Math.max(6, Math.abs(Math.cos(time * 3.4 + m * 1.05)) * rad);
        ctx.strokeStyle = m === 1 ? `rgba(255, 214, 96, ${(0.52 * p).toFixed(2)})` : `rgba(148, 248, 255, ${(0.45 * p).toFixed(2)})`;
        ctx.lineWidth = 1.6;
        fxRing(ex, ey, rx, rad, 0);
      }
      for (let lat of [-0.45, 0, 0.45]) {
        const ry = Math.sqrt(Math.max(0.01, 1 - lat * lat)) * rad;
        ctx.strokeStyle = `rgba(160, 250, 255, ${(0.38 * p).toFixed(2)})`;
        fxRing(ex, ey + lat * rad, ry, ry * 0.22, 0);
      }
      // Jagged high-voltage gold-and-cyan perimeter corona
      ctx.strokeStyle = `rgba(255, 216, 102, ${(0.85 * p).toFixed(2)})`;
      ctx.lineWidth = 2.2 * p + 0.7;
      ctx.beginPath();
      for (let k = 0; k <= 28; k++) {
        const ang = (k / 28) * Math.PI * 2;
        const j = (k % 2 ? 1 : -1) * (10 * p) * sin(time * 48 + k * 2.7);
        const lx = ex + cos(ang) * (rad + j), ly = ey + sin(ang) * (rad + j);
        if (k === 0) ctx.moveTo(lx, ly); else ctx.lineTo(lx, ly);
      }
      ctx.closePath(); ctx.stroke();
      // Ground-level expanding electromagnetic ripple ellipses
      ctx.strokeStyle = `rgba(116, 244, 255, ${(0.78 * p).toFixed(2)})`;
      ctx.lineWidth = 3 * p + 0.8;
      fxRing(ex, a.u.y - 4, rad * 1.06, rad * 0.18, 0);
      // Flickering electromagnetic static interference bars
      for (let b = 0; b < 6; b++) {
        const by = ey + sin(time * 32 + b * 2.3) * (rad * 0.72);
        const bw = rad * (0.35 + (b % 3) * 0.28);
        ctx.fillStyle = b % 3 === 0 ? `rgba(255, 224, 128, ${(0.55 * p).toFixed(2)})` : `rgba(175, 252, 255, ${(0.55 * p).toFixed(2)})`;
        ctx.fillRect(ex - bw * 0.5 + sin(time * 60 + b) * 18, by, bw, 2.2);
      }
      ctx.restore();
    } else if (a.kind === 'orbital_lock') {
      const ox = a.u.x, oy = a.u.y - 8;
      const prog = 1 - p;
      light(ox, oy - 35, 165, '#ffe87577');
      ctx.strokeStyle = '#ffe875'; ctx.lineWidth = 3.5;
      fxRing(ox, oy, 135 * (1.2 - prog * 0.35), 22 * (1.2 - prog * 0.35), 0);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.setLineDash([14, 10]);
      fxRing(ox, oy, 88, 14, 0, time * 5);
      ctx.setLineDash([]);
      for (let k = 0; k < 8; k++) {
        const ang = time * 6 + k * 0.785;
        const dist = (1 - prog) * 140 + 18;
        fxDot(ox + cos(ang) * dist, oy - 40 - k * 24, 5, 5, '#fff099');
      }
    }
    ctx.restore();
  }

  // 4f-c. Volumetric Billowing Smoke & Dust Clouds
  for (const sm of (B.smokes || [])) {
    const p = clamp(sm.life / sm.max, 0, 1);
    const rad = sm.r * (1 + (1 - p) * (sm.grow || 1.8));
    ctx.save();
    const k = Math.floor(Math.abs(sm.r * 13.7 + sm.max * 31)), turn = k * 1.3 + (1 - p) * (k % 2 ? 0.9 : -0.9), wide = sm.soft ? 1.32 : 1, tall = sm.soft ? 0.78 : 0.88;
    ctx.globalAlpha = sm.soft ? clamp((1 - p) / 0.14, 0, 1) * Math.pow(p, 1.35) : Math.min(1, p * 1.35);
    fxPuff(sm.x, sm.y, rad * wide, rad * tall, sm.col, sm.soft ? Math.sin(turn) * 0.3 : turn, k);
    ctx.restore();
  }

  // 4f-d. Kinetic Traveling Whiplash Vine (Briar Lash — snaps forward, cracks, & recoils!)
  for (const l of (B.lashes || [])) {
    const prog = 1 - clamp(l.life / l.max, 0, 1);
    const ext = prog < 0.28 ? (prog / 0.28) : prog < 0.62 ? 1.0 : clamp((1 - prog) / 0.38, 0, 1);
    const wavePos = prog * 2.2;
    ctx.save();
    const segs = 24;
    const pts = [];
    for (let k = 0; k <= segs; k++) {
      const f = (k / segs) * ext;
      // Traveling whip-crest wave moving rapidly from hand to tip!
      const env = Math.exp(-Math.pow((f - Math.min(1, wavePos * 0.72)) * 4.2, 2));
      const amp = (82 * env + 26 * Math.sin(prog * Math.PI)) * Math.sin(f * Math.PI);
      const yOff = Math.sin(f * Math.PI * 3.4 - prog * 22) * amp - 28 * Math.sin(f * Math.PI) * (1 - prog);
      const x = l.x1 + (l.x2 - l.x1) * f;
      const y = l.y1 + (l.y2 - l.y1) * f + yOff;
      pts.push([x, y]);
    }
    // Radiant emerald-mint outer glow aura -> dark bark vine -> lush emerald body -> blazing luminous sap core!
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(72, 255, 138, 0.34)'; ctx.lineWidth = 30;
    
    ctx.beginPath(); pts.forEach(([px, py], i) => i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)); ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#0e2918'; ctx.lineWidth = 20;
    ctx.beginPath(); pts.forEach(([px, py], i) => i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)); ctx.stroke();
    ctx.strokeStyle = '#248244'; ctx.lineWidth = 13;
    ctx.beginPath(); pts.forEach(([px, py], i) => i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)); ctx.stroke();
    ctx.strokeStyle = '#8cffad'; ctx.lineWidth = 6.5;
    
    ctx.beginPath(); pts.forEach(([px, py], i) => i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)); ctx.stroke();
    ctx.strokeStyle = '#e8fff0'; ctx.lineWidth = 2.4;
    ctx.beginPath(); pts.forEach(([px, py], i) => i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)); ctx.stroke();
    // Second intertwined thorny vine twisting tightly around the main lash
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#144722'; ctx.lineWidth = 6;
    ctx.beginPath();
    pts.forEach(([px, py], i) => {
      const off = sin(i * 1.15 - prog * 18) * 11;
      if (i === 0) ctx.moveTo(px, py + off); else ctx.lineTo(px, py + off);
    });
    ctx.stroke();
    // Supersonic whip-crack crescent flash at the tip when snapping!
    if (prog > 0.22 && prog < 0.44 && pts.length) {
      const [tx, ty] = pts[pts.length - 1];
      const ca = 1 - Math.abs(prog - 0.32) / 0.12;
      ctx.strokeStyle = `rgba(230, 255, 240, ${clamp(ca, 0, 1).toFixed(2)})`; ctx.lineWidth = 5;
      fxArc(tx, ty, 44 * (1 - ca * 0.4), -1.1, 1.1);
    }
    // Dense razor-sharp crimson-tipped thorns bristling on BOTH sides along the entire lash!
    for (let k = 1; k < pts.length - 1; k++) {
      const [px, py] = pts[k];
      const [nx, ny] = pts[k + 1];
      const baseA = Math.atan2(ny - py, nx - px);
      for (const side of [-1, 1]) {
        if ((k + (side > 0 ? 1 : 0)) % 2 !== 0 && k % 3 !== 0) continue;
        const a = baseA + side * 1.12;
        const tLen = 19 + (k % 3) * 4;
        ctx.fillStyle = (k + side) % 2 === 0 ? '#e62e53' : '#ff6b8b';
        ctx.strokeStyle = '#1b0b12'; ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(px + cos(baseA + side * 1.57) * 6, py + sin(baseA + side * 1.57) * 6);
        ctx.lineTo(px + cos(a) * tLen, py + sin(a) * tLen);
        ctx.lineTo(px + cos(baseA) * 9, py + sin(baseA) * 9);
        ctx.closePath(); ctx.fill(); ctx.stroke();
      }
    }
    ctx.restore();
  }

  // 4f-e. Menacing Tangled Dark-Fantasy Briar Cataclysm (Plague of Thorns Ultimate!)
  for (const br of (B.briars || [])) {
    const prog = 1 - clamp(br.life / br.max, 0, 1);
    const rise = Math.min(1, prog * 2.6);
    const fade = prog > 0.76 ? clamp((1 - prog) / 0.24, 0, 1) : 1;
    ctx.save();
    ctx.globalAlpha = fade;
    // Soft organic dark-violet & venom-emerald root mist blending cleanly into terrain (no hard black ring!)
    const gMist = ctx.createRadialGradient(br.x, br.y - 6, 8, br.x, br.y - 6, 138 * rise);
    gMist.addColorStop(0, 'rgba(128, 42, 210, 0.44)');
    gMist.addColorStop(0.5, 'rgba(42, 168, 88, 0.24)');
    gMist.addColorStop(1, 'rgba(20, 8, 36, 0)');
    ctx.fillStyle = gMist;
    ctx.beginPath(); ctx.ellipse(br.x, br.y - 6, 138 * rise, 26 * rise, 0, 0, Math.PI * 2); ctx.fill();
    // Animated dark-emerald & dripping-purple venomous bramble thicket with matching violet-emerald glow
    const brFrame = prog < 0.52 ? Math.floor((prog / 0.52) * 14) : 10 + (Math.floor(time * 7 + br.seed) % 5);
    light(br.x, br.y - 96, 175 * rise, '#a84dff66');
    light(br.x, br.y - 68, 125 * rise, '#3ee87838');
    if (!drawAnimStrip('plague_thorns', br.x, br.y + 16, 445, 250, brFrame, 1, 0, 1, 15, 0.94)) {
    for (let v = -5; v <= 5; v++) {
      const h = (160 + (5 - Math.abs(v)) * 22) * rise;
      const baseX = br.x + v * 20;
      const pts = [];
      for (let s = 0; s <= 8; s++) {
        const f = s / 8;
        const twist = sin(f * Math.PI * 2.8 + v * 1.1 + time * 4.5 + br.seed) * (18 + f * 22);
        const inward = -v * 14 * Math.pow(f, 1.4);
        pts.push([baseX + inward + twist, br.y - f * h]);
      }
      // Thick obsidian-bark outer bramble
      ctx.strokeStyle = '#18101c'; ctx.lineWidth = 11 - Math.abs(v) * 0.7; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); pts.forEach(([px, py], i) => i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)); ctx.stroke();
      // Dark forest-green mid-stem
      ctx.strokeStyle = v % 2 ? '#1e5c30' : '#3a1f4a'; ctx.lineWidth = 6 - Math.abs(v) * 0.3;
      ctx.beginPath(); pts.forEach(([px, py], i) => i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)); ctx.stroke();
      // Pulsing venomous neon-green sap vein
      ctx.strokeStyle = v % 3 === 0 ? '#a855ff' : '#5eff8a'; ctx.lineWidth = 2;
      ctx.beginPath(); pts.forEach(([px, py], i) => i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)); ctx.stroke();
      // Wicked jagged crimson-black thorns along every segment
      for (let s = 2; s <= 7; s += 2) {
        const [tx, ty] = pts[s];
        const side = (v + s) % 2 ? 1 : -1;
        ctx.fillStyle = '#1a0a14';
        ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(tx + side * 16, ty - 8); ctx.lineTo(tx + side * 4, ty + 5); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#ff3864';
        ctx.beginPath(); ctx.moveTo(tx + side * 6, ty - 3); ctx.lineTo(tx + side * 16, ty - 8); ctx.lineTo(tx + side * 9, ty + 1); ctx.closePath(); ctx.fill();
      }
    }
    // 4 horizontal tangled coiling thorn-chains constricting around the enemy!
    for (let c = 0; c < 4; c++) {
      const cy = br.y - 26 - c * 32 * rise;
      const rx = (88 - c * 10) * rise;
      ctx.strokeStyle = '#140c18'; ctx.lineWidth = 7;
      fxRing(br.x, cy, rx, 14, sin(time * 3 + c) * 0.14);
      ctx.strokeStyle = c % 2 ? '#52eb7c' : '#b866ff'; ctx.lineWidth = 2.4;
      fxRing(br.x, cy, rx, 14, sin(time * 3 + c) * 0.14);
    }
    }
    ctx.restore();
  }

  // 4f-e2. Divine Battlefield Soul-Sprites Gathering to a Point (Revive Ritual!)
  for (const g of (B.gather || [])) {
    if (g.t < g.delay) continue;
    const p = clamp((g.t - g.delay) / g.dur, 0, 1);
    const e = p * p * (3 - 2 * p); // smoothstep ease-in-out
    const mx = (g.x0 + g.tx) * 0.5 + g.swirl * (1 - e);
    const my = (g.y0 + g.ty) * 0.5 - Math.abs(g.swirl) * 0.6 * (1 - e);
    const x = (1 - e) * (1 - e) * g.x0 + 2 * (1 - e) * e * mx + e * e * g.tx;
    const y = (1 - e) * (1 - e) * g.y0 + 2 * (1 - e) * e * my + e * e * g.ty;
    ctx.save();
    ctx.globalAlpha = Math.sin(p * Math.PI) * 0.95 + 0.15;
    light(x, y, g.size * 4.2, g.col + '88');
    if (g.shape === 'snowflake') {
      const r = g.size * (1.05 - p * 0.25);
      ctx.translate(x, y);
      ctx.rotate((g.rot || 0) + time * 3.8);
      ctx.strokeStyle = g.col;
      ctx.lineWidth = Math.max(1.4, r * 0.19);
      ctx.lineCap = 'round';
      for (let k = 0; k < 3; k++) {
        const a = (k * Math.PI) / 3;
        const dx = Math.cos(a) * r, dy = Math.sin(a) * r;
        ctx.beginPath(); ctx.moveTo(-dx, -dy); ctx.lineTo(dx, dy); ctx.stroke();
        // Tiny crystalline chevron branches on both ends
        for (const sgn of [-1, 1]) {
          const bx = dx * 0.58 * sgn, by = dy * 0.58 * sgn;
          const bl = r * 0.34;
          for (const ba of [a + 0.72, a - 0.72]) {
            ctx.beginPath();
            ctx.moveTo(bx, by);
            ctx.lineTo(bx + Math.cos(ba) * bl * sgn, by + Math.sin(ba) * bl * sgn);
            ctx.stroke();
          }
        }
      }
      fxDot(0, 0, r * 0.28, r * 0.28, '#ffffff');
    } else {
      fxDot(x, y, g.size * (1 - p * 0.35), g.size * (1 - p * 0.35), g.col);
      fxDot(x, y, g.size * 0.45, g.size * 0.45, '#ffffff');
    }
    ctx.restore();
  }

  // 4f-f. Autocannon Muzzle Flame Cones (Auto-Turret)
  for (const mz of (B.muzzles || [])) {
    const p = clamp(mz.life / mz.max, 0, 1);
    ctx.save();
    ctx.translate(mz.x, mz.y);
    ctx.rotate(mz.ang);
    ctx.globalAlpha = p;
    light(16, 0, 68 * p, '#ff9824aa');
    ctx.fillStyle = '#ff6a14';
    ctx.beginPath(); ctx.moveTo(0, -10 * p); ctx.lineTo(44 * p + 12, 0); ctx.lineTo(0, 10 * p); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff5b8';
    ctx.beginPath(); ctx.moveTo(0, -5 * p); ctx.lineTo(26 * p + 6, 0); ctx.lineTo(0, 5 * p); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  // 4g-pre. High-Velocity Glowing Electric & Ember Spark Streaks (Fast zero-shadowBlur additive 2-pass glow)
  if (B.sparks && B.sparks.length) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    for (const sp of B.sparks) {
      const p = clamp(sp.life / sp.max, 0, 1);
      const tx = sp.x - sp.vx * 0.045, ty = sp.y - sp.vy * 0.045;
      ctx.globalAlpha = p * 0.42;
      ctx.strokeStyle = sp.col; ctx.lineWidth = 7 * p + 2;
      ctx.beginPath(); ctx.moveTo(sp.x, sp.y); ctx.lineTo(tx, ty); ctx.stroke();
      ctx.globalAlpha = p;
      ctx.strokeStyle = sp.col; ctx.lineWidth = 2.6 * p + 0.8;
      ctx.beginPath(); ctx.moveTo(sp.x, sp.y); ctx.lineTo(tx, ty); ctx.stroke();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(sp.x, sp.y); ctx.lineTo(sp.x - sp.vx * 0.022, sp.y - sp.vy * 0.022); ctx.stroke();
    }
    ctx.restore();
  }

  // 4g. Crackling Jagged Lightning Bolts (Fast zero-shadowBlur 3-layer additive glow)
  if (B.bolts && B.bolts.length) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const b of B.bolts) {
      const p = clamp(b.life / b.max, 0, 1);
      const al = Math.min(1, p * 1.5);
      const segs = 6;
      const pts = [];
      for (let k = 0; k <= segs; k++) {
        const f = k / segs;
        const j = (k === 0 || k === segs) ? 0 : (sin(time * 54 + k * 7.1 + b.x1) * 16);
        pts.push([b.x1 + (b.x2 - b.x1) * f + j * 0.35, b.y1 + (b.y2 - b.y1) * f + j]);
      }
      ctx.beginPath();
      pts.forEach(([px, py], idx) => idx ? ctx.lineTo(px, py) : ctx.moveTo(px, py));
      ctx.globalAlpha = al * 0.28;
      ctx.strokeStyle = b.col; ctx.lineWidth = 15 * p + 2; ctx.stroke();
      ctx.globalAlpha = al * 0.85;
      ctx.strokeStyle = b.col; ctx.lineWidth = 5.5 * p + 1; ctx.stroke();
      ctx.globalAlpha = al;
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(1.4, 2.2 * p); ctx.stroke();
    }
    ctx.restore();
  }

  // 5. Targeted Skill Ground/Foe/Line/Direction Reticle (with subtle rank-scaled range ring!)
  if (B.state === 'ready' && human(u) && isTargetedSkill(B.chosen)) {
    const sk = skillById(B.chosen);
    const rk = (typeof DBG !== 'undefined' && DBG.rankMode && (B.isDebugDummy || B._dbgPickedSkill === B.chosen)) ? (DBG.rankMode === 'max' ? 5 : Number(DBG.rankMode) || 1) : (S.skills[B.chosen] || 1);
    const rng = skillRange(B.chosen, rk);
    const hoverOrMark = clamp(B.hoverX ?? B.mark ?? (closest(u)?.x ?? u.x + u.dir * 260), 18, worldW() - 18);
    const foeLocked = sk.target === 'foe' ? enemies(u).slice().sort((a, b) => Math.abs(a.x - hoverOrMark) - Math.abs(b.x - hoverOrMark))[0] : null;
    const rawPos = foeLocked ? foeLocked.x : hoverOrMark;
    const pos = (rng > 0 && sk.target === 'ground' && Math.abs(rawPos - u.x) > rng)
      ? clamp(u.x + Math.sign(rawPos - u.x || u.dir || 1) * rng, 40, worldW() - 40)
      : rawPos;
    const py = floorAt(pos);
    const col = CLASSES[sk.job]?.accent || '#ffd653';
    const outOfRng = rng > 0 && sk.target === 'foe' && Math.abs(rawPos - u.x) > rng;
    ctx.save();
    // Subtle dashed range arc centered on caster whenever skill has finite rank-scaled range
    if (rng > 0 && sk.target !== 'line') {
      ctx.save();
      ctx.strokeStyle = outOfRng ? 'rgba(255, 118, 92, 0.34)' : 'rgba(186, 232, 255, 0.24)';
      ctx.lineWidth = 1.7;
      ctx.setLineDash([10, 9]);
      ctx.beginPath();
      ctx.arc(u.x, u.y - 42, rng, Math.PI, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      for (const side of [-1, 1]) {
        const rx = u.x + side * rng;
        if (rx >= 8 && rx <= worldW() - 8) {
          const ry = floorAt(rx);
          ctx.strokeStyle = outOfRng ? 'rgba(255, 134, 102, 0.52)' : 'rgba(198, 240, 255, 0.44)';
          ctx.lineWidth = 2.2;
          ctx.beginPath(); ctx.moveTo(rx, ry - 20); ctx.lineTo(rx, ry + 5); ctx.stroke();
        }
      }
      ctx.restore();
    }
    if (sk.target === 'dir') {
      const dir = u.dir || 1;
      for (let k = 0; k < 3; k++) {
        const cx = u.x + dir * (78 + k * 42 + ((time * 90) % 28));
        ctx.globalAlpha = 0.9 - k * 0.22;
        textAt(dir > 0 ? '➤' : '◄', cx, u.y - 48, 28, col);
      }
      ctx.globalAlpha = 1;
      textAt('Click direction or Cast · ' + sk.name, u.x + dir * 125, u.y - 88, 16, col);
    } else if (sk.target === 'line') {
      const geom = getLaserAimGeom(u, rk, true);
      const { mx, y0, endX, endY, rng: lRng } = geom;
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 190, 82, 0.18)'; ctx.lineWidth = 1.5; ctx.setLineDash([8, 9]);
      fxArc(u.x, y0, lRng, Math.PI * 0.72, Math.PI * 2.28);
      ctx.setLineDash([]);
      ctx.strokeStyle = 'rgba(255, 168, 52, 0.28)'; ctx.lineWidth = 10; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(mx, y0); ctx.lineTo(endX, endY); ctx.stroke();
      ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.setLineDash([14, 8]);
      ctx.beginPath(); ctx.moveTo(mx, y0); ctx.lineTo(endX, endY); ctx.stroke();
      ctx.setLineDash([]);
      fxDot(endX, endY, 7, 7, '#fff2b8');
      const bdx = endX - mx, bdy = endY - y0, blen2 = bdx * bdx + bdy * bdy || 1;
      for (const f of enemies(u)) {
        const [fcx, fcy] = centerOf(f);
        const proj = clamp(((fcx - mx) * bdx + (fcy - y0) * bdy) / blen2, 0, 1);
        const cx = mx + bdx * proj, cy = y0 + bdy * proj;
        const hitRad = (f.size || 0.4) * 142 + 24;
        if (Math.hypot(fcx - cx, fcy - cy) <= hitRad && proj > 0.01) {
          const pulse = 1 + 0.12 * sin(time * 12);
          ctx.strokeStyle = '#ffdf72'; ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.moveTo(fcx, fcy - 28 * pulse); ctx.lineTo(fcx + 28 * pulse, fcy);
          ctx.lineTo(fcx, fcy + 28 * pulse); ctx.lineTo(fcx - 28 * pulse, fcy);
          ctx.closePath(); ctx.stroke();
          textAt('LOCK', fcx, fcy - 40, 13, '#ffe484');
        }
      }
      ctx.restore();
    } else if (sk.target === 'all') {
      for (const f of enemies(u)) {
        const inR = !rng || Math.abs(f.x - u.x) <= rng;
        const fc = inR ? col : '#ff7b6b';
        const fy = floorAt(f.x);
        fxDot(f.x, fy - 6, 78, 12, fc + '33');
        ctx.strokeStyle = fc; ctx.lineWidth = 2.5;
        fxRing(f.x, fy - 6, 78, 12, 0);
        textAt(inR ? '▼ ' + sk.name : '✕ Out of Range', f.x, fy - 102 + 6 * sin(time * 7), 18, fc);
      }
    } else {
      const rad = sk.kind === 'ultimate' ? 140 : 110;
      const rc = outOfRng ? '#ff7b6b' : col;
      fxDot(pos, py - 6, rad, 14, rc + '33');
      ctx.strokeStyle = rc; ctx.lineWidth = 3;
      fxRing(pos, py - 6, rad, 14, 0);
      textAt(outOfRng ? '✕ Out of Range' : '▼ ' + sk.name, pos, py - 102 + 6 * sin(time * 7), 20, rc);
    }
    ctx.restore();
  }

  // 5b. High-Speed Precision Dash-Lines Overlay (Piercing Arrow, Burst Rifle, Homing Rocket, Napalm Shell, Guardian Dash!)
  const isDashRush = B.state === 'magic' && B.magic && B.magic.j === 4 && !B.magic.stop && B.elapsed > 0.14;
  const fastShot = (B.state === 'flight' && B.shots && B.shots.length)
    ? B.shots.find(ps => ps.age >= 0 && [3, 49, 52, 54].includes(ps.rawId))
    : null;
  if (fastShot || isDashRush) {
    {
      const hueMap = { 3: '#5ce4ff', 54: '#ffd24d', 49: '#ff6e24', 52: '#ff4218' };
      const col = isDashRush ? '#ffd85e' : (hueMap[fastShot.rawId] || '#5ce4ff');
      const dir = isDashRush ? ((u && u.dir) || 1) : ((fastShot.vx || 1) >= 0 ? 1 : -1);
      const spdMag = isDashRush ? 860 : Math.hypot(fastShot.vx || 0, fastShot.vy || 0);
      const inten = clamp(spdMag / 680, 0.45, 1.0);
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      for (let s = 0; s < 26; s++) {
        // Concentrate speed dashes along top, bottom, and outer frame so center stays crisp
        const lane = s % 2 === 0 ? (18 + (s * 29) % 190) : (510 + (s * 31) % 192);
        const len = 75 + (s % 5) * 44;
        const speed = 1550 + (s % 4) * 420;
        const rawX = ((s * 211 - dir * time * speed) % 1560 + 1560) % 1560 - 140;
        const alpha = (0.18 + (s % 4) * 0.11) * inten;
        const g = ctx.createLinearGradient(rawX, lane, rawX + dir * len, lane);
        g.addColorStop(0, col + '00');
        g.addColorStop(0.55, col + Math.round(alpha * 255).toString(16).padStart(2, '0'));
        g.addColorStop(1, '#ffffff' + Math.round(alpha * 185).toString(16).padStart(2, '0'));
        ctx.strokeStyle = g;
        ctx.lineWidth = s % 3 === 0 ? 3.2 : 1.8;
        ctx.beginPath();
        ctx.moveTo(rawX, lane);
        ctx.lineTo(rawX + dir * len, lane);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  // 6. Screen-space Cinematic Ultimate Letterbox (72px Movie Bars during skill execution)
  if (B.ultShow) {
    const us = B.ultShow;
    const p = 1 - us.life / us.max;
    const alpha = p < 0.08 ? p / 0.08 : p > 0.84 ? clamp((1 - p) / 0.16, 0, 1) : 1;
    const barH = 72 * alpha;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#040208';
    ctx.fillRect(0, 0, 1280, barH);
    ctx.fillRect(0, 720 - barH, 1280, barH);
    ctx.fillStyle = us.col + '88';
    ctx.fillRect(0, barH - 2, 1280, 2);
    ctx.fillRect(0, 720 - barH, 1280, 2);
    ctx.restore();
  }

  // 7. Full-Screen Black Gothic Ultimate Title Card (Wyndham Gothic font + animated reveal -> battle)
  if (B.ultIntro) {
    const ui = B.ultIntro;
    const t = ui.t, dur = ui.dur;
    const easeOut = x => 1 - Math.pow(1 - clamp(x, 0, 1), 3);
    const bgAlpha = t < 0.22 ? easeOut(t / 0.22) : t > 1.54 ? clamp(1 - (t - 1.54) / (dur - 1.54), 0, 1) : 1;
    const titleIn = easeOut((t - 0.18) / 0.46);
    const titleOut = t > 1.32 ? clamp(1 - (t - 1.32) / 0.38, 0, 1) : 1;
    const titleAlpha = titleIn * titleOut;
    const lineProg = easeOut((t - 0.14) / 0.44) * titleOut;
    const scale = (1.16 - 0.16 * titleIn) + (1 - titleOut) * 0.06;
    const yDrift = (1 - titleIn) * 18;

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);

    // Pitch-black velvet backdrop
    ctx.globalAlpha = bgAlpha;
    ctx.fillStyle = '#030208';
    ctx.fillRect(0, 0, 1280, 720);

    // Subtle breathing radial aura behind title in the class accent hue
    const breath = 0.88 + 0.12 * Math.sin(t * 4.2);
    const aura = ctx.createRadialGradient(640, 360, 18, 640, 360, 440 * breath);
    aura.addColorStop(0, ui.col + '33');
    aura.addColorStop(0.48, ui.col + '12');
    aura.addColorStop(1, 'rgba(3, 2, 8, 0)');
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, 1280, 720);

    // Rising ambient ember/star motes in class accent hue
    if (titleAlpha > 0.01) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const m of ui.motes) {
        const mx = m.x + m.vx * t;
        const my = m.y + m.vy * t;
        const tw = 0.45 + 0.55 * Math.sin(t * 5 + m.ph);
        ctx.globalAlpha = titleAlpha * tw * 0.72;
        const mg = ctx.createRadialGradient(mx, my, 0.4, mx, my, m.r * 3.2);
        mg.addColorStop(0, '#ffffff');
        mg.addColorStop(0.45, ui.col);
        mg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = mg;
        ctx.beginPath();
        ctx.arc(mx, my, m.r * 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Ornamental sweeping filigree divider lines & diamond finials
    if (lineProg > 0.01) {
      const halfW = 390 * lineProg;
      ctx.save();
      ctx.globalAlpha = titleAlpha * 0.92;
      for (const dy of [-84, 72]) {
        const lg = ctx.createLinearGradient(640 - halfW, 360 + dy, 640 + halfW, 360 + dy);
        lg.addColorStop(0, ui.col + '00');
        lg.addColorStop(0.22, ui.col + 'aa');
        lg.addColorStop(0.5, '#ffffffdd');
        lg.addColorStop(0.78, ui.col + 'aa');
        lg.addColorStop(1, ui.col + '00');
        ctx.strokeStyle = lg;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(640 - halfW, 360 + dy);
        ctx.lineTo(640 + halfW, 360 + dy);
        ctx.stroke();
        ctx.fillStyle = ui.col;
        ctx.beginPath();
        ctx.moveTo(640, 360 + dy - 5);
        ctx.lineTo(646, 360 + dy);
        ctx.lineTo(640, 360 + dy + 5);
        ctx.lineTo(634, 360 + dy);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    // Small tracked class subtitle above top divider
    if (titleAlpha > 0.01) {
      ctx.save();
      ctx.globalAlpha = titleAlpha * 0.85;
      ctx.font = '700 15px round, Tahoma, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = ui.col;
      
      ctx.fillText(ui.sub, 640, 252 + yDrift * 0.4);
      ctx.restore();

      // Main Ultimate Skill Name in Wyndham Gothic with luminous glow & golden-accent gradient
      ctx.save();
      ctx.translate(640, 358 + yDrift);
      ctx.scale(scale, scale);
      ctx.globalAlpha = titleAlpha;
      let fontSize = 90;
      ctx.font = `400 ${fontSize}px "Wyndham Gothic", Georgia, serif`;
      const measured = ctx.measureText(ui.name).width;
      if (measured > 1060) {
        fontSize = Math.max(58, Math.floor(fontSize * (1060 / measured)));
        ctx.font = `400 ${fontSize}px "Wyndham Gothic", Georgia, serif`;
      }
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      
      ctx.fillStyle = ui.col;
      ctx.fillText(ui.name, 0, 0);

      const tg = ctx.createLinearGradient(0, -fontSize * 0.52, 0, fontSize * 0.52);
      tg.addColorStop(0, '#ffffff');
      tg.addColorStop(0.45, '#fff6df');
      tg.addColorStop(1, ui.col);
      
      ctx.fillStyle = tg;
      ctx.fillText(ui.name, 0, 0);

      if (t > 0.56 && t < 1.26) {
        const sw = (t - 0.56) / 0.70;
        const sx = -560 + sw * 1120;
        const sg = ctx.createLinearGradient(sx - 95, -40, sx + 95, 40);
        sg.addColorStop(0, 'rgba(255,255,255,0)');
        sg.addColorStop(0.5, 'rgba(255,255,255,0.68)');
        sg.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.shadowBlur = 0;
        ctx.fillStyle = sg;
        ctx.fillText(ui.name, 0, 0);
      }
      ctx.restore();
    }

    ctx.restore();
  }
}

// World-space Atmospheric Dimming & Dynamic Spotlight (drawn behind actors & VFX so spells POP!)
function drawAtmosphereDrop2() {
  if (!B || (B.dim || 0) <= 0.01) return;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = clamp(B.dim, 0, 0.78);
  ctx.fillStyle = B.cam?.dimCol || '#090616';
  ctx.fillRect(-32, -32, 1344, 784);
  ctx.restore();
  const lx = B.lightX != null ? B.lightX : (B.cam ? B.cam.lightX : null);
  if (lx != null) {
    const ly = B.lightY != null ? B.lightY : (B.cam?.lightY ?? 460);
    const lr = B.lightR != null ? B.lightR : (B.cam?.lightR ?? 300);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    light(lx, ly, lr, B.cam?.lightCol || '#ffe49966');
    ctx.restore();
  }
}


// Variable, full-character persistent shield renderer (replaces dull uniform cyan circle!)
function drawUnitShieldDrop2(a, time) {
  if (!a || !(a.shield || a.mirror || a.stoneDR > 0 || a.boneWard > 0)) return;
  const cx = a.x;
  const cy = heroGrow(a) > 1 ? a.y - heroTop(a) * 0.5 : a.y - a.size * 155 - 12;
  const R = heroGrow(a) > 1 ? heroTop(a) * 0.64 : Math.max(88, a.size * 228);
  const style = a.shieldStyle || (a.boneWard > 0 ? 'bone' : a.stoneDR > 0 ? 'stone' : a.mirror ? 'mirror' : 'default');
  ctx.save();

  if (style === 'mirror' || (a.mirror && style === 'default')) {
    // Mirror Carapace: reflective silver-chrome beveled glass dome + sweeping diagonal mirror sheen!
    const mg = ctx.createRadialGradient(cx - R * 0.25, cy - R * 0.25, R * 0.12, cx, cy, R);
    mg.addColorStop(0, 'rgba(245, 252, 255, 0.16)');
    mg.addColorStop(0.75, 'rgba(176, 226, 248, 0.12)');
    mg.addColorStop(1, 'rgba(235, 248, 255, 0.42)');
    ctx.fillStyle = mg;
    fxDisc(cx, cy, R);
    // Sweeping mirror glint band clipped inside the dome
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.clip();
    const sweep = -R * 1.6 + ((time * 0.55) % 1) * (R * 3.2);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.32)'; ctx.lineWidth = 26;
    ctx.beginPath(); ctx.moveTo(cx + sweep - 55, cy - R); ctx.lineTo(cx + sweep + 55, cy + R); ctx.stroke();
    ctx.restore();
    // Crisp beveled chrome-silver & prismatic outer hexagon + inner mirror rim
    ctx.strokeStyle = '#eaf8ff'; ctx.lineWidth = 3.2; 
    fxRing(cx, cy, R);
    ctx.strokeStyle = 'rgba(255, 236, 168, 0.75)'; ctx.lineWidth = 2;
    ctx.beginPath();
    for (let k = 0; k < 6; k++) {
      const ang = (k * Math.PI) / 3 + time * 0.45;
      const hx = cx + cos(ang) * (R + 4), hy = cy + sin(ang) * (R + 4);
      if (k === 0) ctx.moveTo(hx, hy); else ctx.lineTo(hx, hy);
    }
    ctx.closePath(); ctx.stroke();
  } else if (style === 'aegis' || style === 'bastion') {
    const isBastion = style === 'bastion';
    const g = ctx.createRadialGradient(cx, cy, R * 0.2, cx, cy, R);
    g.addColorStop(0, isBastion ? 'rgba(255, 92, 92, 0.08)' : 'rgba(255, 212, 92, 0.06)');
    g.addColorStop(0.8, isBastion ? 'rgba(255, 184, 62, 0.18)' : 'rgba(255, 198, 72, 0.14)');
    g.addColorStop(1, isBastion ? 'rgba(255, 96, 96, 0.42)' : 'rgba(255, 224, 112, 0.36)');
    ctx.fillStyle = g;
    fxDisc(cx, cy, R);
    ctx.strokeStyle = isBastion ? '#ffe470' : '#f5c252'; ctx.lineWidth = isBastion ? 4 : 3.2;
    
    fxRing(cx, cy, R);
    // Rotating bronze-gold shield crest arcs
    ctx.strokeStyle = isBastion ? '#ff5266' : '#fff0a8'; ctx.lineWidth = 3;
    for (let k = 0; k < 3; k++) {
      const sa = time * 1.1 + k * ((Math.PI * 2) / 3);
      fxArc(cx, cy, R + 5, sa, sa + 0.9);
    }
  } else if (style === 'stone') {
    // Veil of Stone: warm earthen-amber protective rim + 4 hovering carved rune-stone plates!
    ctx.strokeStyle = 'rgba(218, 178, 126, 0.72)'; ctx.lineWidth = 3;
    fxRing(cx, cy, R * 0.96);
    for (let k = 0; k < 4; k++) {
      const ang = time * 1.45 + (k * Math.PI * 2) / 4;
      const sx = cx + cos(ang) * (R * 0.96), sy = cy + sin(ang) * (R * 0.36) + 12;
      ctx.save(); ctx.translate(sx, sy);
      ctx.fillStyle = '#423a35'; ctx.strokeStyle = '#ffbe55'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(12, -8); ctx.lineTo(10, 14); ctx.lineTo(0, 19); ctx.lineTo(-10, 14); ctx.lineTo(-12, -8); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#ffdf78'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(0, 8); ctx.moveTo(-4, -2); ctx.lineTo(4, -2); ctx.stroke();
      ctx.restore();
    }
  } else if (style === 'sanctum') {
    // Sanctum / Worldtree: luminous emerald-jade botanical dome + drifting golden petals!
    const sg = ctx.createRadialGradient(cx, cy, R * 0.2, cx, cy, R);
    sg.addColorStop(0, 'rgba(110, 255, 184, 0.05)');
    sg.addColorStop(0.8, 'rgba(92, 240, 172, 0.16)');
    sg.addColorStop(1, 'rgba(255, 236, 138, 0.34)');
    ctx.fillStyle = sg;
    fxDisc(cx, cy, R);
    ctx.strokeStyle = '#7effc4'; ctx.lineWidth = 3; 
    fxRing(cx, cy, R);
    for (let k = 0; k < 5; k++) {
      const ang = time * 1.3 + (k * Math.PI * 2) / 5;
      fxDot(cx + cos(ang) * R, cy + sin(ang) * R, 5.5, 3, k % 2 ? '#ffe97d' : '#a8ffd6');
    }
  } else if (style === 'bone') {
    // Bone Ward / Hollow: amethyst-violet necromantic ring + 4 orbiting ivory bone shields!
    ctx.strokeStyle = 'rgba(208, 126, 255, 0.78)'; ctx.lineWidth = 3; 
    fxRing(cx, cy, R);
    ctx.shadowBlur = 0;
    for (let k = 0; k < 4; k++) {
      const ang = time * 1.8 + (k * Math.PI * 2) / 4;
      const bx = cx + cos(ang) * R, by = cy + sin(ang) * (R * 0.42) + 8;
      ctx.save(); ctx.translate(bx, by);
      ctx.fillStyle = '#efe5d0'; ctx.strokeStyle = '#3b2e28'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(0, -15); ctx.lineTo(10, -7); ctx.lineTo(7, 13); ctx.lineTo(0, 16); ctx.lineTo(-7, 13); ctx.lineTo(-10, -7); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.restore();
    }
  } else if (style === 'cloak') {
    // Brushcloak: swirling emerald stealth veil + orbiting leaves
    fxDome(cx, cy, R, '#48e892');
    ctx.strokeStyle = '#5ef29e'; ctx.lineWidth = 2.8; ctx.setLineDash([14, 10]);
    fxArc(cx, cy, R, time * 1.4, time * 1.4 + Math.PI * 2);
    ctx.setLineDash([]);
  } else if (style === 'frost') {
    // Absolute Zero: glacial faceted ice-crystal barrier
    ctx.fillStyle = 'rgba(132, 240, 255, 0.14)';
    ctx.strokeStyle = '#9ef6ff'; ctx.lineWidth = 3.2; 
    ctx.beginPath();
    for (let k = 0; k < 8; k++) {
      const ang = (k * Math.PI) / 4 + time * 0.4;
      const ix = cx + cos(ang) * R, iy = cy + sin(ang) * R;
      if (k === 0) ctx.moveTo(ix, iy); else ctx.lineTo(ix, iy);
    }
    ctx.closePath(); ctx.fill(); ctx.stroke();
  } else {
    // Class-colored fallback dome enclosing the full character
    const col = CLASSES[a.job || 0]?.accent || '#89e4ff';
    ctx.strokeStyle = col; ctx.lineWidth = 3.2; 
    fxRing(cx, cy, R);
    fxDome(cx, cy, R, col);
  }
  fxGloss(cx, cy, R, style === 'bone' ? '#e6b0ff' : style === 'aegis' || style === 'bastion' || style === 'stone' ? '#ffe49a' : style === 'sanctum' || style === 'cloak' ? '#b6ffd8' : '#d8f6ff');
  ctx.restore();
}

// Screen-space Impact Bloom Flash (drawn over entire frame after ctx.restore())
function drawScreenPostDrop2() {
  if (!B || (B.flash || 0) <= 0.01) return;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = clamp(B.flash, 0, 0.55);
  ctx.fillStyle = B.flashCol || '#fff6d6';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.restore();
}


// ============================================================================
// BIOME 1 (BRAMBLEWOOD) — ENHANCED AI AIMING, TACTICAL SKILLS & KINETIC ACTIONS
// ============================================================================
const BIOME1_PROJ_ARTS = {
  acorn:   imageOf('images/projectiles/b1-acorn.webp?v=atlas75'),
  sap:     imageOf('images/projectiles/b1-sap.webp?v=atlas75'),
  spore:   imageOf('images/projectiles/b1-spore.webp?v=atlas75'),
  bramble: imageOf('images/projectiles/b1-bramble.webp?v=atlas75')
};

function b1Sfx(kind) {
  if (typeof sound !== 'function') return;
  if (kind === 'dash') {
    sound(125, 0.22, 62, 0.16);
    setTimeout(() => sound(180, 0.18, 95, 0.12), 70);
  } else if (kind === 'dash_hit') {
    sound(92, 0.34, 28, 0.24);
    sound(260, 0.16, 75, 0.14);
  } else if (kind === 'sting') {
    sound(640, 0.14, 220, 0.16);
    setTimeout(() => sound(420, 0.18, 140, 0.14), 55);
  } else if (kind === 'bubble') {
    sound(420, 0.16, 780, 0.11);
    setTimeout(() => sound(590, 0.18, 980, 0.10), 80);
  } else if (kind === 'bubble_pop') {
    sound(740, 0.11, 320, 0.15);
    setTimeout(() => sound(980, 0.14, 520, 0.10), 45);
  } else if (kind === 'sap') {
    sound(210, 0.22, 95, 0.14);
    setTimeout(() => sound(155, 0.18, 82, 0.11), 85);
  } else if (kind === 'thorn_guard') {
    sound(310, 0.20, 520, 0.13);
    setTimeout(() => sound(460, 0.18, 690, 0.10), 65);
  }
}

function drawBiome1Projectile(p, ang) {
  const kind = p.b1Proj;
  drawShotTail(p);
  if (drawBiome3Shot(p)) return true;
  if (drawBiome4Shot(p, ang)) return true;
  if (kind === 'dew') {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(ang);
    light(0, 0, 54, '#62e8ff88');
    for (let k = 5; k >= 1; k--) {
      ctx.globalAlpha = (1 - k * 0.17) * 0.65;
      fxDot(-k * 9.5, sin(time * 22 + k) * 2.5, 12 - k * 1.5, 8.5 - k * 1.0, '#7cf4ff');
    }
    ctx.globalAlpha = 1;
    oval(0, 0, 16, 13, '#34c8f5');
    oval(2, -2, 10, 7, '#b8faff');
    oval(5, -4, 4, 2.6, '#ffffff');
    ctx.restore();
    return true;
  }
  if (kind === 'moon') {
    ctx.save();
    ctx.translate(p.x, p.y);
    light(0, 0, 66, '#c8a6ff90');
    for (let k = 0; k < 6; k++) {
      let a = time * 8 + k * 1.05;
      fxDot(cos(a) * 15, sin(a) * 12, 4.4, 4.4, k % 2 ? '#f3e8ff' : '#b28cff');
    }
    fxDot(0, 0, 13, 13, '#d8beff');
    fxDot(0, 0, 6.5, 6.5, '#ffffff');
    ctx.restore();
    return true;
  }
  const img = BIOME1_PROJ_ARTS[kind];
  if (img && img.complete && img.naturalWidth) {
    const glow = { acorn: '#ffb85c', sap: '#ffbe32', spore: '#a66cff', bramble: '#6cff78' }[kind] || '#ffe28a';
    const sz = p.b1Scale || (kind === 'acorn' ? 72 : kind === 'bramble' ? 44 : 40);
    ctx.save();
    // Lush golden-amber comet tail for Sap Mortar shots!
    if (kind === 'sap') {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(ang);
      for (let k = 8; k >= 1; k--) {
        const f = k / 8;
        ctx.globalAlpha = (1 - f) * 0.72;
        fxDot(-k * 10.5, sin(time * 26 + k * 0.9) * (2.5 + f * 4), 17 * (1 - f * 0.65), 11 * (1 - f * 0.6), k > 4 ? '#f29b1a' : '#ffd84d');
      }
      ctx.restore();
    }
    ctx.translate(p.x, p.y);
    light(0, 0, sz * 1.35, glow + '74');
    ctx.rotate(kind === 'sap' ? (ang - Math.PI * 0.5) : ((p.age || 0) * (p.vx >= 0 ? 10 : -10)));
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(img, -sz * 0.5, -sz * 0.5, sz, sz);
    ctx.restore();
    return true;
  }
  return false;
}

const BIOME1_TYPES = new Set([0, 1, 4, 6, 14, 15, 16, 17, 18, 19, 20, 21, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59]);
function isBiome1Ai(u) {
  return !!(u && u.npc && BIOME1_TYPES.has(u.type));
}

// Physics-exact, terrain-clearing ballistic solver for ALL NPCs!
function solveBallisticAi(u, target, opts = {}) {
  if (!u || !target) return;
  u.dir = target.x >= u.x ? 1 : -1;
  const [ox, oy] = origin(u);
  const [txRaw, tyRaw] = typeof unitCenter === 'function' ? unitCenter(target) : [target.x, target.y - 48];
  const spdMult = 10.5 * (1 + clamp((worldW() - 1920) / 3840, 0, 0.24)) * (B.weather === 2 ? 0.92 : 1) * (u.kit && u.velBoost || 1);
  const grav = opts.grav || 520;
  const wind = opts.ignoreWind ? 0 : (B.wind || 0);
  const dxAbs = Math.max(48, Math.abs(txRaw - ox));

  const baseErr = opts.err ?? [104, 58, 24][S.ai] ?? 58;
  const stageGrace = (!mode && stage === 0) ? 1.35 : (!mode && stage === 1) ? 1.15 : 1.0;
  const b1AccNerf = (u && u.type < 22) ? 1.43 : 1.0; // 30% accuracy reduction for Biome 1 monsters only
  const errSpan = baseErr * stageGrace * b1AccNerf + (target.veil ? 185 : 0) + (u.moonDust > 0 ? 130 : 0);
  const aimX = clamp(txRaw + (rand() - 0.5) * errSpan, 30, worldW() - 30);
  const aimY = tyRaw;
  const signedDx = aimX - ox;
  const dir = signedDx >= 0 ? 1 : -1;
  u.dir = dir;

  const candAngles = opts.angles || (dxAbs > 780 ? [42, 48, 36, 54, 62] : [38, 46, 54, 30, 62, 68]);
  let best = null;

  for (let deg of candAngles) {
    const a = deg * Math.PI / 180;
    const ca = Math.cos(a), sa = Math.sin(a);
    let lo = 12, hi = 99, bestP = 55, bestDist = 1e9, bestClear = false;
    for (let iter = 0; iter < 14; iter++) {
      const mid = (lo + hi) * 0.5;
      const v0 = mid * spdMult;
      const vx0 = v0 * ca * dir * (opts.vx || 1), vy0 = -v0 * sa * (opts.vy || 1);
      let px = ox, py = oy, vx = vx0, vy = vy0, hitWall = false, minD = 1e9, overshot = false;
      const dtSim = 0.04;
      for (let s = 1; s <= 95; s++) {
        vx += wind * dtSim; vy += grav * dtSim;
        px += vx * dtSim; py += vy * dtSim;
        const d = Math.hypot(px - aimX, py - aimY);
        if (d < minD) minD = d;
        const gx = clamp(Math.round(px), 2, worldW() - 2);
        const passed = dir > 0 ? (px >= aimX) : (px <= aimX);
        if (py >= floorAt(gx) && !passed && Math.abs(px - aimX) > 42) {
          hitWall = true; break;
        }
        if (py >= floorAt(gx)) { overshot = passed; break; }
        if (px < 0 || px > worldW()) { overshot = true; break; }
      }
      if (minD < bestDist && !hitWall) {
        bestDist = minD; bestP = mid; bestClear = true;
      } else if (!bestClear && minD < bestDist) {
        bestDist = minD; bestP = mid;
      }
      if (hitWall || !overshot) lo = mid; else hi = mid;
    }
    const score = bestDist + (bestClear ? 0 : 900) + (bestP > 96 || bestP < 15 ? 250 : 0);
    if (!best || score < best.score) best = { deg, power: bestP, score, clear: bestClear };
  }

  if (best) {
    u.angle = clamp(Math.round(best.deg), 10, 82);
    u.power = clamp(best.power, 14, 98);
  }
}

function spawnBiome1Summon(owner, typeId, prefX) {
  if (!B || !B.units) return null;
  const minX = clamp(Math.min(owner.x - 240, worldW() - 220), 180, worldW() - 180);
  const maxX = clamp(Math.max(owner.x + 180, 260), minX, worldW() - 140);
  const sx = safeSpawnX(prefX ?? (owner.x + owner.dir * 120), minX, maxX);
  const idx = B.units.length;
  // unit() already gives the creature its strength. It used to be given twice, so helpers hit harder than their masters.
  const next = B.nextType; B.nextType = typeId;
  let m = unit(idx, sx, owner.team, true, false);
  B.nextType = next;
  m.isSummon = true;
  m.summonOwner = owner.i;
  m.hp = m.max = Math.max(24, Math.round(m.max * .58));
  m.atk = Math.max(12, Math.round(m.atk * .84));
  m.at = (owner.at || 0) + 18;
  m.dir = closest(m) && closest(m).x >= m.x ? 1 : -1;
  if (typeof ENEMY_3STATE !== 'undefined' && ENEMY_3STATE[typeId]?.flying) {
    m.flyAlt = 24 + rand() * 32;
  }
  B.units.push(m);
  B.orderCache = null;
  burst(sx, floorAt(sx) - 36, '#8eff7a', 26);
  if (typeof spawnSparks === 'function') spawnSparks(sx, floorAt(sx) - 36, '#ffe478', 16, 220);
  label(m, '✦ ' + species[typeId][0] + '!', '#9cff84', true);
  return m;
}

function activeSummonCount(owner, typeFilter) {
  return alive().filter(v => v.npc && v.team === owner.team && v.isSummon && (typeFilter == null || v.type === typeFilter)).length;
}

// Smooth ground walk target (NEVER teleports instantaneously!)
function biome1TacticalMove(u) {
  // Only melee swarmers (Burr Mite) intentionally skitter closer; casters stay planted unless using a movement skill
  if (!u || !u.npc || u.hp <= 0 || u.snared > 0 || u._curled || (u.type !== 21 && u.type !== 45 && u.type !== 57 && u.type !== 59)) return;
  const hero = closest(u);
  if (!hero) return;
  const dx = hero.x - u.x, dist = Math.abs(dx), toward = dx >= 0 ? 1 : -1;
  if (dist > 210) {
    const nx = clamp(u.x + toward * Math.min(80, dist - 185), 95, worldW() - 95);
    if (!isLavaAt(nx)) u._walkTargetX = nx;
  }
}

function planBiome1Intent(u) {
  if (!u._b1Cd) u._b1Cd = {};
  const cd = u._b1Cd;
  const hero = closest(u);
  const dist = hero ? Math.abs(hero.x - u.x) : 600;
  const hpPct = u.hp / Math.max(1, u.max);
  let b1Skill = 'basic', chosen = -1, kind = 'attack', txt = '⚔ ATTACK', col = '#ff9a76', castSlot = 'attack';

  switch (u.type) {
    case 0:
      if ((cd.guard || 0) <= 0 && hpPct < 0.84 && rand() < 0.55) {
        b1Skill = 'thorn_guard'; kind = 'buff'; txt = '🛡 THORN GUARD'; col = '#9aff78';
      } else if ((cd.slam || 0) <= 0) {
        b1Skill = 'briar_slam'; kind = 'heavy'; txt = '⚔ BRIAR SLAM'; col = '#ffae54';
      } else {
        b1Skill = 'briar_basic'; txt = '⚔ THORN LOB'; col = '#ff9a76';
      }
      break;

    case 14:
      if ((cd.dash || 0) <= 0 && dist < 1180) {
        b1Skill = 'sowbug_dash'; kind = 'heavy'; txt = '🌀 ROLLING DASH'; col = '#ffd25c';
      } else if ((cd.curl || 0) <= 0 && hpPct < 0.88) {
        b1Skill = 'iron_curl'; kind = 'buff'; txt = '🛡 IRON CURL'; col = '#8ce8ff';
      } else {
        b1Skill = 'sowbug_lob'; txt = '🪨 BARK LOB'; col = '#e8b85c';
      }
      break;

    case 15:
      if ((cd.split || 0) <= 0) {
        b1Skill = 'split_nut'; kind = 'heavy'; txt = '🌰 SPLIT-NUT'; col = '#ffc85c';
      } else {
        b1Skill = 'acorn_volley'; txt = '🌰 ACORN VOLLEY'; col = '#f0b35a';
      }
      break;

    case 16:
      if ((cd.sap || 0) <= 0) {
        b1Skill = 'sap_zone'; kind = 'heavy'; txt = '🍯 STICKY SAP'; col = '#ffb838';
      } else {
        b1Skill = 'amber_lob'; txt = '🍯 AMBER LOB'; col = '#ffae34';
      }
      break;

    case 6:
      if ((cd.sting || 0) <= 0) {
        b1Skill = 'wasp_sting'; kind = 'heavy'; txt = '🐝 BRIAR STING'; col = '#a8ff5c';
      } else {
        b1Skill = 'wasp_dart'; txt = '🐝 VENOM DART'; col = '#c6ff6b';
      }
      break;

    case 17:
      {
        const allies = alive().filter(v => v.team === u.team && v.hp > 0);
        const wounded = allies.sort((a, b) => (a.hp / a.max) - (b.hp / b.max))[0];
        if ((cd.bubble || 0) <= 0 && wounded && (wounded.hp / wounded.max < 0.84 || allies.length > 1) && !(wounded.dewBubble > 0)) {
          b1Skill = 'dew_bubble'; kind = 'buff'; txt = '💧 DEW BUBBLE'; col = '#7ceeff';
        } else {
          b1Skill = 'dew_skip'; kind = 'heavy'; txt = '💧 SKIPPING ORB'; col = '#6ee4ff';
        }
      }
      break;

    case 18:
      if ((cd.moon || 0) <= 0) {
        b1Skill = 'moon_dust'; kind = 'heavy'; txt = '🦋 MOONSCALE DUST'; col = '#c8a6ff';
      } else {
        b1Skill = 'moth_spark'; txt = '🦋 MOTH SPARK'; col = '#a994ff';
      }
      break;

    case 1:
      if ((cd.hex || 0) <= 0 && rand() < 0.45) {
        b1Skill = 'shroom_hex'; kind = 'heavy'; txt = '🍄 SHROOM HEX'; col = '#c97cff';
      } else if ((cd.puff || 0) <= 0) {
        b1Skill = 'spore_puff'; kind = 'heavy'; txt = '🍄 SPORE PUFF'; col = '#98ff5c';
      } else {
        b1Skill = 'spore_lob'; txt = '🍄 SPORE LOB'; col = '#a8ff74';
      }
      break;

    case 19:
      if ((cd.snare || 0) <= 0 && (!hero || !(hero.snared > 0))) {
        b1Skill = 'briar_snare'; kind = 'heavy'; txt = '🌿 BRIAR SNARE'; col = '#7dff7a';
      } else {
        b1Skill = 'vine_lash'; txt = '🌿 VINE LASH'; col = '#98ff86';
      }
      break;

    case 20:
      if ((cd.hatch || 0) <= 0 && activeSummonCount(u, 21) < 2) {
        b1Skill = 'brood_hatch'; kind = 'ult'; txt = '🪲 BROOD HATCH'; col = '#ffd264';
      } else if ((cd.shield || 0) <= 0) {
        b1Skill = 'hive_shield'; kind = 'buff'; txt = '🛡 HIVE SHIELD'; col = '#ffe07c';
      } else {
        b1Skill = 'hive_lob'; txt = '🪵 BARK VOLLEY'; col = '#e8b664';
      }
      break;

    case 21:
      b1Skill = 'burr_burst'; txt = '🌰 CLINGING BURR'; col = '#e8a454';
      break;

    case 4:
      {
        const p2 = u.hp <= u.max * 0.55 || u.phase === 2;
        const bossSummons = activeSummonCount(u, null);
        if ((cd.summon || 0) <= 0 && bossSummons < (p2 ? 2 : 1) && (B.turn >= 2) && rand() < 0.58) {
          b1Skill = 'boss_summon'; kind = 'ult'; txt = '🌳 CALL BRAMBLE'; col = '#8eff8a'; castSlot = 'attack2';
        } else if ((cd.guard || 0) <= 0 && hpPct < 0.78 && rand() < 0.42) {
          b1Skill = 'bark_guard'; kind = 'buff'; txt = '🛡 BARK GUARD'; col = '#7cf2ff'; castSlot = 'hit';
        } else if ((cd.quake || 0) <= 0) {
          b1Skill = 'seismic_quake'; chosen = 12; kind = 'ult'; txt = p2 ? '🌋 ELDER QUAKE' : '🌋 SEISMIC QUAKE'; col = '#ff7842'; castSlot = 'attack';
        } else {
          b1Skill = 'thorncast'; kind = 'heavy'; txt = p2 ? '🌿 VENOM THORNCAST' : '🌿 THORNCAST'; col = '#9aff68'; castSlot = 'attack2';
        }
      }
      break;
    // ==================== BIOME 3: AMBERSTEPPE CLIFFS (34..45) ====================
    case 34:
      {
        const p2 = u.hp <= u.max * 0.55 || u.phase === 2;
        const b3Summons = activeSummonCount(u, null);
        if ((cd.aegis || 0) <= 0 && hpPct < 0.74 && rand() < 0.42) {
          b1Skill = 'b3_boss_aegis'; kind = 'buff'; txt = '🛡 ROYAL AEGIS'; col = '#ffe278'; castSlot = 'attack';
        } else if ((cd.summon || 0) <= 0 && b3Summons < (p2 ? 2 : 1) && B.turn >= 2 && rand() < 0.50) {
          b1Skill = 'b3_boss_summon'; kind = 'ult'; txt = '👑 ROYAL SWARM'; col = '#ffd24c'; castSlot = 'attack';
        } else if ((cd.slam || 0) <= 0) {
          b1Skill = 'b3_boss_tempest_slam'; chosen = 12; kind = 'ult'; txt = p2 ? '⚡ ROYAL TEMPEST' : '⚡ AMBER SLAM'; col = '#ffb838'; castSlot = 'attack2';
        } else {
          b1Skill = 'b3_boss_sunbolt'; kind = 'heavy'; txt = p2 ? '⚡ SUNBOLT STORM' : '⚡ GOLDEN LIGHTNING'; col = '#ffe464'; castSlot = 'attack';
        }
      }
      break;

    case 35:
      if ((cd.bask || 0) <= 0 && hpPct < 0.95 && b3Crystal(u)) {
        b1Skill = 'crystal_bask'; kind = 'buff'; txt = '💎 AMBER BASKING'; col = '#ffe066';
      } else if ((cd.shell || 0) <= 0 && hpPct < 0.85 && rand() < 0.55) {
        b1Skill = 'amber_shell'; kind = 'buff'; txt = '🛡 AMBER SHELL'; col = '#ffd24c';
      } else {
        b1Skill = 'amber_ram'; kind = 'heavy'; txt = '🪲 AMBER CRUSH'; col = '#ffb838';
      }
      break;

    case 36:
      if ((cd.fountain || 0) <= 0 && b3HoneyProp(u)) {
        b1Skill = 'honey_fountain'; kind = 'ult'; txt = '🍯 HONEY FOUNTAIN'; col = '#ffc02e';
      } else if ((cd.barrage || 0) <= 0) {
        b1Skill = 'honeycomb_barrage'; kind = 'heavy'; txt = '🍯 COMB BARRAGE'; col = '#ffc846';
      } else {
        b1Skill = 'comb_shell'; txt = '🍯 HONEY SHELL'; col = '#ffda6b';
      }
      break;

    case 37:
      if ((cd.dive || 0) <= 0) {
        b1Skill = 'sunlance_dive'; kind = 'heavy'; txt = '🐝 SUNLANCE DIVE'; col = '#ffda4a';
      } else {
        b1Skill = 'sunlance_bolt'; txt = '🐝 SOLAR STING'; col = '#ffe470';
      }
      break;

    case 38:
      if ((cd.hop || 0) <= 0) {
        b1Skill = 'antlion_hop'; kind = 'heavy'; txt = '🏜 POUNCING HOP'; col = '#f2b25c';
      } else if ((cd.snare || 0) <= 0 && (!hero || !(hero.snared > 0))) {
        b1Skill = 'sandpit_snare'; kind = 'heavy'; txt = '🏜 SANDPIT SNARE'; col = '#e8a048';
      } else {
        b1Skill = 'mandible_crush'; kind = 'heavy'; txt = '🏜 MANDIBLE CRUSH'; col = '#f2b25c';
      }
      break;

    case 39:
      if ((cd.hex || 0) <= 0) {
        b1Skill = 'sun_hex'; kind = 'heavy'; txt = '☀️ SUN HEX'; col = '#ffe066';
      } else {
        b1Skill = 'pollen_orb'; txt = '☀️ POLLEN ORB'; col = '#ffea88';
      }
      break;

    case 40:
      {
        const allies = alive().filter(v => v.team === u.team && v.hp > 0).sort((a, b) => (a.hp / a.max) - (b.hp / b.max));
        const wounded = allies[0];
        if ((cd.brew || 0) <= 0 && wounded && (wounded.hp / wounded.max < 0.88 || allies.length > 1)) {
          b1Skill = 'nectar_brew'; kind = 'buff'; txt = '🍯 NECTAR BREW'; col = '#ffcf54';
        } else {
          b1Skill = 'honey_flask'; kind = 'heavy'; txt = '🍯 HONEY FLASK'; col = '#ffbe3c';
        }
      }
      break;

    case 41:
      if ((cd.barrel || 0) <= 0 && b3Barrel(u)) {
        b1Skill = 'resin_barrel'; kind = 'ult'; txt = '🛢️ BARREL BREAKER'; col = '#ffb04a';
        break;
      }
      if ((cd.dash || 0) <= 0) {
        b1Skill = 'resin_dash'; kind = 'heavy'; txt = '🔥 RESIN CHARGE'; col = '#ffb04a';
      } else if ((cd.resin || 0) <= 0) {
        b1Skill = 'molten_resin'; kind = 'heavy'; txt = '🔥 MOLTEN RESIN'; col = '#ff9c34';
      } else {
        b1Skill = 'resin_smash'; kind = 'heavy'; txt = '🔥 RESIN SMASH'; col = '#ffb04a';
      }
      break;

    case 42:
      if ((cd.sip || 0) <= 0 && b3PotNear(u)) {
        b1Skill = 'honey_sip'; kind = 'buff'; txt = '🍯 HONEY RUN'; col = '#ffcf54';
      } else if ((cd.chime || 0) <= 0) {
        b1Skill = 'sonic_chime'; kind = 'heavy'; txt = '🔔 SONIC CHIME'; col = '#ffdf6e';
      } else {
        b1Skill = 'cicada_pulse'; txt = '🔔 GILDED PULSE'; col = '#ffe890';
      }
      break;

    case 43:
      if ((cd.hop || 0) <= 0 && (u._b1Turns || 0) % 3 === 0) {
        b1Skill = 'mantis_hop'; kind = 'heavy'; txt = '🦗 VAULTING FEINT'; col = '#ffdf6e';
      } else if ((cd.charge || 0) <= 0) {
        b1Skill = 'mantis_charge'; kind = 'heavy'; txt = '⚔ BLADE RUSH'; col = '#ffaa42';
      } else {
        b1Skill = 'solar_rend'; txt = '⚔ SOLAR REND'; col = '#ffc05e';
      }
      break;

    case 44:
      if ((cd.brood || 0) <= 0 && activeSummonCount(u, 45) < 1) {
        b1Skill = 'wax_brood'; kind = 'ult'; txt = '🛡️ CALL HONEY MITES'; col = '#ffd24c';
      } else {
        b1Skill = 'wax_march'; txt = '🔱 ADVANCE'; col = '#ffca52';
      }
      break;

    case 45:
      b1Skill = 'honey_pop'; txt = '🍯 HONEY POP'; col = '#ffca42';
      break;
    // ==================== BIOME 4: WILDMINT RUINS (46..59) ====================
    case 46:
      {
        const p2 = u.hp <= u.max * 0.55 || u.phase === 2;
        const b4Summons = activeSummonCount(u, null);
        if ((cd.summon || 0) <= 0 && b4Summons < (p2 ? 2 : 1) && B.turn >= 2 && rand() < 0.48) {
          b1Skill = 'b4_boss_summon'; kind = 'ult'; txt = '💀 RAISE OSSUARY'; col = '#68f2ff'; castSlot = 'attack';
        } else if ((cd.whip || 0) <= 0) {
          b1Skill = 'b4_boss_tail_whip'; chosen = 12; kind = 'ult'; txt = p2 ? '🦂 HEXCOIL CATACLYSM' : '🦂 CENTIPEDE WHIP'; col = '#78ffe8'; castSlot = 'attack2';
        } else {
          b1Skill = 'b4_boss_rune_beam'; kind = 'heavy'; txt = p2 ? '🌀 ARCANE TORRENT' : '🌀 RUNE BEAM'; col = '#8ef5ff'; castSlot = 'attack';
        }
      }
      break;

    case 47:
      if ((cd.guard || 0) <= 0 && hpPct < 0.86 && rand() < 0.55) {
        b1Skill = 'rune_guard'; kind = 'buff'; txt = '🛡 RUNE GUARD'; col = '#6ef5ff';
      } else {
        b1Skill = 'runestone_bash'; kind = 'heavy'; txt = '🪨 RUNESTONE BASH'; col = '#88f5ff';
      }
      break;

    case 48:
      if ((cd.barrage || 0) <= 0) {
        b1Skill = 'obelisk_barrage'; kind = 'heavy'; txt = '🗿 RUNE BARRAGE'; col = '#74f4ff';
      } else {
        b1Skill = 'obelisk_orb'; txt = '🗿 ARCANE ORB'; col = '#94f8ff';
      }
      break;

    case 49:
      if ((cd.dive || 0) <= 0) {
        b1Skill = 'bonewing_dive'; kind = 'heavy'; txt = '🦴 BONE LANCE DIVE'; col = '#7cf6ff';
      } else {
        b1Skill = 'bone_dart'; txt = '🦴 BONE SHARD'; col = '#a2f8ff';
      }
      break;

    case 50:
      if ((cd.gore || 0) <= 0) {
        b1Skill = 'tomb_gore'; kind = 'heavy'; txt = '🪲 TOMB GORE'; col = '#68e8f5';
      } else {
        b1Skill = 'tomb_cleave'; txt = '🪲 CRYPT CLEAVE'; col = '#88f0ff';
      }
      break;

    case 51:
      if ((cd.hex || 0) <= 0) {
        b1Skill = 'gravity_hex'; kind = 'heavy'; txt = '🗿 GRAVITY HEX'; col = '#7effe0';
      } else {
        b1Skill = 'totem_bolt'; txt = '🗿 MINT BOLT'; col = '#9cffea';
      }
      break;

    case 52:
      {
        const allies = alive().filter(v => v.team === u.team && v.hp > 0).sort((a, b) => (a.hp / a.max) - (b.hp / b.max));
        const wounded = allies[0];
        if ((cd.mend || 0) <= 0 && wounded && (wounded.hp / wounded.max < 0.88 || allies.length > 1)) {
          b1Skill = 'spirit_mend'; kind = 'buff'; txt = '🏺 SPIRIT MEND'; col = '#78ffe8';
        } else {
          b1Skill = 'reliquary_mist'; kind = 'heavy'; txt = '🏺 SPIRIT MIST'; col = '#92fff0';
        }
      }
      break;

    case 53:
      if ((cd.slam || 0) <= 0) {
        b1Skill = 'monolith_slam'; kind = 'heavy'; txt = '🏛️ MONOLITH SLAM'; col = '#6ef2ff'; castSlot = 'attack';
      } else {
        b1Skill = 'monolith_hurl'; kind = 'heavy'; txt = '🏛️ PILLAR HURL'; col = '#8ef6ff'; castSlot = 'attack';
      }
      break;

    case 54:
      if ((cd.wisp || 0) <= 0) {
        b1Skill = 'phantom_wail'; kind = 'heavy'; txt = '👻 PHANTOM WAIL'; col = '#84f5ff';
      } else {
        b1Skill = 'lantern_spark'; txt = '👻 SPIRIT SPARK'; col = '#a4f8ff';
      }
      break;

    case 55:
      if ((cd.egg || 0) <= 0 && activeSummonCount(u, 58) < 1 && activeSummonCount(u, 59) < 2) {
        b1Skill = 'lay_spider_egg'; kind = 'ult'; txt = '🕷️ LAY EGG SAC'; col = '#74ffe4';
      } else {
        b1Skill = 'crypt_web'; kind = 'heavy'; txt = '🕸️ CRYPT WEB'; col = '#8effea';
      }
      break;

    case 56:
      if ((cd.raise || 0) <= 0 && activeSummonCount(u, 57) < 2) {
        b1Skill = 'raise_skullmites'; kind = 'ult'; txt = '💀 RAISE SKULLMITES'; col = '#68f0ff';
      } else if ((cd.ward || 0) <= 0) {
        b1Skill = 'ossuary_ward'; kind = 'buff'; txt = '🛡 OSSUARY WARD'; col = '#8ef6ff';
      } else {
        b1Skill = 'lich_bolt'; txt = '💀 SOUL BOLT'; col = '#84f2ff';
      }
      break;

    case 57:
      b1Skill = 'skull_snap'; txt = '💀 SKULL SNAP'; col = '#7cf2ff';
      break;

    case 58:
      b1Skill = 'egg_hatch'; kind = 'ult'; txt = '🥚 EGG CRACKING!'; col = '#88fff0'; castSlot = 'attack';
      break;

    case 59:
      b1Skill = 'spiderling_rush'; kind = 'heavy'; txt = '🕷️ FANG RUSH'; col = '#78ffe8';
      break;
  }

  u._castSlot = castSlot;
  B.aiIntent = { chosen, b1Skill, kind, txt, col, t: 0 };
  chime('telegraph');
}

function fireBiome1Projectile(u, cfg) {
  cfg = b4Shot(u, b3Shot(u, cfg));
  const [x, y] = origin(u), v = speed(u), radAng = u.angle * Math.PI / 180;
  const cnt = cfg.count || 1;
  B.state = S.fx ? 'cast' : 'flight';
  B.elapsed = 0; u.kick = S.fx ? 0 : 1;
  // Biome 3 creatures each have their own launch sound (the Matriarch plays her recorded ones)
  const b3Cue = { 35: 'shell', 36: 'honey_fire', 37: 'needle_fire', 38: 'amber_fire', 39: 'sun_fire', 40: 'honey_fire', 41: 'honey_fire', 42: 'sun_fire', 43: 'slash', 44: 'thorn', 45: 'pop' }[u.type];
  b4FireCue(u, cfg);
  if (b3Cue) b2Sfx(b3Cue);
  else if (cfg.b1Proj === 'sap' && u.type !== 34) b1Sfx('sap');
  for (let n = 0; n < cnt; n++) {
    const spread = cnt > 1 ? (n - (cnt - 1) / 2) * (cfg.spread || 0.065) : 0;
    const spMul = cnt > 1 ? (1 + (n - (cnt - 1) / 2) * (cfg.powSpread || 0.04)) : 1;
    B.shots.push({
      x, y,
      vx: v * spMul * Math.cos(radAng + spread) * u.dir,
      vy: -v * spMul * Math.sin(radAng + spread),
      i: cfg.legacyId ?? -1,
      k: cfg.k ?? (u.gear?.kind || 0),
      rad: cfg.rad || 82,
      power: u.atk * (cfg.dmgMul || 1.0),
      trail: [],
      age: -n * (cfg.delay || 0.14),
      b1Proj: cfg.b1Proj || null,
      b1Scale: cfg.b1Scale || 40,
      b1Effect: cfg.b1Effect || null,
      b1Split: !!cfg.b1Split,
      dewSkip: !!cfg.dewSkip,
      lowGrav: !!cfg.lowGrav,
      ignoreWind: !!cfg.ignoreWind,
      b3: !!cfg.b3,
      b4: !!cfg.b4,
      tail: cfg.tail || null
    });
  }
}

function executeBiome1Skill(u, intent) {
  if (!u._b1Cd) u._b1Cd = {};
  const cd = u._b1Cd;
  const hero = closest(u);
  const sk = intent ? intent.b1Skill : 'basic';
  const p2 = u.type === 4 && (u.hp <= u.max * 0.55 || u.phase === 2);

  if (u.type === 17 && !u._didLeapThisTurn && ((u._b1Turns || 0) % 2 === 1) && u.snared <= 0) {
    u._didLeapThisTurn = true;
    const hDir = hero && hero.x >= u.x ? 1 : -1;
    const leapDir = (hero && Math.abs(hero.x - u.x) < 380) ? -hDir : (rand() < 0.5 ? -1 : 1);
    const tx = safeSpawnX(clamp(u.x + leapDir * (115 + rand() * 55), 140, worldW() - 140), 120, worldW() - 120);
    B.b1Act = { kind: 'strider_leap', u, startX: u.x, targetX: tx, t: 0, dur: 0.44, nextIntent: intent };
    B.state = 'b1act'; B.elapsed = 0;
    label(u, '💧 Agile Leap!', '#7ceeff');
    return true;
  }

  if (B3_SKILLS.has(sk)) return executeBiome3Skill(u, intent);

  switch (sk) {
    case 'thorn_guard':
      cd.guard = 3;
      u.thornGuard = 2;
      u.shield = Math.max(u.shield || 0, 14);
      u.kick = 0.8;
      burst(u.x, u.y - 68, '#98ff64', 24);
      label(u, '🛡 Thorn Guard!', '#9aff78', true);
      b1Sfx('thorn_guard');
      B.state = 'wait'; B.elapsed = 0; B.waitHold = 0.72;
      return true;

    case 'briar_slam':
      cd.slam = 2;
      solveBallisticAi(u, hero, { angles: [34, 42, 48, 28, 56] });
      fireBiome1Projectile(u, { b1Proj: 'bramble', b1Scale: 44, dmgMul: 1.38, rad: 96, b1Effect: 'crater' });
      return true;

    case 'briar_basic':
      solveBallisticAi(u, hero, { angles: [36, 44, 30, 52] });
      fireBiome1Projectile(u, { b1Proj: 'bramble', b1Scale: 38, dmgMul: 1.08, rad: 78 });
      return true;

    case 'iron_curl':
      cd.curl = 3;
      u._curled = true;
      u._curlSpin = 0;
      u.ironCurl = 2;
      u.shield = Math.max(u.shield || 0, 16);
      burst(u.x, u.y - 54, '#e8c474', 22);
      label(u, '🛡 Iron Curl!', '#8ce8ff', true);
      chime('shield');
      B.state = 'wait'; B.elapsed = 0; B.waitHold = 0.72;
      return true;

    case 'sowbug_dash':
      cd.dash = 3;
      if (hero) {
        const side = u.x >= hero.x ? 1 : -1;
        const stopX = clamp(hero.x + side * 52, 60, worldW() - 60);
        const retreatX = safeSpawnX(clamp(u.x + side * 125, 110, worldW() - 110), 90, worldW() - 90);
        u._curled = true; u._curlSpin = 0;
        B.b1Act = { kind: 'sowbug_dash', u, target: hero, phase: 'windup', t: 0, startX: u.x, stopX, retreatX, side, hitDone: false, trails: [] };
        B.state = 'b1act'; B.elapsed = 0;
        label(u, '🌀 Rolling Dash!', '#ffd25c', true);
        b1Sfx('dash');
        return true;
      }
      return false;

    case 'sowbug_lob':
      solveBallisticAi(u, hero, { angles: [40, 48, 34, 56] });
      fireBiome1Projectile(u, { b1Proj: 'acorn', b1Scale: 45, dmgMul: 1.08, rad: 76 });
      return true;

    case 'split_nut':
      cd.split = 2;
      solveBallisticAi(u, hero, { angles: [54, 60, 48, 66, 42] });
      fireBiome1Projectile(u, { b1Proj: 'acorn', b1Scale: 66, dmgMul: 1.24, rad: 82, b1Split: true });
      return true;

    case 'acorn_volley':
      solveBallisticAi(u, hero, { angles: [50, 58, 44, 64] });
      fireBiome1Projectile(u, { b1Proj: 'acorn', b1Scale: 65, dmgMul: 1.18, rad: 84 });
      return true;

    case 'sap_zone':
      cd.sap = 3;
      solveBallisticAi(u, hero, { angles: [52, 60, 46, 66] });
      fireBiome1Projectile(u, { b1Proj: 'sap', b1Scale: 46, dmgMul: 1.16, rad: 92, b1Effect: 'sap_zone' });
      return true;

    case 'amber_lob':
      solveBallisticAi(u, hero, { angles: [48, 56, 42, 62] });
      fireBiome1Projectile(u, { b1Proj: 'sap', b1Scale: 42, dmgMul: 1.12, rad: 82 });
      return true;

    case 'wasp_sting':
      cd.sting = 2;
      if (hero) {
        const side = u.x >= hero.x ? 1 : -1;
        const hoverY = (typeof ENEMY_3STATE !== 'undefined' && ENEMY_3STATE[u.type]?.hoverY) || 126;
        const startAlt = u.flyAlt || 0;
        const startY = u.y - hoverY - startAlt;
        const targetX = clamp(hero.x + side * 78, 70, worldW() - 70);
        const targetY = hero.y - 54;
        u._flyRot = 0;
        B.b1Act = { kind: 'wasp_sting', u, target: hero, phase: 'approach', t: 0, startX: u.x, startY, startAlt, hoverY, targetX, targetY, side, hitDone: false };
        B.state = 'b1act'; B.elapsed = 0;
        label(u, u.type === 37 ? '🐝 Sunlance Dive!' : '🐝 Briar Sting!', u.type === 37 ? '#ffda4a' : '#a8ff5c', true);
        return true;
      }
      return false;

    case 'wasp_dart':
      solveBallisticAi(u, hero, { angles: [22, 28, 34, 42, 16] });
      fireBiome1Projectile(u, { b1Proj: 'bramble', b1Scale: 32, dmgMul: 0.98, rad: 70, b1Effect: 'poison_light' });
      return true;

    case 'dew_bubble':
      cd.bubble = 3;
      {
        const allies = alive().filter(v => v.team === u.team && v.hp > 0).sort((a, b) => (a.hp / a.max) - (b.hp / b.max));
        const ally = allies.find(v => !(v.dewBubble > 0)) || u;
        ally.dewBubble = 2;
        ally.shield = Math.max(ally.shield || 0, 16);
        u.kick = 0.85;
        burst(ally.x, ally.y - 68, '#7ceeff', 26);
        B.fx.push({ ring: 94, life: 0.44, max: 0.44, x: ally.x, y: ally.y - 68, col: '#8ef6ff', vx: 0, vy: 0 });
        label(ally, '💧 Dew Bubble!', '#7ceeff', true);
        b1Sfx('bubble');
        B.state = 'wait'; B.elapsed = 0; B.waitHold = 0.72;
        return true;
      }

    case 'dew_skip':
      solveBallisticAi(u, hero, { angles: [28, 34, 40, 22, 48] });
      fireBiome1Projectile(u, { b1Proj: 'dew', b1Scale: 38, dmgMul: 1.10, rad: 82, dewSkip: true, b1Effect: 'dew_splash' });
      return true;

    case 'moon_dust':
      cd.moon = 3;
      solveBallisticAi(u, hero, { angles: [34, 42, 26, 50] });
      fireBiome1Projectile(u, { b1Proj: 'moon', b1Scale: 40, dmgMul: 1.10, rad: 96, b1Effect: 'moon_dust' });
      return true;

    case 'moth_spark':
      solveBallisticAi(u, hero, { angles: [28, 36, 44, 22] });
      fireBiome1Projectile(u, { b1Proj: 'moon', b1Scale: 34, dmgMul: 1.08, rad: 76 });
      return true;

    case 'spore_puff':
      cd.puff = 2;
      solveBallisticAi(u, hero, { angles: [50, 58, 44, 64] });
      fireBiome1Projectile(u, { b1Proj: 'spore', b1Scale: 44, dmgMul: 1.16, rad: 96, b1Effect: 'spore_poison' });
      return true;

    case 'shroom_hex':
      cd.hex = 3;
      solveBallisticAi(u, hero, { angles: [46, 54, 38, 60] });
      fireBiome1Projectile(u, { b1Proj: 'spore', b1Scale: 42, dmgMul: 1.10, rad: 90, b1Effect: 'shroom_hex' });
      return true;

    case 'spore_lob':
      solveBallisticAi(u, hero, { angles: [48, 56, 40] });
      fireBiome1Projectile(u, { b1Proj: 'spore', b1Scale: 38, dmgMul: 1.08, rad: 78 });
      return true;

    case 'briar_snare':
      cd.snare = 3;
      solveBallisticAi(u, hero, { angles: [42, 50, 36, 58] });
      fireBiome1Projectile(u, { b1Proj: 'bramble', b1Scale: 44, dmgMul: 1.18, rad: 92, b1Effect: 'briar_snare' });
      return true;

    case 'vine_lash':
      solveBallisticAi(u, hero, { angles: [36, 44, 30, 52] });
      fireBiome1Projectile(u, { b1Proj: 'bramble', b1Scale: 40, dmgMul: 1.14, rad: 80 });
      return true;

    case 'brood_hatch':
      cd.hatch = 3;
      {
        const canAdd = Math.max(1, 2 - activeSummonCount(u, 21));
        const toSpawn = Math.min(canAdd, B.turn > 3 ? 2 : 1);
        u.kick = 1;
        for (let k = 0; k < toSpawn; k++) spawnBiome1Summon(u, 21, u.x + u.dir * (95 + k * 75));
        toast('Hollow Hive-Mother hatched ' + (toSpawn > 1 ? toSpawn + ' Burr Mites!' : 'a Burr Mite!'));
        B.state = 'wait'; B.elapsed = 0; B.waitHold = 0.85;
        return true;
      }

    case 'hive_shield':
      cd.shield = 3;
      u.kick = 0.85;
      for (let ally of alive()) {
        if (ally.team === u.team && Math.abs(ally.x - u.x) < 520) {
          ally.shield = Math.max(ally.shield || 0, 16);
          burst(ally.x, ally.y - 54, '#ffe07c', 18);
          label(ally, '🛡 Hive Shield!', '#ffe07c');
        }
      }
      chime('shield');
      B.state = 'wait'; B.elapsed = 0; B.waitHold = 0.72;
      return true;

    case 'hive_lob':
      solveBallisticAi(u, hero, { angles: [48, 56, 42] });
      fireBiome1Projectile(u, { b1Proj: 'acorn', b1Scale: 43, dmgMul: 1.08, rad: 78 });
      return true;

    case 'burr_burst':
      solveBallisticAi(u, hero, { angles: [34, 42, 48, 28] });
      fireBiome1Projectile(u, { b1Proj: 'bramble', b1Scale: 30, dmgMul: 1.12, rad: 68 });
      return true;

    case 'boss_summon':
      cd.summon = p2 ? 3 : 4;
      {
        const pool = [18, 6, 14];
        const pick = pool[Math.floor(rand() * pool.length)];
        const side = hero && hero.x < u.x ? -1 : 1;
        const sx = safeSpawnX(clamp(u.x + side * (165 + rand() * 80), 180, worldW() - 180), 140, worldW() - 140);
        u._castSlot = 'attack2';
        u.kick = 1;
        B.b1Act = { kind: 'boss_summon', u, pick, sx, t: 0, dur: 0.85, spawned: false };
        B.state = 'b1act'; B.elapsed = 0;
        label(u, '🌳 Call of the Bramble!', '#8eff8a', true);
        chime('telegraph');
        return true;
      }

    case 'bark_guard':
      cd.guard = p2 ? 3 : 4;
      u._castSlot = 'hit';
      u.hitPose = 0.85;
      u.shield = Math.max(u.shield || 0, p2 ? 30 : 24);
      u.elderBark = 1;
      burst(u.x, u.y - 84, '#8effa4', 28);
      label(u, '🛡 Elder Bark Guard!', '#7cf2ff', true);
      chime('shield');
      B.state = 'wait'; B.elapsed = 0; B.waitHold = 0.82;
      return true;

    case 'seismic_quake':
      cd.quake = p2 ? 2 : 3;
      u._castSlot = 'attack';
      B.chosen = 12;
      solveBallisticAi(u, hero, { angles: [38, 46, 32, 54] });
      launch();
      return true;

    case 'thorncast':
      cd.thorn = 2;
      u._castSlot = 'attack2';
      solveBallisticAi(u, hero, { angles: [44, 52, 38, 60] });
      fireBiome1Projectile(u, {
        b1Proj: 'bramble',
        b1Scale: 48,
        count: p2 ? 3 : 2,
        spread: 0.075,
        powSpread: 0.05,
        dmgMul: p2 ? 0.88 : 0.94,
        rad: 86,
        b1Effect: p2 ? 'poison_light' : 'briar_snare_light'
      });
      return true;
    // ==================== BIOME 3 SKILL EXECUTION (34..45) ====================
    case 'b3_boss_aegis':
      cd.aegis = 4;
      b3Matriarch(u, 'attack2', () => {
        u.shield = Math.max(u.shield || 0, 34);
        u.thornGuard = 2;
        heal(u, 26);
        u.hitPose = 0;
        burst(u.x, u.y - 90, '#ffe278', 32);
        b2Sfx('ward');
        label(u, '🛡 Royal Aegis +26!', '#ffe278', true);
      });
      // she raises the staff to her crown and lowers it again: the first half of the ring sheet, out and back
      u._castMirror = 23 / 15; u._bossAnimDur = 45 / 15; u._castDelay = 18 / 15;
      B.b1Act.release = u._castDelay; B.b1Act.dur = u._bossAnimDur;
      return true;

    case 'b3_boss_summon':
      cd.summon = (u.hp <= u.max * 0.55) ? 3 : 4;
      {
        const pool = [45, 37];
        const pick = pool[Math.floor(rand() * pool.length)];
        return b3Matriarch(u, 'attack', () => {
          b3SummonArrival(u, pick);
          toast('Honeybolt Matriarch summoned ' + species[pick][0] + '!');
        });
      }

    case 'b3_boss_tempest_slam':
      cd.slam = (u.hp <= u.max * 0.55) ? 2 : 3;
      chime('boss3_slam');
      return b3Matriarch(u, 'attack2', () => b3Shockwave(u, hero));

    case 'b3_boss_sunbolt':
      {
        const p2b = u.hp <= u.max * 0.55;
        return b3Matriarch(u, 'attack', () => b3Sunbolt(u, hero, p2b));
      }

    case 'amber_shell':
      cd.shell = 3;
      u.thornGuard = 2; u.shield = Math.max(u.shield || 0, 24);
      burst(u.x, u.y - 60, '#ffd24c', 26);
      label(u, '🛡 Amber Shell!', '#ffd24c', true);
      chime('shield');
      B.state = 'wait'; B.elapsed = 0; B.waitHold = 0.72;
      return true;

    case 'amber_ram':
      solveBallisticAi(u, hero, { angles: [36, 44, 30, 52] });
      fireBiome1Projectile(u, { b1Proj: 'sap', b1Scale: 46, dmgMul: 1.32, rad: 92, b1Effect: 'crater' });
      return true;

    case 'honeycomb_barrage':
      cd.barrage = 2;
      solveBallisticAi(u, hero, { angles: [54, 60, 48, 66] });
      fireBiome1Projectile(u, { b1Proj: 'acorn', b1Scale: 54, dmgMul: 1.26, rad: 90, b1Split: true, b1Effect: 'sun_scorch' });
      return true;

    case 'comb_shell':
      solveBallisticAi(u, hero, { angles: [50, 58, 44] });
      fireBiome1Projectile(u, { b1Proj: 'sap', b1Scale: 46, dmgMul: 1.18, rad: 86 });
      return true;

    case 'sunlance_dive':
      cd.dive = 2;
      if (hero) {
        const side = u.x >= hero.x ? 1 : -1;
        const hoverY = (typeof ENEMY_3STATE !== 'undefined' && ENEMY_3STATE[u.type]?.hoverY) || 126;
        const startAlt = u.flyAlt || 0;
        const startY = u.y - hoverY - startAlt;
        const targetX = clamp(hero.x + side * 78, 70, worldW() - 70);
        const targetY = hero.y - 54;
        u._flyRot = 0;
        B.b1Act = { kind: 'wasp_sting', u, target: hero, phase: 'approach', t: 0, startX: u.x, startY, startAlt, hoverY, targetX, targetY, side, hitDone: false };
        B.state = 'b1act'; B.elapsed = 0;
        label(u, '🐝 Sunlance Dive!', '#ffda4a', true);
        return true;
      }
      return false;

    case 'sunlance_bolt':
      solveBallisticAi(u, hero, { angles: [24, 30, 38, 18] });
      fireBiome1Projectile(u, { b1Proj: 'moon', b1Scale: 34, dmgMul: 1.10, rad: 74, b1Effect: 'sun_scorch' });
      return true;

    case 'sandpit_snare':
      cd.snare = 3;
      solveBallisticAi(u, hero, { angles: [40, 48, 34, 56] });
      fireBiome1Projectile(u, { b1Proj: 'acorn', b1Scale: 46, dmgMul: 1.22, rad: 94, b1Effect: 'briar_snare' });
      return true;

    case 'mandible_crush':
      solveBallisticAi(u, hero, { angles: [36, 44, 30] });
      fireBiome1Projectile(u, { b1Proj: 'bramble', b1Scale: 44, dmgMul: 1.36, rad: 88, b1Effect: 'crater' });
      return true;

    case 'sun_hex':
      cd.hex = 3;
      solveBallisticAi(u, hero, { angles: [44, 52, 38, 58] });
      fireBiome1Projectile(u, { b1Proj: 'moon', b1Scale: 44, dmgMul: 1.18, rad: 94, b1Effect: 'sun_hex' });
      return true;

    case 'pollen_orb':
      solveBallisticAi(u, hero, { angles: [38, 46, 32] });
      fireBiome1Projectile(u, { b1Proj: 'sap', b1Scale: 38, dmgMul: 1.12, rad: 82 });
      return true;

    case 'nectar_brew':
      cd.brew = 3;
      {
        const allies = alive().filter(v => v.team === u.team && v.hp > 0).sort((a, b) => (a.hp / a.max) - (b.hp / b.max));
        const ally = allies[0] || u;
        const healAmt = Math.max(22, Math.round(ally.max * 0.16));
        heal(ally, healAmt);
        ally.poison = 0; ally.scorch = 0;
        ally.shield = Math.max(ally.shield || 0, 18);
        u.kick = 0.85;
        burst(ally.x, ally.y - 64, '#ffcf54', 28);
        label(ally, '🍯 Nectar +' + healAmt + '!', '#ffcf54', true);
        chime('shield');
        B.state = 'wait'; B.elapsed = 0; B.waitHold = 0.78;
        return true;
      }

    case 'honey_flask':
      solveBallisticAi(u, hero, { angles: [44, 52, 38] });
      fireBiome1Projectile(u, { b1Proj: 'sap', b1Scale: 40, dmgMul: 1.12, rad: 86, b1Effect: 'sap_zone' });
      return true;

    case 'molten_resin':
      cd.resin = 3;
      solveBallisticAi(u, hero, { angles: [50, 58, 44, 64] });
      fireBiome1Projectile(u, { b1Proj: 'sap', b1Scale: 50, dmgMul: 1.24, rad: 98, b1Effect: 'molten_resin' });
      return true;

    case 'resin_smash':
      solveBallisticAi(u, hero, { angles: [44, 52, 38] });
      fireBiome1Projectile(u, { b1Proj: 'sap', b1Scale: 46, dmgMul: 1.28, rad: 90, b1Effect: 'sun_scorch' });
      return true;

    case 'sonic_chime':
      cd.chime = 3;
      solveBallisticAi(u, hero, { angles: [30, 38, 24, 46] });
      fireBiome1Projectile(u, { b1Proj: 'moon', b1Scale: 42, dmgMul: 1.14, rad: 98, b1Effect: 'sonic_chime' });
      return true;

    case 'cicada_pulse':
      solveBallisticAi(u, hero, { angles: [28, 36, 44] });
      fireBiome1Projectile(u, { b1Proj: 'moon', b1Scale: 36, dmgMul: 1.10, rad: 78 });
      return true;

    case 'solar_rend':
      solveBallisticAi(u, hero, { angles: [34, 42, 28, 50] });
      fireBiome1Projectile(u, { b1Proj: 'sun', b1Scale: 32, dmgMul: 0.7, rad: 70 });
      return true;

    case 'wax_brood':
      cd.brood = 3 + (rand() < 0.5 ? 1 : 0);
      {
        u.kick = 1;
        b2Sfx('summon');
        B.fx.push({ ring: 130, life: 0.6, max: 0.6, x: u.x, y: u.y - 40, col: '#ffd24c', vx: 0, vy: 0 });
        spawnBiome1Summon(u, 45, u.x + u.dir * 95);
        toast('Waxguard Sentinel rallied a Honey Mite!');
        B.state = 'wait'; B.elapsed = 0; B.waitHold = 0.85;
        return true;
      }

    case 'honey_pop':
      solveBallisticAi(u, hero, { angles: [34, 42, 48, 28] });
      fireBiome1Projectile(u, { b1Proj: 'sap', b1Scale: 32, dmgMul: 1.16, rad: 74, b1Effect: 'sun_scorch' });
      return true;
    // ==================== BIOME 4 SKILL EXECUTION (46..59) ====================
    case 'b4_boss_summon':
      cd.summon = (u.hp <= u.max * 0.55) ? 3 : 4;
      {
        const pool = [57, 58]; // Raises Skullmite or drops a Spider Egg Sac!
        const pick = pool[Math.floor(rand() * pool.length)];
        return b4Summon(u, pick);
      }

    case 'b4_boss_tail_whip':
      cd.whip = (u.hp <= u.max * 0.55) ? 2 : 3;
      b4Pose(u, 'attack2');
      chime('boss4_slam');
      solveBallisticAi(u, hero, { angles: [36, 44, 30, 52] });
      fireBiome1Projectile(u, { b1Proj: 'moon', b1Scale: 54, dmgMul: 1.58, rad: 122, b1Effect: 'rune_shatter' });
      return true;

    case 'b4_boss_rune_beam':
      {
        const p2b = u.hp <= u.max * 0.55;
        b4Pose(u, 'attack');
        chime('boss4_cast');
        solveBallisticAi(u, hero, { angles: [40, 48, 34, 54] });
        fireBiome1Projectile(u, { b1Proj: 'moon', b1Scale: 44, count: p2b ? 3 : 2, spread: 0.070, powSpread: 0.045, dmgMul: p2b ? 0.94 : 1.00, rad: 96, b1Effect: 'gravity_hex' });
        return true;
      }

    case 'rune_guard':
      cd.guard = 3;
      u.ironCurl = 2; u.shield = Math.max(u.shield || 0, 26);
      burst(u.x, u.y - 64, '#6ef5ff', 26);
      label(u, '🛡 Rune Guard!', '#6ef5ff', true);
      b2Sfx('rune_ward');
      B.state = 'wait'; B.elapsed = 0; B.waitHold = 0.72;
      return true;

    case 'runestone_bash':
      solveBallisticAi(u, hero, { angles: [36, 44, 30, 52] });
      fireBiome1Projectile(u, { b1Proj: 'acorn', b1Scale: 48, dmgMul: 1.34, rad: 92, b1Effect: 'crater' });
      return true;

    case 'obelisk_barrage':
      cd.barrage = 2;
      solveBallisticAi(u, hero, { angles: [54, 60, 48, 66] });
      fireBiome1Projectile(u, { b1Proj: 'moon', b1Scale: 52, dmgMul: 1.28, rad: 92, b1Split: true, b1Effect: 'rune_shatter' });
      return true;

    case 'obelisk_orb':
      solveBallisticAi(u, hero, { angles: [50, 58, 44] });
      fireBiome1Projectile(u, { b1Proj: 'moon', b1Scale: 44, dmgMul: 1.18, rad: 84 });
      return true;

    case 'bonewing_dive':
      cd.dive = 2;
      if (hero) {
        const side = u.x >= hero.x ? 1 : -1;
        const hoverY = (typeof ENEMY_3STATE !== 'undefined' && ENEMY_3STATE[u.type]?.hoverY) || 126;
        const startAlt = u.flyAlt || 0;
        const startY = u.y - hoverY - startAlt;
        const targetX = clamp(hero.x + side * 78, 70, worldW() - 70);
        const targetY = hero.y - 54;
        u._flyRot = 0;
        B.b1Act = { kind: 'wasp_sting', u, target: hero, phase: 'approach', t: 0, startX: u.x, startY, startAlt, hoverY, targetX, targetY, side, hitDone: false };
        B.state = 'b1act'; B.elapsed = 0;
        label(u, '🦴 Bone Lance Dive!', '#7cf6ff', true);
        return true;
      }
      return false;

    case 'bone_dart':
      solveBallisticAi(u, hero, { angles: [24, 30, 38, 18] });
      fireBiome1Projectile(u, { b1Proj: 'moon', b1Scale: 34, dmgMul: 1.12, rad: 76 });
      return true;

    case 'tomb_gore':
      cd.gore = 2;
      solveBallisticAi(u, hero, { angles: [36, 44, 30, 52] });
      fireBiome1Projectile(u, { b1Proj: 'bramble', b1Scale: 46, dmgMul: 1.40, rad: 92, b1Effect: 'rune_shatter' });
      return true;

    case 'tomb_cleave':
      solveBallisticAi(u, hero, { angles: [40, 48, 34] });
      fireBiome1Projectile(u, { b1Proj: 'bramble', b1Scale: 40, dmgMul: 1.18, rad: 82 });
      return true;

    case 'gravity_hex':
      cd.hex = 3;
      solveBallisticAi(u, hero, { angles: [44, 52, 36, 58] });
      fireBiome1Projectile(u, { b1Proj: 'moon', b1Scale: 44, dmgMul: 1.20, rad: 96, b1Effect: 'gravity_hex' });
      return true;

    case 'totem_bolt':
      solveBallisticAi(u, hero, { angles: [38, 46, 32] });
      fireBiome1Projectile(u, { b1Proj: 'moon', b1Scale: 38, dmgMul: 1.14, rad: 82 });
      return true;

    case 'spirit_mend':
      cd.mend = 3;
      {
        const allies = alive().filter(v => v.team === u.team && v.hp > 0).sort((a, b) => (a.hp / a.max) - (b.hp / b.max));
        const ally = allies[0] || u;
        const healAmt = Math.max(26, Math.round(ally.max * 0.18));
        heal(ally, healAmt);
        ally.poison = 0; ally.scorch = 0;
        ally.shield = Math.max(ally.shield || 0, 22);
        u.kick = 0.85;
        burst(ally.x, ally.y - 64, '#78ffe8', 28);
        label(ally, '🏺 Spirit Mend +' + healAmt + '!', '#78ffe8', true);
        b2Sfx('spirit_mend');
        B.state = 'wait'; B.elapsed = 0; B.waitHold = 0.78;
        return true;
      }

    case 'reliquary_mist':
      solveBallisticAi(u, hero, { angles: [42, 50, 36] });
      fireBiome1Projectile(u, { b1Proj: 'dew', b1Scale: 40, dmgMul: 1.14, rad: 88, b1Effect: 'gravity_hex' });
      return true;

    case 'monolith_slam':
      cd.slam = 3;
      b4Pose(u, 'attack');
      solveBallisticAi(u, hero, { angles: [46, 54, 40, 60] });
      fireBiome1Projectile(u, { b1Proj: 'moon', b1Scale: 52, dmgMul: 1.38, rad: 104, b1Effect: 'rune_zone' });
      return true;

    case 'monolith_hurl':
      b4Pose(u, 'attack');
      solveBallisticAi(u, hero, { angles: [44, 52, 38] });
      fireBiome1Projectile(u, { b1Proj: 'acorn', b1Scale: 48, dmgMul: 1.24, rad: 92, b1Effect: 'crater' });
      return true;

    case 'phantom_wail':
      cd.wisp = 3;
      solveBallisticAi(u, hero, { angles: [30, 38, 24, 46] });
      fireBiome1Projectile(u, { b1Proj: 'moon', b1Scale: 44, dmgMul: 1.16, rad: 98, b1Effect: 'sonic_chime' });
      return true;

    case 'lantern_spark':
      solveBallisticAi(u, hero, { angles: [28, 36, 44] });
      fireBiome1Projectile(u, { b1Proj: 'moon', b1Scale: 36, dmgMul: 1.12, rad: 80 });
      return true;

    case 'lay_spider_egg':
      cd.egg = 3;
      {
        const sx = safeSpawnX(u.x + u.dir * 135, 160, worldW() - 160);
        u.kick = 1;
        const egg = spawnBiome1Summon(u, 58, sx);
        if (egg) {
          egg.at = (u.at || 0) + 12; // Hatches on its very next turn unless destroyed!
        }
        toast('Cryptweaver Spider laid a Spider Egg Sac — destroy it before it hatches!');
        b2Sfx('web_lay');
        B.state = 'wait'; B.elapsed = 0; B.waitHold = 0.85;
        return true;
      }

    case 'crypt_web':
      solveBallisticAi(u, hero, { angles: [40, 48, 34, 54] });
      fireBiome1Projectile(u, { b1Proj: 'spore', b1Scale: 42, dmgMul: 1.18, rad: 90, b1Effect: 'briar_snare' });
      return true;

    case 'raise_skullmites':
      cd.raise = 3;
      {
        const canAdd = Math.max(1, 2 - activeSummonCount(u, 57));
        const toSpawn = Math.min(canAdd, B.turn > 3 ? 2 : 1);
        u.kick = 1;
        for (let k = 0; k < toSpawn; k++) spawnBiome1Summon(u, 57, u.x + u.dir * (95 + k * 75));
        toast('Ossuary Caller raised ' + (toSpawn > 1 ? toSpawn + ' Skullmites!' : 'a Skullmite!'));
        b2Sfx('bones_rise');
        B.state = 'wait'; B.elapsed = 0; B.waitHold = 0.85;
        return true;
      }

    case 'ossuary_ward':
      cd.ward = 3;
      u.kick = 0.85;
      for (let ally of alive()) {
        if (ally.team === u.team && Math.abs(ally.x - u.x) < 580) {
          ally.shield = Math.max(ally.shield || 0, 24);
          burst(ally.x, ally.y - 54, '#8ef6ff', 20);
          label(ally, '🛡 Ossuary Ward!', '#8ef6ff');
        }
      }
      b2Sfx('rune_ward');
      B.state = 'wait'; B.elapsed = 0; B.waitHold = 0.72;
      return true;

    case 'lich_bolt':
      solveBallisticAi(u, hero, { angles: [40, 48, 34] });
      fireBiome1Projectile(u, { b1Proj: 'moon', b1Scale: 40, dmgMul: 1.16, rad: 84 });
      return true;

    case 'skull_snap':
      solveBallisticAi(u, hero, { angles: [34, 42, 48, 28] });
      fireBiome1Projectile(u, { b1Proj: 'bramble', b1Scale: 32, dmgMul: 1.18, rad: 74 });
      return true;

    case 'egg_hatch':
      {
        u._dbgPose = 'attack'; // Show Cracking Open egg sprite!
        u.vibe = 0.45;
        B.b1Act = { kind: 'egg_hatch', u, target: hero, t: 0, dur: 0.82, hatched: false };
        B.state = 'b1act'; B.elapsed = 0;
        burst(u.x, u.y - 38, '#88fff0', 22);
        label(u, '🥚 Cracking Open!', '#88fff0', true);
        b2Sfx('egg_crack');
        return true;
      }

    case 'spiderling_rush':
      if (hero) {
        const side = u.x >= hero.x ? 1 : -1;
        const stopX = clamp(hero.x + side * 56, 60, worldW() - 60);
        const hopBackX = safeSpawnX(clamp(hero.x + side * 145, 90, worldW() - 90), 80, worldW() - 80);
        B.b1Act = { kind: 'spiderling_rush', u, target: hero, phase: 'run', t: 0, startX: u.x, stopX, hopBackX, side, hitDone: false };
        B.state = 'b1act'; B.elapsed = 0;
        label(u, '🕷️ Fang Rush!', '#78ffe8', true);
        return true;
      }
      return false;
  }
  return false;
}

function stepBiome1Act(dt) {
  const act = B.b1Act;
  if (!act || !act.u || act.u.hp <= 0) {
    if (act && act.u) { act.u._curled = false; act.u._jumpY = 0; act.u._flyTilt = false; act.u._flyRot = null; }
    B.b1Act = null; B.state = 'wait'; B.elapsed = 0;
    return;
  }
  const u = act.u;
  act.t += dt;
  if (act.kind.startsWith('b2_')) return stepBiome2Act(act, dt);
  if (act.kind.startsWith('b3_')) return stepBiome3Act(act, dt);
  if (act.kind === 'matriarch') {
    B.watch = (B.watch ?? u.x) + (u.x - (B.watch ?? u.x)) * Math.min(1, dt * 5);
    if (!act.done && act.t >= act.release) { act.done = true; act.fn(); }
    if (act.tick) act.tick(dt);
    if (act.t >= act.dur + 0.1) { B.b1Act = null; B.state = 'wait'; B.elapsed = 0; B.waitHold = 0.45; }
    return;
  }

  if (act.kind === 'sowbug_dash') {
    // Dynamic camera lead + subtle cinematic zoom-in on charge!
    const lead = act.phase === 'charge' ? -act.side * 145 : act.phase === 'retreat' ? act.side * 95 : 0;
    const desiredWatch = clamp(u.x + lead, 180, worldW() - 180);
    B.watch = (B.watch ?? desiredWatch) + (desiredWatch - (B.watch ?? desiredWatch)) * Math.min(1, dt * 9.5);
    if (act.phase === 'windup') {
      u._curlSpin = (u._curlSpin || 0) - act.side * dt * 24;
      B.zoomVel = (B.zoomVel || 0) + 0.08 * dt;
      if (rand() < dt * 34 && typeof spawnSparks === 'function') spawnSparks(u.x, u.y - 24, '#ffd25c', 1, 110);
      if (act.t >= 0.16) { act.phase = 'charge'; act.t = 0; b1Sfx('dash'); }
    } else if (act.phase === 'charge') {
      const spd = 1520;
      const dx = act.stopX - u.x;
      const step = Math.sign(dx) * Math.min(Math.abs(dx), spd * dt);
      u.x = clamp(u.x + step, 34, worldW() - 34);
      u.y = floorAt(u.x);
      u._curlSpin = (u._curlSpin || 0) + Math.sign(step || -act.side) * dt * 30;
      act.trails.push({ x: u.x, y: u.y, life: 0.22, max: 0.22 });
      if (act.trails.length > 10) act.trails.shift();
      if (rand() < dt * 42 && typeof spawnSmoke === 'function') {
        spawnSmoke(u.x, u.y - 10, -Math.sign(step) * 85, -36 - rand() * 24, 15, 'rgba(188,152,96,0.58)', 0.42, 1.5);
      }
      if (rand() < dt * 30 && typeof spawnSparks === 'function') spawnSparks(u.x, u.y - 14, '#ffe082', 2, 160);
      if (Math.abs(act.stopX - u.x) < 12 || act.t > 1.5) {
        if (!act.hitDone && act.target && act.target.hp > 0) {
          act.hitDone = true;
          const defEff = act.target.wither > 0 ? act.target.def * 0.75 : act.target.def;
          const dmg = Math.max(14, Math.round(mitigateDef(u.atk * 1.45, defEff)));
          damage(act.target, dmg, u);
          B.shake = S.fx ? 18 : 0;
          B.zoomVel = (B.zoomVel || 0) + 0.34;
          triggerHitstop(56);
          b1Sfx('dash_hit');
          burst(act.target.x, act.target.y - 44, '#ffd25c', 32);
          B.fx.push({ ring: 102, life: 0.36, max: 0.36, x: act.target.x, y: act.target.y - 44, col: '#ffd25c', vx: 0, vy: 0 });
          const pushX = clamp(act.target.x - act.side * 46, 34, worldW() - 34);
          if (!isLavaAt(pushX)) { act.target.x = pushX; act.target.y = floorAt(pushX); }
          label(act.target, '💥 Rammed!', '#ffd25c', true);
        }
        act.phase = 'retreat'; act.t = 0; b1Sfx('dash');
      }
    } else if (act.phase === 'retreat') {
      const spd = 1160;
      const dx = act.retreatX - u.x;
      const step = Math.sign(dx) * Math.min(Math.abs(dx), spd * dt);
      u.x = clamp(u.x + step, 34, worldW() - 34);
      u.y = floorAt(u.x);
      u._curlSpin = (u._curlSpin || 0) + Math.sign(step || act.side) * dt * 24;
      act.trails.push({ x: u.x, y: u.y, life: 0.18, max: 0.18 });
      if (act.trails.length > 8) act.trails.shift();
      if (rand() < dt * 28 && typeof spawnSmoke === 'function') {
        spawnSmoke(u.x, u.y - 10, -Math.sign(step) * 55, -26, 12, 'rgba(176,144,96,0.45)', 0.38, 1.3);
      }
      if (Math.abs(act.retreatX - u.x) < 12 || act.t > 1.8) {
        u.x = act.retreatX; u.y = floorAt(u.x);
        u._curled = false; u._curlSpin = 0;
        u.dir = act.target && act.target.x >= u.x ? 1 : -1;
        B.b1Act = null; B.state = 'wait'; B.elapsed = 0; B.waitHold = 0.38;
      }
    }
    for (let tr of act.trails) tr.life -= dt;
    act.trails = act.trails.filter(tr => tr.life > 0);
    return;
  }

  // Thornwing Briar Sting: true world-space quadratic Bézier swoop (100% immune to terrain bumps!)
  if (act.kind === 'wasp_sting') {
    const camGoal = act.target ? (u.x * 0.62 + act.target.x * 0.38) : u.x;
    B.watch = (B.watch ?? camGoal) + (camGoal - (B.watch ?? camGoal)) * Math.min(1, dt * 4.2);
    const setWorldPos = (wx, wy, pitchTarget) => {
      u.x = clamp(wx, 44, worldW() - 44);
      u.y = floorAt(u.x);
      // Pin drawn Y (u.y - hoverY - flyAlt) strictly to world-space wy so hills/craters never jitter flight!
      u.flyAlt = (u.y - act.hoverY) - wy;
      u._flyRot = (u._flyRot || 0) + (pitchTarget - (u._flyRot || 0)) * Math.min(1, dt * 11);
    };
    if (act.phase === 'approach') {
      const dist = Math.hypot(act.targetX - act.startX, act.targetY - act.startY);
      const dur = clamp(dist / 820, 0.36, 0.68);
      const p = clamp(act.t / dur, 0, 1);
      const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      const ctrlX = act.startX * 0.42 + act.targetX * 0.58;
      const ctrlY = Math.min(act.startY, act.targetY) - 82;
      const inv = 1 - e;
      const wx = inv * inv * act.startX + 2 * inv * e * ctrlX + e * e * act.targetX;
      const wy = inv * inv * act.startY + 2 * inv * e * ctrlY + e * e * act.targetY;
      // Tangent velocity for natural nose-down dive & banking
      const tvx = 2 * inv * (ctrlX - act.startX) + 2 * e * (act.targetX - ctrlX);
      const tvy = 2 * inv * (ctrlY - act.startY) + 2 * e * (act.targetY - ctrlY);
      const pitch = clamp(Math.atan2(tvy, Math.max(80, Math.abs(tvx))) * 0.42, -0.26, 0.30);
      u.dir = act.targetX >= act.startX ? 1 : -1;
      setWorldPos(wx, wy, pitch);
      if (rand() < dt * 12 && typeof spawnSparks === 'function') spawnSparks(wx, wy - 12, u.type === 49 ? '#d3f6ff' : '#b6ff54', 1, 45);
      if (p >= 1) {
        act.phase = 'strike'; act.t = 0; u.kick = 1;
        u.dir = act.target && act.target.x >= u.x ? 1 : -1;
        if (!act.hitDone && act.target && act.target.hp > 0) {
          act.hitDone = true;
          const defEff = act.target.wither > 0 ? act.target.def * 0.75 : act.target.def;
          const dmg = Math.max(11, Math.round(mitigateDef(u.atk * 1.22, defEff)));
          damage(act.target, dmg, u);
          if (u.type === 49) act.target.wither = Math.max(act.target.wither || 0, 2);
          else {
            act.target.poison = Math.max(act.target.poison || 0, 2);
            act.target.dot = Math.max(act.target.dot || 0, Math.max(7, Math.round(u.atk * 0.18)));
            act.target.scorch = 0;
          }
          B.shake = S.fx ? 11 : 0;
          triggerHitstop(44);
          if (u.type === 49) b2Sfx('bone_hit'); else b1Sfx('sting');
          burst(act.target.x, act.target.y - 56, u.type === 49 ? '#d3f6ff' : '#9cff5c', 26);
          B.fx.push({ ring: 84, life: 0.36, max: 0.36, x: act.target.x, y: act.target.y - 56, col: u.type === 49 ? '#d3f6ff' : '#a8ff5c', vx: 0, vy: 0 });
          label(act.target, u.type === 49 ? '🦴 Bone Lance!' : u.type === 37 ? '☠ Sunlance!' : '☠ Briar Sting!', u.type === 49 ? '#d3f6ff' : u.type === 37 ? '#ffda4a' : '#a8ff64', true);
        }
      }
    } else if (act.phase === 'strike') {
      const p = clamp(act.t / 0.20, 0, 1);
      const lunge = Math.sin(p * Math.PI) * 26;
      const wx = act.targetX - act.side * lunge;
      const wy = act.targetY - Math.sin(p * Math.PI) * 10 - p * 14;
      setWorldPos(wx, wy, 0.24 * (1 - p) - 0.14 * p);
      if (p >= 1) { act.phase = 'return'; act.t = 0; act.retStartX = wx; act.retStartY = wy; }
    } else if (act.phase === 'return') {
      const dist = Math.hypot(act.startX - act.retStartX, act.startY - act.retStartY);
      const dur = clamp(dist / 780, 0.38, 0.70);
      const p = clamp(act.t / dur, 0, 1);
      const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      const ctrlX = act.retStartX * 0.45 + act.startX * 0.55;
      const ctrlY = Math.min(act.retStartY, act.startY) - 96;
      const inv = 1 - e;
      const wx = inv * inv * act.retStartX + 2 * inv * e * ctrlX + e * e * act.startX;
      const wy = inv * inv * act.retStartY + 2 * inv * e * ctrlY + e * e * act.startY;
      const tvx = 2 * inv * (ctrlX - act.retStartX) + 2 * e * (act.startX - ctrlX);
      const tvy = 2 * inv * (ctrlY - act.retStartY) + 2 * e * (act.startY - ctrlY);
      const pitch = clamp(Math.atan2(tvy, Math.max(80, Math.abs(tvx))) * 0.36, -0.26, 0.22);
      u.dir = act.startX >= act.retStartX ? 1 : -1;
      setWorldPos(wx, wy, pitch * (1 - e * 0.7));
      if (p >= 1) {
        u.x = act.startX; u.y = floorAt(u.x); u.flyAlt = act.startAlt; u._flyVx = 0; u._flyRot = null; u._flyTilt = false;
        u.dir = act.target && act.target.x >= u.x ? 1 : -1;
        B.b1Act = null; B.state = 'wait'; B.elapsed = 0; B.waitHold = 0.34;
      }
    }
    return;
  }

  if (act.kind === 'strider_leap') {
    const p = clamp(act.t / act.dur, 0, 1);
    u.x = act.startX + (act.targetX - act.startX) * p;
    u.y = floorAt(u.x);
    u._jumpY = Math.sin(p * Math.PI) * 86;
    if (rand() < dt * 22 && typeof spawnSparks === 'function') spawnSparks(u.x, u.y - u._jumpY - 12, '#7ceeff', 1, 70);
    if (p >= 1) {
      u.x = act.targetX; u.y = floorAt(u.x); u._jumpY = 0;
      const nxt = act.nextIntent;
      B.b1Act = null; B.state = 'ready';
      executeBiome1Skill(u, nxt);
    }
    return;
  }

  if (act.kind === 'boss_summon') {
    B.watch = (u.x + act.sx) * 0.5;
    if (!act.spawned && act.t >= 0.45) {
      act.spawned = true;
      spawnBiome1Summon(u, act.pick, act.sx);
      toast('Mossback summoned ' + species[act.pick][0] + '!');
    }
    if (act.t >= act.dur) {
      B.b1Act = null; B.state = 'wait'; B.elapsed = 0; B.waitHold = 0.55;
    }
    return;
  }
  if (act.kind === 'egg_hatch') {
    B.watch = u.x;
    if (!act.hatched && act.t >= 0.44) {
      act.hatched = true;
      u._dbgPose = 'hit'; // Show Hatched Empty Shell sprite!
      burst(u.x, u.y - 36, '#78ffe8', 32);
      if (typeof spawnSparks === 'function') spawnSparks(u.x, u.y - 42, '#c8fff8', 18, 210);
      const sp = spawnBiome1Summon(u, 59, u.x + u.dir * 26);
      if (sp) {
        sp.at = (u.at || 0) + 1; // Acts immediately right after hatching!
      }
      b2Sfx('web_hit');
    }
    if (act.t >= act.dur) {
      u.hp = 0; // Empty egg shell vanishes cleanly
      u._dbgPose = '';
      B.b1Act = null; B.state = 'wait'; B.elapsed = 0; B.waitHold = 0.35;
    }
    return;
  }

  if (act.kind === 'spiderling_rush') {
    B.watch = u.x;
    if (act.phase === 'run') {
      const spd = 820;
      const dx = act.stopX - u.x;
      const step = Math.sign(dx) * Math.min(Math.abs(dx), spd * dt);
      u.x = clamp(u.x + step, 34, worldW() - 34);
      u.y = floorAt(u.x);
      u.dir = dx >= 0 ? 1 : -1;
      u.moving = 1;
      u._jumpY = Math.abs(Math.sin(act.t * 22)) * 12;
      if (Math.abs(act.stopX - u.x) < 14 || act.t > 1.8) {
        act.phase = 'bite'; act.t = 0; u.kick = 1; u._dbgPose = 'attack'; u._jumpY = 26;
        if (!act.hitDone && act.target && act.target.hp > 0) {
          act.hitDone = true;
          const defEff = act.target.wither > 0 ? act.target.def * 0.75 : act.target.def;
          const dmg = Math.max(12, Math.round(mitigateDef(u.atk * 1.32, defEff)));
          damage(act.target, dmg, u);
          act.target.poison = Math.max(act.target.poison || 0, 2);
          act.target.dot = Math.max(act.target.dot || 0, Math.max(8, Math.round(u.atk * 0.18)));
          B.shake = S.fx ? 12 : 0;
          triggerHitstop(42);
          burst(act.target.x, act.target.y - 44, '#78ffe8', 24);
          label(act.target, '🕷️ Spider Bite −' + dmg, '#78ffe8', true);
          b2Sfx('bone_hit');
        }
      }
    } else if (act.phase === 'bite') {
      u._jumpY = Math.max(0, 26 * (1 - act.t / 0.22));
      if (act.t >= 0.24) { act.phase = 'hop'; act.t = 0; u._dbgPose = ''; }
    } else if (act.phase === 'hop') {
      const p = clamp(act.t / 0.28, 0, 1);
      u.x = act.stopX + (act.hopBackX - act.stopX) * p;
      u.y = floorAt(u.x);
      u._jumpY = Math.sin(p * Math.PI) * 34;
      if (p >= 1) {
        u.x = act.hopBackX; u.y = floorAt(u.x); u._jumpY = 0; u.moving = 0;
        u.dir = act.target && act.target.x >= u.x ? 1 : -1;
        B.b1Act = null; B.state = 'wait'; B.elapsed = 0; B.waitHold = 0.30;
      }
    }
    return;
  }
}

function onBiome1Blast(p) {
  if (!p || !p.b1Effect) return;
  if (p.b1Effect === 'none') return;
  const eff = p.b1Effect, x = p.x, y = p.y, rad = (p.rad || 84) * 1.15;
  if (eff === 'rune_zone') {
    if (!B.sapZones) B.sapZones = [];
    B.sapZones.push({ x, rad: 96, turns: 3, t: 0, team: actor()?.team, rune: true });
    if (B.sapZones.length > 3) B.sapZones.shift();
    burst(x, y, '#6ef2ff', 26);
  }
  if (eff === 'sap_zone' || eff === 'molten_resin') {
    if (!B.sapZones) B.sapZones = [];
    B.sapZones.push({ x, rad: 96, turns: 3, t: 0 });
    if (B.sapZones.length > 3) B.sapZones.shift();
    b1Sfx('sap');
    burst(x, y, '#ffbe32', 26);
    if (typeof spawnSparks === 'function') spawnSparks(x, y - 6, '#ffe26a', 14, 170);
  }
  for (let v of alive()) {
    if (v === actor()) continue;
    const [vcx, vcy] = typeof unitCenter === 'function' ? unitCenter(v) : [v.x, v.y - 46];
    if (Math.hypot(vcx - x, vcy - y) > rad + 26) continue;
    const _srcAtk = actor()?.atk || 26;
    if (eff === 'spore_poison' || eff === 'poison_light') {
      v.poison = Math.max(v.poison || 0, eff === 'spore_poison' ? 3 : 2);
      v.dot = Math.max(v.dot || 0, Math.max(eff === 'spore_poison' ? 10 : 7, Math.round(_srcAtk * (eff === 'spore_poison' ? 0.26 : 0.18))));
      v.scorch = 0;
      label(v, '☠ Poisoned!', '#98ff5c');
    } else if (eff === 'shroom_hex') {
      v.frailty = Math.max(v.frailty || 0, 2); v.frailtyPct = 0.28;
      v.poison = Math.max(v.poison || 0, 2); v.dot = Math.max(v.dot || 0, Math.max(8, Math.round(_srcAtk * 0.20)));
      label(v, '🍄 Shroom Hex!', '#c97cff');
    } else if (eff === 'briar_snare' || eff === 'briar_snare_light') {
      v.snared = Math.max(v.snared || 0, 1);
      v.sp = Math.max(0, (v.sp || 0) - (eff === 'briar_snare' ? 18 : 10));
      v._snareKind = p.b1Proj === 'web' ? 'web' : 'briar';
            label(v, v._snareKind === 'web' ? '🕸️ Web Snare!' : '🌿 Briar Snare!', v._snareKind === 'web' ? '#dff8ff' : '#7dff7a', eff === 'briar_snare');
    } else if (eff === 'moon_dust') {
      v.moonDust = Math.max(v.moonDust || 0, 1);
      label(v, '🦋 Moonscale Dust!', '#c8a6ff');
    } else if (eff === 'dew_splash') {
      if (v.scorch) { v.scorch = 0; v.poison = 0; }
      burst(v.x, v.y - 30, '#7ceeff', 16);
    } else if (eff === 'sun_scorch' || eff === 'sun_hex' || eff === 'molten_resin') {
      // burn damage only ticks while poison is running, so a scorch sets both
      v.poison = Math.max(v.poison || 0, 2); v.scorch = true;
      v.dot = Math.max(v.dot || 0, Math.max(10, Math.round(_srcAtk * (eff === 'sun_hex' ? 0.22 : 0.24))));
      if (eff === 'sun_hex') { v.frailty = Math.max(v.frailty || 0, 2); v.frailtyPct = 0.28; }
      label(v, eff === 'sun_hex' ? '\u2600\uFE0F Sun Hex!' : eff === 'molten_resin' ? '\u{1F525} Molten Resin!' : '\u{1F525} Sun Scorch!', eff === 'sun_hex' ? '#ffe066' : '#ffb838');
    } else if (eff === 'sonic_chime') {
      v.moonDust = Math.max(v.moonDust || 0, 1);
      v.sp = Math.max(0, (v.sp || 0) - 20);
      v.at = (v.at || 0) + 18;
      label(v, '\u{1F514} Sonic Delay!', '#ffdf6e');
    } else if (eff === 'gravity_hex') {
      v.frailty = Math.max(v.frailty || 0, 2); v.frailtyPct = 0.30;
      v.sp = Math.max(0, (v.sp || 0) - 18);
      label(v, '🌀 Gravity Hex!', '#7effe0');
    } else if (eff === 'rune_shatter') {
      v.wither = Math.max(v.wither || 0, 2);
      label(v, '💥 Armor Shatter!', '#68f2ff');
    } else if (eff === 'rune_zone') {
      v.wither = Math.max(v.wither || 0, 2);
      label(v, '🏛️ Rune Rift!', '#6ef2ff');
    }
  }
}

function onBiome1DamageMod(v, d, attacker) {
  if (!v) return d;
  if (v.ironCurl > 0) d *= 0.55;
  if (v.thornGuard > 0) d *= 0.75;
  if (v.dewBubble > 0) {
    v.dewBubble = 0;
    d *= 0.35;
    heal(v, 12);
    v.poison = 0; v.scorch = 0;
    b1Sfx('bubble_pop');
    const [cx, cy] = typeof unitCenter === 'function' ? unitCenter(v) : [v.x, v.y - 60];
    burst(cx, cy, '#7ceeff', 28);
    B.fx.push({ ring: 98, life: 0.38, max: 0.38, x: cx, y: cy, col: '#9ef8ff', vx: 0, vy: 0 });
    label(v, '💧 Bubble Pop! +12', '#7ceeff');
  }
  return d;
}

function onBiome1PostDamage(v, dealt, attacker) {
  if (v && v.thornGuard > 0 && attacker && attacker !== v && attacker.hp > 0 && dealt > 0) {
    const refl = Math.max(4, Math.round(dealt * 0.22));
    damage(attacker, refl, null);
    label(attacker, '🌿 Thorns −' + refl, '#9aff78');
  }
}

function onBiome1TurnStart(u) {
  if (!u) return;
  b3TurnStart(u);
  u._castDelay = 0;
  if (u.hp <= 0) return;
  u._didLeapThisTurn = false;
  u._b1Turns = (u._b1Turns || 0) + 1;
  if (u._b1Cd) {
    for (let k in u._b1Cd) if (u._b1Cd[k] > 0) u._b1Cd[k]--;
  }
  if (u.ironCurl > 0) { u.ironCurl--; if (u.ironCurl <= 0) u._curled = false; }
  if (u.thornGuard > 0) u.thornGuard--;
  if (u.dewBubble > 0) {
    u.dewBubble--;
    if (u.dewBubble <= 0 && u.hp > 0 && u.hp < u.max) {
      b1Sfx('bubble_pop');
      heal(u, 12);
      label(u, '💧 Dew Mist +12', '#7ceeff');
    }
  }
  if (u.elderBark > 0) {
    u.elderBark = 0;
    if ((u.shield || 0) > 0 && u.hp > 0) {
      heal(u, 22);
      label(u, '🌿 Bark Regen +22', '#8effa4');
    }
  }
  if (B.sapZones && B.sapZones.length) {
    if (!u.npc) {
      for (let z of B.sapZones) z.turns--;
      B.sapZones = B.sapZones.filter(z => z.turns > 0);
    }
    const inSap = B.sapZones.find(z => z.team !== u.team && Math.abs(u.x - z.x) < z.rad);
    if (inSap && !ENEMY_3STATE?.[u.type]?.flying) {
      if (inSap.rune) b2Sfx('rune_hit'); else b1Sfx('sap');
      const sapDmg = Math.max(8, Math.round(8 + (stage % 13) * 1.1));
      damage(u, sapDmg, null);
      label(u, (inSap.rune ? '💠 Rune Rift −' : '🍯 Sticky Sap −') + sapDmg, inSap.rune ? '#6ef2ff' : '#ffbe32');
    }
  }
  if (u.npc && isBiome1Ai(u)) biome1TacticalMove(u);
}

function isInSapZone(x) {
  return !!(B && B.sapZones && B.sapZones.some(z => Math.abs(x - z.x) < z.rad)) || (typeof isInMire === 'function' && isInMire(x));
}

function unitAuraMetrics(u) {
  const box = typeof enemy3StateDrawBox === 'function' ? enemy3StateDrawBox(u) : null;
  if (u._curled && box) {
    const bSz = box.h * 0.74;
    return { cx: u.x, cy: u.y - bSz * 0.46, rx: bSz * 0.54, ry: bSz * 0.54 };
  }
  if (box) {
    const cx = u.x;
    const cy = u.y - box.hoverY - box.h * (box.footY - 0.44);
    return { cx, cy, rx: box.w * 0.48, ry: box.h * 0.48 };
  }
  if (heroGrow(u) > 1) return { cx: u.x, cy: u.y - heroTop(u) * 0.49, rx: heroTop(u) * 0.5, ry: heroTop(u) * 0.57 };
  return { cx: u.x, cy: u.y - (u.size || 0.42) * 145, rx: 68, ry: 74 };
}

// One coil of the snare. Its far side is drawn faintly and its near side bright, so it reads as wrapped round
// spider silk: an orb web spread over the body, guy lines pinned to the ground, a few wraps round the legs
function drawWebSnare(u, m, t) {
  const grow = Math.min(1, (t - u._snareAt) / 0.3), R = clamp(m.rx * 1.05, 52, 92) * grow, cx = u.x, cy = Math.min(m.cy + 12, u.y - 34);
  const N = 10, spoke = k => { const a = k * Math.PI * 2 / N + 0.2, r = R * (0.86 + 0.2 * Math.abs(Math.sin(k * 2.7))); return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; };
  ctx.save();
  ctx.lineCap = 'round';
  for (const [wide, col, al] of [[4.2, '#3a4c66', 0.45], [1.7, '#f4fbff', 0.92]]) {
    ctx.lineWidth = wide; ctx.strokeStyle = col; ctx.globalAlpha = al;
    ctx.beginPath();
    for (let k = 0; k < N; k++) { const [x, y] = spoke(k); ctx.moveTo(cx, cy); ctx.lineTo(x, y); }
    for (const f of [0.28, 0.52, 0.76, 0.97]) for (let k = 0; k < N; k++) {
      const [ax, ay] = spoke(k), [bx, by] = spoke(k + 1);
      ctx.moveTo(cx + (ax - cx) * f, cy + (ay - cy) * f);
      ctx.quadraticCurveTo(cx + ((ax + bx) / 2 - cx) * f * 0.78, cy + ((ay + by) / 2 - cy) * f * 0.78, cx + (bx - cx) * f, cy + (by - cy) * f);
    }
    for (const s of [-1, 1]) { const [x, y] = spoke(s < 0 ? 4 : 1); ctx.moveTo(x, y); const gx = clamp(cx + s * R * 1.35, 2, worldW() - 2); ctx.lineTo(gx, floorAt(gx) + 3); }
    for (let k = 0; k < 4; k++) { const y = u.y - 6 - k * 9, w = R * (0.5 - k * 0.04); ctx.moveTo(cx - w, y - 4 + Math.sin(k * 3) * 3); ctx.quadraticCurveTo(cx, y + 9, cx + w, y - 2); }
    ctx.stroke();
  }
  ctx.globalAlpha = 0.6 + 0.4 * Math.sin(t * 4);
  for (let k = 0; k < N; k += 2) { const [x, y] = spoke(k); fxGlint(cx + (x - cx) * 0.76, cy + (y - cy) * 0.76, 6, '#eafcff', t); }
  ctx.restore();
}
function drawSnare(u, m, t) {
  if (u._snareAt == null) u._snareAt = t;
  if (u._snareKind === 'web') return drawWebSnare(u, m, t);
  const grow = Math.min(1, (t - u._snareAt) / 0.45);
  const half = clamp(m.rx * 0.6, 30, 62), tall = clamp(u.y - m.cy, 46, 110) * grow;
  const base = u.y + 2, squeeze = 1 + Math.sin(t * 6) * 0.04;
  ctx.save();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // roots gripping the ground
  ctx.strokeStyle = '#2f5a22';
  for (let k = -3; k <= 3; k++) {
    if (!k) continue;
    ctx.lineWidth = 7 - Math.abs(k);
    ctx.beginPath();
    ctx.moveTo(u.x + k * half * 0.2, base - 8);
    ctx.quadraticCurveTo(u.x + k * half * 0.34, base - 2, u.x + k * half * 0.52 * grow, floorAt(clamp(u.x + k * half * 0.52, 2, worldW() - 2)) + 4);
    ctx.stroke();
  }
  const coil = (phase, front) => {
    ctx.beginPath();
    let drawing = false;
    for (let i = 0; i <= 44; i++) {
      const f = i / 44, a = f * Math.PI * 3.4 + phase + t * 0.6;
      const near = Math.sin(a) > 0;
      if (near !== front) { drawing = false; continue; }
      const x = u.x + Math.cos(a) * half * squeeze * (1 - f * 0.22), y = base - f * tall + Math.sin(a) * 7;
      if (drawing) ctx.lineTo(x, y); else { ctx.moveTo(x, y); drawing = true; }
    }
  };
  for (const phase of [0, Math.PI]) {
    ctx.globalAlpha = 0.55; ctx.strokeStyle = '#24461c'; ctx.lineWidth = 5; coil(phase, false); ctx.stroke();
    ctx.globalAlpha = 1; ctx.strokeStyle = '#1d3a14'; ctx.lineWidth = 10; coil(phase, true); ctx.stroke();
    ctx.strokeStyle = '#4f9a34'; ctx.lineWidth = 6; coil(phase, true); ctx.stroke();
    ctx.strokeStyle = '#b6f57a'; ctx.lineWidth = 1.8; coil(phase, true); ctx.stroke();
    // thorns and leaves along the near side
    for (let i = 3; i <= 44; i += 5) {
      const f = i / 44, a = f * Math.PI * 3.4 + phase + t * 0.6;
      if (Math.sin(a) <= 0.15) continue;
      const x = u.x + Math.cos(a) * half * squeeze * (1 - f * 0.22), y = base - f * tall + Math.sin(a) * 7;
      ctx.fillStyle = '#e9dca0';
      ctx.beginPath(); ctx.moveTo(x - 4, y); ctx.lineTo(x + (i % 2 ? 3 : -3), y - 11); ctx.lineTo(x + 4, y); ctx.fill();
      if (i % 10 === 3) {
        ctx.fillStyle = '#7fd24c';
        ctx.beginPath(); ctx.ellipse(x + (Math.cos(a) > 0 ? 9 : -9), y - 2, 9, 4.2, Math.cos(a) > 0 ? -0.6 : 0.6, 0, Math.PI * 2); ctx.fill();
      }
    }
  }
  ctx.restore();
  light(u.x, base - tall * 0.45, half * 1.5, '#7dff7a33');
}

function drawBiome1Overlay(t) {
  // 1. Soft-blended organic Sticky Sap Puddles (no hard borders!)
  if (B.sapZones && B.sapZones.length) {
    for (let z of B.sapZones) {
      if (z.rune) { drawB4Rift(z, t); continue; }
      if (B.biomeIdx === 2) { drawB3Goo(z, t); continue; }
      ctx.save();
      // Soft feathered amber glow pool melting into the terrain contour
      for (let pass = 0; pass < 2; pass++) {
        const wSpan = pass === 0 ? z.rad * 1.12 : z.rad * 0.84;
        const thick = pass === 0 ? 15 : 8;
        ctx.beginPath();
        for (let sx = z.x - wSpan; sx <= z.x + wSpan; sx += 8) {
          const gy = floorAt(clamp(sx, 2, worldW() - 2));
          const uFrac = (sx - z.x) / wSpan;
          const dome = Math.pow(Math.max(0, 1 - uFrac * uFrac), 1.35);
          if (sx === z.x - wSpan) ctx.moveTo(sx, gy + 4);
          else ctx.lineTo(sx, gy - dome * thick + sin(sx * 0.08 + t * 2.4) * 1.2 * dome);
        }
        for (let sx = z.x + wSpan; sx >= z.x - wSpan; sx -= 8) {
          const gy = floorAt(clamp(sx, 2, worldW() - 2));
          const uFrac = (sx - z.x) / wSpan;
          const dome = Math.pow(Math.max(0, 1 - uFrac * uFrac), 1.1);
          ctx.lineTo(sx, gy + 4 + dome * 12);
        }
        ctx.closePath();
        const midY = floorAt(clamp(z.x, 2, worldW() - 2));
        const g = ctx.createLinearGradient(0, midY - thick, 0, midY + 18);
        if (pass === 0) {
          g.addColorStop(0, 'rgba(255, 188, 42, 0.56)');
          g.addColorStop(0.55, 'rgba(218, 128, 18, 0.44)');
          g.addColorStop(1, 'rgba(150, 76, 10, 0)');
        } else {
          g.addColorStop(0, 'rgba(255, 232, 118, 0.52)');
          g.addColorStop(0.6, 'rgba(248, 174, 34, 0.34)');
          g.addColorStop(1, 'rgba(200, 118, 18, 0)');
        }
        ctx.fillStyle = g;
        ctx.fill();
      }
      // Rising sticky amber bubbles & goo threads
      for (let k = 0; k < 4; k++) {
        const phase = (t * 0.9 + k * 0.27) % 1;
        const bx = z.x + sin(k * 2.7 + z.x * 0.02) * z.rad * 0.62;
        const gy = floorAt(clamp(bx, 2, worldW() - 2));
        const br = 2.5 + sin(phase * Math.PI) * 3.8;
        ctx.globalAlpha = sin(phase * Math.PI) * 0.85;
        fxBubble(bx, gy - 2 - phase * 11, br * 1.15, '#ffd24a');
      }
      ctx.restore();
    }
  }

  // 2. Sowbug Rolling Dash speed-lines & motion afterimages
  if (B.b1Act && B.b1Act.kind === 'sowbug_dash' && B.b1Act.trails) {
    const a = B.b1Act;
    ctx.save();
    for (let tr of a.trails) {
      const al = clamp(tr.life / tr.max, 0, 1) * 0.42;
      ctx.globalAlpha = al;
      ctx.strokeStyle = '#ffd978'; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(tr.x, tr.y - 38);
      ctx.lineTo(tr.x + a.side * (a.phase === 'charge' ? 54 : -42), tr.y - 38);
      ctx.stroke();
      fxDot(tr.x, tr.y - 36, 30 * al * 2, 22 * al * 2, '#e6b86a');
    }
    ctx.restore();
  }

  // 3. Boss Summon Circle
  if (B.b1Act && B.b1Act.kind === 'boss_summon') {
    const a = B.b1Act, gy = floorAt(a.sx), p = clamp(a.t / a.dur, 0, 1);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const r = 46 + sin(p * Math.PI) * 34;
    ctx.strokeStyle = '#9cff78'; ctx.lineWidth = 3.2;
    fxRing(a.sx, gy - 2, r, r * 0.28, 0);
    light(a.sx, gy - 26, r * 1.4, '#8eff7866');
    ctx.restore();
  }

  // 4. Per-unit Biome 1 auras sized accurately to each sprite's silhouette!
  for (let u of alive()) {
    const m = unitAuraMetrics(u);

    // Dewdrop Bubble: full-body iridescent water-soap sphere with delicate curved crescent reflection
    if (u.dewBubble > 0) {
      ctx.save();
      const R = Math.max(m.rx, m.ry) * 1.12;
      const wobX = 1 + sin(t * 3.8 + u.i) * 0.025;
      const wobY = 1 - sin(t * 3.8 + u.i) * 0.022;
      ctx.translate(m.cx, m.cy);
      ctx.scale(wobX, wobY);
      const g = ctx.createRadialGradient(-R * 0.22, -R * 0.22, R * 0.12, 0, 0, R);
      g.addColorStop(0, 'rgba(215, 252, 255, 0.08)');
      g.addColorStop(0.68, 'rgba(92, 228, 255, 0.12)');
      g.addColorStop(0.90, 'rgba(130, 246, 255, 0.36)');
      g.addColorStop(1, 'rgba(210, 252, 255, 0.68)');
      ctx.fillStyle = g;
      fxDisc(0, 0, R);
      // Subtle iridescent outer rim
      ctx.strokeStyle = 'rgba(176, 248, 255, 0.72)'; ctx.lineWidth = 2.0; ctx.stroke();
      // Delicate curved specular highlight arc (upper-left)
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)'; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
      fxArc(0, 0, R * 0.84, -2.55, -1.85);
      ctx.strokeStyle = 'rgba(200, 255, 255, 0.42)'; ctx.lineWidth = 1.8;
      fxArc(0, 0, R * 0.88, 0.45, 0.95);
      // Tiny rising micro-bubbles around rim
      for (let k = 0; k < 3; k++) {
        const ba = t * 1.3 + k * 2.1;
        const bx = cos(ba) * R * 0.96, by = sin(ba) * R * 0.96;
        fxBubble(bx, by, 4.6, '#bff6ff');
      }
      ctx.restore();
    }

    // Thorn Guard: properly-sized emerald-gold thorny vine shield ring fitting the beetle!
    if (u.thornGuard > 0 && u.type !== 34) { // the Matriarch wears her own honeycomb ward instead
      ctx.save();
      const rx = m.rx * 1.14, ry = m.ry * 1.06;
      ctx.translate(m.cx, m.cy);
      // Soft inner protective emerald wash
      const tg = ctx.createRadialGradient(0, 0, rx * 0.35, 0, 0, rx * 1.05);
      tg.addColorStop(0, 'rgba(130, 255, 110, 0)');
      tg.addColorStop(0.75, 'rgba(110, 238, 100, 0.14)');
      tg.addColorStop(1, 'rgba(166, 255, 128, 0.42)');
      ctx.fillStyle = tg;
      ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
      // Rotating thorny vine ring with outward spikes
      ctx.strokeStyle = 'rgba(154, 255, 116, 0.82)'; ctx.lineWidth = 2.6;
      fxRing(0, 0, rx, ry, 0);
      const spikes = 10;
      ctx.fillStyle = '#c8ff8c';
      for (let s = 0; s < spikes; s++) {
        const a = t * 0.9 + (s / spikes) * Math.PI * 2;
        const px = cos(a) * rx, py = sin(a) * ry;
        const nx = cos(a), ny = sin(a);
        ctx.beginPath();
        ctx.moveTo(px - ny * 4, py + nx * 4);
        ctx.lineTo(px + nx * 13, py + ny * 13);
        ctx.lineTo(px + ny * 4, py - nx * 4);
        ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    }

    // Iron Curl: warm golden-runic armored shimmer centered EXACTLY on the curled ball!
    if (u.ironCurl > 0 && u._curled) {
      ctx.save();
      const R = m.rx * 1.04;
      ctx.translate(m.cx, m.cy);
      ctx.strokeStyle = 'rgba(255, 218, 118, 0.78)'; ctx.lineWidth = 2.8;
      fxRing(0, 0, R);
      ctx.strokeStyle = 'rgba(140, 232, 255, 0.45)'; ctx.lineWidth = 1.6;
      ctx.setLineDash([8, 6]);
      fxArc(0, 0, R + 5, -t * 1.4, -t * 1.4 + Math.PI * 2);
      ctx.restore();
    }

    // Snared: thorned vines break out of the ground and coil up round the body
    if (u.snared > 0) drawSnare(u, m, t);
    else u._snareAt = null;

    // Moonscale Dust shimmering lavender motes
    if (u.moonDust > 0) {
      ctx.save();
      for (let k = 0; k < 5; k++) {
        const a = t * 3.4 + k * 1.25;
        fxDot(m.cx + cos(a) * 38, m.cy - 18 + sin(a * 1.3) * 20, 3.6, 3.6, k % 2 ? '#e6d2ff' : '#b288ff');
      }
      ctx.restore();
    }
  }
}
