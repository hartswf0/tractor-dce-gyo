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
const F1 = { x0: 40, y0: 120, s: .70 }, F2 = { x0: 820, y0: 88, s: 1.067 };

export async function setup(api) {
  TL = await api.json('assets/timeline.json'); C = TL.cues; UNITS = TL.units;
  A.page = await api.img('/media/ch27_THE-TRANSMITTER-vs-THE-RITUALIST/2.png');
  A.plate = await api.img('assets/p2_plate.jpg');
  A.arm = await api.img('assets/tx_arm.png');
  ARM = (await api.json('assets/assets.json')).find(r => r.file === 'tx_arm.png');
  A.rider = await api.clip('assets/rider'); A.wire = await api.clip('assets/wire'); A.train = await api.clip('assets/train');
}

// ---------- the working state ----------
const unitAt = t => UNITS.find(u => t >= u.t0 && t < u.t1) || UNITS[UNITS.length - 1];
function clipTime(u, t) { return u.src_t0 + (t - u.t0) * u.ratio; }                              // capture/output ratio
function frameOf(clip, srcT) { const i = Math.floor((srcT - clip.cut[0]) * clip.fps + 1e-6); return clip.images[Math.max(0, Math.min(clip.count - 1, i))]; }
const STRIDE = .43;                                                                          // seconds per gallop stride, read off the rider frames
const gallop = (t, api) => Math.abs(Math.sin(Math.PI * (t + .07 * api.noise(t * .7, 3)) / STRIDE));
function derivTime(d, t, unite) {                                                            // re-time: each derivative has its own clock until "unite"
  const u = UNITS.find(x => x.id === 'S5'), k = unite ? 0 : 1; const rate = unite ? 1 : d.rate, off = unite ? 0 : d.offset;
  const span = d.parent_interval[1] - d.parent_interval[0]; const local = ((t - u.t0) * rate + off) % span; return d.parent_interval[0] + local;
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
  const a = o.alpha ?? 1; if (a <= 0) return; const x0 = 150, x1 = 1130, y = 18; ctx.save(); ctx.globalAlpha *= a;
  ctx.fillStyle = 'rgba(10,10,12,.78)'; ctx.fillRect(0, 0, api.W, 48);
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
function press(t) {                                             // 0..1 key-down, quick down, slower release
  let v = 0; for (const k of [C.speed, C.everything, C.send]) { const d = t - k + .05; if (d >= 0 && d < .4) v = Math.max(v, d < .06 ? d / .06 : 1 - (d - .06) / .34); } return v;
}
function jawOpen(api, t) { const e = api.env('THE TRANSMITTER', t); return e > .08 ? 2 + 7 * e : 0; }
function pageDraw(ctx, api, t, cam) {
  const sw = 1280 / cam.s, sh = 720 / cam.s; ctx.drawImage(A.page, cam.x0, cam.y0, sw, sh, 0, 0, 1280, 720);
  // the painted-out plate under the forearm, then the forearm itself, rotated about the shoulder on each key press
  // (only beyond the body's edge, page x > 660: near the shoulder the rotation is too small to uncover anything, and the plate's inpaint is rough there)
  const [bx0, by0, bx1, by1] = ARM.figure_box, m = 14, cx0 = 660; const [qx, qy] = pageToScreen(cam, cx0, by0 - m);
  ctx.drawImage(A.plate, cx0 * PLATE_S, (by0 - m) * PLATE_S, (bx1 - cx0 + m) * PLATE_S, (by1 - by0 + 2 * m) * PLATE_S, qx, qy, (bx1 - cx0 + m) * cam.s, (by1 - by0 + 2 * m) * cam.s);
  const [sx, sy] = pageToScreen(cam, ...SHOULDER); ctx.save(); ctx.translate(sx, sy); ctx.rotate(.028 * press(t)); ctx.scale(cam.s, cam.s);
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
}
function pageCam(t) {
  const u = unitAt(t);
  if (u.id === 'S1') { const k = (t - u.t0) / (u.t1 - u.t0); return { x0: F1.x0 + 30 * k, y0: F1.y0 + 6 * k, s: F1.s + .02 * k }; }
  const k = sstep((t - (C.pork + .1)) / (C.newyork - C.pork + .1));
  return { x0: F1.x0 + (F2.x0 - F1.x0) * k, y0: F1.y0 + (F2.y0 - F1.y0) * k, s: F1.s + (F2.s - F1.s) * k };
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
  // the message: from the key on "send" to the bolt's tail, then CHICAGO → NEW YORK along the bolt, arriving on "seconds"
  const [kx, ky] = pageToScreen(cam, ...KEY_TIP); let p, sc = 1, streak = 0;
  if (t < C.send) p = null;
  else if (t < C.chicago) { const k = api.span(t, C.send, C.send + .5, api.ease.out); const tail = pageToScreen(cam, ...BOLT[0]); p = [api.lerp(kx, tail[0] + 40, k), api.lerp(ky - 20, tail[1] - 48, k)]; sc = api.lerp(.35, .95, k); }
  else { const k = api.span(t, C.chicago, C.seconds, api.ease.inOut); const b = boltAt(k); const q = pageToScreen(cam, b[0], b[1]); p = [q[0] + 40 * (1 - k), q[1] - 48]; streak = 220 * Math.sin(Math.PI * k); }
  const arrive = api.pulse(t, C.seconds, C.seconds + .5, .08);
  if (p) slip(ctx, api, p[0], p[1], { scale: sc, streak, flash: .6 * arrive });
  const tag = (txt, pt, a) => { if (a <= 0) return; const [x, y] = pageToScreen(cam, ...pt); ctx.save(); ctx.globalAlpha = a; ctx.font = '700 18px "JetBrains Mono"'; const w = ctx.measureText(txt).width;
    ctx.fillStyle = ORANGE; ctx.fillRect(x - w / 2 - 10, y, w + 20, 30); ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.fillText(txt, x, y + 21); ctx.restore(); };
  tag('CHICAGO', [BOLT[0][0] + 55, BOLT[0][1] - 175], api.span(t, C.chicago, C.chicago + .15) * (1 - api.span(t, C.newyork, C.newyork + .3)));
  tag('NEW YORK', [BOLT[4][0] - 70, BOLT[4][1] + 40], api.span(t, C.newyork, C.newyork + .15));
  route(ctx, api, { p: t < C.chicago ? 0 : api.span(t, C.chicago, C.seconds, api.ease.inOut), label: 'TELEGRAPH · seconds', hot: api.pulse(t, C.seconds, C.seconds + .7, .1) });
  lineage(ctx, api, 'PAGE 2 · drawn for this film · the bolt is the page\'s own wire');
}
function S5(ctx, api, t, u) {
  ctx.fillStyle = '#121214'; ctx.fillRect(0, 0, 1280, 720);
  const uni = sstep((t - C.unite) / .5), D = TL.derivs, same = t >= C.unite;
  const ctl = sstep((t - C.markets) / .3), mk = api.pulse(t, C.markets, C.markets + .3, .06);
  D.forEach((d, i) => {
    const im = frameOf(A.train, derivTime(d, t, same)); const [cx, cy, cw, ch] = d.crop;
    // three copies, staggered, each on its own clock → on "unite" one band, one clock
    const r0 = { x: 36 + i * 410, y: 92 + i * 92, w: 390, h: 260 }, r1 = { x: i * 1280 / 3, y: 150, w: 1280 / 3 + 1, h: 284 };
    const r = { x: api.lerp(r0.x, r1.x, uni), y: api.lerp(r0.y, r1.y, uni), w: api.lerp(r0.w, r1.w, uni), h: api.lerp(r0.h, r1.h, uni) };
    const sx = cx * im.width, sy = cy * im.height, sw = cw * im.width, sh = ch * im.height, want = r.w / r.h; let w2 = sw, h2 = sw / want; if (h2 > sh) { h2 = sh; w2 = sh * want; }
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 18 * (1 - uni); ctx.fillStyle = '#000'; ctx.fillRect(r.x, r.y, r.w, r.h); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.rect(r.x, r.y, r.w, r.h); ctx.clip(); ctx.translate(r.x + r.w, r.y); ctx.scale(-1, 1);                    // mirror
    ctx.drawImage(im, sx + (sw - w2) / 2, sy + (sh - h2) / 2, w2, h2, 0, 0, r.w, r.h); ctx.restore();
    ctx.strokeStyle = mk > 0 ? ORANGE : '#3a3a3e'; ctx.lineWidth = 2; ctx.strokeRect(r.x, r.y, r.w, r.h);
    const lab = `${d.id} · crop · mirror · ${same ? 'one clock' : `+${d.offset.toFixed(2)} s ×${d.rate}`}`;          // its lineage, on it
    ctx.save(); ctx.font = '700 13px "JetBrains Mono"'; const lw = ctx.measureText(lab).width; ctx.fillStyle = 'rgba(10,10,12,.8)'; ctx.fillRect(r.x + 8, r.y + 8, lw + 14, 21);
    ctx.fillStyle = '#ffd2bd'; ctx.fillText(lab, r.x + 15, r.y + 23); ctx.restore();
    // a copy of the message on each: each on its own phase, until "markets" puts them all at the same place at the same moment
    const own = .2 + .6 * (((t - u.t0) * d.rate * .3 + d.offset * .37) % 1), fx = api.lerp(own, .5, ctl);
    if (uni < 1) slip(ctx, api, api.lerp(r.x + r.w * fx, 640, uni), api.lerp(r.y + r.h * .62, 292, uni), { scale: .78 + .22 * uni, alpha: i === 1 ? 1 : 1 - uni, flash: .55 * mk });
  });
  if (uni >= 1) { const k = api.span(t, C.unite + .5, u.t1); slip(ctx, api, api.lerp(640, 820, k), 292, {}); }
  if (uni > 0) { ctx.save(); ctx.globalAlpha = uni; ctx.strokeStyle = ORANGE; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 141); ctx.lineTo(1280, 141); ctx.stroke(); ctx.restore();
    api.text(ctx, 'ONE CLOCK', 640, 480, { size: 22, font: 'JetBrains Mono', weight: 700, align: 'center', color: '#ffd2bd', alpha: uni }); }
  route(ctx, api, { p: api.lerp(.12, .34, (t - u.t0) / (u.t1 - u.t0)), label: 'EXPRESS TRAIN · about 20 h (1902 schedule)', hot: .6 });
  lineage(ctx, api, `DERIVATIVES of "This Nation's Power" (1940) · ${D[0].source.id.slice(0, 8)} · 0.0–4.5 s · cropped, mirrored, re-timed · not a record of any named city`);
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
