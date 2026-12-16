// films/onyx/M-35/R1/scene.js — M-35 R1 "Get in line" · SCION 83 Berlin: Symphony of a Great City (civic rhythm, unequal pulses)
// with SCION 85 (routine as a measuring instrument) supporting. One day of the disciplinary district, built from the Warden's
// own sentences: the gate at dawn, school, pay desk, family table, drill yard, the clock, the street, the cell, the ward,
// and the gate again at night, where the count starts from zero.
// Two pulses: the Warden's beat (plan.beats: one every 0.5 s, drawn as the counter and tick row, heard as a key-clink in score.py)
// and the source footage, which always plays at its own recorded speed (sourceTime) and is never cut to the beat.
// The beat is suspended for the street (plan.pause), and at the clock it has to wait on one man (plan.hold): his own action runs
// at his pace while the count stands still, the demanded beats falling uncounted (plan.missed), until he is counted in off the grid.
// Everything timed comes from plan.json (plan.py, computed from the voice and from frames measured in the clips).
let plateIn, plan, page7, plate7, queue, page2, clips = {};
const ORANGE = '#ff6b35', INK = '#f4f1ea', DIM = '#c9c2b8';
// page 7 framing for the gate: page pixels x 0..1440, y 500..1310 fill the 1280x720 canvas
const GATE = { sx: 0, sy: 500, sw: 1440, sh: 810 }, GS = 1280 / 1440;
const QUEUE = { x: 827, y: 557, w: 367, h: 835 };                    // assets.json figure_box of queue.png (page px)
const VP = { x: 760, y: 700 };                                        // where the queue recedes (page px): steps scale about it
const PLATE_S = 1600 / 2881;                                          // gate_plate.jpg is the whole page at 1600 px wide

export async function setup(api) {
  plan = await api.json('plan.json');
  page7 = await api.img('/media/ch35_THE-WARDEN-vs-THE-SURFER/7.png');
  page2 = await api.img('/media/ch35_THE-WARDEN-vs-THE-SURFER/2.png');
  plate7 = await api.img('assets/gate_plate.jpg');
  queue = await api.img('assets/queue.png');
  // the plate only inside the queue's own silhouette: where a step uncovers the page, the painted-out wall shows, never a ghost
  const q = QUEUE; plateIn = document.createElement('canvas'); plateIn.width = q.w; plateIn.height = q.h; const c = plateIn.getContext('2d');
  c.drawImage(plate7, q.x * PLATE_S, q.y * PLATE_S, q.w * PLATE_S, q.h * PLATE_S, 0, 0, q.w, q.h); c.globalCompositeOperation = 'destination-in'; c.drawImage(queue, 0, 0);
  for (const s of plan.shots) if (s.kind === 'clip') clips[s.name] = await api.clip(s.src);
}
export const subtitles = false;                                       // phraseCards() sets every spoken word, one card per sentence

// ---------- time ----------
const shotAt = t => plan.shots.find(s => t >= s.t0 && t < s.t1) || plan.shots[plan.shots.length - 1];
const sourceTime = (s, t) => s.inn + (t - s.t0);                      // protected: footage runs at 1x, its own tempo
const beatsBefore = t => plan.beats.filter(b => b.t <= t);
function beatState(t) {                                              // the Warden's pulse now: count, phase since last beat, suspended?
  const bs = beatsBefore(t), last = bs[bs.length - 1];
  const paused = t >= plan.pause[0] && t < plan.pause[1], held = t >= plan.hold.t0 && t < plan.hold.t1;
  const restarted = t >= plan.restart && (!last || last.t < plan.restart);
  return { n: restarted ? 0 : (last ? last.n : 0), since: last ? t - last.t : 9, paused, held, last, missed: plan.missed.filter(m => m.t <= t && held) };
}
function shownCount(t) {                                             // what the counters show: the beat count, rolled back to zero at the restart
  const b = beatState(t), r = api_span(t, plan.restart, plan.restart + .2);
  if (t >= plan.restart && r < 1) return Math.round(plan.beats.filter(x => x.t < plan.restart).slice(-1)[0].n * (1 - r));
  return b.n;
}
const api_span = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const stepsAt = (t, t0) => plan.beats.filter(b => b.t >= t0 && b.t <= t + 1e-6);   // beats inside a shot so far

