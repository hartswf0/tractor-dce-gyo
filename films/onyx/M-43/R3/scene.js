// M-43 R3 "Jupiter as Amphitryon" · SCION 16 JibJab — Recastable Performance Studio (supports: 46 Face Landmark Registration, 7 Foldès)
// One directed performance (Amphitryon's, cut from page 7) is recorded once as a cast-agnostic take and replayed with other
// heads fitted to it: Jupiter, the Parasite, the White Domino. Then the god runs through his forms (bull, swan, gold) as a
// drawn metamorphosis of the same figure's outline. The voice track is the clock: every cue below is read from seg.json.
// Native primitives, by name: TAKE + perf() (the performance schema), CAST/cast.json + headMatrix() (face slots, landmark
// alignment), bodyGeom() (body plate, joints, two-bone arm), drawFigure() (timecoded occlusion: neck < head < mask < upper arm < torso < forearm),
// neckColumn() (hair/neck matte: a throat between the lifted head and the collar), dominoMask() (a mask fitted in host-landmark space, so it lands on any cast),
// trackCurve() (tracking curves), castAt() (cast manifest switched by time), morph() (Foldès), stormCloud() (Jupiter's cloud).

let P1, P2, P6, P7, P9, torso, upper, fore, jupFull, tartFull, domFull, grain, cloudIm, CAST, HEADS = {}, SHAPES;
const HIP = [300, 758], SH = [425, 438], E0 = [625, 440], H0 = [820, 425], NECK = [395, 330], TIP = [1100, 15];
const L1 = Math.hypot(E0[0] - SH[0], E0[1] - SH[1]), L2 = Math.hypot(H0[0] - E0[0], H0[1] - E0[1]);
const ORANGE = '#ff6b35', GOLD = '#e9b949';
const deg = r => r * 180 / Math.PI;

// ---------------------------------------------------------------- the take: one directed performance, cast-agnostic
// attention (looks up) → intention (lifts the sword at the sky) → gesture/surprise (lightning; forearm thrown across the face)
// → resistance (holds the guard, trembling) → changed state (lowers the arm, bows, stands again). Times are take seconds.
const TAKE = {
  dur: 4.0, strike: 1.5, guard: [1.62, 2.55], swap: 2.05,
  hand: [[0, [820, 425]], [0.45, [815, 430]], [1.1, [690, 175]], [1.48, [700, 182]], [1.62, [478, 282]], [2.55, [486, 290]], [3.2, [760, 575]], [4.0, [820, 425]]],
  lean: [[0, 0], [0.45, 0.01], [1.1, -0.05], [1.48, -0.055], [1.62, 0.07], [2.55, 0.06], [3.2, 0.04], [4.0, 0]],
  head: [[0, 0], [0.3, -0.07], [0.6, -0.03], [1.1, -0.15], [1.48, -0.15], [1.62, 0.1], [2.55, 0.1], [3.2, 0.2], [3.55, 0.17], [4.0, 0]],
  shift: [[0, 0], [1.48, 0], [1.62, -22], [2.55, -16], [3.2, 0], [4.0, 0]],
};
function perf(tau, api) {
  const k = ks => api.key(tau, ks), g = TAKE.guard, tremble = api.pulse(tau, g[0] + .05, g[1], .1);
  const hand = k(TAKE.hand); hand[0] += 4 * tremble * api.noise(tau * 23, 3); hand[1] += 3 * tremble * api.noise(tau * 19, 5);
  const breath = Math.sin(tau * 2.2) * .006;
  return { hand, lean: k(TAKE.lean) + breath, head: k(TAKE.head) + .025 * tremble * api.noise(tau * 17, 9), shift: k(TAKE.shift) };
}

// ---------------------------------------------------------------- face slots: landmark-aligned similarity + per-cast view fix
function similarity(src, dst) {                       // least squares 2D similarity src→dst as [ar, ai, br, bi] (z' = a z + b)
  const n = src.length, ms = [0, 0], md = [0, 0]; src.forEach(p => { ms[0] += p[0] / n; ms[1] += p[1] / n; }); dst.forEach(p => { md[0] += p[0] / n; md[1] += p[1] / n; });
  let nr = 0, ni = 0, d = 0; for (let i = 0; i < n; i++) { const sx = src[i][0] - ms[0], sy = src[i][1] - ms[1], dx = dst[i][0] - md[0], dy = dst[i][1] - md[1]; nr += dx * sx + dy * sy; ni += dy * sx - dx * sy; d += sx * sx + sy * sy; }
  const ar = nr / d, ai = ni / d; return [ar, ai, md[0] - (ar * ms[0] - ai * ms[1]), md[1] - (ai * ms[0] + ar * ms[1])];
}
function fixMatrix(c) {                               // the per-cast view fix (lift, turn, size) about the host chin, in body plate px
  const host = CAST.body_plate.host_landmarks, f = c.fix;
  return new DOMMatrix().translate(host.chin[0] + (f.dx || 0), host.chin[1] + (f.dy || 0)).rotate(deg(f.rot || 0)).scale(f.s || 1).translate(-host.chin[0], -host.chin[1]);
}
function headMatrix(c) {                              // head PNG px → body plate px (before the neck rotation)
  const host = CAST.body_plate.host_landmarks, names = ['crown', 'eye', 'chin'], L = c.landmarks, f = c.fix;
  const [ar, ai, br, bi] = similarity(names.map(n => L[n]), names.map(n => host[n]));
  return fixMatrix(c).multiply(new DOMMatrix([ar, ai, -ai, ar, br, bi])).translate(L.chin[0], L.chin[1]).scale(f.sx || 1, 1).translate(-L.chin[0], -L.chin[1]);
}

