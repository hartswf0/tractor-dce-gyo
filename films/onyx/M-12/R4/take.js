// films/onyx/M-12/R4/take.js — the shared source take and the two edit-decision lists (SCION 93's native objects).
// Pure data and pure functions: no canvas here except drawTake(). Imported by scene.js and by check.mjs.
//
// SOURCE POOL: one page, media/ch12_THE-BISHOP-vs-THE-FOREMAN/6.png, cut into cards by build_assets.py (assets/assets.json).
// SOURCE TAKE 1: one continuous 7.0 s puppet performance on that page, time base "source seconds" (s). It is staged once,
// here, as a function of s. Both cuts, the uncut playback, the diagnostic monitors and the replay all call the same
// function with a source time; nothing is ever added to one version.

export const TAKE = { id: 'take1', dur: 7.0, page: 'media/ch12_THE-BISHOP-vs-THE-FOREMAN/6.png' };

// Annotated action intervals of the take (narrative goal = the mason's blow; peripheral = Builder B's work, dust).
export const ACTIONS = [
  { who: 'mason', kind: 'goal', name: 'rest', a: 0.00, b: 0.90 },
  { who: 'mason', kind: 'goal', name: 'lift', a: 0.90, b: 1.70 },
  { who: 'mason', kind: 'goal', name: 'hold', a: 1.70, b: 4.50 },
  { who: 'mason', kind: 'goal', name: 'strike', a: 4.50, b: 4.75 },
  { who: 'mason', kind: 'goal', name: 'impact', a: 4.75, b: 5.25 },
  { who: 'mason', kind: 'goal', name: 'settle', a: 5.25, b: 7.00 },
  { who: 'B', kind: 'peripheral', name: 'grips', a: 0.00, b: 1.60 },
  { who: 'B', kind: 'peripheral', name: 'lifts', a: 1.60, b: 2.80 },
  { who: 'B', kind: 'peripheral', name: 'waits', a: 2.80, b: 5.60 },
  { who: 'B', kind: 'peripheral', name: 'sets down', a: 5.60, b: 6.60 },
  { who: 'B', kind: 'peripheral', name: 'done', a: 6.60, b: 7.00 },
];
export const IMPACT = 4.75;

// The two edit-decision lists. Each event: [source in, source out, command word shown from its first frame or null].
// A: the bare lever, cut under "Slab!".   B: the bloated command, cut under "Bring me a slab".
export const EDL = {
  A: { name: 'A', title: 'cut under “Slab!”', events: [[1.30, 1.70, null], [4.40, 5.30, 'SLAB!'], [6.20, 6.80, null]] },
  B: { name: 'B', title: 'cut under “Bring me a slab”', events: [[0.90, 1.70, 'BRING'], [2.00, 2.90, 'ME'], [3.40, 4.20, 'A'], [4.40, 5.30, 'SLAB'], [6.00, 6.80, null]] },
  // source-identical, equal-duration variant for testing the claim (same length as B, A's priorities): not part of the round's playback
  Aeq: { name: 'A=', title: 'equal-duration variant of A', events: [[0.60, 1.70, null], [3.90, 5.70, 'SLAB!'], [5.70, 7.00, null]] },
};
export const edlDur = e => e.events.reduce((d, [a, b]) => d + b - a, 0);
// output time -> {s, k (event index), word, cut (true on the first frame after a splice)}
export function edlAt(e, u) {
  let o = 0; u = Math.max(0, u);
  for (let k = 0; k < e.events.length; k++) { const [a, b] = e.events[k], d = b - a; if (u < o + d - 1e-9 || k === e.events.length - 1) return { s: Math.min(b, a + (u - o)), k, o, word: e.events[k][2] }; o += d; }
}
// source time -> output time of that frame in a cut, or null if the cut omits it
export function edlOut(e, s) { let o = 0; for (const [a, b] of e.events) { if (s >= a && s <= b) return o + s - a; o += b - a; } return null; }
// the impact's output time inside a cut (where the blow lands)
export const impactOut = e => edlOut(e, IMPACT + 0.001);

// ------------------------------------------------------------------------------------------------ the puppet rig (page pixels)
const D = Math.PI / 180;
const G0 = [2030, 1080], PHI0 = Math.atan2(1120 - 1080, 1745 - 2030);           // the page's own pose: grip between the fists, mallet angle
const GR = [1940, 805], PHIR = 240 * D;                                         // raised: mallet head above the helmet
const HAND = { far: [1992, 1080], near: [2068, 1080] }, SH = { far: [2105, 866], near: [2240, 872] };
const FEET_Y = 1520;
const lerp = (a, b, x) => a + (b - a) * x, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const inOut = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2, eIn = x => x * x, out = x => 1 - Math.pow(1 - x, 3);
const sp = (s, a, b) => clamp((s - a) / (b - a));

