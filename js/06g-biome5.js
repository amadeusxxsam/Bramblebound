/* Bramblebound 0.9 - Biome 5, the frost heights: what its creatures do, their shots, sounds and lights.
   Same way of working as 06e-ruins.js: a plan, a start, a step and hooks at the end. */

function isB5(u) { return !!(u && u.type >= 60 && u.type <= 72); }

/* ---------- Shots ---------- */
// col drives tail, glow and impact. spin: tumbles; otherwise it flies point first. size: drawn against the shot's own scale
const B5_SHOTS = {
  needle:   { col: '#a9dcc0', fire: 'pine_fire',   hit: 'pine_hit',   size: 1.9 },
  barrel:   { col: '#9fdcff', fire: 'barrel_fire', hit: 'barrel_hit', size: 1.7, spin: 6 },
  snowball: { col: '#dff4ff', fire: 'snow_fire',   hit: 'snow_hit',   size: 1.1, spin: 9 },
  bigball:  { col: '#cfeeff', fire: 'snow_fire',   hit: 'snow_crash', size: 1.8, spin: 7 },
  boulder:  { col: '#7fe6f2', fire: 'ice_fire',    hit: 'ice_crash',  size: 1.6, spin: 5 },
  crystal:  { col: '#8fe9ff', fire: 'ice_fire',    hit: 'ice_hit',    size: 1.7 },
  frost:    { col: '#c6f0ff', fire: 'breath',      hit: 'snow_hit',   size: 2.1 },
  steam:    { col: '#aef0ea', fire: 'steam_fire',  hit: 'steam_hit',  size: 2.0 },
  wave:     { col: '#b8f6ea', fire: 'toll',        hit: 'toll_hit',   size: 2.4 },
  orb:      { col: '#8feaff', fire: 'snow_fire',   hit: 'ice_crash',  size: 1.5, spin: 8, art: 'snowball' }
};
const B5_ART = Object.fromEntries(['needle', 'barrel', 'snowball', 'bigball', 'boulder', 'crystal', 'frost', 'steam', 'wave'].map(n => [n, imageOf('images/projectiles/b5-' + n + '.webp?v=atlas193')]));

function drawBiome5Shot(p, ang) {
  if (!p.b5) return false;
  const kind = p.b1Proj, look = B5_SHOTS[kind], im = B.isNight && /^(barrel|snowball|bigball|boulder)$/.test(kind) ? nightArt(B5_ART[kind]) : B5_ART[look.art || kind], sc = p.b1Scale || 40, col = p.tail || look.col;
  light(p.x, p.y, sc * 1.7, col + (B.isNight && look.spin && kind !== 'orb' ? '2a' : '66'));
  if (!im?.complete || !im.naturalWidth) { fxDot(p.x, p.y, sc * .3, sc * .3, col); return true; }
  const big = sc * look.size, k = big / Math.max(im.naturalWidth, im.naturalHeight), w = im.naturalWidth * k, h = im.naturalHeight * k;
  ctx.save(); ctx.translate(p.x, p.y); ctx.imageSmoothingEnabled = true;
  if (kind === 'orb') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .75; fxDot(0, 0, sc * .95, sc * .95, '#49c9f2'); ctx.globalAlpha = .5; fxDot(-p.vx * .03, -p.vy * .03, sc * .7, sc * .7, col); ctx.restore(); }
  if (look.spin) ctx.rotate((p.age || 0) * (p.vx >= 0 ? look.spin : -look.spin));
  else { ctx.rotate(ang); if (p.vx < 0) ctx.scale(1, -1); if (kind === 'frost' || kind === 'steam') { const q = 1 + .06 * Math.sin(time * 17); ctx.scale(q, 2 - q); } }
  ctx.drawImage(im, -w / 2, -h / 2, w, h);
  ctx.restore();
  return true;
}

function onBiome5Blast(p) {
  const look = B5_SHOTS[p.b1Proj], col = p.tail || look.col, { x, y } = p, src = actor();
  b2Sfx(look.hit);
  const steam = p.b1Proj === 'steam', near = src && enemies(src).find(v => distToUnitBody(v, x, y) <= (p.rad || 80) + 40);
  frostHit(x, y, Math.sign(p.vx) * .7, clamp((p.rad || 80) / 88, .6, 1.3), steam ? 'steam' : 'snow', near); burst(x, y, steam ? '#e4f4f0' : '#d6eefc', 7);
  if (steam) fogAdd(x, p.b5Effect === 'dazzle' ? 200 : 140, p.b5Effect === 'dazzle' ? 2 : 1); // it hangs where it burst
  if (S.fx) for (let k = 0; k < 5; k++) spawnSmoke(x + (rand() - .5) * 50, y - 8 - rand() * 20, (rand() - .5) * 90, -24 - rand() * 40, 13 + rand() * 9, p.b1Proj === 'steam' ? 'rgba(214,244,240,.5)' : 'rgba(232,244,252,.5)', .7, 1.9);
  if (!p.b5Effect || !src) return;
  for (const v of enemies(src)) if (distToUnitBody(v, x, y) <= (p.rad || 80) + 40) b5Effect(v, p.b5Effect, src);
}
function b5Effect(v, eff, src) {
  if (v.hp <= 0) return;
  if (eff === 'chill') { v.sp = Math.max(0, (v.sp || 0) - 14); label(v, '❄ Chilled!', '#a8e8ff'); }
  else if (eff === 'dazzle') { v.moonDust = Math.max(v.moonDust || 0, 1); label(v, 'Snow-blind!', '#e4f6ff'); }
  else if (eff === 'toll') { v.sp = Math.max(0, (v.sp || 0) - 18); v.at = (v.at || 0) + 18; label(v, '🔔 Numbed!', '#b8f6ea'); }
  else if (eff === 'scald') { v.poison = Math.max(v.poison || 0, 2); v.scorch = true; v.dot = Math.max(v.dot || 0, Math.max(10, Math.round(src.atk * .22))); label(v, 'Scalded!', '#ffc48a'); }
  else if (eff === 'crack') { v.wither = Math.max(v.wither || 0, 2); label(v, 'Armour cracked!', '#8fe9ff'); }
}

