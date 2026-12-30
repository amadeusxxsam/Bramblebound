/* Bramblebound 0.9 - Snow behind everything that slides, the ring of warmth round a lantern, eyes that stay on their creature,
   the owl's poses, and painted bodies for the companions that relics call. Builds on 06g-biome5.js and 06h-frost-props.js. */

/* ---------- Where a point of the picture really is ---------- */
// petArt leaves in u._pose how it drew the creature: hover, bank, breath and all. pu, pv: place on the picture, 0 to 1
function posePoint(u, pu, pv) {
  const e = u._pose; if (!e || time - e.at > .2) return b2Point(u, pu, pv);
  const px = (pu - .5) * e.w * e.sx, py = -(e.footY - pv) * e.h * e.sy, c = Math.cos(e.rot), s = Math.sin(e.rot);
  const x = e.dir * (e.ox + px * c - py * s), y = e.oy + px * s + py * c, r = u._draw?.rot || 0, C = Math.cos(r), Q = Math.sin(r);
  return [u.x + (u._slide || 0) + x * C - y * Q, u.y + x * Q + y * C];
}
// the head of the Owl-Moth nods with every beat of its wings: height of its eyes in each picture of the strip
const OWL_NOD = [.504, .5, .494, .489, .484, .477, .475, .473, .474, .475, .482, .488, .494, .497, .5, .504, .504, .503, .504, .503, .504, .504, .507, .505];
function r5EyesOf(u) {
  const e = u._pose, st = e && time - e.at < .2 ? e.state : 'idle';
  if (u.type === 63) {
    if (st === 'attack') return [[.757 + .028, .494, .1], [.871 + .028, .492, .07]];
    if (st === 'idle') { const y = OWL_NOD[Math.floor(Math.abs(e?.t ?? 0) * 15) % 24]; return [[.785, y, .1], [.898, y, .07]]; }
    return []; // struck: its eyes are shut
  }
  if (u.type === 72 && st === 'idle') return R5_EYES[72].map(([x, y, r]) => [...snowHeadPoint(u, x, y), r]);
  return st === 'idle' ? R5_EYES[u.type] || [] : [];
}
// A creature runs, slides, leaps and flies as itself; the picture of the blow comes when it is there
function r5Pose(a, opt) {
  const act = B.b1Act?.u === a ? B.b1Act : null, aim = a === actor() && B.state === 'ready'; // before it acts it is only itself: no picture of the blow while it still chooses
  let calm = false, blow = false;
  if (act?.kind === 'wasp_sting') { if (a.type !== 63) return; blow = act.phase === 'strike' || act.phase === 'return' && act.t < .14; calm = !blow; }
  else if (act?.kind === 'r5_snuff') { blow = act.phase === 'blow'; calm = !blow; }
  else if (act?.kind === 'b5_rush') { blow = a.type === 71 && act.phase === 'rest'; calm = !blow; }
  else if (act?.kind === 'b5_slam') { blow = act.phase === 'rest' && act.t < .24; calm = !blow; }
  else if (/^(r5_(roll|hide|den)|b5_pack)$/.test(act?.kind)) calm = true;
  else if (act?.kind === 'b5_dig' || act?.kind === 'r5_undermine') { blow = act.phase === 'up'; calm = !blow; }
  else if (act?.kind === 'b5_leap') { blow = act.phase === 'rest' || act.phase === 'hop' && Math.abs(act.stopX - a.x) < 16; calm = !blow; }
  else if (aim || a === actor() && B.state === 'cast' && B.elapsed < .13) calm = true; // the arm goes out with the shot, not before it
  if (a.type === 67) { // it gathers the cold while it aims; then the hammer falls and the bell stays lit until the sound has gone
    if (!a._ringing && (opt.kick > .3 || act?.kind === 'r5_choir' || a === actor() && B.state === 'cast')) { a._ringing = true; a._ringAt = time; }
    if (time - (a._ringAt ?? -9) < .85) blow = true; else { if (!(opt.kick > .3) && !act) a._ringing = false; calm = !act; }
  }
  if (calm) { opt.kick = 0; opt.windup = 0; opt.attacking = false; } else if (blow) opt.attacking = true;
  a._ballOff = act?.kind === 'r5_roll' && act.ball != null; // there the great ball runs in front of it
}
/* ---------- The ring of warmth ---------- */
function r5WarmRing(t) {
  if (!r5Fair()) return;
  const hero = B.units[0];
  ctx.save(); ctx.lineJoin = 'round';
  for (const o of r5Props(R5_SLOT.lantern)) {
    if (Math.abs(o.x - B.pan) > VW / 2 / B.zoom + R5_HEAT) continue;
    if (o.out) { for (let k = 0; k < 30; k++) { const a = k / 30 * Math.PI * 2 + t * .15, x = o.x + Math.cos(a) * 120; ctx.globalAlpha = .5; fxDot(x, floorAt(clamp(x, 2, worldW() - 2)) + 2 + Math.sin(a) * 13, 6, 2.6, '#a9c4e4'); } continue; } // stand in here to light it again
    const inside = hero && Math.abs(hero.x - o.x) < R5_HEAT, a = (inside ? 1 : hero?.cold > 0 ? .9 : .72) * (.92 + .08 * Math.sin(t * 3 + o.x));
    warmPool(o, t, a);
  }
  ctx.restore();
}

