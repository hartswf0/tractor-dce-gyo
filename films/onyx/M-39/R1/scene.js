// films/onyx/M-39/R1/scene.js — M-39 THE TORTOISE vs THE DUCK · R1 "The stick" · SCION 8 Ivan Sutherland (Constraint Sketchpad)
// with SCION 33 (contact and reach). Puppets cut from page 3 of the film's own pages (assets/assets.json) in front of page 3's
// own sky (make_plate.py). Nothing here poses the stick or the tortoise by hand once the relations take hold: solver.js
// relaxes the constraint graph (held-by x3, rigid stick, supported-on ground) and this file only draws what it found,
// plus the Sketchpad layer: a light pen that creates each relation, the relation glyphs, and a live residual dashboard.
import { simulate, BODY, L, G, T_PTS, duckOff, duckKey, wingAngle, key, V, TOL, ITER, VERSION } from './solver.js';

let S, R, C, sky, img = {}, tex, land = {}, backCol = {}, backCut = {};
const ORANGE = '#ff6b35', INK = '#f4f1ea';
const deg = d => d * Math.PI / 180;

export async function setup(api) {
  sky = await api.img('assets/sky_plate.jpg');
  for (const k of ['tortoise', 'duck_a', 'duck_b']) img[k] = await api.img(BODY[k].img);
  for (const k of ['duck_a', 'duck_b']) { const c = document.createElement('canvas'); c.width = c.height = 12; const g = c.getContext('2d'); const d = BODY[k];   // the back's own colour, sampled below the wing
    g.drawImage(img[k], d.P[0] - 6, d.P[1] + 28, 12, 12, 0, 0, 12, 12); const p = g.getImageData(0, 0, 12, 12).data; let r = 0, gg = 0, b = 0; for (let i = 0; i < p.length; i += 4) { r += p[i]; gg += p[i + 1]; b += p[i + 2]; }
    backCol[k] = `rgb(${r / 144 | 0},${gg / 144 | 0},${b / 144 | 0})`;
    // the back under the wing, pre-cut: the back colour inside (wing polygon ∩ back ellipses), keeping the cut's own alpha, so a
    // lifted or lowered wing never uncovers a flat shape that runs past the paper's edge
    const K = document.createElement('canvas'); K.width = img[k].width; K.height = img[k].height; const kg = K.getContext('2d');
    const wp = new Path2D(); d.wing.forEach(([x, y], i) => i ? wp.lineTo(x, y) : wp.moveTo(x, y)); wp.closePath(); const bp = new Path2D();
    for (const e of d.back) { bp.moveTo(e[0] + e[2] * Math.cos(e[4] || 0), e[1] + e[2] * Math.sin(e[4] || 0)); bp.ellipse(e[0], e[1], e[2], e[3], e[4] || 0, 0, 7); }
    kg.save(); kg.clip(wp); kg.clip(bp); kg.drawImage(img[k], 0, 0); kg.restore(); kg.globalCompositeOperation = 'source-atop'; kg.fillStyle = backCol[k]; kg.fillRect(0, 0, K.width, K.height); backCut[k] = K; }
  S = simulate(api.seg); R = S.R; C = S.cues;                       // the whole round is solved once, then read per frame (pure in t)
  tex = paperTexture(sky);
  land.far = layer(api, 380, 470, (x) => 452 + 16 * Math.sin(x / 170 + .6) + 9 * Math.sin(x / 61 + 2), '#b3b8a3', '#9ea48d');
  land.mid = layer(api, 380, 520, (x) => 492 + 12 * Math.sin(x / 120 + 2.2) + 6 * Math.sin(x / 47), '#9ca685', '#8a9474');
  land.near = nearLayer(api);
}

