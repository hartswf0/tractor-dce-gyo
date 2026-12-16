// films/onyx/M-22/R2/scene.js — M-22 THE SYMBOLIST vs THE VISUALIZER · R2 "The live circuit"
// Lead swarm: SCION 8 (Ivan Sutherland, constraint sketchpad). Support: SCION 6 (John Whitney, harmonic motion).
// Two stages, both cut from the film's own pages and drawn in page pixels through one camera:
//   stage 8 (0 → end of line 6): page 8 — the Visualizer and the Symbolist puppets on a painted-out plate.
//   stage 3 (end of line 6 → end): page 3 — the Visualizer as a jointed puppet (body / upper arm / forearm) at a live board.
// The constraint rig, the solver and the circuit model live in rig.js (DOM-free, also run by probe.mjs).
import { RIG, TRACK, knobY, ratioOf, plan, sliderU, handGoal, solvePose, residuals, REST, CIRCUIT, phaseAt, circuitAt, grip } from './rig.js';

const K0 = Math.max(1280 / 2881, 720 / 1621);                 // page → screen at zoom 1 (0.4443)
let A = {}, C, R8 = {};
const ORANGE = '#ff6b35', CYAN = '#4fe3ff', MAG = '#ff4fd8', INK = '#3a2a18', PAPER = 'rgba(240,226,196,0.93)';

export async function setup(api) {
  for (const n of ['plate8.jpg', 'plate3.jpg', 'viz8.png', 'sym8.png', 'blind8.png', 'viz3_body.png', 'viz3_upper.png', 'viz3_fore.png'])
    A[n.split('.')[0]] = await api.img('assets/' + n);
  const recs = await api.json('assets/assets.json'); for (const r of recs) R8[r.file.split('.')[0]] = r;
  C = plan(api.seg);
}

// ---- camera: page pixels → screen ------------------------------------------------------------------------------------
function camera(ctx, cx, cy, z) {
  const k = K0 * z, vw = 1280 / k, vh = 720 / k;
  cx = Math.min(2881 - vw / 2, Math.max(vw / 2, cx)); cy = Math.min(1621 - vh / 2, Math.max(vh / 2, cy));
  ctx.setTransform(k, 0, 0, k, 640 - cx * k, 360 - cy * k); return { k, cx, cy };
}
const toScreen = (cam, p) => [640 + (p[0] - cam.cx) * cam.k, 360 + (p[1] - cam.cy) * cam.k];

// ---- small drawing helpers (page px) ---------------------------------------------------------------------------------
function glowLine(ctx, pts, col, w, glow = 18, alpha = 1) {
  ctx.save(); ctx.globalAlpha *= alpha; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = col; ctx.shadowColor = col; ctx.shadowBlur = glow;
  ctx.lineWidth = w; ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke();
  ctx.shadowBlur = 0; ctx.globalAlpha *= 0.9; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(1, w * 0.3); ctx.stroke(); ctx.restore();
}
function label(ctx, s, x, y, o = {}) {
  ctx.save(); ctx.font = `${o.style || 'normal'} ${o.weight || 700} ${o.size || 34}px "${o.font || 'JetBrains Mono'}"`; ctx.textAlign = o.align || 'left'; ctx.textBaseline = o.base || 'alphabetic';
  if (o.alpha != null) ctx.globalAlpha *= o.alpha; if (o.glow) { ctx.shadowColor = o.color; ctx.shadowBlur = o.glow; }
  if (o.stroke) { ctx.lineWidth = o.strokeW || 8; ctx.lineJoin = 'round'; ctx.strokeStyle = o.stroke; ctx.strokeText(s, x, y); }
  ctx.fillStyle = o.color || '#fff'; ctx.fillText(s, x, y); ctx.restore();
}
const sm = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
const win = (t, a, d = 0.35) => sm((t - a) / d);

// =====================================================================================================================
// STAGE 8 — "On the other side of the screen stands the Visualizer…" / "You are blind." / "…never hearing the song."
// =====================================================================================================================
const QUAD = [[1688, 812], [1995, 828], [2050, 1030], [1760, 1005]];          // her holographic tablet on page 8
const quadPt = (u, v) => { const [a, b, c, d] = QUAD; const top = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], bot = [d[0] + (c[0] - d[0]) * u, d[1] + (c[1] - d[1]) * u]; return [top[0] + (bot[0] - top[0]) * v, top[1] + (bot[1] - top[1]) * v]; };

function cam8(t, api) {
  const c = C;
  if (t < c.blind - 0.22) return api.key(t, [[0, [1430, 830, 1.2]], [c.screen - 0.2, [1470, 830, 1.22]], [c.stands + 0.7, [2030, 800, 1.5]],
    [c.glowing - 0.25, [2050, 800, 1.56]], [c.glowing + 0.8, [1900, 870, 1.95]], [c.dance + 0.2, [1900, 860, 2.0]], [c.blind - 0.22, [1930, 830, 1.8]]]);
  return api.key(t, [[c.blind - 0.22, [1450, 790, 1.2]], [c.blind + 0.35, [1500, 770, 1.3], api.ease.out], [c.stare + 0.2, [1490, 775, 1.3]],
    [c.R - 0.2, [880, 800, 1.55]], [c.musician - 0.4, [860, 790, 1.58]], [c.cut3, [820, 760, 1.66]]]);
}

