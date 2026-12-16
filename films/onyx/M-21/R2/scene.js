// films/onyx/M-21/R2/scene.js — M-21 R2 "You are frozen" · SCION 7 Peter Foldès — Drawn Metamorphosis (support: SCION 33)
// The Child (cut from page 9) is a cloud of code that becomes itself, shifts, rewrites itself, and on the words
// "two green cubes and a pyramid" gathers, region by region, into a steeple — keeping its eyes — then comes back and
// holds the block out at the Oracle (cut from page 1), whom it has just frozen. Its question mark becomes a butterfly wing
// that drops onto a table (leg cut from page 3) which does not break; the frozen Oracle cracks instead.
// The Foldès primitives live in morph.js (pure, tested by probe.mjs); this file stages, paces and draws them.
import * as M from './morph.js';

const CS = .36, CX0 = 631, CY0 = 118;                  // Child sprite (child px) -> screen: x*CS + CX0
const LP = 230, LT = 24;                               // padding of the Child's offscreen layer (room for the reach)
const OS = .37, OX = 40, OY = 136;                     // Oracle sprite -> screen
const BASE = [880, 540];                               // the Child's ground point (lean pivot)
const toS = (x, y) => [CX0 + x * CS, CY0 + y * CS];

let bg, I = {}, R, CON, PT, W, C, PLAN, ST, CORR, QCORR, P = [], rain = [], frostCr = [], breakCr = [], shed = [], layer, lx, olayer, ox, B = {};
// discontinuity markers: frames where a substitution replaces interpolation (kept visible on purpose)
export const DISCONTINUITIES = [];
// intervention frames: hand-authored overrides of interpolated in-betweens (filled in after probe.mjs, see RUN.md)
export const INTERVENTIONS = [];

