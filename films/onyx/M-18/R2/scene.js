// films/onyx/M-18/R2/scene.js — M-18 R2 "Define this" · SCION 61 Matter — Material Affordance Chain (lead) · SCION 33 Contact and Reach (support)
// Everything is drawn here in ink and flat colour (no figure pages exist for this film). One bog, one camera.
// THE INTERPRETER wades thigh-deep, presses a handprint into the mud, pats a lump into a block, shows her toolbelt, stakes out a site,
// pulls a red cube out of the mud ("Define this"). THE TAXONOMIST answers with five index cards clipped to a pole beside it.
// "Useless": a flick of the cube spatters two of his cards, which wet and curl. Then her answer runs as a program: drop, specialist,
// search, scan, filter, X1, and a hand that grasps the cube, pulls it from the mud and sets it on his dry plank, where it leaves a print.
// Native state (SCION 61): ledger.json = samples, actions, before/contact/after, sounds, drips; the functions below that read it:
//   dent() / holeState() / mudBlock() — before, contact and after states of the mud samples as functions of t
//   drips() / splash() / strands() — contact events; sfx.py reads the same ledger for the contact sounds
//   cardState() — dry vs wetted paper; cubeState() — where the cube is and how much mud it carries
// SCION 33: arm() solves a two-bone IK to the hand target; lean() counterbalances the torso; the cube follows the solved hand.
const INK = '#15120e', ORANGE = '#ff6b35';
const MUD = { far: '#33291e', near: '#47372a', dark: '#22190f', lite: '#73603f', pool: '#151614' };
const WL = 525;                                         // her waterline: the mud plane where her body enters it
const HOLE1 = [680, 522], SITE = [735, 540], PRESS = [905, 524], BLOCK = [1010, 520];
const PLANK = 440, POLE = 455, REST = [425, 418], S = 44;   // plank top, pole x, cube centre when set down, cube side
const CARD = { x: 462, y0: 150, dy: 46, w: 136, h: 38 }, WORDS = ['NOUN', 'PHYSICAL OBJECT', 'INANIMATE', 'RED', 'RECTANGULAR'];
const OBJ = [ { id: 'B1', kind: 'block', col: '#4f9a4a', x: 545, y: 548, s: 34, block: true },
  { id: 'Y1', kind: 'pyr', col: '#4a73c8', x: 607, y: 562, s: 38 }, { id: 'C1', kind: 'cube' }, { id: 'M2', kind: 'mud', x: 1010, y: 520, s: 50 },
  { id: 'S1', kind: 'ball', col: '#e0b83a', x: 1115, y: 528, s: 30 }, { id: 'B2', kind: 'block', col: '#3f66b8', x: 1195, y: 522, s: 36, block: true } ];
let LG, C = {}, BG, API, DR = [];

export async function setup(api) {
  API = api; LG = await api.json('ledger.json');
  for (const [k, [li, off]] of Object.entries(LG.cues)) C[k] = api.lineAt(li).t0 + off;
  C.L5end = api.lineAt(5).t1; C.L13 = api.lineAt(13).t0;
  const d = LG.drips; DR = [...d.after_snap.map(o => C.snap + o), ...d.after_flick.map(o => C.flick + o), ...d.after_snap2.map(o => C.snap2 + o)];
  BG = background(api);
}

// ---------------------------------------------------------------- the clock-driven state ----------------------------------------------------------------
const bodyX = t => API.key(t, [[0, 905], [C.wadeEnd, 820, API.ease.out], [C.carry0, 820], [C.carry1, 655, API.ease.inOut], [C.end, 672]]);
const wading = t => API.pulse(t, 0, C.wadeEnd, 0.4) + API.pulse(t, C.carry0, C.carry1, 0.25);
const bob = t => Math.sin(t * 6.2) * 3 * wading(t) + Math.sin(t * 1.3) * 1.2;

function handKeysL() {
  return [[C.wadeEnd, [750, 455]], [C.site - 0.5, [748, 452]], [C.site, [690, 392]], [C.site + 1.1, [700, 402]], [C.L5 - 0.1, [720, 425]],
    [C.L5 + 0.4, [640, 332]], [C.burns, [648, 336]], [C.L5end + 0.1, [700, 400]], [C.label - 0.35, [705, 330]], [C.label, [680, 352], API.ease.back],
    [C.label + 0.6, [700, 362]], [C.program, [705, 385]], [C.run - 0.18, [690, 470]], [C.run, [690, 542], API.ease.in], [C.run + 0.45, [655, 548]],
    [C.run + 1.0, [708, 546]], [C.grasp - 0.12, [680, 546]], [C.grasp, [680, 546]], [C.snap, [683, 452], API.ease.in], [C.up, [660, 362], API.ease.out],
    [C.define + 0.35, [645, 300]], [C.flick - 0.12, [656, 284]], [C.flick + 0.12, [612, 314], API.ease.in], [C.flick + 0.45, [650, 305]],
    [C.data + 0.4, [664, 318]], [C.here + 0.3, [700, 382]], [C.drop - 0.15, [735, 440]], [C.drop, [735, 445]], [C.drop + 0.6, [762, 468]],
    [C.found, [762, 468]], [C.found + 0.38, [735, 522]], [C.grab2, [735, 522]], [C.snap2, [735, 448], API.ease.in], [C.carry0, [722, 440]],
    [C.carry0 + 0.75, [545, 398]], [C.set - 0.1, [425, 402]], [C.set, [425, 404]], [C.set + 0.25, [425, 404]], [C.set + 0.9, [560, 432]], [C.end + 1, [578, 440]]];
}
function handKeysR() {
  const bt = blockH(C.pat1 + 0.01);
  return [[C.wadeEnd, [895, 452]], [C.press - 0.45, [905, 470]], [C.press, [905, 527], API.ease.in], [C.press + 0.3, [905, 534]], [C.pressUp, [905, 533]],
    [C.pressUp + 0.35, [915, 470]], [C.scoop - 0.4, [950, 480]], [C.scoop, [960, 534], API.ease.in], [C.scoop + 0.5, [985, 452]], [C.slap, [1008, 500], API.ease.in],
    [C.slap + 0.35, [1010, 464]], [C.pat1 - 0.2, [1010, 466]], [C.pat1, [1010, 520 - bt - 8], API.ease.in], [C.pat1 + 0.3, [1012, 466]],
    [C.pat2, [1010, 520 - bt - 6], API.ease.in], [C.pat2 + 0.3, [1008, 466]], [C.pat3, [1010, 520 - bt - 4], API.ease.in], [C.pat3 + 0.35, [990, 465]],
    [C.toolbelt - 0.4, [900, 460]], [C.toolbelt, [862, 470]], [C.subr - 0.35, [830, 470]], [C.subr, [787, 492]], [C.spec - 0.3, [805, 474]], [C.spec, [826, 492]],
    [C.point - 0.3, [845, 476]], [C.point, [858, 492]], [C.point + 0.5, [880, 470]], [C.site - 0.4, [890, 450]], [C.site, [968, 380]], [C.site + 1.1, [955, 392]],
    [C.L5, [890, 468]], [C.program - 0.2, [885, 452]], [C.program + 0.15, [912, 398], API.ease.back], [C.run + 0.3, [892, 440]], [C.grasp, [882, 466]],
    [C.ng - 0.35, [835, 476]], [C.ng, [826, 492]], [C.ng + 0.55, [895, 392]], [C.found, [898, 392]], [C.found + 0.55, [862, 470]], [C.carry0, [880, 455]]];
}
const contactL = () => [[C.run - 0.08, C.snap + 0.02, HOLE1[1]], [C.found + 0.25, C.snap2 + 0.02, SITE[1]]];
const contactR = () => [[C.press - 0.06, C.pressUp + 0.28, PRESS[1]], [C.scoop - 0.12, C.scoop + 0.3, 528]];

function target(side, t) {
  const bx = bodyX(t), by = bob(t);
  if (t < C.wadeEnd) return side < 0 ? [bx - 70 + 6 * Math.sin(t * 6.2), 455 + by] : [bx + 75 - 6 * Math.sin(t * 6.2), 452 + by];
  if (side > 0 && t > C.carry0) return [bx + 62, 456 + by];
  const k = side < 0 ? handKeysL() : handKeysR(); const p = API.key(t, k);
  return [p[0] + 2 * API.noise(t * 0.7, side + 3), p[1] + 2 * API.noise(t * 0.6, side + 7)];
}
// SCION 33: the torso counterbalances what the hands reach for
function lean(t) {
  const bx = bodyX(t), L = target(-1, t), R = target(1, t);
  const dl = Math.hypot(L[0] - (bx - 42), L[1] - 357), dr = Math.hypot(R[0] - (bx + 40), R[1] - 357);
  return -0.32 * API.clamp((dl - 140) / 70) * (L[0] < bx ? 1 : -1) + 0.22 * API.clamp((dr - 140) / 70) * (R[0] > bx ? 1 : -1) + 0.02 * Math.sin(t * 0.9);
}
const rot = (a, x, y) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
function body(t) {
  const bx = bodyX(t), by = WL + bob(t), a = lean(t), P = (x, y) => { const r = rot(a, x, y); return [bx + r[0], by + r[1]]; };
  const sL = P(-42, -168), sR = P(40, -168), L = target(-1, t), R = target(1, t);
  const ikL = API.ik(sL[0], sL[1], L[0], L[1], 90, 86, 1), ikR = API.ik(sR[0], sR[1], R[0], R[1], 90, 86, -1);
  return { bx, by, a, P, sL, sR, L: ikL, R: ikR };
}