// ---------- paper: the grain of page 3's own cut-paper clouds, reused as texture for everything drawn here ----------
function paperTexture(sk) {
  const sx = 1200 * sk.width / 1600, sy = 50 * sk.width / 1600, w = 300, h = 60, c = document.createElement('canvas'); c.width = w * 2; c.height = h * 2;
  const g = c.getContext('2d'); g.drawImage(sk, sx, sy, w, h, 0, 0, w * 2, h * 2);
  const b = document.createElement('canvas'); b.width = c.width; b.height = c.height; const bg = b.getContext('2d'); bg.filter = 'blur(5px)'; bg.drawImage(c, 0, 0);   // high-pass: fibres, not blotches
  const d = g.getImageData(0, 0, w * 2, h * 2), p = d.data, q = bg.getImageData(0, 0, w * 2, h * 2).data;
  for (let i = 0; i < p.length; i += 4) { const l = p[i] * .3 + p[i + 1] * .59 + p[i + 2] * .11, m = q[i] * .3 + q[i + 1] * .59 + q[i + 2] * .11, v = Math.max(0, Math.min(255, 128 + (l - m) * 4)); p[i] = p[i + 1] = p[i + 2] = v; p[i + 3] = 255; }
  g.putImageData(d, 0, 0); return c;
}
function grain(ctx, path, alpha = .45) { ctx.save(); ctx.clip(path); ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = alpha; ctx.fillStyle = ctx.createPattern(tex, 'repeat'); ctx.fillRect(-50, -50, 1400, 1000); ctx.restore(); }
function layer(api, y0, y1, edge, fill, shade) {                    // one paper hill: a cut edge, a fill, a soft paper shadow above the next layer
  const c = document.createElement('canvas'); c.width = 1280; c.height = 900; const g = c.getContext('2d'); const p = new Path2D();
  p.moveTo(0, 900); for (let x = 0; x <= 1280; x += 8) p.lineTo(x, edge(x)); p.lineTo(1280, 900); p.closePath();
  g.save(); g.shadowColor = 'rgba(40,40,30,.35)'; g.shadowBlur = 10; g.shadowOffsetY = -2; const gr = g.createLinearGradient(0, y0, 0, y1 + 120); gr.addColorStop(0, fill); gr.addColorStop(1, shade); g.fillStyle = gr; g.fill(p); g.restore();
  grain(g, p, .5); return c;
}
function nearLayer(api) {                                           // the meadow, the back road, and grass tufts in front of the stick's lane
  const c = document.createElement('canvas'); c.width = 1280; c.height = 900; const g = c.getContext('2d');
  const meadow = new Path2D(); meadow.moveTo(0, 900); for (let x = 0; x <= 1280; x += 8) meadow.lineTo(x, 528 + 7 * Math.sin(x / 90 + 1) + 4 * Math.sin(x / 33)); meadow.lineTo(1280, 900); meadow.closePath();
  g.save(); g.shadowColor = 'rgba(40,40,30,.35)'; g.shadowBlur = 12; g.shadowOffsetY = -2; const gr = g.createLinearGradient(0, 520, 0, 760); gr.addColorStop(0, '#8f9a76'); gr.addColorStop(1, '#6f7a5a'); g.fillStyle = gr; g.fill(meadow); g.restore();
  grain(g, meadow, .55);
  // the back road: a pale cut strip from the left foreground, under the tortoise's feet, winding off to the right hills
  const road = new Path2D(); const top = x => x < 700 ? 556 - (x / 700) * 6 : 550 - (x - 700) * .055 - 8 * Math.sin((x - 700) / 160), bot = x => x < 700 ? 588 - (x / 700) * 10 : 578 - (x - 700) * .09;
  road.moveTo(-10, top(0)); for (let x = 0; x <= 1290; x += 10) road.lineTo(x, top(x)); for (let x = 1290; x >= -10; x -= 10) road.lineTo(x, bot(x)); road.closePath();
  g.save(); g.shadowColor = 'rgba(60,50,30,.3)'; g.shadowBlur = 6; g.fillStyle = '#d5c9ad'; g.fill(road); g.restore(); grain(g, road, .6);
  g.save(); g.strokeStyle = 'rgba(120,100,70,.35)'; g.lineWidth = 1.5; g.setLineDash([14, 22]); g.beginPath(); for (let x = 0; x <= 1280; x += 10) g.lineTo(x, (top(x) + bot(x)) / 2 + 2); g.stroke(); g.restore();
  // tufts: small cut-paper blades along the stick's lane and the front edge
  const rnd = (() => { let s = 39; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  for (let i = 0; i < 70; i++) { const x = rnd() * 1300 - 10, y = 592 + rnd() * 40, h = 10 + rnd() * 16, n = 3 + Math.floor(rnd() * 3); const p = new Path2D();
    for (let k = 0; k < n; k++) { const bx = x + k * 4 - n * 2, lean = (rnd() - .5) * 10; p.moveTo(bx - 2.5, y); p.quadraticCurveTo(bx + lean * .5, y - h * .6, bx + lean, y - h); p.quadraticCurveTo(bx + lean * .4, y - h * .5, bx + 2.5, y); }
    g.save(); g.shadowColor = 'rgba(30,35,20,.35)'; g.shadowBlur = 3; g.fillStyle = rnd() < .5 ? '#7d8a62' : '#8b966c'; g.fill(p); g.restore(); }
  return c;
}

// ---------- puppets ----------
function hingeJaw(ctx, im, j, open) {                              // the lower jaw swings about its back end; the mouth is the wedge it opens
  if (open < .3) return; const w = j.x1 - j.x0, h = j.y1 - j.y0, a = Math.atan2(open, w); ctx.save(); ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#3a2418'; ctx.beginPath(); ctx.moveTo(j.x0, j.y0); ctx.lineTo(j.x1, j.y0 - 1); ctx.lineTo(j.x0 + w * Math.cos(a), j.y0 + w * Math.sin(a) + 1); ctx.closePath(); ctx.fill();
  ctx.translate(j.x0, j.y0); ctx.rotate(a); ctx.drawImage(im, j.x0, j.y0, w, h, 0, 0, w, h); ctx.restore();
}
function drawDuck(ctx, name, P, th, f, wing, jaw) {                 // two pieces: body, and the wing hinged at the shoulder
  const d = BODY[name], im = img[name], s = d.s; ctx.save(); ctx.translate(P[0], P[1]); ctx.rotate(th); ctx.scale(f * s, s); ctx.translate(-d.P[0], -d.P[1]);
  const wp = new Path2D(); d.wing.forEach(([x, y], i) => i ? wp.lineTo(x, y) : wp.moveTo(x, y)); wp.closePath();
  const rest = new Path2D(); rest.rect(-20, -20, im.width + 40, im.height + 40); rest.addPath(wp);
  ctx.save(); ctx.shadowColor = 'rgba(30,30,20,.35)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 3;
  ctx.save(); ctx.clip(rest, 'evenodd'); ctx.drawImage(im, 0, 0); ctx.restore();
  hingeJaw(ctx, im, d.jaw, jaw);
  ctx.save(); ctx.shadowColor = 'transparent'; ctx.drawImage(backCut[name], 0, 0); ctx.restore();   // the back under the wing (pre-cut in setup)
  ctx.translate(d.shoulder[0], d.shoulder[1]); ctx.rotate(wing); ctx.translate(-d.shoulder[0], -d.shoulder[1]); ctx.clip(wp); ctx.drawImage(im, 0, 0); ctx.restore();
  ctx.restore();
}
function drawTortoise(ctx, Fb, J, jaw) {
  const d = BODY.tortoise, im = img.tortoise, rot = Math.atan2(J[1] - Fb[1], J[0] - Fb[0]) - Math.atan2(T_PTS.J[1], T_PTS.J[0]);
  ctx.save(); ctx.translate(Fb[0], Fb[1]); ctx.rotate(rot); ctx.scale(d.s, d.s); ctx.translate(-d.Fb[0], -d.Fb[1]);
  ctx.shadowColor = 'rgba(30,30,20,.4)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 4; ctx.drawImage(im, 0, 0);
  hingeJaw(ctx, im, d.jaw, jaw);
  ctx.restore(); return rot;
}
function drawStick(ctx, A, B) {                                     // a cut-paper stick: tapered, one knot, one twig near the right end
  const dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy), a = Math.atan2(dy, dx); ctx.save(); ctx.translate(A[0], A[1]); ctx.rotate(a);
  const p = new Path2D(); p.moveTo(-3, -5); for (let x = 0; x <= l; x += 20) p.lineTo(x, -5.5 + x / l * 1.6 + 1.2 * Math.sin(x / 37)); p.lineTo(l + 3, -3.5); p.lineTo(l + 3, 3.5);
  for (let x = l; x >= 0; x -= 20) p.lineTo(x, 5.5 - x / l * 1.6 + 1.2 * Math.sin(x / 29 + 1)); p.lineTo(-3, 5); p.closePath();
  p.moveTo(l * .68, -3); p.lineTo(l * .68 + 30, -24); p.lineTo(l * .68 + 34, -21); p.lineTo(l * .68 + 10, -2); p.closePath();
  ctx.shadowColor = 'rgba(30,25,15,.45)'; ctx.shadowBlur = 6; ctx.shadowOffsetY = 3; ctx.fillStyle = '#7a6248'; ctx.fill(p); ctx.shadowColor = 'transparent';
  ctx.fillStyle = 'rgba(255,240,210,.18)'; ctx.fillRect(0, -5, l, 2.5); ctx.fillStyle = '#5b4632'; ctx.beginPath(); ctx.ellipse(l * .3, 0, 4, 2.5, 0, 0, 7); ctx.fill();
  grain(ctx, p, .5); ctx.restore();
}
function shadow(ctx, x, y, w, h, a) { if (a <= .01) return; ctx.save(); const g = ctx.createRadialGradient(x, y, 0, x, y, w); g.addColorStop(0, `rgba(35,40,25,${a})`); g.addColorStop(1, 'rgba(35,40,25,0)');
  ctx.fillStyle = g; ctx.translate(x, y); ctx.scale(1, h / w); ctx.translate(-x, -y); ctx.beginPath(); ctx.arc(x, y, w, 0, 7); ctx.fill(); ctx.restore(); }

// ---------- the Sketchpad layer ----------
function penAt(t, st) {                                             // the light pen: where the animator's hand is, and whether it is pressing
  const A0 = R.A0, B0 = R.B0, M = st.P.M, A = st.P.A, B = st.P.B;
  const ks = [[C.find - .1, [A0[0] - 60, A0[1] - 70]], [C.find + .05, A0], [C.findEnd, B0], [C.tapA - .12, [A0[0] + 8, A0[1] - 14]], [C.tapA, A0], [C.tapB - .15, [B0[0] - 10, B0[1] - 16]], [C.tapB, B0],
    [C.tapB + .5, [B0[0] + 50, B0[1] - 60]], [C.tapM - .35, [M[0] + 60, M[1] - 50]], [C.tapM, M], [C.bite + .3, [M[0] + 20, M[1] - 24]], [C.up0, [M[0] + 70, M[1] - 60]]];
  const p = key(t, ks), vis = api_span(t, C.find - .25, C.find) * (1 - api_span(t, C.up0 - .1, C.up0 + .3));
  const press = Math.max(...[C.tapA, C.tapB, C.tapM].map(tt => Math.max(0, 1 - Math.abs(t - tt) / .12)));
  return { p, vis, press };
}
const api_span = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
function ring(ctx, p, r, a, w = 2, col = ORANGE) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, 7); ctx.stroke(); ctx.restore(); }
function tag(ctx, str, x, y, a, o = {}) { if (a <= 0) return; ctx.save(); ctx.font = `700 ${o.size || 13}px "JetBrains Mono"`; const w = ctx.measureText(str).width;
  ctx.globalAlpha = a * a * a; ctx.fillStyle = 'rgba(16,14,12,.72)'; ctx.fillRect(x - 5, y - (o.size || 13) - 2, w + 10, (o.size || 13) + 8); ctx.globalAlpha = a; ctx.fillStyle = o.col || ORANGE; ctx.fillText(str, x, y); ctx.restore(); }