function stage8(ctx, t, api) {
  const c = C, [cx, cy, z] = cam8(t, api), cam = camera(ctx, cx, cy, z);
  ctx.drawImage(A.plate8, 0, 0, 2881, 1621);
  // the neon side breathes: faint moving scanline over the Visualizer's half
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; const sy = 300 + ((t * 260) % 1300);
  const g = ctx.createLinearGradient(0, sy - 60, 0, sy + 60); g.addColorStop(0, 'rgba(60,200,255,0)'); g.addColorStop(.5, 'rgba(60,200,255,0.07)'); g.addColorStop(1, 'rgba(60,200,255,0)');
  ctx.fillStyle = g; ctx.fillRect(1500, sy - 60, 1381, 120); ctx.restore();

  // --- the Symbolist (page 8, left): breath, a flinch on "You are blind."
  const rs = R8.sym8.figure_box, flinch = Math.sin(Math.PI * Math.min(1, Math.max(0, (t - c.blind - 0.05) / 0.7))) * Math.exp(-Math.max(0, t - c.blind - 0.35) * 2);
  const symRot = -0.03 * flinch + 0.006 * Math.sin(t * 0.7), symBreath = 1 + 0.006 * Math.sin(t * 1.9);
  shadowAt(ctx, 850, 1615, 260);
  api.sprite(ctx, A.sym8, { x: 850, y: 1621, pivot: [(850 - rs[0]) / A.sym8.width, 1], rot: symRot, sy: symBreath });

  // --- the Visualizer (page 8, right)
  const rv = R8.viz8.figure_box, settle = sm((t - c.stands + 0.3) / 0.8), talk = api.env('THE VISUALIZER', t);
  const vx = 2005, vy = 1281 + 14 * (1 - settle), vrot = 0.012 * Math.sin(t * 0.8) + 0.012 * talk * Math.sin(t * 5) - 0.02 * win(t, c.blind - 0.1, .2) * (1 - win(t, c.blind + 0.9, .5));
  const pv = [(vx - rv[0]) / A.viz8.width, (1281 - rv[1]) / A.viz8.height];
  api.sprite(ctx, A.viz8, { x: vx, y: vy, pivot: pv, rot: vrot, sy: 1 + 0.007 * Math.sin(t * 1.7),
    jaw: { x0: 313, y0: 224, x1: 368, y1: 262, open: 6 * talk, colour: '#3a1a14' } });
  // her holo tablet + beam, drawn in her body frame so they move with her
  ctx.save(); ctx.translate(vx, vy); ctx.rotate(vrot); ctx.translate(-vx, -vy + 0);
  holoTablet(ctx, t, api); ctx.restore();

  // tags: "(representing Geometric Thinking, or Interactive Graphics)"
  livePanel(ctx, t);
  const tagOut = 1 - win(t, c.glowing - 0.3, 0.5);
  tag(ctx, 'GEOMETRIC THINKING', 1545, 445, win(t, c.geometric - 0.1, 0.25) * tagOut, t - c.geometric);
  tag(ctx, 'INTERACTIVE GRAPHICS', 1545, 525, win(t, c.interactive - 0.1, 0.25) * tagOut, t - c.interactive);

  // "You are blind!" — the page's own balloon, cut as its own piece, pops on the line
  if (t > c.blind - 0.05) {
    const b = R8.blind8.figure_box, p = Math.min(1, (t - c.blind + 0.05) / 0.32), s = api.ease.back(p), tail = [1915, 590];
    ctx.save(); ctx.translate(tail[0], tail[1]); ctx.scale(s, s); ctx.translate(-tail[0], -tail[1]); ctx.globalAlpha *= Math.min(1, p * 3);
    ctx.drawImage(A.blind8, b[0], b[1]); ctx.restore();
  }
  // R, C, V — static symbols stamped on the Symbolist's scroll, each on its word; then the empty "behaviour" boxes; then the silent stave
  symbols(ctx, t, api);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); const gb = ctx.createLinearGradient(0, 540, 0, 720); gb.addColorStop(0, 'rgba(6,6,10,0)'); gb.addColorStop(0.4, 'rgba(6,6,10,0.8)'); gb.addColorStop(0.75, 'rgba(6,6,10,0.97)'); gb.addColorStop(1, 'rgba(6,6,10,0.97)');
  ctx.fillStyle = gb; ctx.fillRect(0, 540, 1280, 180); ctx.restore();
  return cam;
}
// a live screen on her side of the page (it also covers where the "You are blind!" balloon was painted out of the plate)
function livePanel(ctx, t) {
  const x0 = 1500, y0 = 298, x1 = 1996, y1 = 600; ctx.save();
  ctx.fillStyle = 'rgba(6,16,32,0.96)'; ctx.beginPath(); ctx.roundRect(x0, y0, x1 - x0, y1 - y0, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(110,230,255,0.85)'; ctx.lineWidth = 5; ctx.shadowColor = CYAN; ctx.shadowBlur = 16; ctx.stroke(); ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(110,200,255,0.10)'; ctx.lineWidth = 2; for (let x = x0 + 40; x < x1; x += 40) { ctx.beginPath(); ctx.moveTo(x, y0 + 8); ctx.lineTo(x, y1 - 8); ctx.stroke(); }
  for (const [k, col, a] of [[0, '#ffd166', 1], [1, '#b6ff8a', 0.8]]) {
    const pts = []; for (let i = 0; i <= 80; i++) { const u = i / 80, x = x0 + 20 + (x1 - x0 - 40) * u; const p = 2 * Math.PI * (u * 3 - t * 0.5) + k;
      pts.push([x, (y0 + y1) / 2 + 30 - 55 * (Math.sin(p) * 0.7 + 0.3 * Math.sin(3 * p + t))]); }
    glowLine(ctx, pts, col, 4, 10, 0.75 * a);
  }
  ctx.restore();
}
function shadowAt(ctx, x, y, w) { ctx.save(); const g = ctx.createRadialGradient(x, y, 0, x, y, w); g.addColorStop(0, 'rgba(0,0,0,.35)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.scale(1, .18); ctx.beginPath(); ctx.arc(x, y / .18, w, 0, 7); ctx.fill(); ctx.restore(); }
function tag(ctx, s, x, y, a, dt) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.font = '700 34px "JetBrains Mono"'; const n = Math.max(0, Math.min(s.length, Math.floor(dt * 34))), str = s.slice(0, n);
  const w = ctx.measureText(s).width; ctx.fillStyle = 'rgba(4,10,24,.82)'; ctx.beginPath(); ctx.roundRect(x - 16, y - 40, w + 32, 54, 8); ctx.fill();
  ctx.strokeStyle = CYAN; ctx.lineWidth = 3; ctx.shadowColor = CYAN; ctx.shadowBlur = 14; ctx.stroke(); ctx.shadowBlur = 8; ctx.fillStyle = '#bff6ff'; ctx.fillText(str, x, y);
  if (n < s.length && Math.floor(dt * 6) % 2 === 0) ctx.fillRect(x + ctx.measureText(str).width + 4, y - 30, 16, 34); ctx.restore();
}
// SCION 6 support: the tablet's "lines and shapes" are harmonic — dots k = 1..N turning at k·ω, so figures form and dissolve
function holoTablet(ctx, t, api) {
  const c = C, glow = win(t, c.glowing - 0.2, 0.6), dance = win(t, c.lines - 0.2, 0.5) * (1 - win(t, c.blind - 0.45, 0.3));
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  // glass
  ctx.beginPath(); QUAD.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath();
  ctx.fillStyle = `rgba(40,170,230,${0.10 + 0.22 * glow + 0.05 * Math.sin(t * 3)})`; ctx.fill();
  ctx.strokeStyle = `rgba(120,240,255,${0.5 + 0.5 * glow})`; ctx.lineWidth = 6; ctx.shadowColor = CYAN; ctx.shadowBlur = 10 + 30 * glow; ctx.stroke(); ctx.shadowBlur = 0;
  // live lines on the glass (always moving a little; dancing after "lines")
  const amp = 0.25 + 0.75 * dance;
  for (let k = 0; k < 3; k++) {
    const pts = []; for (let i = 0; i <= 60; i++) { const u = i / 60; const v = 0.5 + 0.18 * amp * Math.sin(2 * Math.PI * (u * (1.5 + k) - t * (0.6 + 0.35 * k))) * Math.cos(t * 0.7 + k); pts.push(quadPt(0.06 + 0.88 * u, Math.min(.95, Math.max(.05, v + (k - 1) * 0.18 * dance)))); }
    ctx.strokeStyle = ['#ffd166', CYAN, '#b6ff8a'][k]; ctx.lineWidth = 4; ctx.globalAlpha = 0.55 + 0.4 * glow; ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // the harmonic figure rising out of the tablet: N dots, dot k turns k times as fast — rosettes appear and dissolve
  if (dance > 0) {
    const cx = 1700, cy = 640, Rr = 150 * dance, N = 48, w = 0.42 * (t - c.lines);
    for (let k = 1; k <= N; k++) {
      const a = k * w, r = Rr * (0.25 + 0.75 * k / N); const x = cx + r * Math.cos(a) * 1.0, y = cy + r * Math.sin(a) * 0.62;
      ctx.fillStyle = `hsla(${185 + 140 * k / N},100%,70%,${0.85 * dance})`; ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 12;
      ctx.beginPath(); ctx.arc(x, y, 5 + 4 * dance, 0, 7); ctx.fill();
    }
    ctx.shadowBlur = 0;
    // a rotating triangle and hexagon: "shapes"
    for (const [n, r0, sp, col] of [[3, 95, 0.9, '#ffd166'], [6, 130, -0.55, '#b6ff8a']]) {
      ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.globalAlpha = 0.8 * win(t, c.dance - 0.4, 0.4); ctx.beginPath();
      for (let i = 0; i <= n; i++) { const a = sp * (t - c.lines) + i * 2 * Math.PI / n; const x = cx + r0 * Math.cos(a), y = cy + r0 * 0.62 * Math.sin(a); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // light from the tablet to the figure
    const top = quadPt(0.25, 0); ctx.strokeStyle = `rgba(120,240,255,${0.25 * dance})`; ctx.lineWidth = 3;
    for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(top[0] + i * 40, top[1] + i * 3); ctx.lineTo(cx - 140 + i * 56, cy + 70); ctx.stroke(); }
  }
  ctx.restore();
}
function paperCard(ctx, x, y, w, h, a) { ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = PAPER; ctx.strokeStyle = 'rgba(70,50,25,.75)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(x, y, w, h, 10); ctx.fill(); ctx.stroke(); ctx.restore(); }
function symbols(ctx, t, api) {
  const c = C; if (t < c.R - 0.1) return;
  const xs = [175, 320, 465], ys = 760, cues = [c.R, c.C, c.V], L = ['R', 'C', 'V'];
  L.forEach((s, i) => {
    const tt = t - cues[i] + 0.06; if (tt < 0) return; const p = Math.min(1, tt / 0.16), sc = 1 + 0.7 * (1 - api.ease.out(p));
    paperCard(ctx, xs[i] - 62, ys - 120, 124, 150, Math.min(1, p * 2));
    ctx.save(); ctx.translate(xs[i], ys - 45); ctx.scale(sc, sc); ctx.globalAlpha *= Math.min(1, p * 2);
    label(ctx, s, 0, 45, { font: 'Merriweather', size: 120, color: INK, align: 'center' }); ctx.restore();
  });
  // "…but you cannot see the behavior of the system": under each symbol an empty readout — a flat line and a question mark
  const b = win(t, c.behavior - 0.15, 0.3);
  if (b > 0) L.forEach((s, i) => {
    const x = xs[i] - 62, y = ys + 50, a = b * win(t, c.behavior - 0.15 + i * 0.12, 0.25); paperCard(ctx, x, y, 124, 92, a);
    ctx.save(); ctx.globalAlpha *= a; ctx.setLineDash([10, 8]); ctx.strokeStyle = 'rgba(60,40,20,.8)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + 14, y + 52); ctx.lineTo(x + 110, y + 52); ctx.stroke(); ctx.setLineDash([]);
    label(ctx, '?', x + 62, y + 40, { font: 'Merriweather', size: 40, color: '#7a2a1a', align: 'center' }); ctx.restore();
  });
  // "…a musician reading sheet music but never hearing the song": a stave fills with notes; the speaker under it stays silent
  const m = win(t, c.musician - 0.2, 0.4);
  if (m > 0) {
    const x0 = 110, x1 = 540, y0 = 470; paperCard(ctx, x0 - 20, y0 - 50, x1 - x0 + 40, 190, m);
    ctx.save(); ctx.globalAlpha *= m; ctx.strokeStyle = INK; ctx.lineWidth = 3;
    const draw = Math.min(1, (t - c.musician + 0.2) / 0.5);
    for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(x0, y0 + k * 16); ctx.lineTo(x0 + (x1 - x0) * draw, y0 + k * 16); ctx.stroke(); }
    ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x0 + 2, y0); ctx.lineTo(x0 + 2, y0 + 64); ctx.moveTo(x1 - 2, y0); ctx.lineTo(x1 - 2, y0 + 64); ctx.stroke(); ctx.lineWidth = 3;
    const notes = [3, 5, 4, 2, 6, 5, 7, 4, 3, 5], ns = c.sheet - 0.1;
    notes.forEach((h, i) => { const tn = ns + i * 0.16; if (t < tn) return; const x = x0 + 80 + i * 36, y = y0 + 64 - h * 8;
      ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(x, y, 10, 7, -0.4, 0, 7); ctx.fill(); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + 9, y); ctx.lineTo(x + 9, y - 46); ctx.stroke(); });
    // the song: a speaker icon and a dead-flat trace
    const s = win(t, c.song - 0.5, 0.3), sx = x0 + 6, syy = y0 + 112;
    ctx.globalAlpha = m * s; ctx.fillStyle = INK; ctx.beginPath(); ctx.moveTo(sx, syy - 8); ctx.lineTo(sx + 12, syy - 8); ctx.lineTo(sx + 26, syy - 20); ctx.lineTo(sx + 26, syy + 20); ctx.lineTo(sx + 12, syy + 8); ctx.lineTo(sx, syy + 8); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#8a2a1a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(sx + 36, syy - 12); ctx.lineTo(sx + 56, syy + 12); ctx.moveTo(sx + 56, syy - 12); ctx.lineTo(sx + 36, syy + 12); ctx.stroke();
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(sx + 80, syy); ctx.lineTo(x1, syy); ctx.stroke();
    ctx.restore();
  }
}

// =====================================================================================================================
// STAGE 3 — the live circuit. One thing is moved (the hand goal / the slider); the solver and the circuit do the rest.
// =====================================================================================================================
const BOARD = [1300, 70, 2850, 1560];
const SCOPES = { V: { box: [1720, 640, 2090, 850], from: [1716, 860], name: 'V  source' }, R: { box: [1715, 240, 2085, 450], from: [1900, 520], name: 'R  resistor' },
                 C: { box: [2340, 760, 2710, 970], from: [2330, 860], name: 'C  capacitor' } };
const BODE = [2330, 210, 2770, 580];

function cam3(t, api) {
  const c = C;
  return api.key(t, [[c.cut3, [1440, 810, 1.0]], [c.look - 0.3, [1520, 800, 1.05]], [c.look + 0.5, [1730, 770, 1.13], api.ease.out],
    [c.grab - 0.2, [1720, 770, 1.15]], [c.change + 0.3, [1760, 760, 1.18]], [c.picture, [1760, 760, 1.18]], [c.end, [1700, 790, 1.07]]]);
}
let phCache = { t: -1, ph: 0 };
function stage3(ctx, t, api) {
  const c = C, [cx, cy, z] = cam3(t, api), cam = camera(ctx, cx, cy, z);
  ctx.drawImage(A.plate3, 0, 0, 2881, 1621);
  const ph = phaseAt(t, c), ck = circuitAt(t, c, ph);
  const life = win(t, c.circuit - 0.1, c.life - c.circuit + 0.3);       // the diagram comes alive between "circuit" and "life"
  board(ctx, t, api, ck, ph, life);
  // the puppet: solve, then draw body → forearm → elbow → upper arm
  const hg = handGoal(t, c), pose = solvePose(hg.goal), res = residuals(pose);
  knob(ctx, t, hg, life);
  puppet(ctx, t, api, pose);
  tap(ctx, t);
  hud(ctx, t, pose, res, hg, ck);
  return cam;
}

function board(ctx, t, api, ck, ph, life) {
  const c = C, [x0, y0, x1, y1] = BOARD;
  ctx.save(); ctx.fillStyle = 'rgba(6,10,26,0.97)'; ctx.beginPath(); ctx.roundRect(x0, y0, x1 - x0, y1 - y0, 30); ctx.fill();
  // faint grid
  ctx.strokeStyle = 'rgba(80,140,255,0.07)'; ctx.lineWidth = 2; for (let x = x0 + 50; x < x1; x += 50) { ctx.beginPath(); ctx.moveTo(x, y0 + 10); ctx.lineTo(x, y1 - 10); ctx.stroke(); }
  for (let y = y0 + 50; y < y1; y += 50) { ctx.beginPath(); ctx.moveTo(x0 + 10, y); ctx.lineTo(x1 - 10, y); ctx.stroke(); }
  ctx.strokeStyle = MAG; ctx.lineWidth = 10; ctx.shadowColor = MAG; ctx.shadowBlur = 30 + 20 * Math.sin(t * 2) * life; ctx.beginPath(); ctx.roundRect(x0, y0, x1 - x0, y1 - y0, 30); ctx.stroke();
  ctx.shadowBlur = 0; ctx.lineWidth = 3; ctx.strokeStyle = '#ffd0f4'; ctx.stroke(); ctx.restore();
  label(ctx, 'RC LOW-PASS  ·  LIVE', 1350, 140, { size: 36, color: life > 0.5 ? ORANGE : '#8c7f6a', alpha: 0.95 });
  circuit(ctx, t, api, ck, ph, life);
  // each component grows its own graph, one after another, attached to it by a leader
  for (const [key, cue] of [['V', c.scopeV], ['R', c.scopeR], ['C', c.scopeC]]) scope(ctx, t, api, key, cue, ck, ph);
  bode(ctx, t, api, ck);
  links(ctx, t, ck);
}

function partPts() {
  const P = CIRCUIT.parts, a = [1650, 560], b = [2250, 560], cc = [2250, 1160], d = [1650, 1160];
  return { a, b, c: cc, d, R0: [P.R.at[0] - 100, 560], R1: [P.R.at[0] + 100, 560], C0: [2250, 840], C1: [2250, 880], V0: [1650, 790], V1: [1650, 930] };
}
function loopPath() {          // the loop as a polyline in the direction of positive current: source + → R → C → back
  const q = partPts(); return [q.V0, q.a, q.R0, q.R1, q.b, q.C0, q.C1, q.c, q.d, q.V1];
}
function polyAt(pts, s) {      // point at arc length s along a polyline
  let acc = 0; for (let i = 1; i < pts.length; i++) { const L = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); if (acc + L >= s) { const u = (s - acc) / L; return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * u, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * u]; } acc += L; } return pts[pts.length - 1];
}
const polyLen = pts => pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
function polyUpTo(pts, s) { const out = [pts[0]]; let acc = 0; for (let i = 1; i < pts.length; i++) { const L = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); if (acc + L >= s) { out.push(polyAt(pts, s)); return out; } out.push(pts[i]); acc += L; } return out; }