// mason(s): grip point, mallet angle, lean (shear: + = top of the body moves right = leans back), arc of the swing
export function mason(s, breath = 0) {
  let g = G0.slice(), phi = PHI0, lean = 0.004 * breath;
  if (s >= 0.9 && s < 1.7) { const u = inOut(sp(s, 0.9, 1.7)); g = [lerp(G0[0], GR[0], u) - 46 * Math.sin(Math.PI * u), lerp(G0[1], GR[1], u)]; phi = lerp(PHI0, PHIR, u); lean = 0.035 * u; }
  else if (s >= 1.7 && s < 4.5) { const w = s - 1.7; g = [GR[0] + 4 * Math.sin(w * 2.1), GR[1] + 5 * Math.sin(w * 1.6 + 1)]; phi = PHIR + 0.035 * Math.sin(w * 1.6 + 1.3); lean = 0.035 + 0.006 * Math.sin(w * 1.3); }
  else if (s >= 4.5 && s < 4.75) { const u = eIn(sp(s, 4.5, 4.75)); const g1 = [GR[0] + 4 * Math.sin(2.8 * 2.1), GR[1] + 5 * Math.sin(2.8 * 1.6 + 1)];
    g = [lerp(g1[0], G0[0], u) - 70 * Math.sin(Math.PI * u), lerp(g1[1], G0[1], u)]; phi = lerp(PHIR, PHI0, u); lean = lerp(0.035, -0.02, u); }
  else if (s >= 4.75) { const w = s - 4.75; phi = PHI0 - 0.05 * Math.exp(-w * 9) * Math.sin(w * 30); g = [G0[0], G0[1] - 6 * Math.exp(-w * 8) * Math.abs(Math.sin(w * 22))];
    lean = lerp(-0.02, 0, out(sp(s, 4.75, 6.0))) + 0.004 * breath; }
  return { g, phi, lean };
}
// builder(s): Builder B's upper body angle about the hip (radians, - = straightens up with the slab), and rise in px
export function builder(s) {
  let a = 0, rise = 0;
  if (s < 1.6) a = 0.012 * Math.sin(s * 9) * sp(s, 0.6, 1.6);                  // gripping, testing the weight
  else if (s < 2.8) { const u = inOut(sp(s, 1.6, 2.8)); a = -0.30 * u; rise = -8 * u; }
  else if (s < 5.6) { const w = s - 2.8; a = -0.30 + 0.02 * Math.sin(w * 2.4); rise = -8; if (s > IMPACT) a += 0.05 * Math.exp(-(s - IMPACT) * 6) * Math.sin((s - IMPACT) * 25); }
  else if (s < 6.6) { const u = inOut(sp(s, 5.6, 6.6)); a = lerp(-0.30 + 0.02 * Math.sin(2.8 * 2.4), 0, u); rise = lerp(-8, 0, u); }
  return { a, rise };
}
// the four things the blow leaves: crack, chips, dust, shake
export function shake(s) { if (s < IMPACT) return [0, 0]; const w = s - IMPACT, k = 9 * Math.exp(-w * 10); return [k * Math.sin(w * 70), k * Math.cos(w * 53)]; }

