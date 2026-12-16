// films/onyx/M-44/R1/scene.js — M-44 THE VICTOR vs THE DEVIL · R1 "I have won"
// Lead swarm SCION 64, Parabolas (etc.): three curves with different causes, seen first, then measured.
//   S1 the arrow's flight through six axe eyes (a tracked trajectory: our simulation, one sample per frame)
//   S2 the hand that still holds the bow (a static drawn outline, bent and strung)
//   S3 the rope cut at the strike (a static drawn outline of a falling strand)
//   S4 replay with fitted guides, each marked MODEL; from inside the "parasites" sentence, every miss in place by "host",
//      the whole sheet held through "I have restored order." (repair after independent critique)
//   S5 guides gone: on "order", a push in on the bow's curled upper limb, still in the hand
// Records (samples, fit methods, coefficients, residuals) are in assets/fits.json, written by measure.py.
// Every time below is taken from seg.json (lines and the voice envelope), so a re-voiced line moves the cuts with it.

let I = {}, F, R, off, dust;
const ORANGE = '#ff6b35', GREEN = '#8fd16a', BLUE = '#6fc3ff', RED = '#ff4d4d', INK = '#f4f1ea';

export async function setup(api) {
  for (const n of ['hall_p8.jpg', 'axe.png', 'arrow.png', 'victor.png', 'bow.png', 'rope.png', 'p5_plate.jpg', 'p3_bow.jpg', 'p5_rope.jpg'])
    I[n.split('.')[0]] = await api.img('assets/' + n);
  F = await api.json('assets/fits.json'); R = F.records;
  off = document.createElement('canvas'); off.width = api.W; off.height = api.H;
  const r = api.rand(44); dust = Array.from({ length: 14 }, () => ({ a: -Math.PI / 2 - 1.3 + r() * 2.2, v: 60 + r() * 160, s: 1.5 + r() * 2.5 }));
  cues(api);
}

// ---------- transition anchors from the voice (native primitive: transition anchors and source sound events) ----------
let C;
function cues(api) {
  const L1 = api.lineAt(2), L2 = api.lineAt(4), e = api.seg.env['THE VICTOR'], fps = api.fps;
  // phrases inside L2: silences of >= 4 frames under 0.02
  const runs = []; let s = null;
  for (let i = Math.round(L2.t0 * fps); i <= Math.round(L2.t1 * fps); i++) {
    if (e[i] < 0.02) { if (s === null) s = i; } else { if (s !== null && i - s >= 4) runs.push([s / fps, i / fps]); s = null; }
  }
  const p2 = runs[0] ? runs[0][1] : 4.33, p3 = runs[1] ? runs[1][1] : 6.96;
  // "order": the last dip (< .05) inside the last phrase
  let order = p3 + 1.0; for (let i = Math.round((p3 + 0.3) * fps); i < Math.round(L2.t1 * fps) - 4; i++) if (e[i] < 0.05) order = (i + 2) / fps;
  const p2end = runs[1] ? runs[1][0] : 6.67, strike = p2 + 0.26;
  // Repair (after independent critique): the comparison used to start at the end of the second sentence and fail on "order",
  // so the finished sheet was on screen for under a second. Now it starts inside the "parasites" sentence, once the cut strand
  // has nearly settled; every mismatch is in place by the end of "host", and the whole sheet is held through
  // "I have restored order." The cut to the unannotated close-up of the bow's curled limb lands on "order".
  const cut3 = strike + 0.70, fail = p2end - 0.25, full = fail + 0.08, HOLD = 1.55;
  C = { L1, L2, p2, p2end, p3, order, fail, full,
    cut1: (L1.t1 + L2.t0) / 2, cut2: p2 - 0.12, cut3, cut4: Math.max(order + 0.05, full + HOLD),
    strike, hit: R.arrow.hit.t };
  // house subtitles stay on; their cards for the long line are cut at its sentences and timed by the pauses in the voice
  const sents = L2.text.match(/[^.!?]+[.!?]+/g).map(x => x.trim());
  if (sents.length === 3) { L2._c = [{ text: sents[0], t0: L2.t0, t1: p2 }, { text: sents[1], t0: p2, t1: p3 }, { text: sents[2], t0: p3, t1: L2.t1 }]; L2._m = 84; }
}

