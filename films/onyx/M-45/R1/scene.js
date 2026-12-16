// M-45 R1 "Denial" — SCION 65 (Five: parallel lives, unequal details), supported by SCION 17 (repeatable graphic grammar).
//
// One circle, five chairs, one server rack. Every Griever gets the same slot in the same structure (a seat, a ledger card,
// a gaze toward or away from the rack, a short statement) and keeps a detail that is theirs. This round fills slot 1 of 5:
// Denial, a flat construction-paper figure in a "Stochastic Parrot" t-shirt whose head shakes "no" on a loop while his eyes
// stay pinned away from the rack. The other four sit in silhouette, unrevealed (their details belong to their own rounds),
// and three of them look at the rack: that shared gesture is what makes his refusal read as a difference.
// The last passage turns the slogan on him: while he calls the machine a parlor trick, the parrot printed on his shirt
// turns its head and looks at the rack. The only eyes on him that look.
//
// Native primitives of SCION 65, as typed things in this file:
//   participant names + self-descriptions .... STAGES (names, pronouns and details only as the script's narrator gives them)
//   parallel situation identifiers ........... SLOT fields of the ledger: WEARS / LOOKS / SAYS, the same for all five
//   individual action sequences + durations .. ACTS: Denial's actions as [cue, duration] intervals; shakeLoop() is his
//                                              uninterrupted action (7.33 s → end, never cut away from)
//   speech transcripts + provenance .......... seg.json lines via api.lineAt(); TRANSCRIPT ties each ledger word to a line
//   location + relationship context .......... SEATS on one floor ellipse around RACK; gaze() says who looks at the rack
//   crosscut relation + scope notes .......... SCOPE (below): what this round may and may not say about the other four
// SCION 17 grammar: flat shapes, thick outlines, front-facing bodies, faces turned by sliding features, held poses timed
// "on twos" (12 poses a second) for the head-shake, hard cuts between four fixed set-ups (SHOTS).
// Time base: seconds t at 24 fps; every cue is [script line index, offset s] resolved against seg.json in setup().

const SCOPE = 'Slot 1 of 5. The other four are shown only as posture silhouettes (sign, paper, head in hands, upright); ' +
  'their names, faces and words are kept for R2-R5. Nothing here claims what Denial privately feels: he acts the words.';

// ---------- cues: [line i, offset seconds from that line's t0]; offsets read off the voice envelope in seg.json ----------
const CUES = {
  first: [2, 0.00],   // "First is Denial."
  wears: [2, 1.40],   // "He wears a t-shirt that says"  (the pause 1.67-1.88 s is the cut)
  stoch: [2, 2.38],   // "Stochastic"
  parrot: [2, 3.17],  // "Parrot."
  refuses: [2, 4.52], // "He refuses to look at the server." (the pause 4.58-4.96 s is the cut)
  server: [2, 5.62],  // "server"
  notreal: [3, 0.00], // "It's not real."
  not: [3, 0.12],
  stats: [5, 0.00],   // "It's just statistics."
  just: [5, 0.12],
  glor: [5, 1.13],    // "It's glorified"
  auto: [5, 1.71],    // "autocomplete"
  body: [5, 2.92],    // "It doesn't have a body,"
  bodyW: [5, 3.67],   // "body"
  think: [5, 4.21],   // "so it can't think."
  thinkW: [5, 4.50],  // "think"
  trick: [5, 4.88],   // "It's a parlor trick."
  parlor: [5, 5.13],
  trickW: [5, 5.50],
};
let C = {};

// ---------- participants: the same structure for five, details only from the narrator's own words --------------------
const STAGES = [
  { n: 1, name: 'DENIAL', pr: 'he', theta: 40, revealed: true,
    wears: '"Stochastic Parrot" t-shirt', looks: 'anywhere but the server', says: 'not real' },
  { n: 2, name: 'ANGER', pr: 'she', theta: -10, revealed: false, sil: 'sign', gaze: 'rack' },
  { n: 3, name: 'BARGAINING', pr: 'he', theta: -115, revealed: false, sil: 'paper', gaze: 'rack' },
  { n: 4, name: 'DEPRESSION', pr: 'he', theta: -160, revealed: false, sil: 'hands', gaze: 'floor' },
  { n: 5, name: 'ACCEPTANCE', pr: 'she', theta: 135, revealed: false, sil: 'upright', gaze: 'rack' },
];
const FLOOR = { cx: 640, cy: 440, rx: 480, ry: 130 };
const RACK = { x: 582, y: 150, w: 116, h: 255 };                // world px; base at y 405
const seat = th => { const a = th * Math.PI / 180; const x = FLOOR.cx + FLOOR.rx * Math.cos(a), y = FLOOR.cy + FLOOR.ry * Math.sin(a);
  return { x, y, s: 0.55 + 0.45 * (y - 310) / 260 }; };

// the ledger: what each SLOT field holds for Denial, and the line it comes from
const TRANSCRIPT = [
  { w: 'not real', cue: 'not', line: 3 }, { w: 'statistics', cue: 'stats', line: 5 }, { w: 'autocomplete', cue: 'auto', line: 5 },
  { w: 'no body', cue: 'bodyW', line: 5 }, { w: 'parlor trick', cue: 'parlor', line: 5 },
];

