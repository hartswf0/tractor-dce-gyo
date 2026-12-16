// sources.js — the eleven drawn source images of M-41 R6 "The silver burns" (SCION 59: graphic constancy across sources).
// Each source is a complete picture in its own pixel space (w×h), drawn in ink and flat colour, with ONE round object in it.
// Where that object sits and how big it is are NOT typed here for the registration: build_sources.mjs draws each source's
// mask (draw(ctx, p, true) paints only the round object, white), measures its centroid and equal-area radius, and writes
// them to assets/ledger.json. The scene registers by those measured numbers (translation + uniform scale only).
// draw(ctx, p, mask): pure in p; p = the source's state (defaults = the original image exported to assets/sources/).
const TAU = Math.PI * 2, INK = '#17110c';
export function rng(seed) { let s = (seed * 2654435761) >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const nz = (x, sd = 0) => { const i = Math.floor(x), f = x - i, h = n => { const v = Math.sin((n + sd * 57.3) * 127.1) * 43758.5453; return v - Math.floor(v); }; const u = f * f * (3 - 2 * f); return (h(i) + (h(i + 1) - h(i)) * u) * 2 - 1; };
function ink(ctx, w) { ctx.lineWidth = w; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; }
function disc(ctx, x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); }
function ell(ctx, x, y, rx, ry, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, Math.max(.01, rx), Math.max(.01, ry), rot, 0, TAU); }
function fs(ctx, fill, w) { if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (w) { ink(ctx, w); ctx.stroke(); } }
function poly(ctx, pts, close = true) { ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); if (close) ctx.closePath(); }
function line(ctx, x0, y0, x1, y1, w, col = INK) { ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.lineWidth = w; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.stroke(); }
const PAT = {};
function dots(ctx, col, step, rad) {            // halftone: the print texture of the comic page
  const k = col + step + ':' + rad; if (!PAT[k]) { const c = new OffscreenCanvas(step, step), g = c.getContext('2d'); g.fillStyle = col;
    for (const [x, y] of [[step / 2, step / 2], [0, 0], [step, 0], [0, step], [step, step]]) { g.beginPath(); g.arc(x, y, rad, 0, TAU); g.fill(); } PAT[k] = c; }
  return ctx.createPattern(PAT[k], 'repeat');
}
function tone(ctx, col, step, rad) { ctx.save(); ctx.fillStyle = dots(ctx, col, step, rad); ctx.fill(); ctx.restore(); }   // halftone the current path
function capsule(ctx, x0, y0, x1, y1, r, fill, L) { for (const [w, c] of [[2 * r + 2 * L, INK], [2 * r, fill]]) line(ctx, x0, y0, x1, y1, w, c); }

