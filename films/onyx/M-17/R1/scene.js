// films/onyx/M-17/R1/scene.js — M-17 R1 "The Storyteller" · SCION 43 Collage Graph Rewriting (lead) · SCION 26 archive stage (support)
// Shot A (0 → line 5): page 1 as drawn; the Mechanic's card arm is a puppet that lifts on "Behold."
// Shot B (line 5 → end): the machine of page 10 between two discs. Tags lifted from page 8 (and HUNT torn from page 4) enter typed
// slots on the discs on the words that name them; "arranges them" drops them into a sentence row and swaps same-typed tokens;
// "Click" locks the row; "Whir" merges it into the machine; "A story is born" feeds page 2's tale strip out of the mouth.
// All timing comes from grammar.js (build/contracts), which reads the line times in seg.json.
import { build, NODES, TOKENS, node, INSET, DISC, MACHINE, MOUTH, ROW, rowX, INTAKE, slotAngle, pageToInset, tokenSize } from './grammar.js';

const ORANGE = '#ff6b35', IM = {};
let G, armHole, machineFaded;
const P1 = 1280 / 2881;                                     // page 1 drawn at 1280×720: page px → screen px
const ARM = { box: [2016, 464, 2210, 917], pivot: [0.69, 0.92] };
const PAGE_Z = 0.83, PAGE_TOP = 8;                          // shot A: page 1 framed whole above the subtitle band (bottom edge y≈606)

export async function setup(api) {
  G = build(api.seg);
  const files = { p1: 'assets/p1.jpg', arm: 'assets/mech_arm.png', hall: 'assets/hall.jpg', machine: 'assets/machine.png',
    disc: 'assets/gear_disc.png', ghost: 'assets/ghost.png', inset_p8: INSET.p8.file, inset_p4: INSET.p4.file, tale: 'assets/tale_strip.png' };
  for (const n of TOKENS) files[n.id] = n.file;
  await Promise.all(Object.entries(files).map(async ([k, f]) => { IM[k] = await api.img(f); }));
  // the hole the arm leaves when it lifts, under the arm's rest silhouette (grown by 3 px so no old outline shows)
  const a = IM.arm, k = IM.p1.width / 2881; armHole = document.createElement('canvas'); armHole.width = a.width; armHole.height = a.height;
  const mask = document.createElement('canvas'); mask.width = a.width; mask.height = a.height; const mx = mask.getContext('2d');
  for (let dx = -3; dx <= 3; dx++) for (let dy = -3; dy <= 3; dy++) if (dx * dx + dy * dy <= 9) mx.drawImage(a, dx, dy);
  // fill: the server rack just left of her arm on page 1 (150 page px over), which matches what stands behind the card better than the inpainted plate
  const hx = armHole.getContext('2d'); hx.drawImage(IM.p1, (ARM.box[0] - 150) * k, ARM.box[1] * k, a.width * k, a.height * k, 0, 0, a.width, a.height);
  hx.globalCompositeOperation = 'destination-in'; hx.drawImage(mask, 0, 0);
  // the machine cut ends in a straight line where its box ended on page 10: fade the last 8% of its height so it stands in shadow
  const m = IM.machine; machineFaded = document.createElement('canvas'); machineFaded.width = m.width; machineFaded.height = m.height; const mf = machineFaded.getContext('2d');
  mf.drawImage(m, 0, 0); const g = mf.createLinearGradient(0, 0, 0, m.height); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.92, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  mf.globalCompositeOperation = 'destination-in'; mf.fillStyle = g; mf.fillRect(0, 0, m.width, m.height);
}

export function draw(ctx, t, api) {
  const C = G.C;
  if (t < C.cut) shotA(ctx, t, api, C); else shotB(ctx, t, api, C);
}