// ---------------------------------------------------------------- body plate geometry for a pose
function bodyGeom(api, o, pose) {
  const root = new DOMMatrix().translate(o.x + pose.shift * o.k, o.y).scale(o.k * (o.flip ? -1 : 1), o.k).rotate(deg(pose.lean)).translate(-HIP[0], -HIP[1]);
  const ik = api.ik(SH[0], SH[1], pose.hand[0], pose.hand[1], L1, L2, 1);
  const tu = Math.atan2(ik.ey - SH[1], ik.ex - SH[0]) - Math.atan2(E0[1] - SH[1], E0[0] - SH[0]);
  const tf = Math.atan2(ik.hy - ik.ey, ik.hx - ik.ex) - Math.atan2(H0[1] - E0[1], H0[0] - E0[0]);
  return {
    root, upper: root.translate(SH[0], SH[1]).rotate(deg(tu)).translate(-SH[0], -SH[1]),
    fore: root.translate(ik.ex, ik.ey).rotate(deg(tf)).translate(-E0[0], -E0[1]),
    head: root.translate(NECK[0], NECK[1]).rotate(deg(pose.head)).translate(-NECK[0], -NECK[1]),
  };
}
const pt = (m, p) => { const q = m.transformPoint(new DOMPoint(p[0], p[1])); return [q.x, q.y]; };
function put(ctx, m, im, alpha = 1, filter) { ctx.save(); ctx.setTransform(m); if (alpha < 1) ctx.globalAlpha *= alpha; if (filter) ctx.filter = filter; ctx.drawImage(im, 0, 0); ctx.restore(); }

// neck column (repair): the host's neck is behind his pauldron, so a recast head is lifted by its view fix and joined to the
// collar by a neck in the donor's own tone. Its top follows the lifted head (it tilts and nods with it), its foot stays on the
// collar (root space), and it is drawn behind the head and behind the pauldron, so only the throat between them shows.
function neckColumn(ctx, g, c, a, filter) {
  if (!c.neck || a <= 0) return; const N = CAST.body_plate.neck_column, hf = g.head.multiply(fixMatrix(c));
  const T = N.top.map(p => pt(hf, p)), B = N.bottom.map(p => pt(g.root, p)), [r, gg, b] = c.neck.tone, sh = c.neck.shade;
  const mid = (p, q, u) => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u], tm = mid(T[0], T[1], .5), bm = mid(B[0], B[1], .5);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha *= a; if (filter) ctx.filter = filter;
  const col = k => `rgb(${Math.round(r * k)},${Math.round(gg * k)},${Math.round(b * k)})`;
  const gr = ctx.createLinearGradient(tm[0], tm[1], bm[0], bm[1]); gr.addColorStop(0, col(.55 * sh)); gr.addColorStop(.45, col(1.25 * sh)); gr.addColorStop(1, col(.6 * sh));
  ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(T[0][0], T[0][1]); ctx.lineTo(T[1][0], T[1][1]);
  const c1 = mid(T[1], B[1], .5); ctx.quadraticCurveTo(c1[0] - 6, c1[1], B[1][0], B[1][1]); ctx.lineTo(B[0][0], B[0][1]);
  const c0 = mid(B[0], T[0], .5); ctx.quadraticCurveTo(c0[0] + 6, c0[1], T[0][0], T[0][1]); ctx.fill();
  // the side of the throat in shadow (light comes from the front-right, as on the husband's face)
  const gs = ctx.createLinearGradient(B[0][0], B[0][1], B[1][0], B[1][1]); gs.addColorStop(0, 'rgba(0,0,0,.45)'); gs.addColorStop(.6, 'rgba(0,0,0,0)');
  ctx.fillStyle = gs; ctx.fill(); ctx.restore();
}
// the White Domino's half-mask, drawn in host-landmark space (body plate px around the host eye). Because every cast is
// landmark-aligned to the host, the same shape lands on any cast's eyes, at the husband's head angle: a recast as a data change.
function dominoMask(ctx, m, a) {
  if (a <= 0) return; ctx.save(); ctx.setTransform(m); ctx.globalAlpha *= a;
  ctx.strokeStyle = 'rgba(16,14,13,.8)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(400, 264); ctx.quadraticCurveTo(360, 256, 322, 262); ctx.stroke();   // the tie, round to the back of the head
  const gr = ctx.createLinearGradient(446, 262, 396, 268); gr.addColorStop(0, '#fbf8f1'); gr.addColorStop(.5, '#e2ded5'); gr.addColorStop(1, '#9d9a94');
  ctx.fillStyle = gr; ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 4; ctx.shadowOffsetY = 2;
  ctx.beginPath(); ctx.moveTo(398, 257); ctx.quadraticCurveTo(422, 247, 441, 251);                                                  // along the brow
  ctx.quadraticCurveTo(448, 258, 446, 266); ctx.quadraticCurveTo(447, 274, 444, 280);                                            // down the bridge of the nose
  ctx.quadraticCurveTo(430, 286, 418, 281); ctx.quadraticCurveTo(405, 281, 397, 275); ctx.quadraticCurveTo(394, 266, 398, 257); ctx.fill();   // under the eye, back to the temple
  ctx.shadowColor = 'transparent'; ctx.fillStyle = '#0c0b0a'; ctx.beginPath(); ctx.ellipse(421, 266, 6.5, 3.6, -.1, 0, Math.PI * 2); ctx.fill();   // the eye hole
  ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(402, 257); ctx.quadraticCurveTo(422, 249, 439, 253); ctx.stroke();
  ctx.restore();
}

