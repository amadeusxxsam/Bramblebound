/* Bramblebound 0.9 - Wings that beat, warmth you can feel, cold blows, the snail's living vapour and the fog that spoils your aim,
   creatures that stay in the dark, and the snowman's joints and moves. Builds on 06g, 06h and 06j. */

/* ---------- The Owl-Moth flies ---------- */
// It hovers with slow strokes and beats hard while it travels. Its own clock, so that a change of pace never makes the wings jump.
function owlBeat(a, t) {
  const dt = clamp(t - (a._wT0 ?? t), 0, .1); a._wT0 = t; a._wT ??= t;
  if (!dt) return a._wT;
  const act = B?.b1Act?.u === a ? B.b1Act : null, fly = act?.kind === 'wasp_sting' && act.phase !== 'strike' || act?.kind === 'r5_snuff' && act.phase === 'ready' || a._flyTargetX != null;
  a._wK = (a._wK || 0) + ((fly ? 1 : .16) - (a._wK || 0)) * Math.min(1, dt * (fly ? 12 : 4));
  const was = Math.floor(a._wT * 15 / 12 + .55); a._wT += dt * (1 + 1.75 * a._wK);
  if (fly && S.fx && Math.floor(a._wT * 15 / 12 + .55) !== was && B.units.includes(a)) { // each stroke throws powder down
    const [x, y] = posePoint(a, .25, .66); for (let k = 0; k < 3; k++) spawnSmoke(x + (rand() - .5) * 40, y + 10, -a.dir * (30 + rand() * 40), 70 + rand() * 50, 9 + rand() * 7, B.isNight ? 'rgba(142,164,194,.3)' : 'rgba(236,246,253,.5)', .5, 2);
  }
  return a._wT;
}
const owlDown = wt => .5 - .5 * Math.cos(((wt * 15 / 12 % 1) - .06) * Math.PI * 2); // 0 wings up, 1 wings down
const owlLift = (a, h) => { const p = (a._wT || 0) * 15 / 12 * Math.PI * 2; return h * .035 * (a._wK || 0) * Math.sin(p + .5); }; // the body rises on the stroke
// the painted strip ends with level wings: in flight the stroke goes on below the body
function owlBody(c, im, sx, sy, fw, fh, w, h, y, a) {
  const K = a?._wK || 0, D = owlDown(a?._wT || 0) ** 1.25 * .34 * K - .05 * K, n = 26, X = .56;
  if (K < .03) return c.drawImage(im, sx, sy, fw, fh, -w * .5, y, w, h);
  for (let i = 0; i < n; i++) { const u = X * i / n, d = 1 - (i + .5) / n, dy = D * d ** 1.55 * h; c.drawImage(im, sx + u * fw, sy, X / n * fw + 1, fh, (u - .5) * w, y + dy, X / n * w + .9, h * (1 - .1 * d * Math.max(0, D) * 2)); }
  c.drawImage(im, sx + X * fw, sy, (1 - X) * fw, fh, (X - .5) * w, y, (1 - X) * w, h);
}

/* ---------- Warmth: a pool of light on the snow that fades out where it ends ---------- */
function warmPool(o, t, a) {
  const R = R5_HEAT, W = worldW(), n = PHONE ? 16 : 26, y0 = floorAt(o.x), night = B.isNight, beat = 1 + .05 * Math.sin(t * 5.3 + o.x) + .04 * Math.sin(t * 8.9 + o.x * 2);
  ctx.globalAlpha = a * .2 * beat; light(o.x, y0 - 62, R * 1.02, '#ffae52', 150); // the air
  ctx.globalAlpha = a * .24 * beat; light(o.x, y0 - 40, R * .55, '#ffc873', 96);
  for (let i = 0; i < n; i++) { // the snow, following every hill
    const q = (i + .5) / n * 2 - 1, x = o.x + q * R * .94, e = clamp((1 - Math.abs(q)) / .42, 0, 1), k = e * e * (3 - 2 * e); if (x < 2 || x > W - 2) continue;
    const y = floorAt(x); ctx.globalAlpha = a * (night ? .16 : .26) * k * beat; light(x, y + 4, R * 3 / n + 22, night ? '#e8842e' : '#ffa648', night ? 42 : 30);
    ctx.globalAlpha = a * (night ? .13 : .24) * k * k * beat; light(x, y + 1, R * 2.4 / n + 16, night ? '#ffb464' : '#ffcf8a', 18);
  }
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const m = Math.round((PHONE ? 7 : 15) * (S.fx ? 1 : .4)); for (let k = 0; k < m; k++) { // embers drift up, and die as they cool
    const q = (t * (.16 + k % 4 * .03) + k * .618) % 1, x = o.x + ((k * .377 + .05) % 1 * 2 - 1) * R * .9 + Math.sin(t * 1.3 + k * 2) * 12; if (x < 2 || x > W - 2) continue;
    ctx.globalAlpha = a * Math.sin(q * Math.PI) * .8; fxDot(x, floorAt(x) - 6 - q * (70 + k % 3 * 26), 2.6 - q, 2.6 - q, k % 3 ? '#ffb347' : '#ffd98a');
  }
  ctx.restore();
}