export async function setup(api) {
  for (const n of ['plate9.jpg', 'body.png', 'arm.png', 'fingers.png', 'block.png', 'qmark.png', 'butterfly.png', 'oracle.png', 'leg.png', 'label.png'])
    I[n.split('.')[0]] = await api.img('assets/' + n);
  R = await api.json('assets/rig.json'); CON = await api.json('assets/contours.json'); PT = await api.json('assets/particles.json');
  W = M.makeW(api.seg);
  C = {
    child: W(4, 'child'), adaptive: W(4, 'adaptive'), level: W(4, 'level'), messy: W(4, 'messy'), cloud: W(4, 'cloud'), rewriting: W(4, 'rewriting'),
    toy: W(4, 'toy'), question: W(4, 'question'), other: W(4, 'other', 1), you: W(5, 'you'), frozen: W(5, 'frozen'),
    rules: W(6, 'rules'), grammar: W(6, 'grammar'), but: W(6, 'but'), steeple: W(6, 'steeple'), two: W(6, 'two'), green: W(6, 'green'), cubes: W(6, 'cubes'),
    pyramid: W(6, 'pyramid'), logic: W(6, 'logic'), drop: W(6, 'drop'), butterfly: W(6, 'butterfly'), wing: W(6, 'wing'), table1: W(6, 'table', 0),
    table2: W(6, 'table', 1), will: W(6, 'will'), break: W(6, 'break'),
  };
  // transformation pacing, keyed to the words
  PLAN = {
    dis: [C.but + .05, C.but + .95],                     // the cut Child goes granular: its own pixels
    pre: [C.but + .7, C.two - .15],                      // the cloud leans toward the steeple
    low: [C.two - .3, C.green + .3], up: [C.green - .05, C.cubes + .4], pyr: [C.pyramid - .3, C.pyramid + .4],
    rev: [C.logic - .45, C.logic + .4],                  // "You know logic": back into the Child
    reach: [C.logic + .3, C.logic + 1.05], table: [C.logic + .45, C.drop - .35], qbf: [C.drop - .8, C.drop + .02],
    fall: [C.drop + .08, C.table1 + .06], check: [C.will + .15, C.will + .5], crack: [C.break - .02, C.break + .45],
  };
  DISCONTINUITIES.push({ t: C.frozen, what: 'freeze flash: the Oracle is substituted by its frosted state in one frame' },
    { t: PLAN.low[1], what: 'particles of the lower cube are replaced by the drawn face' }, { t: PLAN.up[1], what: 'upper cube face' },
    { t: PLAN.pyr[1], what: 'pyramid face' }, { t: PLAN.rev[1], what: 'particles give way to the cut Child again' });

  // key contours: the Child (page 9 silhouette) and the steeple (drawn key), oriented by landmarks, then corresponded
  ST = M.steepleKey(880, 535, 150, 38, -27, 150);
  const child = CON.child.map(([x, y]) => toS(x, y)); const xs = child.map(p => p[0]), ys = child.map(p => p[1]);
  const mnx = Math.min(...xs), mxx = Math.max(...xs), mny = Math.min(...ys), mxy = Math.max(...ys), w = mxx - mnx;
  const cm = [[mnx + .3 * w, mxy], [mxx - .3 * w, mxy], child[xs.indexOf(mxx)], child[ys.indexOf(mny)], child[xs.indexOf(mnx)]];
  const sd = M.densify(ST.outline, 3), sm = [ST.marks.BL, ST.marks.BR, ST.marks.R, ST.marks.T, ST.marks.L];
  const oc = M.orient(child, cm), os = M.orient(sd, sm);
  CORR = M.correspond(oc.P, os.P, oc.idx, os.idx, 260);
  // question mark -> butterfly (landmarks: top, right, bottom, left)
  const q = CON.qmark.map(([x, y]) => toS(R.qmark[0] + x, R.qmark[1] + y)); const qc = centroid(q);
  B.s = .4; B.c = [qc[0] + 2, qc[1] - 2];
  const bf = CON.butterfly.map(([x, y]) => [B.c[0] + (x - I.butterfly.width / 2) * B.s, B.c[1] + (y - I.butterfly.height / 2) * B.s]);
  const marks = P2 => { const X = P2.map(p => p[0]), Y = P2.map(p => p[1]); return [P2[Y.indexOf(Math.min(...Y))], P2[X.indexOf(Math.max(...X))], P2[Y.indexOf(Math.max(...Y))], P2[X.indexOf(Math.min(...X))]]; };
  const oq = M.orient(M.densify(q, 2), marks(q)), ob = M.orient(M.densify(bf, 2), marks(bf));
  QCORR = M.correspond(oq.P, ob.P, oq.idx, ob.idx, 140);

  // particles: the Child's own pixels, each assigned a place on the steeple by height rank (crown->pyramid, chest->upper cube, rest->lower)
  const rnd = api.rand(7);
  const src = PT.p.map(([x, y, r, g, b, k]) => ({ s: toS(x, y), c: [r, g, b], k }));
  const order = src.map((p, i) => i).sort((a, b) => src[a].s[1] - src[b].s[1]); const N = order.length;
  const region = i => (i < .22 * N ? 'pyr' : i < .58 * N ? 'up' : 'low');
  const FACE = { low: [['lowFront', [52, 200, 110]], ['lowSide', [22, 122, 70]]], up: [['upFront', [58, 208, 116]], ['upSide', [24, 128, 74]]], pyr: [['pyrFront', [74, 220, 130]], ['pyrSide', [30, 142, 82]]] };
  const area = f => Math.abs(M.signedArea(ST.faces[f]));
  for (const rg of ['pyr', 'up', 'low']) {
    const ids = order.filter((_, j) => region(j) === rg); const tg = [];
    const fs = FACE[rg], tot = fs.reduce((s, [f]) => s + area(f), 0);
    while (tg.length < ids.length) { let u = rnd() * tot, f = fs[0]; for (const ff of fs) { if (u < area(ff[0])) { f = ff; break; } u -= area(ff[0]); }
      const poly = ST.faces[f[0]], X = poly.map(p => p[0]), Y = poly.map(p => p[1]); const x = Math.min(...X) + rnd() * (Math.max(...X) - Math.min(...X)), y = Math.min(...Y) + rnd() * (Math.max(...Y) - Math.min(...Y));
      if (M.inPoly(poly, x, y)) tg.push({ p: [x, y], c: f[1] }); }
    const band = (a, b, key) => { const nb = Math.max(1, Math.round(Math.sqrt(a.length / 3))); a.sort((p, q) => key(p)[1] - key(q)[1]); const out = []; for (let k = 0; k < nb; k++) { const sl = a.slice(Math.floor(k * a.length / nb), Math.floor((k + 1) * a.length / nb)); sl.sort((p, q) => key(p)[0] - key(q)[0]); out.push(...sl); } return out; };
    const sIds = band(ids.slice(), null, i => src[i].s), sT = band(tg, null, t => t.p);
    sIds.forEach((i, k) => P.push({ ...src[i], t: sT[k].p, tc: sT[k].c, rg, sw: (rnd() - .5) * 70, ang: rnd() * 6.283, rad: 60 + rnd() * 220, g: rnd() < .16 ? '01{}<>/=;:#$abcdef'[Math.floor(rnd() * 18)] : null }));
  }
  // code rain, frost cracks on the Oracle, the final crack, shed glyphs
  for (let k = 0; k < 44; k++) rain.push({ x: 12 + k * 29.3, v: 40 + rnd() * 90, o: rnd() * 900, n: 7 + Math.floor(rnd() * 10), s: Math.floor(rnd() * 1e6) });
  const ow = 874, oh = 1144;
  for (let k = 0; k < 16; k++) { let x = 80 + rnd() * (ow - 160), y = oh - 20 - rnd() * 80; const pts = [[x, y]]; for (let j = 0; j < 14; j++) { x += (rnd() - .5) * 90; y -= 30 + rnd() * 60; pts.push([x, y]); } frostCr.push(pts); }
  { let x = 470, y = 140; const main = [[x, y]]; for (let j = 0; j < 16; j++) { x += (rnd() - .5) * 120; y += 50 + rnd() * 25; main.push([x, y]); } breakCr.push(main);
    for (let b = 0; b < 5; b++) { const s0 = main[2 + b * 3]; let [bx, by] = s0; const br = [[bx, by]]; for (let j = 0; j < 4; j++) { bx += (rnd() < .5 ? -1 : 1) * (40 + rnd() * 60); by += 20 + rnd() * 40; br.push([bx, by]); } breakCr.push(br); } }
  for (let k = 0; k < 110; k++) shed.push({ b: C.messy - .2 + k * .022, i: Math.floor(rnd() * CORR.A.length), d: 26 + rnd() * 50, ch: '01{}<>/=;:#$abcdef'[Math.floor(rnd() * 18)], up: rnd() * 18 });
  bg = document.createElement('canvas'); bg.width = 1280; bg.height = 720; const b = bg.getContext('2d');
  b.fillStyle = '#030806'; b.fillRect(0, 0, 1280, 720); const k = 720 / 900;
  for (const [sx, dx, dir] of [[0, 0, 1], [1370, 1370 * k + 0, -1]]) {          // the server racks at the page's edges, nothing of its middle
    const w = 230; b.save(); b.globalAlpha = .55; b.drawImage(I.plate9, sx, 0, w, 900, dir > 0 ? 0 : 1280 - w * k * 1.0, 0, w * k, 720); b.restore(); }
  const gl = b.createLinearGradient(0, 0, 1280, 0); gl.addColorStop(0, 'rgba(3,8,6,0)'); gl.addColorStop(.12, 'rgba(3,8,6,.9)'); gl.addColorStop(.88, 'rgba(3,8,6,.9)'); gl.addColorStop(1, 'rgba(3,8,6,0)');
  b.fillStyle = gl; b.fillRect(0, 0, 1280, 720);
  const rg = b.createRadialGradient(640, 330, 40, 640, 330, 700); rg.addColorStop(0, 'rgba(20,70,45,.35)'); rg.addColorStop(1, 'rgba(0,0,0,0)'); b.fillStyle = rg; b.fillRect(0, 0, 1280, 720);
  b.strokeStyle = 'rgba(60,200,120,.13)'; b.lineWidth = 1;
  for (let i = -12; i <= 12; i++) { b.beginPath(); b.moveTo(640 + i * 30, 548); b.lineTo(640 + i * 150, 720); b.stroke(); }
  for (let j = 0; j < 7; j++) { const y = 548 + Math.pow(j / 6, 1.7) * 172; b.beginPath(); b.moveTo(0, y); b.lineTo(1280, y); b.stroke(); }
  for (let fr = Math.floor(PLAN.qbf[0] * 24); fr <= Math.ceil(PLAN.qbf[1] * 24); fr++) if (M.selfIntersections(qContourAt(fr / 24, fr, true))) addQIntervention(fr);   // hand-authored fix where the probe found a crossing
  layer = document.createElement('canvas'); layer.width = Math.ceil(LP + 1383 * CS + 30); layer.height = Math.ceil(LT + 1158 * CS + 16); lx = layer.getContext('2d');
  olayer = document.createElement('canvas'); olayer.width = Math.ceil(874 * OS); olayer.height = Math.ceil(1144 * OS); ox = olayer.getContext('2d');
}
const centroid = Q => [Q.reduce((s, p) => s + p[0], 0) / Q.length, Q.reduce((s, p) => s + p[1], 0) / Q.length];
const sp = (t, [a, b], e = M.smooth) => e((t - a) / (b - a));