// ------------------------------------------------------------------------------------------------ drawing the take
// drawTake(ctx, s, A, o): ctx already carries the camera (page pixels). o.breath (round-time idle breathing, identical rule everywhere),
// o.jawF (0..1 Foreman voice), o.ghost (motion ghosts on the strike)
const CHIPS = Array.from({ length: 9 }, (_, i) => ({ vx: -260 + 520 * ((i * 0.618) % 1), vy: -420 - 260 * ((i * 0.37) % 1), r: 5 + (i % 4) * 3, x: 1730 + (i % 3) * 30 }));
const PUFFS = Array.from({ length: 7 }, (_, i) => ({ dx: -150 + i * 50, dy: 10 - (i % 3) * 22, r: 70 + (i % 3) * 30 }));
export function drawTake(ctx, s, A, o = {}) {
  const P = A.P;
  ctx.drawImage(P.plate, 0, 0);
  // Builder B (peripheral work)
  const b = builder(s);
  ctx.drawImage(P.b_legs, A.box.b_legs[0], A.box.b_legs[1]);
  ctx.save(); ctx.translate(1045, 1112 + b.rise); ctx.rotate(b.a); ctx.translate(-1045, -1112); ctx.drawImage(P.b_upper, A.box.b_upper[0], A.box.b_upper[1]); ctx.restore();
  // the mason
  const m = mason(s, o.breath || 0);
  ctx.save(); ctx.transform(1, 0, -m.lean, 1, m.lean * FEET_Y, 0);
  const jaw = o.jawF > 0.05 ? { x0: 94, y0: 187, x1: 156, y1: 218, open: 6 * o.jawF } : null;
  if (jaw) A.api.sprite(ctx, P.f_body, { x: A.box.f_body[0], y: A.box.f_body[1], pivot: [0, 0], jaw });
  else ctx.drawImage(P.f_body, A.box.f_body[0], A.box.f_body[1]);
  const dphi = m.phi - PHI0, c = Math.cos(dphi), sn = Math.sin(dphi);
  const rot = v => [v[0] * c - v[1] * sn, v[0] * sn + v[1] * c];
  const drawMallet = (g, dp, alpha) => { ctx.save(); if (alpha != null) ctx.globalAlpha *= alpha; ctx.translate(g[0], g[1]); ctx.rotate(dp); ctx.translate(-G0[0], -G0[1]); ctx.drawImage(P.mallet, A.box.mallet[0], A.box.mallet[1]); ctx.restore(); };
  if (o.ghost !== false && s > 4.52 && s < 4.8) for (const back of [0.06, 0.03]) { const mg = mason(s - back, o.breath || 0); drawMallet(mg.g, mg.phi - PHI0, 0.28); }
  drawMallet(m.g, dphi);
  for (const side of ['far', 'near']) {
    const h0 = HAND[side], S = SH[side], r = rot([h0[0] - G0[0], h0[1] - G0[1]]), H = [m.g[0] + r[0], m.g[1] + r[1]];
    const a0 = Math.atan2(h0[1] - S[1], h0[0] - S[0]), a1 = Math.atan2(H[1] - S[1], H[0] - S[0]);
    const k = Math.hypot(H[0] - S[0], H[1] - S[1]) / Math.hypot(h0[0] - S[0], h0[1] - S[1]);
    const card = side === 'far' ? P.f_armfar : P.f_armnear, bx = side === 'far' ? A.box.f_armfar : A.box.f_armnear;
    ctx.save(); ctx.translate(S[0], S[1]); ctx.rotate(a1); ctx.scale(k, 1); ctx.rotate(-a0); ctx.translate(-S[0], -S[1]); ctx.drawImage(card, bx[0], bx[1]); ctx.restore();
  }
  ctx.restore();
  // swing smear: the page's own white speed arcs, drawn along the head's path during the strike
  if (s > 4.5 && s < 4.85) { const al = s < 4.75 ? 0.85 : 0.85 * (1 - (s - 4.75) / 0.1); ctx.save(); ctx.globalAlpha *= Math.max(0, al); ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) { ctx.beginPath(); for (let j = 0; j <= 10; j++) { const q = mason(Math.max(4.5, s - 0.012 * j * (1 + i * .3)), 0); const hh = rot0(q, i); j ? ctx.lineTo(hh[0], hh[1]) : ctx.moveTo(hh[0], hh[1]); }
      ctx.strokeStyle = '#1b1715'; ctx.lineWidth = 10; ctx.stroke(); ctx.strokeStyle = '#fbf3e2'; ctx.lineWidth = 6; ctx.stroke(); } ctx.restore(); }
  // crack, chips, dust
  if (s >= IMPACT) {
    const w = s - IMPACT, grow = clamp(w / 0.12);
    ctx.save(); ctx.strokeStyle = '#1d1816'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const crack = [[1752, 1172], [1720, 1210], [1702, 1236], [1668, 1262]], crack2 = [[1752, 1172], [1800, 1200], [1828, 1232], [1880, 1250]], crack3 = [[1720, 1210], [1690, 1205]];
    for (const [cr, lw] of [[crack, 6], [crack2, 5], [crack3, 3]]) { ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(cr[0][0], cr[0][1]); const n = (cr.length - 1) * grow;
      for (let i = 1; i <= Math.ceil(n); i++) { const f = Math.min(1, n - (i - 1)); ctx.lineTo(lerp(cr[i - 1][0], cr[i][0], f), lerp(cr[i - 1][1], cr[i][1], f)); } ctx.stroke(); }
    ctx.restore();
    if (w < 0.9) for (const ch of CHIPS) { const x = ch.x + ch.vx * w, y = 1165 + ch.vy * w + 900 * w * w; if (y > 1290) continue;
      ctx.save(); ctx.translate(x, y); ctx.rotate(w * 12 + ch.r); ctx.fillStyle = '#8c8378'; ctx.strokeStyle = '#1d1816'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-ch.r, -ch.r * .6); ctx.lineTo(ch.r, -ch.r * .8); ctx.lineTo(ch.r * .7, ch.r * .7); ctx.lineTo(-ch.r * .8, ch.r * .5); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
    if (w < 2.2) for (const p of PUFFS) { const k = out(clamp(w / 1.4)), al = 0.55 * (1 - clamp((w - 0.2) / 2.0)); if (al <= 0) continue;
      const x = 1760 + p.dx * (0.4 + k), y = 1175 + p.dy - 90 * k, r = p.r * (0.3 + k);
      const gr = ctx.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(236,214,172,${al})`); gr.addColorStop(1, 'rgba(236,214,172,0)'); ctx.fillStyle = gr; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); }
  }
}
// the mallet head position for a pose (for the smear); i spreads three arcs across the head's width
function rot0(q, i) { const dp = q.phi - PHI0, c = Math.cos(dp), s = Math.sin(dp), v = [1745 - G0[0], 1120 - 22 + i * 22 - G0[1]]; return [q.g[0] + v[0] * c - v[1] * s, q.g[1] + v[0] * s + v[1] * c]; }
