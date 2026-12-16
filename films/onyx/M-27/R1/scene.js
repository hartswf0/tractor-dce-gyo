// M-27 R1 "The speed of a horse" — SCION 79 (The Qatsi Trilogy: three regimes of technological time), support SCION 91 (momentum across an honest discontinuity).
// One message slip ("PORK PRICE · CHICAGO → N.Y.", the page-2 thought) is carried at three speeds: a rider (embodied time, 1:1), a wire (infrastructure,
// time-compressed 2:1), and train images that are cropped, mirrored, duplicated and re-timed (mediated images, labelled as derivatives).
// Its direction (left to right) and its screen position carry across every hard cut; a route strip restores the Chicago → New York context at each leap.
// The working state is data: assets/timeline.json (built by build.py from seg.json) holds the word cues, the mode-tagged units with their
// capture/output ratios, the derivative lineage and the score events. This file only draws it.
//
//   UNITS / unitAt()      mode-tagged shot units (speaker | embodied | infrastructure | mediated), cut on the word
//   clipTime()            capture/output time ratio: source time of a unit at output time t (1:1 rider, 2:1 wire)
//   gallop()              the measured action cycle of the rider shot (stride period, not a beat grid)
//   derivTime()/deriv()   transformation lineage of each mediated derivative: crop, mirror, re-time; drawn with its label
//   route()               context marker for cross-site leaps: CHICAGO → NEW YORK, which carrier, how long (estimates flagged)
//   slip()                the one message object; slipAt() keeps its position/direction continuous across the cuts
//   pageCam()/pageDraw()  page 2 as a stage: plate, the SAM 2 forearm (press()), the jaw from the page's own chin (jawOpen())
//   lineage()             the legible status tag of whatever is on screen (archive 1:1 / archive 2:1 / derivative / drawn page)
let A = {}, TL = null, C = null, UNITS = [], ARM = null;
const ORANGE = '#ff6b35', INK = '#0d0d10', PAPER = '#f4ecd8';
const PAGE_W = 2881, PLATE_S = 1600 / 2881;
const SHOULDER = [600, 640];                                    // page px: the forearm piece rotates about the shoulder seam
const CHIN = [[395, 506], [538, 506], [538, 553], [409, 553]];   // page px: the chin below the lower lip, outline included (read off a 4x crop)
const MOUTH = [455, 501, 506];                                // page px: mouth x0, x1 and the top of the dark gap
const KEY_TIP = [905, 935];                                     // page px: where the fingers meet the key
const BOLT = [[930, 755], [1250, 640], [1420, 600], [1640, 570], [1812, 548]];   // page px: the page's own lightning bolt, tail → head
const BUBBLE = [1505, 95, 1880, 445];                           // page px: the "$ PORK PRICE WIRE" thought
// repair: the page framing now holds the whole "THE TRANSMITTER" caption at the top and stops above the Ritualist's balloon:
// below page y = PAGE_FLOOR an ink band (where the subtitles live) closes the image, so no fragment of the other balloon shows.
const F1 = { x0: 26, y0: 6, s: .684 }, F1_END = { x0: 26, y0: 6, s: .690 }, PAGE_FLOOR = 938;

export async function setup(api) {
  TL = await api.json('assets/timeline.json'); C = TL.cues; UNITS = TL.units;
  A.page = await api.img('/media/ch27_THE-TRANSMITTER-vs-THE-RITUALIST/2.png');
  A.plate = await api.img('assets/p2_plate.jpg');
  A.arm = await api.img('assets/tx_arm.png');
  ARM = (await api.json('assets/assets.json')).find(r => r.file === 'tx_arm.png');
  A.rider = await api.clip('assets/rider'); A.wire = await api.clip('assets/wire'); A.train = await api.clip('assets/bigtrain');
}

