// M-28 R0 "Bell: the projection booth" — SCION 71 Standard Gauge: the carrier as evidence (support: SCION 90 The Clock).
// One fixed camera on a booth: a projector whose reels turn, two figures from page 2, and a light table in front where
// a strip is laid down, measured against a ruler, compared, examined under a loupe, and only then shown through the port.
// Everything is drawn from t alone. Calibration: one constant PXMM for the ruler, the strip gauge and every bracket.

const PXMM = 8;                         // 8 px = 1 mm on the light table (ruler, strip width, frame pitch, brackets)
const GAUGE = 16, PITCH_MM = 7.62;      // 16 mm film: 7.62 mm (0.3 in) from one frame line to the next
const PITCH = PITCH_MM * PXMM;          // 60.96 px
const RULER_X0 = 166, RULER_MM = 120;   // ruler: 0 mm at x = 166, 120 mm long
const STRIP_Y = 438, STRIP_H = GAUGE * PXMM;          // 128 px tall strip = 16 mm
const POT_X = 176, POT_W = Math.round(588 * STRIP_H / 296);   // page-1 drawn strip, shown at strip height (drawing: gauge not stated)
const X16 = RULER_X0 + 35 * PXMM;       // the 16 mm section starts at the 35 mm mark (x = 446)
const NF = 11;                          // frames of the 16 mm section on the table
const C_CON = '#ffb347', C_SUR = '#6fc3ff', ORANGE = '#ff6b35', CREAM = '#efe6cf', RED = '#c8281e';
const LENS = [812, 284], PORT = [862, 38, 136, 86];   // projector lens tip; booth port window (x, y, w, h)
const CON = { x: 252, y: 610, s: 0.5 }, SUR = { x: 840, y: 70, s: 0.5 };
const CLIP0 = 12;                       // first archive frame used on the strip (0-based)

let con, sur, pot, icon, clip, T;
export async function setup(api) {
  con = await api.img('assets/connoisseur.png');
  sur = await api.img('assets/surgeon.png');
  pot = await api.img('assets/potemkin_p1.jpg');
  icon = await api.img('assets/icon_p2.jpg');
  clip = await api.clip('assets/threading');
  const L = api.seg.lines, l0 = L[0], l1 = L[1];
  // cue sheet, anchored on the two spoken lines (word times read from the pauses in voice.wav, see RUN.md)
  T = {
    flicker: l0.t0 + 0.25, figures: l0.t0 + 1.86, spin: l0.t0 + 2.8, lay: l0.t0 + 3.45,
    film: l0.t0 + 4.2, said: l0.t0 + 4.85, held: l0.t1 - 0.55, loupe: l0.t1 - 0.5, loupeOut: l1.t0 + 0.75,
    conn: l1.t0 + 0.68, cult: l1.t0 + 2.6, trad: l1.t0 + 3.65, velvet: l1.t0 + 5.75,
    mourn: l1.t0 + 6.55, loss: l1.t0 + 7.15, unique: l1.t0 + 7.7, clear: l1.t1 - 0.15,
  };
}

// ---------- time helpers (pure in t) ----------
const fl = (t, api) => 0.84 + 0.16 * (0.5 + 0.5 * api.noise(t * 23, 3)) * (0.7 + 0.3 * Math.abs(Math.sin(t * Math.PI * 24 * 0.5)));
function reelAngle(t, api) {            // integral of the reel speed: slow, then "the reels spin" speeds them up
  const w = u => u < T.spin ? 2.0 : u < T.spin + 0.6 ? api.lerp(2.0, 7.5, (u - T.spin) / 0.6) : 7.5;
  let a = 0; const n = Math.max(1, Math.ceil(t * 48)), h = t / n; for (let i = 0; i < n; i++) a += w((i + 0.5) * h) * h; return a;
}
// The strip is laid on and then stays: the copies it ends up carrying are the round's evidence (repair, see RUN.md).
// It is only ever drawn inside the glass (clip in table()), so it slides in from under the light box's frame.
const stripDx = (t, api) => t < T.lay ? -1250 : api.lerp(-1250, 0, api.ease.out(api.clamp((t - T.lay) / 0.6)));
const potLift = (t, api) => api.span(t, T.loss, T.loss + 0.4, api.ease.inOut);   // "the loss": the drawn Potemkin piece is lifted off; the splice tape stays
const copyT = k => T.mourn + 0.05 + k * 0.12;        // frame k of the strip turns into a grey copy of the icon
const frameIdx = k => CLIP0 + 3 * k;                 // archive frame on strip frame k