// ---------------------------------------------------------------- the clock of the morph
function morphState(t) {
  const dis = sp(t, PLAN.dis), back = sp(t, PLAN.rev, M.easeInOut);
  const pre = .12 * sp(t, PLAN.pre);
  const reg = rg => (t < PLAN.rev[0] ? 1 : 1 - back) * sp(t, PLAN[rg], M.easeInOut);
  return { dis, back, pre, reg, active: t > PLAN.dis[0] - .05 && t < PLAN.rev[1] + .3 };
}
function spriteAlpha(t) {
  const open = M.smooth((t - (C.child - .55)) / .8);
  if (t < PLAN.rev[0]) return open * (1 - sp(t, PLAN.dis));
  return M.smooth((t - (PLAN.rev[1] - .3)) / .4);
}
function particleU(p, t, S) {                         // 0 = Child pixel, 1 = steeple place (the in-between field for points)
  const [a, b] = PLAN[p.rg], st = p.k * .3, f = M.easeInOut((t - a - st * .5) / (b - a));
  let u = S.pre + (1 - S.pre) * f;
  if (t >= PLAN.rev[0]) { const order = { pyr: 0, up: .12, low: .24 }[p.rg]; u *= 1 - M.easeInOut((t - PLAN.rev[0] - order - p.k * .1) / (PLAN.rev[1] - PLAN.rev[0] - .3)); }
  return M.clamp(u);
}

// ---------------------------------------------------------------- camera
function cam(t, api) {
  const K = [[0, [1, 640, 360]], [C.child + .4, [1, 640, 360]], [C.messy - .2, [1.15, 760, 330]], [C.rewriting + .6, [1.22, 800, 330]],
    [C.toy - .3, [1.36, 860, 345]], [C.other + .2, [1.36, 860, 345]], [C.you + .1, [1.2, 400, 350]], [C.rules - .1, [1.2, 400, 350]],
    [C.grammar + .3, [1, 640, 360]], [28.3, [1.03, 660, 350]]];
  let [z, cx, cy] = api.key(t, K, api.ease.inOut);
  cx = M.clamp(cx, 640 / z, 1280 - 640 / z); cy = M.clamp(cy, 360 / z, 720 - 360 / z);
  let sh = 0; if (t > C.frozen) sh += 3 * Math.exp(-(t - C.frozen) * 10) * Math.sin((t - C.frozen) * 80);
  return { z, cx: cx + sh, cy };
}

// ---------------------------------------------------------------- drawing
export function draw(ctx, t, api) {
  const S = morphState(t), env = api.env('THE CHILD', t);
  ctx.fillStyle = '#040806'; ctx.fillRect(0, 0, 1280, 720);
  const cm = cam(t, api); ctx.save(); ctx.translate(640, 360); ctx.scale(cm.z, cm.z); ctx.translate(-cm.cx, -cm.cy);
  ctx.drawImage(bg, 0, 0);
  const fl = ctx.createLinearGradient(0, 520, 0, 720); fl.addColorStop(0, 'rgba(40,160,90,0)'); fl.addColorStop(.3, 'rgba(40,160,90,.10)'); fl.addColorStop(1, 'rgba(10,40,20,.0)'); ctx.fillStyle = fl; ctx.fillRect(0, 520, 1280, 200);
  drawRain(ctx, t);
  drawOracle(ctx, t, api);
  drawRules(ctx, t, api);
  drawLabel(ctx, t, api);
  // steeple faces (behind the particles), particles, contour
  if (S.active) drawSteeple(ctx, t, S);
  drawParticles(ctx, t, S);
  drawContour(ctx, t, S);
  // the Child (cut pieces in a layer), shifting and rewriting
  const sa = spriteAlpha(t), lean = -.035 * sp(t, PLAN.reach) + .012 * Math.sin(t * 1.1);
  ctx.save(); ctx.translate(BASE[0], BASE[1]); ctx.rotate(lean); ctx.translate(-BASE[0], -BASE[1]);
  if (sa > .002) { drawChildLayer(t, api, env); blitChild(ctx, t, sa); }
  drawShed(ctx, t);
  drawEyes(ctx, t, S, sa, env);
  drawQuestion(ctx, t, sa);
  ctx.restore();
  drawTable(ctx, t);
  drawButterfly(ctx, t, lean);
  drawCheck(ctx, t);
  ctx.restore();
  api.vignette(ctx, .5);
  if (t > C.frozen - .02 && t < C.frozen + .07) { ctx.fillStyle = 'rgba(210,240,255,.16)'; ctx.fillRect(0, 0, 1280, 720); }   // discontinuity marker: freeze flash
  api.subtitles(ctx, t);
}