// ---------- drawing helpers ----------
function region(ctx, im, r, zoom = 1, fx = .5, fy = .5) {           // draw a page rectangle to the whole canvas, pushed in about (fx,fy)
  const sw = r.sw / zoom, sh = r.sh / zoom, sx = r.sx + (r.sw - sw) * fx, sy = r.sy + (r.sh - sh) * fy;
  ctx.drawImage(im, sx, sy, sw, sh, 0, 0, 1280, 720);
}
function coverMap(api, im, z, cx, cy) {                               // same arithmetic as api.cover: clip (u,v) -> screen (x,y)
  const s = Math.max(api.W / im.width, api.H / im.height) * z, sw = api.W / s, sh = api.H / s;
  const sx = api.clamp(cx * im.width - sw / 2, 0, im.width - sw), sy = api.clamp(cy * im.height - sh / 2, 0, im.height - sh);
  return (u, v) => [(u * im.width - sx) * s, (v * im.height - sy) * s];
}
function camAt(s, t) {                                               // shot camera keys [frac, zoom, cx, cy]
  const f = (t - s.t0) / (s.t1 - s.t0), k = s.cam; let i = 1; while (i < k.length - 1 && k[i][0] < f) i++;
  const a = k[i - 1], b = k[i], x = Math.min(1, Math.max(0, (f - a[0]) / Math.max(1e-6, b[0] - a[0]))), e = x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  return [1, 2, 3].map(j => a[j] + (b[j] - a[j]) * e);
}
function rule(ctx, x0, y0, x1, y1, p, w = 4, col = ORANGE, alpha = 1) {     // the recurring graphic: an orange line drawn on p 0..1
  if (p <= 0) return; ctx.save(); ctx.globalAlpha *= alpha; ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round';
  ctx.shadowColor = 'rgba(255,107,53,.6)'; ctx.shadowBlur = 10; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + (x1 - x0) * p, y0 + (y1 - y0) * p); ctx.stroke(); ctx.restore();
}
function brackets(ctx, x0, y0, x1, y1, alpha = 1, len = 26, w = 4, col = ORANGE) {   // page 1's MOLD corners
  ctx.save(); ctx.globalAlpha *= alpha; ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineJoin = 'miter';
  for (const [x, y, dx, dy] of [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]]) {
    ctx.beginPath(); ctx.moveTo(x + dx * len, y); ctx.lineTo(x, y); ctx.lineTo(x, y + dy * len); ctx.stroke(); }
  ctx.restore();
}
function label(api, ctx, str, x, y, o = {}) {
  ctx.save(); ctx.font = `700 ${o.size || 15}px "JetBrains Mono"`; const w = ctx.measureText(str).width + 16, h = (o.size || 15) + 12;
  ctx.globalAlpha *= o.alpha ?? 1; ctx.fillStyle = o.bg || ORANGE; const bx = o.align === 'center' ? x - w / 2 : o.align === 'right' ? x - w : x;
  ctx.fillRect(bx, y - h + 6, w, h); ctx.fillStyle = o.fg || '#111'; ctx.fillText(str, bx + 8, y); ctx.restore();
}
const lerpE = (api, t, a, b) => api.span(t, a, b, api.ease.inOut);