// ---- shared pieces --------------------------------------------------------------------------------------------------
// The coin: a silver shekel. face 'head' (laurelled profile) or 'skull'; spin = turn about its vertical axis (radians), the
// other face shows when cos(spin) < 0; rot = rolling angle; stain = blood seeping from the centre; heat = red-hot.
export function coin(ctx, x, y, r, o = {}, L = 4) {
  const c = Math.cos(o.spin || 0), sx = Math.max(.035, Math.abs(c)), base = o.face || 'head';
  const face = c >= 0 ? base : (base === 'head' ? 'skull' : 'head'), heat = o.heat || 0;
  ctx.save(); ctx.translate(x, y);
  if (sx < .985) { const th = r * .13 * Math.sqrt(1 - sx * sx) * Math.sign(c || 1);          // the coin's milled edge while it turns
    ctx.save(); ctx.scale(1, 1); ell(ctx, -th, 0, r * sx, r); fs(ctx, heat > .3 ? '#b8461c' : '#6e7279', L); ctx.restore(); }
  ctx.scale(sx, 1); ctx.rotate(o.rot || 0);
  disc(ctx, 0, 0, r); ctx.fillStyle = '#c3c7cc'; ctx.fill();
  ctx.save(); ctx.clip(); ell(ctx, r * .28, r * .32, r * .95, r * .9); ctx.fillStyle = '#9da2aa'; ctx.fill();   // flat two-tone shading
  disc(ctx, -r * .35, -r * .4, r * .32); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fill(); ctx.restore();
  disc(ctx, 0, 0, r); ink(ctx, L * 1.1); ctx.stroke();
  disc(ctx, 0, 0, r * .84); ink(ctx, L * .55); ctx.stroke();
  ctx.fillStyle = INK; for (let i = 0; i < 44; i++) { const a = i / 44 * TAU; disc(ctx, Math.cos(a) * r * .92, Math.sin(a) * r * .92, r * .022); ctx.fill(); }
  if (face === 'head') coinHead(ctx, r, L); else coinSkull(ctx, r, L);
  if (o.stain) { ctx.save(); disc(ctx, 0, 0, r * .99); ctx.clip(); ctx.beginPath(); const R0 = r * 1.15 * o.stain;
    for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, rr = R0 * (1 + .22 * nz(i * .7, 3) + .1 * Math.sin(a * 5)); i ? ctx.lineTo(Math.cos(a) * rr + r * .05, Math.sin(a) * rr + r * .08) : ctx.moveTo(Math.cos(a) * rr + r * .05, Math.sin(a) * rr + r * .08); }
    ctx.closePath(); ctx.globalAlpha = .82; ctx.fillStyle = '#7a0d12'; ctx.fill(); ctx.restore(); }
  if (heat) { ctx.save(); disc(ctx, 0, 0, r); ctx.clip(); const g = ctx.createRadialGradient(0, 0, r * .1, 0, 0, r);
    g.addColorStop(0, `rgba(255,236,170,${.9 * heat})`); g.addColorStop(.55, `rgba(255,107,53,${.85 * heat})`); g.addColorStop(1, `rgba(170,30,10,${.9 * heat})`);
    ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = g; ctx.fillRect(-r, -r, 2 * r, 2 * r); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = .55 * heat; ctx.fill(); ctx.restore(); }
  ctx.restore();
}
function coinHead(ctx, r, L) {                     // a laurelled head in profile, facing right (after the Tyrian shekel type)
  const u = r * .78, P = [[-.32, .74], [-.5, .3], [-.56, -.05], [-.42, -.45], [-.1, -.64], [.2, -.56], [.36, -.36], [.38, -.18], [.54, -.02], [.4, .04], [.44, .12], [.37, .17], [.41, .27], [.3, .36], [.16, .4], [.18, .74]];
  ctx.beginPath(); P.forEach(([a, b], i) => i ? ctx.lineTo(a * u, b * u) : ctx.moveTo(a * u, b * u)); ctx.closePath(); ctx.fillStyle = '#868c95'; ctx.fill(); ink(ctx, L * .7); ctx.stroke();
  ctx.fillStyle = INK; for (let i = 0; i < 9; i++) { const a = -2.6 + i * .34; disc(ctx, -.18 * u + Math.cos(a) * .3 * u, -.1 * u + Math.sin(a) * .3 * u, .055 * u); ctx.fill(); }  // curls
  for (let i = 0; i < 9; i++) { const a = 2.2 - i * .42, cx = -.06 * u + Math.cos(a) * .5 * u, cy = -.06 * u - Math.abs(Math.sin(a)) * .52 * u + .1 * u;
    ell(ctx, cx, cy, .11 * u, .045 * u, a + 1.2); fs(ctx, '#b9bec5', L * .45); }                                                                          // laurel
  ell(ctx, .26 * u, -.2 * u, .07 * u, .035 * u); fs(ctx, '#e8eaee', L * .45);
}
function coinSkull(ctx, r, L) {
  const u = r * .8;
  ctx.beginPath(); ctx.arc(0, -.12 * u, .52 * u, Math.PI * .82, Math.PI * .18 + TAU); ctx.lineTo(.3 * u, .22 * u); ctx.lineTo(.27 * u, .5 * u); ctx.lineTo(-.27 * u, .5 * u); ctx.lineTo(-.3 * u, .22 * u); ctx.closePath();
  ctx.fillStyle = '#ece4d0'; ctx.fill(); ink(ctx, L * .8); ctx.stroke();
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * .21 * u, -.08 * u, .15 * u, .13 * u, s * .25, 0, TAU); ctx.fillStyle = INK; ctx.fill(); }
  ctx.beginPath(); ctx.moveTo(0, .06 * u); ctx.lineTo(.07 * u, .2 * u); ctx.lineTo(-.07 * u, .2 * u); ctx.closePath(); ctx.fill();
  for (let i = -3; i <= 3; i++) line(ctx, i * .075 * u, .3 * u, i * .075 * u, .48 * u, L * .45);
  line(ctx, -.25 * u, .3 * u, .25 * u, .3 * u, L * .45); line(ctx, -.45 * u, -.32 * u, -.2 * u, -.45 * u, L * .35); line(ctx, .32 * u, -.52 * u, .1 * u, -.38 * u, L * .35);
}
function smallCoin(ctx, x, y, r, L, tilt = 0, dark = false) {
  ell(ctx, x, y, r, r * (1 - tilt)); fs(ctx, dark ? '#80858d' : '#b9bec4', L * .6);
  ell(ctx, x, y, r * .72, r * .72 * (1 - tilt)); ink(ctx, L * .35); ctx.stroke(); ell(ctx, x + r * .08, y, r * .3, r * .36 * (1 - tilt)); ctx.fillStyle = '#7f858e'; ctx.fill();
}
// An open hand seen from the palm side, fingers toward -y. curl 0..1 folds the fingers toward the viewer.
export function hand(ctx, x, y, s, o = {}, L = 4) {
  const skin = o.skin || '#d9a27a', sh = o.shade || '#b57d57', curl = o.curl || 0;
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); if (o.flip) ctx.scale(-1, 1);
  if (o.sleeve) { poly(ctx, [[-.62 * s, .62 * s], [.62 * s, .62 * s], [.8 * s, 3.2 * s], [-.8 * s, 3.2 * s]]); fs(ctx, o.sleeve, L); ctx.save(); ctx.clip(); for (let i = -3; i <= 3; i++) line(ctx, i * .22 * s, .7 * s, i * .26 * s, 3.2 * s, L * .5, 'rgba(0,0,0,.25)'); ctx.restore(); }
  poly(ctx, [[-.45 * s, .2 * s], [.45 * s, .2 * s], [.5 * s, .75 * s], [-.5 * s, .75 * s]]); fs(ctx, skin, L);
  const F = [[-.38, 1.0, .165], [-.13, 1.13, .175], [.12, 1.08, .17], [.36, .86, .15]];
  for (const [a, len, w] of F) { const bx = Math.sin(a) * .6 * s, by = -Math.cos(a) * .6 * s, l = len * s * (1 - .62 * curl);
    const tx = bx + Math.sin(a) * l, ty = by - Math.cos(a) * l; capsule(ctx, bx, by, tx, ty, w * s, curl > .5 ? sh : skin, L);
    line(ctx, bx + Math.sin(a) * l * .55 - w * s * .5, by - Math.cos(a) * l * .55, bx + Math.sin(a) * l * .55 + w * s * .5, by - Math.cos(a) * l * .55, L * .4); }
  const ta = -1.0 - .3 * curl; capsule(ctx, -.62 * s, .05 * s, -.62 * s + Math.sin(ta) * .7 * s * (1 - .3 * curl), .05 * s - Math.cos(ta) * .7 * s * (1 - .3 * curl), .19 * s, skin, L);
  ell(ctx, 0, 0, .8 * s, .74 * s); fs(ctx, skin, L);
  ctx.save(); ell(ctx, 0, 0, .8 * s, .74 * s); ctx.clip(); ell(ctx, .3 * s, .45 * s, .7 * s, .5 * s); tone(ctx, sh, Math.max(3, s * .07), Math.max(1, s * .022)); ctx.restore();
  ctx.beginPath(); ctx.moveTo(-.55 * s, -.2 * s); ctx.quadraticCurveTo(0, -.05 * s, .5 * s, -.32 * s); ink(ctx, L * .5); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-.5 * s, .05 * s); ctx.quadraticCurveTo(-.05 * s, .1 * s, .3 * s, -.05 * s); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-.25 * s, .55 * s); ctx.quadraticCurveTo(-.35 * s, .1 * s, -.45 * s, -.25 * s); ctx.stroke();
  if (o.burn) { ctx.save(); ell(ctx, 0, 0, .8 * s, .74 * s); ctx.clip(); const g = ctx.createRadialGradient(o.bx || 0, o.by || 0, 0, o.bx || 0, o.by || 0, s * .95);
    g.addColorStop(0, `rgba(190,20,10,${.85 * o.burn})`); g.addColorStop(1, 'rgba(190,20,10,0)'); ctx.fillStyle = g; ctx.fillRect(-s, -s, 2 * s, 2 * s); ctx.restore(); }
  ctx.restore();
}
// A face, frontal and round. mouth 0..1 (the voice), fear 0..1.
export function face(ctx, x, y, R, o = {}, L = 4) {
  const m = cl(o.mouth || 0), skin = o.skin || '#d6a07a';
  ctx.save(); ctx.translate(x, y);
  disc(ctx, 0, 0, R); fs(ctx, skin, L * 1.1);
  ctx.save(); disc(ctx, 0, 0, R); ctx.clip(); ell(ctx, R * .45, R * .2, R * .7, R * 1.1); tone(ctx, '#a8704c', Math.max(3, R * .05), Math.max(1, R * .016)); ctx.restore();
  ctx.beginPath(); ctx.moveTo(-R * .98, R * .05); ctx.quadraticCurveTo(-R * .95, R * 1.05, 0, R * 1.32); ctx.quadraticCurveTo(R * .95, R * 1.05, R * .98, R * .05);       // beard
  ctx.quadraticCurveTo(R * .7, R * .3, R * .35, R * .22); ctx.quadraticCurveTo(0, R * .16, -R * .35, R * .22); ctx.quadraticCurveTo(-R * .7, R * .3, -R * .98, R * .05); fs(ctx, '#2c1d14', L);
  ctx.save(); ctx.clip(); for (let i = 0; i < 16; i++) { const a = .2 + i / 15 * 2.7; line(ctx, Math.cos(a) * R * .5, Math.sin(a) * R * .5 + R * .3, Math.cos(a) * R * 1.1, Math.sin(a) * R * 1.1 + R * .3, L * .4, '#5a3e2c'); } ctx.restore();
  ell(ctx, 0, R * .5, R * (.2 + .12 * m), R * (.04 + .3 * m)); fs(ctx, '#2a0a08', L * .8);                                       // mouth
  if (m > .15) { ctx.save(); ell(ctx, 0, R * .5, R * (.2 + .12 * m), R * (.04 + .3 * m)); ctx.clip(); ctx.fillStyle = '#efe6d6'; ctx.fillRect(-R * .3, R * .5 - R * (.04 + .3 * m), R * .6, R * .09); ell(ctx, 0, R * .5 + R * .3 * m, R * .18, R * .12); ctx.fillStyle = '#a3141c'; ctx.fill(); ctx.restore(); }
  for (const s of [-1, 1]) { ell(ctx, s * R * .37, -R * .12, R * .2, R * (.11 + .05 * (o.fear ?? 1))); fs(ctx, '#f3efe6', L * .7);
    disc(ctx, s * R * .37 + R * .03 * s, -R * .1, R * .055); ctx.fillStyle = INK; ctx.fill();
    ctx.beginPath(); ctx.moveTo(s * R * .62, -R * .3); ctx.quadraticCurveTo(s * R * .4, -R * .44, s * R * .12, -R * .5); ink(ctx, L * 1.6); ctx.stroke(); }  // brows up in the middle
  ctx.beginPath(); ctx.moveTo(-R * .02, -R * .2); ctx.lineTo(-R * .1, R * .18); ctx.quadraticCurveTo(0, R * .24, R * .1, R * .17); ink(ctx, L * .7); ctx.stroke();
  for (let i = 0; i < 3; i++) line(ctx, -R * .3 + i * R * .3, -R * .66 + (i % 2) * R * .03, -R * .2 + i * R * .3, -R * .64 + (i % 2) * R * .03, L * .45);   // furrows
  for (const [dx, dy, k] of [[.62, -.55, 1], [-.7, -.35, .8], [.78, -.1, .7]]) { if (!o.sweat) break; const sx = dx * R, sy = dy * R + (o.sweat || 0) * R * .12 * k;
    ctx.beginPath(); ctx.moveTo(sx, sy - R * .09); ctx.quadraticCurveTo(sx + R * .05, sy + R * .02, sx, sy + R * .04); ctx.quadraticCurveTo(sx - R * .05, sy + R * .02, sx, sy - R * .09); fs(ctx, '#cfe6f2', L * .4); }
  ctx.restore();
}
function hood(ctx, x, y, R, col, L) {               // headcloth framing a round face
  ctx.beginPath(); ctx.moveTo(x - R * 1.5, y + R * 2.2); ctx.quadraticCurveTo(x - R * 1.62, y - R * 1.0, x - R * .2, y - R * 1.42); ctx.quadraticCurveTo(x + R * 1.5, y - R * 1.3, x + R * 1.55, y + R * 2.2); ctx.closePath(); fs(ctx, col, L);
  ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(0,0,0,.28)'; ell(ctx, x + R * .9, y + R * .6, R * .9, R * 2); ctx.fill();
  for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.moveTo(x - R * 1.3 + i * R * .42, y + R * 2.2); ctx.quadraticCurveTo(x - R * 1.2 + i * R * .4, y + R * .6, x - R * 1.05 + i * R * .36, y - R * .9); ink(ctx, L * .45); ctx.stroke(); } ctx.restore();
  ctx.beginPath(); ctx.ellipse(x, y - R * .62, R * 1.12, R * .5, 0, Math.PI * 1.05, Math.PI * 1.95); ctx.lineWidth = R * .16; ctx.strokeStyle = '#5c2a12'; ctx.stroke();
}