/* ---------- Sounds: ice, packed snow, old wood, a cold bell, and something under the ground ---------- */
Object.assign(B2_SFX, {
  pine_fire: [['n', 'highpass', 5200, 2600, .07, .18], ['n', 'highpass', 5600, 2800, .06, .15, .07], ['n', 'highpass', 6000, 3000, .06, .13, .14], ['t', 'triangle', 620, 300, .1, .08]],
  pine_hit: [['t', 'triangle', 760, 260, .06, .16], ['n', 'bandpass', 2600, 1200, .09, .16]],
  barrel_fire: [['t', 'triangle', 210, 130, .14, .2], ['n', 'bandpass', 420, 1200, .22, .16], ['t', 'sine', 120, 210, .2, .12, .04]],
  barrel_hit: [['t', 'triangle', 190, 70, .16, .28], ['n', 'bandpass', 1500, 380, .2, .32], ['n', 'lowpass', 2400, 200, .4, .26, .05], ['t', 'triangle', 2300, 1700, .1, .08, .1], ['t', 'triangle', 2900, 2300, .1, .07, .2]],
  snow_fire: [['n', 'bandpass', 380, 1300, .2, .22], ['t', 'sine', 190, 320, .13, .09]],
  snow_hit: [['n', 'lowpass', 2100, 260, .22, .34], ['t', 'sine', 150, 62, .16, .18]],
  snow_crash: [['n', 'lowpass', 1500, 90, .5, .42], ['t', 'sine', 96, 36, .42, .32], ['n', 'bandpass', 2600, 900, .2, .14, .06]],
  ice_fire: [['t', 'triangle', 1480, 2200, .16, .08], ['t', 'sine', 740, 1110, .18, .09], ['n', 'highpass', 5200, 8200, .14, .1]],
  ice_hit: [['t', 'triangle', 2600, 1900, .11, .13], ['t', 'triangle', 3300, 2600, .12, .1, .05], ['n', 'highpass', 6400, 3000, .12, .16]],
  ice_crash: [['t', 'triangle', 2100, 1300, .14, .14], ['t', 'triangle', 3000, 2300, .16, .11, .06], ['t', 'triangle', 2500, 1900, .16, .1, .15], ['n', 'highpass', 5200, 1800, .32, .22], ['t', 'sine', 104, 38, .36, .32], ['n', 'lowpass', 900, 90, .36, .26]],
  breath: [['n', 'bandpass', 500, 2600, .5, .26], ['t', 'sine', 130, 82, .42, .14]],
  steam_fire: [['n', 'highpass', 1800, 6200, .5, .2], ['n', 'lowpass', 500, 1500, .36, .2], ['t', 'sine', 90, 160, .3, .14]],
  steam_hit: [['n', 'highpass', 5200, 1500, .6, .2], ['n', 'lowpass', 900, 200, .4, .22]],
  toll: [['t', 'sine', 523, 520, 1.4, .13], ['t', 'sine', 1247, 1240, 1.1, .07], ['t', 'sine', 1568, 1560, .8, .05], ['t', 'triangle', 262, 260, 1.5, .08], ['n', 'highpass', 4200, 2600, .05, .16]],
  toll_hit: [['t', 'sine', 392, 388, .8, .12], ['t', 'sine', 934, 926, .6, .07], ['n', 'bandpass', 1800, 700, .2, .1]],
  frost_ward: [['t', 'sine', 784, 784, .5, .07], ['t', 'sine', 1175, 1175, .5, .06, .08], ['t', 'sine', 1568, 1568, .55, .05, .16], ['n', 'highpass', 6500, 9500, .5, .06, .06]],
  sled: [['n', 'bandpass', 700, 2600, .6, .26], ['t', 'triangle', 110, 170, .4, .1]],
  hoof: [['t', 'sine', 88, 42, .13, .28], ['n', 'lowpass', 700, 140, .1, .2]],
  owl: [['t', 'sine', 392, 349, .28, .13], ['t', 'sine', 392, 330, .42, .13, .34], ['n', 'bandpass', 300, 900, .6, .1, .2]],
  shards: [['t', 'triangle', 2700, 3400, .09, .1], ['t', 'triangle', 3100, 3900, .09, .09, .06], ['t', 'triangle', 3500, 4300, .1, .08, .12], ['n', 'highpass', 6000, 9000, .2, .08]],
  dig: [['n', 'lowpass', 700, 130, .5, .34], ['t', 'sine', 70, 46, .5, .22], ['n', 'bandpass', 1300, 500, .2, .16, .1]],
  tunnel: [['n', 'lowpass', 190, 260, .7, .4], ['t', 'sine', 44, 56, .7, .3]],
  erupt: [['n', 'lowpass', 2200, 80, .7, .48], ['t', 'sine', 120, 30, .6, .42], ['n', 'highpass', 4600, 1500, .3, .16, .05], ['t', 'triangle', 2300, 1500, .16, .1, .1]],
  bore_cast: [['n', 'bandpass', 260, 2800, .4, .26], ['t', 'sawtooth', 74, 168, .34, .09], ['t', 'sine', 620, 1240, .4, .09]],
  bore_roar: [['t', 'sawtooth', 92, 52, 1.1, .13], ['t', 'sawtooth', 97, 55, 1.1, .11, .03], ['n', 'bandpass', 420, 190, 1.1, .34], ['t', 'triangle', 310, 120, .8, .08, .1]],
  snow_rise: [['n', 'lowpass', 300, 1500, .5, .26], ['t', 'triangle', 330, 494, .16, .09, .2], ['t', 'triangle', 311, 466, .2, .09, .36]]
});

/* ---------- Scenery ---------- */
const R5_SLOT = { crystal: 0, lantern: 1, pine: 2, bells: 3, snowman: 4, boulder: 5, cairn: 6, stump: 7 };
const r5Props = slot => !B || B.biomeIdx !== 4 || !B.propLayout ? [] : B.propLayout.filter(o => o.slot === slot && !o.uprooted && !o.fall);

/* ---------- Planning ---------- */
function b5Plan(u) {
  const cd = (u._b1Cd ??= {}), hero = closest(u), hp = u.hp / Math.max(1, u.max), ready = k => (cd[k] || 0) <= 0;
  const free = !(u.snared > 0), allies = alive().filter(v => v.team === u.team);
  let b1Skill, txt, col = '#a8e8ff', kind = 'attack', slot = 'attack';
  const pick = (s, t, k = 'attack', c) => { b1Skill = 'b5_' + s; txt = t; kind = k; if (c) col = c; };
  switch (u.type) {
    case 60: {
      const low = u.hp <= u.max * .58, men = activeSummonCount(u, 72);
      if (ready('men') && B.turn >= 2 && men < (low ? 2 : 1)) pick('men', '⛄ SNOW WAKES', 'ult', '#dff4ff');
      else if (ready('dive') && free) { pick('dive', '🕳 BURROW HUNT', 'ult', '#8feaff'); slot = 'attack2'; }
      else pick('orb', low ? '❄ RIME STORM' : '❄ RIME ORB', 'heavy', '#8feaff');
      break;
    }
    case 61: ready('guard') && hp < .86 ? pick('quillguard', '🛡 PINECONE CURL', 'buff', '#c9e8b4') : ready('burst') ? pick('burst', '🌲 QUILL STORM', 'heavy', '#a9dcc0') : pick('quills', '🌲 PINE QUILLS', 'attack', '#a9dcc0'); break;
    case 62: ready('sled') && free ? pick('sled', '🛷 SLED RAM', 'heavy', '#ffc98a') : pick('barrel', '🛢 FROZEN BARREL', 'heavy', '#9fdcff'); break;
    case 63: ready('swoop') ? pick('swoop', '🦉 SILENT SWOOP', 'heavy', '#ffd48a') : ready('dust') ? pick('dust', '❄ WING BLIZZARD', 'heavy', '#e4f6ff') : pick('feather', '❄ FROST FEATHERS'); break;
    case 64: ready('push') && free ? pick('push', '⚪ SNOWBALL PUSH', 'heavy', '#dff4ff') : ready('ball') ? pick('ball', '⚪ GREAT SNOWBALL', 'heavy', '#dff4ff') : pick('toss', '⚪ PACKED SNOW'); break;
    case 65: ready('leap') && free ? pick('leap', '⚔ GLASS LEAP', 'ult', '#8fe9ff') : pick('cuts', '⚔ GLASS SHARDS', 'heavy', '#8fe9ff'); break;
    case 66: ready('roll') && free ? pick('roll', '🧊 ICE BALL ROLL', 'heavy', '#7fe6f2') : ready('shell') && hp < .8 ? pick('shell', '🛡 DEEP FREEZE', 'buff', '#bff2ff') : pick('breath', '❄ FROST BREATH', 'heavy', '#c6f0ff'); break;
    case 67: ready('ward') && (allies.length > 1 || hp < .7) ? pick('ward', '🛡 BELL OF FROST', 'buff', '#b8f6ea') : pick('toll', '🔔 COLD TOLL', 'heavy', '#b8f6ea'); break;
    case 68: ready('veil') ? pick('veil', '♨ BLINDING STEAM', 'heavy', '#d8fbf6') : pick('scald', '♨ SCALDING VENT', 'heavy', '#ffc48a'); break;
    case 69: ready('veil') ? pick('aurora', '✦ AURORA FLARE', 'heavy', '#c9b8ff') : pick('prism', '✦ PRISM SPLIT', 'heavy', '#9df5d8'); break;
    case 70: ready('dig') && free ? pick('dig', '🕳 UNDER THE SNOW', 'ult', '#ffcf7a') : pick('ice', '🧊 ICE LUMP', 'attack', '#7fe6f2'); break;
    case 71: ready('charge') && free ? pick('charge', '🦌 ANTLER CHARGE', 'ult', '#8fe9ff') : pick('hurl', '🧊 BOULDER HURL', 'heavy', '#7fe6f2'); break;
    default: snowPlan(u, pick, ready, hero, free);
  }
  u._castSlot = slot;
  B.aiIntent = { chosen: -1, b1Skill, kind, txt, col, t: 0 };
  chime('telegraph');
}