/* ---------- A cold blow: powder, dust and frost, never fire ---------- */
function frostHit(x, y, dir = 0, k = 1, kind = 'snow', v = null) {
  if (!B) return; (B.r5Hits ??= []).push({ x, y, dir, k, kind, v, t: time, s: rand() * 9 }); if (B.r5Hits.length > 7) B.r5Hits.shift(); if (v) v._coldAt = time;
}
function frostDraw(t) {
  const L = B.r5Hits = (B.r5Hits || []).filter(h => time - h.t < 1.3); if (!L.length) return;
  const night = B.isNight, lite = few() * (PHONE ? .7 : 1), im = night ? nightArt(B5_ART.snowball) : B5_ART.snowball;
  const white = night ? '#b4c8e2' : '#ffffff', shade = night ? '#66809f' : '#bcd6ea', dust = night ? '#4f5a70' : '#aab4c0', ice = night ? '#8fc4e6' : '#8fd4f4';
  ctx.save();
  for (const h of L) {
    const age = time - h.t, q = age / 1.3, out = 1 - (1 - q) ** 3, steam = h.kind === 'steam', K = h.k, gy = floorAt(clamp(h.x, 2, worldW() - 2));
    if (age < .22) { ctx.globalAlpha = .55 * (1 - age / .22); light(h.x, h.y, (70 + age * 260) * K, steam ? '#ffd9b0' : ice); } // a breath of cold light, not a flash
    ctx.globalAlpha = .4 * (1 - q); light(h.x + h.dir * 40 * out, gy - 8, (60 + 150 * out) * K, dust, (15 + 16 * out) * K); // dust along the ground
    const n = Math.round(17 * lite); for (let i = 0; i < n; i++) { // the cloud: it bursts, hangs in the air and sinks
      const r1 = (i * .618 + h.s) % 1, r2 = (i * .377 + h.s * 2) % 1, an = i * 2.4 + h.s, d = (16 + 132 * r1) * out * K, px = h.x + Math.cos(an) * d + h.dir * (24 + 60 * r2) * out, py = h.y + Math.sin(an) * d * .72 + (steam ? -70 * q * (.4 + r2) : 34 * q * q), s = (19 + 25 * r2) * (.55 + 1.2 * out) * K;
      ctx.globalAlpha = (i % 3 ? .4 : .55) * (1 - q) ** 1.3 * (steam ? .8 : 1); light(px, py, s * 1.5, i % 3 ? white : shade, s * 1.2);
    }
    const bw = steam ? puffOf('steam') : puffOf('frost'); if (bw) for (let i = 0; i < 5; i++) { const an = i * 1.257 + h.s, d = 74 * out * K, s = (28 + 40 * out) * K; ctx.globalAlpha = (night ? .22 : .32) * (1 - q) ** 1.4; ctx.save(); ctx.translate(h.x + Math.cos(an) * d + h.dir * 30 * out, h.y + Math.sin(an) * d * .7 - (steam ? 50 * q : 0)); ctx.rotate(an + age * (i % 2 ? .9 : -.9)); ctx.drawImage(bw, -s, -s, s * 2, s * 2); ctx.restore(); }
    if (!steam) {
      if (im?.naturalWidth && age < .8) for (let i = 0; i < Math.round(8 * lite); i++) { const T = age / .8, r1 = (i * .618 + h.s) % 1, vx = (r1 - .5) * 230 + h.dir * 90, s = (7 + 11 * ((i * .377) % 1)) * K, y = Math.min(gy - 4, h.y - (60 + 90 * r1) * T * 1.6 + 260 * T * T); ctx.globalAlpha = 1 - T * T; ctx.save(); ctx.translate(h.x + vx * T, y); ctx.rotate(T * 8 * (r1 - .5)); ctx.drawImage(im, -s / 2, -s / 2, s, s); ctx.restore(); }
      for (let i = 0; i < Math.round(9 * lite); i++) { const r1 = (i * .618 + h.s) % 1, r2 = (i * .377 + h.s) % 1, x = h.x + (r1 - .5) * 190 * out * K + h.dir * 30 * out + Math.sin(t * 3 + i) * 6, y = h.y - 40 * r2 * out + 80 * q * q; ctx.globalAlpha = Math.sin(Math.min(1, q * 1.2 + .1) * Math.PI) * .8; if (i % 3) fxFlake(x, y, 4 + r2 * 4, night ? '#a9d4f0' : '#c4ecff', t + i); else fxGlint(x, y, 7, ice, 0); }
      if (h.v?.hp > 0) { const [cx, cy] = unitCenter(h.v); ctx.globalAlpha = .24 * (1 - q); light(cx, cy, 62, ice, 78); } // the cold stays on the skin
    }
  }
  ctx.restore();
}