/* ---------- Snow behind runners, claws and hooves ---------- */
// B.r5Wake: where something slid. k: how much snow it throws, dir: where it was going
function wakeAdd(x, dir, k) { const w = (B.r5Wake ??= []), l = w.at(-1); if (l && time - l.t < .5 && Math.abs(l.x - x) < 9) return; w.push({ x, dir, k, t: time, n: (l?.n || 0) + 1 }); if (w.length > 260) w.shift(); }
const wakeCrash = (x, dir, k = 1) => { B.r5Crash = { x, dir, k, t: time }; };
function wakeDraw(t) {
  const W = worldW(), gy = x => floorAt(clamp(x, 2, W - 2)), night = B.isNight, lite = few() * (PHONE ? .6 : 1);
  const white = night ? '#a9bdd6' : '#ffffff', shade = night ? '#5b7294' : '#c3d7ea', dust = night ? '#4a4f60' : '#a99f98';
  const wake = B.r5Wake = (B.r5Wake || []).filter(p => time - p.t < 5);
  if (wake.length) {
    ctx.save(); ctx.lineCap = 'round';
    for (const [dy, lw] of [[3, 5], [12, 6]]) for (let i = 1; i < wake.length; i++) { // two furrows that stay for a while
      const a = wake[i - 1], b = wake[i]; if (b.t - a.t > .3 || Math.abs(a.x - b.x) > 90 || b.k < .7) continue;
      ctx.globalAlpha = .3 * clamp((5 - (time - b.t)) / 2, 0, 1); fxDot((a.x + b.x) / 2, gy((a.x + b.x) / 2) + dy, Math.abs(a.x - b.x) * .8 + 5, lw * .9, night ? '#33496b' : '#8fb4d4');
    }
    const im = night ? nightArt(B5_ART.snowball) : B5_ART.snowball;
    for (const p of wake) {
      const age = time - p.t; if (age > .95) continue; const q = age / .95, r1 = (p.n * .618) % 1, r2 = (p.n * .377) % 1, y = gy(p.x), k = p.k, back = -p.dir;
      if (r1 > lite) continue;
      // dust and torn-up ground, low and wide
      ctx.globalAlpha = .5 * (1 - q) * k; light(p.x + back * q * 40, y - 6 - q * 16, (50 + q * 90) * k, dust, (17 + q * 32) * k);
      // the tail: a curtain of snow, highest just behind the runners
      const h = (34 + r2 * 58) * k * Math.sin(Math.min(1, q * 1.5 + .12) * Math.PI * .62);
      ctx.globalAlpha = .62 * (1 - q) * k; light(p.x + back * (12 + q * 74), y - h * .62, (46 + q * 74) * k, shade, (30 + q * 54) * k);
      ctx.globalAlpha = .7 * (1 - q) * k; light(p.x + back * (8 + q * 62), y - h, (38 + q * 60) * k, white, (24 + q * 44) * k); // blurred all through: no beads, no edges
      // lumps that fly out of it
      if (p.n % 2 === 0 && im?.naturalWidth && age < .75) { const T = age / .75, s = (9 + r1 * 13) * k, x = p.x + back * (30 + r2 * 150) * T, yy = y - Math.sin(T * Math.PI) * (46 + r1 * 80) * k; ctx.globalAlpha = 1 - T * T; ctx.save(); ctx.translate(x, yy); ctx.rotate(T * 7 * back); ctx.drawImage(im, -s / 2, -s / 2, s, s); ctx.restore(); }
    }
    ctx.restore();
  }
  const c = B.r5Crash, age = c ? time - c.t : 9; if (age > .95) return;
  // the blow: a wave of snow that goes over whoever stood there
  const im = night ? nightArt(B5_ART.snowball) : B5_ART.snowball, q = age / .95, y0 = gy(c.x); ctx.save();
  for (let i = 0; i < Math.round(26 * lite); i++) {
    const r1 = (i * .618) % 1, r2 = (i * .377 + .2) % 1, sp = 60 + r1 * 210, x = c.x + c.dir * (sp * Math.sqrt(q)) - c.dir * 40, y = y0 - Math.sin(Math.min(1, q * 1.15) * Math.PI) * (22 + r2 * 92) * c.k - 6, s = (12 + r2 * 18 + q * 26) * c.k;
    ctx.globalAlpha = .55 * (1 - q); light(x, y, s * 2.1, i % 3 ? white : shade, s * 1.6);
    if (i % 2 === 0 && im?.naturalWidth) { const w = 12 + r1 * 22; ctx.globalAlpha = 1 - q * q; ctx.save(); ctx.translate(x + c.dir * 30 * q, y - 20 * (1 - q)); ctx.rotate(q * 9 * (r1 - .5)); ctx.drawImage(im, -w / 2, -w / 2, w, w); ctx.restore(); }
  }
  ctx.globalAlpha = .45 * (1 - q); fxDot(c.x, y0 - 8, 70 + q * 170, 14 + q * 16, dust); ctx.restore();
}

