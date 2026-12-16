// films/onyx/M-22/R2/rig.js — the constraint sketchpad behind R2 "The live circuit". DOM-free: scene.js draws it,
// probe.mjs (node) runs the same code for the solver traces, the residual tests and the sound cues.
//
// Native primitives of SCION 8 (Sketchpad), as data and functions here:
//   points & lines ........ RIG.points (page-3 pixels), CIRCUIT.nodes / CIRCUIT.wires
//   joint hierarchy ....... hip (pinned) -> torso (lean θ) -> shoulder -> elbow -> hand      solvePose()
//   equality constraints .. |shoulder-elbow| = L1, |elbow-hand| = L2 (bone lengths)            residuals()
//   contact constraints ... hand held-by knob, knob supported-on its track, hip supported-on floor
//   constraint graph ...... GRAPH (typed relations: attached-to, held-by, supported-on, aligned-with, drives)
//   interactive manipulation  the animator moves ONE thing (the hand target / the slider value); solvePose and
//                             circuitAt derive every dependent point and every waveform from it.
// Coordinates: page-3 pixels (2881×1621, y down); time base: seconds of the voice track (24 fps).

export const RIG = {                         // measured on page 3 (see assets/rig3.json, written by build_assets.py)
  origin: [646, 504], shoulder: [1050, 880], elbow: [1050 + 0.8 * 217, 880 - 0.6 * 217], grip: [1422, 634], hip: [905, 1621],
  L1: 217.0, L2: 229.84, tabletTap: [1104, 1138], mouth: [915, 800, 985, 838],
};
// fix the measured rest elbow exactly on the arm axis used for the cut
{ const S = RIG.shoulder, W = [1330, 668], d = Math.hypot(W[0] - S[0], W[1] - S[1]); RIG.axis = [(W[0] - S[0]) / d, (W[1] - S[1]) / d];
  RIG.elbow = [S[0] + RIG.axis[0] * 217, S[1] + RIG.axis[1] * 217]; RIG.L2 = Math.hypot(RIG.grip[0] - RIG.elbow[0], RIG.grip[1] - RIG.elbow[1]); }

export const TRACK = { x: 1430, y0: 560, y1: 800 };          // the slider: a vertical track on the board's left edge (page px)
export const knobY = u => TRACK.y1 + (TRACK.y0 - TRACK.y1) * u; // u = 0 (bottom, low f) .. 1 (top, high f)
export const ratioOf = u => 0.3 * Math.pow(3.2 / 0.3, u);      // f / f_c on a log scale, 0.3 .. 3.2

export const GRAPH = [                                          // the scene-relation vocabulary (SCION 8 §7), used for staging and drawing
  ['hip', 'supported-on', 'floor'], ['torso', 'attached-to', 'hip'], ['upperArm', 'attached-to', 'shoulder'], ['forearm', 'attached-to', 'elbow'],
  ['hand', 'held-by', 'knob'], ['knob', 'supported-on', 'track'], ['knob', 'drives', 'f'],
  ['f', 'drives', 'scopeV'], ['f', 'drives', 'scopeR'], ['f', 'drives', 'scopeC'], ['f', 'drives', 'bodeMarker'],
  ['scopeV', 'attached-to', 'V'], ['scopeR', 'attached-to', 'R'], ['scopeC', 'attached-to', 'C'], ['bodeMarker', 'aligned-with', 'bodeCurve'],
];