// ---------- the working state ----------
const unitAt = t => UNITS.find(u => t >= u.t0 && t < u.t1) || UNITS[UNITS.length - 1];
function clipTime(u, t) { return u.src_t0 + (t - u.t0) * u.ratio; }                              // capture/output ratio
function frameOf(clip, srcT) { const i = Math.floor((srcT - clip.cut[0]) * clip.fps + 1e-6); return clip.images[Math.max(0, Math.min(clip.count - 1, i))]; }
const STRIDE = .43;                                                                          // seconds per gallop stride, read off the rider frames
const gallop = (t, api) => Math.abs(Math.sin(Math.PI * (t + .07 * api.noise(t * .7, 3)) / STRIDE));
function derivTime(d, t, unite) {                                                            // re-time: each derivative runs forward on its own clock; after "unite", D1's clock
  const D1 = TL.derivs[0], dd = unite ? D1 : d; return dd.src_at + (t - dd.t_at) * dd.rate;
}

// ---------- drawing primitives ----------
function slip(ctx, api, x, y, o = {}) {                        // the message: one card, the same text in every shot
  const s = o.scale ?? 1, a = o.alpha ?? 1; if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a;
  if (o.streak) {                                             // light: a trail behind it, in its direction of travel
    const L = o.streak; const g = ctx.createLinearGradient(x - L, y, x, y); g.addColorStop(0, 'rgba(255,107,53,0)'); g.addColorStop(.7, 'rgba(255,170,110,.55)'); g.addColorStop(1, 'rgba(255,240,220,.95)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - L, y - 2); ctx.lineTo(x, y - 9 * s); ctx.lineTo(x, y + 9 * s); ctx.lineTo(x - L, y + 2); ctx.fill();
  }
  ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s * (o.sx ?? 1), s);
  if (o.glow) { ctx.shadowColor = 'rgba(255,190,120,.95)'; ctx.shadowBlur = 26 * o.glow; }
  else { ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 4; }
  ctx.fillStyle = PAPER; ctx.beginPath(); ctx.roundRect(-70, -32, 140, 64, 4); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.fillStyle = ORANGE; ctx.fillRect(-70, -32, 8, 64); ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.roundRect(-70, -32, 140, 64, 4); ctx.stroke();
  ctx.fillStyle = INK; ctx.font = '700 19px "Inter"'; ctx.textAlign = 'left'; ctx.fillText('PORK PRICE', -54, -6);
  ctx.font = '700 13px "JetBrains Mono"'; ctx.fillStyle = '#5a3a2a'; ctx.fillText('CHICAGO → N.Y.', -54, 17);
  if (o.flash) { ctx.globalAlpha = o.flash; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.roundRect(-70, -32, 140, 64, 4); ctx.fill(); }
  ctx.restore();
}
function route(ctx, api, o) {                                  // context marker: where the message is between the two cities, and by what
  const a = o.alpha ?? 1; if (a <= 0) return; const L = o.left ?? 0, x0 = L + 150, x1 = 1130, y = 18; ctx.save(); ctx.globalAlpha *= a;
  ctx.fillStyle = 'rgba(10,10,12,.78)'; ctx.fillRect(L, 0, api.W - L, 48);
  ctx.strokeStyle = '#6d6a66'; ctx.lineWidth = 3; ctx.setLineDash([2, 7]); ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke(); ctx.setLineDash([]);
  const px = api.lerp(x0, x1, api.clamp(o.p)); ctx.strokeStyle = ORANGE; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(px, y); ctx.stroke();
  for (const [x, n, al] of [[x0, 'CHICAGO', 'right'], [x1, 'NEW YORK', 'left']]) { ctx.fillStyle = '#f4f1ea'; ctx.beginPath(); ctx.arc(x, y, 6, 0, 7); ctx.fill();
    api.text(ctx, n, x + (al === 'right' ? -14 : 14), y + 5, { size: 14, font: 'JetBrains Mono', weight: 700, align: al, color: '#f4f1ea' }); }
  ctx.fillStyle = ORANGE; ctx.beginPath(); ctx.moveTo(px + 9, y); ctx.lineTo(px - 6, y - 8); ctx.lineTo(px - 6, y + 8); ctx.fill();
  api.text(ctx, o.label, api.clamp(px, x0 + 10, x1 - 300), y + 22, { size: 14, font: 'JetBrains Mono', weight: 700, color: o.hot ? '#ffd2bd' : '#c9c2b8', alpha: .5 + .5 * (o.hot ?? 1) });
  ctx.restore();
}
function lineage(ctx, api, str, a = 1, Y = 54) {                       // the status of the image on screen, always legible, always above the subtitles
  if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.font = '400 12px "JetBrains Mono"'; const w = ctx.measureText(str).width;
  ctx.fillStyle = 'rgba(10,10,12,.72)'; ctx.fillRect(12, Y, w + 20, 22); ctx.fillStyle = ORANGE; ctx.fillRect(12, Y, 3, 22);
  ctx.fillStyle = '#e8e2d6'; ctx.textBaseline = 'middle'; ctx.fillText(str, 22, Y + 12); ctx.restore();
}
function cover(ctx, im, o = {}) {                              // a clip frame filling the canvas (crop to frame only), optional mirror
  const W = 1280, H = 720, s = Math.max(W / im.width, H / im.height) * (o.zoom || 1), dw = im.width * s, dh = im.height * s;
  ctx.save(); if (o.flip) { ctx.translate(W, 0); ctx.scale(-1, 1); } ctx.drawImage(im, (W - dw) / 2 + (o.dx || 0), (H - dh) / 2 + (o.dy || 0), dw, dh); ctx.restore();
}
function grade(ctx, a) { ctx.save(); ctx.fillStyle = `rgba(8,8,10,${a})`; ctx.fillRect(0, 0, 1280, 720); ctx.restore(); }