/* ---------- Starting a skill ---------- */
function b5Fire(u, hero, kind, cfg, angles, opts) {
  solveBallisticAi(u, hero, { angles, ...opts });
  const wait = (u._castDelay || 0) * 1000, from = B.shots.length;
  fireBiome1Projectile(u, { b1Proj: kind, b5: true, tail: B5_SHOTS[kind].col, ...(opts?.ignoreWind ? { ignoreWind: true } : {}), ...cfg });
  if (cfg.tails) B.shots.slice(from).forEach((p, i) => p.tail = cfg.tails[i % cfg.tails.length]);
  if (wait && S.fx) setTimeout(() => b2Sfx(B5_SHOTS[kind].fire), wait); else b2Sfx(B5_SHOTS[kind].fire);
  return true;
}
// Rimebore's recorded voice, started so that its loudest moment meets the picture; until the recordings are here the built tones play
const b5Voice = (ev, from, alt) => { if (S.volume && !playSfxFile(ev, .55, from)) b2Sfx(alt); };
function b5BossPose(u) { b5Voice('boss5_cast', .3, 'bore_cast'); u._castSlot = 'attack'; u._bossAnimT = .001; u._bossAnimDur = 25 / 15; u._castDelay = 1; u._castMirror = 0; }
const b5Calm = (u, hold) => { u.kick = 1; B.state = 'wait'; B.elapsed = 0; B.waitHold = hold; return true; };
const b5X = x => clamp(x, 80, worldW() - 80);