/* ---------- The Bell-Ringer: cold drawn in, the blow, the sound ---------- */
function ringerDraw(t) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  for (const u of alive()) {
    if (u.type !== 67 || u._arrive > 0 || u._fade < .3) continue;
    const box = enemy3StateDrawBox(u), ch = u === actor() && B.state === 'ready' && B.aiIntent ? clamp(B.aiIntent.t / .7, 0, 1) : 0, age = time - (u._ringAt ?? -9), R = box.h * .24;
    if (ch > 0) { // motes and rings of frost run together in the bell
      const [x, y] = posePoint(u, .34, .37); ctx.globalAlpha = ch * .8; light(x, y, R * (1 + ch), '#7feaf2aa');
      for (let k = 0; k < 2; k++) { const q = (t * .9 + k / 2) % 1, r = R * (2.3 - 1.8 * q); ctx.globalAlpha = ch * Math.sin(q * Math.PI) * .45; fxHalo(x, y, r, r, 14, '#8feedd'); }
      for (let k = 0; k < (PHONE ? 9 : 18); k++) { const q = (t * (.8 + k % 4 * .12) + k * .618) % 1, a = k * 2.4 + q * 2.6, r = R * 2.8 * (1 - q); ctx.globalAlpha = ch * Math.sin(q * Math.PI); fxDot(x + Math.cos(a) * r, y + Math.sin(a) * r * .8, 3.4, 3.4, k % 3 ? '#8ff3ff' : '#ffffff'); }
      const [hx, hy] = posePoint(u, .85, .57); ctx.globalAlpha = ch * (.6 + .3 * Math.sin(t * 22)); fxGlint(hx, hy, 24 * ch, '#dffcff', t * 2);
    }
    if (age < 1.1) {
      const [x, y] = posePoint(u, .39, .39), q = age / 1.1, f = Math.max(0, 1 - age / .22);
      if (age < .26) { // the way of the hammer, from its hand to the bell
        const [ax, ay] = b2Point(u, .85, .55), mx = (ax + x) / 2, my = Math.min(ay, y) - box.h * .5, e = Math.min(1, age / .12);
        for (let k = 0; k < 14; k++) { const p = e * (1 - k / 14 * .8), P = (a, b, c) => (1 - p) * (1 - p) * a + 2 * p * (1 - p) * b + p * p * c; ctx.globalAlpha = (1 - k / 14) * (1 - age / .26) * .8; fxDot(P(ax, mx, x), P(ay, my, y), 17 - k, 17 - k, k < 4 ? '#ffffff' : '#7feaf2'); }
      }
      if (f > 0) { ctx.globalAlpha = f; light(x, y, R * 4, '#dffcffcc'); fxGlint(x, y, R * 2.6 * f, '#ffffff', .3); fxGlint(x, y, R * 1.8 * f, '#8ff3ff', .3 + Math.PI / 4); }
      for (let k = 0; k < 2; k++) { const p = clamp((age - k * .3) / .75, 0, 1); if (p <= 0 || p >= 1) continue; const r = R * (.6 + 4.2 * p); ctx.globalAlpha = (1 - p) * .55; fxHalo(x, y, r, r, 30 * (1 - p * .5), '#7feaf2'); }
      for (let k = 0; k < 12; k++) { const a = k * .5236 + .2, r = R * (.6 + 3.4 * Math.sqrt(q)), sx = x + Math.cos(a) * r, sy = y + Math.sin(a) * r + q * q * 90, l = 15 * (1 - q); ctx.globalAlpha = 1 - q; fxStreak(sx, sy, sx + Math.cos(a) * l * 1.8, sy + Math.sin(a) * l * 1.8, 5 * (1 - q) + 1.5, k % 2 ? '#e8ffff' : '#8fe9ff'); }
      ctx.globalAlpha = .5 * (1 - q); const gy = u.y; for (const s of [-1, 1]) fxDot(u.x + s * q * 210, gy - 8, 46 + q * 40, 12 + q * 12, '#cfeeff'); // the ground shakes snow loose
    }
  }
  // the ring of sound itself: arcs that open behind it, and snow whipped up below
  for (const p of B.shots) if (p.b5 && p.b1Proj === 'wave' && !p.dead && p.age >= 0) {
    const a = Math.atan2(p.vy, p.vx), c = Math.cos(a), s = Math.sin(a);
    for (let k = 1; k < 6; k++) { const b = k * 25 + (t * 90) % 25; ctx.globalAlpha = .6 * (1 - k / 6); fxCrescent(p.x - c * b, p.y - s * b, 34 + k * 9, 13 - k, k % 2 ? '#7feaf6' : '#d8fbff', a); }
    const y = floorAt(clamp(p.x, 2, worldW() - 2)), near = clamp(1 - (y - p.y) / 260, 0, 1); if (near > 0) { wakeAdd(p.x, Math.sign(p.vx) || 1, .3 + .4 * near); }
  }
  for (const w of B.b1Act?.waves || []) if (w.t > 0 && !w.done) { wakeAdd(w.x - w.dir * 30, w.dir, .75); const y = floorAt(clamp(w.x, 2, worldW() - 2)); for (let k = 0; k < 4; k++) { ctx.globalAlpha = .55 * (1 - k / 4); fxCrescent(w.x - w.dir * (30 + k * 30), y - 14, 84 - k * 9, 17 - k * 2, k % 2 ? '#d8fbff' : '#7feaf2', w.dir > 0 ? -.6 : Math.PI + .6); } }
  ctx.restore();
}