// ---------- page 2 as a stage ----------
const pageToScreen = (cam, x, y) => [(x - cam.x0) * cam.s, (y - cam.y0) * cam.s];
function presses() { return [[C.speed, .06], [C.everything, .06], ...TL.keying]; }       // [time, held] for every key press (S4's are in timeline.json → keying)
function press(t) {                                             // 0..1 key-down: quick down, held, quick release
  let v = 0; for (const [k, h] of presses()) { const d = t - k + .04; if (d < 0 || d > h + .16) continue; v = Math.max(v, d < .04 ? d / .04 : d < .04 + h ? 1 : 1 - (d - .04 - h) / .12); } return v;
}
function jawOpen(api, t) { const e = api.env('THE TRANSMITTER', t); return e > .08 ? 2 + 7 * e : 0; }
function pageDraw(ctx, api, t, cam) {
  const sw = 1280 / cam.s, sh = 720 / cam.s; ctx.drawImage(A.page, cam.x0, cam.y0, sw, sh, 0, 0, 1280, 720);
  // the painted-out plate under the forearm, then the forearm itself, rotated about the shoulder on each key press
  // (only beyond the body's edge, page x > 660: near the shoulder the rotation is too small to uncover anything, and the plate's inpaint is rough there)
  const [bx0, by0, bx1, by1] = ARM.figure_box, m = 14, cx0 = 660; const [qx, qy] = pageToScreen(cam, cx0, by0 - m);
  ctx.drawImage(A.plate, cx0 * PLATE_S, (by0 - m) * PLATE_S, (bx1 - cx0 + m) * PLATE_S, (by1 - by0 + 2 * m) * PLATE_S, qx, qy, (bx1 - cx0 + m) * cam.s, (by1 - by0 + 2 * m) * cam.s);
  const [sx, sy] = pageToScreen(cam, ...SHOULDER); ctx.save(); ctx.translate(sx, sy); ctx.rotate(.034 * press(t)); ctx.scale(cam.s, cam.s);
  ctx.drawImage(A.arm, bx0 - SHOULDER[0], by0 - SHOULDER[1]); ctx.restore();
  // the jaw: the page's own chin block drops with the voice (SCION 47: the voice is the clock)
  const op = jawOpen(api, t); if (op > .5) {                     // the chin polygon, cut from the page itself, drops; the gap behind the lips is dark
    ctx.save(); ctx.translate(-cam.x0 * cam.s, -cam.y0 * cam.s); ctx.scale(cam.s, cam.s);
    ctx.fillStyle = '#2a1210'; ctx.beginPath(); ctx.ellipse((MOUTH[0] + MOUTH[1]) / 2, MOUTH[2] + op / 2, (MOUTH[1] - MOUTH[0]) / 2, op / 2 + 3, 0, 0, 7); ctx.fill();
    ctx.translate(0, op); ctx.beginPath(); CHIN.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.clip();
    ctx.drawImage(A.page, 380, 500, 170, 60, 380, 500, 170, 60); ctx.restore(); }
  // spark at the key on each press
  const p = press(t); if (p > .2) { const [kx, ky] = pageToScreen(cam, ...KEY_TIP); ctx.save(); ctx.strokeStyle = ORANGE; ctx.lineWidth = 3; ctx.globalAlpha = p;
    for (let i = 0; i < 7; i++) { const an = -2.6 + i * .5, r0 = 10 * cam.s / .75, r1 = (26 + 14 * p) * cam.s / .75; ctx.beginPath(); ctx.moveTo(kx + Math.cos(an) * r0, ky + Math.sin(an) * r0); ctx.lineTo(kx + Math.cos(an) * r1, ky + Math.sin(an) * r1); ctx.stroke(); } ctx.restore(); }
  const fy = (PAGE_FLOOR - cam.y0) * cam.s; ctx.fillStyle = INK; ctx.fillRect(0, fy, 1280, 720 - fy);      // the page ends here; the subtitles live below
}
function pageCam(t) {                                           // S1: a slow push of 1% (nothing leaves the frame); S4: held still, the action is in the hand, the key and the bolt
  const u = unitAt(t); const k = u.id === 'S1' ? (t - u.t0) / (u.t1 - u.t0) : 1;
  return { x0: F1.x0 + (F1_END.x0 - F1.x0) * k, y0: F1.y0 + (F1_END.y0 - F1.y0) * k, s: F1.s + (F1_END.s - F1.s) * k };
}
const sstep = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
function boltAt(f) {                                            // a point along the bolt, f = 0..1 by length
  const segs = []; let L = 0; for (let i = 1; i < BOLT.length; i++) { const l = Math.hypot(BOLT[i][0] - BOLT[i - 1][0], BOLT[i][1] - BOLT[i - 1][1]); segs.push(l); L += l; }
  let d = Math.min(1, Math.max(0, f)) * L; for (let i = 0; i < segs.length; i++) { if (d <= segs[i]) { const k = d / segs[i]; return [BOLT[i][0] + (BOLT[i + 1][0] - BOLT[i][0]) * k, BOLT[i][1] + (BOLT[i + 1][1] - BOLT[i][1]) * k]; } d -= segs[i]; }
  return BOLT[BOLT.length - 1];
}