/* ---------- The Vent Snail smokes ---------- */
const VENT_AT = { idle: [.405, .335], attack: [.545, .37], hit: [.345, .345] };
function ventDraw(t) {
  const im = puffOf('steam'); if (!im) return; ctx.save();
  for (const u of alive()) {
    if (u.type !== 68 || u._arrive > 0 || u._dig > .3) continue; const st = u._pose?.state || 'idle', fade = u._fade ?? 1, box = enemy3StateDrawBox(u), H = box.h, blow = u._ventK = (u._ventK || 0) + ((st === 'idle' ? 0 : 1) - (u._ventK || 0)) * .12;
    const [x, y] = posePoint(u, ...(VENT_AT[st] || VENT_AT.idle)), n = Math.round((PHONE ? 8 : 15) * Math.max(.6, few())), lean = (B.wind || 0) * .5 + (st === 'attack' ? u.dir * 34 : 0), dim = B.isNight ? .5 : .82;
    ctx.globalAlpha = fade * (.55 + .12 * Math.sin(t * 7) + .3 * blow); light(x, y, H * .1, '#ff9a3c', H * .06);
    for (let k = 0; k < n; k++) { // each billow is born small in the vent, climbs, turns, widens and thins out
      const v = .3 + blow * .35, q = (t * v + k / n + u.i * .37) % 1, w = Math.sin(t * 1.15 + q * 5.5 + u.i), px = x + w * q * H * .075 + lean * q * q * 1.5 + Math.sin(k * 7) * q * H * .03, py = y - (q ** .82) * H * (.36 + blow * .1), s = H * (.022 + .085 * q);
      ctx.globalAlpha = fade * dim * .62 * Math.min(1, q * 9) * (1 - q) ** 1.25; ctx.save(); ctx.translate(px, py); ctx.rotate(k * 1.7 + t * (k % 2 ? .5 : -.4)); ctx.drawImage(im, -s, -s, s * 2, s * 2); ctx.restore();
      ctx.globalAlpha = fade * dim * .2 * (1 - q); light(px, py, s * 1.5, q < .2 ? '#ffd2a0' : B.isNight ? '#93a9c4' : '#f4fbff');
    }
  }
  ctx.restore();
}