const COL = { ink: '#16120f', skin: '#f2c8a2', hair: '#4b3324', pants: '#2d3b57', shoe: '#1c1a1a', chair: '#5d616b',
  sil: '#17171f', rim: '#7fd8ff', glow: '127,216,255', orange: '#ff6b35' };
let SHIRT = '#ffb347';

export async function setup(api) {
  for (const [k, [i, o]] of Object.entries(CUES)) C[k] = api.lineAt(i).t0 + o;
  SHIRT = api.colour('DENIAL');                                   // the speaker's colour across the film is his shirt
}

// ---------- shots (SCION 17: fixed set-ups, hard cuts on the pauses) ------------------------------------------------
function shot(t, api) {
  if (t < C.wears) { const u = api.span(t, C.first, C.wears, api.ease.inOut);
    return { id: 'A', Z: api.lerp(1.0, 1.1, u), wx: api.lerp(640, 760, u), wy: api.lerp(360, 380, u), sx: 640, sy: 360 }; }
  if (t < C.refuses) { const u = api.span(t, C.wears, C.refuses);
    return { id: 'B', Z: 2.35 + 0.12 * u, wx: 1008, wy: 362, sx: 640, sy: 330 }; }
  if (t < C.trick) return { id: 'C', Z: 1.85, wx: 1008, wy: 318, sx: 850, sy: 250 };
  const u = api.span(t, C.trick, C.trick + 1.6, api.ease.out);
  return { id: 'D', Z: 2.0 + 0.06 * u, wx: 860, wy: 362, sx: 640, sy: 322 };
}

// ---------- Denial's action sequence (pure in t) ---------------------------------------------------------------------
function shakeLoop(t, api) {                                     // the head-shake: on twos, 2.2 shakes a second, never stops once begun
  if (t < C.not) return 0;
  const q = Math.floor((t - C.not) * 12) / 12;                   // held 2 frames each: limited animation as style
  const grow = api.clamp((t - C.not) / 0.25);
  return grow * Math.sin(2 * Math.PI * 2.2 * q);
}
function denialPose(t, api) {
  const { key, span, ease, env, clamp } = api;
  const p = { face: 0.15, rot: 0, hx: 0, pup: [0.7, 0.1], brow: 0, smile: 0, lean: 0, lift: 0,
    L: [-34, -92], R: [34, -92], Lr: 0, Rr: 0, parrot: 0, puff: 0, blink: 0 };
  // 0.5 "First is Denial": the spotlight finds him; he sits up
  p.lift = 4 * span(t, C.first, C.first + 0.3, ease.back);
  // B "He wears a t-shirt…": he looks down at it, tugs the hem out flat, chest out on each word of the slogan
  const inB = t >= C.wears && t < C.refuses;
  if (t >= C.wears) {
    const tug = span(t, C.wears + 0.1, C.wears + 0.6, ease.out);
    p.L = [api.lerp(-34, -50, tug), api.lerp(-92, -106, tug)]; p.R = [api.lerp(34, 50, tug), api.lerp(-92, -106, tug)];
    for (const c of [C.stoch, C.parrot]) { const d = t - c; if (d > 0 && d < 0.35) { const k = Math.sin(Math.PI * d / 0.35); p.L[1] += 8 * k; p.R[1] += 8 * k; p.puff += 0.035 * k; } }
    if (inB) { p.face = 0.05; p.pup = [0.15, 0.9]; p.smile = 1; p.rot = 0.05; }
  }
  // C "He refuses to look at the server": head snaps away, chin up, brows down; leans further away as the rack swells
  if (t >= C.refuses) {
    const snap = span(t, C.refuses + 0.05, C.refuses + 0.2, ease.out);
    p.face = api.lerp(0.15, 0.82, snap); p.rot = api.lerp(0, 0.1, snap); p.pup = [1, -0.25]; p.brow = snap; p.smile = -0.6;
    p.L = [-34, -92]; p.R = [34, -92];
    p.lean = 0.03 * snap + 0.05 * span(t, C.server - 0.3, C.server + 0.2, ease.inOut);
  }
  // "It's not real.": palm up toward the rack (his right hand, screen left), without looking
  if (t >= C.notreal) {
    const up = span(t, C.notreal, C.not + 0.15, ease.back) * (1 - span(t, C.glor, C.glor + 0.3, ease.inOut));
    let push = 0; for (const c of [C.just, C.stats + 0.25, C.stats + 0.63, C.stats + 0.84]) { const d = t - c; if (d > 0 && d < 0.18) push += Math.sin(Math.PI * d / 0.18); }
    p.L = [api.lerp(-34, -104 - 6 * push, up), api.lerp(-92, -206, up)]; p.Lr = up;
    p.lean = 0.08 - 0.03 * span(t, C.notreal, C.not, ease.out);
  }
  // "glorified autocomplete": the other hand rolls, yada yada
  if (t >= C.glor && t < C.body + 0.2) {
    const k = span(t, C.glor, C.glor + 0.25) * (1 - span(t, C.body - 0.15, C.body + 0.15));
    const a = 2 * Math.PI * 2.4 * (t - C.glor);
    p.R = [api.lerp(34, 100 + 14 * Math.cos(a), k), api.lerp(-92, -142 + 14 * Math.sin(a), k)];
  }
  // "It doesn't have a body": both hands pat his own chest — he has one
  if (t >= C.body) {
    const k = span(t, C.body, C.body + 0.25, ease.out) * (1 - span(t, C.think - 0.05, C.think + 0.15));
    let pat = 0; for (const c of [C.body + 0.3, C.body + 0.62, C.bodyW]) { const d = t - c; if (d > 0 && d < 0.2) pat += Math.sin(Math.PI * d / 0.2); }
    p.L = [api.lerp(p.L[0], -26 + 6 * pat, k), api.lerp(p.L[1], -150, k)];
    p.R = [api.lerp(p.R[0], 26 - 6 * pat, k), api.lerp(p.R[1], -146, k)];
    p.puff += 0.03 * pat * k;
  }
  // "so it can't think": a finger to the temple (screen-right hand), tapped on "think"
  if (t >= C.think - 0.05) {
    const k = span(t, C.think - 0.05, C.think + 0.18, ease.out) * (1 - span(t, C.trick - 0.05, C.trick + 0.12));
    const d = t - C.thinkW, tap = d > 0 && d < 0.18 ? Math.sin(Math.PI * d / 0.18) : 0;
    p.R = [api.lerp(p.R[0], 60 - 5 * tap, k), api.lerp(p.R[1], -246, k)];
    p.L = [api.lerp(p.L[0], -34, k), api.lerp(p.L[1], -92, k)];
  }
  // "It's a parlor trick.": jazz hands, still looking away; the parrot on his shirt turns to the rack
  if (t >= C.trick - 0.05) {
    const k = span(t, C.trick - 0.05, C.trick + 0.22, ease.back);
    const wig = Math.sin(2 * Math.PI * 5 * Math.floor((t - C.trick) * 12) / 12) * span(t, C.trick, C.trick + 0.2) * (1 - span(t, C.trickW + 0.3, C.trickW + 0.5));
    p.L = [api.lerp(p.L[0], -96, k), api.lerp(p.L[1], -214 - 4 * wig, k)]; p.R = [api.lerp(p.R[0], 96, k), api.lerp(p.R[1], -214 + 4 * wig, k)];
    p.Lr = 1; p.Rr = 1; p.wig = wig;
    p.parrot = span(t, C.parlor + 0.1, C.parlor + 0.25, ease.back);
  }
  // the loop
  const s = shakeLoop(t, api);
  if (t >= C.not) { p.face = 0.6 + 0.26 * s; p.rot = 0.04 + 0.06 * s; p.hx = 3 * s; p.pup = [1, -0.15]; }
  // blinks at fixed moments
  for (const b of [1.25, C.stoch - 0.2, C.server + 0.35, C.stats - 0.1, C.body - 0.15]) { const d = t - b; if (d > 0 && d < 0.13) p.blink = Math.sin(Math.PI * d / 0.13); }
  return p;
}