function circuit(ctx, t, api, ck, ph, life) {
  const c = C, q = partPts(), ink = '#cbb68e';
  const wires = [[q.a, q.R0], [q.R1, q.b], [q.b, q.C0], [q.C1, q.c], [q.c, q.d], [q.d, q.V1], [q.V0, q.a]];
  // static drawing (the symbols as the Symbolist would write them)
  ctx.save(); ctx.globalAlpha = 1 - 0.85 * life; ctx.strokeStyle = ink; ctx.lineWidth = 6; ctx.lineCap = 'round';
  for (const [p, r] of wires) { ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(r[0], r[1]); ctx.stroke(); }
  drawR(ctx, q, ink, 6); drawC(ctx, q, ink, 6); drawV(ctx, q, ink, 6, 0); ctx.restore();
  // coming to life: neon runs round the loop from the source
  if (life > 0) {
    const loop = loopPath(), Lt = polyLen(loop), s = Lt * Math.min(1, life * 1.15);
    glowLine(ctx, polyUpTo(loop, s), CYAN, 9, 22, 1);
    if (life >= 0.85) { drawR(ctx, q, '#ffd166', 8, true); drawC(ctx, q, '#b6ff8a', 8, true); drawV(ctx, q, ORANGE, 8, ph, true); }
    const head = polyAt(loop, s); if (life < 1) { ctx.save(); ctx.fillStyle = '#fff'; ctx.shadowColor = CYAN; ctx.shadowBlur = 40; ctx.beginPath(); ctx.arc(head[0], head[1], 16, 0, 7); ctx.fill(); ctx.restore(); }
    // current: charges slosh round the loop with the AC current (displacement ∝ ∫ i dt)
    if (life >= 1) {
      const sp = 120, q0 = -Math.cos(ph - Math.atan2(0, 1) + Math.atan(ck.r)) * 70 * ck.mag * Math.max(0.5, ck.r);
      ctx.save(); ctx.fillStyle = '#e8fbff'; ctx.shadowColor = CYAN; ctx.shadowBlur = 16;
      for (let s2 = 0; s2 < Lt; s2 += sp) { const p = polyAt(loop, ((s2 + q0) % Lt + Lt) % Lt); ctx.beginPath(); ctx.arc(p[0], p[1], 8, 0, 7); ctx.fill(); }
      ctx.restore();
    }
  }
  // labels: sepia letters until "static symbols", then neon names
  const sw = win(t, c.static - 0.1, 0.5);
  const L = [['V', 1575, 1030], ['R', 1900, 505], ['C', 2170, 990]];
  for (const [s, x, y] of L) {
    label(ctx, s, x, y, { font: 'Merriweather', size: 64, color: ink, alpha: 1 - sw, align: 'center' });
    label(ctx, s, x, y, { font: 'JetBrains Mono', size: 60, color: '#ffffff', glow: 20, alpha: sw * life, align: 'center' });
  }
}
function drawR(ctx, q, col, w, neon) { const pts = [q.R0]; for (let i = 1; i < 12; i++) pts.push([q.R0[0] + i * 200 / 12, 560 + (i % 2 ? -30 : 30)]); pts.push(q.R1);
  if (neon) glowLine(ctx, pts, col, w, 20); else { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); } }