function drawRain(ctx, t) {
  ctx.save(); ctx.font = '13px "JetBrains Mono"'; ctx.textAlign = 'center';
  for (const r of rain) {
    const tt = r.x < 430 ? Math.min(t, C.frozen) : t;              // after "frozen", the Oracle's side of the rain stops
    const head = (r.o + r.v * tt) % 900 - 100;
    for (let j = 0; j < r.n; j++) { const y = head - j * 16; if (y < -10 || y > 730) continue; const a = (j === 0 ? .5 : .28 * (1 - j / r.n));
      ctx.fillStyle = r.x < 430 && t > C.frozen ? `rgba(170,215,240,${a})` : `rgba(90,255,150,${a})`;
      const ch = '01{}<>/=;:#$abcdef'[(r.s + j * 7 + Math.floor((tt * 6 + j) / 3)) % 18]; ctx.fillText(ch, r.x, y); }
  }
  ctx.restore();
}

function drawOracle(ctx, t, api) {
  const w = olayer.width, h = olayer.height; ox.clearRect(0, 0, w, h); ox.drawImage(I.oracle, 0, 0, w, h);
  const fr = M.smooth((t - (C.frozen - .12)) / .6);
  if (fr < 1) { ox.save(); ox.globalCompositeOperation = 'lighter'; ox.globalAlpha = (1 - fr) * (.08 + .07 * Math.sin(t * 2.3)); ox.drawImage(I.oracle, 0, 0, w, h); ox.restore(); }   // its hum, before the freeze
  if (fr > 0) {
    ox.save(); ox.globalCompositeOperation = 'source-atop';
    const front = h * (1 - fr * 1.1); const g = ox.createLinearGradient(0, front - 40, 0, front + 30);
    g.addColorStop(0, 'rgba(200,235,255,0)'); g.addColorStop(1, 'rgba(200,235,255,.42)'); ox.fillStyle = g; ox.fillRect(0, front - 40, w, h);
    ox.fillStyle = 'rgba(150,200,255,.12)'; ox.fillRect(0, Math.max(0, front), w, h);
    ox.strokeStyle = 'rgba(235,250,255,.75)'; ox.lineWidth = 1.1; ox.scale(OS, OS);
    for (const c of frostCr) { ox.beginPath(); let started = false; for (const [x, y] of c) { if (y * OS < front) break; if (!started) { ox.moveTo(x, y); started = true; } else ox.lineTo(x, y); } ox.stroke(); }
    ox.restore();
  }
  const ck = sp(t, PLAN.crack);
  if (ck > 0) { ox.save(); ox.globalCompositeOperation = 'source-atop'; ox.scale(OS, OS); ox.lineJoin = 'round';
    for (const [k, c] of breakCr.entries()) { const n = Math.max(0, Math.min(c.length, (k === 0 ? ck : M.clamp(ck * 1.6 - .4 - k * .08)) * c.length)); if (n < 1) continue;
      for (const [lw, col] of [[16, 'rgba(10,20,30,.85)'], [6, 'rgba(240,252,255,1)']]) { ox.strokeStyle = col; ox.lineWidth = lw * (k ? .6 : 1); ox.beginPath(); ox.moveTo(...c[0]);
        for (let j = 1; j < n; j++) ox.lineTo(...c[j]); const f = n - Math.floor(n); if (f > 0 && Math.floor(n) < c.length) { const a = c[Math.floor(n) - 1], b = c[Math.floor(n)]; ox.lineTo(M.lerp(a[0], b[0], f), M.lerp(a[1], b[1], f)); } ox.stroke(); } }
    ox.restore(); }
  ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.beginPath(); ctx.ellipse(OX + w / 2, OY + h - 8, w * .52, 16, 0, 0, 6.283); ctx.fill(); ctx.restore();
  ctx.save(); ctx.shadowColor = fr > .5 ? 'rgba(160,210,255,.5)' : 'rgba(60,255,160,.35)'; ctx.shadowBlur = 22; ctx.drawImage(olayer, OX, OY); ctx.restore();
}

function typed(ctx, api, str, x, y, t0, t, o) { const n = Math.floor(M.clamp((t - t0) / .45) * str.length); if (n <= 0) return; api.text(ctx, str.slice(0, n), x, y, o); }
function drawRules(ctx, t, api) {
  const ice = { size: 16, font: 'JetBrains Mono', color: '#cfeaff', stroke: 'rgba(0,0,0,.7)', strokeW: 4 }, red = { ...ice, color: '#ff6a5a', weight: 700 };
  const L = [[C.rules - .1, 'S  → NP VP', ice], [C.rules + .25, 'NP → Det N', ice], [C.grammar, 'VP → V NP', ice], [C.steeple, 'lookup("steeple") → ∅', red],
    [C.logic - .05, '∀x  P(x) → Q(x)', ice], [C.drop - .2, 'drop(wing, table) → BREAK', red]];
  L.forEach(([t0, s, o], k) => { if (t < t0) return; const flick = o === red && t - t0 < .5 ? (Math.sin((t - t0) * 60) > 0 ? 1 : .35) : 1; typed(ctx, api, s, 392, 170 + k * 25, t0, t, { ...o, alpha: flick }); });
}