// the queue's caps, back to front (page px, read off page 7): the line the order draws through them
const CAPS = [[755, 740], [785, 725], [815, 710], [845, 695], [875, 675], [920, 650], [975, 590], [1065, 575]];
function capLine(ctx, p) {
  if (p <= 0) return; const pts = CAPS.map(([x, y]) => [x * GS, (y - GATE.sy) * GS + 2]); const n = (pts.length - 1) * p;
  ctx.save(); ctx.strokeStyle = ORANGE; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.shadowColor = 'rgba(255,107,53,.7)'; ctx.shadowBlur = 10;
  ctx.beginPath(); ctx.moveTo(...pts[0]); for (let i = 1; i <= Math.ceil(n); i++) { const f = Math.min(1, n - (i - 1)), a = pts[i - 1], b = pts[i]; ctx.lineTo(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f); }
  ctx.stroke(); ctx.fillStyle = ORANGE; pts.forEach((q, i) => { if (i <= n) { ctx.beginPath(); ctx.arc(q[0], q[1], 4, 0, 7); ctx.fill(); } }); ctx.restore();
}
// ---------- the gate (recurring site): page 7, the queue steps on the beat ----------
function drawGate(ctx, t, api, s, night) {
  region(ctx, page7, GATE);
  // underlay the painted-out plate inside the queue's silhouette, so the queue's own double never shows behind the moving cut
  const q = QUEUE; ctx.drawImage(plateIn, (q.x - GATE.sx) * GS, (q.y - GATE.sy) * GS, q.w * GS, q.h * GS);
  // queue: one step per beat since the shot began (each step eases in 0.22 s), with a small rise and fall of the step
  const steps = stepsAt(t, s.t0 + .01); let k = 1, bob = 0;
  steps.forEach(b => { const x = api.clamp((t - b.t) / .22); k += .032 * api.ease.out(x); bob += -7 * Math.sin(Math.PI * x); });
  const vx = (VP.x - GATE.sx) * GS, vy = (VP.y - GATE.sy) * GS;
  ctx.save(); ctx.translate(vx, vy + bob); ctx.scale(k, k); ctx.translate(-vx, -vy);
  ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 6;
  ctx.drawImage(queue, (q.x - GATE.sx) * GS, (q.y - GATE.sy) * GS, q.w * GS, q.h * GS);
  // the line: drawn over the queue's caps on "line" (moves with the queue); at night it is there from the first frame
  const said = plan.sentences[0], p = night ? 1 : lerpE(api, t, said.t0 + .55, said.t1);
  ctx.shadowColor = 'transparent'; capLine(ctx, p); ctx.restore();
  // turnstile counter: the Warden's count of bodies, one per beat
  if (night) {                                                     // altered light: the corridor after hours, one lamp by the turnstile
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = '#525a8a'; ctx.fillRect(0, 0, 1280, 720); ctx.restore();
    ctx.save(); ctx.globalCompositeOperation = 'screen'; const g = ctx.createRadialGradient(508, 420, 10, 508, 420, 420);
    g.addColorStop(0, 'rgba(255,140,60,.55)'); g.addColorStop(1, 'rgba(255,140,60,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 720); ctx.restore();
  }
  api.vignette(ctx, night ? .55 : .4);
  { const bsn = beatState(t); const ctr = String(shownCount(t)).padStart(4, '0');
  ctx.save(); ctx.fillStyle = 'rgba(10,6,4,.85)'; ctx.fillRect(452, 392, 112, 34); ctx.strokeStyle = ORANGE; ctx.lineWidth = 2; ctx.strokeRect(452, 392, 112, 34);
  ctx.font = '700 22px "JetBrains Mono"'; ctx.fillStyle = bsn.since < .12 ? '#fff' : ORANGE; ctx.textAlign = 'center'; ctx.fillText(ctr, 508, 417); ctx.restore(); }
  if (night) {
    const z = plan.sentences[7]; const zp = api.span(t, z.t1 - .75, z.t1 - .6);  // on "zero", and held to the last frame
    if (zp > 0) label(api, ctx, 'FROM ZERO', 508, 380, { alpha: zp, size: 16, align: 'center' });
  }
}

// ---------- archive shots ----------
function drawClip(ctx, t, api, s) {
  const c = clips[s.name], [z, cx, cy] = camAt(s, t), im = c.at(sourceTime(s, t), false);
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, 1280, 720);
  api.cover(ctx, im, 0, 0, 1280, 720, { zoom: z, cx, cy });
  ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgba(214,222,236,1)'; ctx.fillRect(0, 0, 1280, 720); ctx.restore();   // cool archive tint
  api.vignette(ctx, .5);
  const M = coverMap(api, im, z, cx, cy), S = plan.sentences;
  if (s.name === 'school') {                                       // the line along the wall; one child bracketed on "Individual"
    const [a0, a1] = [M(.02, .63), M(.97, .63)]; rule(ctx, a0[0], a0[1], a1[0], a1[1], lerpE(api, t, s.t0, s.t0 + .45), 3, ORANGE, .75);
    const tI = S[1].t0 + .48, p = api.span(t, tI, tI + .3, api.ease.out); const [x0, y0] = M(.70, .29), [x1, y1] = M(.81, .645);
    if (p > 0) { const g = 70 * (1 - p); brackets(ctx, x0 - g, y0 - g, x1 + g, y1 + g, p); label(api, ctx, 'INDIVIDUAL', (x0 + x1) / 2, y0 - g - 10, { alpha: p, align: 'center' }); }
  }
  if (s.name === 'ledger') {                                       // the record card: a signature writes itself, a number is stamped
    const S2 = S[2], x = 880, y = 150, a = api.span(t, s.t0 + .05, s.t0 + .3);
    ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(244,236,220,.93)'; ctx.fillRect(x, y, 330, 210); ctx.strokeStyle = ORANGE; ctx.lineWidth = 3; ctx.strokeRect(x, y, 330, 210);
    ctx.fillStyle = '#333'; ctx.font = '700 13px "JetBrains Mono"'; ctx.fillText('RECORD OF THE INDIVIDUAL', x + 16, y + 26);
    ctx.fillText('SIGNATURE', x + 16, y + 78); ctx.fillText('NUMBER', x + 16, y + 160); ctx.fillRect(x + 16, y + 118, 298, 1.5);
    const ps = api.span(t, S2.t0 + .62, S2.t0 + 1.05);           // "signature"
    if (ps > 0) { ctx.save(); ctx.beginPath(); ctx.rect(x + 16, y + 80, 298 * ps, 44); ctx.clip(); ctx.strokeStyle = '#1b2a6b'; ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.beginPath();
      for (let i = 0; i <= 120; i++) { const u = i / 120, X = x + 24 + u * 270, Y = y + 108 - 12 * Math.sin(u * 19) * Math.exp(-u * 1.2) - 6 * Math.sin(u * 7 + 1); i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); }
      ctx.stroke(); ctx.restore(); }
    const tn = plan.beats.find(b => b.t >= S2.t0 + 1.1 && b.t <= S2.t1 + .1);            // "number" lands on the Warden's beat
    if (tn && t >= tn.t) { const q = api.clamp((t - tn.t) / .12), sc = 1.6 - .6 * api.ease.out(q);
      ctx.save(); ctx.translate(x + 200, y + 168); ctx.rotate(-.06); ctx.scale(sc, sc); ctx.font = '700 40px "JetBrains Mono"'; ctx.fillStyle = 'rgba(200,40,20,.9)'; ctx.textAlign = 'center'; ctx.fillText('Nº 0' + (400 + tn.n * 3), 0, 0); ctx.restore(); }
    ctx.restore();
  }
  if (s.name === 'family') {                                       // the first enclosure: the corners close on the family at its table
    const [vx, vy] = M(.58, .52), p = api.span(t, S[3].t0 + .1, S[3].t1 - .1, api.ease.inOut);
    const hw = api.lerp(600, 310, p), hh = api.lerp(300, 150, p); brackets(ctx, vx - hw, vy - hh, vx + hw, vy + hh, .95, 34, 5);
    if (p > .5) label(api, ctx, 'CONCENTRATION', vx, vy - hh - 12, { align: 'center', alpha: api.clamp((p - .5) * 3) });
  }
  if (s.name === 'drill') {                                         // order in time and space: the row's line, a time ruler, space marks
    const [h0, h1] = [M(.26, .37), M(1.0, .63)]; rule(ctx, h0[0], h0[1], h1[0], h1[1], lerpE(api, t, s.t0, s.t0 + .5), 4, ORANGE, .85);
    const S4 = S[4], tt = S4.t0 + .8, ts = S4.bursts[S4.bursts.length - 1][0];       // "time", "space"
    const pr = api.span(t, tt, tt + .25);
    if (pr > 0) { const y = 560; ctx.save(); ctx.globalAlpha = pr; ctx.strokeStyle = ORANGE; ctx.fillStyle = ORANGE; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(60, y); ctx.lineTo(60 + 1160 * pr, y); ctx.stroke();
      const bs = plan.beats.filter(b => b.t >= tt - .5 && b.t <= t); for (let i = 0; i < 24; i++) { const X = 60 + i * 50; if (X > 60 + 1160 * pr) break; const lit = i < bs.length * 2; ctx.fillRect(X - 1.5, y - (i % 2 ? 8 : 16), 3, i % 2 ? 8 : 16); }
      label(api, ctx, 'TIME', 60, y - 26, { alpha: pr }); ctx.restore(); }
    const pq = api.span(t, ts, ts + .3);
    if (pq > 0) { const us = [.33, .52, .64, .73, .81, .88, .94]; us.forEach((u, i) => { const [X, Y] = M(u, .30 + u * .1), q = api.clamp(pq * 8 - i * .9);
      ctx.save(); ctx.globalAlpha = q; ctx.strokeStyle = ORANGE; ctx.lineWidth = 2; ctx.setLineDash([6, 5]); ctx.beginPath(); ctx.moveTo(X, 90); ctx.lineTo(X, 545); ctx.stroke(); ctx.restore(); });
      label(api, ctx, 'SPACE', M(.52, .3)[0], 118, { alpha: pq }); }
  }
  if (s.name === 'clock') {                                          // the mold closes on the clock face; then the count has to wait on a man
    const src = sourceTime(s, t), faceVisible = src < s.src_cut;                              // the source's own cut (measured: frame 24|25)
    if (faceVisible) { const [cx0, cy0] = M(.52, .47), p = api.span(t, S[5].t0 + .05, S[5].t0 + .35, api.ease.out), g = 160 * (1 - p), hw = 300 + g, hh = 235 + g;
      brackets(ctx, cx0 - hw, cy0 - hh, cx0 + hw, cy0 + hh, p, 44, 6);
      label(api, ctx, 'MOLD', cx0 + hw, cy0 - hh - 8, { alpha: p, align: 'right' }); }
    else {
      const H = plan.hold, f = api.clamp((t - H.t0) / (H.t1 - H.t0)), done = t >= H.t1;
      // his tempo: one bar that fills with his own action (look into the palm -> pocket it), drawn beside him, not cut to any beat
      const [bx, by] = M(.13, .30), bw = 200; ctx.save(); ctx.globalAlpha = api.span(t, H.t0, H.t0 + .15);
      label(api, ctx, done ? 'COUNTED IN' : 'HIS OWN PACE', bx, by, { size: 14, bg: done ? ORANGE : 'rgba(10,6,4,.85)', fg: done ? '#111' : ORANGE });
      ctx.fillStyle = 'rgba(10,6,4,.75)'; ctx.fillRect(bx, by + 12, bw, 10); ctx.fillStyle = ORANGE; ctx.fillRect(bx, by + 12, bw * f, 10);
      ctx.strokeStyle = ORANGE; ctx.lineWidth = 1.5; ctx.strokeRect(bx, by + 12, bw, 10);
      // the Warden's demand against it: each beat that falls while he is still at it is a hollow notch on his bar, uncounted
      plan.missed.forEach(m => { if (t < m.t) return; const X = bx + bw * (m.t - H.t0) / (H.t1 - H.t0), fl = api.clamp(1 - (t - m.t) / .3);
        ctx.strokeStyle = fl > 0 ? '#fff' : 'rgba(244,241,234,.8)'; ctx.lineWidth = 2; ctx.strokeRect(X - 3, by + 6, 6, 22); });
      ctx.restore();
      const pf = api.span(t, S[5].t0 + 1.15, S[5].t0 + 1.4); if (pf > 0) label(api, ctx, 'PRODUCTIVE FORCE', 640, 120, { alpha: pf, align: 'center', size: 16 });
    }
  }
  if (s.name === 'street') {                                         // the pause: nothing is drawn on the crowd
  }
}
function drawCell(ctx, t, api, s) {
  const r = { sx: s.rect[0], sy: s.rect[1], sw: s.rect[2], sh: s.rect[3] };
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, 1280, 720);
  region(ctx, page2, r, 1 + .03 * api.span(t, s.t0, s.t1), .4, .6);
  api.vignette(ctx, .45);
}