// ---------------- shot A: page 1, "Behold." ----------------
function shotA(ctx, t, api, C) {
  const { span, ease, lerp, pulse, clamp } = api;
  // Camera (repair after critique): page 1 is framed whole ABOVE the house subtitle band while "Behold." is subtitled, so the
  // page's own balloons ("Behold, The Storyteller." and the Bard's "Blasphemy!" with its tail bubbles, lowest at page-screen
  // y≈697) never sit under the subtitle box (top at y≈609). Camera: screen = S + (p − P)·z, p in page px scaled to 1280 wide.
  // Framed: the bubbles' anchor PA stays put at SA while the page grows 0.83 → 0.86 about it. The push into the machine
  // starts only when the subtitle has gone (beholdEnd) and ends on the old cut framing (z 1.62 on 690,318), which covers the frame.
  const PA = [640, 700], SA = [640, PAGE_TOP + 700 * PAGE_Z], PE = [690, 318], SE = [640, 360];
  const push = span(t, C.beholdEnd, C.cut, ease.in), zA = lerp(PAGE_Z, PAGE_Z + 0.03, span(t, 0, C.beholdEnd));
  const z = lerp(zA, 1.62, push), P = [lerp(PA[0], PE[0], push), lerp(PA[1], PE[1], push)], S = [lerp(SA[0], SE[0], push), lerp(SA[1], SE[1], push)];
  ctx.save(); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, api.W, api.H);
  // the hall behind the page (page 1 blurred and dimmed), so the band below it is the same world, not a black bar
  ctx.drawImage(IM.hall, 0, 0, 1280, 720); ctx.fillStyle = 'rgba(6,6,8,.35)'; ctx.fillRect(0, 0, 1280, 720);
  ctx.translate(S[0], S[1]); ctx.scale(z, z); ctx.translate(-P[0], -P[1]);
  // the page as an object: a drop shadow and a thin paper edge
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.75)'; ctx.shadowBlur = 28 / z; ctx.shadowOffsetY = 8 / z; ctx.fillStyle = '#0b0b0d'; ctx.fillRect(0, 0, 1280, 720); ctx.restore();
  // the page itself, with the Mechanic's chin block (p1.jpg px) dropping with her voice on "Behold." (SCION 47)
  api.sprite(ctx, IM.p1, { x: 0, y: 0, pivot: [0, 0], scale: 1280 / IM.p1.width, jaw: { x0: 1260, y0: 274, x1: 1298, y1: 298, open: 2.0 * api.env('THE MECHANIC', t), colour: '#4a1a16' } });
  // the machine wakes under her gesture
  const glow = span(t, C.behold, C.behold + 0.5) * (0.6 + 0.4 * api.env('THE MECHANIC', t)) + push;
  if (glow > 0.01) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(655, 300, 10, 655, 300, 230);
    g.addColorStop(0, `rgba(255,140,60,${0.32 * glow})`); g.addColorStop(1, 'rgba(255,107,53,0)'); ctx.fillStyle = g; ctx.fillRect(400, 40, 520, 520); ctx.restore(); }
  // the card arm: attention (the machine) → intention → gesture (lift and present) → hold
  const lift = span(t, C.behold - 0.12, C.behold + 0.42, ease.back), rot = -0.22 * lift + 0.03 * Math.sin(Math.max(0, t - C.behold) * 9) * pulse(t, C.behold + 0.4, C.beholdEnd, 0.2);
  const px = (ARM.box[0] + ARM.pivot[0] * IM.arm.width) * P1, py = (ARM.box[1] + ARM.pivot[1] * IM.arm.height) * P1;
  ctx.drawImage(armHole, ARM.box[0] * P1, ARM.box[1] * P1, IM.arm.width * P1, IM.arm.height * P1);
  api.sprite(ctx, IM.arm, { x: px, y: py, pivot: ARM.pivot, scale: P1, rot, shadow: 6 * lift });
  // the card catches the light as it is presented
  const glint = pulse(t, C.behold + 0.3, C.behold + 0.7, 0.15);
  if (glint > 0.01) { ctx.save(); ctx.translate(px, py); ctx.rotate(rot); ctx.globalCompositeOperation = 'lighter'; const gx = (2075 - ARM.box[0] - ARM.pivot[0] * IM.arm.width) * P1, gy = (560 - ARM.box[1] - ARM.pivot[1] * IM.arm.height) * P1;
    const g = ctx.createRadialGradient(gx, gy, 0, gx, gy, 40); g.addColorStop(0, `rgba(255,240,210,${0.55 * glint})`); g.addColorStop(1, 'rgba(255,240,210,0)'); ctx.fillStyle = g; ctx.fillRect(gx - 40, gy - 40, 80, 80); ctx.restore(); }
  ctx.strokeStyle = 'rgba(244,241,234,.35)'; ctx.lineWidth = 1.5 / z; ctx.strokeRect(0, 0, 1280, 720);
  ctx.restore();
  api.vignette(ctx, 0.45 + 0.3 * push);
}