function drawLabel(ctx, t, api) {
  const a = M.smooth((t - (C.adaptive - .1)) / .3) * (1 - M.smooth((t - (C.rewriting + .9)) / .5)); if (a <= 0) return;
  const dy = -16 * (1 - M.smooth((t - (C.adaptive - .1)) / .35));
  ctx.save(); ctx.globalAlpha = a; ctx.shadowColor = 'rgba(80,255,160,.5)'; ctx.shadowBlur = 14; ctx.drawImage(I.label, 440, 96 + dy, 124, 78); ctx.restore();
  typed(ctx, api, 'LEVEL 4 · KNOWLEDGE', 502, 198, C.level, t, { size: 14, font: 'JetBrains Mono', weight: 700, color: '#9dffc8', align: 'center', alpha: a, stroke: 'rgba(0,0,0,.8)', strokeW: 4 });
}

function drawSteeple(ctx, t, S) {
  const F = ST.faces, solid = rg => sp(t, [PLAN[rg][1] - .12, PLAN[rg][1] + .25]) * (1 - sp(t, [PLAN.rev[0] - .05, PLAN.rev[0] + .3]));
  const list = [['low', ['lowFront', 'lowSide'], ['rgba(40,180,100,', 'rgba(18,105,60,']], ['up', ['upFront', 'upSide'], ['rgba(46,192,108,', 'rgba(20,112,64,']], ['pyr', ['pyrFront', 'pyrSide'], ['rgba(62,210,124,', 'rgba(26,130,76,']]];
  for (const [rg, fs, cols] of list) { const a = solid(rg); if (a <= 0) continue;
    fs.forEach((f, k) => { const poly = F[f]; ctx.save(); ctx.beginPath(); poly.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath();
      ctx.fillStyle = cols[k] + (.82 * a) + ')'; ctx.fill(); ctx.clip();
      ctx.font = '9px "JetBrains Mono"'; ctx.fillStyle = `rgba(190,255,215,${.22 * a})`; const X = poly.map(p => p[0]), Y = poly.map(p => p[1]);
      for (let y = Math.min(...Y) + 8; y < Math.max(...Y); y += 11) ctx.fillText('0x' + ((y * 7919 + Math.floor(t * 4) * 31) % 65536).toString(16) + ' cube.on(cube) ', Math.min(...X) + 3, y);
      ctx.restore();
      ctx.save(); ctx.strokeStyle = `rgba(0,22,10,${.9 * a})`; ctx.lineWidth = 6; ctx.lineJoin = 'round'; ctx.beginPath(); poly.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.stroke(); ctx.restore();
      ctx.save(); ctx.strokeStyle = `rgba(170,255,205,${a})`; ctx.lineWidth = 2.2; ctx.shadowColor = 'rgba(80,255,150,.9)'; ctx.shadowBlur = 10; ctx.lineJoin = 'round';
      ctx.beginPath(); poly.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.stroke(); ctx.restore(); });
  }
}