/* ---------- Fog: who stands in it cannot hold an aim ---------- */
function fogAdd(x, r, turns) {
  if (!r5Here()) return; const L = (B.r5Fog ??= []), near = L.find(f => !f.gone && Math.abs(f.x - x) < 110);
  if (near) { near.r = Math.max(near.r, r); near.turns = Math.max(near.turns, turns); return; }
  L.push({ x, r, turns, born: time }); if (L.length > 3) L.shift();
}
const fogOn = u => (B?.r5Fog || []).find(f => !f.gone && f.turns > 0 && Math.abs(f.x - u.x) < f.r * .95);
function fogClear(u) { const F = u._fogA; if (!F) return; u.angle = F.a; if (!B.charge) u.power = F.p; u._fogA = null; u._fogK = 0; }
// The hand wanders round the aim you ask for; what you really asked for is kept aside, so that stepping out gives it back
function fogAim(dt) {
  for (const f of B.r5Fog || []) if (f.turns <= 0) f.gone ??= time; if (B.r5Fog) B.r5Fog = B.r5Fog.filter(f => !f.gone || time - f.gone < 1);
  const u = actor(); if (!u || B.state !== 'ready' || !human(u)) return;
  const on = fogOn(u); u._fogK = clamp((u._fogK || 0) + (on ? dt * 1.8 : -dt * 3), 0, 1);
  if (!u._fogK) return fogClear(u);
  if (on && !u._fogSaid) { u._fogSaid = true; label(u, 'Your aim drifts!', '#d8fbf6', true); if (!B.r5FogTold) { B.r5FogTold = true; toast('Steam fogs your eyes: angle and power wander. Walk out of the cloud.'); } }
  const F = u._fogA ??= { a: u.angle, p: u.power, la: u.angle, lp: u.power }, drag = B.drag && B.drag[2], k = u._fogK, T = time;
  if (u.angle !== F.la) F.a = drag ? u.angle : clamp(F.a + u.angle - F.la, 5, 85);
  if (u.power !== F.lp) F.p = B.charge ? clamp(F.p + u.power - F.lp, 10, 100) : u.power;
  u.angle = F.la = Math.round(clamp(F.a + 16 * k * (.62 * Math.sin(T * 1.9) + .38 * Math.sin(T * 4.3 + 1.3)), 5, 85));
  if (drag || B.charge) u.power = F.p >= 100 ? 100 : clamp(Math.round((F.p + 19 * k * (.6 * Math.sin(T * 2.6 + 2) + .4 * Math.sin(T * 5.1))) * 10) / 10, 10, 99);
  F.lp = u.power;
}

/* ---------- Who the dark keeps ---------- */
// The lantern nearest to a creature is out: the dark has it, and nothing it does brings it back. Light it again, or let it come close.
function r5InDark(u) {
  if (B.arenaBg || !(B.isNight || (B.weather || 0) >= 2)) return false;
  const l = r5Props(R5_SLOT.lantern), d = o => Math.abs(o.x - u.x), o = l.reduce((a, b) => !a || d(b) < d(a) ? b : a, null);
  return !!o && o.out && !l.some(p => !p.out && d(p) < 420);
}
r5FadeStep = function (dt) {
  const hero = B.units[0];
  for (const u of B.units) {
    if (!isB5(u)) continue;
    const dark = r5Here() && r5InDark(u), near = hero ? clamp((340 - Math.abs(u.x - hero.x)) / 150, 0, 1) : 1;
    let goal = 1; if (dark) goal = u.type === 60 ? .5 : Math.max(.03, near); else if (r5Here() && !B.arenaBg && (B.weather || 0) >= 3 && u.type !== 60 && !r5Lit(u.x)) goal = Math.max(.66, near); // no gust makes it come and go
    u._inDark = dark; u._fade = (u._fade ?? 1) + (goal - (u._fade ?? 1)) * Math.min(1, dt * 1.7);
  }
};