function dashed(ctx, a, b, al) { if (al <= 0) return; ctx.save(); ctx.globalAlpha = al; ctx.strokeStyle = ORANGE; ctx.lineWidth = 1.6; ctx.setLineDash([5, 5]); ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.stroke(); ctx.restore(); }
function sketchpad(ctx, t, st, api) {
  const P = st.P, vis = api_span(t, C.find - .2, C.find + .2);
  if (vis <= 0) return;
  // the stick as Sketchpad sees it: a line with two end points and a middle, drawn by the pen as the narrator finds it
  const traced = api_span(t, C.find + .05, C.findEnd), lineA = api_span(t, C.find, C.find + .2) * (1 - .55 * api_span(t, C.lift1, C.lift1 + .5));
  if (traced > 0) { ctx.save(); ctx.globalAlpha = lineA; ctx.strokeStyle = ORANGE; ctx.lineWidth = 2; ctx.shadowColor = 'rgba(255,107,53,.7)'; ctx.shadowBlur = 8;
    const e = V.add(P.A, V.mul(V.sub(P.B, P.A), traced)); ctx.beginPath(); ctx.moveTo(P.A[0], P.A[1] - 12); ctx.lineTo(e[0], e[1] - 12); ctx.stroke(); ctx.restore();
    for (const [k, f] of [['A', 0], ['M', .5], ['B', 1]]) if (traced >= f) { const q = P[k]; ctx.save(); ctx.globalAlpha = lineA; ctx.fillStyle = ORANGE; ctx.beginPath(); ctx.arc(q[0], q[1] - 12, 4, 0, 7); ctx.fill(); ctx.restore();
      tag(ctx, k, q[0] - 5, q[1] - 22, lineA * (1 - api_span(t, C.lift1 - .15, C.lift1 + .05)), { size: 14 }); }
    tag(ctx, `L = ${L}  rigid`, (P.A[0] + P.B[0]) / 2 + 40, P.M[1] - 30, api_span(t, C.findEnd - .2, C.findEnd) * (1 - api_span(t, C.tapA + .2, C.tapA + .5)), { size: 13 });
  }
  // each relation: the pen's dashed proposal, then a locked ring with its letter at the contact
  const beakA = P.duck_ab, beakB = P.duck_bb, J = P.TJ;
  const rels = [['A', C.tapA, C.grabA, beakA, P.A, 'held-by duck_a.beak'], ['B', C.tapB, C.grabB, beakB, P.B, 'held-by duck_b.beak'], ['M', C.tapM, C.bite, J, P.M, 'held-by tortoise.jaw']];
  for (const [k, tap, on, from, to, label] of rels) {
    const prop = api_span(t, tap, tap + .12) * (1 - api_span(t, on, on + .1)); dashed(ctx, from, to, prop * .9);
    const lock = api_span(t, on, on + .1), fade = 1 - .5 * api_span(t, on + 1.2, on + 1.8);
    if (lock > 0) { ring(ctx, to, 10 + 8 * (1 - lock), lock * fade, 2.2); ring(ctx, to, 22 * api_span(t, on, on + .35), (1 - api_span(t, on, on + .35)) * .9, 2);
      ctx.save(); ctx.globalAlpha = lock * fade; ctx.fillStyle = ORANGE; ctx.font = '700 11px "JetBrains Mono"'; ctx.textAlign = 'center'; ctx.fillText(k, to[0], to[1] - 14); ctx.restore(); }
    tag(ctx, label, to[0] + 16, to[1] + (k === 'M' ? 34 : -20), api_span(t, tap, tap + .15) * (1 - api_span(t, on + .75, on + .95)), { size: 12 });
  }
  // supported-on: the planted back feet, until the ground lets go
  if (st.dyn.dynT || t >= C.reach0) { const planted = st.feet.Fb; const a = api_span(t, C.reach0, C.reach0 + .2) * (planted ? 1 : 1 - api_span(t, S.events.find(e => e.type === 'liftoff')?.t ?? 99, (S.events.find(e => e.type === 'liftoff')?.t ?? 99) + .4));
    if (a > 0) { const f = P.TFb; ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = ORANGE; ctx.beginPath(); ctx.moveTo(f[0] - 8, G.tortoise + 9); ctx.lineTo(f[0] + 8, G.tortoise + 9); ctx.lineTo(f[0], G.tortoise + 1); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = ORANGE; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(f[0] - 16, G.tortoise + 10); ctx.lineTo(f[0] + 16, G.tortoise + 10); ctx.stroke(); ctx.restore(); } }
  // the light pen
  const pen = penAt(t, st); if (pen.vis > 0) { const [x, y] = pen.p; ctx.save(); ctx.globalAlpha = pen.vis; ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.shadowColor = 'rgba(255,107,53,.9)'; ctx.shadowBlur = 6;
    ctx.beginPath(); ctx.moveTo(x - 14, y); ctx.lineTo(x - 5, y); ctx.moveTo(x + 5, y); ctx.lineTo(x + 14, y); ctx.moveTo(x, y - 14); ctx.lineTo(x, y - 5); ctx.moveTo(x, y + 5); ctx.lineTo(x, y + 14); ctx.stroke();
    ctx.restore(); ring(ctx, [x, y], 7 + 10 * pen.press, pen.vis * (.5 + .5 * pen.press), 2, pen.press > .05 ? ORANGE : INK); }
}
function dashboard(ctx, t, st) {                                    // the residuals, measured by the solver this frame
  const a = api_span(t, C.find - .1, C.find + .3); if (a <= 0) return;
  const x = 22, y = 22, w = 352, rows = [
    ['A', 'held-by  duck_a.beak', st.res.A, st.engaged.A], ['B', 'held-by  duck_b.beak', st.res.B, st.engaged.B], ['M', 'held-by  tortoise.jaw', st.res.M, st.engaged.M],
    ['L', '|AB| = 560  rigid', st.dyn.dynS ? st.res.L : 0, 1]];
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(14,13,12,.74)'; ctx.beginPath(); ctx.roundRect(x, y, w, 146, 6); ctx.fill(); ctx.fillStyle = ORANGE; ctx.fillRect(x, y, 3, 146);
  ctx.font = '700 12px "JetBrains Mono"'; ctx.fillStyle = ORANGE; ctx.fillText('CONSTRAINTS', x + 14, y + 20); ctx.fillStyle = '#9b958c'; ctx.textAlign = 'right'; ctx.fillText(`relax ${ITER}×/step · residual`, x + w - 12, y + 20); ctx.textAlign = 'left';
  rows.forEach(([k, label, r, e], i) => { const yy = y + 42 + i * 19, on = r != null; ctx.font = '400 12.5px "JetBrains Mono"';
    ctx.fillStyle = on ? INK : '#6d6862'; ctx.fillText(`${k}  ${label}`, x + 14, yy); ctx.textAlign = 'right';
    ctx.fillStyle = !on ? '#6d6862' : e < 1 ? '#ffc27a' : INK; ctx.fillText(on ? `${r.toFixed(2)} px` : '—', x + w - 12, yy); ctx.textAlign = 'left'; });
  const lift = S.events.find(e => e.type === 'liftoff'), feet = (st.feet.Fb ? 1 : 0) + (st.feet.Ff ? 1 : 0), yy = y + 42 + 4 * 19;
  ctx.fillStyle = INK; ctx.fillText(`T  feet supported-on ground`, x + 14, yy); ctx.textAlign = 'right'; ctx.fillStyle = feet ? INK : ORANGE; ctx.fillText(feet ? `${feet} planted` : 'airborne', x + w - 12, yy); ctx.textAlign = 'left';
  const relaxing = ['A', 'B', 'M'].some(k => st.res[k] != null && st.engaged[k] < 1);
  ctx.font = '700 12px "JetBrains Mono"'; ctx.fillStyle = relaxing ? '#ffc27a' : st.solved ? '#b6e36b' : '#ff5a4a'; ctx.fillText(relaxing ? 'RELAXING' : st.solved ? 'SOLVED · within tolerance' : 'UNSOLVABLE', x + 14, y + 136);
  ctx.restore();
}