function b5Exec(u, intent) {
  const hero = closest(u), cd = (u._b1Cd ??= {}), sk = intent.b1Skill.slice(3);
  if (!hero) return false;
  u.dir = hero.x >= u.x ? 1 : -1;
  const side = u.x >= hero.x ? 1 : -1;
  const start = a => { B.b1Act = { u, target: hero, t: 0, phase: 'ready', startX: u.x, side, ...a }; B.state = 'b1act'; B.elapsed = 0; return true; };
  const say = (m, c) => label(u, m, c, true);
  const rush = o => { say(o.name, o.col); b2Sfx(o.sfx); return start({ kind: 'b5_rush', o, stopX: b5X(hero.x + side * (o.sled ? enemy3StateDrawBox(u).w * .4 + 34 : o.ball ? enemy3StateDrawBox(u).w * .34 + 30 : o.curl ? enemy3StateDrawBox(u).h * .33 + 26 : o.gap)), backX: safeSpawnX(b5X(u.x + side * 40), 90, worldW() - 90) }); };
  switch (sk) {
    case 'quills': return b5Fire(u, hero, 'needle', { count: 3, delay: .09, spread: .055, b1Scale: 40, dmgMul: .43, rad: 54 }, [34, 42, 26, 50]);
    case 'burst': cd.burst = 3; return b5Fire(u, hero, 'needle', { count: 6, delay: .07, spread: .05, powSpread: .05, b1Scale: 42, dmgMul: .32, rad: 56 }, [48, 56, 40, 62]);
    case 'quillguard':
      cd.guard = 4; u.thornGuard = 2; u.shield = Math.max(u.shield || 0, Math.round(u.max * .12));
      b2Sfx('pine_fire'); burst(u.x, u.y - 50, '#a9dcc0', 24); say('🛡 Pinecone Curl!', '#c9e8b4'); return b5Calm(u, .75);
    case 'barrel': return b5Fire(u, hero, 'barrel', { b1Scale: 46, dmgMul: 1.26, rad: 98, b5Effect: 'chill' }, [46, 54, 38, 60]);
    case 'sled': cd.sled = 3; return rush({ name: '🛷 Sled Ram!', col: '#ffc98a', sfx: 'sled', sled: true, speed: 1450, gap: 92, mul: 1.32, knock: 80 });
    case 'swoop': {
      cd.swoop = 3;
      const hoverY = ENEMY_3STATE[u.type].hoverY || 126, startAlt = u.flyAlt || 0;
      u._flyRot = 0; b2Sfx('owl'); say('🦉 Silent Swoop!', '#ffd48a');
      B.b1Act = { kind: 'wasp_sting', u, target: hero, phase: 'approach', t: 0, startX: u.x, startY: u.y - hoverY - startAlt, startAlt, hoverY, targetX: clamp(hero.x + side * 78, 70, worldW() - 70), targetY: unitCenter(hero)[1], side, hitDone: false };
      B.state = 'b1act'; B.elapsed = 0; return true;
    }
    case 'dust': cd.dust = 4; return b5Fire(u, hero, 'frost', { b1Scale: 46, dmgMul: .9, rad: 100, b5Effect: 'dazzle' }, [34, 42, 26, 50]);
    case 'feather': return b5Fire(u, hero, 'crystal', { count: 2, delay: .16, spread: .05, b1Scale: 32, dmgMul: .62, rad: 56 }, [26, 34, 18, 42]);
    case 'push': cd.push = 3; return rush({ name: '⚪ Snowball Push!', col: '#dff4ff', sfx: 'snow_crash', speed: 1080, ball: true, mul: 1.3, knock: 120, chill: true });
    case 'ball': cd.ball = 2; return b5Fire(u, hero, 'bigball', { b1Scale: 54, dmgMul: 1.4, rad: 112, b5Effect: 'chill' }, [44, 52, 36, 58]);
    case 'toss': return b5Fire(u, hero, 'snowball', { b1Scale: 48, dmgMul: 1.12, rad: 84 }, [40, 48, 32, 56]);
    case 'leap': cd.leap = 3; say('⚔ Glass Leap!', '#8fe9ff'); return start({ kind: 'b5_leap', stopX: b5X(hero.x + side * 84) });
    case 'cuts': return b5Fire(u, hero, 'crystal', { count: 3, delay: .12, spread: .05, b1Scale: 40, dmgMul: .46, rad: 58, b5Effect: 'crack' }, [18, 26, 34, 12], { ignoreWind: true });
    case 'roll': cd.roll = 3; return rush({ name: '🧊 Ice Ball Roll!', col: '#7fe6f2', sfx: 'ice_crash', speed: 1250, mul: 1.38, knock: 90, curl: true, chill: true });
    case 'shell':
      cd.shell = 4; u.ironCurl = 2; u._curled = true; u._curlSpin = 0; u.shield = Math.max(u.shield || 0, Math.round(u.max * .1)); heal(u, Math.round(u.max * .07));
      b2Sfx('frost_ward'); burst(u.x, u.y - 60, '#bff2ff', 26); say('🛡 Deep Freeze!', '#bff2ff'); return b5Calm(u, .85);
    case 'breath': return b5Fire(u, hero, 'frost', { b1Scale: 50, dmgMul: 1.18, rad: 98, b5Effect: 'chill' }, [24, 32, 16, 40], { ignoreWind: true });
    case 'ward':
      cd.ward = 4; b2Sfx('toll');
      for (const a of alive()) if (a.team === u.team && Math.abs(a.x - u.x) < 640) {
        a.shield = Math.max(a.shield || 0, Math.round(a.max * .12));
        const [cx, cy] = unitCenter(a); burst(cx, cy, '#b8f6ea', 18); B.fx.push({ ring: 82, life: .5, max: .5, x: cx, y: cy, col: '#b8f6ea', vx: 0, vy: 0 }); label(a, '🛡 Frost Ward', '#b8f6ea');
      }
      return b5Calm(u, .85);
    case 'toll': return b5Fire(u, hero, 'wave', { b1Scale: 52, dmgMul: 1.16, rad: 96, b5Effect: 'toll' }, [22, 30, 14, 38], { ignoreWind: true });
    case 'veil': cd.veil = 4; return b5Fire(u, hero, 'steam', { b1Scale: 52, dmgMul: .86, rad: 116, b5Effect: 'dazzle' }, [54, 62, 46, 68]);
    case 'scald': return b5Fire(u, hero, 'steam', { b1Scale: 44, dmgMul: 1.14, rad: 92, b5Effect: 'scald' }, [50, 58, 42, 64]);
    case 'aurora': cd.veil = 4; return b5Fire(u, hero, 'crystal', { b1Scale: 52, dmgMul: .95, rad: 104, b5Effect: 'dazzle', tails: ['#c9b8ff'] }, [36, 44, 28, 52]);
    case 'prism': return b5Fire(u, hero, 'crystal', { count: 3, delay: .1, spread: .075, b1Scale: 36, dmgMul: .43, rad: 60, tails: ['#9df5d8', '#c9b8ff', '#ffb8e6'] }, [28, 36, 20, 44]);
    case 'dig': cd.dig = 3; b2Sfx('dig'); say('🕳 Under the snow!', '#ffcf7a'); return start({ kind: 'b5_dig', toX: b5Emerge(hero, -side, 120) });
    case 'ice': return b5Fire(u, hero, 'boulder', { b1Scale: 34, dmgMul: 1.12, rad: 80 }, [40, 48, 32, 56]);
    case 'charge': cd.charge = 3; return rush({ name: '🦌 Antler Charge!', col: '#8fe9ff', sfx: 'hoof', speed: 1180, gap: 108, mul: 1.42, knock: 130, steps: true });
    case 'hurl': return b5Fire(u, hero, 'boulder', { b1Scale: 52, dmgMul: 1.3, rad: 100, b5Effect: 'chill' }, [48, 56, 40, 62]);
    case 'snowball': return b5Fire(u, hero, 'snowball', { b1Scale: 38, dmgMul: 1.08, rad: 72, b5Effect: 'chill' }, [36, 44, 28, 52]);
    case 'slam': cd.slam = 3; say('⛄ Snow Slam!', '#dff4ff'); return start({ kind: 'b5_slam', stopX: b5X(hero.x + side * 66) });
    case 'pack': u._packed = true; say('⛄ Packs snow!', '#dff4ff'); return start({ kind: 'b5_pack' });
    case 'orb': {
      const low = u.hp <= u.max * .58;
      b5BossPose(u);
      return b5Fire(u, hero, 'orb', { count: low ? 3 : 1, delay: .16, spread: .07, powSpread: .05, b1Scale: low ? 50 : 62, dmgMul: low ? .6 : 1.4, rad: low ? 90 : 118, b5Effect: 'chill' }, [36, 44, 28, 52]);
    }
    case 'men': cd.men = 4; b5BossPose(u); return start({ kind: 'b5_men' });
    case 'dive': cd.dive = 2; chime('boss5_idle'); say('🕳 It is under you!', '#8feaff'); u._castSlot = 'attack2'; u._castMirror = 0; return start({ kind: 'b5_dive', toX: b5Emerge(hero, rand() < .5 ? side : -side, 235) });
  }
  return false;
}
// a place beside the hero to come up: the wished side if there is room, else the other
function b5Emerge(hero, side, gap) {
  const ok = x => x > 130 && x < worldW() - 130 && !isLavaAt(x);
  const a = hero.x + side * gap, b = hero.x - side * gap;
  return ok(a) ? a : ok(b) ? b : safeSpawnX(clamp(a, 130, worldW() - 130), 130, worldW() - 130);
}