// ---------------- shot B: the Storyteller ----------------
function shotB(ctx, t, api, C) {
  const { span, ease, lerp, clamp, pulse } = api;
  ctx.drawImage(IM.hall, 0, 0, 1280, 720);
  ctx.fillStyle = 'rgba(6,6,8,.5)'; ctx.fillRect(0, 0, 1280, 720);
  { const g = ctx.createLinearGradient(0, 380, 0, 720); g.addColorStop(0, 'rgba(6,6,8,0)'); g.addColorStop(1, 'rgba(6,6,8,.75)'); ctx.fillStyle = g; ctx.fillRect(0, 380, 1280, 340); }
  const intro = span(t, C.cut, C.cut + 0.35, ease.out);
  // camera: a held frame, then the push onto the mouth for "A story is born"
  const cam = span(t, C.whir + 0.1, C.born + 0.15, ease.inOut), z = lerp(1.035 - 0.035 * intro, 1.15, cam);
  const F = [640, lerp(360, 420, cam)], S = [640, lerp(360, 330, cam)];
  ctx.save(); ctx.translate(S[0], S[1]); ctx.scale(z, z); ctx.translate(-F[0], -F[1]);

  const toks = Object.fromEntries(TOKENS.map(n => [n.id, G.token(n.id, t)]));
  // axles: the discs belong to the machine
  ctx.save(); ctx.strokeStyle = '#6b4f27'; ctx.lineWidth = 16; ctx.lineCap = 'round';
  for (const D of [DISC.F, DISC.A]) { ctx.beginPath(); ctx.moveTo(D.cx, D.cy); ctx.lineTo(MACHINE.x + MACHINE.w / 2, D.cy + 40); ctx.stroke(); }
  ctx.strokeStyle = '#a57c3c'; ctx.lineWidth = 4; for (const D of [DISC.F, DISC.A]) { ctx.beginPath(); ctx.moveTo(D.cx, D.cy - 4); ctx.lineTo(MACHINE.x + MACHINE.w / 2, D.cy + 36); ctx.stroke(); }
  ctx.restore();
  for (const s of ['F', 'A']) drawDisc(ctx, t, api, s, toks, C);
  // the machine: a small kick at every lock, the clock face warms while it works
  let kick = 0; for (const n of TOKENS) kick += pulse(t, G.lock[n.id] - 0.02, G.lock[n.id] + 0.1, 0.05);
  kick += 2 * pulse(t, C.click - 0.04, C.click + 0.14, 0.06);
  const whir = pulse(t, C.whir - 0.1, C.whir + 0.6, 0.1), jx = whir * 1.6 * Math.sin(t * 91), jy = -3 * kick + whir * 1.2 * Math.cos(t * 77);
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
  ctx.drawImage(machineFaded, MACHINE.x + jx, MACHINE.y + jy, MACHINE.w, MACHINE.h); ctx.restore();
  // it stands on the floor: the cut's flat base sinks into shadow, with a contact shadow under it
  { const by = MACHINE.y + MACHINE.h, e = ctx.createRadialGradient(0, 0, 0, 0, 0, 1); e.addColorStop(0, 'rgba(0,0,0,.7)'); e.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.save(); ctx.translate(MACHINE.x + MACHINE.w / 2, by - 2); ctx.scale(MACHINE.w * 0.62, 18); ctx.fillStyle = e; ctx.beginPath(); ctx.arc(0, 0, 1, 0, 2 * Math.PI); ctx.fill(); ctx.restore(); }
  const warm = clamp(span(t, C.wait, C.wait + 0.6) * 0.5 + whir + 0.6 * pulse(t, C.story, C.born + 0.4, 0.2));
  if (warm > 0.01) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(MOUTH.x, MOUTH.y, 4, MOUTH.x, MOUTH.y, 90);
    g.addColorStop(0, `rgba(255,150,70,${0.45 * warm})`); g.addColorStop(1, 'rgba(255,107,53,0)'); ctx.fillStyle = g; ctx.fillRect(MOUTH.x - 90, MOUTH.y - 90, 180, 180); ctx.restore(); }
  // the tale strip feeds out of the mouth
  drawTale(ctx, t, api, C);
  // the sentence row
  drawRow(ctx, t, api, toks, C);
  // the source pages and the holes the fragments leave
  drawInsets(ctx, t, api, C, 1 - cam);
  // fragments in flight, each with a thread back to where it was cut
  for (const n of TOKENS) { const s = toks[n.id]; if (s.state === 'flight') drawFlight(ctx, n, s, api); }
  drawMuse(ctx, t, api, C);
  ctx.restore();
  drawLog(ctx, t, api, C, 1 - cam);
  api.vignette(ctx, 0.5);
  if (t < C.cut + 0.08) { ctx.fillStyle = `rgba(255,220,190,${0.25 * (1 - (t - C.cut) / 0.08)})`; ctx.fillRect(0, 0, 1280, 720); }
}