// the cube: buried → rising in her hand → held → dropped into the drop site → pulled again → set on the plank
function cubeState(t, B) {
  const hl = [B.L.hx, B.L.hy + 14];
  if (t < C.grasp) return null;
  if (t < C.snap) return { x: hl[0], y: hl[1], clip: HOLE1[1], mud: 0.75, held: true };
  if (t < C.drop) return { x: hl[0], y: hl[1], mud: API.lerp(0.75, 0.58, API.span(t, C.snap, C.flick)) - 0.12 * API.span(t, C.flick, C.flick + 0.15), held: true };
  const fall = API.span(t, C.drop, C.drop + 0.22, API.ease.in), land = C.drop + 0.22;
  if (t < C.grab2) { const y0 = 459, y = t < land ? API.lerp(y0, 536, fall) : 536 + 9 * Math.exp(-(t - land) * 5) * Math.sin((t - land) * 16);
    return { x: 735, y, clip: SITE[1], mud: t < land ? 0.46 : 0.88 }; }
  if (t < C.set) return { x: hl[0], y: hl[1], clip: t < C.snap2 ? SITE[1] : null, mud: 0.88, held: true };
  return { x: REST[0], y: REST[1], mud: 0.88, rest: true };
}

// ---------------------------------------------------------------- frame ----------------------------------------------------------------
export function draw(ctx, t, api) {
  const { key, ease } = api;
  const cam = key(t, [[0, [640, 360, 1]], [C.belt, [690, 368, 1.05]], [C.toolbelt - 0.2, [828, 466, 2.0], ease.inOut], [C.camOut, [834, 462, 2.06]],
    [C.camOut + 0.85, [640, 360, 1], ease.inOut], [C.L5, [640, 360, 1]], [C.L5 + 0.9, [600, 362, 1.06]], [C.run, [610, 362, 1.06]], [C.grasp, [640, 366, 1.1]],
    [C.easy, [600, 362, 1.08]], [C.data, [630, 362, 1.05]], [C.ng, [640, 360, 1]], [C.set - 0.3, [640, 360, 1]], [C.end + 0.8, [560, 372, 1.18]]]);
  const z = cam[2], cx = api.clamp(cam[0], 640 / z, 1280 - 640 / z), cy = api.clamp(cam[1], 360 / z, 720 - 360 / z);
  const B = body(t), CB = cubeState(t, B);
  ctx.save(); ctx.translate(640, 360); ctx.scale(z, z); ctx.translate(-cx, -cy);
  ctx.drawImage(BG, 0, 0);
  sky(ctx, t); fire(ctx, t); stakes(ctx, t);
  platform(ctx, t, CB); taxonomist(ctx, t); pole(ctx, t);
  mudMarks(ctx, t, B);
  for (const o of OBJ) if (o.kind !== 'cube' && o.y < 535) prop(ctx, o, t);
  interpreter(ctx, t, B);
  for (const o of OBJ) if (o.kind !== 'cube' && o.y >= 535) prop(ctx, o, t);
  siteMarks(ctx, t);
  if (CB && !CB.held) cube(ctx, CB, t);
  strands(ctx, t, B, CB);
  arms(ctx, t, B);
  if (CB) handOver(ctx, t, B);
  flickBlobs(ctx, t); drips(ctx, t, B); search(ctx, t, B, CB);
  beltTags(ctx, t, B);
  ctx.restore();
  api.vignette(ctx, 0.42);
  nameCards(ctx, t, api); panel(ctx, t, api);
}

// ---------------------------------------------------------------- background (built once) ----------------------------------------------------------------
function background(api) {
  const c = document.createElement('canvas'); c.width = 1280; c.height = 720; const g = c.getContext('2d'), R = api.rand(1818);
  let gr = g.createLinearGradient(0, 0, 0, 335); gr.addColorStop(0, '#0d0f0e'); gr.addColorStop(0.7, '#1f241f'); gr.addColorStop(1, '#3a3d31');
  g.fillStyle = gr; g.fillRect(0, 0, 1280, 340);
  // far treeline
  g.fillStyle = '#171b16'; g.beginPath(); g.moveTo(0, 336); for (let x = 0; x <= 1280; x += 16) g.lineTo(x, 318 - 14 * Math.abs(api.noise(x / 70, 2)) - 10 * R()); g.lineTo(1280, 340); g.closePath(); g.fill();
  g.strokeStyle = '#121512'; g.lineCap = 'round';
  for (const [x, h, s] of [[300, 120, 1], [560, 90, -1], [1180, 140, 1], [1010, 75, -1], [690, 60, 1]]) {   // dead trees
    g.lineWidth = 6; g.beginPath(); g.moveTo(x, 330); g.quadraticCurveTo(x + 8 * s, 330 - h / 2, x + 3 * s, 330 - h); g.stroke(); g.lineWidth = 3;
    for (let k = 0; k < 4; k++) { const y = 330 - h * (0.45 + 0.13 * k); g.beginPath(); g.moveTo(x + 4 * s, y); g.lineTo(x + (k % 2 ? 26 : -24) * s, y - 22 - 6 * k); g.stroke(); }
  }
  // the far building (his library), burns later
  g.fillStyle = '#1b1e1a'; g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(62, 334); g.lineTo(62, 300); g.lineTo(102, 280); g.lineTo(142, 300); g.lineTo(142, 334); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#2b2a22'; for (let i = 0; i < 3; i++) g.fillRect(72 + i * 22, 308, 10, 14);
  // the mud plane
  gr = g.createLinearGradient(0, 334, 0, 720); gr.addColorStop(0, '#2c261c'); gr.addColorStop(0.35, MUD.far); gr.addColorStop(1, MUD.near);
  g.fillStyle = gr; g.fillRect(0, 334, 1280, 386);
  g.strokeStyle = 'rgba(15,12,8,.55)';
  for (let i = 0; i < 520; i++) { const y = 338 + Math.pow(R(), 1.6) * 382, x = R() * 1300 - 10, w = 6 + (y - 334) * 0.09 * (0.5 + R()); g.lineWidth = 0.8 + (y - 334) / 240; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y + (R() - 0.5)); g.stroke(); }
  for (let i = 0; i < 140; i++) { const y = 340 + Math.pow(R(), 1.3) * 380, x = R() * 1280, w = 10 + (y - 334) * 0.14 * R(); g.strokeStyle = `rgba(150,140,110,${0.08 + 0.1 * R()})`; g.lineWidth = 1 + (y - 334) / 300; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y); g.stroke(); }
  // reeds
  g.strokeStyle = '#1d2216'; for (const [x0, n] of [[20, 14], [1225, 16], [612, 6]]) for (let k = 0; k < n; k++) { const x = x0 + R() * 50, y = 400 + R() * 40, h = 30 + R() * 50; g.lineWidth = 1.5 + R(); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 4, y - h / 2, x + 10 * (R() - 0.3), y - h); g.stroke(); }
  // mist band
  for (let i = 0; i < 4; i++) { const y = 300 + i * 14; const m = g.createLinearGradient(0, y - 12, 0, y + 12); m.addColorStop(0, 'rgba(160,165,150,0)'); m.addColorStop(0.5, `rgba(160,165,150,${0.06 + 0.02 * i})`); m.addColorStop(1, 'rgba(160,165,150,0)'); g.fillStyle = m; g.fillRect(0, y - 12, 1280, 24); }
  return c;
}
function sky(ctx, t) {   // drifting mist so the frame is never quite still
  ctx.save(); for (let i = 0; i < 3; i++) { const x = ((t * (8 + 4 * i) + i * 500) % 1700) - 300, y = 322 + i * 11; const g = ctx.createRadialGradient(x, y, 0, x, y, 220);
    g.addColorStop(0, 'rgba(170,175,160,.10)'); g.addColorStop(1, 'rgba(170,175,160,0)'); ctx.fillStyle = g; ctx.fillRect(x - 220, y - 40, 440, 80); } ctx.restore();
}
function fire(ctx, t) {   // "while the building burns": flames from the far building, dying to embers
  const { span, noise } = API, on = span(t, C.burns - 0.25, C.burns + 0.35) * (1 - 0.8 * span(t, C.burns + 5, C.burns + 9));
  if (on <= 0.01) return; ctx.save();
  const g = ctx.createRadialGradient(102, 300, 4, 102, 300, 90); g.addColorStop(0, `rgba(255,120,40,${0.35 * on})`); g.addColorStop(1, 'rgba(255,107,53,0)'); ctx.fillStyle = g; ctx.fillRect(10, 210, 190, 130);
  for (let k = 0; k < 7; k++) { const x = 66 + k * 12, h = on * (24 + 20 * Math.abs(noise(t * 3 + k * 1.7, k))); ctx.fillStyle = k % 2 ? '#ff8a3a' : '#ffc15a'; ctx.strokeStyle = INK; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(x - 7, 300 - (k === 3 ? 18 : 6)); ctx.quadraticCurveTo(x - 4 + 4 * noise(t * 5 + k, 3), 300 - h * 0.6, x + 2 * noise(t * 4 + k), 300 - h); ctx.quadraticCurveTo(x + 6, 300 - h * 0.5, x + 7, 300 - 6); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  ctx.fillStyle = `rgba(30,28,26,${0.55 * on})`; for (let k = 0; k < 5; k++) { const u = ((t - C.burns) * 0.35 + k / 5) % 1; ctx.beginPath(); ctx.arc(100 + 30 * u + 6 * noise(t + k), 270 - 120 * u, 10 + 22 * u, 0, 7); ctx.fill(); }
  ctx.restore();
}
function stakes(ctx, t) {   // "the world is a construction site": survey stakes rise out of the bog, strung with orange line
  const { span, ease } = API, P = [[540, 418], [700, 404], [1050, 408], [1215, 422]];
  const h = P.map((_, i) => span(t, C.site + 0.12 * i, C.site + 0.12 * i + 0.35, ease.back));
  if (h[0] <= 0.01) return; ctx.save(); ctx.lineCap = 'round';
  ctx.strokeStyle = ORANGE; ctx.lineWidth = 1.4; ctx.globalAlpha = 0.85;
  for (let i = 0; i < 3; i++) { const s = span(t, C.site + 0.3 + 0.15 * i, C.site + 0.6 + 0.15 * i); if (s <= 0.01) continue; const [x0, y0] = P[i], [x1, y1] = P[i + 1];
    ctx.beginPath(); ctx.moveTo(x0, y0 - 34 * h[i]); ctx.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 - 26, x0 + (x1 - x0) * s, y0 + (y1 - y0) * s - 34 * h[i + 1]); ctx.stroke(); }
  ctx.globalAlpha = 1;
  P.forEach(([x, y], i) => { const hh = 40 * h[i]; if (hh <= 0.5) return; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - hh); ctx.stroke();
    ctx.strokeStyle = '#b89464'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - hh); ctx.stroke();
    ctx.fillStyle = ORANGE; ctx.beginPath(); ctx.moveTo(x, y - hh); ctx.lineTo(x + 14 + 2 * Math.sin(t * 4 + i), y - hh + 4); ctx.lineTo(x, y - hh + 9); ctx.fill();
    ctx.fillStyle = 'rgba(20,15,10,.6)'; ctx.beginPath(); ctx.ellipse(x, y, 7, 2, 0, 0, 7); ctx.fill(); });
  ctx.restore();
}