/* ---------- Playing a skill ---------- */
function b5Snow(x, n = 3, k = 1) { if (S.fx) for (let i = 0; i < n; i++) spawnSmoke(x + (rand() - .5) * 40 * k, floorAt(clamp(x, 2, worldW() - 2)) - 6, (rand() - .5) * 130 * k, -40 - rand() * 80 * k, 11 + rand() * 9 * k, B.isNight ? 'rgba(142,164,194,.42)' : 'rgba(236,246,253,.62)', .55, 1.8); }
function b5Step(act, dt) {
  const u = act.u, hero = act.target && act.target.hp > 0 ? act.target : closest(u);
  const end = (hold = .45) => { Object.assign(u, { _jumpY: 0, _walking: false, _dig: 0, _curled: false, _curlSpin: 0, _bossAnimT: 0, _spin: 0 }); B.b1Act = null; B.state = 'wait'; B.elapsed = 0; B.waitHold = hold; if (hero) u.dir = hero.x >= u.x ? 1 : -1; };
  if (!hero || u.hp <= 0) return end(.2);
  const next = p => { act.phase = p; act.t = 0; }, place = x => { u.x = clamp(x, 40, worldW() - 40); u.y = floorAt(u.x); u._seenX = u.x; };
  B.watch = (B.watch ?? u.x) + (u.x - (B.watch ?? u.x)) * Math.min(1, dt * 6);

  if (act.kind === 'b5_slam' || act.kind === 'b5_pack') return snowStep(act, dt, u, hero, next, place, end);
  if (act.kind === 'b5_rush') {
    const o = act.o; u._curlSpin ??= 0; if (o.steps) return stagCharge(act, dt, u, hero, next, place, end);
    if (act.phase === 'ready') { // it leans back and paws the snow
      u._curled = !!o.curl; if (o.curl) u._curlSpin -= dt * 14 * act.side;
      place(act.startX + act.side * 26 * Math.sin(Math.min(1, act.t / .4) * Math.PI / 2));
      if (rand() < dt * 26) b5Snow(u.x, 1);
      wakeAdd(u.x + act.side * 60, -act.side, .45);
      if (act.t > .46) { next('go'); b2Sfx(o.sfx); }
      return;
    }
    if (act.phase === 'go') {
      const d = act.stopX - u.x, s = Math.sign(d) * Math.min(Math.abs(d), (act.v = Math.min(o.speed, (act.v || 420) + dt * 3200)) * dt);
      for (let k = 0; k < 3; k++) wakeAdd(u.x + s * k / 3 + act.side * (o.sled ? 62 : 24), -act.side, o.sled || o.curl ? 1.15 : o.ball ? 1.05 : .7);
      if (o.ball && S.fx && rand() < dt * 60) { const bx = u.x - act.side * 100; spawnSmoke(bx, floorAt(clamp(bx, 2, worldW() - 2)) - 6, -act.side * (120 + rand() * 160), -60 - rand() * 90, 9 + rand() * 9, 'rgba(240,248,255,.7)', .5, 1.9); } // the ball ploughs a wave in front of it
      place(u.x + s); if (o.sled) u._jumpY = Math.abs(Math.sin(act.t * 15)) * 5; else if (o.curl) { u._jumpY = Math.abs(Math.sin(act.t * 11)) * 14; if (S.fx && rand() < dt * 26) burst(u.x - act.side * 40, u.y - 20, '#bff2ff', 3); } u.moving = 1; u._walking = true;
      if (o.curl) u._curlSpin += s / (enemy3StateDrawBox(u).h * .36); // it turns as far as it rolls
      if (rand() < dt * 44) b5Snow(u.x + act.side * 40, 1);
      if (o.steps && (act.beat = (act.beat || 0) + dt) > .13) { act.beat = 0; b2Sfx('hoof'); }
      if (Math.abs(act.stopX - u.x) < 8 || act.t > 2.4) {
        u._jumpY = 0; if (Math.abs(hero.x - u.x) < 260) {
          wakeCrash(hero.x + act.side * 30, -act.side, o.sled || o.ball || o.curl ? 1.2 : .85); act.met = true; if (o.curl) { b2Sfx('ice_crash'); burst(hero.x + act.side * 40, hero.y - 60, '#bff2ff', 34); spawnDebris(hero.x + act.side * 30, hero.y - 40, 10, 1.1); } if (o.ball) { u._ballAt = time + u.i + .9; burst(hero.x + act.side * 40, hero.y - 50, '#ffffff', 26); spawnDebris(hero.x + act.side * 30, hero.y - 30, 8, .9); } // the ball bursts on you, and it rolls a new one
          b2Sfx('snow_crash');
          r4Hit(u, hero, o.mul, o.name, o.col); r4Knock(hero, -act.side, o.knock); b5Snow(hero.x, 8, 1.6);
          if (o.chill) b5Effect(hero, 'chill', u);
        }
        next('rest');
      }
      return;
    }
    if (act.phase === 'rest') {
      u._walking = false;
      if (o.sled && act.met) { // the runners rear up on the blow, the sled comes down again a little further back
        const q = Math.min(1, act.t / .46), up = Math.sin(q * Math.PI); u._jumpY = up * 40; u._spin = -.34 * up; place(act.stopX + act.side * 46 * q);
        if (q >= 1 && !act.down) { act.down = true; u._jumpY = 0; u._spin = 0; b2Sfx('snow_hit'); b5Snow(u.x, 8, 1.6); B.shake = S.fx ? Math.max(B.shake, 6) : 0; }
        if (act.t > .8) next('back'); return;
      }
      if (o.ball) u._spin = .16 * Math.sin(Math.min(1, act.t / .34) * Math.PI); // the shove goes through its whole body
      if (o.curl && act.met) { const q = Math.min(1, act.t / .42); u._jumpY = Math.sin(q * Math.PI) * 58; place(act.stopX + act.side * 70 * q); u._curlSpin += dt * 9 * act.side; if (q >= 1 && !act.down) { act.down = true; b2Sfx('snow_hit'); b5Snow(u.x, 9, 1.7); B.shake = S.fx ? Math.max(B.shake, 7) : 0; } } // it bounces off
      if (act.t > (o.ball ? .5 : o.curl ? .56 : .34)) { u._spin = 0; u._jumpY = 0; next('back'); } return;
    }
    const d = act.backX - u.x, s = Math.sign(d) * Math.min(Math.abs(d), 760 * dt);
    u.dir = d >= 0 ? 1 : -1; place(u.x + s); wakeAdd(u.x - u.dir * (o.sled ? 62 : 24), u.dir, o.sled ? .75 : .5); u.moving = 1; u._walking = true; if (o.curl) u._curlSpin += s / (enemy3StateDrawBox(u).h * .36);
    if (rand() < dt * 16) b5Snow(u.x, 1);
    if (Math.abs(act.backX - u.x) < 8 || act.t > 2) end();
    return;
  }

  if (act.kind === 'b5_leap') {
    if (act.phase === 'ready') { u._crouch = Math.min(1, act.t / .24); if (act.t > .32) {
        u._crouch = 0; act.fromX = u.x; act.runX = b5X(hero.x + act.side * 270);
        if ((u.x - act.runX) * act.side > 80) { next('run'); b2Sfx('charge'); } else { next('hop'); b2Sfx('leap'); }
      } return; }
    if (act.phase === 'run') { // it runs up on its own legs and leaps from close by
      const d = act.runX - u.x; u.dir = -act.side; u._walking = true; u.moving = 1;
      wakeAdd(u.x + act.side * 30, -act.side, .55);
      place(u.x + Math.sign(d) * Math.min(Math.abs(d), (360 + Math.min(1, act.t / .35) * 460) * dt));
      if (Math.abs(act.runX - u.x) < 5 || act.t > 3) { u._walking = false; act.fromX = u.x; next('dip'); }
      return;
    }
    if (act.phase === 'dip') { u._crouch = Math.sin(Math.min(1, act.t / .16) * Math.PI); if (act.t > .16) { u._crouch = 0; next('hop'); b2Sfx('leap'); } return; }
    if (act.phase === 'hop') {
      if (b2Hop(u, act.fromX, act.stopX, act.t, clamp(Math.abs(act.stopX - act.fromX) / 1700, .42, .7), 170)) {
        u.kick = 1;
        u._seenX = u.x; b2Sfx('slash'); b2Sfx('ice_hit'); r4Hit(u, hero, act.mul || 1.4, '⚔ Glass Leap!', '#8fe9ff'); b5Effect(hero, 'crack', u); next('rest');
      }
      return;
    }
    if (act.phase === 'rest') { u.kick = Math.max(u.kick, .4); if (act.t > .3) { act.fromX = u.x; act.backX = safeSpawnX(b5X(act.startX), 90, worldW() - 90); next('back'); } return; }
    if (b2Hop(u, act.fromX, act.backX, act.t, .52, 120)) { u._seenX = u.x; end(); }
    return;
  }

  if (act.kind === 'b5_dig') {
    if (act.phase === 'ready') {
      u._dig = b5Sink(act.t / .5); if (rand() < dt * 12) b5Snow(u.x, 1, 1);
      if (act.t > .55) { act.ridge = u.x; next('under'); b2Sfx('tunnel'); }
      return;
    }
    if (act.phase === 'under') { if (b5Tunnel(act, dt, 900)) { place(act.toX); u.dir = hero.x >= u.x ? 1 : -1; next('up'); b2Sfx('erupt'); b5Snow(u.x, 12, 2); spawnDebris(u.x, u.y, 10, 1.1); B.shake = S.fx ? 12 : 0; } return; }
    u._dig = Math.max(0, 1 - act.t / .2); u.kick = 1; act.ridge = null;
    if (!act.hit && act.t > .12) { act.hit = true; if (Math.abs(hero.x - u.x) < 190) { r4Hit(u, hero, 1.42, '🕳 Ambush!', '#ffcf7a'); r4Knock(hero, u.dir, 60); } }
    if (act.t > .7) end();
    return;
  }

  if (act.kind === 'b5_dive') {
    const FULL = 1.98; // seconds of the burrow sheet; the way up has its own
    u._bossAnimDur = 99;
    if (act.phase === 'ready') {
      u._bossAnimT = Math.max(.001, Math.min(FULL, act.t * 1.45));
      if (u._bossAnimT > .75 && u._bossAnimT < 1.7) { if (!act.bore) { act.bore = true; b2Sfx('dig'); } B.shake = S.fx ? Math.max(B.shake, 6) : 0; if (rand() < dt * 16) b5Snow(u.x + (rand() - .5) * 160, 1, 1.6); }
      if (act.t * 1.45 >= FULL) { act.ridge = u.x; u._hidden = u._under = true; rbDecoys(u, hero); next('under'); b2Sfx('tunnel'); }
      return;
    }
    if (act.phase === 'under') {
      u._bossAnimT = FULL; B.shake = S.fx ? Math.max(B.shake, 4) : 0;
      if (b5Tunnel(act, dt, 620)) { act.ridge = null; u._hidden = u._under = false; u._castSlot = 'rise'; u._bossAnimT = .001; place(act.toX); u.dir = hero.x >= u.x ? 1 : -1; next('still'); b5Voice('boss5_slam', 0, 'erupt'); }
      return;
    }
    if (act.phase === 'still') { // a breath of silence before the jaws come up
      u._bossAnimT = Math.max(.001, act.t - .5); // first the hole, then a mound that lifts and cracks
      if (act.t > .5) { B.shake = S.fx ? Math.max(B.shake, 5) : 0; if (rand() < dt * 30) b5Snow(u.x, 1, 1.4); }
      if (act.t > 1) { next('up'); b5Snow(u.x, 20, 3); spawnDebris(u.x, u.y, 22, 1.5); B.shake = S.fx ? 22 : 0; }
      return;
    }
    u._bossAnimT = .5 + act.t;
    if (!act.hit && act.t > .12) { act.hit = true; if (Math.abs(hero.x - u.x) < 300) { const rock = r5Here() && rbRockAt(hero.x); r4Hit(u, hero, rock ? .75 : 1.5, rock ? 'The rock holds!' : '🕳 Dragged from below!', rock ? '#ffe2a0' : '#8feaff'); if (!rock) r4Knock(hero, u.dir, 110); b5Effect(hero, 'chill', u); } }
    if (act.t > 1.46) { u._castSlot = 'attack'; end(.6); }
    return;
  }

  if (act.kind === 'b5_men') {
    if (!act.done && act.t > 1) {
      act.done = true;
      const n = u.hp <= u.max * .58 ? Math.max(1, 2 - activeSummonCount(u, 72)) : 1;
      for (let k = 0; k < n; k++) {
        // a snowman that stands in the scenery anyway is the first to turn its head
        const o = r5Props(R5_SLOT.snowman).sort((a, b) => Math.abs(a.x - u.x) - Math.abs(b.x - u.x))[0], x = o ? o.x : u.x + u.dir * (190 + k * 120);
        if (o) o.uprooted = true;
        const m = spawnBiome1Summon(u, 72, x);
        if (m) { if (o) { m.x = clamp(o.x, 90, worldW() - 90); m.y = floorAt(m.x); if (Math.abs(m.x - hero.x) < 130) m.x = b5Emerge(hero, act.side, 170), m.y = floorAt(m.x); } b5Snow(m.x, 9, 1.4); }
      }
      b2Sfx('snow_rise'); toast(n > 1 ? 'Two snowmen turn their heads.' : 'A snowman turns its head.');
    }
    if (act.t > 1.75) end(.5);
  }
}
// the ridge of snow that shows where something moves below; true once it is there
function b5Tunnel(act, dt, speed) {
  const d = act.toX - act.ridge;
  act.ridge += Math.sign(d) * Math.min(Math.abs(d), speed * dt);
  B.watch = act.ridge;
  (act.trail ??= []).push({ x: act.ridge, t: time }); if (act.trail.length > 60) act.trail.shift();
  if ((act.rumble = (act.rumble || 0) + dt) > .6) { act.rumble = 0; b2Sfx('tunnel'); }
  return Math.abs(act.toX - act.ridge) < 6;
}