function drawC(ctx, q, col, w, neon) { const a = [[2180, 840], [2320, 840]], b = [[2180, 880], [2320, 880]];
  if (neon) { glowLine(ctx, a, col, w + 4, 20); glowLine(ctx, b, col, w + 4, 20); } else { ctx.lineWidth = w + 4; for (const s of [a, b]) { ctx.beginPath(); ctx.moveTo(...s[0]); ctx.lineTo(...s[1]); ctx.stroke(); } ctx.lineWidth = w; } }
function drawV(ctx, q, col, w, ph, neon) {
  ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = w; if (neon) { ctx.shadowColor = col; ctx.shadowBlur = 20; }
  ctx.beginPath(); ctx.arc(1650, 860, 70, 0, 7); ctx.stroke(); ctx.beginPath();
  for (let i = 0; i <= 30; i++) { const u = i / 30, x = 1650 - 42 + 84 * u, y = 860 - 22 * Math.sin(2 * Math.PI * u + (neon ? ph : 0)); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); ctx.restore();
}

function scope(ctx, t, api, key, cue, ck, ph) {
  const c = C, S = SCOPES[key], [x0, y0, x1, y1] = S.box; const g = Math.min(1, Math.max(0, (t - cue + 0.05) / 0.5)); if (g <= 0) return;
  const s = api.ease.back(g), w = x1 - x0, h = y1 - y0, mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
  const glitchOn = key === 'C' && ck.glitch, spot = key === 'C' ? win(t, c.glitch - 0.05, 0.2) * (1 - win(t, c.picture - 0.2, 0.5)) : 0,
        wrong = key === 'C' ? win(t, c.wrong - 0.25, 0.25) * (1 - win(t, c.picture - 0.2, 0.5)) : 0;
  // leader: the graph is attached-to its component
  glowLine(ctx, [S.from, [S.from[0] + (mx - S.from[0]) * g, S.from[1] + (my - S.from[1]) * g]], 'rgba(255,255,255,0.6)', 3, 8, 0.8);
  ctx.save(); ctx.translate(S.from[0] + (mx - S.from[0]) * s, S.from[1] + (my - S.from[1]) * s); ctx.scale(s, s); ctx.translate(-mx, -my);
  ctx.fillStyle = 'rgba(8,18,38,0.96)'; ctx.beginPath(); ctx.roundRect(x0, y0, w, h, 14); ctx.fill();
  const edge = wrong > 0 ? `rgba(255,60,60,${0.6 + 0.4 * Math.sin(t * 14)})` : 'rgba(140,220,255,0.9)';
  ctx.strokeStyle = edge; ctx.lineWidth = 4 + 4 * wrong; ctx.shadowColor = edge; ctx.shadowBlur = 12 + 20 * wrong; ctx.stroke(); ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(120,170,220,0.18)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0 + 10, my); ctx.lineTo(x1 - 10, my); ctx.stroke();
  label(ctx, S.name, x0 + 16, y0 + 36, { size: 30, color: '#cfe9ff' });
  // traces: the last 2.4 s at the CURRENT frequency (a scope with a fixed time base): faster f packs more cycles in
  const Wt = 2.4, N = 120, draw = Math.min(1, (t - cue) / 0.7);
  const vHi = key === 'C' ? 0 : 0, pulseV = Math.max(0, 1 - Math.abs(t - c.voltage - 0.25) / 0.6), pulseI = Math.max(0, 1 - Math.abs(t - c.current - 0.25) / 0.6);
  for (const [field, col, wd, pul] of [['i', CYAN, 4, pulseI], ['v', ORANGE, 5, pulseV]]) {
    const pts = []; for (let n = 0; n <= N * draw; n++) { const u = n / N, tau = Wt * (1 - u), phi = ph - 2 * Math.PI * ck.f * tau; const val = ck.at(phi)[key][field];
      pts.push([x0 + 14 + (w - 28) * u, my - val * (h * 0.36) * (field === 'i' ? 0.8 : 1)]); }
    if (pts.length > 1) glowLine(ctx, pts, col, wd + 4 * pul, 10 + 20 * pul, 0.95);
  }
  label(ctx, 'v', x1 - 50, y0 + 36, { size: 30, color: ORANGE }); label(ctx, 'i', x1 - 24, y0 + 36, { size: 30, color: CYAN });
  if (wrong > 0) { label(ctx, 'x GLITCH', x0 + 16, y1 - 16, { size: 28, color: '#ff5050', alpha: wrong }); }
  ctx.restore();
  // "spot the glitch": one red ring on the newest spike of C, riding with it as the trace scrolls
  if (glitchOn && spot > 0) {
    let best = -1; for (let n = 120; n >= 0; n--) { const u = n / 120, phi = ph - 2 * Math.PI * ck.f * Wt * (1 - u); if (ck.at(phi).glitch > 0.6) { best = n; break; } }
    if (best >= 0) { const u = best / 120, phi = ph - 2 * Math.PI * ck.f * Wt * (1 - u), v = ck.at(phi).C.v, x = x0 + 14 + (w - 28) * u, y = my - v * (h * 0.36);
      ctx.save(); ctx.strokeStyle = '#ff4040'; ctx.lineWidth = 6; ctx.shadowColor = '#ff4040'; ctx.shadowBlur = 18; ctx.globalAlpha = spot; ctx.beginPath(); ctx.arc(x, y + 10, 40 + 5 * Math.sin(t * 10), 0, 7); ctx.stroke(); ctx.restore(); }
  }
}