/* ---------- The Tardigrade breathes: a small cloud that leaves the snout and thins out ---------- */
function bearBreath(t) {
  if (!S.fx) return;
  for (const u of alive()) {
    if (u.type !== 66 || u._curled || u._pose?.state !== 'idle' || u._arrive > 0 || u._fade < .3) continue;
    const q = ((t + u.i * 1.3) % 3.4) / 1.5; if (q >= 1) continue; const [x, y] = posePoint(u, .79, .615);
    ctx.save(); for (let k = 0; k < 6; k++) { const p = clamp(q * 1.35 - k * .07, 0, 1); if (p <= 0 || p >= 1) continue; ctx.globalAlpha = Math.sin(p * Math.PI) * .34; fxDot(x + u.dir * (6 + p * 74), y + 4 - p * p * 34 + Math.sin(k * 2 + t * 2) * 5 * p, 6 + p * 19, 5 + p * 14, B.isNight ? '#b9cbe2' : '#ffffff'); } ctx.restore();
  }
}

/* ---------- What moves under the snow: one low, soft swell in the colours of the ground ---------- */
// painted before the night falls over the picture, so it is never brighter than the snow it lifts
function ridgeDraw(trail, big) {
  const W = worldW(), pts = (trail || []).map(q => [q.x, clamp(1 - (time - q.t) * .8, 0, 1)]).filter(q => q[1] > 0); if (!pts.length) return;
  const head = trail.at(-1).x, r = 46 * big, lo = Math.min(...pts.map(p => p[0])) - r * 3, hi = Math.max(...pts.map(p => p[0])) + r * 3, top = [], n = Math.max(14, Math.round((hi - lo) / 10));
  for (let i = 0; i <= n; i++) {
    const x = lo + (hi - lo) * i / n; let h = 24 * big * Math.exp(-(((x - head) / (r * 1.3)) ** 2));
    for (let k = 0; k < pts.length; k += 2) { const d = (x - pts[k][0]) / r; if (d > -3 && d < 3) h = Math.max(h, 12 * big * pts[k][1] ** 1.5 * Math.exp(-d * d)); }
    top.push([x, floorAt(clamp(x, 2, W - 2)), h * (1 + .05 * Math.sin(x * .07) + .03 * Math.sin(x * .19 + 1))]);
  }
  const line = (k, dy) => { ctx.beginPath(); top.forEach(([x, y, h]) => ctx.lineTo(x, y - h * k + dy)); };
  ctx.save(); ctx.lineJoin = ctx.lineCap = 'round'; const y0 = floorAt(clamp(head, 2, W - 2));
  line(1, 0); for (let i = top.length; i--;) ctx.lineTo(top[i][0], top[i][1] + 16); ctx.closePath();
  const g = ctx.createLinearGradient(0, y0 - 26 * big, 0, y0 + 16); g.addColorStop(0, '#f2f7fc'); g.addColorStop(.5, '#d8e5f1'); g.addColorStop(.8, '#d8e5f1aa'); g.addColorStop(1, '#d8e5f100'); ctx.fillStyle = g; ctx.fill();
  ctx.save(); ctx.clip(); for (const [k, a, w] of [[.35, .16, 16], [.12, .2, 10]]) { ctx.globalAlpha = a; ctx.strokeStyle = '#7d9fc0'; ctx.lineWidth = w * big; line(k, 5); ctx.stroke(); } ctx.restore();
  const m = Math.round(9 * few()); for (let k = 0; k < m; k++) { // powder that slips off the swell
    const q = (time * (.6 + k % 3 * .15) + k * .618) % 1, s = k % 2 ? 1 : -1, x = head + s * (12 + q * 62 * big); ctx.globalAlpha = Math.sin(q * Math.PI) * .22; fxDot(x, floorAt(clamp(x, 2, W - 2)) - 16 * big * (1 - q) - 4, (12 + q * 22) * big, (5 + q * 9) * big, '#eaf2fa');
  }
  ctx.restore();
}
// everything that takes its light from the field: what is thrown, what tunnels, and the snow the great worm sits in
const _nightArts = new Map();
function nightArt(im) { // a painted thing as it looks at night
  if (!im?.complete || !im.naturalWidth) return im; let c = _nightArts.get(im); if (c) return c;
  c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const q = c.getContext('2d'); q.drawImage(im, 0, 0); q.globalCompositeOperation = 'multiply'; q.fillStyle = '#6c7fa6'; q.fillRect(0, 0, c.width, c.height); q.globalCompositeOperation = 'destination-in'; q.drawImage(im, 0, 0);
  c.naturalWidth = c.width; c.naturalHeight = c.height; c.complete = true; _nightArts.set(im, c); return c;
}
function underNight(t) {
  if (!B || B.ultShow || B.ultIntro) return;
  if (B.biomeIdx === 3) r4DebrisDraw();
  if (B.units.some(u => u.type === 60)) rbSeat(t);
  const act = B.state === 'b1act' && B.b1Act, b = B.big;
  if (act && act.ridge != null) ridgeDraw(act.trail, act.kind === 'b5_dive' ? 1.7 : 1);
  if (b?.rock && b.ridge != null && b.ph !== 'still' && b.ph !== 'up') ridgeDraw(b.trail, 1.7);
  for (const u of B.units) if (u._riseT != null) { u._dig = 1 - b5Sink((time - u._riseT) / .7); if (time - u._riseT > .7) { u._riseT = null; u._dig = 0; } } // out of the snow
  if (!r5Here()) return;
  ctx.save();
  if (act && act.ball != null) { const im = B5_ART.bigball, w = act.r * 2.3, y = floorAt(clamp(act.ball, 2, worldW() - 2)) - act.r * .86; ctx.globalAlpha = .3; fxDot(act.ball, y + act.r * .84, act.r, 9, '#0c1626'); ctx.globalAlpha = 1; if (im?.naturalWidth) { ctx.save(); ctx.translate(act.ball, y); ctx.rotate(act.spin || 0); ctx.drawImage(im, -w / 2, -w / 2, w, w * im.naturalHeight / im.naturalWidth); ctx.restore(); } }
  if (act && act.held && act.o) r5Cell(act.o.slot, act.held[0], act.held[1], act.W || act.o.w * r5Scale(act.o.slot), Math.sin(t * 30) * .03);
  for (const d of B.r5Bits || []) {
    if (d.t < 0) continue; const ang = d.ang + d.spin * d.t, size = d.size; ctx.globalAlpha = 1;
    if (d.hit) { ctx.globalAlpha = .35; fxDot(d.x - d.vx * .03, d.y - d.vy * .03, size * .8, size * .5, d.col, Math.atan2(d.vy, d.vx)); ctx.globalAlpha = 1; }
    if (d.im) { if (d.im.naturalWidth) { ctx.save(); ctx.translate(d.x, d.y); ctx.rotate(ang); ctx.drawImage(d.im, -size / 2, -size / 2, size, size * d.im.naturalHeight / d.im.naturalWidth); ctx.restore(); } }
    else if (d.whole) r5Cell(d.slot, d.x, d.y, size, ang); else r4Piece(d.slot, d.sx, d.sy, d.x, d.y, size, ang, BIOME_PROP_ARTS[4]);
  }
  ctx.restore();
}