// ---------- S1 · the arrow through the axes ----------
const AXE_S = 0.27;
function drawAxe(ctx, x, y, socketOnly) {
  const im = I.axe, [ex, ey] = R.axe_eye_png; ctx.save(); ctx.translate(x, y);
  if (socketOnly) { ctx.beginPath(); ctx.rect(-25, -14, 50, 28); ctx.clip(); }          // only the eye's ring, redrawn over the shaft
  ctx.rotate(R.axe_rotation_rad); ctx.scale(AXE_S, AXE_S); ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = socketOnly ? 0 : 30;
  ctx.drawImage(im, -ex, -ey); ctx.restore();
}
function arrowAt(t) {                                    // tracked flight: interpolate the per-frame samples from measure.py
  const fl = R.arrow.flight, h = R.arrow.hit; if (t < fl[0].t) return null;
  const pts = fl.concat([h]); if (t >= h.t) return { x: h.x, y: h.y, ang: h.ang, stuck: t - h.t };
  let i = 0; while (pts[i + 1].t <= t) i++; const a = pts[i], b = pts[i + 1], u = (t - a.t) / (b.t - a.t);
  return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, ang: a.ang + (b.ang - a.ang) * u, stuck: -1 };
}
function drawArrow(ctx, p, t, api) {
  const im = I.arrow, tipX = 23, tipY = 392, axis = Math.atan2(363, -168);
  let ang = p.ang; if (p.stuck >= 0) ang += 0.07 * Math.exp(-p.stuck / 0.16) * Math.sin(2 * Math.PI * 9 * p.stuck);
  ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(ang - axis); const s = 0.55 * (1 + 0.03 * api.noise(t * 14, 3)); ctx.scale(s, s);
  ctx.shadowColor = 'rgba(255,120,40,.55)'; ctx.shadowBlur = 18; ctx.drawImage(im, -tipX, -tipY); ctx.restore();
}
function shotArrow(ctx, t, api, o = {}) {
  const EY = R.arrow.eyes.y, EX = R.arrow.eyes.x; const h = R.arrow.hit;
  const sh = t > h.t ? 5 * Math.exp(-(t - h.t) / 0.09) * Math.sin((t - h.t) * 90) : 0;
  ctx.save(); ctx.translate(sh, sh * 0.4);
  api.cover(ctx, I.hall_p8, -10, -10, api.W + 20, api.H + 20, { zoom: 1.04 + 0.03 * api.span(t, 0, 2), cx: 0.5, cy: 0.42 });
  ctx.fillStyle = 'rgba(6,8,14,.52)'; ctx.fillRect(-10, -10, api.W + 20, api.H + 20);
  // the wall the arrow strikes: a timber post at the right
  const wx = h.x - 6; const g = ctx.createLinearGradient(wx, 0, wx + 70, 0); g.addColorStop(0, '#3a2a1e'); g.addColorStop(.5, '#5a3f2a'); g.addColorStop(1, '#22180f');
  ctx.fillStyle = g; ctx.fillRect(wx, 60, 70, 640); ctx.strokeStyle = '#0d0907'; ctx.lineWidth = 3; ctx.strokeRect(wx, 60, 70, 640);
  for (let k = 0; k < 6; k++) { ctx.strokeStyle = 'rgba(10,6,4,.5)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(wx + 12 + k * 9, 70); ctx.lineTo(wx + 10 + k * 9 + 4 * Math.sin(k), 690); ctx.stroke(); }
  // posts that hold the axe heads in one row (a construction: the row is straight because it was set straight)
  for (const x of EX) {
    ctx.fillStyle = '#2b2018'; ctx.fillRect(x - 5, EY + 30, 10, 400); ctx.fillStyle = 'rgba(255,200,140,.12)'; ctx.fillRect(x - 5, EY + 30, 3, 400);
  }
  for (const x of EX) drawAxe(ctx, x, EY, false);
  // trail: the samples the arrow actually passed, one per frame (shown faint: a trace, not a guide)
  const tt = o.replay ?? t; const p = arrowAt(tt);
  if (o.trail !== false) for (const s of R.arrow.flight.concat([h])) if (s.t <= tt && s.x > -20) {
    ctx.fillStyle = `rgba(255,230,200,${o.trailAlpha ?? .7})`; ctx.beginPath(); ctx.arc(s.x, s.y, 3.2, 0, 7); ctx.fill(); }
  if (p) {
    drawArrow(ctx, p, tt, api);
    for (const x of EX) if (Math.abs(p.x - x) < 120) drawAxe(ctx, x, EY, true);     // the eye's ring is in front of the shaft
    if (p.stuck >= 0) {                                                                 // contact: splinters off the post
      for (const d of dust) { const u = p.stuck; if (u > 0.6) break; const r = d.v * u, a = d.a;
        ctx.fillStyle = `rgba(200,170,130,${0.8 * (1 - u / 0.6)})`; ctx.fillRect(h.x + Math.cos(a) * r - 6, h.y + Math.sin(a) * r + 120 * u * u, d.s, d.s); }
    }
  }
  ctx.restore();
  if (!o.noVignette) api.vignette(ctx, .6);
}

// ---------- S2 / S5 · the hand that still holds the bow ----------
const VS = 1.04, HAND_PNG = [34, 402], HAND_PAGE = [1755, 930], VIC_ORIGIN = [1721, 528], BOW_ORIGIN = [1550, 774];
function bowPose(t) {
  const u = t - C.cut1, sep = C.L2.t0 + 0.25;                         // "separated": the hand lifts the bow a little, then settles
  const lift = -0.07 * api_span(t, sep, sep + 0.45) + 0.07 * api_span(t, sep + 1.1, sep + 1.9);
  const hum = u > 0 ? 0.035 * Math.exp(-u / 0.55) * Math.sin(2 * Math.PI * 4.2 * u) : 0;
  const lower = t > C.cut4 ? 0.035 * api_span(t, C.cut4, C.cut4 + 0.6) : 0;   // the end: lowered, still held
  return { rot: lift + hum + lower, string: u > 0 ? 5 * Math.exp(-u / 0.45) * Math.sin(2 * Math.PI * 11 * u) : 0 };
}
let api_span;
function shotBow(ctx, t, api, o = {}) {
  api_span = (x, a, b) => api.span(x, a, b, api.ease.inOut);
  const z = o.zoom ?? 1, hand = [560, 440];
  api.cover(ctx, I.hall_p8, 0, 0, api.W, api.H, { zoom: 1.25, cx: 0.33, cy: 0.42 });
  ctx.fillStyle = 'rgba(6,8,14,.3)'; ctx.fillRect(0, 0, api.W, api.H);
  ctx.save();
  const focus = o.focus || [640, 360]; ctx.translate(640, 360); ctx.scale(z, z); ctx.translate(-focus[0], -focus[1]);
  const P = (px, py) => [hand[0] + (px - HAND_PAGE[0]) * VS, hand[1] + (py - HAND_PAGE[1]) * VS];     // page 3 -> screen
  const pose = bowPose(t), breath = Math.sin(2 * Math.PI * t / 2.7);
  // torchlight on the wall behind the bow, so its curve reads against the dark arch
  { const [gx, gy] = P(1640, 850), gl = ctx.createRadialGradient(gx, gy, 10, gx, gy, 260); gl.addColorStop(0, 'rgba(150,170,190,.34)'); gl.addColorStop(1, 'rgba(150,170,190,0)');
    ctx.fillStyle = gl; ctx.fillRect(gx - 300, gy - 300, 600, 600); }
  // bow behind the Victor's hand, turning about the grip
  const grip = [HAND_PAGE[0] - BOW_ORIGIN[0], HAND_PAGE[1] - BOW_ORIGIN[1]];
  ctx.save(); ctx.translate(...P(...HAND_PAGE)); ctx.rotate(pose.rot); ctx.scale(VS, VS); ctx.drawImage(I.bow, -grip[0], -grip[1]); ctx.restore();
  // string: from the upper tip (turning with the bow) to where it passes behind the forearm; it still hums after the shot
  const tipL = [1559 - HAND_PAGE[0], 786 - HAND_PAGE[1]].map(v => v * VS), c = Math.cos(pose.rot), s = Math.sin(pose.rot);
  const tip = [P(...HAND_PAGE)[0] + tipL[0] * c - tipL[1] * s, P(...HAND_PAGE)[1] + tipL[0] * s + tipL[1] * c], end = P(1756, 850);
  const mx = (tip[0] + end[0]) / 2, my = (tip[1] + end[1]) / 2, nx = -(end[1] - tip[1]), ny = end[0] - tip[0], nl = Math.hypot(nx, ny);
  ctx.strokeStyle = '#15181d'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(...tip);
  ctx.quadraticCurveTo(mx + nx / nl * pose.string * 2, my + ny / nl * pose.string * 2, ...end); ctx.stroke();
  // the Victor
  const talk = api.env('THE VICTOR', t);
  api.sprite(ctx, I.victor, { x: hand[0], y: hand[1], pivot: [HAND_PNG[0] / I.victor.width, HAND_PNG[1] / I.victor.height], scale: VS, sy: 1 + 0.004 * breath,
    jaw: { x0: 133, y0: 91, x1: 168, y1: 112, open: 2.6 * talk, colour: '#1c1210' } });
  ctx.restore();
  const fl = ctx.createLinearGradient(0, 560, 0, 720); fl.addColorStop(0, 'rgba(4,5,8,0)'); fl.addColorStop(.55, 'rgba(4,5,8,.75)'); fl.addColorStop(1, 'rgba(4,5,8,.97)');
  ctx.fillStyle = fl; ctx.fillRect(0, 560, api.W, 160);                              // the floor falls into shadow below the knees (the cut ends there)
  api.vignette(ctx, .5);
}

// ---------- S3 · the rope cut at the strike ----------
function ropeView(t) {                                  // page-5 window: slow push toward the strike
  const k = api_span(t, C.cut2, C.cut3), w = 1420 - 180 * k, cx = 770 + 20 * k, cy = 905 + 15 * k;
  return { x0: cx - w / 2, y0: cy - w * 9 / 32, w, s: 1280 / w };
}
function shotRope(ctx, t, api) {
  api_span = (x, a, b) => api.span(x, a, b, api.ease.inOut);
  const v = ropeView(t), u = t - C.strike, sh = u > 0 ? 6 * Math.exp(-u / 0.1) * Math.sin(u * 80) : 0;
  const ps = I.p5_plate.width / 2881;
  ctx.save(); ctx.translate(sh, -sh * 0.5);
  ctx.drawImage(I.p5_plate, v.x0 * ps, v.y0 * ps, v.w * ps, v.w * 9 / 16 * ps, 0, 0, api.W, api.H);
  const S = (px, py) => [(px - v.x0) * v.s, (py - v.y0) * v.s];
  // the strand: raised and taut before the strike, then it falls into the curve the page drew (angle 0 = as drawn)
  const th = u < 0 ? 0.24 : 0.24 * Math.exp(-u / 0.33) * Math.cos(2 * Math.PI * u / 0.95);
  const pv = [800 - 287, 975 - 960]; ctx.save(); ctx.translate(...S(800, 975)); ctx.rotate(th); ctx.scale(v.s, v.s);
  ctx.shadowColor = 'rgba(255,140,60,.5)'; ctx.shadowBlur = 14; ctx.drawImage(I.rope, -pv[0], -pv[1]); ctx.restore();
  // strike flash
  const f = u < 0 ? 0 : Math.exp(-u / 0.18); if (f > 0.01) { const [sx, sy] = S(800, 975), gr = ctx.createRadialGradient(sx, sy, 0, sx, sy, 260 * f + 40);
    gr.addColorStop(0, `rgba(255,245,220,${0.95 * f})`); gr.addColorStop(.3, `rgba(255,170,80,${0.5 * f})`); gr.addColorStop(1, 'rgba(255,120,40,0)');
    ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = gr; ctx.fillRect(0, 0, api.W, api.H); ctx.globalCompositeOperation = 'source-over'; }
  ctx.restore(); api.vignette(ctx, .55);
}

// ---------- S4 · the comparison: replay with fitted guides (native primitives: curve-family hypotheses, fit residuals) ----------
function tag(ctx, api, x, y, str, col, a = 1, size = 12, align = 'left') {      // a label on its own dark card, so it reads over any picture
  if (a <= 0) return; ctx.save(); ctx.font = `700 ${size}px "JetBrains Mono"`; const w = ctx.measureText(str).width, x0 = align === 'right' ? x - w : x;
  ctx.globalAlpha = a; ctx.fillStyle = 'rgba(8,8,10,.78)'; ctx.fillRect(x0 - 6, y - size, w + 12, size + 6); ctx.restore();
  api.text(ctx, str, x, y, { font: 'JetBrains Mono', size, weight: 700, color: col, alpha: a, align }); }
function panelFrame(ctx, x, y, w, h) { ctx.strokeStyle = 'rgba(244,241,234,.22)'; ctx.lineWidth = 1; ctx.strokeRect(x + .5, y + .5, w - 1, h - 1); }
function dashedPath(ctx, pts, col, w, dash, upto = 1) {
  const n = Math.max(2, Math.round(pts.length * upto)); ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.setLineDash(dash || []); ctx.lineCap = 'round';
  ctx.beginPath(); pts.slice(0, n).forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); ctx.stroke(); ctx.restore();
}
function bracket(ctx, x, y0, y1, col, w = 3) {               // a measured gap, drawn as a bracket between model and source
  ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath();
  ctx.moveTo(x - 9, y0); ctx.lineTo(x + 9, y0); ctx.moveTo(x, y0); ctx.lineTo(x, y1); ctx.moveTo(x - 9, y1); ctx.lineTo(x + 9, y1); ctx.stroke(); ctx.restore();
}
const CALL = 26, MODEL_SZ = 16, SRC_SZ = 14;                  // callouts are short phrases at 26 px (repair: was ~12 px sentences)
function shotCompare(ctx, t, api) {
  api_span = (x, a, b) => api.span(x, a, b, api.ease.inOut);
  ctx.fillStyle = '#0b0b0d'; ctx.fillRect(0, 0, api.W, api.H);
  const t0 = C.cut3, fail = C.fail;
  // A · arrow strip: S1 replayed (the flight runs again at normal speed), cropped to the row
  const A = { x: 24, y: 22, w: 1232, h: 236 }, srcY = 200, k = A.w / api.W;
  const fl0 = R.arrow.flight[0].t, replay = fl0 + Math.max(0, t - t0 - 0.02), hitT = t0 + 0.02 + (R.arrow.hit.t - fl0);
  const o = off.getContext('2d'); o.save(); shotArrow(o, replay, api, { replay, noVignette: true, trailAlpha: .8 }); o.restore();
  ctx.drawImage(off, 0, srcY, api.W, A.h / k, A.x, A.y, A.w, A.h); panelFrame(ctx, A.x, A.y, A.w, A.h);
  const AS = (x, y) => [A.x + x * k, A.y + (y - srcY) * k];
  tag(ctx, api, A.x + 10, A.y + 20, 'TRAJECTORY · simulated flight, tracked per frame', INK, .85, SRC_SZ);
  const la = api_span(t, t0 + 0.1, t0 + 0.4), EY = R.arrow.eyes.y, h = R.arrow.hit;
  if (la > 0) {
    ctx.save(); ctx.beginPath(); ctx.rect(A.x, A.y, A.w, A.h); ctx.clip();
    dashedPath(ctx, [AS(-20, EY), AS(-20 + 1320 * la, EY)], ORANGE, 2.4, [10, 6]);
    // residual ticks appear as the replayed arrow passes each tracked sample: the departure is seen happening
    for (const s of R.arrow.flight.concat([h])) if (s.x > 0 && s.x <= h.x && s.t <= replay) {
      const d = s.y - EY, big = Math.abs(d) > 19; ctx.strokeStyle = big ? RED : ORANGE; ctx.globalAlpha = la * (big ? 1 : .7); ctx.lineWidth = big ? 2.6 : 1.4;
      ctx.beginPath(); ctx.moveTo(...AS(s.x, EY)); ctx.lineTo(...AS(s.x, s.y)); ctx.stroke(); ctx.globalAlpha = 1; }
    ctx.restore();
    tag(ctx, api, A.x + 10, A.y + A.h - 12, 'MODEL · straight line through the six eyes', ORANGE, la, MODEL_SZ);
  }
  const ca = api_span(t, hitT, hitT + 0.15);
  if (ca > 0) {
    const [hx, hy] = AS(h.x, h.y), [, ly] = AS(h.x, EY); ctx.save(); ctx.globalAlpha = ca; bracket(ctx, hx + 34, ly, hy, RED); ctx.restore();
    tag(ctx, api, hx + 20, A.y + A.h - 12, `strikes ${Math.round(R.arrow.guides.line_through_eyes.miss_at_wall)} px below the line`, RED, ca, CALL, 'right');
  }
  // B · bow: the unaltered page-3 crop, with a parabola fitted on the grip half and extended to the tip
  const B = { x: 24, y: 270, w: 608, h: 288 }, bc = R.p3_bow, bs = B.h / bc.saved[1];   // fill the panel's height
  const bz = 1 + 0.03 * api.span(t, t0, C.cut4);
  ctx.save(); ctx.beginPath(); ctx.rect(B.x, B.y, B.w, B.h); ctx.clip();
  const bx0 = B.x + B.w / 2 - bc.saved[0] / 2 * bs * bz, by0 = B.y + B.h / 2 - bc.saved[1] / 2 * bs * bz;
  ctx.drawImage(I.p3_bow, bx0, by0, bc.saved[0] * bs * bz, bc.saved[1] * bs * bz);
  const BS = (px, py) => [bx0 + (px - bc.crop_page_px[0]) * bc.scale * bs * bz, by0 + (py - bc.crop_page_px[1]) * bc.scale * bs * bz];
  const gb = R.bow.guides.parabola_grip_extended, pb = x => gb.coef[0] * x * x + gb.coef[1] * x + gb.coef[2];
  const lb = api_span(t, t0 + 0.55, t0 + 0.85), ext = api_span(t, fail - 0.3, fail - 0.05), rb = api_span(t, fail - 0.1, fail + 0.08);
  if (lb > 0) {
    const fitPts = [], extPts = []; for (let x = 1742; x >= 1640; x -= 2) fitPts.push(BS(x, pb(x))); for (let x = 1640; x >= 1559; x -= 2) extPts.push(BS(x, pb(x)));
    dashedPath(ctx, fitPts, BLUE, 2.8, null, lb);
    if (ext > 0) {
      dashedPath(ctx, extPts, BLUE, 2.4, [8, 6], ext);
      for (const [x, y] of R.bow.samples) if (x < 1640 && rb > 0) { const d = y - pb(x); ctx.strokeStyle = RED; ctx.globalAlpha = rb * (Math.abs(d) > 8 ? 1 : .5); ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(...BS(x, pb(x))); ctx.lineTo(...BS(x, y)); ctx.stroke(); ctx.globalAlpha = 1; }
      if (rb > 0) { const [tx, ty] = BS(1559, 786), [mx, my] = BS(1559, pb(1559)); ctx.strokeStyle = RED; ctx.lineWidth = 2.8; ctx.globalAlpha = rb;
        ctx.beginPath(); ctx.arc(tx, ty, 15, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.arc(mx, my, 6, 0, 7); ctx.stroke(); ctx.globalAlpha = 1; }
    }
  }
  ctx.restore(); panelFrame(ctx, B.x, B.y, B.w, B.h);
  tag(ctx, api, B.x + B.w - 10, B.y + 20, 'STATIC OUTLINE · bow, page 3, strung', INK, .85, SRC_SZ, 'right');
  if (lb > 0) tag(ctx, api, B.x + 10, B.y + B.h - 44, 'MODEL · parabola fitted on the grip half', BLUE, lb, MODEL_SZ);
  if (rb > 0) tag(ctx, api, B.x + 10, B.y + B.h - 12, 'misses the tip: the limb curls back', RED, rb, CALL);
  // C · rope: the unaltered page-5 crop with a parabola x(y)
  const Cc = { x: 648, y: 270, w: 608, h: 288 }, rc = R.p5_rope, rs = Cc.w / 870;
  ctx.save(); ctx.beginPath(); ctx.rect(Cc.x, Cc.y, Cc.w, Cc.h); ctx.clip(); ctx.drawImage(I.p5_rope, Cc.x, Cc.y, 870 * rs, 409 * rs);
  const RS = (px, py) => [Cc.x + (px - rc.crop_page_px[0]) * 0.6 * rs, Cc.y + (py - rc.crop_page_px[1]) * 0.6 * rs];
  const gr = R.rope.guides.parabola_x_of_y, pr = y => gr.coef[0] * y * y + gr.coef[1] * y + gr.coef[2], lr = api_span(t, t0 + 0.3, t0 + 0.6);
  if (lr > 0) { const pts = []; for (let y = 990; y <= 1621; y += 6) pts.push(RS(pr(y), y)); dashedPath(ctx, pts, GREEN, 2.6, null, lr);
    for (const [x, y] of R.rope.samples) { ctx.fillStyle = 'rgba(244,241,234,.9)'; ctx.globalAlpha = lr; ctx.beginPath(); ctx.arc(...RS(x, y), 2.2, 0, 7); ctx.fill(); ctx.globalAlpha = 1; } }
  ctx.restore(); panelFrame(ctx, Cc.x, Cc.y, Cc.w, Cc.h);
  const cr = api_span(t, t0 + 0.55, t0 + 0.7);
  tag(ctx, api, Cc.x + Cc.w - 10, Cc.y + Cc.h - 76, 'STATIC OUTLINE · rope, page 5, cut, falling', INK, .85, SRC_SZ, 'right');
  if (lr > 0) tag(ctx, api, Cc.x + Cc.w - 10, Cc.y + Cc.h - 44, 'MODEL · parabola x(y)', GREEN, lr, MODEL_SZ, 'right');
  if (cr > 0) tag(ctx, api, Cc.x + Cc.w - 10, Cc.y + Cc.h - 12, `close, not exact: rms ${Math.round(gr.rms)} px`, GREEN, cr, CALL, 'right');
}

// ---------- the round ----------
export function draw(ctx, t, api) {
  api_span = (x, a, b) => api.span(x, a, b, api.ease.inOut);
  if (t < C.cut1) shotArrow(ctx, t, api);
  else if (t < C.cut2) {
    const k = api.span(t, C.cut1, C.cut1 + 1.9, api.ease.inOut), bowMid = [560 + (1650 - 1755) * VS, 440 + (865 - 930) * VS];
    shotBow(ctx, t, api, { zoom: 1.9 - 0.9 * k, focus: [bowMid[0] + (640 - bowMid[0]) * k, bowMid[1] + (360 - bowMid[1]) * k] });
  }
  else if (t < C.cut3) shotRope(ctx, t, api);
  else if (t < C.cut4) shotCompare(ctx, t, api);
  else {                                   // S5: no guides; a push in on what the comparison pointed at, the curled upper limb in the hand
    const k = api.span(t, C.cut4, api.dur, api.ease.out);
    shotBow(ctx, t, api, { zoom: 2.45 + 0.55 * k, focus: [466 - 8 * k, 378 + 2 * k] });   // tip and gripping hand both above the subtitle band
  }
}