/* ---------- On the field ---------- */
function b5Field(t) {
}
const b5Sink = q => { q = clamp(q, 0, 1); return q * q * (3 - 2 * q); };
// eyes and lights that show in the dark: [across, down] on the picture, radius as a share of the height
const R5_EYES = {
  60: [[.71, .3, .07], [.75, .42, .1]], 61: [[.78, .72, .07]], 62: [[.6, .22, .08]], 63: [[.78, .5, .1], [.89, .5, .07]], 64: [[.63, .4, .12], [.5, .47, .1]], 65: [[.65, .41, .08], [.71, .41, .06]],
  66: [[.65, .54, .06], [.8, .54, .05]], 67: [[.67, .38, .08], [.79, .38, .07], [.3, .34, .2]], 68: [[.4, .33, .16]], 69: [[.74, .5, .07], [.82, .5, .06], [.68, .5, .3]], 70: [[.87, .52, .16]], 71: [[.68, .5, .07], [.45, .2, .16], [.78, .2, .16]], 72: [[.56, .36, .06], [.69, .36, .06]]
};
const R5_WARM = { 60: '#ffc24a', 61: '#ff9a2c', 63: '#ffb02e', 66: '#ffab30', 68: '#ff9a3c', 69: '#ffc864', 70: '#ffb648', 72: '#8fe0ff' };
function b5NightGlow(t) {
  if (!B.isNight && (B.weather || 0) < 2 || B.ultShow || B.ultIntro || B.state === 'cinema') return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const u of alive()) {
    if (!isB5(u) || u._dig > .3 || u._hidden || u._curled || u.type === 60) continue; // Rimebore: rbEyes
    const box = enemy3StateDrawBox(u), col = R5_WARM[u.type] || ENEMY_3STATE[u.type].glowCol, beat = .82 + .18 * Math.sin(t * 2.2 + u.i * 1.7);
    for (const [pu, pv, r] of r5EyesOf(u)) { const [x, y] = posePoint(u, pu, pv); const k = u._inDark ? Math.max(.34, u._fade) : 1; r4Glow(x, y, box.h * r * beat * 1.5, col + '77', .6 * k); r4Glow(x, y, box.h * r * .4, '#fff6e0cc', .5 * beat * k); }
  }
  ctx.restore();
}