function drawToken(ctx, n, s, api, o = {}) {
  const [w, h] = tokenSize(n), k = n.scale * s.s, im = IM[n.id];
  api.sprite(ctx, im, { x: s.x, y: s.y, scale: k, rot: s.rot || 0, shadow: o.shadow ?? 8, alpha: o.alpha });
}

function drawDisc(ctx, t, api, s, toks, C) {
  const D = DISC[s], th = G.theta(s, t), om = G.omega(s, t), awake = api.span(t, C.wait - 0.1, C.wait + 0.4);
  ctx.save(); ctx.translate(D.cx, D.cy);
  // body
  const g = ctx.createRadialGradient(0, 0, 20, 0, 0, D.R); g.addColorStop(0, '#2a241d'); g.addColorStop(1, '#141210');
  ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 8; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, D.R, 0, 2 * Math.PI); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.lineWidth = 7; ctx.strokeStyle = '#a57c3c'; ctx.stroke(); ctx.lineWidth = 2; ctx.strokeStyle = '#3b2c17'; ctx.beginPath(); ctx.arc(0, 0, D.R - 7, 0, 2 * Math.PI); ctx.stroke();
  // rim teeth turn with the disc; at speed they smear into arcs
  ctx.save(); ctx.rotate(th); ctx.fillStyle = '#c99a4e';
  for (let i = 0; i < 36; i++) { const a = i * Math.PI / 18; ctx.save(); ctx.rotate(a); ctx.fillRect(D.R - 2, -4, 9, 8); ctx.restore(); }
  ctx.restore();
  const sp = Math.abs(om);
  if (sp > 6) { ctx.save(); ctx.strokeStyle = `rgba(255,190,120,${Math.min(0.5, (sp - 6) / 30)})`; ctx.lineWidth = 3;
    for (let i = 0; i < 6; i++) { const a = th + i * Math.PI / 3; ctx.beginPath(); ctx.arc(0, 0, D.R - 18, a, a - Math.sign(om) * Math.min(0.9, sp / 60)); ctx.stroke(); } ctx.restore(); }
  // hub: the machine's own gear (page 10)
  ctx.save(); ctx.rotate(th); const hr = 66; ctx.beginPath(); ctx.arc(0, 0, hr * 0.88, 0, 2 * Math.PI); ctx.clip(); ctx.drawImage(IM.disc, -hr, -hr, 2 * hr, 2 * hr); ctx.restore();
  ctx.lineWidth = 3; ctx.strokeStyle = '#5a4120'; ctx.beginPath(); ctx.arc(0, 0, hr * 0.88, 0, 2 * Math.PI); ctx.stroke();
  // slots: typed frames that turn with the disc
  for (let k = 0; k < 3; k++) { const a = th + slotAngle(s, k), x = D.r * Math.cos(a), y = D.r * Math.sin(a);
    const occupied = TOKENS.some(n => discOf(n) === D && n.slot === k && ['disc'].includes(toks[n.id].state));
    const atIntake = Math.abs(Math.atan2(Math.sin(a - INTAKE), Math.cos(a - INTAKE))) < 0.12;
    const want = TOKENS.find(n => discOf(n) === D && n.slot === k && toks[n.id].state === 'flight');
    ctx.save(); ctx.translate(x, y); ctx.setLineDash([5, 4]); ctx.lineWidth = 1.5;
    ctx.strokeStyle = `rgba(255,107,53,${occupied ? 0.0 : (0.25 + 0.5 * awake) * (want && atIntake ? 1.6 : 1)})`;
    ctx.beginPath(); ctx.roundRect(-66, -31, 132, 62, 6); ctx.stroke(); ctx.setLineDash([]);
    if (!occupied) { ctx.fillStyle = `rgba(255,107,53,${0.35 + 0.35 * awake})`; ctx.font = '700 11px "JetBrains Mono"'; ctx.textAlign = 'center'; ctx.fillText(`${D.type} ${k}`, 0, 4); }
    ctx.restore(); }
  ctx.restore();
  // tokens riding the disc (kept upright, like gondolas)
  for (const n of TOKENS) if (discOf(n) === D && toks[n.id].state === 'disc') drawToken(ctx, n, toks[n.id], api);
  // intake pawl and type label
  const lk = TOKENS.filter(n => discOf(n) === D).reduce((a, n) => a + api.pulse(t, G.lock[n.id] - 0.03, G.lock[n.id] + 0.16, 0.05), 0);
  ctx.save(); ctx.translate(D.cx, D.cy - D.R - 4); ctx.fillStyle = lk > 0.05 ? '#ffd2b8' : ORANGE; ctx.beginPath(); ctx.moveTo(-9, -12 - 4 * lk); ctx.lineTo(9, -12 - 4 * lk); ctx.lineTo(0, 2 - 4 * lk); ctx.fill();
  ctx.font = '700 13px "JetBrains Mono"'; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(244,241,234,.8)'; ctx.fillText(D.label, 0, -18); ctx.restore();
}
const discOf = n => n.type === 'FIGURE' ? DISC.F : DISC.A;