// timecoded occlusion: neck < head < mask < upper arm < torso (the pauldron hides every neck foot) < forearm and sword (in front of the face)
function drawFigure(ctx, api, o) {
  const pose = perf(o.tau, api), g = bodyGeom(api, o, pose), a = o.alpha ?? 1, c = CAST.casts[o.cast], hm = g.head.multiply(headMatrix(c));
  neckColumn(ctx, g, c, a, o.filter);
  put(ctx, hm, HEADS[o.cast], a, [c.grade, o.filter].filter(Boolean).join(' ') || undefined);
  if (o.mask) dominoMask(ctx, g.head.multiply(fixMatrix(c)), a * o.mask);
  put(ctx, g.upper, upper, a, o.filter); put(ctx, g.root, torso, a, o.filter);
  put(ctx, g.fore, fore, a, o.filter);
  return { g, pose };
}

// tracking curve: the hand's path through the take, in screen space (the recorded performance as data)
function trackCurve(ctx, api, o, tau0, tau1, alpha) {
  if (alpha <= 0) return; ctx.save(); ctx.strokeStyle = ORANGE; ctx.globalAlpha = alpha; ctx.lineWidth = 2; ctx.setLineDash([6, 5]); ctx.beginPath();
  for (let i = 0, n = 60; i <= n; i++) { const tau = tau0 + (tau1 - tau0) * i / n, p = pt(bodyGeom(api, o, perf(tau, api)).fore, TIP); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }
  ctx.stroke(); ctx.restore();
}

// ---------------------------------------------------------------- the round's cues, all read from the voice timing
let C;
function cues(api) {
  const n = api.lineAt(11), lim = api.lineAt(12), god = api.lineAt(13);
  // sentence starts inside the long lines, measured from the voice envelope (pauses ≥ .1 s) and proportioned by characters
  const at = (l, frac) => l.t0 + (l.t1 - l.t0) * frac;
  return {
    shift: at(n, .09), take1: 2.35, court: at(n, .35), jupiter: 6.79, form: 8.83, take2: 7.9, sleeps: 10.88, bedroom: 11.5,
    limit: lim.t0 - .05, limitWord: lim.t0 + .75, take3: god.t0 - .05, god: 15.22, equiv: 15.65, anything: 17.2, bull: 18.12, swan: 18.55,
    gold: 19.1, positions: 20.45, domino: 22.58, power: 23.35, powerWord: 23.55,
  };
}
// the third replay (repair): the take is placed so that it ENDS at rest on "anything" (where the outline takes over) and plays
// at its recorded speed. That puts its strike at 14.70 s and its swap, behind the guard, at 15.25 s, on the word "God".
const take3Start = () => C.anything - TAKE.dur;
const take3Tau = t => Math.max(0, Math.min(TAKE.dur, t - take3Start()));
// which head the performance carries at time t: the cast manifest switched by time (every swap happens behind the guard)
function castAt(t) {
  if (t < C.take2 + TAKE.swap) return 'amph';
  if (t < C.take3) return 'jup';
  if (t < take3Start() + TAKE.swap) return 'hood';                  // the Parasite carries the take until the guard...
  if (t < C.anything + .5) return 'jup';                             // ...and the god's face holds the rest of it (1.95 s), arm moving
  return 'amph';
}

// ---------------------------------------------------------------- Foldès metamorphosis: one outline becomes bull, swan, gold
const BULL = [[24, 34], [40, 30], [70, 30], [100, 28], [120, 22], [135, 10], [148, 8], [158, 14], [166, 24], [168, 18], [174, 6], [184, -4], [194, -8], [188, 2], [180, 12], [178, 22],
  [186, 30], [192, 40], [196, 54], [194, 62], [184, 64], [176, 60], [168, 62], [160, 72], [152, 80],
  [150, 96], [152, 116], [144, 116], [140, 96], [136, 98], [136, 116], [128, 116], [126, 94], [110, 92], [80, 92], [64, 90],
  [60, 100], [62, 116], [54, 116], [50, 100], [44, 100], [42, 116], [34, 116], [32, 96], [26, 76], [22, 56], [18, 44], [12, 60], [10, 80], [6, 92], [14, 92], [16, 78], [18, 60], [22, 42]];
const SWAN = [[0, 72], [12, 64], [30, 58], [46, 54], [52, 46], [58, 52], [64, 42], [70, 50], [76, 40], [82, 50], [88, 44], [92, 52], [100, 56],
  [104, 50], [102, 38], [96, 26], [94, 16], [98, 8], [106, 3], [114, 4], [120, 9], [130, 14], [138, 20], [128, 20], [120, 16],
  [114, 14], [108, 14], [104, 20], [106, 30], [112, 42], [118, 56], [122, 68], [120, 80], [108, 88], [84, 92], [56, 92], [30, 88], [12, 82], [2, 76]];
function resample(poly, N) {
  const P = poly.concat([poly[0]]), seg = []; let tot = 0; for (let i = 1; i < P.length; i++) { const d = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); seg.push(d); tot += d; }
  const out = []; let j = 0, acc = 0; for (let k = 0; k < N; k++) { const s = tot * k / N; while (acc + seg[j] < s) { acc += seg[j]; j++; } const u = (s - acc) / (seg[j] || 1); out.push([P[j][0] + (P[j + 1][0] - P[j][0]) * u, P[j][1] + (P[j + 1][1] - P[j][1]) * u]); }
  return out;
}
const area = p => p.reduce((a, q, i) => { const r = p[(i + 1) % p.length]; return a + q[0] * r[1] - r[0] * q[1]; }, 0) / 2;
function fitBox(p, cx, cy, w) { const xs = p.map(q => q[0]), ys = p.map(q => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), s = w / (x1 - x0);
  return p.map(q => [cx + (q[0] - (x0 + x1) / 2) * s, cy + (q[1] - (y0 + y1) / 2) * s]); }