/* ---------- The Stag's charge: it backs away, lowers its antlers, falls into a gallop and tosses its head ---------- */
function stagCharge(act, dt, u, hero, next, place, end) {
  const o = act.o, s = act.side, q = act.t;
  if (act.phase === 'ready') {
    const k = b5Sink(q / .8); u._low = .75 * k; u._walking = true; place(act.startX + s * 52 * k);
    if ((act.paw = (act.paw || 0) + dt) > .26) { act.paw = 0; b2Sfx('hoof'); wakeAdd(u.x - s * 60, s, .6); b5Snow(u.x - s * 60, 2, .9); }
    if (q > .9) { next('go'); b2Sfx('charge'); u._gallop = true; }
    return;
  }
  if (act.phase === 'go') {
    const d = act.stopX - u.x; act.v = Math.min(o.speed, (act.v || 90) + dt * (520 + Math.min(1, q / .5) * 1700));
    const m = Math.sign(d) * Math.min(Math.abs(d), act.v * dt), run = act.v / o.speed; u._gallop = true; u.moving = 1; u._walking = true;
    u._low = .45 + .55 * clamp(1 - (Math.abs(d) - 60) / 300, 0, 1); place(u.x + m);
    for (const f of [70, -50]) wakeAdd(u.x + s * f, -s, .35 + .5 * run);
    if ((act.beat = (act.beat || 0) + dt * (.5 + run)) > .2) { act.beat = 0; b2Sfx('hoof'); b5Snow(u.x + s * 60, 1, .9); }
    if (Math.abs(act.stopX - u.x) < 8 || q > 3) {
      if (Math.abs(hero.x - u.x) < 260) { act.met = true; wakeCrash(hero.x + s * 30, -s, 1.1); b2Sfx('snow_crash'); r4Hit(u, hero, o.mul, o.name, o.col); r4Knock(hero, -s, o.knock); b5Snow(hero.x, 6, 1.5); }
      u._gallop = false; u._low = 0; next('rest');
    }
    return;
  }
  if (act.phase === 'rest') { // the hooves dig in and the antlers go up
    const k = Math.min(1, q / .34); u._walking = false; u._spin = -.13 * Math.sin(Math.min(1, q / .5) * Math.PI); place(act.stopX - s * 40 * (1 - (1 - k) ** 3)); if (k < 1) wakeAdd(u.x - s * 40, -s, .6 * (1 - k));
    if (q > .7) { u._spin = 0; act.v = 0; next('back'); } return;
  }
  const d = act.backX - u.x; act.v = Math.min(560, act.v + dt * 900, 90 + Math.abs(d) * 3); u.dir = d >= 0 ? 1 : -1; u.moving = 1; u._walking = true; place(u.x + Math.sign(d) * Math.min(Math.abs(d), act.v * dt));
  if (rand() < dt * 9) b5Snow(u.x, 1, .8);
  if (Math.abs(act.backX - u.x) < 8 || q > 3.4) end();
}