// ---- the sources ------------------------------------------------------------------------------------------------------
// Each: id, title, category (object class), purpose (its social use here), tags, round (what the mask is), w, h, defaults, draw.
export const SOURCES = {
  S01: { id: 'S01', title: 'silver shekel in an open palm', category: 'coin', purpose: 'payment', tags: ['metal', 'money', 'hand', 'R2 silver'], round: 'the coin disc',
    w: 1300, h: 800, defaults: { pile: 29, stain: 0, heat: 0, curl: 0, spin: 0, lift: 0, t: 0, robe: '#ffb347', face: 'head' },
    draw(ctx, p, mask) {
      const L = 118 / 40, cx = 650, cy = 300, s = 200, r = 118;
      const lift = p.lift || 0, cr = r * (1 + .28 * lift), cyy = cy - 30 * lift;
      if (mask) { if (Math.cos(p.spin || 0) >= 0 || true) disc(ctx, cx, cyy, cr); ctx.fillStyle = '#fff'; ctx.fill(); return; }
      ctx.fillStyle = '#2a1c13'; ctx.fillRect(0, 0, this.w, this.h);                                  // a dark table in lamplight
      for (let i = 0; i < 9; i++) line(ctx, 0, 40 + i * 95, this.w, 60 + i * 95, L * .8, '#1a110b');
      ctx.beginPath(); ctx.rect(0, 0, this.w, this.h); tone(ctx, '#3a281b', 9, 2.4);
      const g = ctx.createRadialGradient(cx, cy, 50, cx, cy, 700); g.addColorStop(0, 'rgba(255,190,110,.22)'); g.addColorStop(1, 'rgba(0,0,0,.35)'); ctx.fillStyle = g; ctx.fillRect(0, 0, this.w, this.h);
      const R2 = rng(41); const loose = []; for (let i = 0; i < 12; i++) loose.push([R2() * this.w, 560 + R2() * 220, 30 + R2() * 8]);
      for (const [x, y, rr] of loose) if (Math.abs(x - cx) > 260) smallCoin(ctx, x, y, rr, L, .35, true);
      hand(ctx, cx, cy + 60, s, { curl: p.curl, sleeve: p.robe, burn: p.heat, bx: 0, by: -60 }, L);
      const R = rng(7); const n = Math.floor(p.pile);
      for (let i = 0; i < 29; i++) { const a = R() * TAU, d = 90 + R() * 95, x = cx + Math.cos(a) * d * 1.05, y = cy + 55 + Math.sin(a) * d * .62, rr = 34 + R() * 8, k = p.pile - i;
        if (k <= 0) continue; const f = cl(k), drop = (1 - f) * (1 - f) * 420; smallCoin(ctx, x, y - drop, rr, L, .3); }
      if (lift > 0) { ell(ctx, cx, cy + 30, cr * .9, cr * .5); ctx.fillStyle = `rgba(40,20,10,${.35 * lift})`; ctx.fill(); }
      coin(ctx, cx, cyy, cr, { face: p.face, spin: p.spin, stain: p.stain, heat: p.heat }, L);
      if (p.heat > 0) for (let k = 0; k < 4; k++) { ctx.beginPath(); const x0 = cx - 70 + k * 46;                   // smoke off the burning palm
        for (let j = 0; j <= 24; j++) { const yy = cyy - 40 - j * 18 * p.heat, xx = x0 + 26 * nz(j * .25 - p.t * 1.6, k + 2) * (j / 24 + .3); j ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); }
        ctx.lineWidth = 18 + k * 3; ctx.strokeStyle = `rgba(210,200,190,${.22 * p.heat})`; ctx.lineCap = 'round'; ctx.stroke(); ctx.lineWidth = 3; ctx.strokeStyle = `rgba(40,30,25,${.35 * p.heat})`; ctx.stroke(); }
    } },
  S02: { id: 'S02', title: 'the cistern mouth from above', category: 'well', purpose: 'a trap (R0: the brother in the pit)', tags: ['stone', 'earth', 'R0 cistern'], round: 'the dark mouth inside the stones',
    w: 2300, h: 1280, defaults: {},
    draw(ctx, p, mask) {
      const L = 260 / 40, cx = 1150, cy = 520, r = 260;
      if (mask) { disc(ctx, cx, cy, r); ctx.fillStyle = '#fff'; ctx.fill(); return; }
      ctx.fillStyle = '#c99d5e'; ctx.fillRect(0, 0, this.w, this.h); ctx.beginPath(); ctx.rect(0, 0, this.w, this.h); tone(ctx, '#a97b42', 18, 5);
      const R = rng(2); for (let i = 0; i < 90; i++) { const x = R() * this.w, y = R() * this.h; if (Math.hypot(x - cx, y - cy) < 430) continue; ell(ctx, x, y, 8 + R() * 22, 6 + R() * 14, R() * 3); fs(ctx, '#9a8a72', L * .4); }
      for (const [a, l] of [[-.5, 620], [.2, 680], [2.6, 560]]) { const x0 = cx + Math.cos(a) * 420, y0 = cy + Math.sin(a) * 420;           // the brothers' shadows
        ctx.beginPath(); ctx.ellipse(x0 + Math.cos(a) * l / 2, y0 + Math.sin(a) * l / 2, l / 2, 70, a, 0, TAU); ctx.fillStyle = 'rgba(60,35,15,.45)'; ctx.fill(); }
      const n = 20; for (let i = 0; i < n; i++) { const a0 = i / n * TAU + .03, a1 = (i + 1) / n * TAU - .03, ro = 380 + 30 * R(), ri = r - 4;
        ctx.beginPath(); ctx.arc(cx, cy, ro, a0, a1); ctx.arc(cx, cy, ri, a1, a0, true); ctx.closePath(); fs(ctx, i % 3 ? '#8f8577' : '#a2988a', L); }
      const g = ctx.createRadialGradient(cx, cy, 10, cx, cy, r); g.addColorStop(0, '#020202'); g.addColorStop(.75, '#0b0806'); g.addColorStop(1, '#2a2018');
      disc(ctx, cx, cy, r); ctx.fillStyle = g; ctx.fill(); ink(ctx, L * 1.2); ctx.stroke();
      disc(ctx, cx, cy, r * .82); ctx.lineWidth = L * .5; ctx.strokeStyle = 'rgba(120,100,80,.35)'; ctx.stroke();
      const jx = cx + 14, jy = cy + 20;                                                                   // far below: a coat of many colours
      ctx.save(); ell(ctx, jx, jy, 26, 18); ctx.clip(); ['#c8302a', '#e0b030', '#2f6fb0', '#3a9a4a', '#c8302a'].forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(jx - 26 + i * 11, jy - 20, 11, 40); }); ctx.restore();
      disc(ctx, jx - 2, jy - 20, 9); ctx.fillStyle = '#3a2516'; ctx.fill();
      ctx.beginPath(); ctx.moveTo(cx + Math.cos(-.9) * 400, cy + Math.sin(-.9) * 400); ctx.quadraticCurveTo(cx + 120, cy - 120, jx + 20, jy - 10); ctx.lineWidth = L * .9; ctx.strokeStyle = '#d8c39a'; ctx.stroke();
    } },
  S03: { id: 'S03', title: 'an open grain sack from above, money in the grain', category: 'sack', purpose: 'storage; the money returns (R4)', tags: ['burlap', 'grain', 'R4 sack'], round: 'the rolled mouth of the sack',
    w: 1800, h: 1000, defaults: {},
    draw(ctx, p, mask) {
      const L = 200 / 40, cx = 900, cy = 420, r = 200;
      if (mask) { disc(ctx, cx, cy, r); ctx.fillStyle = '#fff'; ctx.fill(); return; }
      ctx.fillStyle = '#4a4038'; ctx.fillRect(0, 0, this.w, this.h);
      for (let x = -40; x < this.w; x += 230) for (let y = -60; y < this.h; y += 170) { ctx.beginPath(); ctx.rect(x + (y / 170 % 2) * 115, y, 230, 170); ink(ctx, L * .5); ctx.stroke(); }
      ctx.beginPath(); ctx.rect(0, 0, this.w, this.h); tone(ctx, '#3a322c', 14, 3.5);
      const R = rng(3); ctx.beginPath(); for (let i = 0; i <= 36; i++) { const a = i / 36 * TAU, rr = 420 + 40 * Math.sin(a * 5 + 1) + 25 * R(); i ? ctx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * .92) : ctx.moveTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * .92); }
      ctx.closePath(); fs(ctx, '#a9824e', L); ctx.save(); ctx.clip();
      for (let i = -40; i < 40; i++) { line(ctx, cx + i * 22 - 500, cy - 500, cx + i * 22 + 500, cy + 500, 2, 'rgba(70,45,20,.35)'); line(ctx, cx + i * 22 + 500, cy - 500, cx + i * 22 - 500, cy + 500, 2, 'rgba(70,45,20,.25)'); }
      for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + .2; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * 215, cy + Math.sin(a) * 215); ctx.quadraticCurveTo(cx + Math.cos(a + .15) * 330, cy + Math.sin(a + .15) * 330, cx + Math.cos(a + .05) * 450, cy + Math.sin(a + .05) * 450); ink(ctx, L * .6); ctx.stroke(); }
      ctx.restore();
      disc(ctx, cx, cy, r); fs(ctx, '#c9a464', L * 1.1); disc(ctx, cx, cy, r * .84); fs(ctx, '#e1b84a', L * .8);
      ctx.save(); disc(ctx, cx, cy, r * .84); ctx.clip(); const G = rng(31);
      for (let i = 0; i < 520; i++) { const a = G() * TAU, d = Math.sqrt(G()) * r * .86; ell(ctx, cx + Math.cos(a) * d, cy + Math.sin(a) * d, 7, 4, G() * 3); ctx.fillStyle = G() < .5 ? '#b98a2a' : '#f2d27a'; ctx.fill(); }
      smallCoin(ctx, cx + 52, cy - 38, 44, L * .8, .25); ell(ctx, cx + 30, cy - 5, 40, 14); ctx.fillStyle = '#d9b04a'; ctx.fill();
      ctx.fillStyle = 'rgba(80,50,10,.35)'; ell(ctx, cx - 30, cy + 40, r * .7, r * .6); ctx.fill(); ctx.restore();
      for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; line(ctx, cx + Math.cos(a) * r * .86, cy + Math.sin(a) * r * .86, cx + Math.cos(a + .12) * r * .99, cy + Math.sin(a + .12) * r * .99, L * .4); }
    } },
  S04: { id: 'S04', title: 'a round loaf broken by two hands', category: 'bread', purpose: 'food made into a body (R5)', tags: ['crust', 'cloth', 'hands', 'R5 loaf'], round: 'the loaf',
    w: 1900, h: 1060, defaults: {},
    draw(ctx, p, mask) {
      const L = 210 / 40, cx = 950, cy = 420, r = 210;
      if (mask) { disc(ctx, cx, cy, r); ctx.fillStyle = '#fff'; ctx.fill(); return; }
      ctx.fillStyle = '#e4d6b8'; ctx.fillRect(0, 0, this.w, this.h);
      for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.moveTo(i * 170 - 80, 0); ctx.quadraticCurveTo(i * 170 + 40, this.h / 2, i * 170 - 30, this.h); ink(ctx, L * .4); ctx.stroke(); }
      ctx.beginPath(); ctx.rect(0, 0, this.w, this.h); tone(ctx, '#c9b894', 16, 3);
      disc(ctx, 1640, 130, 95); fs(ctx, '#7f6a4a', L); disc(ctx, 1640, 130, 72); fs(ctx, '#5a0c14', L * .6);         // the cup, at the edge
      hand(ctx, cx - 300, cy + 120, 150, { rot: 1.2, curl: .85, sleeve: '#e9e2d0' }, L);
      hand(ctx, cx + 300, cy + 120, 150, { rot: -1.2, curl: .85, sleeve: '#e9e2d0', flip: true }, L);
      disc(ctx, cx, cy, r); fs(ctx, '#c4863c', L * 1.1);
      ctx.save(); disc(ctx, cx, cy, r); ctx.clip(); ell(ctx, cx + 70, cy + 80, r * .9, r * .7); tone(ctx, '#8f5520', 14, 4);
      const R = rng(4); for (let i = 0; i < 26; i++) { const a = R() * TAU, d = Math.sqrt(R()) * r * .85; ell(ctx, cx + Math.cos(a) * d, cy + Math.sin(a) * d, 14, 7, R() * 3); ctx.fillStyle = '#f0dfc0'; ctx.fill(); }
      ctx.restore();
      for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI + .4; line(ctx, cx - Math.cos(a) * r * .55, cy - Math.sin(a) * r * .55, cx + Math.cos(a) * r * .55, cy + Math.sin(a) * r * .55, L * .6, '#7a4416'); }
      const tear = [[cx - 20, cy - r - 4], [cx + 10, cy - 120], [cx - 25, cy - 40], [cx + 18, cy + 50], [cx - 12, cy + 130], [cx + 8, cy + r + 4]];
      poly(ctx, tear, false); ctx.lineWidth = L * 3.4; ctx.strokeStyle = '#efd39a'; ctx.stroke(); ink(ctx, L * .7); ctx.stroke();
    } },
  S05: { id: 'S05', title: "a money-changer's brass pan with thirty coins", category: 'pan', purpose: 'exchange: weighing the price', tags: ['brass', 'wood', 'hand', 'trade'], round: 'the brass pan',
    w: 1800, h: 1000, defaults: { take: 0 },
    draw(ctx, p, mask) {
      const L = 200 / 40, cx = 900, cy = 420, r = 200;
      if (mask) { disc(ctx, cx, cy, r); ctx.fillStyle = '#fff'; ctx.fill(); return; }
      ctx.fillStyle = '#3d2619'; ctx.fillRect(0, 0, this.w, this.h);
      for (let i = 0; i < 9; i++) line(ctx, 0, 30 + i * 125, this.w, 20 + i * 125, L * .7, '#22140c');
      ctx.beginPath(); ctx.rect(0, 0, this.w, this.h); tone(ctx, '#4d3222', 12, 3);
      disc(ctx, 180, 380, 190); fs(ctx, '#a97a30', L); disc(ctx, 180, 380, 160); ink(ctx, L * .5); ctx.stroke();                   // the other pan, empty
      for (const [x, y, w] of [[260, 760, 60], [350, 800, 44], [420, 770, 32]]) { ell(ctx, x, y, w, w * .55); fs(ctx, '#b58a3a', L * .8); ell(ctx, x, y - w * .25, w * .7, w * .38); ink(ctx, L * .4); ctx.stroke(); }
      line(ctx, 180, 380, cx, cy, L * 2.4, '#5c3d16'); line(ctx, 180, 380, cx, cy, L * 1.2, '#b58a3a');                                   // the beam, seen from above
      disc(ctx, cx, cy, r); const g = ctx.createRadialGradient(cx - 60, cy - 70, 20, cx, cy, r); g.addColorStop(0, '#f0c66a'); g.addColorStop(1, '#8c6420'); ctx.fillStyle = g; ctx.fill(); ink(ctx, L * 1.1); ctx.stroke();
      disc(ctx, cx, cy, r * .86); ink(ctx, L * .55); ctx.stroke();
      const R = rng(5), take = p.take || 0;
      for (let i = 0; i < 30; i++) { const a = R() * TAU, d = Math.sqrt(R()) * r * .62, x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d, k = cl(take * 34 - (29 - i) * 1.0);
        smallCoin(ctx, x + k * k * 1100, y + k * 40, 38, L * .8, .15); }
      for (const a of [-1.57, .52, 2.62]) { const x0 = cx + Math.cos(a) * r * .93, y0 = cy + Math.sin(a) * r * .93; for (let j = 0; j < 7; j++) { const f = j / 7; ell(ctx, x0 + (cx - x0) * f * .7, y0 + (cy - 30 - y0) * f * .7, 10, 6, a); ink(ctx, L * .5); ctx.stroke(); } }
      hand(ctx, cx + 250 + take * 700, cy + 60, 150, { rot: -1.75, curl: .15, sleeve: '#2f4f6f' }, L);                                    // the priest's hand sweeps the price away
    } },
  S06: { id: 'S06', title: 'a crown of thorns pressed onto a bowed head, from above', category: 'crown', purpose: 'the sacrifice', tags: ['thorn', 'hair', 'robe', 'reed', 'blood', 'irregular rim'], round: 'the crown (irregular rim)',
    w: 3400, h: 1960, defaults: { press: 0, t: 0 },
    draw(ctx, p, mask) {
      const L = 175 / 40, cx = 1700, cy = 800, press = p.press || 0;
      const rr = a => 168 + 16 * Math.sin(3 * a + 1) + 9 * Math.sin(7 * a + .3) + 6 * Math.sin(11 * a);
      if (mask) { ctx.beginPath(); for (let i = 0; i <= 180; i++) { const a = i / 180 * TAU, d = rr(a) + 22; i ? ctx.lineTo(cx + 8 + Math.cos(a) * d, cy + 6 + Math.sin(a) * d * .93) : ctx.moveTo(cx + 8 + Math.cos(a) * d, cy + 6 + Math.sin(a) * d * .93); } ctx.closePath(); ctx.fillStyle = '#fff'; ctx.fill(); return; }
      ctx.fillStyle = '#5b5148'; ctx.fillRect(0, 0, this.w, this.h);
      for (let x = 0; x < this.w; x += 320) for (let y = 0; y < this.h; y += 260) { ctx.beginPath(); ctx.rect(x + (y / 260 % 2) * 160, y, 320, 260); ink(ctx, L * .9); ctx.stroke(); }
      ctx.beginPath(); ctx.rect(0, 0, this.w, this.h); tone(ctx, '#463e37', 20, 5);
      const R = rng(6); for (let i = 0; i < 10; i++) { const x = cx + (R() - .5) * 2600, y = cy + (R() - .5) * 1500; if (Math.hypot(x - cx, y - cy) < 750) continue; smallCoin(ctx, x, y, 38, L, .3, true); }
      ell(ctx, cx, cy + 180, 560, 300); fs(ctx, '#5b2a6e', L * 1.2);                                              // the mocking purple robe: shoulders from above
      ctx.save(); ell(ctx, cx, cy + 180, 560, 300); ctx.clip(); for (let i = -5; i <= 5; i++) { ctx.beginPath(); ctx.moveTo(cx + i * 100, cy - 100); ctx.quadraticCurveTo(cx + i * 120, cy + 250, cx + i * 90, cy + 520); ink(ctx, L * .6); ctx.stroke(); }
      ell(ctx, cx + 200, cy + 260, 380, 220); tone(ctx, '#3a1846', 16, 4.5); ctx.restore();
      disc(ctx, cx, cy, 132); fs(ctx, '#2b1c12', L * 1.1);                                                         // the bowed head: hair
      for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; ctx.beginPath(); ctx.moveTo(cx + 12, cy - 10); ctx.quadraticCurveTo(cx + Math.cos(a + .4) * 80, cy + Math.sin(a + .4) * 80, cx + Math.cos(a) * 128, cy + Math.sin(a) * 128); ctx.lineWidth = L * .45; ctx.strokeStyle = '#4a3222'; ctx.stroke(); }
      for (const k of [0, 1, 2]) { ctx.beginPath(); for (let i = 0; i <= 180; i++) { const a = i / 180 * TAU, d = rr(a) + 9 * Math.sin(a * 13 + k * 2.1); const x = cx + 8 + Math.cos(a) * d, y = cy + 6 + Math.sin(a) * d * .93; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
        ctx.closePath(); ctx.lineWidth = L * 3.2; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = L * 1.9; ctx.strokeStyle = ['#7a5630', '#5e4024', '#8d6a3c'][k]; ctx.stroke(); }
      const T = rng(66); for (let i = 0; i < 64; i++) { const a = i / 64 * TAU + T() * .05, d = rr(a), out = i % 2 ? 1 : -1, len = (24 + T() * 22) * out, x = cx + 8 + Math.cos(a) * d, y = cy + 6 + Math.sin(a) * d * .93, b = a + (T() - .5) * .5;
        ctx.beginPath(); ctx.moveTo(x + Math.cos(a + 1.57) * 7, y + Math.sin(a + 1.57) * 7); ctx.lineTo(x + Math.cos(b) * len, y + Math.sin(b) * len); ctx.lineTo(x - Math.cos(a + 1.57) * 7, y - Math.sin(a + 1.57) * 7); ctx.closePath(); fs(ctx, '#c9b48a', L * .5); }
      for (let i = 0; i < 7; i++) { const a = 1 + i * .8, d = 120 + (i % 3) * 20, y0 = cy + Math.sin(a) * d, x0 = cx + Math.cos(a) * d, f = cl(((p.t || 0) * .5 + i * .37) % 1.6);   // blood runs
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(x0 + 6, y0 + 20 + f * 30, x0 + 2, y0 + 30 + f * 60); ctx.lineWidth = L * 1.6; ctx.strokeStyle = '#a3141c'; ctx.stroke(); disc(ctx, x0 + 2, y0 + 30 + f * 60, L * 1.6); ctx.fillStyle = '#a3141c'; ctx.fill(); }
      const hx = cx + 320 - 40 * press, hy = cy - 230 + 50 * press;                                                // a soldier's hand presses it down with a reed
      line(ctx, hx - 230, hy + 175, hx + 520, hy - 420, L * 5.5, INK); line(ctx, hx - 230, hy + 175, hx + 520, hy - 420, L * 3.8, '#9a8a4a');
      for (let j = 1; j < 6; j++) line(ctx, hx - 230 + j * 125 - 8, hy + 175 - j * 99 - 10, hx - 230 + j * 125 + 8, hy + 175 - j * 99 + 10, L * .8);
      hand(ctx, hx + 60, hy - 40, 150, { rot: 2.3, curl: .9, sleeve: '#6b6253' }, L);
    } },
  S07: { id: 'S07', title: 'Judas, hands up: "I am innocent!"', category: 'face', purpose: 'a man pleading', tags: ['skin', 'beard', 'headcloth', 'temple', 'hands'], round: 'the face',
    w: 1700, h: 1000, defaults: { mouth: 0, t: 0, robe: '#ffb347' },
    draw(ctx, p, mask) {
      const L = 190 / 40, cx = 850, cy = 400, R = 190;
      if (mask) { disc(ctx, cx, cy, R); ctx.fillStyle = '#fff'; ctx.fill(); return; }
      ctx.fillStyle = '#b08848'; ctx.fillRect(0, 0, this.w, this.h);                                            // temple wall
      for (let y = 0; y < this.h; y += 150) for (let x = -100; x < this.w; x += 300) { ctx.beginPath(); ctx.rect(x + (y / 150 % 2) * 150, y, 300, 150); fs(ctx, null, L * .7); }
      ctx.beginPath(); ctx.rect(0, 0, this.w, this.h); tone(ctx, '#8d6a32', 16, 4);
      const g = ctx.createRadialGradient(cx, cy, 100, cx, cy, 900); g.addColorStop(0, 'rgba(255,220,150,.25)'); g.addColorStop(1, 'rgba(20,10,0,.55)'); ctx.fillStyle = g; ctx.fillRect(0, 0, this.w, this.h);
      hood(ctx, cx, cy, R, '#7d4a1c', L);
      ctx.beginPath(); ctx.moveTo(cx - R * 1.6, this.h); ctx.quadraticCurveTo(cx - R * 1.4, cy + R * 1.4, cx, cy + R * 1.25); ctx.quadraticCurveTo(cx + R * 1.4, cy + R * 1.4, cx + R * 1.6, this.h); ctx.closePath(); fs(ctx, p.robe, L);
      for (const s of [-1, 1]) hand(ctx, cx + s * 560, cy + 70, 150, { rot: s * .25, sleeve: p.robe, flip: s > 0 }, L);
      const R2 = rng(8), tt = p.t || 0;                                                                         // the thirty pieces flung down
      for (let i = 0; i < 9; i++) { const x0 = cx + (i % 2 ? 1 : -1) * (500 + R2() * 120), vx = (R2() - .5) * 260, vy = -120 - R2() * 140, d = R2() * .5, tk = Math.max(0, tt - d);
        smallCoin(ctx, x0 + vx * tk, cy - 40 + vy * tk + 520 * tk * tk, 26, L * .7, .5 * Math.abs(Math.sin(tk * 7 + i)), true); }
      face(ctx, cx, cy, R, { mouth: p.mouth, sweat: 1 + .3 * Math.sin(tt * 3) }, L);
    } },
  S08: { id: 'S08', title: 'a wax seal on a deed of sale, the signet lifting away', category: 'seal', purpose: 'the rule: a lawful contract', tags: ['wax', 'parchment', 'ink', 'signet', 'hand'], round: 'the wax seal',
    w: 1200, h: 720, defaults: { lift: 1 },
    draw(ctx, p, mask) {
      const L = 120 / 40, cx = 600, cy = 300, r = 120, lift = p.lift ?? 1;
      if (mask) { disc(ctx, cx, cy, r); ctx.fillStyle = '#fff'; ctx.fill(); return; }
      ctx.fillStyle = '#1c140e'; ctx.fillRect(0, 0, this.w, this.h);
      poly(ctx, [[40, -20], [1170, 10], [1150, 760], [20, 740]]); fs(ctx, '#e8d9b4', L * 1.2);
      ctx.save(); ctx.clip(); ctx.beginPath(); ctx.rect(0, 0, this.w, this.h); tone(ctx, '#cdb88c', 10, 2.2);
      const R = rng(9); for (let row = 0; row < 14; row++) { const y = 30 + row * 52; if (Math.abs(y - cy) < 150) continue; let x = 90;
        while (x < 1080) { const w = 20 + R() * 70; ctx.beginPath(); ctx.moveTo(x, y); for (let k = 0; k < w; k += 9) ctx.lineTo(x + k, y + (R() - .5) * 12); ink(ctx, L * .7); ctx.stroke(); x += w + 16; } }
      ctx.restore();
      line(ctx, cx - 30, cy + 40, cx - 90, cy + 330, L * 7, '#7a1418'); line(ctx, cx + 30, cy + 40, cx + 110, cy + 320, L * 7, '#7a1418');   // ribbon
      ctx.beginPath(); for (let i = 0; i <= 30; i++) { const a = i / 30 * TAU, d = r * (1.08 + .05 * Math.sin(a * 6) + .03 * Math.sin(a * 11)); i ? ctx.lineTo(cx + Math.cos(a) * d, cy + Math.sin(a) * d) : ctx.moveTo(cx + Math.cos(a) * d, cy + Math.sin(a) * d); }
      ctx.closePath(); fs(ctx, '#9e1a1e', L);
      disc(ctx, cx, cy, r * .78); fs(ctx, '#b52328', L * .8);
      const e = cl(lift * 1.6);                                                                                  // the stamp: a balance, the money-changer's rule
      ctx.save(); ctx.globalAlpha = e; ctx.lineCap = 'round'; ctx.strokeStyle = '#5c0b0e'; ctx.lineWidth = L * 2;
      ctx.beginPath(); ctx.moveTo(cx, cy - 55); ctx.lineTo(cx, cy + 50); ctx.moveTo(cx - 60, cy - 30); ctx.lineTo(cx + 60, cy - 30); ctx.moveTo(cx - 40, cy + 50); ctx.lineTo(cx + 40, cy + 50); ctx.stroke();
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx + s * 60, cy - 30); ctx.lineTo(cx + s * 40, cy + 10); ctx.lineTo(cx + s * 80, cy + 10); ctx.closePath(); ctx.stroke(); ctx.beginPath(); ctx.arc(cx + s * 60, cy + 10, 22, 0, Math.PI); ctx.stroke(); }
      ctx.restore();
      const hx = cx - 30 - 520 * lift, hy = cy - 20 - 330 * lift;                                                // the hand with the signet ring
      hand(ctx, hx, hy, 170, { rot: 2.5, curl: .85, sleeve: '#ffb347' }, L);
      disc(ctx, hx + 40, hy + 70, 46); fs(ctx, '#d9a63a', L);
    } },
  S09: { id: 'S09', title: 'a bronze hand-mirror, his face in it', category: 'mirror', purpose: 'self-regard: the wise man', tags: ['bronze', 'lamp', 'hand', 'reflection'], round: 'the mirror disc',
    w: 1800, h: 1000, defaults: { mouth: 0, t: 0, robe: '#ffb347', dim: 0 },
    draw(ctx, p, mask) {
      const L = 200 / 40, cx = 900, cy = 400, r = 200;
      if (mask) { disc(ctx, cx, cy, r); ctx.fillStyle = '#fff'; ctx.fill(); return; }
      ctx.fillStyle = '#141018'; ctx.fillRect(0, 0, this.w, this.h); ctx.beginPath(); ctx.rect(0, 0, this.w, this.h); tone(ctx, '#221c26', 14, 3.5);
      const fl = 1 + .06 * Math.sin((p.t || 0) * 9) + .04 * Math.sin((p.t || 0) * 23);
      const g = ctx.createRadialGradient(330, 330, 10, 330, 330, 700 * fl); g.addColorStop(0, 'rgba(255,190,90,.55)'); g.addColorStop(1, 'rgba(255,150,60,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, this.w, this.h);
      ell(ctx, 330, 440, 70, 26); fs(ctx, '#8a5a2a', L); ctx.beginPath(); ctx.moveTo(380, 430); ctx.quadraticCurveTo(372, 360 - 20 * fl, 395, 335 - 30 * fl); ctx.quadraticCurveTo(398, 380, 380, 430); fs(ctx, '#ffd27a', L * .5);  // oil lamp
      ctx.fillStyle = '#5a3a1c'; ctx.fillRect(cx - 28, cy + r - 10, 56, 300); ink(ctx, L); ctx.strokeRect(cx - 28, cy + r - 10, 56, 300);
      hand(ctx, cx + 10, cy + r + 230, 160, { rot: 0.0, curl: .9, sleeve: p.robe }, L);
      disc(ctx, cx, cy, r); fs(ctx, '#7a5126', L * 1.2);
      ctx.fillStyle = INK; for (let i = 0; i < 36; i++) { const a = i / 36 * TAU; disc(ctx, cx + Math.cos(a) * r * .92, cy + Math.sin(a) * r * .92, 4.5); ctx.fill(); }
      ctx.save(); disc(ctx, cx, cy, r * .85); ctx.clip(); const gm = ctx.createRadialGradient(cx - 50, cy - 60, 10, cx, cy, r); gm.addColorStop(0, '#f1c98a'); gm.addColorStop(1, '#9a6a35'); ctx.fillStyle = gm; ctx.fillRect(cx - r, cy - r, 2 * r, 2 * r);
      ctx.globalAlpha = .82; face(ctx, cx + 6, cy + 18, r * .55, { mouth: p.mouth, sweat: 1 }, L * .8); ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = '#d39a55'; ctx.fillRect(cx - r, cy - r, 2 * r, 2 * r); ctx.globalCompositeOperation = 'source-over';
      if (p.dim) { ctx.fillStyle = `rgba(40,25,10,${.6 * p.dim})`; ctx.fillRect(cx - r, cy - r, 2 * r, 2 * r); }
      ctx.beginPath(); ctx.moveTo(cx - 120, cy - 140); ctx.lineTo(cx - 40, cy - 160); ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(255,245,220,.6)'; ctx.stroke(); ctx.restore();
      disc(ctx, cx, cy, r * .85); ink(ctx, L * .8); ctx.stroke();
    } },
  S10: { id: 'S10', title: "the potter's field at dusk: the coin on its edge", category: 'wheel', purpose: 'Akeldama, the field of blood bought with the silver', tags: ['clay', 'earth', 'sky', 'shards', 'crosses'], round: 'the coin standing on its edge',
    w: 2300, h: 1260, defaults: { dx: 0, hop: 0, blood: 0, heat: .4, wob: 0 },
    draw(ctx, p, mask) {
      const L = 140 / 40, cx = 1100, cy = 500, r = 140, hz = 345, gy = cy + r, x = cx + (p.dx || 0), y = cy - (p.hop || 0);
      if (mask) { disc(ctx, x, y, r); ctx.fillStyle = '#fff'; ctx.fill(); return; }
      const sk = ctx.createLinearGradient(0, 0, 0, hz); sk.addColorStop(0, '#2a0a0c'); sk.addColorStop(.6, '#8a2416'); sk.addColorStop(1, '#f07a32'); ctx.fillStyle = sk; ctx.fillRect(0, 0, this.w, hz + 2);
      ctx.beginPath(); ctx.rect(0, 0, this.w, hz); tone(ctx, 'rgba(60,10,10,.35)', 14, 3);
      ctx.beginPath(); ctx.moveTo(0, hz); for (let i = 0; i <= 40; i++) { const xx = i / 40 * this.w; ctx.lineTo(xx, hz - 30 - 40 * Math.max(0, Math.sin(i * .35)) - 60 * Math.exp(-(((xx - 1750) / 260) ** 2))); } ctx.lineTo(this.w, hz + 2); ctx.closePath(); fs(ctx, '#3a1410', L * .8);
      for (const k of [-1, 0, 1]) { const bx = 1750 + k * 60, by = hz - 92 + Math.abs(k) * 8; line(ctx, bx, by, bx, by - 70 + Math.abs(k) * 10, 7, '#1a0606'); line(ctx, bx - 20, by - 50 + Math.abs(k) * 8, bx + 20, by - 50 + Math.abs(k) * 8, 6, '#1a0606'); }   // Golgotha, far off
      const gr = ctx.createLinearGradient(0, hz, 0, this.h); gr.addColorStop(0, '#7a4026'); gr.addColorStop(1, '#3a1d12'); ctx.fillStyle = gr; ctx.fillRect(0, hz, this.w, this.h - hz);
      ctx.beginPath(); ctx.rect(0, hz, this.w, this.h - hz); tone(ctx, 'rgba(40,18,8,.55)', 12, 3);
      const vx = cx, bl = p.blood || 0;
      for (let i = -16; i <= 16; i++) { const x1 = vx + i * 300, f = cl(bl * 2.2 - Math.abs(i) * .09);                          // furrows to the horizon
        line(ctx, vx + i * 6, hz, x1, this.h, L * .7, INK); if (f > 0) { ctx.save(); ctx.globalAlpha = f; line(ctx, vx + i * 6, hz, x1, this.h, L * (1.2 + 2.6 * f), '#9e1018'); ctx.restore(); } }
      const S = rng(10); for (let i = 0; i < 26; i++) { const sy = hz + 20 + S() ** 1.5 * (this.h - hz), sc = (sy - hz) / (this.h - hz) * 1.3 + .15, sx = S() * this.w; if (Math.abs(sx - cx) < 260 && Math.abs(sy - gy) < 140) continue;   // potsherds
        const a = S() * 3; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + 60 * sc * Math.cos(a), sy + 18 * sc); ctx.lineTo(sx + 30 * sc, sy - 30 * sc * S()); ctx.closePath(); fs(ctx, '#b5552c', L * .5 * sc + .5); }
      ctx.beginPath(); ctx.moveTo(1500, 1060); ctx.quadraticCurveTo(1490, 900, 1580, 880); ctx.lineTo(1700, 880); ctx.quadraticCurveTo(1790, 900, 1780, 1060); ctx.lineTo(1700, 1010); ctx.lineTo(1650, 1070); ctx.lineTo(1600, 1000); ctx.closePath(); fs(ctx, '#a8502a', L);   // a broken pot
      ell(ctx, 1640, 882, 62, 14); fs(ctx, '#5a2414', L * .7);
      if (p.dx > 0) { line(ctx, cx, gy + 2, Math.min(x, this.w + 400), gy + 2, L * 2.2, '#2a120a'); ctx.save(); ctx.globalAlpha = cl(bl * 1.5); line(ctx, cx, gy + 2, Math.min(x, this.w + 400), gy + 2, L * (2 + 5 * bl), '#a3141c'); ctx.restore(); }
      ell(ctx, x + 20, gy + 6, r * .9, 16); ctx.fillStyle = 'rgba(20,8,4,.6)'; ctx.fill();
      coin(ctx, x, y, r, { face: 'skull', rot: (p.dx || 0) / r + (p.wob || 0), heat: p.heat }, L);
    } },
};
export const ORDER = ['S01', 'S02', 'S03', 'S04', 'S05', 'S06', 'S07', 'S08', 'S09', 'S10'];