// ---------- the booth ----------
function wall(ctx, t, api) {
  ctx.fillStyle = '#141114'; ctx.fillRect(0, 0, 1280, 720);
  ctx.save(); ctx.globalAlpha = 0.55; ctx.fillStyle = '#5a1712';          // constructivist wedge behind the right figure
  ctx.beginPath(); ctx.moveTo(1280, 0); ctx.lineTo(820, 0); ctx.lineTo(1280, 430); ctx.closePath(); ctx.fill();
  ctx.globalAlpha = 0.12; ctx.strokeStyle = CREAM; ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-40 + i * 34, 0); ctx.lineTo(420 + i * 34, 430); ctx.stroke(); }
  ctx.restore();
  const f = fl(t, api), lit = 0.35 + 0.65 * api.span(t, T.flicker - 0.15, T.flicker + 0.25);
  const g = ctx.createRadialGradient(560, 300, 20, 560, 300, 620); g.addColorStop(0, `rgba(255,190,120,${0.20 * f * lit})`); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 720);
  // port window: what the strip shows is only shown here, after the examination
  const [px, py, pw, ph] = PORT;
  ctx.fillStyle = '#2b2622'; ctx.fillRect(px - 8, py - 8, pw + 16, ph + 16);
  ctx.fillStyle = '#060506'; ctx.fillRect(px, py, pw, ph);
  ctx.save(); ctx.beginPath(); ctx.rect(px, py, pw, ph); ctx.clip();
  const show = api.span(t, T.loupe + 0.2, T.loupe + 0.6);
  if (t >= T.clear + 0.1) { ctx.fillStyle = `rgba(250,246,236,${0.55 + 0.35 * f})`; ctx.fillRect(px, py, pw, ph); }   // gate empty: white light
  else if (t >= copyT(0)) { ctx.filter = 'grayscale(1) contrast(1.15)'; api.contain(ctx, icon, px, py, pw, ph, { alpha: 0.9 * f }); ctx.filter = 'none'; }
  else if (show > 0) {
    const idx = t < T.loupeOut ? frameIdx(scanK(t, api) | 0) : Math.min(clip.count - 1, frameIdx(6) + Math.floor((t - T.loupeOut) * 12));
    ctx.filter = `brightness(${0.75 + 0.3 * f})`; api.cover(ctx, clip.images[idx], px, py, pw, ph, { alpha: show }); ctx.filter = 'none';
  }
  ctx.restore();
  api.text(ctx, 'PORT', px, py + ph + 22, { font: 'JetBrains Mono', size: 11, color: '#8d8378' });
}
function reel(ctx, cx, cy, r, ang, pack, speed) {
  ctx.save(); ctx.translate(cx, cy);
  ctx.fillStyle = '#2a2120'; ctx.beginPath(); ctx.arc(0, 0, r * pack, 0, 7); ctx.fill();          // the wound film
  ctx.strokeStyle = '#3d302c'; ctx.lineWidth = 1; for (let q = 0.4; q < pack; q += 0.06) { ctx.beginPath(); ctx.arc(0, 0, r * q, 0, 7); ctx.stroke(); }
  const ghosts = speed > 4 ? 3 : 1;
  for (let gI = 0; gI < ghosts; gI++) {
    ctx.save(); ctx.rotate(ang - gI * 0.09); ctx.globalAlpha = gI ? 0.28 : 1;
    ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7);                                  // flange with five windows
    for (let k = 0; k < 5; k++) { const a0 = k * 2 * Math.PI / 5 + 0.22, a1 = a0 + 0.8; ctx.moveTo(Math.cos(a0) * r * 0.82, Math.sin(a0) * r * 0.82);
      ctx.arc(0, 0, r * 0.82, a0, a1); ctx.arc(0, 0, r * 0.3, a1, a0, true); ctx.closePath(); }
    ctx.fill('evenodd');
    ctx.strokeStyle = '#120d0d'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.stroke(); ctx.restore();
  }
  ctx.fillStyle = '#e9dfc8'; ctx.beginPath(); ctx.arc(0, 0, 11, 0, 7); ctx.fill(); ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(0, 0, 4, 0, 7); ctx.fill();
  ctx.restore();
}
function projector(ctx, t, api) {
  const ang = reelAngle(t, api), f = fl(t, api), lit = 0.35 + 0.65 * api.span(t, T.flicker - 0.15, T.flicker + 0.25);
  const speed = t < T.spin ? 2 : 7.5;
  // arms and film path (perforation dots travel with the reels)
  ctx.strokeStyle = '#3b3436'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(545, 150); ctx.lineTo(600, 238); ctx.moveTo(740, 150); ctx.lineTo(700, 238); ctx.stroke();
  const run = ang * 30, legs = [[[600, 214], [610, 234]], [[692, 234], [690, 218]]];
  for (const [a, b] of legs) { ctx.strokeStyle = '#4a3a30'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
  reel(ctx, 545, 150, 88, ang, 0.78 - 0.02 * t / 16, speed);
  reel(ctx, 740, 150, 88, ang * 0.92 + 1.1, 0.52 + 0.02 * t / 16, speed);
  // lamp house, body, gate, lens
  ctx.fillStyle = '#2d2a2c'; ctx.fillRect(468, 250, 56, 104);
  for (let i = 0; i < 5; i++) { ctx.fillStyle = `rgba(255,${150 + 40 * f},80,${(0.35 + 0.6 * f) * lit})`; ctx.fillRect(476, 262 + i * 18, 40, 6); }
  ctx.fillStyle = '#242226'; ctx.beginPath(); ctx.roundRect(520, 232, 256, 150, 10); ctx.fill();
  ctx.fillStyle = RED; ctx.fillRect(520, 350, 256, 10); ctx.fillStyle = '#121012'; ctx.fillRect(560, 382, 160, 48);
  ctx.fillStyle = `rgba(255,248,225,${(0.5 + 0.5 * f) * lit})`; ctx.fillRect(642, 276, 20, 15);          // the gate
  ctx.strokeStyle = '#88807a'; ctx.lineWidth = 2; ctx.strokeRect(638, 272, 28, 23);
  api.text(ctx, 'GATE', 652, 310, { font: 'JetBrains Mono', size: 10, color: '#8d8378', align: 'center' });
  ctx.save(); ctx.translate(776, 300); ctx.rotate(-0.55); ctx.fillStyle = '#39353a'; ctx.fillRect(0, -17, 44, 34); ctx.fillStyle = '#0d0c0e'; ctx.fillRect(40, -13, 8, 26); ctx.restore();
  // the beam, from lens to port, flickering
  const [px, py, pw, ph] = PORT, a = 0.16 * f * lit;
  const g = ctx.createLinearGradient(LENS[0], LENS[1], px + pw / 2, py + ph); g.addColorStop(0, `rgba(255,244,214,${a * 2.2})`); g.addColorStop(1, `rgba(255,244,214,${a * 0.6})`);
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(LENS[0] - 6, LENS[1] + 4); ctx.lineTo(px, py + ph); ctx.lineTo(px + pw, py + ph * 0.25); ctx.lineTo(LENS[0] + 6, LENS[1] - 6); ctx.closePath(); ctx.fill();
  return ang;
}

// ---------- the figures (page 2 cut-outs) ----------
function conRot(t, api) { return 0.006 * Math.sin(t * 0.9) + 0.06 * api.span(t, T.mourn, T.unique + 0.4, api.ease.inOut); }
function iconPoint(t, api) {            // where the icon's centre is on screen (cut px 648,487), following the bow
  const s = CON.s, dx = (648 - con.width / 2) * s, dy = (487 - con.height) * s, r = conRot(t, api);
  return [CON.x + dx * Math.cos(r) - dy * Math.sin(r), CON.y + dx * Math.sin(r) + dy * Math.cos(r)];
}
function figures(ctx, t, api) {
  const f = fl(t, api), watch = api.span(t, T.figures, T.figures + 0.5), named = api.span(t, T.conn - 0.1, T.conn + 0.35);
  const mourn = api.span(t, T.mourn, T.unique + 0.4);
  const bCon = (0.5 + 0.2 * f) + 0.25 * watch + 0.22 * named - 0.25 * mourn;
  const bSur = (0.5 + 0.2 * f) + 0.25 * watch - 0.35 * named;
  // aura: a gold glow behind the icon, present while he is named, lost on "the loss of the unique object"
  const aura = api.span(t, T.conn, T.conn + 0.6) * (1 - api.span(t, T.loss, T.unique + 0.5));
  const [ix, iy] = iconPoint(t, api);
  if (aura > 0) { const g = ctx.createRadialGradient(ix, iy, 30, ix, iy, 190); g.addColorStop(0, `rgba(255,200,90,${0.55 * aura})`); g.addColorStop(1, 'rgba(255,170,60,0)'); ctx.fillStyle = g; ctx.fillRect(ix - 200, iy - 200, 400, 400); }
  ctx.filter = `brightness(${bCon.toFixed(3)})`;
  api.sprite(ctx, con, { x: CON.x, y: CON.y, pivot: [0.5, 1], scale: CON.s * (1 + 0.025 * named), rot: conRot(t, api), shadow: 14 });
  ctx.filter = `brightness(${bSur.toFixed(3)})`;
  api.sprite(ctx, sur, { x: SUR.x, y: SUR.y, pivot: [0, 0], scale: SUR.s, rot: 0.004 * Math.sin(t * 1.1 + 1), shadow: 14 });
  ctx.filter = 'none';
  const eye = api.pulse(t, T.figures + 0.1, T.lay + 0.2, 0.3);          // "two figures watch the reels": their sightlines
  if (eye > 0) { ctx.save(); ctx.globalAlpha = 0.6 * eye; ctx.strokeStyle = CREAM; ctx.lineWidth = 2; ctx.setLineDash([3, 6]); ctx.lineDashOffset = -t * 30;
    ctx.beginPath(); ctx.moveTo(232, 150); ctx.lineTo(456, 150); ctx.moveTo(1106, 150); ctx.lineTo(830, 150); ctx.stroke(); ctx.restore(); }
  if (aura > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(ix, iy, 10, ix, iy, 120); g.addColorStop(0, `rgba(255,190,80,${0.22 * aura})`); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(ix - 130, iy - 130, 260, 260); ctx.restore(); }
}

// ---------- the carriers on the light table ----------
function stripAt(ctx, t, api, dx) {
  ctx.save(); ctx.translate(dx, 0);
  // carrier 2: the drawn strip from page 1, lettered BATTLESHIP POTEMKIN (a drawing: its gauge is not stated)
  const lift = potLift(t, api);
  if (lift < 1) { ctx.save(); ctx.globalAlpha = 1 - lift; ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 18 * lift; ctx.shadowOffsetY = 10 * lift;
    ctx.drawImage(pot, POT_X, STRIP_Y - 5 * lift, POT_W, STRIP_H); ctx.restore(); }
  // splice tape (left behind when the drawn piece is lifted: a trace of handling)
  ctx.fillStyle = 'rgba(236,228,205,.55)'; ctx.fillRect(POT_X + POT_W - 4, STRIP_Y - 3, X16 - POT_X - POT_W + 10, STRIP_H + 6);
  ctx.strokeStyle = 'rgba(120,110,90,.8)'; ctx.lineWidth = 1; ctx.strokeRect(POT_X + POT_W - 4, STRIP_Y - 3, X16 - POT_X - POT_W + 10, STRIP_H + 6);
  // carrier 1: 16 mm, drawn to the standard's dimensions, frames from the archive file (sideways, as on any strip)
  const L = NF * PITCH; ctx.fillStyle = '#1b1712'; ctx.fillRect(X16, STRIP_Y, L, STRIP_H);
  const imgY = STRIP_Y + 2.7 * PXMM, imgH = 10.26 * PXMM, imgW = 7.49 * PXMM;
  for (let k = 0; k < NF; k++) {
    const x0 = X16 + k * PITCH;
    ctx.fillStyle = CREAM; ctx.beginPath(); ctx.roundRect(x0 - 0.635 * PXMM, STRIP_Y + 0.55 * PXMM, 1.27 * PXMM, 1.83 * PXMM, 2); ctx.fill();   // one perforation per frame line
    const cx = x0 + PITCH / 2, cy = imgY + imgH / 2, c = copyT(k), cp = api.clamp((t - c) / 0.12);
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(-Math.PI / 2);
    if (cp < 1) { ctx.filter = 'contrast(1.05)'; ctx.drawImage(clip.images[frameIdx(k)], -imgH / 2, -imgW / 2, imgH, imgW); }
    if (cp > 0) { ctx.globalAlpha = cp; ctx.filter = 'grayscale(1) contrast(1.15)'; ctx.drawImage(icon, 50, 40, 180, 300, -imgH / 2, -imgW / 2, imgH, imgW); }   // straight crossfade (no white flash)
    ctx.restore(); ctx.filter = 'none'; ctx.globalAlpha = 1;
  }
  // optical track region: variable-area, drawn from this round's (synthetic) voice envelope
  const ty = STRIP_Y + 14.4 * PXMM; ctx.fillStyle = '#d9cfb4'; ctx.beginPath(); ctx.moveTo(X16, ty);
  for (let x = 0; x <= L; x += 2) { const e = api.env('NARRATOR', 4.7 + x / PITCH / 24 * 6); ctx.lineTo(X16 + x, ty - 1.5 - 5.5 * e); }
  for (let x = L; x >= 0; x -= 2) { const e = api.env('NARRATOR', 4.7 + x / PITCH / 24 * 6); ctx.lineTo(X16 + x, ty + 1.5 + 5.5 * e); }
  ctx.closePath(); ctx.fill();
  ctx.restore();
}
function scanK(t, api) { return api.key(t, [[T.loupe, 0.5], [T.loupe + 0.35, 1], [T.loupeOut - 0.25, 6.4]], api.ease.inOut); }
function table(ctx, t, api) {
  const on = 0.25 + 0.75 * api.span(t, T.lay - 0.15, T.lay + 0.25), f = fl(t, api);
  ctx.fillStyle = '#231c18'; ctx.fillRect(0, 424, 1280, 296);                       // bench
  ctx.fillStyle = '#3a2d25'; ctx.fillRect(0, 424, 1280, 5);
  const gl = ctx.createLinearGradient(0, 430, 0, 598); const v = Math.round(60 + 175 * on);
  gl.addColorStop(0, `rgb(${v + 8},${v},${Math.round(v * 0.86)})`); gl.addColorStop(1, `rgb(${v - 10},${v - 16},${Math.round(v * 0.78)})`);
  ctx.fillStyle = gl; ctx.fillRect(150, 430, 996, 168);                               // light box glass
  ctx.strokeStyle = '#0e0b0a'; ctx.lineWidth = 4; ctx.strokeRect(150, 430, 996, 168);
  // grease-pencil bracket on the glass: one frame pitch, measured off the ruler (stays after the strip has gone)
  const gb = api.span(t, T.held - 0.1, T.held + 0.45), xa = X16 + 2 * PITCH, xb = X16 + 3 * PITCH;
  if (gb > 0) {
    ctx.save(); ctx.strokeStyle = '#d0301f'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.globalAlpha = 0.9;
    const segs = [[xa, 556, xa, 590], [xa, 569, xb, 569], [xb, 556, xb, 590]], tot = segs.length; ctx.beginPath();
    segs.forEach(([x0, y0, x1, y1], i) => { const u = api.clamp(gb * tot - i); if (u > 0) { ctx.moveTo(x0, y0); ctx.lineTo(api.lerp(x0, x1, u), api.lerp(y0, y1, u)); } }); ctx.stroke(); ctx.restore();
  }
  // ruler: steel, 1 mm ticks, numbered every 10 mm, same PXMM as the strip
  ctx.fillStyle = '#b9b6ad'; ctx.fillRect(RULER_X0 - 6, 572, RULER_MM * PXMM + 12, 22);
  ctx.fillStyle = '#26231f';
  for (let m = 0; m <= RULER_MM; m++) { const x = RULER_X0 + m * PXMM, h = m % 10 === 0 ? 11 : m % 5 === 0 ? 7 : 4; ctx.fillRect(x - 0.5, 572, 1, h); }
  for (let m = 0; m <= RULER_MM; m += 10) api.text(ctx, String(m / 10), RULER_X0 + m * PXMM + 2, 592, { font: 'JetBrains Mono', size: 9, color: '#26231f' });
  api.text(ctx, 'cm', RULER_X0 + RULER_MM * PXMM - 16, 592, { font: 'JetBrains Mono', size: 9, color: '#26231f' });
  if (gb > 0) api.text(ctx, '7.62', xa - 5, 590, { font: 'Merriweather', style: 'italic', weight: 700, size: 14, color: '#c42a1a', align: 'right', alpha: api.clamp(gb * 3 - 2) });
  // the strip itself
  const dx = stripDx(t, api);
  if (dx > -1240) { ctx.save(); ctx.beginPath(); ctx.rect(152, 432, 992, 164); ctx.clip(); stripAt(ctx, t, api, dx); ctx.restore(); }   // the carrier never leaves the glass
}

// ---------- ledger annotations ----------
function tag(ctx, api, x, y, lines, colour, alpha, w) {
  if (alpha <= 0) return; ctx.save(); ctx.globalAlpha = alpha;
  const h = 8 + lines.length * 17; ctx.fillStyle = 'rgba(10,9,10,.84)'; ctx.fillRect(x, y, w, h); ctx.fillStyle = colour; ctx.fillRect(x, y, 3, h);
  lines.forEach((s, i) => api.text(ctx, s, x + 10, y + 17 + i * 17, { font: 'JetBrains Mono', size: i ? 12 : 13, weight: i ? 400 : 700, color: i ? '#d8d0c4' : colour }));
  ctx.restore();
}
function ledger(ctx, t, api) {
  const out = 1 - api.span(t, T.clear - 0.2, T.clear + 0.1);
  // "16 mm": the known dimension, bracket across the strip at its right end
  const g16 = api.pulse(t, T.film - 0.1, T.mourn, 0.25) * out;
  if (g16 > 0) { const x = X16 + NF * PITCH + 8; ctx.save(); ctx.globalAlpha = g16; ctx.strokeStyle = ORANGE; ctx.lineWidth = 2; ctx.beginPath();
    ctx.moveTo(x - 4, STRIP_Y); ctx.lineTo(x + 4, STRIP_Y); ctx.moveTo(x, STRIP_Y); ctx.lineTo(x, STRIP_Y + STRIP_H); ctx.moveTo(x - 4, STRIP_Y + STRIP_H); ctx.lineTo(x + 4, STRIP_Y + STRIP_H); ctx.stroke();
    ctx.translate(x + 16, STRIP_Y + STRIP_H / 2); ctx.rotate(-Math.PI / 2); api.text(ctx, '16 mm', 0, 0, { font: 'JetBrains Mono', size: 13, weight: 700, color: ORANGE, align: 'center' }); ctx.restore(); }
  // what is SAID against what is HELD
  const said = api.span(t, T.said - 0.05, T.said + 0.3) * (1 - api.span(t, T.conn, T.conn + 0.4));
  if (said > 0) { ctx.save(); ctx.globalAlpha = said; ctx.strokeStyle = ORANGE; ctx.lineWidth = 2; ctx.strokeRect(POT_X + 2, STRIP_Y + 0.74 * STRIP_H, 152, 22); ctx.restore(); }
  tag(ctx, api, POT_X + 4, STRIP_Y + 4, ['SAID  Battleship Potemkin', 'drawn strip, page 1', 'gauge: not stated'], ORANGE, said, 236);
  const held = api.span(t, T.held - 0.05, T.held + 0.3) * (1 - api.span(t, T.mourn - 0.3, T.mourn));
  tag(ctx, api, X16 + 5 * PITCH + 4, STRIP_Y + 4, ['HELD  Threading the 16mm Projector', '1950 · Moving Image Archive', 'frames run sideways · 7.62 mm each'], CREAM, held, 330);
  // derivative and parent
  // (repair) the parent line and the COPY caption stay to the last frame: they are the evidence the round ends on
  const cp = api.span(t, T.mourn - 0.05, T.mourn + 0.3);
  if (cp > 0) { const [ix, iy] = iconPoint(t, api); ctx.save(); ctx.globalAlpha = cp; ctx.strokeStyle = ORANGE; ctx.lineWidth = 2; ctx.setLineDash([6, 5]);
    ctx.beginPath(); ctx.moveTo(ix + 40, iy + 40); ctx.quadraticCurveTo(ix + 140, iy + 120, X16 + PITCH / 2, STRIP_Y + 8); ctx.stroke(); ctx.restore(); }
  // the caption sits where the drawn Potemkin piece lay (lifted on "the loss"), beside the copies, never on them
  tag(ctx, api, POT_X - 8, STRIP_Y + 10, ['COPY ×11  →', 'parent: the icon he holds', 'change: gold → grey', 'size: 10 × 7 mm each', 'the original stays with him'], ORANGE,
    api.span(t, T.unique - 0.2, T.unique + 0.05), 248);
}
function loupe(ctx, t, api) {           // a magnifier over the 16 mm frames: the strip is examined before the port shows it
  const o = api.span(t, T.loupe - 0.1, T.loupe + 0.3, api.ease.out) * (1 - api.span(t, T.loupeOut - 0.25, T.loupeOut + 0.1));
  if (o <= 0) return;
  const k = scanK(t, api), tx = X16 + k * PITCH, ty = STRIP_Y + STRIP_H / 2, IX = 640, IY = 292, R = 112 * (0.6 + 0.4 * o), MAG = 2.1;
  ctx.save(); ctx.globalAlpha = o;
  ctx.strokeStyle = 'rgba(239,230,207,.55)'; ctx.lineWidth = 1.5; ctx.beginPath();
  ctx.moveTo(tx - PITCH * 0.9, STRIP_Y - 2); ctx.lineTo(IX - R * 0.8, IY + R * 0.6); ctx.moveTo(tx + PITCH * 0.9, STRIP_Y - 2); ctx.lineTo(IX + R * 0.8, IY + R * 0.6); ctx.stroke();
  ctx.strokeStyle = ORANGE; ctx.strokeRect(tx - PITCH * 0.9, STRIP_Y - 2, PITCH * 1.8, STRIP_H + 4);
  ctx.save(); ctx.beginPath(); ctx.arc(IX, IY, R, 0, 7); ctx.clip();
  ctx.fillStyle = '#e9dfc6'; ctx.fillRect(IX - R, IY - R, 2 * R, 2 * R);
  ctx.translate(IX, IY); ctx.scale(MAG, MAG); ctx.translate(-tx, -ty); stripAt(ctx, t, api, 0); ctx.restore();
  ctx.strokeStyle = '#9b958b'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(IX, IY, R, 0, 7); ctx.stroke();
  ctx.strokeStyle = '#2a2726'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(IX, IY, R + 4, 0, 7); ctx.stroke();
  api.text(ctx, `×${MAG}  frame ${1 + Math.floor(k)}/${NF}`, IX, IY - R - 10, { font: 'JetBrains Mono', size: 12, weight: 700, color: ORANGE, align: 'center' });
  ctx.restore();
}
function connoisseurCards(ctx, t, api) {
  const n = api.span(t, T.conn - 0.1, T.conn + 0.3, api.ease.out);
  if (n > 0) { ctx.save(); ctx.globalAlpha = n; ctx.fillStyle = 'rgba(10,9,10,.82)'; ctx.fillRect(14, 12, 300 * n, 40); ctx.fillStyle = C_CON; ctx.fillRect(14, 12, 4, 40);
    api.text(ctx, 'THE CONNOISSEUR', 28, 41, { font: 'Inter', weight: 700, size: 24, color: C_CON }); ctx.restore(); }
  const stamp = (str, x, y, t0, rot) => { const u = api.span(t, t0, t0 + 0.25, api.ease.back); if (u <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); const s = 1.5 - 0.5 * u; ctx.scale(s, s); ctx.globalAlpha = api.clamp(u * 2);
    ctx.font = '700 15px "JetBrains Mono"'; const w = ctx.measureText(str).width + 18; ctx.fillStyle = RED; ctx.fillRect(-4, -18, w, 26); ctx.strokeStyle = CREAM; ctx.lineWidth = 1.5; ctx.strokeRect(-1, -15, w - 6, 20);
    ctx.fillStyle = CREAM; ctx.fillText(str, 5, 0); ctx.restore(); };
  stamp('CULT VALUE', 252, 90, T.cult, -0.05);
  stamp('TRADITIONAL', 248, 132, T.trad, 0.03);
  stamp('AESTHETICS', 262, 160, T.trad + 0.12, 0.03);
  // "velvet": a loupe on his coat
  const v = api.span(t, T.velvet - 0.1, T.velvet + 0.25, api.ease.out) * (1 - api.span(t, T.clear - 0.3, T.clear));
  if (v > 0) {
    const cx = 78, cy = 268, R = 46 * v;
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.clip(); ctx.fillStyle = '#1a0c0c'; ctx.fillRect(cx - R, cy - R, 2 * R, 2 * R);
    ctx.filter = 'brightness(1.8) saturate(1.2)'; ctx.drawImage(con, 120, 310, 64, 64, cx - R, cy - R, 2 * R, 2 * R); ctx.filter = 'none'; ctx.restore();   // his shoulder, cut px 120-184 × 310-374 (on screen near 99,228), about ×2.8
    ctx.save(); ctx.strokeStyle = C_CON; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke(); ctx.restore();
    tag(ctx, api, 22, 322, ['VELVET', 'halftone dots, page 2'], C_CON, v, 186);
  }
}

export function draw(ctx, t, api) {
  wall(ctx, t, api);
  projector(ctx, t, api);
  figures(ctx, t, api);
  table(ctx, t, api);
  ledger(ctx, t, api);
  loupe(ctx, t, api);
  connoisseurCards(ctx, t, api);
  api.vignette(ctx, 0.45);
}