function bode(ctx, t, api, ck) {
  const c = C, [x0, y0, x1, y1] = BODE, w = x1 - x0, h = y1 - y0;
  // first the formula the Symbolist would calculate (sepia), then — "You can see it" — the curve itself
  const f = win(t, c.calculate - 0.3, 0.35) * (1 - win(t, c.see - 0.1, 0.4)), see = win(t, c.see - 0.15, 0.4);
  if (f > 0) {
    paperCard(ctx, x0, y0 + 40, w, h - 80, f);
    label(ctx, 'H(s) = 1 / (1 + sRC)', x0 + w / 2, y0 + 150, { font: 'Merriweather', size: 44, color: INK, align: 'center', alpha: f, weight: 400, style: 'italic' });
    label(ctx, '|H| = 1 / sqrt(1 + (f/fc)²)', x0 + w / 2, y0 + 230, { font: 'Merriweather', size: 36, color: INK, align: 'center', alpha: f, weight: 400, style: 'italic' });
    const strike = win(t, c.transfer + 0.3, 0.6); ctx.save(); ctx.globalAlpha = f; ctx.strokeStyle = '#a3241a'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(x0 + 30, y0 + 200); ctx.lineTo(x0 + 30 + (w - 60) * strike, y0 + 175); ctx.stroke(); ctx.restore();
  }
  if (see <= 0) return;
  ctx.save(); ctx.globalAlpha = see; ctx.fillStyle = 'rgba(8,18,38,0.96)'; ctx.beginPath(); ctx.roundRect(x0, y0, w, h, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(255,209,102,0.9)'; ctx.lineWidth = 4; ctx.shadowColor = '#ffd166'; ctx.shadowBlur = 12; ctx.stroke(); ctx.shadowBlur = 0;
  label(ctx, 'transfer  |H(f)|', x0 + 16, y0 + 36, { size: 26, color: '#ffe3a0' });
  const px = r => x0 + 30 + (w - 60) * (Math.log(r / 0.3) / Math.log(3.2 / 0.3)), py = m => y0 + 60 + (h - 100) * (1 - m);
  ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(px(1), y0 + 50); ctx.lineTo(px(1), y1 - 30); ctx.stroke();
  label(ctx, 'fc', px(1) + 6, y1 - 34, { size: 22, color: 'rgba(255,255,255,0.6)' });
  const draw = Math.min(1, (t - c.see + 0.15) / 0.7), pts = [];
  for (let i = 0; i <= 80 * draw; i++) { const r = 0.3 * Math.pow(3.2 / 0.3, i / 80); pts.push([px(r), py(1 / Math.sqrt(1 + r * r))]); }
  if (pts.length > 1) glowLine(ctx, pts, '#ffd166', 5, 14);
  // the marker is aligned-with the curve: it can only be where the slider puts it
  if (draw >= 1) { const mxp = px(ck.r), myp = py(ck.mag); ctx.fillStyle = '#fff'; ctx.shadowColor = ORANGE; ctx.shadowBlur = 20; ctx.beginPath(); ctx.arc(mxp, myp, 13, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
    ctx.setLineDash([8, 8]); ctx.strokeStyle = 'rgba(255,107,53,0.7)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(mxp, myp); ctx.lineTo(mxp, y1 - 30); ctx.stroke(); ctx.setLineDash([]);
    label(ctx, `f = ${ck.r.toFixed(2)} fc   |H| = ${ck.mag.toFixed(2)}`, x0 + 16, y1 - 6 - 0, { size: 24, color: '#ffffff' }); }
  ctx.restore();
}

// the dependency links: knob drives f, f drives every graph — visible while the hand holds the knob
function links(ctx, t, ck) {
  const c = C, g = grip(t, c); if (g <= 0.01) return;
  const k = [TRACK.x, knobY(sliderU(t, c))], du = Math.abs(sliderU(t + 0.05, c) - sliderU(t - 0.05, c)) * 10, a = g * (0.35 + Math.min(0.65, du * 1.5));
  const ends = [[1720, 745], [1715, 345], [2340, 865], [BODE[0], (BODE[1] + BODE[3]) / 2]];
  ctx.save(); ctx.globalAlpha = a; ctx.setLineDash([16, 12]); ctx.lineDashOffset = -t * 120; ctx.strokeStyle = ORANGE; ctx.lineWidth = 4; ctx.shadowColor = ORANGE; ctx.shadowBlur = 10;
  for (const e of ends) { ctx.beginPath(); ctx.moveTo(k[0] + 40, k[1]); ctx.bezierCurveTo(k[0] + 200, k[1], e[0] - 160, e[1], e[0], e[1]); ctx.stroke(); }
  ctx.restore();
}

function knob(ctx, t, hg, life) {
  const c = C, u = sliderU(t, c), y = knobY(u), x = TRACK.x, col = life > 0.5 ? CYAN : '#cbb68e';
  ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 8; ctx.lineCap = 'round'; if (life > .5) { ctx.shadowColor = CYAN; ctx.shadowBlur = 16; }
  ctx.beginPath(); ctx.moveTo(x, TRACK.y0 - 20); ctx.lineTo(x, TRACK.y1 + 20); ctx.stroke(); ctx.shadowBlur = 0;
  for (let k = 0; k <= 6; k++) { const yy = TRACK.y0 + k * (TRACK.y1 - TRACK.y0) / 6; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + 34, yy); ctx.lineTo(x + 52, yy); ctx.stroke(); }
  label(ctx, 'f', x + 64, TRACK.y0 + 4, { size: 34, color: col }); label(ctx, 'FREQ', x - 40, TRACK.y1 + 70, { size: 24, color: col });
  const held = hg.grip; ctx.fillStyle = held > 0.5 ? '#e6fbff' : 'rgba(120,230,255,0.9)'; ctx.shadowColor = CYAN; ctx.shadowBlur = 18 + 20 * held;
  ctx.beginPath(); ctx.roundRect(x - 30, y - 22, 60, 44, 10); ctx.fill(); ctx.restore();
}

function puppet(ctx, t, api, p) {
  const o = RIG.origin, hip = RIG.hip, talk = api.env('THE VISUALIZER', t);
  const pv = [(hip[0] - o[0]) / A.viz3_body.width, (hip[1] - o[1]) / A.viz3_body.height];
  // body: pinned at the hip, leans by θ (solver), breathes
  api.sprite(ctx, A.viz3_body, { x: hip[0], y: hip[1], pivot: pv, rot: p.theta, sy: 1 + 0.006 * Math.sin(t * 1.8),
    jaw: { x0: RIG.mouth[0] - o[0], y0: RIG.mouth[1] - o[1], x1: RIG.mouth[2] - o[0], y1: RIG.mouth[3] - o[1], open: 6 * talk, colour: '#3a1a14' } });
  // limb sprites: each is drawn with its joint on the solved joint and turned by (solved bone angle − drawn bone angle)
  const part = (im, jointRest, jointNow, dAng) => { ctx.save(); ctx.translate(jointNow[0], jointNow[1]); ctx.rotate(dAng); ctx.translate(-jointRest[0], -jointRest[1]); ctx.drawImage(im, o[0], o[1]); ctx.restore(); };
  part(A.viz3_fore, RIG.elbow, p.E, p.fore - REST.fore);
  part(A.viz3_upper, RIG.shoulder, p.S, p.upper - REST.upper);
}

function tap(ctx, t) {
  const c = C, dt = t - c.taps + 0.05; if (dt < 0 || dt > 2.4) return;
  const P = RIG.tabletTap; ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 3; k++) { const d = dt - k * 0.12; if (d < 0 || d > 0.9) continue; ctx.strokeStyle = `rgba(140,240,255,${1 - d / 0.9})`; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(P[0], P[1], 20 + d * 160, 0, 7); ctx.stroke(); }
  // a pulse runs from the tablet along three fibres to the board's source
  const p = Math.min(1, Math.max(0, (t - c.taps) / (c.circuit - c.taps))), ends = [[1650, 930], [1650, 1160], [1650, 790]];
  for (let i = 0; i < 3; i++) { const e = ends[i]; const B = u => { const a = P, b1 = [P[0] + 180, P[1] + 40 - i * 60], b2 = [e[0] - 220, e[1] + 60], d = e; const v = 1 - u;
      return [v * v * v * a[0] + 3 * v * v * u * b1[0] + 3 * v * u * u * b2[0] + u * u * u * d[0], v * v * v * a[1] + 3 * v * v * u * b1[1] + 3 * v * u * u * b2[1] + u * u * u * d[1]]; };
    const pts = []; for (let k = 0; k <= 40; k++) pts.push(B(k / 40)); glowLine(ctx, pts, 'rgba(80,220,255,0.35)', 4, 10, Math.max(0, 1 - Math.max(0, dt - 1.6)));
    if (p < 1) { const h = B(p); ctx.fillStyle = '#ffffff'; ctx.shadowColor = CYAN; ctx.shadowBlur = 30; ctx.beginPath(); ctx.arc(h[0], h[1], 14, 0, 7); ctx.fill(); ctx.shadowBlur = 0; } }
  ctx.restore();
}