// ---------- drawing: world ----------------------------------------------------------------------------------------
function room(ctx, t, api, glowK) {
  ctx.fillStyle = '#0b0a0d'; ctx.fillRect(-2000, -2000, 5280, 4720);
  let g = ctx.createLinearGradient(0, 0, 0, 330); g.addColorStop(0, '#0b0a0d'); g.addColorStop(1, '#15141a');
  ctx.fillStyle = g; ctx.fillRect(-2000, -200, 5280, 530);                         // back wall
  ctx.fillStyle = '#111015'; ctx.fillRect(-2000, 300, 5280, 2000);                // floor
  ctx.fillStyle = '#18161c'; ctx.strokeStyle = '#24212a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(FLOOR.cx, FLOOR.cy, FLOOR.rx + 70, FLOOR.ry + 34, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();   // the rug of the circle
  // the rack's light on the floor, and (on "refuses to look at the server") a wedge of it reaching toward Denial
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  g = ctx.createRadialGradient(640, 410, 10, 640, 410, 330); g.addColorStop(0, `rgba(${COL.glow},${0.20 * glowK})`); g.addColorStop(1, `rgba(${COL.glow},0)`);
  ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(640, 412, 330, 110, 0, 0, Math.PI * 2); ctx.fill();
  const reach = api.span(t, C.refuses + 0.3, C.server, api.ease.inOut) * (1 - 0.6 * api.span(t, C.server + 0.4, C.notreal + 0.5));
  if (reach > 0) { const D = seat(40); g = ctx.createLinearGradient(660, 410, D.x, D.y);
    g.addColorStop(0, `rgba(${COL.glow},${0.22 * reach})`); g.addColorStop(0.85 * reach + 0.05, `rgba(${COL.glow},${0.12 * reach})`); g.addColorStop(Math.min(1, 0.9 * reach + 0.1), `rgba(${COL.glow},0)`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(690, 395); ctx.lineTo(D.x + 30, D.y - 40); ctx.lineTo(D.x - 10, D.y + 25); ctx.lineTo(670, 418); ctx.closePath(); ctx.fill(); }
  ctx.restore();
}

function rack(ctx, t, api, glowK) {
  const R = RACK, r = api.rand(65);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';                          // halo
  const g = ctx.createRadialGradient(640, 280, 40, 640, 280, 240); g.addColorStop(0, `rgba(${COL.glow},${0.16 * glowK})`); g.addColorStop(1, `rgba(${COL.glow},0)`);
  ctx.fillStyle = g; ctx.fillRect(340, 20, 600, 520); ctx.restore();
  ctx.fillStyle = '#1b1e25'; ctx.strokeStyle = COL.ink; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(R.x, R.y, R.w, R.h, 6); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#262a33'; ctx.fillRect(R.x + 6, R.y + 6, R.w - 12, 8);
  ctx.fillStyle = '#0c0d10'; ctx.fillRect(R.x + 10, R.h + R.y - 4, 14, 8); ctx.fillRect(R.x + R.w - 24, R.h + R.y - 4, 14, 8);   // feet
  for (let u = 0; u < 7; u++) {                                                  // server units with blinking LEDs
    const y = R.y + 20 + u * 19; ctx.fillStyle = '#12141a'; ctx.fillRect(R.x + 8, y, R.w - 16, 15);
    ctx.fillStyle = '#2b303a'; ctx.fillRect(R.x + 8, y + 13, R.w - 16, 2);
    for (let k = 0; k < 6; k++) { const on = api.noise(t * (3 + r() * 5) + u * 7 + k * 3.1, u) > 0.1 - 0.4 * (glowK - 1);
      ctx.fillStyle = on ? (k === 0 ? '#9dff9a' : k === 5 ? '#ffb347' : '#8fe6ff') : '#22303a'; ctx.fillRect(R.x + 14 + k * 9, y + 5, 4, 4); }
    ctx.fillStyle = '#20242c'; ctx.fillRect(R.x + 72, y + 4, 28, 6);
  }
  // the display: a cursor, then (on "glorified autocomplete") it finishes his sentence before he does
  const dx = R.x + 8, dy = 290, dw = R.w - 16, dh = 38;
  ctx.fillStyle = '#062226'; ctx.fillRect(dx, dy, dw, dh); ctx.strokeStyle = '#0f3d44'; ctx.lineWidth = 1.5; ctx.strokeRect(dx, dy, dw, dh);
  ctx.save(); ctx.beginPath(); ctx.rect(dx, dy, dw, dh); ctx.clip();
  ctx.font = '700 9px "JetBrains Mono"'; ctx.textBaseline = 'alphabetic';
  const cur = Math.floor(t * 2.5) % 2 === 0 ? '_' : '';
  if (t < C.glor) { ctx.fillStyle = '#7fe8ff'; ctx.fillText('>' + cur, dx + 5, dy + 15); }
  else if (t >= C.trick) {                                     // and once more at the end: "a parlor ..." -> "trick", offered early
    const n1 = Math.floor(api.clamp((t - C.parlor + 0.1) / 0.3) * 8); ctx.fillStyle = '#7fe8ff'; ctx.fillText('>a parlor'.slice(0, 1 + Math.max(0, n1)), dx + 5, dy + 15);
    const ghost = t > C.trickW - 0.4, solid = t > C.trickW + 0.08;
    if (ghost) { ctx.fillStyle = solid ? '#bff6ff' : 'rgba(127,232,255,0.38)'; ctx.fillText(' trick' + (solid ? cur : ''), dx + 5, dy + 31); }
  }
  else {
    const n1 = Math.floor(api.clamp((t - C.glor) / 0.45) * 9); ctx.fillStyle = '#7fe8ff'; ctx.fillText('>' + 'glorified'.slice(0, n1), dx + 5, dy + 15);
    const ghost = t > C.auto - 0.42, solid = t > C.auto + 0.1;            // the completion is offered ~0.4 s before he says it
    if (ghost) { ctx.fillStyle = solid ? '#bff6ff' : 'rgba(127,232,255,0.38)'; ctx.fillText(' autocomplete', dx + 5, dy + 31); }
    else if (n1 >= 9) { ctx.fillStyle = '#7fe8ff'; ctx.fillText(' ' + cur, dx + 5, dy + 31); }
  }
  ctx.restore();
  // LED matrix: random twinkle; on "just statistics" its columns stand up into a histogram
  const mx = R.x + 13, my = 340, H = [1, 2, 3, 5, 6, 5, 3, 2, 1];
  const hist = api.span(t, C.stats + 0.15, C.stats + 0.75, api.ease.out) * (1 - api.span(t, C.glor + 0.6, C.glor + 1.0));
  for (let c = 0; c < 9; c++) for (let rr = 0; rr < 6; rr++) {
    const fromBottom = 5 - rr, grown = Math.round(H[c] * api.clamp(hist * 9 - c * 0.6 + 0.6, 0, 1));
    const rnd = api.noise(t * 4 + c * 1.7 + rr * 3.3, 9) > 0.25 - 0.3 * (glowK - 1);
    const on = hist > 0.02 ? fromBottom < grown : rnd;
    ctx.fillStyle = on ? (hist > 0.02 ? '#ffb347' : '#8fe6ff') : '#1d2630';
    ctx.beginPath(); ctx.arc(mx + c * 11, my + rr * 10, 3.2, 0, Math.PI * 2); ctx.fill();
  }
}

function chair(ctx, sil) {
  ctx.lineCap = 'round'; ctx.strokeStyle = sil ? COL.sil : COL.chair;
  ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-44, -100); ctx.lineTo(-44, -196); ctx.moveTo(44, -100); ctx.lineTo(44, -196); ctx.stroke();
  ctx.fillStyle = sil ? COL.sil : '#4a4e57'; ctx.fillRect(-48, -200, 96, 22);
  ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-48, -94); ctx.lineTo(-52, -2); ctx.moveTo(48, -94); ctx.lineTo(52, -2); ctx.stroke();
  ctx.fillStyle = sil ? COL.sil : COL.chair; ctx.fillRect(-56, -104, 112, 12);
}

