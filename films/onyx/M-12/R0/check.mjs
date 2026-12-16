#!/usr/bin/env node
// films/onyx/M-12/R0/check.mjs — the numerical invariants of R0's depth scene, over every frame of the camera path.
// Writes camera.json (the camera per frame, read by sound.py for the depth bed) and check.json (the results). Exit 1 on a failure.
//   node films/onyx/M-12/R0/check.mjs
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
import { LAYERS, PLATE, ZBACK, S0, D0, P0, W, H, zg, proj, parallax, coc, cameraKeys, camera, cueTime } from './graph.js';
const HERE = path.dirname(fileURLToPath(import.meta.url)), seg = JSON.parse(fs.readFileSync(HERE + '/seg.json')), keys = cameraKeys(seg);
const A = JSON.parse(fs.readFileSync(HERE + '/assets/assets.json')), BOX = Object.fromEntries(A.filter(r => r.figure_box).map(r => [r.file, r.figure_box]));
const out = { invariants: [] }, ok = (name, pass, detail) => { out.invariants.push({ name, pass, ...detail }); console.log((pass ? 'PASS ' : 'FAIL ') + name + ' ' + JSON.stringify(detail)); };
const cams = []; for (let i = 0; i < seg.frames; i++) cams.push(camera(keys, i / seg.fps));
fs.writeFileSync(HERE + '/camera.json', JSON.stringify({ fps: seg.fps, frames: cams.map(c => [+c.px.toFixed(2), +c.py.toFixed(2), +c.D.toFixed(2), +c.fz.toFixed(4), +c.zF.toFixed(1)]), cols: ['px', 'py', 'D', 'fz', 'zF'] }));

// 1 · depth order = parallax order: every plane moves, per unit of lateral camera motion, more than every plane behind it
const planes = Object.entries(LAYERS).filter(([, L]) => L.z != null).map(([n, L]) => [n, L.z]).concat([['ground@1300', zg(1300)], ['ground@1100', zg(1100)]]).sort((a, b) => a[1] - b[1]);
const ratios = planes.map(([n, z]) => [n, +z.toFixed(0), +parallax(z).toFixed(3)]);
ok('parallax ratio strictly falls with depth', ratios.every((r, i) => i === 0 || r[2] <= ratios[i - 1][2]), { planes: ratios });

// 2 · measured on the rendered camera path: in the proof glide (the Bishop's name card), screen speeds order as depths do
const t0 = cueTime(seg, 'bishop') + .05, t1 = cueTime(seg, 'bishop_named') + .3, f0 = Math.round(t0 * seg.fps), f1 = Math.round(t1 * seg.fps);
const speed = (X, Y, z) => Math.abs(proj(X, Y, z, cams[f1]).x - proj(X, Y, z, cams[f0]).x) / (f1 - f0);
const meas = [['card', -520, 900, 700], ['column', LAYERS.column.z, 240, 900], ['bishop', LAYERS.bishop_front.z, 868, 900], ['stub_column', LAYERS.stub_column.z, 480, 900],
  ['ibeam', LAYERS.ibeam.z, 1745, 700], ['backdrop', ZBACK, 1000, 600]].map(([n, z, X, Y]) => [n, +speed(X, Y, z).toFixed(2)]);
ok('proof glide: near planes move faster on screen than far ones (px/frame)', meas.every((m, i) => i === 0 || m[1] <= meas[i - 1][1] + 1e-6), { from_s: +t0.toFixed(2), to_s: +t1.toFixed(2), speeds: meas });

// 3 · the rest view reproduces the page: every layer lands on its page box (screen = page * S0 about the panel centre)
const rest = { px: P0[0], py: P0[1], D: D0, fz: 1 }; let worst = 0;
for (const [n, L] of Object.entries(LAYERS)) { if (L.z == null || L.page === 6 || n.startsWith('card')) continue; const b = BOX[L.src]; if (!b) continue;
  const p = proj(b[0], b[1], L.z, rest), ex = W / 2 + (b[0] - P0[0]) * S0, ey = H / 2 + (b[1] - P0[1]) * S0; worst = Math.max(worst, Math.hypot(p.x - ex, p.y - ey), Math.abs(p.s - S0) * 1000); }
ok('rest view = the page (max layer misplacement, px)', worst < 0.01, { max_error_px: +worst.toFixed(5) });

// 4 · feet stay planted: a figure's contact point and the ground strip under it project to the same screen point, in every frame
let slip = 0; for (const c of cams) for (const [X, Y, z] of [[860, 1513, LAYERS.bishop_front.z], [2090, 1540, LAYERS.foreman_front.z]]) { const a = proj(X, Y, z, c), g = proj(X, Y, zg(Y), c); if (a.d > 30) slip = Math.max(slip, Math.hypot(a.x - g.x, a.y - g.y)); }
ok('contact points stay on the ground plane (max slip, px)', slip < 0.01, { max_slip_px: +slip.toFixed(5) });

// 5 · coverage: the far plane and the ground strips cover the whole frame (no void beyond the page), every frame
let bad = []; const X0 = PLATE.x0, X1 = PLATE.x0 + PLATE.w;
const pageOpaque = cueTime(seg, 'hold_end') * 0 + 0.8;   // scene.js holds the page itself fully opaque until 0.8 s
cams.forEach((c, i) => { if (i / seg.fps < pageOpaque) return; const a = proj(X0, LAYERS.backdrop.rows[0], ZBACK, c), b = proj(X1, LAYERS.backdrop.rows[0], ZBACK, c); let miss = a.x > 0.5 || b.x < W - .5 || a.y > 0.5;
  for (let y = LAYERS.ground.rows[0]; y < LAYERS.ground.rows[1]; y += LAYERS.ground.step) { const m = proj(X0, y + 6, zg(y + 6), c), n = proj(X1, y + 6, zg(y + 6), c); if (m.y < -2 || m.y > H + 2 || m.d < 30) continue; if (m.x > 0.5 || n.x < W - .5) miss = true; }
  let last = null; for (let y = LAYERS.ground.rows[0] + 12; y <= LAYERS.ground.rows[1]; y += 12) { const q = proj(X0, y, zg(y), c); if (q.d < 30) break; last = q; } if (!last || last.y < H - .5) miss = true; /* the nearest ground row still in front of the camera reaches below the frame */ if (miss) bad.push(+(i / seg.fps).toFixed(2)); });