// ---------- the frame ----------
export function draw(ctx, t, api) {
  const i = Math.max(0, Math.min(S.states.length - 1, Math.round(t * api.fps))), st = S.states[i], P = st.P;
  const cam = key(t, [[0, 0], [C.up0 + .25, 0], [C.end, 128, 'in']]);
  ctx.fillStyle = '#d9d8cc'; ctx.fillRect(0, 0, 1280, 720);
  const skW = 1440, skH = sky.height * skW / sky.width, skY = -120 + cam * .32; ctx.drawImage(sky, -80 - 6 * t, skY, skW, skH);
  ctx.drawImage(sky, 0, sky.height - 3, sky.width, 3, -80 - 6 * t, skY + skH - 1, skW, 400);          // the mist continues below the page's edge
  ctx.drawImage(land.far, 0, cam * .55); ctx.drawImage(land.mid, 0, cam * .75);
  ctx.save(); ctx.translate(0, cam); ctx.drawImage(land.near, 0, 0);
  // contact shadows: each body darkens its own ground lane, less the higher it is
  const hT = G.tortoise - Math.max(P.TFb[1], P.TFf[1]), Cm = V.mul(V.add(P.TFb, P.TC), .5);
  shadow(ctx, Cm[0] + 30, G.tortoise + 4, 150, 16, .42 * Math.max(0, 1 - hT / 160));
  for (const d of ['duck_a', 'duck_b']) { const h = G[d] - feetYOf(d, t, P); shadow(ctx, P[d + 'P'][0], G[d] + 3, 70, 9, .35 * Math.max(0, 1 - h / 200)); }
  const hS = G.stick - (P.A[1] + P.B[1]) / 2; shadow(ctx, P.M[0], G.stick + 5, 260, 8, .3 * Math.max(0, 1 - hS / 140));
  // puppets, in the depth order the constraint graph gives: a 'behind' relation (rig().relations, id Sb) puts the stick behind
  // the bodies that hold it, so only the beaks and the jaw close over it. Without that relation the stick is drawn in front.
  const tjaw = 10 * api.env('THE TORTOISE', t) + 14 * api_span(t, C.reach0, C.reach0 + .15) * (1 - api_span(t, C.bite - .06, C.bite));
  const stickBehind = R.relations.some(r => r.rel === 'behind' && r.a === 'stick');
  if (stickBehind) drawStick(ctx, P.A, P.B);
  duck(ctx, 'duck_a', t, st, api);
  drawTortoise(ctx, P.TFb, P.TJ, tjaw);
  duck(ctx, 'duck_b', t, st, api);
  if (!stickBehind) drawStick(ctx, P.A, P.B);
  sketchpad(ctx, t, st, api);
  ctx.restore();
  dashboard(ctx, t, st);
  api.vignette(ctx, .28);
}
function feetYOf(d, t, P) { const b = BODY[d], fs = duckKey(R, d, t).f < 0 ? -1 : 1, o0 = V.mul(V.sub(b.feet, b.P), b.s), o = [fs * o0[0], o0[1]], off = duckOff(d);
  const th = Math.atan2(P[d + 'b'][1] - P[d + 'P'][1], P[d + 'b'][0] - P[d + 'P'][0]) - Math.atan2(off[1], fs * off[0]);
  return P[d + 'P'][1] + Math.abs(V.rot(o, th)[1]); }
function duck(ctx, d, t, st, api) {
  const k = duckKey(R, d, t), Pp = st.P[d + 'P'], b = st.P[d + 'b'], off = duckOff(d);
  const fs = k.f < 0 ? -1 : 1, th = st.dyn[d === 'duck_a' ? 'dynA' : 'dynB'] ? Math.atan2(b[1] - Pp[1], b[0] - Pp[0]) - Math.atan2(off[1], fs * off[0]) : k.th;   // the solved bone, read back in the duck's own facing
  const talk = d === 'duck_b' ? 9 * api.env('THE DUCK', t) : 0;
  drawDuck(ctx, d, Pp, th, Math.abs(k.f) < .04 ? .04 * Math.sign(k.f || 1) : k.f, wingAngle(R, d, t), talk);
}