function align(a, b) {                                // rotate b's start index so its points correspond to a's (least squares)
  const N = a.length; let best = 0, bv = Infinity; for (let o = 0; o < N; o += 2) { let v = 0; for (let i = 0; i < N; i += 3) { const q = b[(i + o) % N]; v += (a[i][0] - q[0]) ** 2 + (a[i][1] - q[1]) ** 2; } if (v < bv) { bv = v; best = o; } }
  return b.map((_, i) => b[(i + best) % N]);
}
const NPTS = 240;

// ---------------------------------------------------------------- small helpers
function coverMap(im, zoom, cx, cy, W, H) { const s = Math.max(W / im.width, H / im.height) * zoom, sw = W / s, sh = H / s;
  const sx = Math.min(Math.max(cx * im.width - sw / 2, 0), im.width - sw), sy = Math.min(Math.max(cy * im.height - sh / 2, 0), im.height - sh); return { s, sx, sy, at: (px, py) => [(px - sx) * s, (py - sy) * s] }; }
function tag(ctx, api, str, x, y, col = '#f4f1ea', a = 1, size = 15) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.font = `700 ${size}px "JetBrains Mono"`; const w = ctx.measureText(str).width;
  ctx.fillStyle = 'rgba(8,8,10,.72)'; ctx.fillRect(x - 8, y - size - 5, w + 16, size + 13); ctx.fillStyle = col; ctx.fillRect(x - 8, y - size - 5, 3, size + 13); ctx.fillStyle = '#f4f1ea'; ctx.fillText(str, x, y); ctx.restore(); }