function drawFlight(ctx, n, s, api) {
  const I = INSET[n.src.inset], [bx0, by0, bx1, by1] = n.src.box, [hx, hy] = pageToInset(I, (bx0 + bx1) / 2, (by0 + by1) / 2);
  ctx.save(); ctx.strokeStyle = 'rgba(255,107,53,.75)'; ctx.lineWidth = 1.4; ctx.setLineDash([4, 4]);
  ctx.beginPath(); ctx.moveTo(hx, hy); ctx.quadraticCurveTo((hx + s.x) / 2, Math.min(hy, s.y) - 30, s.x, s.y); ctx.stroke(); ctx.restore();
  drawToken(ctx, n, s, api, { shadow: 16 });
  const [w, h] = tokenSize(n);
  ctx.save(); ctx.font = '700 11px "JetBrains Mono"'; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(8,8,10,.7)';
  const lab = `p${n.src.page} · ${bx0},${by0}`; const tw = ctx.measureText(lab).width + 10; ctx.fillRect(s.x - tw / 2, s.y + h * s.s / 2 + 4, tw, 16);
  ctx.fillStyle = ORANGE; ctx.fillText(lab, s.x, s.y + h * s.s / 2 + 16); ctx.restore();
}

function drawInsets(ctx, t, api, C, vis = 1) {
  const show = { p8: vis * api.span(t, C.takes - 0.25, C.takes + 0.15, api.ease.out), p4: vis * api.span(t, C.actions - 0.3, C.actions + 0.1, api.ease.out) };
  for (const key of ['p8', 'p4']) { const I = INSET[key], a = show[key]; if (a <= 0) continue;
    ctx.save(); ctx.globalAlpha = a; ctx.translate(0, -12 * (1 - a));
    ctx.shadowColor = 'rgba(0,0,0,.7)'; ctx.shadowBlur = 14; ctx.drawImage(IM['inset_' + key], I.x, I.y, I.w, I.h); ctx.shadowColor = 'transparent';
    ctx.strokeStyle = 'rgba(244,241,234,.55)'; ctx.lineWidth = 1; ctx.strokeRect(I.x + .5, I.y + .5, I.w - 1, I.h - 1);
    ctx.font = '700 11px "JetBrains Mono"'; ctx.fillStyle = 'rgba(8,8,10,.8)'; ctx.fillRect(I.x, I.y + I.h, 44, 16); ctx.fillStyle = ORANGE; ctx.fillText(`page ${key.slice(1)}`, I.x + 4, I.y + I.h + 12);
    for (const n of TOKENS) { if (n.src.inset !== key) continue; const [x0, y0] = pageToInset(I, n.src.box[0], n.src.box[1]), [x1, y1] = pageToInset(I, n.src.box[2], n.src.box[3]);
      const sp = G.rule('split', n.id), cue = n.type === 'FIGURE' ? C.figures : C.actions;
      if (t >= sp.t) { ctx.fillStyle = '#0b0b0d'; ctx.fillRect(x0, y0, x1 - x0, y1 - y0); ctx.setLineDash([3, 2]); ctx.strokeStyle = 'rgba(255,107,53,.9)'; ctx.lineWidth = 1; ctx.strokeRect(x0 + .5, y0 + .5, x1 - x0 - 1, y1 - y0 - 1); ctx.setLineDash([]); }
      else { const hl = api.span(t, cue - 0.1, cue + 0.25) * (0.6 + 0.4 * Math.sin(t * 12)); if (hl > 0.02) { ctx.strokeStyle = `rgba(255,107,53,${hl})`; ctx.lineWidth = 2; ctx.strokeRect(x0 - 1, y0 - 1, x1 - x0 + 2, y1 - y0 + 2); } } }
    ctx.restore(); }
}

