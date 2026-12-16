// scene.js — M-13 R2 "Clear the green cube". SCION 33 Inverse Kinematics — Contact and Reach (supports: 48 state machines, 45 occlusion).
// Cut treatment: page 3 of the chapter, painted out (make_assets.py), with the Golem rebuilt as a puppet: torso leaning about its waist,
// an upper arm and a forearm+claw solved by two-bone IK (rig.js) toward world-space targets, and both blocks as cut-outs that
// are struck, gripped, carried, set down and lifted. World space = page-3 pixels; the camera maps it to 1280x720.
import { makeRig } from './rig.js';
let R, P, im = {};
const CYAN = '#7fe3ff', RED = '#ff5a4a', OK = '#8be36b', WARN = '#ffb347';
export async function setup(api) {
  P = await api.json('assets/parts.json'); R = makeRig(api.seg);
  for (const k of ['plate.jpg', 'torso.png', 'forearm.png', 'upperarm.png', 'red_top.png', 'green.png']) im[k.split('.')[0]] = await api.img('assets/' + k);
  flakes = Array.from({ length: 9 }, (_, i) => { const r = api.rand(41 + i); return { x: 700 + r() * 380, y0: 560 + r() * 200, sp: 30 + r() * 40, ph: r() * 9, s: 10 + r() * 14, sw: 20 + r() * 30 }; });
}
let flakes = [];
const rot = (p, c, th) => { const dx = p[0] - c[0], dy = p[1] - c[1], C = Math.cos(th), S = Math.sin(th); return [c[0] + dx * C - dy * S, c[1] + dx * S + dy * C]; };

function camera(t, api) {
  const c = R.c, k = api.key(t, [[0, [1440, 810, 1.0]], [c.insult, [1440, 810, 1.0]], [c.insultEnd, [1380, 842, 1.04]], [c.scan + 1.2, [1640, 884, 1.10]],
    [c.restEnd, [1650, 884, 1.10]], [c.understood + 1.4, [1500, 850, 1.05]], [c.end, [1490, 852, 1.06]]]);
  let [cx, cy, z] = k; const hw = 1440.5 / z, hh = 810.5 / z; cx = api.clamp(cx, hw, 2881 - hw); cy = api.clamp(cy, hh, 1621 - hh);
  // a short jolt when the claw strikes the green cube, and when it sets it down
  const j = (t0, a) => t >= t0 && t < t0 + 0.5 ? a * Math.exp(-(t - t0) * 9) * Math.sin((t - t0) * 70) : 0;
  cy += j(R.tBlock, 7) + j(R.strikes[1] ?? -9, 4) + j(R.T.tPlace, 4); cx += j(R.tBlock, 3);
  return { cx, cy, z, s: 1280 / 2881 * z };
}
function shadow(ctx, x, y, w, lift, a = 0.5) {
  const k = Math.max(0, 1 - lift / 420); if (k <= 0) return; ctx.save(); ctx.globalAlpha = a * k; ctx.fillStyle = '#120a06';
  ctx.beginPath(); ctx.ellipse(x + 10 + lift * 0.08, y + 6, w * (0.55 + 0.15 * (1 - k)), 26 * k + 6, 0, 0, 7); ctx.filter = 'blur(10px)'; ctx.fill(); ctx.restore();
}
function block(ctx, img, part, st) {           // draw a block so its base (bottom front vertex) lands on st.base, rotated about it
  const b0 = part.base, o = part.origin; ctx.save(); ctx.translate(st.base[0] + (st.shift || 0), st.base[1] + (st.settle || 0)); ctx.rotate(st.rot || 0);
  ctx.drawImage(img, o[0] - b0[0], o[1] - b0[1]); ctx.restore();
}
function outline(ctx, part, st, col, a, w = 7) {
  const o = part.origin, sz = part.size, b0 = part.base; ctx.save(); ctx.translate(st.base[0], st.base[1]); ctx.rotate(st.rot || 0); ctx.globalAlpha = a; ctx.strokeStyle = col; ctx.lineWidth = w;
  ctx.shadowColor = col; ctx.shadowBlur = 24; ctx.setLineDash([]); const x = o[0] - b0[0] - 10, y = o[1] - b0[1] - 10, W = sz[0] + 20, H = sz[1] + 20, c = 46;
  ctx.beginPath(); for (const [px, py, dx, dy] of [[x, y, 1, 1], [x + W, y, -1, 1], [x, y + H, 1, -1], [x + W, y + H, -1, -1]]) { ctx.moveTo(px + dx * c, py); ctx.lineTo(px, py); ctx.lineTo(px, py + dy * c); } ctx.stroke(); ctx.restore();
}
function label(ctx, txt, x, y, col, a, size = 40, align = 'left') {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.font = `700 ${size}px "JetBrains Mono"`; ctx.textAlign = align; const w = ctx.measureText(txt).width;
  ctx.fillStyle = 'rgba(6,10,14,.78)'; const bx = align === 'center' ? x - w / 2 - 14 : align === 'right' ? x - w - 14 : x - 14; ctx.beginPath(); ctx.roundRect(bx, y - size - 2, w + 28, size + 20, 8); ctx.fill();
  ctx.fillStyle = col; ctx.fillText(txt, x, y + 2); ctx.restore();
}