/* ---------- Breath and steam in flight: a rolling cloud with a heart, not a picture that is pushed along ---------- */
const _puffs = {};
function puffOf(kind) { // one billow of the painted cloud, with a soft edge
  if (_puffs[kind]) return _puffs[kind]; const im = B5_ART.steam; // the frost cloud's own billows are full of splinters: in motion they look like stone
  if (!im?.complete || !im.naturalWidth) { im?.wake?.(); return null; }
  const c = document.createElement('canvas'), n = c.width = c.height = 144, q = c.getContext('2d'), [cx, cy, r] = [.66, .4, .29], s = im.naturalWidth;
  q.drawImage(im, (cx - r) * s, (cy - r) * s, 2 * r * s, 2 * r * s, 0, 0, n, n); q.globalCompositeOperation = 'destination-in';
  { q.globalCompositeOperation = 'source-atop'; q.fillStyle = kind === 'frost' ? '#bfe6ff88' : '#ffd2a04d'; q.fillRect(0, 0, n, n); q.globalCompositeOperation = 'destination-in'; }
  const g = q.createRadialGradient(n / 2, n / 2, n * .18, n / 2, n / 2, n * .5); g.addColorStop(0, '#000'); g.addColorStop(.6, '#000c'); g.addColorStop(1, '#0000'); q.fillStyle = g; q.fillRect(0, 0, n, n); return _puffs[kind] = c;
}
function vapourShot(p, ang) {
  const kind = p.b1Proj, im = puffOf(kind); if (!im) return false;
  const steam = kind === 'steam', sc = (p.b1Scale || 46) * (steam ? 1 : .92), age = p.age || 0, grow = Math.min(1, .45 + age * 2.2), C = Math.cos(ang), Q = Math.sin(ang), tr = p.trail || [];
  const puff = (x, y, s, r, a) => { ctx.globalAlpha = a; ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.drawImage(im, -s, -s, s * 2, s * 2); ctx.restore(); };
  ctx.save(); ctx.imageSmoothingEnabled = true;
  for (let i = 0; i < tr.length; i++) { // it thins out behind, and steam climbs as it cools
    const f = (i + 1) / tr.length, w = Math.sin(i * 1.9 + age * 7), x = tr[i][0] - Q * w * 9 * (1 - f), y = tr[i][1] + C * w * 9 * (1 - f) - (1 - f) * (steam ? 30 : 4);
    if (i % 2 === 0) puff(x, y, sc * (.34 + .5 * f) * grow, i * 1.3 + age * (i % 4 ? 1.6 : -1.6), .5 * f * f);
    if (i % 3 === 0) { ctx.globalAlpha = .8 * f; fxDot(x + w * 16, y + (steam ? 1 : -1) * (12 + 14 * (1 - f)), 2.6, 2.6, steam ? '#e6fffa' : '#ffffff'); }
  }
  ctx.globalAlpha = 1; light(p.x, p.y, sc * 2.1, steam ? '#ff9a5033' : '#a8e8ff44');
  for (let k = 0; k < 7; k++) { // billows that turn over one another
    const a = k * .898 + age * (k % 2 ? 3.4 : -2.6), r = sc * .46 * grow, front = Math.cos(a) * .5 + .5; puff(p.x + Math.cos(a) * r * C - Math.sin(a) * r * .8 * Q, p.y + Math.cos(a) * r * Q + Math.sin(a) * r * .8 * C, sc * (.5 + .16 * front + .05 * Math.sin(age * 11 + k * 2)) * grow, a * .7 + k, B.isNight ? .42 : .6);
  }
  ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = steam ? .16 : .1; const b = 1 + .12 * Math.sin(age * 19);
  fxDot(p.x - C * 4, p.y - Q * 4, sc * .62 * b, sc * .5 * b, steam ? '#ff8f3a' : '#59c8f5', ang); ctx.globalAlpha = .1; fxDot(p.x + C * sc * .16, p.y + Q * sc * .16, sc * .27 * b, sc * .22 * b, steam ? '#ffe2a8' : '#eafbff', ang);
  ctx.globalAlpha = .45; fxCrescent(p.x, p.y, sc * 1.04 * grow, sc * .22, steam ? '#ffdcae' : '#bfefff', ang); // the air it pushes ahead
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  if (!steam) { const ice = B5_ART.crystal; if (ice?.naturalWidth) for (let k = 0; k < 4; k++) { ctx.globalAlpha = .5; const o = (k - 1.5) * .42, wob = Math.sin(age * 13 + k * 2) * 4, d = sc * (.86 - Math.abs(k - 1.5) * .14) + wob, w = sc * (.72 - Math.abs(k - 1.5) * .12); ctx.save(); ctx.translate(p.x + Math.cos(ang + o) * d, p.y + Math.sin(ang + o) * d); ctx.rotate(ang + o * .55 - .3); ctx.drawImage(ice, -w / 2, -w / 2 * ice.naturalHeight / ice.naturalWidth, w, w * ice.naturalHeight / ice.naturalWidth); ctx.restore(); } }
  ctx.restore(); return true;
}