function limb(ctx, sx, sy, hx, hy, side, col, sleeve, ink, api) {
  // two-bone IK; of the two elbow solutions take the one that sits outward and low (a seated body's elbows never fold inward)
  const ka = api.ik(sx, sy, hx, hy, 44, 42, 1), kb = api.ik(sx, sy, hx, hy, 44, 42, -1);
  const score = q => side * (q.ex - sx) + 0.6 * (q.ey - sy), k = score(ka) >= score(kb) ? ka : kb;
  const seg = (ax, ay, bx, by, w, c) => { ctx.lineCap = 'round'; if (ink) { ctx.strokeStyle = COL.ink; ctx.lineWidth = w + 5; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke(); }
    ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke(); };
  seg(sx, sy, k.ex, k.ey, 17, col); seg(k.ex, k.ey, k.hx, k.hy, 16, col);
  if (sleeve) { seg(sx, sy, api.lerp(sx, k.ex, 0.5), api.lerp(sy, k.ey, 0.5), 23, sleeve); }
  return k;
}
function hand(ctx, x, y, col, ink, open, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.fillStyle = col; ctx.strokeStyle = COL.ink; ctx.lineWidth = 2.5;
  if (open) { ctx.beginPath(); ctx.ellipse(0, -3, 11, 14, 0, 0, Math.PI * 2); ctx.fill(); if (ink) ctx.stroke();
    ctx.beginPath(); ctx.ellipse(-12, 2, 5, 8, -0.8, 0, Math.PI * 2); ctx.fill(); if (ink) ctx.stroke(); }
  else { ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill(); if (ink) ctx.stroke(); }
  ctx.restore();
}