// ---------- the HUD: place/time block, day map, the Warden's beat ----------
function hud(ctx, t, api, s) {
  // top strip: the day map of addresses (recurring site at both ends) and the constructed-day disclosure
  const g = ctx.createLinearGradient(0, 0, 0, 120); g.addColorStop(0, 'rgba(6,6,8,.82)'); g.addColorStop(1, 'rgba(6,6,8,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 120);
  ctx.save(); ctx.font = '700 11px "JetBrains Mono"'; let x = 24; const cur = plan.shots.indexOf(s);
  plan.shots.forEach((sh, i) => { const n = sh.address.replace('THE ', ''); const w = ctx.measureText(n).width;
    ctx.fillStyle = i === cur ? ORANGE : i < cur ? 'rgba(244,241,234,.55)' : 'rgba(244,241,234,.28)'; ctx.fillText(n, x, 20); x += w;
    if (i < plan.shots.length - 1) { ctx.fillStyle = 'rgba(244,241,234,.3)'; ctx.fillText(' › ', x, 20); x += ctx.measureText(' › ').width; } });
  ctx.textAlign = 'right'; ctx.fillStyle = 'rgba(244,241,234,.6)'; ctx.fillText('A CONSTRUCTED DAY · FILM FROM 1927, 1947, 1949, 1953 · DRAWN PAGES', 1256, 20); ctx.restore();
  // place/time block of the shot on screen
  ctx.save(); ctx.font = '700 26px "Inter"'; ctx.fillStyle = INK; ctx.shadowColor = 'rgba(0,0,0,.8)'; ctx.shadowBlur = 8; ctx.fillText(s.address, 24, 58);
  ctx.font = '700 12px "JetBrains Mono"'; ctx.fillStyle = ORANGE; ctx.fillText(s.phase, 24, 78);
  ctx.font = 'italic 400 13px "Merriweather"'; ctx.fillStyle = DIM; ctx.fillText(s.date, 24 + ctx.measureText(s.phase).width + 30, 78); ctx.restore();
  // the Warden's beat: count and a row of eight ticks
  const b = beatState(t); ctx.save(); ctx.textAlign = 'right'; ctx.shadowColor = 'rgba(0,0,0,.8)'; ctx.shadowBlur = 8;
  ctx.font = '700 11px "JetBrains Mono"'; ctx.fillStyle = b.paused ? 'rgba(244,241,234,.45)' : b.held ? ORANGE : DIM; ctx.fillText(b.paused ? 'THE BEAT STOPS' : b.held ? 'THE COUNT WAITS ON HIM' : 'THE WARDEN’S COUNT', 1256, 44);
  ctx.font = '700 26px "JetBrains Mono"'; ctx.fillStyle = b.paused ? 'rgba(244,241,234,.35)' : (b.since < .1 && !b.held ? '#fff' : ORANGE); ctx.fillText('Nº ' + String(shownCount(t)).padStart(4, '0'), 1256, 74);
  for (let i = 0; i < 8; i++) { const on = !b.paused && b.last && (b.n - 1) % 8 === i && b.n > 0; ctx.fillStyle = on ? (b.since < .15 && !b.held ? '#fff' : ORANGE) : 'rgba(244,241,234,.22)'; ctx.fillRect(1256 - (8 - i) * 15, 84, 11, 6); }
  b.missed.forEach((m, j) => { const i = (b.n + j) % 8, fl = api.clamp(1 - (t - m.t) / .3); ctx.strokeStyle = fl > 0 ? '#fff' : ORANGE; ctx.lineWidth = 1.5; ctx.strokeRect(1256 - (8 - i) * 15 - 1, 83, 13, 8); });
  ctx.restore();
}
function phraseCards(ctx, t, api) {                                   // house subtitle style, one card per sentence (plan.cards)
  const c = plan.cards.find(c => t >= c.t0 && t < c.t1); if (!c) return; const W = api.W, H = api.H, size = 27, y0 = H - 54;
  ctx.save(); ctx.font = `400 ${size}px "Inter"`; const lines = api.wrap(ctx, c.text, 980), lh = size * 1.32, top = y0 - (lines.length - 1) * lh, w = Math.max(...lines.map(s => ctx.measureText(s).width));
  ctx.fillStyle = 'rgba(8,8,10,.74)'; const bx = W / 2 - w / 2 - 20, by = top - size - 30, bw = w + 40, bh = lines.length * lh + 44; ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 8); ctx.fill();
  ctx.fillStyle = api.colour('THE WARDEN'); ctx.fillRect(bx, by, 4, bh); ctx.font = '700 13px "JetBrains Mono"'; ctx.textAlign = 'left'; ctx.fillText('THE WARDEN', bx + 16, by + 19);
  ctx.font = `400 ${size}px "Inter"`; ctx.textAlign = 'center'; ctx.fillStyle = INK; lines.forEach((s, i) => ctx.fillText(s, W / 2, top + i * lh)); ctx.restore();
}

export function draw(ctx, t, api) {
  const s = shotAt(t);
  if (s.kind === 'gate') drawGate(ctx, t, api, s, s.name === 'gate_night');
  else if (s.kind === 'clip') drawClip(ctx, t, api, s);
  else drawCell(ctx, t, api, s);
  hud(ctx, t, api, s);
  phraseCards(ctx, t, api);
}