// ---- timing -----------------------------------------------------------------------------------------------------
// word times inside a line: characters are spread over the line's VOICED frames only (envelope > .06), so pauses
// between phrases are honoured. Accurate to about ±0.15 s — checked against the pauses listed by seg.json's envelope.
export function wordT(seg, i, needle, nth = 0) {
  const L = seg.lines.find(l => l.i === i); const e = seg.env[L.speaker], f0 = Math.floor(L.t0 * seg.fps), f1 = Math.ceil(L.t1 * seg.fps);
  const voiced = []; for (let f = f0; f < f1; f++) if ((e[f] || 0) > 0.06) voiced.push(f);
  const words = L.text.split(/\s+/); let pos = 0, at = -1, seen = 0; const N = L.text.replace(/\s+/g, ' ').length;
  for (const w of words) { const bare = w.replace(/[^\w'-]/g, ''); if (bare === needle || (needle.length > 1 && bare.toLowerCase().startsWith(needle.toLowerCase()))) { if (seen++ === nth) { at = pos; break; } } pos += w.length + 1; }
  if (at < 0) throw new Error(`word "${needle}" not in line ${i}`);
  if (!voiced.length) return L.t0 + (L.t1 - L.t0) * at / N;
  const k = Math.min(voiced.length - 1, Math.floor(voiced.length * at / N)); return voiced[k] / seg.fps;
}

export function plan(seg) {
  const T = (i, w, n) => wordT(seg, i, w, n), L = i => seg.lines.find(l => l.i === i);
  const c = {
    screen: T(4, 'screen'), stands: T(4, 'stands'), geometric: T(4, 'Geometric'), interactive: T(4, 'Interactive'),
    glowing: T(4, 'glowing'), lines: T(4, 'lines'), dance: T(4, 'dance'),
    blind: L(5).t0, stare: L(6).t0, R: T(6, 'R'), C: T(6, 'C'), V: T(6, 'V'), behavior: T(6, 'behavior'), musician: T(6, 'musician'),
    sheet: T(6, 'sheet'), song: T(6, 'song'), cut3: L(6).t1,
    taps: T(7, 'taps'), circuit: T(7, 'circuit'), life: T(7, 'life'), static: T(7, 'static'), each: T(7, 'each'), graph: T(7, 'graph'),
    voltage: T(7, 'voltage'), current: T(7, 'current'), look: L(8).t0,
    calculate: T(10, 'calculate'), transfer: T(10, 'transfer'), see: T(10, 'see'), grab: T(10, 'grab'), slider: T(10, 'slider'),
    watch: T(10, 'watch'), change: T(10, 'change'), glitch: T(10, 'glitch'), wrong: T(10, 'wrong'), picture: T(10, 'picture'),
    tool: T(10, 'tool'), understanding: T(10, 'understanding'), end: seg.duration,
  };
  c.scopeV = c.each; c.scopeR = c.each + 0.55; c.scopeC = c.each + 1.1;           // each component grows its own graph, one after another
  return c;
}

// ---- the manipulation: slider value u(t) and the hand's goal --------------------------------------------------------
const sm = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
export function sliderU(t, c) {
  const u0 = 0.18, u1 = 0.86, u2 = 0.70;
  const a = c.slider + 0.12, b = c.change + 0.35;                    // the drag up: "grab a slider and watch the waveform change"
  let u = u0 + (u1 - u0) * sm((t - a) / (b - a));
  u += (u2 - u1) * sm((t - b - 0.2) / 0.9);                           // settles back a little
  const j0 = c.glitch - 0.6, j1 = c.wrong + 0.4;                      // small pointer changes while she looks: stability under jitter
  if (t > j0 && t < j1) u += 0.022 * Math.sin((t - j0) * 7.0) * Math.sin(Math.PI * (t - j0) / (j1 - j0));
  return u;
}
export function grip(t, c) {                                           // 0 = hand free, 1 = hand held-by knob (contact on)
  const on = c.slider - 0.05, off = c.picture + 0.15;
  return sm((t - on) / 0.18) * (1 - sm((t - off) / 0.25));
}
// where the animator puts the hand when it is not holding the knob (page px): the ONLY hand-authored path
export function freeGoal(t, c) {
  const base = [1305, 700];                                           // resting at the board's edge, clear of the knob
  let gx = base[0], gy = base[1];
  const point = (tc, dx, dy, d = 0.9) => { const k = Math.sin(Math.PI * Math.min(1, Math.max(0, (t - tc + 0.15) / d))); gx += dx * k; gy += dy * k; };
  point(c.scopeV, 40, 10); point(c.scopeR, 55, -60); point(c.scopeC, 70, -10);      // she gestures toward each graph as it grows
  point(c.look - 0.1, 50, -40, 0.8);                                                  // "Look."
  point(c.see, 55, -55, 0.9);                                                         // "You can see it."
  gx += 6 * Math.sin(t * 0.9) ; gy += 5 * Math.sin(t * 1.3 + 1);                    // breath-level drift, never still
  return [gx, gy];
}
export function handGoal(t, c) {
  const g = grip(t, c), k = [TRACK.x - 8, knobY(sliderU(t, c)) - 2], f = freeGoal(t, c);
  // approach: from the free goal to the knob just before contact ("grab")
  const a = sm((t - (c.grab - 0.35)) / (c.slider - c.grab + 0.3)) * (1 - sm((t - c.picture - 0.15) / 1.1));   // the return is slower than the reach: the test caught a 17 px/frame jump at 0.6 s
  const goal = [f[0] + (k[0] - f[0]) * a, f[1] + (k[1] - f[1]) * a];
  return { goal: g > 0.999 ? k : goal, knob: k, grip: g };
}

// ---- the solver: hierarchical (torso lean, then analytic two-bone IK), weighted, deterministic ----------------------
const rot = (p, o, a) => { const c = Math.cos(a), s = Math.sin(a), x = p[0] - o[0], y = p[1] - o[1]; return [o[0] + c * x - s * y, o[1] + s * x + c * y]; };
export function solvePose(goal, opt = {}) {
  const { L1, L2, hip } = RIG, Lmax = L1 + L2, want = opt.reach ?? 0.9, wLean = opt.wLean ?? 40, maxLean = 0.07;
  // 1) torso lean θ about the pinned hip: minimise wLean·θ² + (reach(θ) − want)²  (golden-section search, 40 iterations)
  const cost = th => { const S = rot(RIG.shoulder, hip, th); const r = Math.hypot(goal[0] - S[0], goal[1] - S[1]) / Lmax; return wLean * th * th + (r - want) ** 2 * (r > 0.985 ? 60 : 1); };
  let a = -maxLean, b = maxLean, g = (Math.sqrt(5) - 1) / 2, x1 = b - g * (b - a), x2 = a + g * (b - a), f1 = cost(x1), f2 = cost(x2), iters = 0;
  for (; iters < 40 && b - a > 1e-6; iters++) { if (f1 < f2) { b = x2; x2 = x1; f2 = f1; x1 = b - g * (b - a); f1 = cost(x1); } else { a = x1; x1 = x2; f1 = f2; x2 = a + g * (b - a); f2 = cost(x2); } }
  const theta = (a + b) / 2, S = rot(RIG.shoulder, hip, theta);
  // 2) two-bone IK, elbow-down branch (the believable one for a raised arm: the elbow never flips above the shoulder-hand line)
  const dx = goal[0] - S[0], dy = goal[1] - S[1], D = Math.hypot(dx, dy);
  const solvable = D <= Lmax - 1e-6 && D >= Math.abs(L1 - L2);
  const d = Math.min(Math.max(D, Math.abs(L1 - L2) + 1e-6), Lmax - 1e-6), base = Math.atan2(dy, dx);
  const bend = Math.acos(Math.min(1, Math.max(-1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))));
  const up = base + bend;                                              // +bend turns the upper arm clockwise on screen (y down): elbow below the line
  const E = [S[0] + Math.cos(up) * L1, S[1] + Math.sin(up) * L1];
  const ua = Math.atan2(goal[1] - E[1], goal[0] - E[0]);
  const H = [E[0] + Math.cos(ua) * L2, E[1] + Math.sin(ua) * L2];      // the hand lands on the goal when solvable; else as near as the bones allow
  return { theta, S, E, H, goal, reach: D / Lmax, solvable, iters, upper: up, fore: ua };
}
export function residuals(p) {
  const hp = rot(RIG.hip, RIG.hip, p.theta);
  return { hand: Math.hypot(p.H[0] - p.goal[0], p.H[1] - p.goal[1]), L1: Math.abs(Math.hypot(p.E[0] - p.S[0], p.E[1] - p.S[1]) - RIG.L1),
           L2: Math.abs(Math.hypot(p.H[0] - p.E[0], p.H[1] - p.E[1]) - RIG.L2), hip: Math.hypot(hp[0] - RIG.hip[0], hp[1] - RIG.hip[1]) };
}
export const TOL = { hand: 0.5, L1: 1e-6, L2: 1e-6, hip: 1e-9, jumpPerFrame: 14 };   // page px; declared tolerances
// rest angles of the two arm sprites (their bones as drawn on the page)
export const REST = { upper: Math.atan2(RIG.elbow[1] - RIG.shoulder[1], RIG.elbow[0] - RIG.shoulder[0]),
                      fore: Math.atan2(RIG.grip[1] - RIG.elbow[1], RIG.grip[0] - RIG.elbow[0]) };

// ---- the circuit: series RC driven by a sine, solved in closed form (phasors) ---------------------------------------
export const CIRCUIT = {
  nodes: { a: [1650, 560], b: [2250, 560], c: [2250, 1160], d: [1650, 1160] },
  parts: { V: { at: [1650, 860], kind: 'source' }, R: { at: [1900, 560], kind: 'resistor' }, C: { at: [2250, 860], kind: 'capacitor' } },
  wires: [['a', 'R0'], ['R1', 'b'], ['b', 'C0'], ['C1', 'c'], ['c', 'd'], ['d', 'V0'], ['V1', 'a']],
};
// frequency drives everything: the phase is the integral of f over time, so a drag never makes a waveform jump
const FDISP = 0.85;                                                    // display Hz at f = f_c
export function phaseAt(t, c) { let ph = 0; const dt = 1 / 96; for (let s = 0; s < t; s += dt) ph += 2 * Math.PI * FDISP * ratioOf(sliderU(s, c)) * Math.min(dt, t - s); return ph; }
export function circuitAt(t, c, ph) {
  const r = ratioOf(sliderU(t, c)), mag = 1 / Math.sqrt(1 + r * r), lag = -Math.atan(r);
  const glitch = t > c.glitch - 0.9 && t < c.picture + 0.3;        // found, flagged, then gone before the last sentence ends
  // v_s = sin φ ; v_C = |H| sin(φ + lag) ; i = (v_s − v_C)/R ; v_R = i·R. Values normalised to the source amplitude.
  const at = (phi, dtau = 0) => {
    const vs = Math.sin(phi), vc = mag * Math.sin(phi + lag), i = vs - vc;
    let g = 0; if (glitch) { const k = ((phi / (2 * Math.PI)) % 1 + 1) % 1; g = Math.exp(-((k - 0.62) ** 2) / 0.0012) * 1.25; }
    return { V: { v: vs, i }, R: { v: i, i }, C: { v: vc + g, i: i + 0 * g }, glitch: g };
  };
  return { r, mag, lag, glitch, at, f: FDISP * r };
}