function parrotPrint(ctx, x, y, turn) {                   // the print on the shirt: faces away with its wearer, then turns to the rack
  ctx.save(); ctx.translate(x, y); const fl = turn > 0.5 ? -1 : 1, sq = 1 - 0.25 * Math.sin(Math.PI * Math.min(1, turn));
  ctx.scale(fl * sq, 1);
  ctx.fillStyle = '#2f9e57'; ctx.strokeStyle = COL.ink; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.ellipse(-2, 4, 9, 12, 0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();           // body
  ctx.fillStyle = '#227a42'; ctx.beginPath(); ctx.moveTo(-8, 12); ctx.lineTo(-16, 24); ctx.lineTo(-4, 15); ctx.fill(); ctx.stroke();   // tail
  ctx.fillStyle = '#e4453a'; ctx.beginPath(); ctx.arc(5, -9, 7.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();   // head
  ctx.fillStyle = '#ffe08a'; ctx.beginPath(); ctx.moveTo(11, -11); ctx.quadraticCurveTo(19, -10, 15, -2); ctx.lineTo(11, -5); ctx.closePath(); ctx.fill(); ctx.stroke();   // beak
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(6, -11, 2.8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(7.2, -11, 1.5, 0, Math.PI * 2); ctx.fill();
  if (turn > 0.5) { ctx.fillStyle = `rgba(190,240,255,${Math.min(1, (turn - 0.5) * 2)})`; ctx.beginPath(); ctx.arc(7.8, -11.8, 1.1, 0, Math.PI * 2); ctx.fill();
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(6, -11, 0, 6, -11, 9); g.addColorStop(0, 'rgba(127,216,255,0.45)'); g.addColorStop(1, 'rgba(127,216,255,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(6, -11, 9, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
  ctx.restore();
}

function denial(ctx, t, api) {
  const S = seat(40), p = denialPose(t, api), talk = api.env('DENIAL', t);
  ctx.save(); ctx.translate(S.x, S.y); ctx.scale(S.s, S.s);
  // contact shadow
  ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.beginPath(); ctx.ellipse(0, 0, 74, 12, 0, 0, Math.PI * 2); ctx.fill();
  chair(ctx, false);
  ctx.translate(0, -p.lift);
  // legs
  ctx.fillStyle = COL.pants; ctx.strokeStyle = COL.ink; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.roundRect(-48, -106, 96, 40, 10); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.rect(-42, -70, 24, 62); ctx.rect(18, -70, 24, 62); ctx.fill(); ctx.stroke();
  ctx.fillStyle = COL.shoe; ctx.beginPath(); ctx.ellipse(-32, -6, 18, 8, 0, 0, Math.PI * 2); ctx.ellipse(32, -6, 18, 8, 0, 0, Math.PI * 2); ctx.fill();
  // torso leans from the hips
  ctx.translate(0, -100); ctx.rotate(p.lean); ctx.scale(1 + p.puff, 1 + p.puff * 0.5); ctx.translate(0, 100);
  ctx.fillStyle = SHIRT; ctx.beginPath(); ctx.moveTo(-56, -98); ctx.lineTo(-56, -170); ctx.quadraticCurveTo(-54, -192, -28, -192);
  ctx.lineTo(28, -192); ctx.quadraticCurveTo(54, -192, 56, -170); ctx.lineTo(56, -98); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(22,18,15,0.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-12, -190); ctx.quadraticCurveTo(0, -180, 12, -190); ctx.stroke();
  // the slogan, stamped on its words
  const st = w => { const d = t - w; return d > 0 && d < 0.3 ? 1 + 0.1 * Math.sin(Math.PI * d / 0.3) : 1; };
  ctx.fillStyle = '#1a120c'; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  ctx.save(); ctx.translate(0, -164); ctx.scale(st(C.stoch), st(C.stoch)); ctx.font = '700 10.5px "Inter"'; ctx.fillText('STOCHASTIC', 0, 0); ctx.restore();
  ctx.save(); ctx.translate(0, -149); ctx.scale(st(C.parrot), st(C.parrot)); ctx.font = '700 14px "Inter"'; ctx.fillText('PARROT', 0, 0); ctx.restore();
  ctx.save(); ctx.translate(2, -120); const pz = 1.25 * st(C.parrot); ctx.scale(pz, pz); parrotPrint(ctx, 0, 0, p.parrot); ctx.restore();
  // arms (his right = screen left)
  const Lk = limb(ctx, -52, -176, p.L[0], p.L[1], -1, COL.skin, SHIRT, true, api);
  const Rk = limb(ctx, 52, -176, p.R[0], p.R[1], 1, COL.skin, SHIRT, true, api);
  // head
  ctx.save(); ctx.translate(p.hx, -192); ctx.rotate(p.rot); ctx.translate(0, 192);
  ctx.fillStyle = COL.skin; ctx.strokeStyle = COL.ink; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(0, -238, 50, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = COL.hair; ctx.beginPath(); ctx.moveTo(-50, -240); ctx.quadraticCurveTo(-52, -296, 0, -292);
  ctx.quadraticCurveTo(46, -294, 51, -244); ctx.lineTo(40, -262); ctx.lineTo(30, -252); ctx.lineTo(18, -268); ctx.lineTo(4, -256); ctx.lineTo(-10, -270); ctx.lineTo(-24, -256); ctx.lineTo(-38, -264); ctx.closePath(); ctx.fill(); ctx.stroke();
  const fx = p.face * 24;                                     // the face slides across the head: a flat turn
  for (const ex of [-12, 12]) {
    const sx = 1 - 0.28 * Math.abs(p.face) * (Math.sign(ex) === -Math.sign(p.face) ? 1 : 0.2);
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(fx + ex * (1 - 0.15 * Math.abs(p.face)), -242, 11 * sx, 14 * (1 - 0.9 * p.blink), 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    if (p.blink < 0.6) { ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(fx + ex * (1 - 0.15 * Math.abs(p.face)) + p.pup[0] * 6 * sx, -242 + p.pup[1] * 7, 4, 0, Math.PI * 2); ctx.fill(); }
    // brows: flat bars, inner ends drop when he refuses
    ctx.strokeStyle = COL.hair; ctx.lineWidth = 4; ctx.lineCap = 'round'; const bx = fx + ex * 1.05, by = -261 - 2 * (1 - p.brow);
    ctx.beginPath(); ctx.moveTo(bx - 9, by - (ex < 0 ? -1 : 1) * 4 * p.brow * -1); ctx.lineTo(bx + 9, by + (ex < 0 ? 1 : -1) * 4 * p.brow); ctx.stroke();
    ctx.strokeStyle = COL.ink; ctx.lineWidth = 2.5;
  }
  const mx = fx * 1.1, my = -210;
  if (talk > 0.06) { ctx.fillStyle = '#5a1f1c'; ctx.beginPath(); ctx.ellipse(mx, my, 8 + 2 * talk, 2 + 10 * talk, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
  else { ctx.strokeStyle = COL.ink; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(mx - 9, my); ctx.quadraticCurveTo(mx, my + 6 * p.smile, mx + 9, my - 2 * p.smile); ctx.stroke(); }
  ctx.restore();
  // hands last (over the head when at the temple)
  hand(ctx, Lk.hx, Lk.hy, COL.skin, true, p.Lr > 0.5, p.Lr > 0.5 ? 0.15 + 0.2 * (p.wig || 0) : 0);
  hand(ctx, Rk.hx, Rk.hy, COL.skin, true, p.Rr > 0.5, p.Rr > 0.5 ? -0.15 - 0.2 * (p.wig || 0) : 0);
  ctx.restore();
}

// the four who are not this round: same seat, same chair, posture only; rim-lit by the rack; eye glints where they look at it
function silhouette(ctx, st, t, api, dim) {
  const S = seat(st.theta), dir = Math.sign(640 - S.x) || 1;      // which side the rack is on
  ctx.save(); ctx.translate(S.x, S.y); ctx.scale(S.s, S.s);
  ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.beginPath(); ctx.ellipse(0, 0, 70, 11, 0, 0, Math.PI * 2); ctx.fill();
  const breathe = 2 * Math.sin(t * 1.6 + st.n);
  const shape = (c) => {
    ctx.fillStyle = c; ctx.strokeStyle = c;
    chair(ctx, true); ctx.fillStyle = c; ctx.strokeStyle = c;
    ctx.beginPath(); ctx.roundRect(-48, -106, 96, 40, 10); ctx.rect(-42, -70, 24, 64); ctx.rect(18, -70, 24, 64); ctx.fill();
    const hunch = st.sil === 'hands' ? 1 : 0;
    ctx.save(); ctx.translate(0, -100); ctx.rotate(hunch * 0); ctx.translate(0, 100);
    ctx.beginPath(); ctx.moveTo(-48, -98); ctx.lineTo(-46, -168 + 22 * hunch); ctx.quadraticCurveTo(-44, -190 + 22 * hunch, -24, -190 + 22 * hunch);
    ctx.lineTo(24, -190 + 22 * hunch); ctx.quadraticCurveTo(44, -190 + 22 * hunch, 46, -168 + 22 * hunch); ctx.lineTo(48, -98); ctx.closePath(); ctx.fill();
    const hy = st.sil === 'hands' ? -196 : -238 - breathe, hxo = st.sil === 'upright' ? dir * 4 : st.sil === 'hands' ? 0 : dir * 6;
    ctx.beginPath(); ctx.arc(hxo, hy, 50, 0, Math.PI * 2); ctx.fill();
    if (st.pr === 'she') { ctx.beginPath(); ctx.moveTo(hxo - 52, hy); ctx.quadraticCurveTo(hxo - 60, hy + 60, hxo - 40, hy + 66); ctx.lineTo(hxo + 40, hy + 66); ctx.quadraticCurveTo(hxo + 60, hy + 60, hxo + 52, hy); ctx.fill(); }
    ctx.lineCap = 'round'; ctx.lineWidth = 17;
    const arm = (sx, sy, hx2, hy2, b) => { const k = api.ik(sx, sy, hx2, hy2, 44, 42, b); ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(k.ex, k.ey); ctx.lineTo(k.hx, k.hy); ctx.stroke(); ctx.beginPath(); ctx.arc(k.hx, k.hy, 12, 0, Math.PI * 2); ctx.fill(); };
    if (st.sil === 'sign') {                                       // a picket on a stick, held up
      arm(-40, -176, -10, -228, -1); arm(40, -176, 6, -170, 1);
      ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-6, -150); ctx.lineTo(-6, -330); ctx.stroke();
      ctx.save(); ctx.translate(-6, -360); ctx.rotate(0.04 * Math.sin(t * 2.1)); ctx.fillRect(-62, -36, 124, 66); ctx.restore();
    } else if (st.sil === 'paper') {                               // a sheet held at the chest
      arm(-40, -176, -22, -140, -1); arm(40, -176, 22, -140, 1); ctx.fillRect(-28, -172, 56, 70);
    } else if (st.sil === 'hands') {                               // head in hands, elbows in
      arm(-40, -154, -40, -196, -1); arm(40, -154, 40, -196, 1);
    } else { arm(-40, -176, -20, -104, -1); arm(40, -176, 20, -104, 1); }
    ctx.restore();
    return { hx: hxo, hy };
  };
  const rimA = 0.75 * (1 - 0.35 * dim);
  ctx.save(); ctx.translate(dir * 3, -1); shape(`rgba(127,216,255,${rimA})`); ctx.restore();   // rim on the rack side
  const h = shape(COL.sil);
  if (st.gaze === 'rack') {                                        // two glints: eyes on the rack
    ctx.fillStyle = `rgba(190,240,255,${0.85 - 0.3 * dim})`;
    for (const ex of [6, 30]) { ctx.beginPath(); ctx.ellipse(h.hx + dir * ex, h.hy - 6 - (st.sil === 'upright' ? 4 : 0), 4, 5, 0, 0, Math.PI * 2); ctx.fill(); }
  }
  ctx.restore();
}

// ---------- drawing: screen (the ledger, SCION 65's participant record) --------------------------------------------
function ledger(ctx, t, api) {
  if (t < C.wears) {                                               // shot A: a tag over his head and the five slots
    const on = api.span(t, C.first, C.first + 0.25, api.ease.back); if (on <= 0) return;
    const sh = shot(t, api), D = seat(40), X = sh.sx + (D.x - sh.wx) * sh.Z, Y = sh.sy + (D.y - 300 * D.s - sh.wy) * sh.Z;
    ctx.save(); ctx.translate(X, Y - 18); ctx.scale(on, on);
    ctx.fillStyle = 'rgba(8,8,10,.82)'; ctx.beginPath(); ctx.roundRect(-78, -28, 156, 34, 6); ctx.fill();
    ctx.fillStyle = SHIRT; ctx.fillRect(-78, -28, 4, 34);
    ctx.font = '700 13px "JetBrains Mono"'; ctx.textAlign = 'left'; ctx.fillStyle = '#9a948a'; ctx.fillText('1/5', -64, -6);
    ctx.font = '700 18px "Inter"'; ctx.fillStyle = SHIRT; ctx.fillText('DENIAL', -28, -5);
    ctx.fillStyle = 'rgba(8,8,10,.82)'; ctx.beginPath(); ctx.moveTo(-8, 6); ctx.lineTo(8, 6); ctx.lineTo(0, 15); ctx.fill();
    ctx.restore(); return;
  }
  const x0 = 36, y0 = 418, w = 392, inn = api.span(t, C.wears, C.wears + 0.3, api.ease.out);
  ctx.save(); ctx.translate(-(1 - inn) * 440, 0);
  const rows = [['WEARS', STAGES[0].wears, C.stoch], ['LOOKS', STAGES[0].looks, C.refuses + 0.2]];
  const said = TRANSCRIPT.filter(x => t >= C[x.cue]).map(x => x.w);
  const hgt = 150;
  ctx.fillStyle = 'rgba(8,8,10,.80)'; ctx.beginPath(); ctx.roundRect(x0, y0, w, hgt, 8); ctx.fill();
  ctx.fillStyle = SHIRT; ctx.fillRect(x0, y0, 4, hgt);
  ctx.textAlign = 'left'; ctx.font = '700 13px "JetBrains Mono"'; ctx.fillStyle = '#9a948a'; ctx.fillText('1/5', x0 + 16, y0 + 27);
  ctx.font = '700 21px "Inter"'; ctx.fillStyle = SHIRT; ctx.fillText('DENIAL', x0 + 54, y0 + 28);
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(x0 + w - 98 + i * 19, y0 + 21, 6, 0, Math.PI * 2);   // five slots, one structure
    if (i === 0) { ctx.fillStyle = SHIRT; ctx.fill(); } else { ctx.strokeStyle = '#5b5750'; ctx.lineWidth = 2; ctx.stroke(); } }
  const row = (lab, val, y, a) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a;
    ctx.font = '700 11px "JetBrains Mono"'; ctx.fillStyle = '#7d776e'; ctx.fillText(lab, x0 + 16, y);
    ctx.font = '400 16px "Inter"'; ctx.fillStyle = '#f4f1ea'; const lines = api.wrap(ctx, val, w - 90); lines.forEach((l, k) => ctx.fillText(l, x0 + 72, y + k * 20)); ctx.restore(); };
  rows.forEach(([lab, val, c], i) => row(lab, val, y0 + 58 + i * 26, api.span(t, c, c + 0.25)));
  if (said.length) {                                              // SAYS: his words as they are said, never split inside an item
    ctx.font = '700 11px "JetBrains Mono"'; ctx.fillStyle = '#7d776e'; ctx.fillText('SAYS', x0 + 16, y0 + 110);
    ctx.font = '400 16px "Inter"'; let x = x0 + 72, y = y0 + 110;
    said.forEach((w2, k) => { const s2 = (k ? '· ' : '') + w2, ww = ctx.measureText(s2 + ' ').width;
      if (x + ww > x0 + w - 10) { x = x0 + 72; y += 20; }
      const fresh = api.span(t, C[TRANSCRIPT[k].cue], C[TRANSCRIPT[k].cue] + 0.3);
      ctx.fillStyle = fresh < 1 ? SHIRT : '#f4f1ea'; ctx.fillText(s2, x, y); x += ww; });
  }
  ctx.restore();
}

export function draw(ctx, t, api) {
  const sh = shot(t, api);
  const glowK = 1 + 0.6 * api.span(t, C.refuses + 0.3, C.server, api.ease.inOut) * (1 - api.span(t, C.server + 0.5, C.notreal + 0.6)) + 0.08 * api.noise(t * 1.3, 4);
  const dim = api.span(t, C.first, C.first + 0.3);
  ctx.save(); ctx.setTransform(sh.Z, 0, 0, sh.Z, sh.sx - sh.wx * sh.Z, sh.sy - sh.wy * sh.Z);
  room(ctx, t, api, glowK);
  // the spotlight that picks him out on "First is Denial"
  if (dim > 0) { const D = seat(40); ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(D.x, D.y - 120, 20, D.x, D.y - 120, 260); g.addColorStop(0, `rgba(255,190,120,${0.16 * dim})`); g.addColorStop(1, 'rgba(255,190,120,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(D.x - 40, -300); ctx.lineTo(D.x + 40, -300); ctx.lineTo(D.x + 150, D.y + 20); ctx.lineTo(D.x - 150, D.y + 20); ctx.fill();
    ctx.fillStyle = `rgba(255,190,120,${0.10 * dim})`; ctx.beginPath(); ctx.ellipse(D.x, D.y, 150, 30, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
  const items = STAGES.slice(1).map(st => ({ y: seat(st.theta).y, f: () => silhouette(ctx, st, t, api, dim) }));
  items.push({ y: 405, f: () => rack(ctx, t, api, glowK) }); items.push({ y: seat(40).y, f: () => denial(ctx, t, api) });
  items.sort((a, b) => a.y - b.y).forEach(i => i.f());
  ctx.restore();
  api.vignette(ctx, 0.5);
  ledger(ctx, t, api);
  api.subtitles(ctx, t);
}