/* ---------- Companions called by a relic ---------- */
// [creature whose picture it wears, height, floats, colour turn]
const COMPANION_LOOK = { relic_sproutling: [21, 92, 0], relic_emberfly: [42, 96, 1], relic_dewwisp: [30, 96, 1], relic_pebble: [35, 92, 0], relic_sporemite: [33, 92, 0], relic_sunstag: [71, 116, 0, 'sepia(1) saturate(2.6) hue-rotate(-8deg)'], relic_frostmoth: [18, 104, 1, 'hue-rotate(-55deg) brightness(1.15)'], relic_starweaver: [55, 104, 0], relic_hollowking: [54, 112, 1], relic_sum_a3_beast: [71, 112, 0], relic_sum_a4_cage: [52, 112, 0] };
const _compSheets = {};
function companionSheet(id, im, filter) { // coloured once, then kept
  if (!filter) return im; if (_compSheets[id]) return _compSheets[id];
  const c = document.createElement('canvas'), k = Math.min(1, 1536 / im.naturalWidth); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k); const q = c.getContext('2d'); if (!('filter' in q)) return im;
  q.filter = filter; q.drawImage(im, 0, 0, c.width, c.height); return _compSheets[id] = c;
}
function companionDraw(m, t) {
  const L = COMPANION_LOOK[m.summonId], e = L && ENEMY_3STATE[L[0]], im = e?.idle; if (!im) return false;
  if (!im.complete || !im.naturalWidth) { im.wake?.(); return false; }
  const sheet = companionSheet(m.summonId, im, L[3]), W = sheet.naturalWidth || sheet.width, H = sheet.naturalHeight || sheet.height, cols = e.idleCols || e.idleFrames || 1, rows = e.idleRows || 1, n = e.idleFrames || 1, f = Math.floor(t * (e.idleFps || 8)) % n, fw = W / cols, fh = H / rows;
  const h = L[1], w = h * fw / fh, b = Math.sin(t * 2.6 + (m.bob || 0)), lift = L[2] ? 26 + b * 7 : 0, act = Math.max(0, m.recoil || 0), col = m.mDef.col || '#ffe875';
  fxDot(m.x, m.y - 2, w * .34, 7, '#12081866'); light(m.x, m.y - lift - h * .45, h * .8, col + '55');
  ctx.save(); ctx.translate(m.x + m.dir * act * 10, m.y - lift + 3); ctx.scale(m.dir * (1 - b * (L[2] ? 0 : .014)), 1 + b * (L[2] ? 0 : .022)); ctx.rotate(act * .12);
  ctx.imageSmoothingEnabled = true; ctx.drawImage(sheet, f % cols * fw, Math.floor(f / cols) * fh, fw, fh, -w / 2, -h * (e.footY || .96), w, h); ctx.restore();
  if (!m._told && B.elapsed > .4 && B.state === 'ready') { m._told = true; label(m, m.mDef.name, m.mDef.accent || col); } // it says once who it is
  return true;
}

/* ---------- Hooks ---------- */
{
  const over = drawBiome4Overlay; drawBiome4Overlay = function (t) { over(t); underNight(t); };
  const field = r5Field, b5f = b5Field, shot = drawBiome5Shot;
  drawBiome5Shot = function (p, ang) { return p.b5 && (p.b1Proj === 'steam' || p.b1Proj === 'frost') && vapourShot(p, ang) || shot(p, ang); };
  r5Field = function (t) { if (r5Here() && !B.ultShow && !B.ultIntro && B.state !== 'cinema') r5WarmRing(t); field(t); };
  b5Field = function (t) { ringerDraw(t); wakeDraw(t); bearBreath(t); b5f(t); };
}