/* ---------- Snowfall and blizzard ---------- */
// B.weather: 0 a few flakes, 1 snowfall, 2 heavy snow, 3 blizzard. Drawn over the field and the night, under the name plates and the aiming line.
const B5_SNOW = Array.from({ length: 360 }, (_, i) => { const h = n => { const v = Math.sin((i + 1) * n) * 43758.5453; return v - Math.floor(v); }; return [h(127.1), h(311.7), h(74.7), h(269.5)]; });
let b5Rime = null;
// frost creeping in from the edges of the picture, painted once
function b5RimeInk() {
  if (b5Rime?.width === VW / 2) return b5Rime;
  const c = b5Rime = document.createElement('canvas'), W = c.width = VW / 2, H = c.height = 360, q = c.getContext('2d');
  const g = q.createRadialGradient(W / 2, H / 2, H * .5, W / 2, H / 2, W * .62); g.addColorStop(0, 'rgba(214,236,250,0)'); g.addColorStop(.6, 'rgba(214,236,250,.16)'); g.addColorStop(1, 'rgba(232,246,255,.72)');
  q.fillStyle = g; q.fillRect(0, 0, W, H); q.lineCap = 'round'; q.strokeStyle = 'rgba(244,252,255,.5)';
  const fern = (x, y, a, l, w) => { // a feather of ice
    if (l < 5) return; const X = x + Math.cos(a) * l, Y = y + Math.sin(a) * l; q.lineWidth = w; q.beginPath(); q.moveTo(x, y); q.lineTo(X, Y); q.stroke();
    for (let k = 1; k < 5; k++) for (const s of [-1, 1]) { const f = k / 5, l2 = l * .42 * (1 - f * .6); q.lineWidth = w * .55; q.beginPath(); q.moveTo(x + (X - x) * f, y + (Y - y) * f); q.lineTo(x + (X - x) * f + Math.cos(a + s * .95) * l2, y + (Y - y) * f + Math.sin(a + s * .95) * l2); q.stroke(); }
  };
  B5_SNOW.slice(0, 64).forEach(([a, b, d, f], i) => { const side = i % 4, x = side === 0 ? 0 : side === 1 ? W : a * W, y = side < 2 ? b * H : side === 2 ? 0 : H; fern(x, y, Math.atan2(H / 2 - y, W / 2 - x) + (d - .5) * 1.5, 16 + f * 34, 1.3); });
  return c;
}
function b5Blizzard(t) {
  if (!S.fx || B.biomeIdx !== 4 || B.arenaBg || B.ultShow || B.ultIntro || B.state === 'cinema') return;
  const lv = clamp(B.weather || 0, 0, 3), q = B.b5Air ??= { t, off: 0, v: 0, dir: 1, lv, sung: -9 }, dt = clamp(t - q.t, 0, .1); q.t = t;
  if (Math.abs(B.wind || 0) > 4) q.dir = Math.sign(B.wind);
  // gusts: long calm, then a surge. Speed and strength glide, so a new turn never makes the snow jump
  const surge = lv < 2 ? 0 : Math.pow(clamp(Math.sin(t * .55) + .45 * Math.sin(t * 1.37 + 1), 0, 1), 1.6); q.surge = surge;
  q.lv += (lv - q.lv) * Math.min(1, dt * .9);
  const L = q.lv, goal = q.dir * ([26, 80, 250, 470][lv] + Math.abs(B.wind || 0) * (1 + lv * .7) + surge * (lv === 3 ? 520 : 260));
  q.v += (goal - q.v) * Math.min(1, dt * 1.6); q.off += q.v * dt; q.fall = (q.fall || 0) + dt * (62 + L * 55);
  if (surge > .55 && t - q.sung > 7) { q.sung = t; b2Sfx('gust'); }
  const v = q.v, d = Math.sign(v) || 1, night = B.isNight, few5 = few(), z = B.zoom || 1, wrap = (x, w) => ((x % w) + w) % w;
  const ice = night ? '#a9c4e2' : '#ffffff', haze = night ? '#56729c' : '#eaf5ff', shade = night ? .55 : 1;
  ctx.save();
  // 1. snow running over the ground, following every hill and crater, and plumes torn off the crests
  if (L > .6) {
    const W = worldW(), n = Math.round((14 + L * 16) * few5 * W / 1920);
    for (let i = 0; i < n; i++) {
      const [a, b, c, e] = B5_SNOW[i], x = wrap(a * (W + 400) + q.off * (.7 + b * .6), W + 400) - 200;
      if (Math.abs(x - B.pan) > VW / 2 / z + 200) continue;
      const cx = clamp(x, 30, W - 30), y0 = floorAt(cx), s = Math.atan2(floorAt(clamp(cx + 26, 2, W - 2)) - floorAt(clamp(cx - 26, 2, W - 2)), 52), y = y0 - 5 - c * (10 + L * 9) - Math.max(0, Math.sin(t * 1.7 + i)) * 7;
      const len = 60 + e * 70 + Math.abs(v) * .14;
      ctx.globalAlpha = (.16 + L * .1 + surge * .16) * shade * (.55 + .45 * Math.sin(t * 2.3 + i * 1.9)); fxDot(x, y, len, 7 + c * 9, haze, s);
      if (L > 1.6 && i % 3 === 0 && y0 < floorAt(clamp(cx - 90, 2, W - 2)) - 6 && y0 < floorAt(clamp(cx + 90, 2, W - 2)) - 6) for (let k = 0; k < 4; k++) { ctx.globalAlpha = (.3 - k * .06) * shade * (.5 + surge); fxDot(x + d * k * 44, y0 - 16 - k * 15 - Math.sin(t * 3 + i + k) * 5, 46 + k * 15, 13 + k * 6, haze, -d * .3); }
    }
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const pan = (B.pan || 0) * z;
  // 2. white-out: a veil over everything, thicker towards the ground, and banks of haze driving through
  if (L > 1.05) {
    const k = (L - 1) * .5, g = ctx.createLinearGradient(0, 0, 0, 720), c = night ? '58,82,122' : '226,240,252';
    g.addColorStop(0, 'rgba(' + c + ',' + (k * (.1 + surge * .07)).toFixed(3) + ')'); g.addColorStop(.62, 'rgba(' + c + ',' + (k * (.24 + surge * .16) * (night ? .62 : 1)).toFixed(3) + ')'); g.addColorStop(1, 'rgba(' + c + ',' + (k * .08).toFixed(3) + ')');
    ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.fillRect(0, 0, VW, 720);
    if (!sceneLite) for (let i = 0; i < (PHONE ? 5 : 11); i++) { const [a, b, c2, e] = B5_SNOW[i + 40], w = 260 + e * 260; ctx.globalAlpha = k * (.13 + .1 * b + surge * .16) * shade; fxDot(wrap(a * (VW + 1100) + q.off * (.45 + b * .5) - pan * .5, VW + 1100) - 550, 150 + c2 * 400 + Math.sin(t * .6 + i) * 26, w, 50 + b * 70, haze, d * .07); }
  }
  // 3. flakes in three depths: far ones are dust, near ones are crystals that turn
  const n = Math.round([54, 110, 190, 300][lv] * few5);
  for (let i = 0; i < n; i++) {
    const [a, b, c, e] = B5_SNOW[i], near = i % 3, sp = .55 + near * .42 + c * .2;
    const x = wrap(a * (VW + 80) + q.off * sp - pan * (.25 + near * .3) + Math.sin(t * (1.1 + c) + i) * (lv > 1 ? 10 : 22), VW + 80) - 40, y = wrap(b * 760 + q.fall * sp * (.8 + e * .5), 760) - 20;
    ctx.globalAlpha = (.42 + near * .2 + e * .15) * (night ? .74 : 1);
    if (near === 2 && i % 2) fxFlake(x, y, 4 + e * 5, ice, t * (1 + c * 2) * d + i); else { const r = 1.2 + near * .9 + e; fxDot(x, y, r * 1.7, r * 1.7, ice); }
  }
  // 4. driving snow: streaks along the wind, two depths, each drawn in one stroke
  if (lv > 1) {
    const vy = 62 + L * 55, k = Math.hypot(v, vy);
    ctx.lineCap = 'round'; ctx.strokeStyle = night ? '#b4cdea' : '#ffffff';
    for (let j = 0; j < 2; j++) {
      ctx.globalAlpha = (j ? .5 : .3) * (.6 + surge * .4) * (night ? .72 : 1); ctx.lineWidth = j ? 2.3 : 1.2; ctx.beginPath();
      const m = Math.round((lv === 3 ? [130, 62] : [58, 26])[j] * few5), sp = j ? 2.5 : 1.7;
      for (let i = 0; i < m; i++) { const [a, b, c, e] = B5_SNOW[i + j * 150], len = (14 + e * 30) * (1 + j * .8) * (.7 + Math.abs(v) / 620), x = wrap(a * (VW + 300) + q.off * sp * (.85 + c * .3) - pan * (.6 + j * .5), VW + 300) - 150, y = wrap(b * 780 + q.fall * sp + Math.sin(t * 2 + i) * 9, 780) - 30; ctx.moveTo(x, y); ctx.lineTo(x - v / k * len, y - vy / k * len); }
      const w0 = ctx.lineWidth, a0 = ctx.globalAlpha; for (const [w, a] of [[2.4, .14], [1.5, .2], [.7, .34]]) { ctx.lineWidth = w0 * w; ctx.globalAlpha = a0 * a; ctx.stroke(); } // blurred, not ruled
    }
    // 5. clumps that fly past right before your eyes, soft because they are so near
    for (let i = 0; i < Math.round((lv === 3 ? 16 : 7) * few5); i++) { const [a, b, c, e] = B5_SNOW[i + 90], r = 9 + e * 17; ctx.globalAlpha = (.16 + c * .16) * shade; fxDot(wrap(a * (VW + 500) + q.off * (3.1 + c) - pan * 1.6, VW + 500) - 250, wrap(b * 820 + q.fall * 3, 820) - 50, r * (1.5 + Math.abs(v) / 420), r, ice, Math.atan2(vy, v)); }
  }
  // 6. the front of a gust: a wall of snow that sweeps across
  if (surge > .05 && !sceneLite) { const x = d > 0 ? -500 + (VW + 1000) * wrap(t * .34, 1) : VW + 500 - (VW + 1000) * wrap(t * .34, 1); for (let i = 0; i < (PHONE ? 4 : 9); i++) { const [a, b, , e] = B5_SNOW[i + 120]; ctx.globalAlpha = surge * (lv === 3 ? .3 : .17) * shade; fxDot(x - d * a * 340, 40 + i * (PHONE ? 160 : 78) + b * 40, 190 + e * 150, 80 + a * 50, haze, d * .2); } }
  // 7. frost on the glass while the blizzard blows
  if (L > 2.05) { ctx.globalAlpha = clamp(L - 2, 0, 1) * (.62 + surge * .3) * (night ? .6 : .9); ctx.drawImage(b5RimeInk(), 0, 0, VW, 720); }
  ctx.restore();
}
B2_SFX.gust = [['n', 'bandpass', 240, 900, 1.5, .2], ['n', 'bandpass', 900, 300, 1.7, .16, 1.1], ['n', 'highpass', 3200, 5200, 1.8, .05, .5]];

/* ---------- Hooks into the shared battle loop ---------- */
{
  const plan = planBiome1Intent, exec = executeBiome1Skill, stepAct = stepBiome1Act, cam = b3Camera, glow = drawBiome3Glow, begin = start, gather = bigGather, fall = bigFall;
  // for The Maw Below it drives its head at the ground and comes up again: the burrow sheet, forward and back
  const strain = u => { if (u.type !== 60) return; u._castSlot = 'attack2'; u._castMirror = .74; u._bossAnimT = .001; u._bossAnimDur = 1.48; };
  bigGather = function (u, h) { gather(u, h); strain(u); };
  bigFall = function (b) { fall(b); strain(b.u); if (b.u.type === 60) b5Voice('boss5_slam', .28, 'erupt'); };
  start = function (...args) {
    const out = begin.apply(this, args);
    if (B?.units?.some(isB5)) for (const im of Object.values(B5_ART)) im.wake?.(); // the first breath must not come out bare
    if (B?.units?.some(isB5)) for (const k of new Set([...B.units.map(u => u.type), ...(B.biomeIdx === 4 ? [72] : [])])) if (k >= 60 && k <= 72) for (const f of ['idle', 'attack', 'attack2', 'hit', 'curl', 'rise', 'rage']) ENEMY_3STATE[k][f]?.decode?.().catch(() => {});
    return out;
  };
  planBiome1Intent = function (u) { return isB5(u) ? b5Plan(u) : plan(u); };
  executeBiome1Skill = function (u, intent) { return intent && String(intent.b1Skill).startsWith('b5_') ? b5Exec(u, intent) : exec(u, intent); };
  stepBiome1Act = function (dt) {
    const act = B.b1Act;
    if (act && act.kind.startsWith('b5_')) { act.t += dt; return b5Step(act, dt); }
    return stepAct(dt);
  };
  b3Camera = function () {
    const a = B && B.state === 'b1act' && B.b1Act;
    if (a && /^[br]5_/.test(a.kind) && a.target) {
      if (a.look != null) return { x: a.look, zoom: a.lookZoom || .84, fast: true };
      const x = a.ridge ?? a.u.x, gap = Math.abs(a.target.x - x);
      if (a.kind === 'b5_rush' && (a.phase === 'rest' || a.phase === 'go' && gap < 700)) return { x: (x + a.target.x) / 2, zoom: .9, fast: true }; // the blow is seen from close by
      return { x: (x + a.target.x) / 2, zoom: clamp(1280 / (gap + 660), .62, a.u.type === 60 ? .8 : .92) };
    }
    const w = B && B.shots.find(p => p.b5 && p.b1Proj === 'wave' && !p.dead && p.age >= 0); // the ring of sound: along with it, and closer as it arrives
    if (w) { const h = closest(actor()) || B.units[0], gap = Math.abs(h.x - w.x), d = Math.sign(w.vx) || 1; return { x: w.x + d * Math.min(170, gap), zoom: clamp(1280 / (gap * .4 + 960), .84, 1.05), fast: true }; }
    return cam();
  };
  drawBiome3Glow = function (t) { glow(t); if (B) b5Blizzard(t); if (B?.biomeIdx === 4) r5Field(t); if (B?.units?.some(isB5)) { b5Field(t); b5NightGlow(t); } };
}