// the residual dashboard (SCION 8 deliverable): live numbers from the solver, every frame
function hud(ctx, t, p, r, hg, ck) {
  const c = C, a = win(t, c.look - 0.2, 0.4); if (a <= 0) return;
  const x = 1345, y = 185, held = hg.grip > 0.999;
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(3,8,20,0.9)'; ctx.beginPath(); ctx.roundRect(x - 16, y - 40, 380, 290, 10); ctx.fill();
  ctx.strokeStyle = 'rgba(255,107,53,0.6)'; ctx.lineWidth = 2; ctx.stroke();
  const rows = [['SOLVER', p.solvable ? 'SOLVED' : 'UNSOLVABLE', p.solvable ? '#7dff9a' : '#ff5050'],
    [held ? 'hand to knob' : 'hand to goal', r.hand.toFixed(2) + ' px', '#ffffff'], ['upper arm', (RIG.L1 + r.L1).toFixed(1) + ' px', '#ffffff'], ['forearm', (RIG.L2 + r.L2).toFixed(1) + ' px', '#ffffff'],
    ['hips', r.hip < 0.01 ? 'pinned' : r.hip.toFixed(2), '#ffffff'], ['lean', (p.theta * 57.2958).toFixed(1) + ' deg', '#ffffff'], ['reach', (p.reach * 100).toFixed(0) + ' %', p.reach > 0.985 ? '#ff5050' : '#ffffff']];
  rows.forEach(([k, v, col], i) => { label(ctx, k, x, y + i * 35, { size: 27, color: i ? '#9fb3c8' : ORANGE, weight: i ? 400 : 700 }); label(ctx, v, x + 348, y + i * 35, { size: 27, color: col, align: 'right' }); });
  ctx.restore();
}

// =====================================================================================================================
export function draw(ctx, t, api) {
  const c = C;
  if (t < c.cut3) stage8(ctx, t, api); else stage3(ctx, t, api);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  api.vignette(ctx, 0.42);
  // round card, top-left, as on the house board
  ctx.save(); ctx.globalAlpha = 0.85; ctx.fillStyle = 'rgba(8,8,10,.6)'; ctx.fillRect(18, 16, 250, 30); ctx.fillStyle = ORANGE; ctx.fillRect(18, 16, 4, 30);
  ctx.font = '700 13px "JetBrains Mono"'; ctx.fillStyle = '#f4f1ea'; ctx.fillText('M-22 · R2 · THE LIVE CIRCUIT', 30, 36); ctx.restore();
}