/* ---------- The snowman: three balls on one another, a hat, two arms with elbows ---------- */
RIGS[72] = { snow: 1 };
const SNOW_CUT = {
  base: { e: [.5, .82, .275, .2], p: [.17, .84, .83, .84, .83, 1, .17, 1] },
  mid: { e: [.507, .562, .165, .124] },
  head: { p: [.3, .02, .5, .02, .56, .12, .74, .24, .74, .33, .69, .37, .76, .39, .76, .45, .66, .43, .665, .46, .6, .49, .5, .497, .43, .47, .405, .415, .32, .42, .31, .33, .39, .24, .36, .1] },
  lUp: { p: [.42, .472, .43, .55, .37, .57, .29, .605, .235, .575, .25, .525, .3, .525, .36, .485] },
  lLo: { p: [.315, .535, .3, .6, .235, .595, .18, .47, .145, .42, .15, .26, .33, .26, .335, .4, .275, .445, .275, .51] },
  rUp: { p: [.64, .51, .7, .52, .765, .555, .79, .6, .755, .635, .7, .6, .645, .575] },
  rLo: { p: [.725, .565, .735, .49, .73, .4, .87, .4, .87, .53, .8, .59, .78, .635, .73, .625] }
};
let _snowParts = null;
function snowParts(im) {
  if (_snowParts) return _snowParts; const S0 = 512, out = {};
  for (const n in SNOW_CUT) {
    const cv = document.createElement('canvas'); cv.width = cv.height = S0; const q = cv.getContext('2d'), { e, p } = SNOW_CUT[n]; q.filter = 'blur(1.3px)'; q.fillStyle = '#000';
    if (e) { q.beginPath(); q.ellipse(e[0] * S0, e[1] * S0, e[2] * S0, e[3] * S0, 0, 0, 7); q.fill(); } if (p) { q.beginPath(); for (let i = 0; i < p.length; i += 2) q.lineTo(p[i] * S0, p[i + 1] * S0); q.closePath(); q.fill(); }
    q.filter = 'none'; q.globalCompositeOperation = 'source-in'; q.drawImage(im, 0, 0, S0, S0); cv.naturalWidth = cv.naturalHeight = S0; cv.complete = true; out[n] = cv;
  }
  return _snowParts = out;
}
const SNOW_J = { waist: [.505, .67], neck: [.5, .485], lS: [.405, .515], lE: [.27, .565], rS: [.665, .552], rE: [.757, .598] };
function rigSnowman(c, im, w, h, footY, t, o, a) {
  const P = snowParts(im), J = SNOW_J, X = x => (x - .5) * w, Y = y => (y - footY) * h, s = a._sm ??= { t, x: a.x, j: 0, m: 0, mv: 0, h: 0, hv: 0, r: 0, rv: 0, c: 0 }, dt = clamp(t - s.t, 0, .05);
  if (dt > 0) { // the upper balls lag behind the lowest and swing out
    const dx = (a.x - s.x) * (a.dir || 1), vx = Math.abs(dx) > 60 ? 0 : clamp(dx / dt, -700, 700), vy = clamp(((a._jumpY || 0) - s.j) / dt, -700, 700); s.t = t; s.x = a.x; s.j = a._jumpY || 0;
    const want = clamp(-vx * .0007, -.2, .2) + Math.sin(t * 1.5 + a.i) * .018; s.mv += ((want - s.m) * 150 - s.mv * 9) * dt; s.m += s.mv * dt;
    s.hv += ((s.m * 1.25 + Math.sin(t * 1.5 + a.i - .7) * .028 - s.h) * 120 - s.hv * 7) * dt; s.h += s.hv * dt; // the head last of all
    s.rv += ((clamp(-vy * .0016, -.5, .75) - s.r) * 130 - s.rv * 9) * dt; s.r += s.rv * dt; // arms fly up when it falls
    const cock = a === actor() && B?.state === 'ready' && B.aiIntent && !/slam|pack/.test(B.aiIntent.b1Skill) ? 1 : 0; s.c += (cock - s.c) * Math.min(1, dt * 7);
  } else s.t = t;
  const sq = (o.crouch || 0) * .17 + .01 * Math.sin(t * 2.2 + a.i) - Math.min(.07, Math.abs(a._jumpY || 0) * .0016), sy = 1 - sq, sx = 1 + sq * .6, y0 = Y(.93), put = n => c.drawImage(P[n], X(0), Y(0), w, h);
  const at = ([x, y]) => [X(x), Y(y)], about = ([x, y], r) => { c.translate(x, y); c.rotate(r); c.translate(-x, -y); };
  c.save(); c.translate(0, y0); c.scale(sx, sy); c.translate(0, -y0); put('base'); c.restore();
  const drop = (y0 - Y(J.waist[1])) * (1 - sy), nod = s.h - s.m + (o.crouch || 0) * .08 + s.c * .05, W = at(J.waist), N = at(J.neck), up = Math.max(0, (o.crouch || 0)) * -.25;
  c.save(); c.translate(0, drop); about(W, s.m); c.save(); c.translate(W[0], W[1]); c.scale(1 + sq * .35, 1 - sq * .4); c.translate(-W[0], -W[1]); put('mid'); c.restore();
  const swing = Math.sin(t * 1.9 + a.i) * .05, arm = (S1, E1, u, f, a1, a2) => { c.save(); about(at(S1), a1); c.save(); about(at(E1), a2); put(f); c.restore(); put(u); c.restore(); };
  arm(J.rS, J.rE, 'rUp', 'rLo', -swing - s.r * .8 - s.c * .28 + up, -Math.sin(t * 1.9 + a.i - .6) * .07 - s.r * .5 + s.c * .25);
  c.save(); about(N, nod); put('head'); c.restore();
  arm(J.lS, J.lE, 'lUp', 'lLo', swing + s.r * .8 + s.c * .42 - up, Math.sin(t * 1.9 + a.i - .6) * .07 + s.r * .5 - s.c * .5 + s.c * Math.sin(t * 15) * .02);
  c.restore(); a._snowHead = { m: s.m, nod, drop, w, h, footY, t: time }; return true;
}
// where a point of the head has got to
function snowHeadPoint(u, pu, pv) {
  const H = u._snowHead; if (!H || time - H.t > .2) return [pu, pv]; const J = SNOW_J, X = x => (x - .5) * H.w, Y = y => (y - H.footY) * H.h;
  const turn = (x, y, [jx, jy], r) => { const C = Math.cos(r), Q = Math.sin(r), dx = x - X(jx), dy = y - Y(jy); return [X(jx) + dx * C - dy * Q, Y(jy) + dx * Q + dy * C]; };
  let [x, y] = turn(X(pu), Y(pv), J.neck, H.nod); [x, y] = turn(x, y, J.waist, H.m); return [x / H.w + .5, (y + H.drop) / H.h + H.footY];
}
// it has no legs: every step is a hop with a crouch before and a landing after
function snowHop(u, dt) {
  if (B.b1Act?.u === u || u.hp <= 0) { u._hop = null; return; }
  if (u._walkTargetX != null) { if (!(u._dig > 0) && Math.abs(u._walkTargetX - u.x) > 12) u._hop = { from: u.x, to: u._walkTargetX, t: 0 }; u._walkTargetX = null; }
  const H = u._hop; if (!H) return; H.t += dt;
  if (H.t < .14) u._crouch = H.t / .14;
  else if (H.t < .52) { u._crouch = 0; b2Hop(u, H.from, H.to, H.t - .14, .38, 40); u._seenX = u.x; }
  else { if (!H.down) { H.down = true; u.x = H.to; u.y = floorAt(u.x); u._jumpY = 0; b2Sfx('snow_hit'); b5Snow(u.x, 4, 1.1); } u._crouch = Math.max(0, 1 - (H.t - .52) / .2); if (H.t > .72) { u._crouch = 0; u._hop = null; } }
}
function snowPlan(u, pick, ready, hero, free) {
  const gap = hero ? Math.abs(hero.x - u.x) : 9999;
  if (u.hp < u.max * .5 && !u._packed) return pick('pack', '⛄ PACK SNOW', 'buff', '#dff4ff');
  if (ready('slam') && free && gap < 430) return pick('slam', '⛄ SNOW SLAM', 'heavy', '#dff4ff');
  pick('snowball', '⚪ SNOWBALL', 'attack', '#dff4ff');
}
function snowStep(act, dt, u, hero, next, place, end) {
  if (act.kind === 'b5_pack') { // it scoops snow back onto its body
    u._crouch = .5 + .5 * Math.sin(act.t * 13); if (rand() < dt * 34) { const s = rand() < .5 ? -1 : 1, x = u.x + s * (70 + rand() * 40); spawnSmoke(x, floorAt(clamp(x, 2, worldW() - 2)) - 8, -s * 130, -70, 13, B.isNight ? 'rgba(142,164,194,.45)' : 'rgba(240,248,255,.75)', .5, 1.3); }
    if (!act.done && act.t > .8) { act.done = true; heal(u, Math.round(u.max * .22)); b2Sfx('snow_rise'); }
    if (act.t > 1.15) { u._crouch = 0; end(.35); } return;
  }
  if (act.phase === 'ready') { u._crouch = Math.min(1, act.t / .26); if (act.t > .34) { u._crouch = 0; act.fromX = u.x; act.n = Math.max(1, Math.ceil(Math.abs(act.stopX - u.x) / 210)); act.i = 0; b2Sfx('leap'); next('hop'); } return; }
  if (act.phase === 'hop') { // short bounds, and the last one high
    const last = act.i === act.n - 1, a = act.fromX + (act.stopX - act.fromX) * act.i / act.n, b = act.fromX + (act.stopX - act.fromX) * (act.i + 1) / act.n;
    if (!b2Hop(u, a, b, act.t, last ? .5 : .32, last ? 150 : 52)) { u._seenX = u.x; return; } u._seenX = u.x;
    if (!last) { act.i++; act.t = 0; b2Sfx('snow_hit'); b5Snow(u.x, 4, 1.1); return; }
    b2Sfx('snow_crash'); b5Snow(u.x, 14, 2); B.shake = S.fx ? 13 : 0; wakeCrash(u.x - act.side * 20, -act.side, 1);
    if (Math.abs(hero.x - u.x) < 170) { r4Hit(u, hero, 1.2, '⛄ Snow Slam!', '#dff4ff'); r4Knock(hero, -act.side, 70); b5Effect(hero, 'chill', u); } next('rest'); return;
  }
  if (act.phase === 'rest') { u._crouch = Math.max(0, 1 - act.t / .4); if (act.t > .55) { u._crouch = 0; act.fromX = u.x; act.backX = safeSpawnX(b5X(u.x + act.side * 190), 90, worldW() - 90); u.dir = act.backX >= u.x ? 1 : -1; next('back'); } return; }
  if (b2Hop(u, act.fromX, act.backX, act.t, .5, 62)) { u._seenX = u.x; b5Snow(u.x, 4, 1.1); end(.35); }
}
// beaten, it is only snow again: hat, head and body roll apart
function snowFall(u) {
  const im = ENEMY_3STATE[72].idle, box = enemy3StateDrawBox(u); b2Sfx('snow_crash'); b5Snow(u.x, 14, 1.7); frostHit(u.x, u.y - box.h * .4, 0, 1.15); if (!r5Here() || !im?.naturalWidth) return;
  const P = snowParts(im); [['head', 1], ['mid', -1], ['base', .3], ['lLo', -1.6], ['rLo', 1.7]].forEach(([n, s], i) => r5Throw({ x: u.x, y: u.y - box.h * .4 - (i ? 0 : 26), at: clamp(u.x + s * (60 + rand() * 60), 20, worldW() - 20), T: .5 + rand() * .2, im: B.isNight ? nightArt(P[n]) : P[n], size: box.h * .86, ang: 0, spin: s * 2.4, sfx: 'snow_hit', col: '#dff4ff' }));
}