// ---------------------------------------------------------------- the platform, THE TAXONOMIST, his pole of cards ----------------------------------------------------------------
function platform(ctx, t, CB) {
  ctx.save(); ctx.lineJoin = 'round';
  for (const x of [70, 245, 440]) { ctx.fillStyle = '#4a3825'; ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.fillRect(x - 7, 450, 14, 46); ctx.strokeRect(x - 7, 450, 14, 46); ctx.fillStyle = MUD.dark; ctx.beginPath(); ctx.ellipse(x, 496, 14, 4, 0, 0, 7); ctx.fill(); }
  ctx.fillStyle = '#8b6c45'; ctx.fillRect(36, 430, 440, 12); ctx.fillStyle = '#6a5034'; ctx.fillRect(36, 442, 440, 14);
  ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.strokeRect(36, 430, 440, 26); ctx.beginPath(); ctx.moveTo(36, 442); ctx.lineTo(476, 442); ctx.stroke();
  ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(21,18,14,.6)'; for (const x of [120, 205, 300, 390]) { ctx.beginPath(); ctx.moveTo(x, 430); ctx.lineTo(x - 3, 442); ctx.stroke(); }
  for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo(44 + i * 48, 435 + (i % 3)); ctx.lineTo(70 + i * 48, 435 + (i % 3)); ctx.stroke(); }
  // residue on the dry wood: drip spots and the cube's wet print (SCION 61: the plank keeps what touched it)
  ctx.fillStyle = 'rgba(40,28,16,.85)';
  for (const d of dripList(t)) if (d.land <= t && d.onPlank) { ctx.beginPath(); ctx.ellipse(d.x, PLANK + 5, 4 + 2 * API.span(t, d.land, d.land + 0.4), 1.6, 0, 0, 7); ctx.fill(); }
  if (CB && CB.rest) { const s = API.span(t, C.set, C.set + 1.4, API.ease.out); ctx.fillStyle = `rgba(48,34,20,${0.9})`; ctx.beginPath(); ctx.ellipse(REST[0] + 4, PLANK + 6, 30 + 14 * s, 5 + 2.5 * s, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(25,17,9,.9)'; ctx.lineWidth = 1.4; ctx.stroke(); ctx.fillStyle = 'rgba(48,34,20,.9)'; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.ellipse(REST[0] - 30 + k * 22 + 8 * s, PLANK + 7 + (k % 2) * 2, 3 + 3 * s, 1.5, 0, 0, 7); ctx.fill(); } }
  ctx.restore();
}
function taxonomist(ctx, t) {
  const { span, key, ease, pulse, env } = { ...API, env: s => API.env('THE TAXONOMIST', s) };
  const col = API.colour('THE TAXONOMIST'), talk = env(t), x0 = 230;
  const startle = span(t, C.set, C.set + 0.25) * (1 - span(t, C.set + 0.8, C.set + 1.6)), breathe = Math.sin(t * 1.6) * 1.2;
  const a = -0.07 * startle + 0.012 * Math.sin(t * 0.8), headTurn = 0.04 * pulse(t, C.easy, C.k5 + 1.0, 0.3);
  ctx.save(); ctx.translate(x0, PLANK - 2); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  // legs
  ctx.fillStyle = '#26262c'; ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
  for (const lx of [-13, 11]) { ctx.beginPath(); ctx.rect(lx - 8, -76, 16, 74); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#0f0f10'; ctx.beginPath(); ctx.ellipse(lx + 4, -2, 13, 5, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#26262c'; }
  ctx.rotate(a); ctx.translate(0, breathe * 0.3);
  // coat
  ctx.fillStyle = '#2f6d98'; ctx.beginPath(); ctx.moveTo(-30, -70); ctx.lineTo(-34, -172); ctx.quadraticCurveTo(0, -186, 34, -172); ctx.lineTo(30, -70); ctx.quadraticCurveTo(0, -62, -30, -70); ctx.fill(); ctx.stroke();
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-6, -172); ctx.lineTo(6, -172); ctx.lineTo(4, -80); ctx.lineTo(-4, -80); ctx.fill();
  ctx.fillStyle = '#e9e3d4'; ctx.beginPath(); ctx.moveTo(-9, -176); ctx.lineTo(9, -176); ctx.lineTo(0, -160); ctx.fill(); ctx.fillStyle = '#1a1a1e'; ctx.fillRect(-6, -174, 12, 5);
  // head (profile facing right, toward her)
  ctx.save(); ctx.translate(2, -205); ctx.rotate(headTurn);
  ctx.fillStyle = '#e2b48c'; ctx.beginPath(); ctx.arc(0, 0, 25, 0, 7); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(23, -4); ctx.lineTo(31, 5); ctx.lineTo(23, 8); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#9a9a9a'; ctx.beginPath(); ctx.moveTo(-26, 2); ctx.quadraticCurveTo(-28, -28, 2, -27); ctx.quadraticCurveTo(22, -26, 24, -12); ctx.lineTo(-4, -16); ctx.quadraticCurveTo(-14, -8, -18, 6); ctx.closePath(); ctx.fill(); ctx.stroke();
  const gl = key(t, [[C.easy - 0.05, 0], [C.easy + 0.22, -5], [C.easy + 0.6, -5], [C.easy + 0.85, 0]]);
  ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.fillStyle = 'rgba(200,230,255,.35)'; ctx.beginPath(); ctx.arc(13, -2 + gl, 7, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(6, -3 + gl); ctx.lineTo(-8, -6); ctx.stroke();
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(15, -2, 1.8, 0, 7); ctx.fill();
  const m = 1 + 7 * talk; ctx.fillStyle = '#4a1a16'; ctx.beginPath(); ctx.ellipse(16, 14, 6, m / 2, 0, 0, 7); ctx.fill(); ctx.lineWidth = 1.5; ctx.stroke();
  ctx.restore();
  // card stack in the far hand; the near arm flicks one card per word
  const rest = [32, -110], hand = key(t, [[0, rest], [C.easy - 0.05, rest], [C.easy + 0.22, [12, -205]], [C.easy + 0.6, [12, -205]], [C.easy + 0.85, rest],
    ...[C.label, C.k1, C.k2, C.k3, C.k4, C.k5].flatMap(c => [[c - 0.15, rest], [c + 0.05, [74, -150], ease.out], [c + 0.35, rest]])]);
  ctx.fillStyle = '#f2eee2'; ctx.lineWidth = 1.5; for (let k = 0; k < 6; k++) { ctx.save(); ctx.translate(26 + k * 0.6, -112 - k * 1.6); ctx.rotate(-0.15); ctx.fillRect(-16, -10, 32, 20); ctx.strokeRect(-16, -10, 32, 20); ctx.restore(); }
  const riffle = API.pulse(t, C.L5 - 0.2, C.L5end + 0.2, 0.2); if (riffle > 0) { const ph = ((t - C.L5) / 0.42) % 1; ctx.save(); ctx.translate(26, -122); ctx.rotate(-0.15); ctx.scale(1, Math.cos(ph * Math.PI)); ctx.fillStyle = ph < 0.5 ? '#f2eee2' : '#d8e8f2'; ctx.fillRect(-16, -10, 32, 20); ctx.strokeRect(-16, -10, 32, 20); ctx.restore(); }
  ctx.strokeStyle = INK; ctx.lineWidth = 2.5; const sh = [22, -165], ik = API.ik(sh[0], sh[1], hand[0], hand[1], 46, 46, -1);
  ctx.strokeStyle = INK; ctx.lineWidth = 13; ctx.beginPath(); ctx.moveTo(sh[0], sh[1]); ctx.lineTo(ik.ex, ik.ey); ctx.lineTo(ik.hx, ik.hy); ctx.stroke();
  ctx.strokeStyle = '#2f6d98'; ctx.lineWidth = 9; ctx.stroke();
  ctx.fillStyle = '#e2b48c'; ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(ik.hx, ik.hy, 6.5, 0, 7); ctx.fill(); ctx.stroke();
  ctx.restore();
  const tag = API.pulse(t, C.L5 - 0.1, C.L5end + 0.4, 0.3);
  if (tag > 0) API.text(ctx, 'THE TAXONOMIST', x0, PLANK - 262, { font: 'JetBrains Mono', size: 12, weight: 700, color: col, align: 'center', alpha: tag });
}
// world position of a card's pin and its dry/wet state
function cardState(k, t) {
  const cue = [C.k1, C.k2, C.k3, C.k4, C.k5][k], fly = API.span(t, cue - 0.1, cue + 0.28, API.ease.out);
  const px = CARD.x, py = CARD.y0 + k * CARD.dy, hx = 230 + 74 * Math.cos(-0.07), hy = PLANK - 2 - 150;
  const wet = (k === 3 || k === 4) ? API.span(t, C.splat, C.splat + 1.6, API.ease.out) : 0;
  return { fly, x: API.lerp(hx, px, fly), y: API.lerp(hy, py, fly) - 60 * Math.sin(fly * Math.PI), spin: (1 - fly) * (k % 2 ? 2.4 : -2.2), wet,
    droop: wet * (k === 3 ? 0.26 : 0.38) + 0.03 * Math.sin(t * 1.7 + k) * fly, dim: 0.3 * API.span(t, C.data, C.data + 0.6), hit: [[38, 22], [92, 18]][k - 3] };
}
function pole(ctx, t) {
  const { span, ease } = API; ctx.save(); ctx.lineCap = 'round';
  ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(POLE, PLANK); ctx.lineTo(POLE, 90); ctx.stroke(); ctx.strokeStyle = '#7a5d3c'; ctx.lineWidth = 4; ctx.stroke();
  const wordOn = span(t, C.word - 0.1, C.word + 0.35, ease.back); ctx.restore();
  if (wordOn > 0) {   // K0: the word, then the label stuck on it
    ctx.save(); ctx.translate(POLE + 6, 100); ctx.rotate(0.02 * Math.sin(t * 1.4)); ctx.globalAlpha = Math.min(1, wordOn);
    ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-6, -6); ctx.lineTo(4, 4); ctx.stroke();
    ctx.fillStyle = '#efe6cf'; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(0, 0, CARD.w, 34 * wordOn, 3); ctx.fill(); ctx.stroke();
    API.text(ctx, '“red cube”', CARD.w / 2 - 10, 24, { font: 'Merriweather', style: 'italic', size: 17, color: '#231d16', align: 'center' });
    const lab = span(t, C.label - 0.12, C.label + 0.1, ease.in);
    if (lab > 0) { const lx = API.lerp(-180, CARD.w - 30, lab), ly = API.lerp(200, 6, lab); ctx.save(); ctx.translate(lx, ly); ctx.rotate((1 - lab) * 3);
      ctx.fillStyle = API.colour('THE TAXONOMIST'); ctx.fillRect(0, 0, 26, 22); ctx.strokeRect(0, 0, 26, 22); API.text(ctx, 'N.', 13, 16, { font: 'JetBrains Mono', size: 12, weight: 700, color: '#0d1a24', align: 'center' }); ctx.restore(); }
    ctx.restore();
  }
  for (let k = 0; k < 5; k++) { const s = cardState(k, t); if (s.fly <= 0) continue; card(ctx, s, WORDS[k], t, k); }
  // the string the cards are clipped to
  const n = [C.k1, C.k2, C.k3, C.k4, C.k5].filter(c => t > c + 0.28).length;
  if (n) { ctx.strokeStyle = 'rgba(230,225,210,.6)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(POLE + 2, 134); ctx.lineTo(POLE + 2, CARD.y0 + (n - 1) * CARD.dy + 4); ctx.stroke(); }
}
function card(ctx, s, word, t, k) {
  ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.spin + s.droop);
  const w = CARD.w, h = CARD.h, curl = 14 * s.wet;
  ctx.fillStyle = '#f3efe3'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(w, 0); ctx.quadraticCurveTo(w + curl * 0.2, h * 0.5, w - curl, h + curl * 0.4); ctx.quadraticCurveTo(w * 0.5, h + curl * 1.1, 0, h); ctx.closePath(); ctx.fill();
  ctx.save(); ctx.clip();
  ctx.strokeStyle = 'rgba(111,195,255,.55)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, 9); ctx.lineTo(w, 9); ctx.stroke();
  API.text(ctx, word, 8, 29, { font: 'JetBrains Mono', size: word.length > 11 ? 12 : 14, weight: 700, color: '#1c2a36' });
  if (s.wet > 0) { const [hx, hy] = s.hit, r = 4 + 15 * s.wet;   // the stain spreads into the paper; its edge is darker (a tide line)
    const blob = () => { ctx.beginPath(); for (let i = 0; i <= 16; i++) { const a = i / 16 * Math.PI * 2, rr = r * (1 + 0.18 * Math.sin(a * 3 + k) + 0.1 * Math.sin(a * 5)); ctx.lineTo(hx + Math.cos(a) * rr * 1.3, hy + Math.sin(a) * rr * 0.8); } ctx.closePath(); };
    ctx.fillStyle = 'rgba(120,96,66,.45)'; blob(); ctx.fill(); ctx.strokeStyle = 'rgba(78,56,32,.8)'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = 'rgba(64,46,28,.92)'; ctx.beginPath(); ctx.ellipse(hx, hy, 6, 4, 0.3, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(hx + 7, hy + 4, 2.5, 2, 0, 0, 7); ctx.fill(); }
  if (s.dim > 0) { ctx.fillStyle = `rgba(18,18,20,${s.dim})`; ctx.fillRect(-10, -10, w + 20, h + 30); }
  ctx.restore();
  ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(w, 0); ctx.quadraticCurveTo(w + curl * 0.2, h * 0.5, w - curl, h + curl * 0.4); ctx.quadraticCurveTo(w * 0.5, h + curl * 1.1, 0, h); ctx.closePath(); ctx.stroke();
  if (s.fly >= 1) { ctx.fillStyle = '#9aa0a6'; ctx.fillRect(-4, -3, 10, 7); ctx.strokeRect(-4, -3, 10, 7); }
  ctx.restore();
}

// ---------------------------------------------------------------- the mud: dents, holes, the block, the bulge ----------------------------------------------------------------
function dent(t) {   // A01: 0 before the press, grows while pressed, 1 at lift, slumps back to 0.7 and holds
  if (t < C.press) return 0; if (t < C.pressUp) return API.span(t, C.press, C.press + 0.3, API.ease.out) * (0.85 + 0.15 * API.span(t, C.press + 0.3, C.pressUp));
  return 0.7 + 0.3 * Math.exp(-(t - C.pressUp) / 1.1);
}
function holeState(t, t0, t1) {   // a hole opens as the cube leaves; it partly refills, then a pool of water stands in it
  if (t < t0) return null; const open = API.span(t, t0, t1, API.ease.out), since = Math.max(0, t - t1);
  return { open, depth: 0.42 + 0.58 * Math.exp(-since / 2.2), pool: API.clamp(since / 3) };
}
function blockH(t) { if (t < C.slap) return 0; const pats = [C.pat1, C.pat2, C.pat3].filter(p => t > p).length; return 30 - 3 * pats - 5 * API.clamp((t - C.pat3) / 14) * (t > C.pat3); }
function mudBlock(t) {   // A02: lump → patted block → slow slump
  if (t < C.slap - 0.02) return null; const sq = [C.pat1, C.pat2, C.pat3].reduce((a, p) => a + 0.33 * API.span(t, p - 0.03, p + 0.08), 0);
  const slump = API.clamp((t - C.pat3) / 14) * (t > C.pat3), land = API.span(t, C.slap - 0.02, C.slap + 0.12, API.ease.out);
  return { h: blockH(t) * land, w: 44 + 6 * sq + 4 * slump, sq: sq * (1 - 0.35 * slump) };
}
function hole(ctx, x, y, H, rx) {
  if (!H) return; const r = rx * H.open;
  ctx.save(); ctx.fillStyle = MUD.lite; ctx.globalAlpha = 0.7; ctx.beginPath(); ctx.ellipse(x, y + 1, r * 1.25, r * 0.36, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
  ctx.fillStyle = `rgba(16,11,7,${0.55 + 0.4 * H.depth})`; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.27, 0, 0, 7); ctx.fill();
  if (H.pool > 0) { ctx.fillStyle = `rgba(28,34,32,${0.8 * H.pool})`; ctx.beginPath(); ctx.ellipse(x, y + 1, r * 0.8, r * 0.2, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = `rgba(200,205,190,${0.35 * H.pool})`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(x - r * 0.2, y - 1, r * 0.35, r * 0.06, 0, 0, 7); ctx.stroke(); }
  ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.27, 0, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke(); ctx.restore();
}
function mudMarks(ctx, t, B) {
  const { span, pulse } = API;
  // A01 handprint
  const d = dent(t); if (d > 0) { const [x, y] = PRESS; ctx.save(); ctx.fillStyle = MUD.lite; ctx.globalAlpha = 0.6; ctx.beginPath(); ctx.ellipse(x, y + 1, 30, 9, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
    ctx.fillStyle = `rgba(18,12,7,${0.25 + 0.6 * d})`; ctx.beginPath(); ctx.ellipse(x, y + 2, 17, 6, 0, 0, 7); ctx.fill();
    for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.ellipse(x - 12 + k * 8, y - 6 - (k === 1 || k === 2 ? 2 : 0), 3, 5.5, 0.1 * (k - 1.5), 0, 7); ctx.fill(); }
    ctx.beginPath(); ctx.ellipse(x + 19, y + 1, 6, 3, 0.5, 0, 7); ctx.fill(); ctx.restore(); }
  // A05 hole H1, A10 hole H2
  hole(ctx, HOLE1[0], HOLE1[1], holeState(t, C.grasp + 0.1, C.snap), 30);
  // A04 the bulge over a groping hand, and the wrist collar
  const grope = pulse(t, C.run + 0.05, C.grasp + 0.1, 0.15); if (grope > 0) { const hx = B.L.hx; ctx.save(); ctx.strokeStyle = `rgba(130,110,80,${0.7 * grope})`; ctx.lineWidth = 2;
    for (let k = 0; k < 2; k++) { const u = ((t * 1.6 + k * 0.5) % 1); ctx.globalAlpha = (1 - u) * grope; ctx.beginPath(); ctx.ellipse(hx, HOLE1[1] + 2, 14 + 30 * u, 4 + 7 * u, 0, 0, 7); ctx.stroke(); }
    ctx.globalAlpha = grope; ctx.fillStyle = MUD.lite; ctx.beginPath(); ctx.ellipse(hx, HOLE1[1] - 2, 20, 6, 0, Math.PI, 0); ctx.fill(); ctx.restore(); }
  // ripples around her waist when she moves
  const w = wading(t); ctx.save(); ctx.strokeStyle = 'rgba(140,120,90,.5)'; ctx.lineWidth = 1.5;
  for (let k = 0; k < 3; k++) { const u = ((t * 0.9 + k / 3) % 1), a = (0.25 + 0.75 * w) * (1 - u); ctx.globalAlpha = a; ctx.beginPath(); ctx.ellipse(B.bx, WL + 2, 64 + 70 * u, 9 + 10 * u, 0, 0, 7); ctx.stroke(); }
  ctx.restore();
  // drip rings on mud
  for (const dd of dripList(t)) if (!dd.onPlank && t > dd.land && t < dd.land + 0.45) { const u = (t - dd.land) / 0.45; ctx.save(); ctx.strokeStyle = `rgba(150,130,95,${0.8 * (1 - u)})`; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(dd.x, dd.ly, 3 + 14 * u, 1 + 3.5 * u, 0, 0, 7); ctx.stroke(); ctx.restore(); }
}
function siteMarks(ctx, t) {   // the drop site: splash, the crater around the sunk cube, then hole H2
  const land = C.drop + 0.22; if (t < land) return; const [x, y] = SITE, u = API.span(t, land, land + 0.9);
  ctx.save(); if (u < 1) { ctx.strokeStyle = `rgba(160,140,100,${0.85 * (1 - u)})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y + 2, 30 + 70 * u, 7 + 15 * u, 0, 0, 7); ctx.stroke(); }
  if (t < C.grab2 + 0.2) { ctx.fillStyle = MUD.lite; ctx.globalAlpha = 0.8; ctx.beginPath(); ctx.ellipse(x, y + 3, 40, 9, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1; ctx.fillStyle = MUD.dark; ctx.beginPath(); ctx.ellipse(x, y + 1, 31, 6, 0, 0, 7); ctx.fill(); }
  ctx.restore();
  hole(ctx, x, y, holeState(t, C.grab2 + 0.1, C.snap2), 32);
  if (t < land + 0.8) { ctx.save(); ctx.fillStyle = MUD.lite; ctx.strokeStyle = INK; ctx.lineWidth = 1;   // droplets thrown up by the drop
    for (let k = 0; k < 9; k++) { const tt = t - land, vx = (k - 4) * 38, vy = -190 - 40 * (k % 3), px = x + vx * tt, py = y + vy * tt + 0.5 * 1500 * tt * tt; if (py > y + 4) continue; ctx.beginPath(); ctx.arc(px, py, 3.2, 0, 7); ctx.fill(); ctx.stroke(); } ctx.restore(); }
}

// ---------------------------------------------------------------- props in the mud (SHRDLU's blocks world, half sunk) ----------------------------------------------------------------
function prop(ctx, o, t) {
  ctx.save(); ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
  if (o.kind === 'mud') { const m = mudBlock(t); if (m) { const [x, y] = BLOCK, w = m.w, h = m.h, r = API.lerp(w * 0.45, 4, m.sq);
      ctx.fillStyle = '#5a4630'; ctx.beginPath(); ctx.roundRect(x - w / 2, y - h, w, h + 4, [r, r, 2, 2]); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#6d573b'; ctx.beginPath(); ctx.ellipse(x, y - h + 2, w / 2 - r * 0.4, 3 + 3 * m.sq, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(21,18,14,.45)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x - w / 2 + 6, y - h * 0.4); ctx.lineTo(x - 4, y - h * 0.45); ctx.stroke(); } }
  else { ctx.beginPath(); ctx.rect(-50, -50, 1400, o.y + 50); ctx.clip();
    if (o.kind === 'block') cubeShape(ctx, o.x, o.y - o.s * 0.12, o.s, o.col, 0);
    if (o.kind === 'pyr') { const s = o.s; ctx.fillStyle = o.col; ctx.beginPath(); ctx.moveTo(o.x - s * 0.6, o.y + 6); ctx.lineTo(o.x + 2, o.y - s); ctx.lineTo(o.x + s * 0.6, o.y + 6); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.moveTo(o.x + 2, o.y - s); ctx.lineTo(o.x + s * 0.6, o.y + 6); ctx.lineTo(o.x + s * 0.15, o.y + 6); ctx.closePath(); ctx.fill(); }
    if (o.kind === 'ball') { ctx.fillStyle = o.col; ctx.beginPath(); ctx.arc(o.x, o.y - o.s * 0.2, o.s / 2, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.arc(o.x - 5, o.y - o.s * 0.42, 4, 0, 7); ctx.fill(); } }
  ctx.restore();
  if (o.kind !== 'mud') { ctx.save(); ctx.fillStyle = MUD.lite; ctx.globalAlpha = 0.75; ctx.beginPath(); ctx.ellipse(o.x, o.y + 1, o.s * 0.75, 5, 0, 0, 7); ctx.fill(); ctx.restore(); }
}
function cubeShape(ctx, x, y, s, col, mud, front) {
  const h = s / 2, dx = s * 0.32, dy = s * 0.26, shade = c => c === '#c8322a' ? ['#e05a48', '#8f1f19'] : [lighten(c, 0.25), lighten(c, -0.35)];
  const [top, side] = shade(col);
  ctx.save(); ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
  const outline = () => { ctx.beginPath(); ctx.moveTo(x - h, y - h); ctx.lineTo(x - h + dx, y - h - dy); ctx.lineTo(x + h + dx, y - h - dy); ctx.lineTo(x + h + dx, y + h - dy); ctx.lineTo(x + h, y + h); ctx.lineTo(x - h, y + h); ctx.closePath(); };
  ctx.fillStyle = col; ctx.fillRect(x - h, y - h, s, s);
  ctx.fillStyle = top; ctx.beginPath(); ctx.moveTo(x - h, y - h); ctx.lineTo(x - h + dx, y - h - dy); ctx.lineTo(x + h + dx, y - h - dy); ctx.lineTo(x + h, y - h); ctx.closePath(); ctx.fill();
  ctx.fillStyle = side; ctx.beginPath(); ctx.moveTo(x + h, y - h); ctx.lineTo(x + h + dx, y - h - dy); ctx.lineTo(x + h + dx, y + h - dy); ctx.lineTo(x + h, y + h); ctx.closePath(); ctx.fill();
  if (mud > 0) { ctx.save(); outline(); ctx.clip(); const top = y + h - s * mud;   // the mud coat C1 carries, with a ragged edge
    ctx.fillStyle = 'rgba(78,58,36,.93)'; ctx.beginPath(); ctx.moveTo(x - h - 2, y + h + 4); for (let i = 0; i <= 10; i++) { const xx = x - h + (s + dx) * i / 10; ctx.lineTo(xx, top - (i / 10) * dy * 0.8 + 5 * Math.sin(i * 2.3 + s)); } ctx.lineTo(x + h + dx + 2, y + h + 4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(120,96,64,.6)'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(x - h + 7 + i * 11, top + 8 + (i % 2) * 6, 3, 1.5, 0, 0, 7); ctx.fill(); } ctx.restore(); }
  outline(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x - h, y - h); ctx.lineTo(x + h, y - h); ctx.lineTo(x + h + dx, y - h - dy); ctx.moveTo(x + h, y - h); ctx.lineTo(x + h, y + h); ctx.stroke();
  ctx.restore();
}
function lighten(hex, k) { const n = parseInt(hex.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k))); return `rgb(${c.join(',')})`; }
function cube(ctx, CB, t) {
  ctx.save(); if (CB.clip != null) { ctx.beginPath(); ctx.rect(-50, -50, 1400, CB.clip + 50); ctx.clip(); }
  if (CB.rest) { ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.beginPath(); ctx.ellipse(CB.x + 6, PLANK + 2, 30, 4, 0, 0, 7); ctx.fill(); }
  cubeShape(ctx, CB.x, CB.y, S, '#c8322a', CB.mud); ctx.restore();
  if (CB.clip != null) { ctx.save(); ctx.fillStyle = MUD.lite; ctx.globalAlpha = 0.85; ctx.beginPath(); ctx.ellipse(CB.x + 6, CB.clip + 1, 32, 6, 0, 0, 7); ctx.fill(); ctx.restore(); }
}
function strands(ctx, t, B, CB) {   // A05 / A10: adhesion — mud strands stretch between the rising cube and the surface, then break
  for (const [t0, t1, sy] of [[C.grasp, C.snap, HOLE1[1]], [C.grab2, C.snap2, SITE[1]]]) {
    if (t < t0 || t > t1 + 0.25 || !CB) continue; const by = CB.y + S / 2, gap = sy - by;
    ctx.save(); ctx.strokeStyle = '#4e3b26'; ctx.lineCap = 'round';
    for (let k = 0; k < 4; k++) { const x = CB.x - S / 2 + 6 + k * 12, wob = 3 * Math.sin(t * 9 + k);
      if (t <= t1) { if (gap < 2) continue; ctx.lineWidth = Math.max(1, 6 - gap / 9 - k % 2); ctx.beginPath(); ctx.moveTo(x, by - 2); ctx.quadraticCurveTo(x + wob, by + gap / 2, x + (k - 1.5) * 4, sy + 2); ctx.stroke(); }
      else { const u = (t - t1) / 0.25, l = (1 - u) * 18; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, by - 2); ctx.lineTo(x, by + l * 0.6); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x + (k - 1.5) * 4, sy + 2); ctx.lineTo(x + (k - 1.5) * 4, sy - l); ctx.stroke(); } }
    ctx.restore();
  }
}
function dripList(t) {   // drips: released from the cube's underside, fall for fall_s, land on the plank or on the mud
  const out = []; const fall = LG.drips.fall_s;
  for (const r of DR) { if (r > t + 2) continue; const B = body(r), CB = cubeState(r, B); if (!CB || CB.rest) continue; const x = CB.x - 8 + 16 * ((r * 7.3) % 1), y0 = CB.y + S / 2;
    const onPlank = x < 476 && x > 36, ly = onPlank ? PLANK + 4 : Math.max(y0 + 20, WL - 2); out.push({ r, x, y0, ly, land: r + fall, onPlank }); }
  return out;
}
function drips(ctx, t) {
  ctx.save(); ctx.fillStyle = '#4e3b26'; ctx.strokeStyle = INK; ctx.lineWidth = 1;
  for (const d of dripList(t)) { if (t < d.r || t > d.land) continue; const u = (t - d.r) / (d.land - d.r), y = API.lerp(d.y0, d.ly, u * u);
    ctx.beginPath(); ctx.ellipse(d.x, y, 2.6, 3.6 + 3 * u, 0, 0, 7); ctx.fill(); ctx.stroke(); }
  ctx.restore();
}
function flickBlobs(ctx, t) {   // A07: on "Useless." two blobs of mud leave the cube and hit RED and RECTANGULAR
  if (t < C.flick + 0.04 || t > C.splat + 0.02) return; const B = body(C.flick + 0.04), CB = cubeState(C.flick + 0.04, B), u = API.span(t, C.flick + 0.04, C.splat);
  ctx.save(); ctx.fillStyle = '#4e3b26'; ctx.strokeStyle = INK; ctx.lineWidth = 1.2;
  for (const k of [3, 4]) { const s = cardState(k, C.splat), tx = s.x + s.hit[0], ty = s.y + s.hit[1], x = API.lerp(CB.x - 10, tx, u), y = API.lerp(CB.y, ty, u) - 30 * Math.sin(u * Math.PI);
    ctx.beginPath(); ctx.ellipse(x, y, 5 + 2 * u, 4, -0.4, 0, 7); ctx.fill(); ctx.stroke(); }
  ctx.restore();
}

// ---------------------------------------------------------------- THE INTERPRETER ----------------------------------------------------------------
function interpreter(ctx, t, B) {
  const col = API.colour('THE INTERPRETER'), talk = API.env('THE INTERPRETER', t);
  ctx.save(); ctx.beginPath(); ctx.rect(-50, -50, 1400, WL + 50 + 4); ctx.clip();
  ctx.translate(B.bx, B.by); ctx.rotate(B.a); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
  ctx.fillStyle = '#6b5f44'; ctx.beginPath(); ctx.moveTo(-40, 10); ctx.lineTo(-38, -58); ctx.lineTo(38, -58); ctx.lineTo(42, 10); ctx.closePath(); ctx.fill(); ctx.stroke();   // hips
  ctx.fillStyle = '#4d6f70'; ctx.beginPath(); ctx.moveTo(-36, -60); ctx.lineTo(-46, -160); ctx.quadraticCurveTo(-2, -178, 44, -160); ctx.lineTo(36, -60); ctx.closePath(); ctx.fill(); ctx.stroke();   // shirt
  ctx.fillStyle = col; ctx.globalAlpha = 0.9; ctx.fillRect(-40, -118, 78, 7); ctx.globalAlpha = 1; ctx.strokeRect(-40, -118, 78, 7);   // hi-vis band in her colour
  ctx.strokeStyle = 'rgba(21,18,14,.5)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-2, -160); ctx.lineTo(0, -64); ctx.stroke(); ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
  // toolbelt
  ctx.fillStyle = '#6a4325'; ctx.fillRect(-42, -62, 84, 14); ctx.strokeRect(-42, -62, 84, 14); ctx.fillStyle = '#c9b27a'; ctx.fillRect(-6, -61, 12, 12); ctx.strokeRect(-6, -61, 12, 12);
  tools(ctx, t);
  // neck and head (profile facing left)
  ctx.fillStyle = '#c98f66'; ctx.fillRect(-10, -180, 18, 18); ctx.strokeRect(-10, -180, 18, 18);
  const nod = 0.05 * talk * Math.sin(t * 9) - 0.06 * API.pulse(t, C.flick - 0.05, C.flick + 0.4, 0.1);
  ctx.save(); ctx.translate(-4, -206); ctx.rotate(nod);
  ctx.fillStyle = '#3a2418'; ctx.beginPath(); ctx.arc(20, 6, 12, 0, 7); ctx.fill(); ctx.stroke();   // bun
  ctx.fillStyle = '#c98f66'; ctx.beginPath(); ctx.arc(0, 0, 26, 0, 7); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-24, -4); ctx.lineTo(-33, 5); ctx.lineTo(-24, 8); ctx.fill(); ctx.stroke();
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(-14, -2, 2, 0, 7); ctx.fill(); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-20, -9); ctx.lineTo(-9, -10); ctx.stroke();
  const m = 1 + 8 * talk; ctx.fillStyle = '#4a1a16'; ctx.beginPath(); ctx.ellipse(-17, 13, 6, m / 2, 0, 0, 7); ctx.fill(); ctx.lineWidth = 1.5; ctx.stroke(); ctx.lineWidth = 2.5;
  ctx.fillStyle = col; ctx.beginPath(); ctx.arc(-2, -10, 28, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();   // hard hat
  ctx.beginPath(); ctx.moveTo(-44, -10); ctx.lineTo(28, -10); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.ellipse(-10, -26, 9, 4, -0.4, 0, 7); ctx.fill();
  ctx.restore();
  ctx.restore();
  // the mud collar where she enters the bog
  ctx.save(); ctx.fillStyle = MUD.lite; ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(B.bx, WL + 3, 56, 8, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(B.bx, WL + 3, 56, 8, 0, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); ctx.restore();
}
const TOOLS = [{ id: 'subr', x: -30, cue: 'subr', label: 'SUBROUTINES' }, { id: 'spec', x: 10, cue: 'spec', label: 'SPECIALISTS' }, { id: 'point', x: 33, cue: 'point', label: 'POINTERS' }];
function tools(ctx, t) {   // in the torso's own frame: coils (subroutines), a wrench and calipers (specialists), arrows (pointers)
  const glow = id => API.pulse(t, C[id] - 0.05, C[id] + 0.9, 0.15);
  ctx.save(); ctx.lineWidth = 2;
  const sg = glow('subr'); ctx.strokeStyle = sg > 0.05 ? ORANGE : '#b9b2a2'; for (let k = 0; k < 2; k++) { ctx.beginPath(); for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI * 6; ctx.lineTo(-34 + k * 9 + 3.5 * Math.cos(a), -44 + i * 1.1 + 3.5 * Math.sin(a) * 0.4); } ctx.stroke(); }
  const held = t > C.ng && t < C.found + 0.5, pg = glow('spec');
  if (!held) { ctx.strokeStyle = INK; ctx.fillStyle = pg > 0.05 ? ORANGE : '#9fa6ad'; ctx.beginPath(); ctx.roundRect(8, -48, 6, 26, 2); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(11, -21, 6, 0, 7); ctx.fill(); ctx.stroke(); }
  ctx.fillStyle = pg > 0.05 ? ORANGE : '#9fa6ad'; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(18, -48); ctx.lineTo(23, -48); ctx.lineTo(23, -24); ctx.lineTo(18, -30); ctx.closePath(); ctx.fill(); ctx.stroke();
  const out = t > C.search - 0.2, ptg = glow('point'); for (let k = 0; k < (out ? 1 : 2); k++) { ctx.fillStyle = ptg > 0.05 ? ORANGE : '#d8cfae'; ctx.save(); ctx.translate(31 + k * 7, -44); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(3, 0); ctx.lineTo(3, 14); ctx.lineTo(6, 14); ctx.lineTo(1.5, 22); ctx.lineTo(-3, 14); ctx.lineTo(0, 14); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
  ctx.restore();
}
function beltTags(ctx, t, B) {   // in the belt close-up the three kinds of tool are named as the narrator names them
  const vis = API.pulse(t, C.toolbelt - 0.3, C.camOut + 0.4, 0.3); if (vis <= 0) return;
  ctx.save(); TOOLS.forEach((T, i) => { const a = API.span(t, C[T.cue] - 0.05, C[T.cue] + 0.25) * vis; if (a <= 0) return; const [x, y] = B.P(T.x, -30), lx = B.bx - 62, ly = 446 + i * 13;
    ctx.strokeStyle = `rgba(255,107,53,${a})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(lx + 2, ly - 3); ctx.lineTo(x - 6, ly - 3); ctx.lineTo(x, y); ctx.stroke();
    ctx.fillStyle = `rgba(255,107,53,${a})`; ctx.beginPath(); ctx.arc(x, y, 2, 0, 7); ctx.fill();
    API.text(ctx, T.label, lx, ly, { font: 'JetBrains Mono', size: 8, weight: 700, color: '#f4f1ea', align: 'right', alpha: a, stroke: 'rgba(10,10,10,.85)', strokeW: 2.5 }); });
  const b = API.span(t, C.toolbelt - 0.1, C.toolbelt + 0.3) * vis; if (b > 0) { const [x, y] = B.P(0, -55); ctx.strokeStyle = `rgba(255,107,53,${0.8 * b * (1 - API.span(t, C.toolbelt + 0.6, C.toolbelt + 1.2))})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y, 50, 12, B.a, 0, 7); ctx.stroke(); }
  ctx.restore();
}
function arms(ctx, t, B) {
  for (const [side, ik, cl] of [[1, B.R, contactR()], [-1, B.L, contactL()]]) {
    const sh = side < 0 ? B.sL : B.sR, win = cl.find(([a, b]) => t >= a && t <= b), sub = win ? win[2] : null;
    ctx.save(); if (sub != null) { ctx.beginPath(); ctx.rect(-50, -50, 1400, sub + 50); ctx.clip(); }
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = INK; ctx.lineWidth = 21; ctx.beginPath(); ctx.moveTo(sh[0], sh[1]); ctx.lineTo(ik.ex, ik.ey); ctx.lineTo(ik.hx, ik.hy); ctx.stroke();
    ctx.strokeStyle = '#4d6f70'; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(sh[0], sh[1]); ctx.lineTo(ik.ex, ik.ey); ctx.stroke();
    ctx.strokeStyle = '#c98f66'; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(API.lerp(ik.ex, sh[0], -0.02), API.lerp(ik.ey, sh[1], -0.02)); ctx.lineTo(ik.hx, ik.hy); ctx.stroke();
    if (side > 0 && t > C.ng && t < C.found + 0.5) specialist(ctx, t, ik);
    hand(ctx, ik, gripOf(side, t), t, side);
    ctx.restore();
    if (sub != null && ik.hy > sub - 6) { ctx.save(); ctx.fillStyle = MUD.lite; ctx.strokeStyle = INK; ctx.lineWidth = 1.5; const fx = API.lerp(ik.ex, ik.hx, API.clamp((sub - ik.ey) / Math.max(1, ik.hy - ik.ey)));
      ctx.beginPath(); ctx.ellipse(fx, sub + 1, 15, 4, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(fx, sub + 1, 15, 4, 0, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); ctx.restore(); }
  }
}
function gripOf(side, t) {
  if (side < 0) return (t > C.grasp - 0.05 && t < C.drop) || (t > C.grab2 - 0.05 && t < C.set + 0.2) ? 1 : 0;
  return (t > C.scoop && t < C.slap) || (t > C.ng && t < C.found + 0.5) ? 1 : 0;
}
function hand(ctx, ik, grip, t, side) {
  const a = Math.atan2(ik.hy - ik.ey, ik.hx - ik.ex); ctx.save(); ctx.translate(ik.hx, ik.hy); ctx.rotate(a);
  ctx.fillStyle = '#c98f66'; ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
  if (grip) { ctx.beginPath(); ctx.ellipse(4, 0, 12, 10, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.lineWidth = 1.2; for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(10, k * 4); ctx.lineTo(15, k * 4); ctx.stroke(); } }
  else { ctx.beginPath(); ctx.ellipse(3, 0, 11, 9, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.lineWidth = 5; ctx.strokeStyle = INK; for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(10, k * 4.5); ctx.lineTo(20, k * 6); ctx.stroke(); }
    ctx.lineWidth = 3; ctx.strokeStyle = '#c98f66'; for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(10, k * 4.5); ctx.lineTo(20, k * 6); ctx.stroke(); } }
  ctx.restore();
}
function handOver(ctx, t, B) {   // the held cube is drawn under the fingers: grasp is visible as fingers over the top edge
  const CB = cubeState(t, B); if (!CB || !CB.held) return;
  ctx.save(); if (CB.clip != null) { ctx.beginPath(); ctx.rect(-50, -50, 1400, CB.clip + 50); ctx.clip(); }
  cubeShape(ctx, CB.x, CB.y, S, '#c8322a', CB.mud); ctx.restore();
  if (CB.clip != null) { ctx.save(); ctx.fillStyle = MUD.lite; ctx.globalAlpha = 0.85; ctx.beginPath(); ctx.ellipse(CB.x + 6, CB.clip + 1, 32, 6, 0, 0, 7); ctx.fill(); ctx.restore(); }
  ctx.save(); ctx.fillStyle = '#c98f66'; ctx.strokeStyle = INK; ctx.lineWidth = 2; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.roundRect(CB.x - 14 + k * 9, CB.y - S / 2 - 4, 8, 13, 3); ctx.fill(); ctx.stroke(); } ctx.restore();
}
function specialist(ctx, t, ik) {   // the Noun Group Specialist: a caliper tool that lights as the program runs
  ctx.save(); ctx.translate(ik.hx, ik.hy); ctx.rotate(-0.9 + 0.15 * Math.sin(t * 2)); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.fillStyle = ORANGE;
  ctx.beginPath(); ctx.roundRect(-4, -46, 8, 44, 2); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-4, -46); ctx.lineTo(-20, -52); ctx.lineTo(-20, -44); ctx.lineTo(-4, -40); ctx.fill(); ctx.stroke();
  const g = ctx.createRadialGradient(0, -48, 0, 0, -48, 26); g.addColorStop(0, 'rgba(255,170,90,.55)'); g.addColorStop(1, 'rgba(255,107,53,0)'); ctx.fillStyle = g; ctx.fillRect(-26, -74, 52, 52);
  ctx.restore();
}

// ---------------------------------------------------------------- her program running in the world (A09: a constructed association, not a material event) ----------------------------------------------------------------
function objPos(id, t, CB) { if (id === 'C1') return CB ? [CB.x, CB.y - 6] : [735, 530]; if (id === 'M2') { const m = mudBlock(t); return [BLOCK[0], BLOCK[1] - (m ? m.h : 20) / 2]; } const o = OBJ.find(o => o.id === id); return [o.x, o.y - o.s * 0.4]; }
const HOPS = ['B1', 'Y1', 'C1', 'M2', 'S1', 'B2'];
function search(ctx, t, B, CB) {
  if (t < C.search - 0.2) return; const { span, ease, lerp } = API;
  const hopT = HOPS.map((_, i) => C.scan + 0.14 + i * (C.block - C.scan - 0.1) / HOPS.length);
  // the pointer: leaves the belt on "Search Routine", hovers, then hops object to object on "Scan"
  const belt = B.P(31, -40), hov = [640, 430];
  let p; if (t < C.scan + 0.14) p = [lerp(belt[0], hov[0], span(t, C.search - 0.2, C.search + 0.4, ease.out)), lerp(belt[1], hov[1], span(t, C.search - 0.2, C.search + 0.4, ease.out)) - 6 * Math.sin(t * 5)];
  else { let i = hopT.findIndex(h => h > t); if (i < 0) i = HOPS.length; const a = i === 0 ? hov : objPos(HOPS[i - 1], t, CB), b = i < HOPS.length ? objPos(HOPS[i], t, CB) : objPos('C1', t, CB), t0 = i === 0 ? C.scan : hopT[i - 1], t1 = i < HOPS.length ? hopT[i] : C.x1;
    const u = span(t, i === 0 ? C.scan : t0, i === 0 ? hopT[0] : t0 + Math.min(0.28, t1 - t0), ease.inOut); p = [lerp(a[0], b[0], u), lerp(a[1], b[1], u) - 46 - 26 * Math.sin(u * Math.PI)]; }
  if (t > C.found + 0.3) { const c = objPos('C1', t, CB); p = [c[0], c[1] - 46]; }
  const fade = 1 - span(t, C.set + 0.3, C.set + 1.0);
  if (fade <= 0) return;
  ctx.save(); ctx.globalAlpha = fade;
  // beam from the specialist to the pointer while the routine runs
  if (t > C.search && t < C.found + 0.4) { const h = [B.R.hx, B.R.hy - 46]; ctx.setLineDash([6, 6]); ctx.lineDashOffset = -t * 40; ctx.strokeStyle = 'rgba(255,107,53,.7)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(h[0], h[1]); ctx.lineTo(p[0], p[1] - 8); ctx.stroke(); ctx.setLineDash([]); }
  // brackets on #BLOCK, filtered by #RED
  for (const id of ['B1', 'C1', 'B2']) { const on = span(t, C.block - 0.05, C.block + 0.15, ease.back); if (on <= 0) continue; const keep = id === 'C1', off = keep ? 0 : span(t, C.red - 0.05, C.red + 0.45, ease.in);
    if (off >= 1) continue; const [x, y] = objPos(id, t, CB), r = 32 * on, dy = 60 * off * off; ctx.globalAlpha = fade * (1 - off);
    ctx.strokeStyle = keep && t > C.red ? ORANGE : '#f4f1ea'; ctx.lineWidth = 2.5; for (const sx of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + sx * (r - 8), y - r + dy); ctx.lineTo(x + sx * r, y - r + dy); ctx.lineTo(x + sx * r, y + r * 0.7 + dy); ctx.lineTo(x + sx * (r - 8), y + r * 0.7 + dy); ctx.stroke(); }
    if (off < 0.2 && t > C.block) API.text(ctx, keep && t > C.red ? '#BLOCK #RED' : '#BLOCK', x, y - r - 6 + dy, { font: 'JetBrains Mono', size: 10, weight: 700, color: keep && t > C.red ? ORANGE : '#f4f1ea', align: 'center', alpha: (1 - off * 5) * (keep ? 1 - API.span(t, C.x1 - 0.2, C.x1) : 1) }); }
  ctx.globalAlpha = fade;
  // the pointer arrow
  ctx.fillStyle = ORANGE; ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.save(); ctx.translate(p[0], p[1]); ctx.beginPath(); ctx.moveTo(-4, -20); ctx.lineTo(4, -20); ctx.lineTo(4, -6); ctx.lineTo(10, -6); ctx.lineTo(0, 6); ctx.lineTo(-10, -6); ctx.lineTo(-4, -6); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
  // X1
  const x1 = span(t, C.x1 - 0.1, C.x1 + 0.2, ease.back); if (x1 > 0) API.text(ctx, 'X1', p[0] + 14, p[1] - 4, { font: 'JetBrains Mono', size: 17 * Math.min(1, x1), weight: 700, color: ORANGE, stroke: INK, strokeW: 4 });
  ctx.restore();
}

// ---------------------------------------------------------------- screen-space type ----------------------------------------------------------------
function nameCards(ctx, t, api) {
  const a = api.pulse(t, C.name - 0.1, C.belt - 0.2, 0.35); if (a <= 0) return; const col = api.colour('THE INTERPRETER');
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(8,8,10,.72)'; ctx.beginPath(); ctx.roundRect(40, 40, 420, 92, 6); ctx.fill(); ctx.fillStyle = col; ctx.fillRect(40, 40, 5, 92);
  api.text(ctx, 'THE INTERPRETER', 62, 80, { font: 'Inter', weight: 700, size: 30, color: col });
  api.text(ctx, 'Procedural Semantics · SHRDLU', 62, 114, { font: 'Merriweather', style: 'italic', size: 18, color: '#e8e2d6' }); ctx.restore();
}
function panel(ctx, t, api) {   // her answer as a running program: each step appears when she says it; the else-branch is shown but not taken
  if (t < C.ng - 0.2) return; const steps = [
    [C.ng, 'call NOUN-GROUP-SPECIALIST("red cube")'], [C.search, 'activate SEARCH'], [C.scan, 'scan world for #BLOCK', C.block, '= 3'],
    [C.filter, 'filter #RED', C.red, '= 1'], [C.assign, 'X1 := that one', C.x1, 'bound'], [C.found, 'if found(X1): grasp, lift, move', C.set, 'done'],
    [C.ifnot, 'else: "I don\'t understand"', C.dontund, 'not taken']];
  const a = api.span(t, C.ng - 0.2, C.ng + 0.2), cur = steps.filter(s => t >= s[0] - 0.05).length - 1, x = 866, y = 28, lh = 25;
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(8,8,10,.76)'; ctx.beginPath(); ctx.roundRect(x - 12, y - 8, 412, 22 + lh * (cur + 1) + 6, 6); ctx.fill();
  ctx.fillStyle = api.colour('THE INTERPRETER'); ctx.fillRect(x - 12, y - 8, 4, 22 + lh * (cur + 1) + 6);
  api.text(ctx, 'THE INTERPRETER · procedure', x, y + 8, { font: 'JetBrains Mono', size: 11, weight: 700, color: api.colour('THE INTERPRETER') });
  steps.forEach((s, i) => { if (i > cur) return; const yy = y + 30 + i * lh, on = api.span(t, s[0] - 0.05, s[0] + 0.2), last = i === steps.length - 1, live = i === cur && t < C.set + 0.4;
    api.text(ctx, (live ? '> ' : '  ') + s[1], x, yy, { font: 'JetBrains Mono', size: 13.5, weight: live ? 700 : 400, color: last ? '#8a857c' : live ? '#ffffff' : '#cfc9bd', alpha: on });
    if (s[2] && t > s[2]) api.text(ctx, s[3], x + 388, yy, { font: 'JetBrains Mono', size: 13, weight: 700, color: last ? '#8a857c' : ORANGE, align: 'right', alpha: api.span(t, s[2], s[2] + 0.2) });
    if (last && t > s[2]) { ctx.strokeStyle = 'rgba(138,133,124,.9)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x + 16, yy - 5); ctx.lineTo(x + 16 + 205 * api.span(t, s[2], s[2] + 0.4), yy - 5); ctx.stroke(); } });
  ctx.restore();
}