function drawRow(ctx, t, api, toks, C) {
  const inRow = TOKENS.filter(n => ['drop', 'row', 'merge'].includes(toks[n.id].state));
  if (!inRow.length) return;
  const settled = TOKENS.every(n => ['row', 'merge', 'gone'].includes(toks[n.id].state)), lockA = api.span(t, C.click - 0.04, C.click + 0.06), fade = 1 - api.span(t, C.whir - 0.05, C.whir + 0.25);
  if (settled && fade > 0) { ctx.save(); ctx.globalAlpha = fade;
    // typed positions and the edges of the sentence graph
    ctx.font = '700 10px "JetBrains Mono"'; ctx.textAlign = 'center';
    for (let i = 0; i < 6; i++) { ctx.fillStyle = i % 2 ? 'rgba(182,227,107,.8)' : 'rgba(255,179,71,.85)'; ctx.fillText(i % 2 ? 'ACTION' : 'FIGURE', rowX(i), ROW.y + 48); }
    ctx.strokeStyle = `rgba(255,107,53,${0.4 + 0.6 * lockA})`; ctx.lineWidth = 2;
    for (let i = 0; i < 5; i++) { const x0 = rowX(i) + tokenSize(node(G.order(t)[i]))[0] / 2 + 4, x1 = rowX(i + 1) - tokenSize(node(G.order(t)[i + 1]))[0] / 2 - 4; if (x1 > x0) { ctx.beginPath(); ctx.moveTo(x0, ROW.y); ctx.lineTo(x1, ROW.y); ctx.stroke(); } }
    if (lockA > 0) { ctx.strokeStyle = `rgba(255,107,53,${lockA})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(rowX(0) - 84, ROW.y - 42, rowX(5) - rowX(0) + 168, 84, 10); ctx.stroke();
      const fl = api.pulse(t, C.click - 0.04, C.click + 0.2, 0.08); if (fl > 0) { ctx.fillStyle = `rgba(255,200,160,${0.18 * fl})`; ctx.fill(); } }
    ctx.restore(); }
  // drawn back to front so a swapping token passes over its neighbours
  const order = inRow.slice().sort((a, b) => (toks[a.id].swapping ? 1 : 0) - (toks[b.id].swapping ? 1 : 0));
  for (const n of order) { const s = toks[n.id]; drawToken(ctx, n, s, api, { shadow: s.swapping ? 18 : 8, alpha: s.state === 'merge' ? 1 - 0.6 * s.u : 1 }); }
}

function drawTale(ctx, t, api, C) {
  const r = G.R.find(r => r.op === 'emit'); if (t < r.t0) return;
  const u = api.span(t, r.t0, r.t, api.ease.out), im = IM.tale, k = 0.62, w = im.width * k, h = im.height * k;
  const settle = api.pulse(t, r.t - 0.05, r.t + 0.35, 0.12);
  ctx.save(); ctx.beginPath(); ctx.rect(MOUTH.x - 200, MOUTH.y - 4, 400, 400); ctx.clip();
  api.sprite(ctx, im, { x: MOUTH.x - 8, y: MOUTH.y - 6 - (1 - u) * h + 3 * settle, pivot: [0.42, 0.0], scale: k, rot: 0.04 * (1 - u), shadow: 12 });
  ctx.restore();
  // its lineage, once it has landed
  const lin = api.span(t, r.t - 0.1, r.t + 0.35);
  if (lin > 0) { ctx.save(); ctx.globalAlpha = lin; ctx.font = '700 10px "JetBrains Mono"'; ctx.textAlign = 'left'; ctx.fillStyle = 'rgba(8,8,10,.75)';
    const lab = 'TALE · page 2 · 1657,1050  <-  6 tokens (page 8 ×5, page 4 ×1)'; const tw = ctx.measureText(lab).width + 10;
    ctx.fillRect(MOUTH.x - 120 - tw, MOUTH.y + 120, tw, 15); ctx.fillStyle = ORANGE; ctx.fillText(lab, MOUTH.x - 115 - tw, MOUTH.y + 131); ctx.restore(); }
}

function drawMuse(ctx, t, api, C) {
  const ex = G.R.find(r => r.op === 'exit'), t0 = C.cut + 0.45; if (t < t0 || t > ex.t1 + 0.05) return;
  const inA = api.span(t, t0, ex.t, api.ease.out), out = api.span(t, ex.t, ex.t1, api.ease.in);
  const x = api.lerp(-120, 470, inA) + api.lerp(0, -380, out) + 10 * api.noise(t * 1.3, 3), y = api.lerp(40, 140, inA) + api.lerp(0, -260, out) + 8 * api.noise(t * 1.1, 7);
  const a = api.span(t, t0, t0 + 0.4) * (1 - out);
  ctx.save(); ctx.globalAlpha = 0.9 * a; ctx.translate(x, y); ctx.rotate(-0.25 * out); ctx.drawImage(IM.ghost, -135, -92, 270, 185);
  if (t > ex.t - 0.05) { const r = api.span(t, ex.t - 0.05, ex.t + 0.2); ctx.font = '700 12px "JetBrains Mono"'; ctx.textAlign = 'center'; ctx.fillStyle = `rgba(255,107,53,${r})`; ctx.fillText('MUSE · untyped · no slot', 0, 104); }
  ctx.restore();
}

function ruleText(r) {
  const nm = id => (node(id).name || id).toUpperCase();
  switch (r.op) {
    case 'split': return `SPLIT   page ${node(r.node).src.page} -> ${nm(r.node)} : ${node(r.node).type}`;
    case 'enter': return `ENTER   ${nm(r.node)} -> ${r.disc === 'F' ? 'FIGURES' : 'ACTIONS'} slot ${r.slot}`;
    case 'exit': return 'EXIT    MUSE : untyped, rejected';
    case 'replace': { const o = G.order(r.t0); return `SWAP    ${nm(o[r.a])} <-> ${nm(o[r.b])} : ${node(o[r.a]).type}`; }
    case 'lock': return 'LOCK    FIGURE ACTION FIGURE ACTION FIGURE ACTION';
    case 'merge': return 'MERGE   6 tokens -> TALE';
    case 'emit': return 'EMIT    TALE -> strip';
  }
  return r.op;
}
function drawLog(ctx, t, api, C, vis = 1) {
  const rs = G.log(t, 3); if (!rs.length || vis <= 0.01) return;
  const a = vis;
  ctx.save(); ctx.font = '700 13px "JetBrains Mono"'; ctx.textAlign = 'center';
  { const wmax = Math.max(...rs.map(r => ctx.measureText(ruleText(r)).width)); ctx.fillStyle = `rgba(8,8,10,${0.55 * a})`; ctx.beginPath(); ctx.roundRect(640 - wmax / 2 - 12, 10, wmax + 24, 60, 6); ctx.fill(); }
  rs.forEach((r, i) => { const age = t - (r.t0 ?? r.t), newest = i === rs.length - 1; const y = 26 + (i + (3 - rs.length)) * 17;
    ctx.fillStyle = newest ? `rgba(255,107,53,${a * Math.min(1, 0.4 + age * 4)})` : `rgba(201,194,184,${a * 0.55})`; ctx.fillText(ruleText(r), 640, y); });
  ctx.restore();
}