ok('far plane + ground cover the frame (after the held page)', bad.length === 0, { frames_uncovered: bad.length, at_s: bad.slice(0, 40) });

// 6 · the profile Bishop is cut at the thigh by his page-6 panel: whenever he is on screen, that edge is below the frame
const LB = LAYERS.bishop_profile, fb = BOX[LB.src], cutY = LB.anchor[1][1] + (fb[3] - LB.anchor[0][1]) * LB.g; let edge = [];
cams.forEach((c, i) => { const t = i / seg.fps; if (t < cueTime(seg, 'gesture')) return; const p = proj(LB.anchor[1][0] + (fb[0] - LB.anchor[0][0]) * LB.g, cutY, LB.z, c), q = proj(LB.anchor[1][0] + (fb[2] - LB.anchor[0][0]) * LB.g, cutY, LB.z, c);
  if (p.y < H + 2 && p.d > 30 && q.x > 0 && p.x < W) edge.push(+t.toFixed(2)); });
ok('profile Bishop: panel cut never on screen', edge.length === 0, { frames: edge.length, at_s: edge.slice(0, 10) });

// 7 · foreground stretching: screen px per source px of every cut-out, over the whole path (above 1 is upscaling)
let mx = { v: 0 }, mb = { v: 0 }; cams.forEach((c, i) => { const t = i / seg.fps;
  for (const [n, L] of Object.entries(LAYERS)) { if (L.z == null || n.startsWith('card')) continue; const showB = n === 'bishop_front' ? t < cueTime(seg, 'gesture') : n === 'bishop_profile' ? t >= cueTime(seg, 'gesture') : true;
    const showF = n === 'foreman_front' ? t < cueTime(seg, 'faceoff') : n === 'foreman_profile' ? t >= cueTime(seg, 'faceoff') : true; if (!showB || !showF) continue;
    const b = BOX[L.src]; if (!b) continue; const X = L.page === 6 ? L.anchor[1][0] : (b[0] + b[2]) / 2, Y = L.page === 6 ? L.anchor[1][1] : (b[1] + b[3]) / 2, p = proj(X, Y, L.z, c);
    const w = (L.page === 6 ? (b[2] - b[0]) * L.g : b[2] - b[0]) * p.s, h = (L.page === 6 ? (b[3] - b[1]) * L.g : b[3] - b[1]) * p.s; if (p.x + w < 0 || p.x - w > W || p.y + h < 0 || p.y - h > H || p.d < 30) continue;
    const v = p.s * (L.g || 1), blur = coc(L.z, c, c.zF); if (blur < 1.5) { if (v > mx.v) mx = { v, layer: n, t: +t.toFixed(2) }; } else if (v > mb.v) mb = { v, layer: n, t: +t.toFixed(2), blur: +blur.toFixed(1) }; } });
ok('in-focus cut-outs magnified at most 1.8x (screen px per source px)', mx.v < 1.8, { max_in_focus: +mx.v.toFixed(3), layer: mx.layer, at_s: mx.t, max_defocused: +mb.v.toFixed(3), defocused_layer: mb.layer, defocused_at_s: mb.t, its_blur_px: mb.blur });
// 8 · (added in the repair after independent critique) the city passage shows only the city, the dust and the steel: from the
// push's arrival in the city to the last city key, no standing cut-out (fighters, columns, stairs, slab rows) projects into the frame.
// This is the critic's repair condition (3.25-3.70 s) widened to the whole passage it belongs to.
{ const a = cueTime(seg, 'city_old'), b = cueTime(seg, 'extensions'), seen = [];
  const stand = Object.entries(LAYERS).filter(([n, L]) => L.z != null && L.page !== 6 && !n.startsWith('card') && n !== 'ibeam' && BOX[L.src]).map(([n, L]) => [n, BOX[L.src], L.z]);
  const sb = BOX[LAYERS.slab.src]; for (let y = sb[1]; y < sb[3]; y += LAYERS.slab.step) stand.push(['slab', [sb[0], y, sb[2], y + LAYERS.slab.step], zg(Math.min(y + LAYERS.slab.rowsDepth.lift, LAYERS.slab.rowsDepth.front))]);
  cams.forEach((c, i) => { const t = i / seg.fps; if (t < a || t > b) return;
    for (const [n, bx, z] of stand) { const p = proj(bx[0], bx[1], z, c), q = proj(bx[2], bx[3], z, c); if (p.d < 30) continue; if (q.x > 0 && p.x < W && q.y > 0 && p.y < H) seen.push([+t.toFixed(2), n]); } });
  ok('city passage: no standing cut-out in frame (critic repair condition)', seen.length === 0, { from_s: +a.toFixed(2), to_s: +b.toFixed(2), frames_with_cutout: seen.length, first: seen.slice(0, 10) }); }
fs.writeFileSync(HERE + '/check.json', JSON.stringify(out, null, 1)); process.exit(out.invariants.every(x => x.pass) ? 0 : 1);