export function draw(ctx, t, api) {
  const c = R.c, T = R.T, p = R.pose(t), cam = camera(t, api), Pv = P.torso.pivot, golemTalk = api.env('THE GOLEM', t);
  ctx.save(); ctx.setTransform(cam.s, 0, 0, cam.s, 640 - cam.cx * cam.s, 360 - cam.cy * cam.s);
  ctx.drawImage(im.plate, 0, 0, 2881, 1621);

  // ---- the Scribe's torn tree keeps shedding paper (life on the left while the Golem talks) ----
  for (const f of flakes) { const u = ((t * f.sp + f.ph * 50) % 260) / 260, x = f.x + Math.sin(t * 1.3 + f.ph) * f.sw, y = f.y0 + u * 260;
    ctx.save(); ctx.globalAlpha = Math.min(1, u * 4, (1 - u) * 4) * 0.9; ctx.translate(x, y); ctx.rotate(t * 2 + f.ph); ctx.fillStyle = '#efe2c2'; ctx.strokeStyle = '#2a2018'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-f.s, -f.s * .5); ctx.lineTo(f.s, -f.s * .3); ctx.lineTo(f.s * .6, f.s * .6); ctx.lineTo(-f.s * .8, f.s * .4); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }

  // ---- blocks resting on the table, nearest last (SCION 45: who is in front is decided by the base line) ----
  const G = p.green, Rd = p.red;
  shadow(ctx, Rd.base[0] + 10, 1281, 230, Rd.lift, 0.55);
  if (!G.held) shadow(ctx, G.base[0] + 10, G.base[1] < 1100 ? 1003 : G.base[1], 170, 0, G.base[1] < 1100 ? 0.0 : 0.5);
  else shadow(ctx, G.base[0] + 10, Math.max(1003, Math.min(1268, G.base[1] + 80)), 170, Math.max(0, 1150 - G.base[1]) * 0.6, 0.45);
  const resting = []; if (!Rd.held) resting.push(['red_top', P.red, Rd]); if (!G.held) resting.push(['green', P.green, G]);
  resting.sort((a, b) => (a[0] === 'green' && t < T.tGripG ? 1 : a[2].base[1]) - (b[0] === 'green' && t < T.tGripG ? 1 : b[2].base[1]));
  if (t < T.tGripG) resting.sort((a, b) => (a[0] === 'green') - (b[0] === 'green'));   // stacked: green sits on red, so after it
  for (const [k, part, st] of resting) block(ctx, im[k], part, st);
  if (t >= T.tPlace && t < T.tPlace + 0.6) { const u = (t - T.tPlace) / 0.6; ctx.save(); ctx.globalAlpha = (1 - u) * 0.7; ctx.strokeStyle = '#f3e3b0'; ctx.lineWidth = 5;   // dust where it lands
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(1815 + s * (150 + u * 60 + i * 20), 1262 - i * 10); ctx.lineTo(1815 + s * (190 + u * 120 + i * 30), 1250 - i * 22 - u * 30); ctx.stroke(); } ctx.restore(); }

  // ---- the Golem: upper arm behind the torso, torso leaning about the waist, forearm+claw in front ----
  const S = p.S, E = p.E, H = p.H;
  { const ua = P.upperarm, a = Math.atan2(S[1] - E[1], S[0] - E[0]), L = Math.hypot(S[0] - E[0], S[1] - E[1]);
    ctx.save(); ctx.translate(E[0], E[1]); ctx.rotate(a); ctx.scale((L + 50) / ua.size[0], 0.74); ctx.drawImage(im.upperarm, 12 * ua.size[0] / (L + 50), -ua.axis_y); ctx.restore(); }
  ctx.save(); ctx.translate(Pv[0], Pv[1]); ctx.rotate(p.lean); ctx.translate(-Pv[0], -Pv[1]); ctx.drawImage(im.torso, P.torso.origin[0], P.torso.origin[1]); ctx.restore();
  // eye: dark until it whirs to life, then it breathes with the Golem's voice; red when the reach is refused
  const eye = rot(P.torso.eye, Pv, p.lean), on = api.span(t, c.wake, c.wake + 0.5, api.ease.out) * (1 - 0.25 * api.span(t, c.rest, c.rest + 1));
  const flash = api.pulse(t, c.problem - 0.05, c.problem + 0.8, 0.1) + 0.6 * api.pulse(t, R.tBlock, R.tBlock + 0.5, 0.05) + 0.4 * api.pulse(t, R.strikes[1] ?? -9, (R.strikes[1] ?? -9) + 0.4, 0.05);
  ctx.save(); ctx.globalAlpha = 1 - on; ctx.fillStyle = '#26323a'; ctx.beginPath(); ctx.arc(eye[0], eye[1], 46, 0, 7); ctx.fill(); ctx.strokeStyle = '#0c1014'; ctx.lineWidth = 6; ctx.stroke(); ctx.restore();
  { const g = ctx.createRadialGradient(eye[0], eye[1], 4, eye[0], eye[1], 150), br = on * (0.35 + 0.65 * golemTalk) + flash * 0.8;
    const col = flash > 0.05 ? `255,${Math.round(110 - 60 * Math.min(1, flash))},70` : '127,227,255';
    g.addColorStop(0, `rgba(${col},${Math.min(1, br) * 0.95})`); g.addColorStop(0.3, `rgba(${col},${Math.min(1, br) * 0.35})`); g.addColorStop(1, `rgba(${col},0)`);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(eye[0], eye[1], 150, 0, 7); ctx.fill(); ctx.restore(); }
  // held blocks sit inside the claw: drawn after the torso, before the fingers
  if (Rd.held) block(ctx, im.red_top, P.red, Rd);
  if (G.held) block(ctx, im.green, P.green, G);
  { const f = P.forearm, a0 = Math.atan2(f.grip[1] - f.elbow[1], f.grip[0] - f.elbow[0]), s = R.constants.L2 / Math.hypot(f.grip[0] - f.elbow[0], f.grip[1] - f.elbow[1]);
    ctx.save(); ctx.translate(E[0], E[1]); ctx.rotate(p.forearmAngle - a0); ctx.scale(s, s); ctx.drawImage(im.forearm, f.origin[0] - f.elbow[0], f.origin[1] - f.elbow[1]); ctx.restore(); }

  // ---- what the eye computes, in world space ----
  // scan: a cone from the eye sweeping the table
  const sc = api.pulse(t, c.scan + 0.1, c.scanEnd + 0.2, 0.25);
  if (sc > 0) { const u = api.span(t, c.scan + 0.1, c.scanEnd + 0.1, api.ease.inOut), x = 1050 + u * 1000, y = 1160;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createLinearGradient(eye[0], eye[1], x, y); g.addColorStop(0, `rgba(127,227,255,${0.35 * sc})`); g.addColorStop(1, `rgba(127,227,255,${0.08 * sc})`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(eye[0], eye[1]); ctx.lineTo(x - 120, y + 40); ctx.lineTo(x + 120, y - 10); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = `rgba(127,227,255,${0.7 * sc})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(x, y + 15, 130, 28, -0.1, 0, 7); ctx.stroke(); ctx.restore(); }
  // the red block is identified as the target
  const idA = api.span(t, c.red - 0.05, c.red + 0.3) * (1 - api.span(t, c.problem + 0.6, c.problem + 1.2)) + api.pulse(t, c.goal - 0.1, c.obstacle - 0.2, 0.2) + api.pulse(t, T.tRelease + 0.2, T.tGripR + 0.5, 0.25);
  if (idA > 0) { outline(ctx, P.red, Rd, CYAN, Math.min(1, idA)); if (!Rd.held) label(ctx, 'TARGET  red block', 1240, 1190, CYAN, Math.min(1, idA) * (t < c.path + 1 || (t > c.goal - .1 && t < c.obstacle) ? 1 : 0), 38, 'right'); }
  // the planned path: drawn from the claw to the red grip point, then cut by the green cube
  const pathA = api.span(t, c.path, c.path + 0.2) * (1 - api.span(t, c.problem + 0.5, c.problem + 1.1));
  if (pathA > 0) { const a = R.pose(c.path).H, b = T.gR, m = [1453, 620], q = u => [(1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * m[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * m[1] + u * u * b[1]];
    const drawn = api.span(t, c.path, c.pathEnd - 0.1, api.ease.out); ctx.save(); ctx.globalAlpha = pathA; ctx.lineWidth = 7; ctx.lineCap = 'round';
    for (let i = 0; i < 40 * drawn; i++) { const u0 = i / 40, u1 = u0 + 0.012, p0 = q(u0), p1 = q(u1), cut = t >= R.tBlock && p0[1] > 822 && p0[0] < 1600;
      ctx.strokeStyle = cut ? RED : CYAN; ctx.globalAlpha = pathA * (cut ? 0.9 : 0.85); ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke(); }
    if (t < R.tBlock) { const e = q(1); ctx.strokeStyle = CYAN; ctx.beginPath(); ctx.arc(e[0], e[1], 16 * drawn, 0, 7); ctx.stroke(); }
    ctx.restore(); }
  // contact: the reach is refused by the green cube; the residual is the distance it could not cover
  if (t >= R.tBlock) {
    const obA = api.span(t, R.tBlock, R.tBlock + 0.15) * (1 - api.span(t, T.tGripG - 0.3, T.tGripG));
    if (obA > 0) { const pul = 0.75 + 0.25 * Math.sin(t * 9); outline(ctx, P.green, G, RED, obA * pul); label(ctx, 'OBSTACLE  green cube', 1290, 790, RED, obA * (t < c.problem + 1 || (t > c.obstacle - 0.1 && t < c.subgoal + 0.4) ? 1 : 0), 38, 'right'); }
    const rA = api.pulse(t, R.tBlock, c.problem + 0.6, 0.12);
    if (rA > 0) { ctx.save(); ctx.globalAlpha = rA; ctx.strokeStyle = RED; ctx.lineWidth = 5; ctx.setLineDash([14, 12]); ctx.beginPath(); ctx.moveTo(1640, 822); ctx.lineTo(1640, T.gR[1]); ctx.stroke(); ctx.setLineDash([]);
      for (const y of [822, T.gR[1]]) { ctx.beginPath(); ctx.moveTo(1622, y); ctx.lineTo(1658, y); ctx.stroke(); } ctx.restore();
      label(ctx, `reach residual ${Math.round(R.pose(Math.min(t, c.notice + 0.8)).residual)} px`, 1675, 935, RED, rA, 36); }
  }
  // grip readouts: zero residual at each grasp, and the order of the clearing
  const gripA = api.pulse(t, T.tGripG - 0.05, T.tGripG + 1.1, 0.12); if (gripA > 0) label(ctx, `grip  ·  residual ${Math.round(p.residual)} px`, 1240, 1000, OK, gripA, 36, "right");
  const placeA = api.pulse(t, T.tPlace - 0.02, T.tPlace + 1.0, 0.12); if (placeA > 0) label(ctx, 'set down  ·  release', 1240, 1190, OK, placeA, 36, 'right');
  const gripR = api.pulse(t, T.tGripR - 0.05, c.rest + 0.3, 0.15); if (gripR > 0) label(ctx, `grip red  ·  residual ${Math.round(p.residual)} px`, 1240, 1190, OK, gripR, 36, 'right');
  ctx.restore();

  // ---- HUD: the goal stack the Golem holds (SCION 48) ----
  const goals = R.goalsAt(t); if (goals.length) drawGoals(ctx, t, api, goals, eye, cam);
  // round tag
  ctx.save(); ctx.globalAlpha = 1 - api.span(t, 3, 4); api.text(ctx, 'M-13 · R2 · Clear the green cube', 30, 44, { size: 15, font: 'JetBrains Mono', weight: 700, color: '#ff6b35' }); ctx.restore();
  // final state line
  const fin = api.span(t, c.changed + 0.2, c.changed + 0.8);
  if (fin > 0) { ctx.save(); ctx.globalAlpha = fin; ctx.font = '700 15px "JetBrains Mono"'; ctx.fillStyle = 'rgba(6,10,14,.8)'; const s1 = 'before  on(GREEN, RED)', s2 = 'after   on(GREEN, TABLE) · holding(RED)';
    ctx.beginPath(); ctx.roundRect(330, 104, 400, 58, 8); ctx.fill(); ctx.fillStyle = '#9aa6ad'; ctx.fillText(s1, 346, 128); ctx.fillStyle = OK; ctx.fillText(s2, 346, 154); ctx.restore(); }
  api.vignette(ctx, 0.32);
}

function drawGoals(ctx, t, api, goals, eye, cam) {
  const x = 330, w = 410, col = { planned: CYAN, active: CYAN, blocked: RED, waiting: '#8e9aa3', done: OK, pushed: CYAN, present: RED, cleared: '#8e9aa3' };
  const word = { planned: 'PLANNED', active: 'ACTIVE', blocked: 'BLOCKED', waiting: 'WAITING', done: 'DONE ✓', pushed: 'PUSHED', present: 'IN THE WAY', cleared: 'CLEARED' };
  const sub = goals.find(g => g.id === 'sub'), subIn = sub ? api.span(t, sub.t0, sub.t0 + 0.45, api.ease.back) : 0, subOut = sub ? api.span(t, sub.t1, sub.t1 + 0.5, api.ease.in) : 0;
  const stackY = 40 + 66 * subIn * (1 - subOut);                   // the goal card is pushed down when a sub-goal is pushed on top of it
  const rows = [];
  for (const g of goals) {
    if (g.id === 'goal') rows.push([g, stackY, api.span(t, g.t0, g.t0 + 0.4)]);
    if (g.id === 'sub') rows.push([g, 40 - 70 * (1 - subIn) - 30 * subOut, subIn * (1 - subOut)]);
    if (g.id === 'obstacle') rows.push([g, stackY + 66, api.span(t, g.t0, g.t0 + 0.3) * (1 - api.span(t, g.t1, g.t1 + 0.5))]);
  }
  for (const [g, y, a] of rows) {
    if (a <= 0.01) continue; const cc = col[g.status], hot = g.status === 'active' || g.status === 'blocked' || g.status === 'pushed', small = g.id === 'obstacle';
    ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(7,14,20,.86)'; ctx.strokeStyle = cc; ctx.lineWidth = hot ? 2.5 : 1.5; if (hot) { ctx.shadowColor = cc; ctx.shadowBlur = 16; }
    const h = small ? 46 : 56, xx = small ? x + 40 : x, ww = small ? w - 40 : w; ctx.beginPath(); ctx.roundRect(xx, y, ww, h, 7); ctx.fill(); ctx.stroke(); ctx.shadowBlur = 0;
    ctx.font = `700 ${small ? 12 : 13}px "JetBrains Mono"`; ctx.fillStyle = cc; ctx.fillText(g.label, xx + 14, y + 19);
    ctx.font = `700 ${small ? 17 : 21}px "JetBrains Mono"`; ctx.fillStyle = '#eef6fa'; ctx.fillText(g.text, xx + 14, y + h - 12);
    if (g.status === 'cleared') { ctx.strokeStyle = '#8e9aa3'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(xx + 12, y + h - 19); ctx.lineTo(xx + 14 + ctx.measureText(g.text).width, y + h - 19); ctx.stroke(); }
    ctx.font = `700 ${small ? 12 : 14}px "JetBrains Mono"`; ctx.textAlign = 'right'; ctx.fillStyle = cc; ctx.fillText(word[g.status], xx + ww - 14, y + (small ? 29 : 34)); ctx.restore();
  }
  // a faint line from the eye to the goal the arm is serving now
  const act = rows.find(([g]) => g.status === 'active' || g.status === 'pushed' || g.status === 'blocked');
  if (act) { const [g, y, a] = act, ex = 640 + (eye[0] - cam.cx) * cam.s, ey = 360 + (eye[1] - cam.cy) * cam.s; ctx.save(); ctx.globalAlpha = 0.35 * a; ctx.strokeStyle = col[g.status]; ctx.lineWidth = 1.5; ctx.setLineDash([4, 6]);
    ctx.beginPath(); ctx.moveTo(x + w, y + 28); ctx.lineTo(ex - 18, ey); ctx.stroke(); ctx.restore(); }
}