function bolt(ctx, api, a, b, seed, alpha, width = 3) {
  if (alpha <= 0) return; const r = api.rand(seed), pts = [a], n = 11; for (let i = 1; i < n; i++) { const u = i / n, j = (r() - .5) * 70 * Math.sin(u * Math.PI); const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
    pts.push([a[0] + dx * u - dy / L * j, a[1] + dy * u + dx / L * j]); } pts.push(b);
  ctx.save(); ctx.globalAlpha = alpha; ctx.lineJoin = 'round'; ctx.shadowColor = '#bfe0ff'; ctx.shadowBlur = 24; for (const [w, c] of [[width * 3, 'rgba(150,200,255,.45)'], [width, '#f4fbff']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); } ctx.restore();
}
function flash(ctx, api, t, t0, len = .3, peak = .75, col = '235,245,255') { const a = t >= t0 ? peak * Math.exp(-(t - t0) / len * 3) : 0; if (a > .01) { ctx.save(); ctx.fillStyle = `rgba(${col},${a})`; ctx.fillRect(0, 0, api.W, api.H); ctx.restore(); } }
// Jupiter's storm cloud (repair: the old cloud was nine white gradients, a blurred white ellipse that read as a placeholder).
// Built once in setup from ~900 soft puffs: a billowed, lit top and a flat, dark, rain-heavy underside in the court's own
// grey-blue, with ragged wisps at the edges. Two layers (back and front) so the god stands IN it, not on it.
function makeCloud(api, seed, W = 760, H = 330) {
  // 1) a density field: big soft blobs along a cumulus profile (billowed top, flat base) plus small blobs for texture
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'), r = api.rand(seed);
  const cx = W / 2, base = H * .72, blob = (x, y, rad, a) => { const q = g.createRadialGradient(x, y, 0, x, y, rad); q.addColorStop(0, `rgba(255,255,255,${a})`); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(x - rad, y - rad, 2 * rad, 2 * rad); };
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 26; i++) { const u = (i + r() * .6) / 26, x = cx + (u - .5) * W * .84, env = Math.sin(u * Math.PI), rad = (34 + 70 * env) * (.75 + .5 * r()); blob(x, base - rad * .55 - 10 * r(), rad, .5); }
  for (let i = 0; i < 40; i++) { const x = cx + (r() - .5) * W * .86; blob(x, base - 6 + r() * 10, 26 + r() * 26, .32); }                           // the flat underside
  for (let i = 0; i < 900; i++) { const x = cx + (r() - .5) * W * .9, y = base - r() * H * .62; blob(x, y, 4 + r() * 13, .07); }                  // texture
  g.globalCompositeOperation = 'source-over';
  // 2) shade it: alpha from density, light from the upper left (density difference), dark and flat below the base line
  const id = g.getImageData(0, 0, W, H), d = id.data, D = new Float32Array(W * H); for (let k = 0; k < W * H; k++) D[k] = d[4 * k] / 255;
  const at = (x, y) => D[Math.min(H - 1, Math.max(0, y)) * W + Math.min(W - 1, Math.max(0, x))], sm = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const k = y * W + x, den = D[k], a = sm(.28, .62, den); if (a <= 0) { d[4 * k + 3] = 0; continue; }
    const lit = Math.max(-1, Math.min(1, (den - at(x - 7, y - 9)) * -3.2)), under = sm(base - 40, base + 14, y), core = sm(.6, 1.3, den);
    const v = 92 + 70 * lit - 36 * under - 20 * core + 26 * sm(base - H * .55, base - H * .2, base - y);
    d[4 * k] = v * .93; d[4 * k + 1] = v * .97; d[4 * k + 2] = v * 1.07; d[4 * k + 3] = 255 * a * (1 - .25 * under);
  }
  g.putImageData(id, 0, 0); return cv;
}
function stormCloud(ctx, api, t, x, y, a, front) {
  if (a <= 0) return; const im = front ? cloudIm.front : cloudIm.back, w = front ? 520 : 640, h = w * im.height / im.width, drift = 6 * api.noise(t * .4, front ? 3 : 4);
  ctx.save(); ctx.globalAlpha = a; ctx.drawImage(im, x - w / 2 + drift, y - h * .62, w, h);
  if (!front) { const fl = Math.max(0, api.noise(t * 5.3, 12)) ** 3 * 1.6; if (fl > .02) { ctx.globalCompositeOperation = 'screen'; const q = ctx.createRadialGradient(x + 40, y - 10, 5, x + 40, y - 10, 170); q.addColorStop(0, `rgba(190,215,255,${.5 * fl})`); q.addColorStop(1, 'rgba(190,215,255,0)'); ctx.fillStyle = q; ctx.fillRect(x - 220, y - 190, 440, 330); } }   // lightning inside the cloud
  ctx.restore();
}
function halo(ctx, x, y, r, a) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.shadowColor = '#ffd98a'; ctx.shadowBlur = 30; ctx.strokeStyle = '#ffe7a8'; ctx.lineWidth = Math.max(2, r * .09); ctx.beginPath(); ctx.ellipse(x, y, r, r * .98, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
function field(ctx, api, t, dim = 1) {                // the court: page 7's lower panel (mud, warriors in the haze, grey sky)
  api.cover(ctx, P7, 0, 0, api.W, api.H, { zoom: 2.12 + .02 * Math.sin(t * .3), cx: .215 - t * .001, cy: .748 });
  if (dim < 1) { ctx.fillStyle = `rgba(6,6,8,${1 - dim})`; ctx.fillRect(0, 0, api.W, api.H); }
}

export async function setup(api) {
  [P1, P2, P6, P7, P9] = await Promise.all([1, 2, 6, 7, 9].map(n => api.img(`/media/ch43_THE-SPECTATOR-vs-THE-PARASITE/${n}.png`)));
  [torso, upper, fore, jupFull, tartFull, domFull] = await Promise.all(['body_torso', 'body_upper', 'body_fore', 'jup', 'tart', 'domino'].map(f => api.img(`assets/${f}.png`)));
  CAST = await api.json('assets/cast.json'); for (const k of Object.keys(CAST.casts)) HEADS[k] = await api.img('assets/' + CAST.casts[k].file);
  C = cues(api);
  cloudIm = { back: makeCloud(api, 17), front: makeCloud(api, 29, 640, 250) };
  // grain: one 256 px tile of fixed noise, moved per frame
  grain = document.createElement('canvas'); grain.width = grain.height = 256; const g = grain.getContext('2d'), id = g.createImageData(256, 256), r = api.rand(43);
  for (let i = 0; i < id.data.length; i += 4) { const v = 128 + (r() - .5) * 160; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; } g.putImageData(id, 0, 0);
  // metamorphosis shapes: the body plate's outline in its screen place, then the bull and the swan in the same space
  const o = FIG, geo = bodyGeom(api, o, perf(0, api)), fig = CAST.contour.map(p => pt(geo.root, p));
  let F = resample(fig, NPTS), B = resample(fitBox(BULL, 640, 330, 640), NPTS), S = resample(fitBox(SWAN, 640, 300, 520), NPTS);
  for (const s of [F, B, S]) if (area(s) < 0) s.reverse();
  B = align(F, B); S = align(B, S); SHAPES = { F, B, S };
}

const FIG = { x: 330, y: 762, k: .82 };              // the take's framing: hip at the bottom edge, head high and left of centre

function morph(ctx, api, t) {
  const u1 = api.span(t, C.bull - .3, C.bull + .05, api.ease.inOut), u2 = api.span(t, C.swan - .15, C.swan + .2, api.ease.inOut);
  const shape = tt => { const a1 = api.span(tt, C.bull - .3, C.bull + .05, api.ease.inOut), a2 = api.span(tt, C.swan - .15, C.swan + .2, api.ease.inOut), { F, B, S } = SHAPES;
    return F.map((p, i) => { let x = p[0] + (B[i][0] - p[0]) * a1, y = p[1] + (B[i][1] - p[1]) * a1; x += (S[i][0] - x) * a2; y += (S[i][1] - y) * a2;
      // acting inside each form: the bull lowers its head to charge; the swan beats its wing
      const bullHead = a1 * (1 - a2) * api.span(tt, C.bull + .05, C.bull + .35, api.ease.out); if (x > 860) y += 26 * bullHead * (x - 860) / 100;
      const wing = a2 * Math.sin((tt - C.swan) * 9) * api.span(tt, C.swan + .1, C.swan + .3); if (y < 360 && x < 760 && x > 420) y -= 22 * wing * (360 - y) / 60;
      return [x, y]; }); };
  const drop = i => C.gold + .5 * ((SHAPES.S[i][0] - 360) / 560) + .08 * api.noise(i * .7, 4);       // when each point lets go
  const outline = (tt, alpha, lw) => { const P = shape(tt); ctx.save(); ctx.globalAlpha = alpha; ctx.lineJoin = 'round'; ctx.lineWidth = lw; ctx.strokeStyle = GOLD; ctx.shadowColor = 'rgba(255,200,90,.6)'; ctx.shadowBlur = 14;
    ctx.beginPath(); let on = false; P.forEach((p, i) => { const free = tt > drop(i); if (free) { on = false; return; } on ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); on = true; });
    if (tt < C.gold) ctx.closePath(); ctx.stroke();
    if (tt < C.gold + .05) { ctx.globalAlpha = alpha * .22; ctx.fillStyle = GOLD; ctx.beginPath(); P.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.fill(); }
    ctx.restore(); return P; };
  const a = api.span(t, C.anything, C.anything + .45);
  for (const [dt, al, lw] of [[.12, .18, 2], [.06, .35, 2.5]]) outline(t - dt, a * al, lw);       // Foldès afterimages: the line remembers where it was
  const P = outline(t, a, 3.5);
  // shower of gold: every point of the swan that let go falls as a coin
  if (t > C.gold - .1) { ctx.save(); P.forEach((p, i) => { const d = drop(i); if (t < d) return; const s = t - d, x = p[0] + 30 * api.noise(i, 2) * s, y = p[1] + 60 * s + 900 * s * s; if (y > 760) return;
    const spin = Math.abs(Math.cos(s * 9 + i)), al = api.clamp(1 - (y - 520) / 200); ctx.globalAlpha = al; ctx.fillStyle = i % 3 ? GOLD : '#fff0b8'; ctx.shadowColor = 'rgba(255,210,100,.8)'; ctx.shadowBlur = 8;
    ctx.beginPath(); ctx.ellipse(x, y, 6, 6 * (.25 + .75 * spin), 0, 0, Math.PI * 2); ctx.fill(); }); ctx.restore(); }
  return P;
}