function drawParticles(ctx, t, S) {
  let a = 0;
  if (t < C.child + 1) a = 1 - M.smooth((t - (C.child + .05)) / .45);
  else if (S.active) a = M.smooth((t - PLAN.dis[0]) / .35) * (1 - M.smooth((t - (PLAN.rev[1] - .1)) / .3));
  if (a <= 0) return;
  ctx.save(); ctx.font = '10px "JetBrains Mono"'; ctx.textAlign = 'center';
  const open = t < C.child + 1;
  for (const p of P) {
    let x, y, c;
    if (open) {                                          // the cloud before the Child: scattered, swirling, gathering by "THE CHILD"
      const u = M.easeInOut((t - p.k * .45) / (C.child + .15 - p.k * .45)); const ang = p.ang + (1 - u) * 2.2 + t * .6 * (1 - u), r = p.rad * (1 - u);
      x = p.s[0] + Math.cos(ang) * r; y = p.s[1] + Math.sin(ang) * r * .7; c = p.c;
    } else {
      const u = particleU(p, t, S); const dx = p.t[0] - p.s[0], dy = p.t[1] - p.s[1], d = Math.hypot(dx, dy) || 1, sw = p.sw * Math.sin(Math.PI * u);
      const boil = 2.2 * (1 - u) * S.dis; x = M.lerp(p.s[0], p.t[0], u) - dy / d * sw + boil * Math.sin(t * 9 + p.k * 40); y = M.lerp(p.s[1], p.t[1], u) + dx / d * sw + boil * Math.cos(t * 7 + p.k * 30);
      c = [0, 1, 2].map(j => M.lerp(p.c[j], p.tc[j], M.smooth(u * 1.3)));
    }
    ctx.fillStyle = `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
    if (p.g) ctx.fillText(p.g, x, y + 3); else ctx.fillRect(x - 1.4, y - 1.4, 2.8, 2.8);
  }
  ctx.restore();
}

export const FIELD = { swirl: +(globalThis.process?.env?.SWIRL ?? 14), smooth: +(globalThis.process?.env?.USMOOTH ?? 60) }   // smooth 60 chosen by probe.mjs (see RUN.md, method library);
export function contourAt(t, frame) {                  // the in-between key contour at time t (also used by probe.mjs)
  const S = morphState(t), n = CORR.B.length;
  let u = CORR.B.map(b => M.clamp(S.pre + (1 - S.pre) * sp(t, PLAN[ST.region(b[1])], M.easeInOut)) * (t >= PLAN.rev[0] ? 1 - S.back : 1));
  if (FIELD.smooth) { const k = FIELD.smooth; u = u.map((_, i) => { let s = 0; for (let j = -k; j <= k; j++) s += u[(i + j + n) % n]; return s / (2 * k + 1); }); }   // the pacing field, smoothed along the line
  return M.intervene(M.inbetween(CORR, i => u[i], FIELD.swirl), frame, INTERVENTIONS);
}
export function qContourAt(t, frame = Math.round(t * 24), raw = false) { const u = sp(t, PLAN.qbf, M.easeInOut); const P = M.inbetween(QCORR, () => u, 6); return raw ? P : M.intervene(P, frame, Q_INTERVENTIONS); }
// intervention frame for the ? -> wing in-between: at the frame where the hook of the ? crosses the wing's lower edge
// (probe.mjs: 1 self-intersection), the drawing is replaced by the mean of its two neighbours, which are both simple.
export const Q_INTERVENTIONS = [];
function addQIntervention(fr) { Q_INTERVENTIONS.push({ f0: fr, f1: fr, fix: () => { const a = qContourAt((fr - 1) / 24, fr - 1, true), b = qContourAt((fr + 1) / 24, fr + 1, true); return a.map((p, i) => [(p[0] + b[i][0]) / 2, (p[1] + b[i][1]) / 2]); } }); }
export const _state = () => ({ CORR, QCORR, PLAN, C, ST });

function drawContour(ctx, t, S) {
  let a = 0;
  if (t > C.child - .3 && t < C.child + 1) a = .9 * Math.sin(Math.PI * M.clamp((t - (C.child - .3)) / 1.0));       // identity lock: the outline flashes as the cloud becomes the Child
  if (S.active) a = Math.max(a, M.smooth((t - PLAN.dis[0]) / .4) * (1 - .55 * sp(t, [PLAN.pyr[1], PLAN.pyr[1] + .3])) * (1 - M.smooth((t - (PLAN.rev[1] - .05)) / .3)));
  if (a <= 0) return;
  const Q = contourAt(t, Math.round(t * 24));
  ctx.save(); ctx.strokeStyle = `rgba(190,255,220,${a})`; ctx.lineWidth = 2; ctx.shadowColor = 'rgba(90,255,160,.9)'; ctx.shadowBlur = 9; ctx.lineJoin = 'round';
  ctx.beginPath(); Q.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.stroke(); ctx.restore();
}

function armMatrix(t) {                                // SCION 33 reach: the forearm piece turns and slides out along its own axis toward the Oracle
  const r = sp(t, PLAN.reach, M.easeInOut), E = R.elbow, pl = R.palm, ax = Math.atan2(pl[1] - E[1], pl[0] - E[0]);
  const rot = -.2 * r, ext = 150 * r; return { E, rot, tx: Math.cos(ax) * ext, ty: Math.sin(ax) * ext, r };
}
function drawChildLayer(t, api, env) {
  const L = lx; L.setTransform(1, 0, 0, 1, 0, 0); L.clearRect(0, 0, layer.width, layer.height);
  L.save(); L.translate(LP, LT); L.scale(CS, CS);
  const breathe = 1 + .006 * Math.sin(t * 1.7); L.translate(691, 1158); L.scale(1, breathe); L.translate(-691, -1158);
  L.drawImage(I.body, 0, 0);
  const A = armMatrix(t);
  if (A.r > 0) {                                       // the code that bridges the elbow as the forearm slides out
    L.save(); L.strokeStyle = 'rgba(80,200,170,.55)'; L.lineWidth = 70; L.lineCap = 'round'; L.beginPath(); L.moveTo(A.E[0] + 10, A.E[1] - 20); L.lineTo(A.E[0] + A.tx * .9, A.E[1] + A.ty * .9 - 20); L.stroke();
    L.font = '30px "JetBrains Mono"'; L.fillStyle = 'rgba(200,255,230,.7)'; for (let k = 0; k < 6; k++) L.fillText('01{}<>'[(k + Math.floor(t * 8)) % 6], A.E[0] + A.tx * k / 6 - 10, A.E[1] + A.ty * k / 6 - 10); L.restore();
  }
  L.save(); L.translate(A.E[0] + A.tx, A.E[1] + A.ty); L.rotate(A.rot); L.translate(-A.E[0], -A.E[1]);
  L.drawImage(I.arm, R.arm[0], R.arm[1]);
  // the toy block rides the palm (contact): at "toy block" it swells and turns a little and settles back onto the fingers
  const tb = M.clamp((t - (C.toy - .05)) / .75), puff = Math.sin(Math.PI * tb) * (tb < 1 ? 1 : 0), bs = 1 + .22 * puff;
  const sa = spriteAlpha(t);
  L.save(); L.translate(R.palm[0], 886); L.rotate(-.12 * puff + .18 * A.r); L.scale(bs, bs); L.translate(-R.palm[0], -886); L.drawImage(I.block, R.block[0], R.block[1]); L.restore();
  L.drawImage(I.fingers, R.fingers[0], R.fingers[1]);
  L.restore();
  // constantly rewriting itself: code rows written over the cut, brightest at the scan line
  const scan = M.clamp((t - (C.rewriting - .4)) / 1.6), ys = -60 + scan * 1300;
  L.globalCompositeOperation = 'source-atop'; L.font = '26px "JetBrains Mono"';
  for (let y = 20; y < 1158; y += 30) {
    const near = scan > 0 && scan < 1 ? Math.exp(-(((y - ys) / 60) ** 2)) : 0, after = y < ys && scan > 0 ? .3 * (1 - M.smooth((t - (C.rewriting + 1.4)) / 1.2)) : 0;
    const a = .07 + .85 * near + after + .25 * M.clamp((t - (C.messy - .2)) / .3) * (1 - M.clamp((t - (C.cloud + .7)) / .4)) * (Math.sin(y * .3 + t * 13) > .3 ? 1 : 0);
    if (a < .02) continue; let s = ''; const seed = Math.floor(y * 13 + Math.floor(t * (near > .2 ? 24 : 5)) * 7);
    for (let k = 0; k < 52; k++) s += 'abcdef0123456789{}();=<>/'[(seed * (k + 3) * 2654435761 >>> 7) % 25];
    L.fillStyle = `rgba(200,255,225,${Math.min(1, a)})`; L.fillText(s, 0, y);
  }
  if (scan > 0 && scan < 1) { L.fillStyle = 'rgba(220,255,235,.85)'; L.fillRect(0, ys - 3, 1383, 6); }
  L.globalCompositeOperation = 'source-over';
  L.restore();
}
function blitChild(ctx, t, sa) {
  const X = CX0 - LP, Y = CY0 - LT, w = layer.width, h = layer.height;
  const amp = 11 * M.clamp((t - (C.messy - .15)) / .35) * (1 - M.smooth((t - (C.cloud + .55)) / .5)) + 5 * M.clamp(Math.sin(Math.PI * M.clamp((t - PLAN.dis[0]) / (PLAN.dis[1] - PLAN.dis[0]))));
  ctx.save(); ctx.globalAlpha = sa; ctx.shadowColor = 'rgba(70,255,170,.35)'; ctx.shadowBlur = 16;
  if (amp < .3) ctx.drawImage(layer, X, Y);
  else { const nb = 26, bh = h / nb; for (let b = 0; b < nb; b++) { const off = amp * api_noise(b * .7 + Math.floor(t * 12) * .37, b) ; ctx.drawImage(layer, 0, b * bh, w, bh + 1, X + off, Y + b * bh, w, bh + 1); } }
  ctx.restore();
}
function api_noise(x, s) { const h = n => { const v = Math.sin((n + s * 57.3) * 127.1) * 43758.5453; return v - Math.floor(v); }; const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return M.lerp(h(i), h(i + 1), u) * 2 - 1; }

function drawShed(ctx, t) {                             // a messy, shifting cloud: glyphs boil off the outline
  if (t < C.messy - .3 || t > C.rewriting + 2) return;
  ctx.save(); ctx.font = '11px "JetBrains Mono"'; ctx.textAlign = 'center';
  for (const g of shed) { const u = (t - g.b) / 1.3; if (u <= 0 || u >= 1) continue; const p = CORR.A[g.i], dx = p[0] - 880, dy = p[1] - 330, d = Math.hypot(dx, dy) || 1;
    ctx.fillStyle = `rgba(150,255,200,${.8 * Math.sin(Math.PI * u)})`; ctx.fillText(g.ch, p[0] + dx / d * g.d * u, p[1] + dy / d * g.d * u - g.up * u); }
  ctx.restore();
}

function drawEyes(ctx, t, S, sa, env) {                 // key recognition: the eyes persist through every in-between
  const ec = R.eyes.map(([x, y]) => toS(x, y)), es = [[ST.x0 + 42, ST.yC + 58], [ST.x1 - 40, ST.yC + 58]];
  const u = S.active ? M.clamp(S.pre + (1 - S.pre) * sp(t, PLAN.up, M.easeInOut)) * (t >= PLAN.rev[0] ? 1 - S.back : 1) : 0;
  const look = (t > C.you - .3 ? -3 : 0) + (S.active ? -3 * sp(t, [PLAN.pyr[1], PLAN.pyr[1] + .4]) : 0);
  const shapeA = 1 - sa, glow = .25 + .6 * env;
  for (let k = 0; k < 2; k++) { const x = M.lerp(ec[k][0], es[k][0], u) + look, y = M.lerp(ec[k][1], es[k][1], u);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x, y, 0, x, y, 22); g.addColorStop(0, `rgba(170,255,220,${glow})`); g.addColorStop(1, 'rgba(170,255,220,0)'); ctx.fillStyle = g; ctx.fillRect(x - 22, y - 22, 44, 44); ctx.restore();
    if (shapeA > .02) { const blink = t > PLAN.pyr[1] + .25 && t < PLAN.pyr[1] + .4 ? .15 : 1; ctx.save(); ctx.globalAlpha = shapeA; ctx.fillStyle = '#e6fff2'; ctx.shadowColor = 'rgba(120,255,200,1)'; ctx.shadowBlur = 12;
      ctx.beginPath(); ctx.ellipse(x, y, 13, 6 * blink, (k ? -1 : 1) * .38, 0, 6.283); ctx.fill(); ctx.restore(); }
  }
}

function drawQuestion(ctx, t, sa) {
  const u = sp(t, PLAN.qbf, M.easeInOut); const q0 = toS(R.qmark[0], R.qmark[1]), qw = R.qmark[2] * CS, qh = R.qmark[3] * CS;
  const hop = Math.sin(Math.PI * M.clamp((t - (C.question - .05)) / .6)), wob = .16 * Math.sin((t - C.question) * 14) * hop;
  if (u < 1) { ctx.save(); ctx.globalAlpha = sa * Math.pow(1 - u, 1.4); ctx.translate(q0[0] + qw / 2, q0[1] + qh - 18 * hop); ctx.rotate(wob); ctx.shadowColor = 'rgba(100,255,190,.6)'; ctx.shadowBlur = 12 + 14 * hop;
    ctx.drawImage(I.qmark, -qw / 2, -qh, qw, qh); ctx.restore(); }
  if (u > 0 && u < 1) {                                // ? -> butterfly wing: a drawn in-between, not a cross-dissolve
    const Q = qContourAt(t, Math.round(t * 24)); ctx.save(); ctx.beginPath(); Q.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath();
    ctx.fillStyle = `rgba(60,220,140,${.45 * Math.sin(Math.PI * u)})`; ctx.fill(); ctx.strokeStyle = `rgba(200,255,225,${Math.sin(Math.PI * u) * .95 + .05})`; ctx.lineWidth = 2; ctx.shadowColor = 'rgba(90,255,160,.9)'; ctx.shadowBlur = 8; ctx.stroke(); ctx.restore();
  }
  for (const [t0, x, y] of [[C.toy - .05, ...toS(127, 800)], [C.question - .05, q0[0] + qw / 2, q0[1] + qh / 2]]) {   // attention rings on the words
    const v = (t - t0) / .7; if (v <= 0 || v >= 1) continue; ctx.save(); ctx.strokeStyle = `rgba(255,240,180,${.8 * (1 - v)})`; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(x, y, 26 + 34 * v, 0, 6.283); ctx.stroke(); ctx.restore(); }
}

const TOP = [[930, 505], [1180, 505], [1215, 472], [965, 472]];
function drawTable(ctx, t) {
  const p = sp(t, PLAN.table, x => x); if (p <= 0) return;
  const pE = M.clamp(p / .6), pL = M.clamp((p - .3) / .55), pF = M.clamp((p - .55) / .45);
  const settle = t > PLAN.fall[1] ? 1.2 * Math.exp(-(t - PLAN.fall[1]) * 14) * Math.sin((t - PLAN.fall[1]) * 60) : 0;  // the wing lands: it barely registers
  const leg = (x, y, hgt, a) => { const s = 18 / I.leg.width, sh = Math.min(I.leg.height, hgt / s * pL); if (sh < 2) return; ctx.save(); ctx.globalAlpha = a; ctx.drawImage(I.leg, 0, 0, I.leg.width, sh, x, y, 18, sh * s); ctx.restore(); };
  leg(1190, 478, 62, .7); leg(963, 478, 62, .5);
  ctx.save(); ctx.translate(0, settle);
  ctx.beginPath(); TOP.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.fillStyle = `rgba(40,170,95,${.55 * pF})`; ctx.fill();
  ctx.fillStyle = `rgba(30,130,72,${.85 * pF})`; ctx.fillRect(930, 505, 250, 12); ctx.beginPath(); ctx.moveTo(1180, 505); ctx.lineTo(1215, 472); ctx.lineTo(1215, 484); ctx.lineTo(1180, 517); ctx.closePath(); ctx.fill();
  const edges = [[[930, 505], [1180, 505]], [[1180, 505], [1215, 472]], [[1215, 472], [965, 472]], [[965, 472], [930, 505]], [[930, 517], [1180, 517]], [[1180, 517], [1215, 484]]];
  ctx.strokeStyle = 'rgba(170,255,200,.95)'; ctx.lineWidth = 2.2; ctx.shadowColor = 'rgba(70,255,140,1)'; ctx.shadowBlur = 10; ctx.lineCap = 'round';
  edges.forEach(([a, b], k) => { const f = M.clamp(pE * edges.length - k); if (f <= 0) return; ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(M.lerp(a[0], b[0], f), M.lerp(a[1], b[1], f)); ctx.stroke(); });
  ctx.restore();
  leg(934, 515, 72, 1); leg(1160, 515, 72, 1);
}

function drawButterfly(ctx, t, lean) {
  const u = sp(t, PLAN.qbf, M.easeInOut); if (u <= 0) return;
  const f = M.clamp((t - PLAN.fall[0]) / (PLAN.fall[1] - PLAN.fall[0])), bw = I.butterfly.width * B.s, bh = I.butterfly.height * B.s;
  const land = [1088, 472]; let x = B.c[0], y = B.c[1], rot = 0, flap = 1;
  if (f > 0) { x = M.lerp(B.c[0], land[0], f) + 16 * Math.sin(f * 7.5) * (1 - f); y = M.lerp(B.c[1], land[1], f * f * (3 - 2 * f) * .6 + f * .4); rot = .3 * Math.sin(f * 9) * (1 - f); flap = .35 + .65 * Math.abs(Math.cos(t * 2 * Math.PI * 3.2)) * (1 - f) + f * f * .55; }
  if (f >= 1) { flap = .85 + .15 * Math.cos(Math.max(0, t - PLAN.fall[1]) * 2.4); rot = 0; }
  if (f > .4) { ctx.save(); ctx.fillStyle = `rgba(0,25,10,${.45 * M.clamp((f - .4) / .6)})`; ctx.beginPath(); ctx.ellipse(land[0], 494, 24 * (1.2 - .4 * f), 5, 0, 0, 6.283); ctx.fill(); ctx.restore(); }
  ctx.save(); if (f <= 0) { ctx.translate(BASE[0], BASE[1]); ctx.rotate(lean); ctx.translate(-BASE[0], -BASE[1]); }
  ctx.translate(x, y); ctx.rotate(rot); ctx.scale(flap, 1); ctx.globalAlpha = Math.pow(u, 1.4); ctx.shadowColor = 'rgba(120,255,170,.7)'; ctx.shadowBlur = 12;
  ctx.drawImage(I.butterfly, -bw / 2, -bh / 2, bw, bh); ctx.restore();
  if (t > C.wing - .05 && t < PLAN.check[1] + 2) { const a = M.smooth((t - C.wing + .05) / .3); ctx.save(); ctx.globalAlpha = a * .9;
    ctx.font = '700 12px "JetBrains Mono"'; ctx.fillStyle = '#bfffd8'; ctx.fillText('0.01 g', x + 34, y + 22); ctx.restore(); }
}
function drawCheck(ctx, t) {
  const c = sp(t, PLAN.check); if (c <= 0) return; const pts = [[1138, 440], [1152, 456], [1182, 420]];
  ctx.save(); ctx.strokeStyle = '#7dff9a'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.shadowColor = 'rgba(90,255,140,1)'; ctx.shadowBlur = 12;
  ctx.beginPath(); ctx.moveTo(...pts[0]); const a = M.clamp(c * 2), b = M.clamp(c * 2 - 1);
  ctx.lineTo(M.lerp(pts[0][0], pts[1][0], a), M.lerp(pts[0][1], pts[1][1], a)); if (b > 0) ctx.lineTo(M.lerp(pts[1][0], pts[2][0], b), M.lerp(pts[1][1], pts[2][1], b)); ctx.stroke(); ctx.restore();
}