/* ---------- Hooks ---------- */
{
  const dmg = damage, kill = onEntityKilled, stepAll = step, turnEnd = onBiomeTurnEnd, field = b5Field;
  damage = function (v, d, attacker, opts) { // blows from close by; shots bring their own cloud
    const was = v.hp + (v.shield || 0), out = dmg(v, d, attacker, opts);
    if (B && attacker && attacker !== v && isB5(attacker) && !opts?.isReflect && B.state !== 'flight' && v.hp + (v.shield || 0) < was) { const [x, y] = unitCenter(v); frostHit(x, y, Math.sign(v.x - attacker.x), 1.1, 'snow', v); }
    return out;
  };
  onEntityKilled = function (v, k) { const out = kill(v, k); if (v?.type === 72) snowFall(v); return out; };
  step = function (dt) {
    if (B && !(B.hitstop > 0)) for (const u of B.units) if (u.type === 72) snowHop(u, dt);
    stepAll(dt); if (B?.biomeIdx === 4 && !(B.hitstop > 0)) fogAim(dt);
  };
  onBiomeTurnEnd = function (u) { turnEnd(u); if (!u.npc && B.r5Fog) for (const f of B.r5Fog) f.turns--; };
  b5Field = function (t) { ventDraw(t); field(t); frostDraw(t); };
}