export function draw(ctx, t, api) {
  // ============ 0 · the supper (page 1) — then the scene shifts: the page slides away as a stage flat
  if (t < C.take1) {
    const slide = api.span(t, C.shift - .05, C.take1, api.ease.inOut);
    field(ctx, api, t); drawFigure(ctx, api, { ...FIG, tau: 0, cast: 'amph' });
    ctx.save(); ctx.translate(-slide * 1350, 0); ctx.transform(1, 0, -.06 * slide, 1, 0, 0);
    api.cover(ctx, P1, 0, 0, api.W, api.H, { zoom: 1 + .09 * api.span(t, 0, C.shift, api.ease.out), cx: .51, cy: .56 });
    const fl = .05 * (1 + api.noise(t * 7, 1)); ctx.fillStyle = `rgba(255,170,80,${fl})`; ctx.globalCompositeOperation = 'overlay'; ctx.fillRect(0, 0, api.W, api.H); ctx.globalCompositeOperation = 'source-over';
    if (slide > 0) { const g = ctx.createLinearGradient(api.W, 0, api.W + 60, 0); g.addColorStop(0, 'rgba(0,0,0,.6)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(api.W, 0, 60, api.H); }
    ctx.restore();
    tag(ctx, api, 'TAKE 1 · AMPHITRYON, THE HUSBAND', 40, 52, ORANGE, api.span(t, C.take1 - .3, C.take1));
  }
  // ============ 1 · take 1: the husband's performance, recorded (and its strike from an empty sky)
  else if (t < C.bedroom) {
    field(ctx, api, t);
    let tau, cast = castAt(t), ghost = 0;
    if (t < C.take1 + TAKE.dur) tau = t - C.take1;
    else if (t < C.take2) { const r = api.span(t, C.take1 + TAKE.dur + .1, C.take2 - .35, api.ease.inOut); tau = TAKE.dur * (1 - r); ghost = api.pulse(t, C.take1 + TAKE.dur + .05, C.take2 - .2, .2); }
    else tau = Math.min(TAKE.dur, t - C.take2);
    const take2 = t >= C.take1 + TAKE.dur;
    // Jupiter descends from the sky and hovers, finger raised; at the strike he becomes the bolt and is gone
    const hoverY = 205 + 8 * Math.sin(t * 2.1), jy = api.lerp(-420, hoverY, api.span(t, C.jupiter, C.jupiter + 1.4, api.ease.out)), jgone = api.span(t, C.take2 + TAKE.strike, C.take2 + TAKE.strike + .45);
    if (t > C.jupiter - .1 && jgone < 1) {
      stormCloud(ctx, api, t, 1035, jy + 130 - 40 * jgone, 1 - jgone, false);   // he comes down IN a storm cloud: its back layer...
      ctx.save(); ctx.globalAlpha = 1 - jgone; const gl = api.span(t, C.jupiter, C.jupiter + 1.4); ctx.shadowColor = `rgba(190,225,255,${.9 * (1 - gl * .6)})`; ctx.shadowBlur = 40;
      api.sprite(ctx, jupFull, { x: 1035, y: jy - 40 * jgone, pivot: [.5, .5], scale: .44 * (1 - .15 * jgone), rot: -.04 + .03 * Math.sin(t * 1.7) }); ctx.restore();
      stormCloud(ctx, api, t, 1035, jy + 150 - 40 * jgone, 1 - jgone, true);    // ...and its front layer, which hides where the page cut him at the waist
      if (gl < 1 && t > C.jupiter) { ctx.save(); const g = ctx.createLinearGradient(0, 0, 0, jy); g.addColorStop(0, 'rgba(200,230,255,0)'); g.addColorStop(1, `rgba(200,230,255,${.35 * (1 - gl)})`); ctx.fillStyle = g; ctx.fillRect(950, 0, 170, jy); ctx.restore(); }
    }
    if (ghost > 0) {                                  // rewind: the take runs backwards, with its echoes, along its tracking curve
      for (const d of [.5, .3]) drawFigure(ctx, api, { ...FIG, tau: Math.min(TAKE.dur, tau + d), cast, alpha: .18 * ghost, filter: 'grayscale(1) brightness(1.4)' });
    }
    trackCurve(ctx, api, FIG, 0, TAKE.dur, .85 * api.pulse(t, C.take1 + TAKE.dur - .1, C.take2 + TAKE.strike, .25));
    const { g } = drawFigure(ctx, api, { ...FIG, tau, cast, filter: ghost > .05 ? `grayscale(${ghost * .7}) brightness(${1 + ghost * .15})` : undefined });
    if (ghost > .05) { const p = pt(g.fore, TIP); ctx.save(); ctx.fillStyle = ORANGE; ctx.globalAlpha = ghost; ctx.beginPath(); ctx.arc(p[0], p[1], 7, 0, 7); ctx.fill(); ctx.restore(); }
    // the strike: in take 1 from an empty sky, in take 2 from Jupiter's finger
    for (const [t0, from, seed] of [[C.take1 + TAKE.strike, [880 + 0, -20], 7], [C.take2 + TAKE.strike, [1035 - 180, hoverY - 70], 11]]) {
      if (t >= t0 - .04 && t < t0 + .35) { const p = pt(g.fore, TIP); bolt(ctx, api, from, [p[0] - 10, p[1] + 10], seed + Math.floor((t - t0) * 24 / 3), 1 - (t - t0) / .35); }
      flash(ctx, api, t, t0, .35, .7);
    }
    if (t >= C.take2 + TAKE.swap - .02 && t < C.take2 + TAKE.swap + .2) flash(ctx, api, t, C.take2 + TAKE.swap - .02, .15, .5, '255,240,200');
    tag(ctx, api, ghost > .05 ? '◀◀ REWIND · TAKE 1 · NO RESHOOT' : take2 ? '▶ REPLAY · SAME TAKE · CAST: ' + (cast === 'jup' ? 'JUPITER, THE GOD' : 'AMPHITRYON') : '● TAKE 1 · AMPHITRYON, THE HUSBAND', 40, 52, take2 ? (cast === 'jup' ? '#9fd0ff' : ORANGE) : ORANGE, api.pulse(t, C.take1, C.bedroom, .2));
    if (t > C.jupiter && t < C.take2 + TAKE.strike) tag(ctx, api, 'JUPITER', 1000, jy - 150, '#9fd0ff', api.span(t, C.jupiter + 1, C.jupiter + 1.3) * (1 - jgone));
  }
  // ============ 2 · he sleeps with Alcmene (page 9): two identical men in the room
  else if (t < C.limit) {
    const z = 1.02 + .12 * api.span(t, C.bedroom, C.limit, api.ease.inOut), m = coverMap(P9, z, .5, .5, api.W, api.H);
    api.cover(ctx, P9, 0, 0, api.W, api.H, { zoom: z, cx: .5, cy: .5 });
    const fl = .06 * (1 + api.noise(t * 6, 2)); ctx.save(); ctx.globalCompositeOperation = 'overlay'; ctx.fillStyle = `rgba(255,160,70,${fl})`; ctx.fillRect(0, 0, api.W, api.H); ctx.restore();
    const sw = api.span(t, C.bedroom + .55, C.bedroom + .8), L = m.at(880, 470), R = m.at(2050, 500), names = ['AMPHITRYON?', 'JUPITER?'];
    tag(ctx, api, sw < .5 ? names[0] : names[1], L[0] - 60, L[1], sw < .5 ? ORANGE : '#9fd0ff', api.span(t, C.bedroom + .1, C.bedroom + .3) * Math.abs(1 - 2 * sw));
    tag(ctx, api, sw < .5 ? names[1] : names[0], R[0] - 60, R[1], sw < .5 ? '#9fd0ff' : ORANGE, api.span(t, C.bedroom + .2, C.bedroom + .4) * Math.abs(1 - 2 * sw));
    const A = m.at(1430, 760); tag(ctx, api, 'ALCMENE', A[0] - 40, A[1] - 120, '#f4f1ea', api.span(t, C.sleeps + .9, C.sleeps + 1.1));
    ctx.fillStyle = `rgba(0,0,0,${.5 * api.span(t, C.limit - .3, C.limit)})`; ctx.fillRect(0, 0, api.W, api.H);
  }
  // ============ 3 · the Parasite (page 2): "This is the limit." The frame closes on him.
  else if (t < C.take3) {
    ctx.save(); ctx.filter = 'blur(9px) brightness(.42)'; api.cover(ctx, P2, -30, -20, api.W + 60, api.H + 40, { zoom: 1.25, cx: .5, cy: .55 }); ctx.restore();
    const talk = api.env('THE PARASITE', t), x = api.lerp(1500, 690, api.span(t, C.limit, C.limit + .35, api.ease.out));
    api.sprite(ctx, tartFull, { x, y: 735, pivot: [.5, 1], scale: .74 + .02 * api.span(t, C.limit, C.take3), rot: -.02 + .02 * talk + .01 * Math.sin(t * 3), shadow: 24 });
    const lim = api.span(t, C.limitWord - .1, C.limitWord + .25, api.ease.back), inset = api.lerp(0, 120, lim);
    ctx.save(); ctx.strokeStyle = ORANGE; ctx.lineWidth = 5; ctx.globalAlpha = api.clamp(lim * 1.4); ctx.strokeRect(inset * 1.6 + 120, inset * .55 + 14, api.W - 2 * (inset * 1.6 + 120), 560 - inset * .55); ctx.restore();
    tag(ctx, api, 'THE PARASITE', 60, 60, api.colour('THE PARASITE'), api.span(t, C.limit + .2, C.limit + .4));
  }
  // ============ 4 · the parasite has become God: the same take, recast again; then the General Equivalent
  else if (t < C.anything + .5) {
    field(ctx, api, t, api.lerp(1, .55, api.span(t, C.anything - .4, C.anything + .4)));
    const tau = take3Tau(t), cast = castAt(t), fade = 1 - api.span(t, C.anything, C.anything + .45), t3 = take3Start();
    const o = FIG, geo = bodyGeom(api, o, perf(tau, api)), hc = pt(geo.head, [CAST.body_plate.host_landmarks.crown[0] - 10, CAST.body_plate.host_landmarks.crown[1] + 30]);
    halo(ctx, hc[0], hc[1] - 18, 74 * o.k + 14 * api.span(t, C.god, C.god + .25, api.ease.back), fade * api.span(t, C.god - .05, C.god + .15) * (.85 + .15 * Math.sin(t * 9)));   // behind the head
    const { g } = drawFigure(ctx, api, { ...o, tau, cast, alpha: fade });
    // the strike again (from the sky, at the take's own strike time), and the swap to the god behind the guard, on "God"
    const ts = t3 + TAKE.strike; if (t >= ts - .04 && t < ts + .35) { const p = pt(g.fore, TIP); bolt(ctx, api, [930, -20], [p[0] - 10, p[1] + 10], 23 + Math.floor((t - ts) * 8), 1 - (t - ts) / .35); }
    flash(ctx, api, t, ts, .3, .55);
    const tw = t3 + TAKE.swap; if (t >= tw - .02 && t < tw + .2) flash(ctx, api, t, tw - .02, .15, .45, '255,240,200');
    flash(ctx, api, t, C.god, .3, .3, '255,230,170');
    if (t > C.equiv && t < C.anything) {             // the exchange made visible: every name is equal to every other, while the god's face holds
      const words = ['AMPHITRYON', 'JUPITER', 'PARASITE', 'DOMINO', '…'], n = Math.min(words.length, 1 + Math.floor((t - C.equiv) / .3));
      tag(ctx, api, words.slice(0, n).join(' = '), 40, 52, GOLD, api.span(t, C.equiv, C.equiv + .15));
    } else if (t < tw) tag(ctx, api, '▶ REPLAY · SAME TAKE · CAST: THE PARASITE', 40, 52, api.colour('THE PARASITE'), api.pulse(t, C.take3, tw, .15));
    else tag(ctx, api, '▶ REPLAY · SAME TAKE · CAST: JUPITER, THE GOD', 40, 52, '#9fd0ff', api.pulse(t, tw, C.equiv, .1));
    if (t > C.anything - .1) morph(ctx, api, t);
  }
  // ============ 5 · a bull, a swan, a shower of gold (Foldès line)
  else if (t < C.positions) {
    field(ctx, api, t, .5); api.vignette(ctx, .6); morph(ctx, api, t);
    const lab = t < C.swan ? 'BULL' : t < C.gold ? 'SWAN' : 'GOLD';
    if (t > C.bull - .05) tag(ctx, api, lab, 40, 52, GOLD, 1);
  }
  // ============ 6 · he occupies all positions — then every head is the White Domino
  else if (t < C.power) {
    field(ctx, api, t, .62); api.vignette(ctx, .5);
    // repair: four castings that all keep the husband's head angle. MASK is the husband wearing the White Domino's half-mask;
    // on "White Domino" the same mask (one shape in host-landmark space) lands on every head in turn.
    const slots = [['amph', 'HUSBAND', 0], ['jup', 'GOD', 0], ['hood', 'PARASITE', 0], ['amph', 'MASK', 1]];
    slots.forEach(([cast, role, masked], i) => {
      const t0 = C.positions + i * .32, a = api.span(t, t0, t0 + .18), d = C.domino + i * .1, isDom = t >= d;
      if (a <= 0) return;
      const o = { x: 95 + i * 290 + 40 * (1 - a), y: 742, k: .5 }, tau = ((t - t0 + i * .7) % TAKE.dur + TAKE.dur) % TAKE.dur;
      const { g } = drawFigure(ctx, api, { ...o, tau, cast, mask: Math.max(masked, api.span(t, d, d + .1)), alpha: a, filter: isDom ? 'saturate(.5) brightness(1.1)' : undefined });
      const h = pt(g.head, CAST.body_plate.host_landmarks.crown); tag(ctx, api, isDom ? 'WHITE DOMINO' : role, h[0] - 50, h[1] - 28, isDom ? '#ffffff' : [ORANGE, '#9fd0ff', api.colour('THE PARASITE'), GOLD][i], a, 13);
      if (t >= d && t < d + .25) flash(ctx, api, t, d, .12, .22, '255,255,255');
      if (Math.abs(t - t0) < .2) flash(ctx, api, t, t0, .1, .12, '255,230,170');
    });
  }
  // ============ 7 · he is Power itself (page 6): the White Domino walks out of the gold
  else {
    const u = api.span(t, C.power, api.dur, api.ease.inOut), z = 1.06 + .08 * u, m = coverMap(P6, z, .5, .4, api.W, api.H);
    api.cover(ctx, P6, 0, 0, api.W, api.H, { zoom: z, cx: .5, cy: .4 });
    const feet = m.at(1385, 1555), step = Math.sin((t - C.power) * 5.2), grow = 1 + .14 * u;
    const hp = [feet[0] + (1451 - 1385) * m.s * grow, feet[1] + (440 - 1555) * m.s * grow], pw = api.span(t, C.powerWord - .05, C.powerWord + .35, api.ease.back);
    halo(ctx, hp[0] - 4, hp[1] - 10, (60 + 30 * pw) * m.s * grow, api.span(t, C.power, C.power + .2) * (.7 + .3 * pw));   // behind the mask
    ctx.save(); ctx.translate(feet[0], feet[1] - 4 * Math.abs(step) * (1 - u * .3)); ctx.rotate(.012 * step); ctx.scale(m.s * grow, m.s * grow); ctx.translate(-1385, -1555);
    ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 30; ctx.drawImage(domFull, 1076, 356); ctx.restore();
    if (pw > 0) { ctx.save(); ctx.globalCompositeOperation = 'screen'; const g = ctx.createRadialGradient(hp[0], hp[1], 10, hp[0], hp[1], 420); g.addColorStop(0, `rgba(255,220,140,${.45 * pw})`); g.addColorStop(1, 'rgba(255,200,100,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, api.W, api.H); ctx.restore(); }
    flash(ctx, api, t, C.powerWord, .3, .3, '255,225,160');
  }
  // lighting and grain: one grade for the whole round (moving grain, soft vignette)
  api.vignette(ctx, .35);
  ctx.save(); ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = .1; const f = Math.round(t * 24), ox = (f * 97) % 256, oy = (f * 61) % 256;
  ctx.fillStyle = ctx.createPattern(grain, 'repeat'); ctx.translate(-ox, -oy); ctx.fillRect(ox, oy, api.W, api.H); ctx.restore();
}
export { drawFigure, perf, CAST_REF }; const CAST_REF = () => CAST;