// ---------- where the message is: one continuous path across the cuts (SCION 91) ----------
const RIDER_AT = [[0, 862, 318], [2, 880, 312], [4, 905, 318]];        // screen px of the lead rider's back in the 1:1 rider shot, by seconds into the shot
function riderPoint(api, t, u) { const k = t - u.t0, ks = RIDER_AT; const [x, y] = api.key(k, ks.map(r => [r[0], [r[1], r[2]]]), api.ease.lin); return [x, y - 9 * gallop(t, api)]; }

// ---------- the shots ----------
function S1(ctx, api, t, u) {
  const cam = pageCam(t); pageDraw(ctx, api, t, cam);
  if (t >= C.everything) {                                     // the message leaves the key on "everything" and climbs the bolt
    const k = api.span(t, C.everything, u.t1, api.ease.quadOut); const [kx, ky] = pageToScreen(cam, ...KEY_TIP); const end = [862, 318];
    slip(ctx, api, api.lerp(kx, end[0], k), api.lerp(ky - 20, end[1], k) - 40 * Math.sin(Math.PI * k), { scale: api.lerp(.35, 1, Math.min(1, k * 1.6)), rot: -.18 * (1 - k) });
  }
  lineage(ctx, api, 'PAGE 2 · drawn for this film · the speaker', api.span(t, .2, .6), 548);
}
function S2(ctx, api, t, u) {
  cover(ctx, frameOf(A.rider, clipTime(u, t)));                // 1:1: no grid, no speed-up
  grade(ctx, .08);
  const [x, y] = riderPoint(api, t, u); slip(ctx, api, x, y, { rot: .04 * Math.sin(Math.PI * t / STRIDE), scale: 1 });
  const h = api.pulse(t, C.horse - .05, C.horse + .9, .12);
  route(ctx, api, { p: api.lerp(.02, .055, (t - u.t0) / (u.t1 - u.t0)), label: 'HORSE RELAY · about 4 days (est.)', hot: .4 + .6 * h });
  lineage(ctx, api, `ARCHIVE · "Spanish Empire in the New World" (1992, staged reenactment) · ${u.source.id.slice(0, 8)} · ${u.src_t0.toFixed(1)}–${u.src_t1.toFixed(1)} s · time 1:1`);
}
const WIRE = [[-40, 70], [1320, 560]];                          // one of the wires in the wire shot, screen px
function S3(ctx, api, t, u) {
  cover(ctx, frameOf(A.wire, clipTime(u, t)), { zoom: 1.02 }); grade(ctx, .05);
  const along = f => [api.lerp(WIRE[0][0], WIRE[1][0], f), api.lerp(WIRE[0][1], WIRE[1][1], f)];
  // enters where the rider left it, drifts at horse speed, then accelerates; on "light" it is light
  const fl = api.pulse(t, C.light - .02, C.light + .14, .05);
  if (t < C.light) {
    const k = api.span(t, C.it_moves, C.light, api.ease.in); const x = api.lerp(862, 1450, k) + 18 * (t - u.t0), y = api.lerp(318, 318 + (1450 - 862) * .36, k);
    slip(ctx, api, x, y, { streak: 400 * k, glow: k, sx: 1 + .6 * k });
  }
  // after "light": the message as pulses along the wire, each crossing the frame in about a sixth of a second
  if (t >= C.light) for (let i = 0; i < 6; i++) { const ph = (t - C.light) / .17 - i * .9; if (ph < 0 || ph > 1.3) continue; const [x, y] = along(ph);
    const g = ctx.createRadialGradient(x, y, 0, x, y, 40); g.addColorStop(0, 'rgba(255,245,230,.95)'); g.addColorStop(.3, 'rgba(255,140,80,.7)'); g.addColorStop(1, 'rgba(255,107,53,0)'); ctx.fillStyle = g; ctx.fillRect(x - 40, y - 40, 80, 80);
    const [tx, ty] = along(ph - .25); ctx.strokeStyle = 'rgba(255,150,90,.8)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(x, y); ctx.stroke(); }
  if (fl > 0) { ctx.fillStyle = `rgba(255,236,210,${.55 * fl})`; ctx.fillRect(0, 0, 1280, 720); }
  route(ctx, api, { p: t < C.light ? .055 : api.lerp(.055, 1, api.span(t, C.light, C.light + .2)), label: 'TELEGRAPH · seconds', hot: t >= C.light ? 1 : .5 });
  lineage(ctx, api, `ARCHIVE · "Singing Wires" (1951) · ${u.source.id.slice(0, 8)} · ${u.src_t0.toFixed(1)}–${u.src_t1.toFixed(1)} s · time compressed 2:1`);
}
function S4(ctx, api, t, u) {
  const cam = pageCam(t); pageDraw(ctx, api, t, cam);
  // "pork": the page's own thought pulses
  const pk = api.pulse(t, C.pork - .03, C.pork + .45, .12); if (pk > 0) { const [x0, y0, x1, y1] = BUBBLE, [cx, cy] = pageToScreen(cam, (x0 + x1) / 2, (y0 + y1) / 2), w = (x1 - x0) * cam.s, h = (y1 - y0) * cam.s, z = 1 + .07 * pk;
    ctx.drawImage(A.page, x0, y0, x1 - x0, y1 - y0, cx - w * z / 2, cy - h * z / 2, w * z, h * z); }
  // repair: the Transmitter keys the message (timeline.json → keying, a press at least every 0.5 s); every press sends a pulse up the page's own bolt
  for (const [k, h] of TL.keying) { const f = (t - k) / .5; if (f < 0 || f > 1.15) continue; const [bx, by] = pageToScreen(cam, ...boltAt(f)), [tx, ty] = pageToScreen(cam, ...boltAt(Math.max(0, f - .08 - h * .6)));
    ctx.save(); ctx.globalAlpha = Math.min(1, (1.15 - f) / .2); ctx.strokeStyle = 'rgba(255,170,110,.9)'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(bx, by); ctx.stroke();
    const g = ctx.createRadialGradient(bx, by, 0, bx, by, 18); g.addColorStop(0, 'rgba(255,248,235,1)'); g.addColorStop(.4, 'rgba(255,140,80,.8)'); g.addColorStop(1, 'rgba(255,107,53,0)'); ctx.fillStyle = g; ctx.fillRect(bx - 18, by - 18, 36, 36); ctx.restore(); }
  // the message: from the key on "send" to the bolt's tail, creeping up the bolt while the key works, then CHICAGO → NEW YORK along the bolt, arriving on "seconds"
  const [kx, ky] = pageToScreen(cam, ...KEY_TIP); let p, sc = 1, streak = 0;
  const onBolt = f => { const b = boltAt(f), q = pageToScreen(cam, b[0], b[1]); return [q[0] - 60 * f, q[1] - 44]; };
  if (t < C.send) p = null;
  else if (t < C.send + .45) { const k = api.span(t, C.send, C.send + .45, api.ease.out), e = onBolt(0); p = [api.lerp(kx, e[0], k), api.lerp(ky - 20, e[1], k)]; sc = api.lerp(.35, .8, k); }
  else if (t < C.chicago) { const f = .12 * api.span(t, C.send + .45, C.chicago); p = onBolt(f); sc = .8; }
  else { const k = api.span(t, C.chicago, C.seconds, api.ease.inOut), f = .12 + .88 * k; p = onBolt(f); sc = .8 + .1 * k; streak = 200 * Math.sin(Math.PI * k); }
  const arrive = api.pulse(t, C.seconds, C.seconds + .5, .08);
  if (p) slip(ctx, api, p[0], p[1], { scale: sc, streak, flash: .6 * arrive });
  const tag = (txt, pt, a) => { if (a <= 0) return; const [x, y] = pageToScreen(cam, ...pt); ctx.save(); ctx.globalAlpha = a; ctx.font = '700 18px "JetBrains Mono"'; const w = ctx.measureText(txt).width;
    ctx.fillStyle = ORANGE; ctx.fillRect(x - w / 2 - 10, y, w + 20, 30); ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.fillText(txt, x, y + 21); ctx.restore(); };
  tag('CHICAGO', [BOLT[0][0] - 20, BOLT[0][1] + 40], api.span(t, C.chicago, C.chicago + .15));
  tag('NEW YORK', [BOLT[4][0] - 40, BOLT[4][1] + 40], api.span(t, C.newyork, C.newyork + .15));
  route(ctx, api, { p: t < C.chicago ? .12 * api.span(t, C.send, C.chicago) : .12 + .88 * api.span(t, C.chicago, C.seconds, api.ease.inOut), label: 'TELEGRAPH · seconds', hot: api.pulse(t, C.seconds, C.seconds + .7, .1), left: 430 });   // right of the page's own caption
  lineage(ctx, api, 'PAGE 2 · drawn for this film · the bolt is the page\'s own wire', 1, 548);
}
// ---------- S5: the train (repair) ----------
// The parent shot is a streamliner that approaches under telegraph poles and passes the camera. ANCHOR follows the locomotive's front
// (its name plate, which the slip covers) in mirrored source px, by source seconds; read by hand off the 12 fps frames (no tracker here).
const ANCHOR = [[13.4, [313, 253]], [14.5, [340, 251]], [15.5, [360, 233]], [16.5, [407, 227]], [17.5, [460, 203]], [18.5, [587, 167]], [19.2, [700, 130]]];
const anchorAt = (api, src) => api.key(Math.min(19.2, Math.max(13.4, src)), ANCHOR, api.ease.lin);
function trainView(ctx, api, src, r, o = {}) {                 // one derivative: crop (following the locomotive), mirror, draw into rect r; returns a mirrored-src → screen map
  const im = frameOf(A.train, src), IW = 640, IH = 480, want = r.w / r.h; let cw, ch, cx0, cy0;
  if (want >= IW / IH) { cw = IW; ch = IW / want; cx0 = 0; cy0 = Math.min(IH - ch, Math.max(0, 60 - (360 - ch) / 2)); }
  else { ch = IH; cw = IH * want; cy0 = 0; cx0 = Math.min(IW - cw, Math.max(0, anchorAt(api, src)[0] - cw / 2)); }
  ctx.save(); ctx.beginPath(); ctx.rect(r.x, r.y, r.w, r.h); ctx.clip(); ctx.translate(r.x + r.w, r.y); ctx.scale(-1, 1);      // mirror
  ctx.drawImage(im, (IW - cx0 - cw) * im.width / IW, cy0 * im.height / IH, cw * im.width / IW, ch * im.height / IH, 0, 0, r.w, r.h); ctx.restore();
  return (x, y) => [r.x + (x - cx0) / cw * r.w, r.y + (y - cy0) / ch * r.h];
}
function S5(ctx, api, t, u) {
  ctx.fillStyle = INK; ctx.fillRect(0, 0, 1280, 720);
  const D = TL.derivs, same = t >= C.unite, split = sstep((t - C.markets) / .3), uni = sstep((t - C.unite) / .4), mk = api.pulse(t, C.markets, C.markets + .3, .06);
  const full = { x: 0, y: 0, w: 1280, h: 720 }, panel = i => ({ x: i * 1280 / 3 + 3, y: 0, w: 1280 / 3 - 6, h: 720 });
  const lr = (a, b, k) => ({ x: api.lerp(a.x, b.x, k), y: api.lerp(a.y, b.y, k), w: api.lerp(a.w, b.w, k), h: api.lerp(a.h, b.h, k) });
  // D3 left (behind), D1 centre (the mother), D2 right (ahead): the same train at three moments, each moving on its own clock, left to right
  const order = [[D[2], 0], [D[0], 1], [D[1], 2]];
  const views = [];
  for (const [d, i] of order) {
    const main = d.id === 'D1'; if (!main && (t < C.markets || uni >= 1)) continue;
    let r = main ? lr(full, panel(1), split) : lr({ x: 640 - 1, y: 0, w: 2, h: 720 }, panel(i), split); if (uni > 0) r = lr(r, full, uni);
    const src = derivTime(d, t, same), map = trainView(ctx, api, src, r);
    if (!main || split > 0) { ctx.strokeStyle = mk > 0 ? ORANGE : '#2a2a2e'; ctx.lineWidth = mk > 0 ? 4 : 3; if (uni < 1) ctx.strokeRect(r.x, r.y, r.w, r.h); }
    views.push({ d, r, src, map, main });
  }
  // a dark wash at the top for the route strip and the lineage line, so they stay legible over the picture
  const g = ctx.createLinearGradient(0, 0, 0, 150); g.addColorStop(0, 'rgba(10,10,12,.55)'); g.addColorStop(1, 'rgba(10,10,12,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 150);
  for (const v of views) {                                       // each derivative's lineage, on it
    if (uni >= 1 && !v.main) continue; const lab = same ? `${v.d.id} · one clock · ×${D[0].rate.toFixed(1)} · ${v.src.toFixed(1)} s` : `${v.d.id} · crop · mirror · ×${v.d.rate.toFixed(1)} · ${v.src.toFixed(1)} s`;
    if (v.main && split <= 0) continue;
    ctx.save(); ctx.globalAlpha = v.main ? 1 : Math.min(1, split * 1.5) * (1 - uni); ctx.font = '700 13px "JetBrains Mono"'; const lw = ctx.measureText(lab).width; ctx.fillStyle = 'rgba(10,10,12,.82)'; ctx.fillRect(v.r.x + 8, 88, lw + 14, 21);
    ctx.fillStyle = '#ffd2bd'; ctx.fillText(lab, v.r.x + 15, 103); ctx.restore();
  }
  if (t < C.markets) { ctx.save(); ctx.font = '700 13px "JetBrains Mono"'; const lab = `D1 · crop · mirror · re-timed ×${D[0].rate.toFixed(1)} · ${derivTime(D[0], t, false).toFixed(1)} s`; const lw = ctx.measureText(lab).width;
    ctx.fillStyle = 'rgba(10,10,12,.82)'; ctx.fillRect(12, 88, lw + 14, 21); ctx.fillStyle = '#ffd2bd'; ctx.fillText(lab, 19, 103); ctx.restore(); }
  // the slip rides each copy's locomotive; after "unite" one slip rides the passing train
  for (const v of views) {
    if (same && !v.main) continue; if (same && uni > 0) continue;
    const [ax, ay] = anchorAt(api, v.src), [x, y] = v.map(ax, ay); const big = sstep((v.src - 13.4) / 5);
    const sc = (v.main && split <= 0 ? .8 + .45 * big : .62 + .3 * big) * (v.main ? 1 : 1);
    ctx.save(); ctx.beginPath(); ctx.rect(v.r.x, v.r.y, v.r.w, v.r.h); ctx.clip(); slip(ctx, api, x, y, { scale: sc, flash: .55 * mk, streak: v.src > 18.4 ? 160 : 0 }); ctx.restore();
  }
  if (same && uni > 0) {                                         // one frame, one clock: the slip is carried along the passing side, left to right, into the next cut
    const v = views.find(w => w.main), at = v.map(...anchorAt(api, C.unite > 0 ? derivTime(D[0], C.unite, true) : 0));
    const k = api.span(t, C.unite, u.t1, api.ease.inOut), x0 = Math.min(at[0], 1100), y0 = at[1];
    slip(ctx, api, api.lerp(x0 * (1 - uni) + 560 * uni, 862, k), api.lerp(y0 * (1 - uni) + 300 * uni, 318, k), { scale: 1, streak: 120 + 80 * Math.sin(Math.PI * k) });
    api.text(ctx, 'ONE CLOCK', 640, 140, { size: 22, font: 'JetBrains Mono', weight: 700, align: 'center', color: '#ffd2bd', alpha: uni, stroke: 'rgba(10,10,12,.9)' });
  }
  route(ctx, api, { p: api.lerp(.12, .34, (t - u.t0) / (u.t1 - u.t0)), label: 'EXPRESS TRAIN · about 20 h (1902 schedule)', hot: .6 });
  lineage(ctx, api, `DERIVATIVES of "The Big Train (Part II)" (1950) · ${D[0].source.id.slice(0, 8)} · ${D[0].parent_interval[0].toFixed(1)}–${D[0].parent_interval[1].toFixed(1)} s · cropped, mirrored, duplicated, re-timed · not a record of the Chicago–New York run`);
}
function S6(ctx, api, t, u) {
  cover(ctx, frameOf(A.rider, clipTime(u, t)));                // unaltered except the crop to frame
  const [x, y] = riderPoint(api, t, u);
  if (t < C.without) slip(ctx, api, x, y, { rot: .04 * Math.sin(Math.PI * t / STRIDE) });
  else { const k = api.span(t, C.without, C.without + .32, api.ease.in); if (k < 1) slip(ctx, api, api.lerp(x, 1500, k), api.lerp(y, y - 60, k), { streak: 500 * k, glow: k }); }
  const out = 1 - api.span(t, C.body, C.body + .5);
  route(ctx, api, { p: .055, label: 'HORSE RELAY · about 4 days (est.)', hot: .3, alpha: out });
  lineage(ctx, api, `ARCHIVE · "Spanish Empire in the New World" (1992, staged reenactment) · ${u.source.id.slice(0, 8)} · ${u.src_t0.toFixed(1)}–${u.src_t1.toFixed(1)} s · time 1:1 · unaltered`, 1 - api.span(t, C.line2_end - .1, C.line2_end + .3));
}
const SHOTS = { S1, S2, S3, S4, S5, S6 };

export function draw(ctx, t, api) {
  const u = unitAt(t); ctx.fillStyle = INK; ctx.fillRect(0, 0, api.W, api.H);
  SHOTS[u.id](ctx, api, t, u);
}
// house subtitles stay on (drawn by the stage after draw())
