// M-36 R3 "Click" — SCION 104 The Whale Hunt (sampling rhythm as narrative), board treatment.
// The Functionary's roll is a contact strip: 12 supplied frames (crops of the film's own drawn pages, staged event times
// from assets/roll.json). One frame is chosen; the others stay on the strip as the ones it was not. Under the strip an
// event-time ruler shows where the frames really fall (source intervals), and a density graph that is labelled as
// SELECTED-SAMPLE density because no capture log exists. Pure in t: every state below is a function of t.

let roll, caps, imgs = {}, p13, bins, cue;
const BG = '#0c0b0a', INK = '#f4f1ea', DIM = '#8d877e', ORANGE = '#ff6b35', HUNTER = '#6fc3ff';
// ---------- layout ----------
const STRIP = { y0: 322, y1: 402, fw: 94, fh: 53, gap: 7 };
const RULER = { x0: 60, x1: 1220, y: 456 };
const BINS = { base: 562, unit: 10, sec: 120 };
const BIG = { w: 480, h: 270, cx: 640, cy: 160 }, SMALL = { w: 384, h: 216, cx: 640, cy: 160 };

// ---------- native working objects (SCION 104) ----------
const secs = s => { const [h, m, x] = s.split(':'); return +h * 3600 + +m * 60 + +x; };
const clock = s => { s = Math.max(0, s); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = s % 60; return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${x.toFixed(1).padStart(4, '0')}`; };
const play = t => `00:${t.toFixed(2).padStart(5, '0')}`;
// frequency bins over the manifest's window, labelled by their basis (complete capture log vs selected sample)
function densityBins(r, sec) {
  const a = secs(r.window[0]), b = secs(r.window[1]), n = Math.ceil((b - a) / sec), out = [];
  for (let k = 0; k < n; k++) { const lo = a + k * sec, hi = lo + sec; out.push({ lo, hi, n: r.supplied.filter(c => c.t >= lo && c.t < hi).length }); }
  return out;
}
function densityLabel(r) {             // the completeness status controls the label and the meaning of an empty bin
  return r.capture_log.complete
    ? { head: 'CAPTURE FREQUENCY', sub: 'from a capture log documented as complete · an empty bin = no capture' }
    : { head: 'SELECTED-SAMPLE DENSITY', sub: 'frames on this roll per 2 min · no capture log, so an empty bin is UNKNOWN, not silence' };
}
// intervals between supplied frames: never filled, never called silent when the log is incomplete
function gaps(r) {
  const ts = [secs(r.window[0]), ...r.supplied.map(c => c.t), secs(r.window[1])], out = [];
  for (let i = 1; i < ts.length; i++) out.push({ a: ts[i - 1], b: ts[i], state: r.capture_log.complete ? 'no capture' : 'unknown' });
  return out;
}
// speech onsets inside a line, from the voice envelope (pauses of 0.15 s or more): the cues the picture is cut on
function onsets(api, sp, t0, t1) {
  const e = api.seg.env[sp], fps = api.fps, out = []; let quiet = 99;
  for (let i = Math.floor(t0 * fps) - 2; i <= Math.ceil(t1 * fps); i++) { const v = e[i] || 0; if (v < .06) quiet++; else { if (quiet >= 4) out.push(i / fps); quiet = 0; } }
  return out;
}
// playback policies: EVEN (the contact strip: every frame the same width) and SOURCE INTERVALS (the replay: event clock
// mapped linearly onto playback time, so the quiet stretches stay long and the burst stays short)
const evenX = i => (1280 - (12 * STRIP.fw + 11 * STRIP.gap)) / 2 + i * (STRIP.fw + STRIP.gap) + STRIP.fw / 2;
const rulerX = te => RULER.x0 + (te - secs(roll.window[0])) / (secs(roll.window[1]) - secs(roll.window[0])) * (RULER.x1 - RULER.x0);
const sourcePlay = te => cue.r0 + (te - secs(roll.window[0])) / (secs(roll.window[1]) - secs(roll.window[0])) * (cue.r1 - cue.r0);
const sourceEvent = t => secs(roll.window[0]) + (t - cue.r0) / (cue.r1 - cue.r0) * (secs(roll.window[1]) - secs(roll.window[0]));
const idx = id => caps.findIndex(c => c.id === id);

export async function setup(api) {
  roll = await api.json('assets/roll.json'); caps = roll.supplied;
  for (const c of caps) imgs[c.id] = await api.img(c.file);
  p13 = await api.img('assets/p13.jpg');
  bins = densityBins(roll, BINS.sec);
  const n = api.lineAt(7), f1 = api.lineAt(8), f2 = api.lineAt(9);
  const on7 = onsets(api, 'NARRATOR', n.t0, n.t1), on9 = onsets(api, 'THE FUNCTIONARY', f2.t0, f2.t1);
  const pick = (arr, k, frac, l) => arr.length >= 7 ? arr[k] : l.t0 + frac * (l.t1 - l.t0);
  cue = {
    click: on7.length > 1 ? on7[on7.length - 1] : n.t1 - .3,          // "Click."
    see: f1.t0,                                                        // "You see?"
    deer: pick(on9, 0, 0, f2), realized: pick(on9, 1, .12, f2), millions: pick(on9, 2, .34, f2), millions2: pick(on9, 3, .39, f2),
    exhaust: pick(on9, 4, .63, f2), find: pick(on9, 5, .81, f2), improbable: pick(on9, 6, .86, f2), end: f2.t1,
  };
  cue.r0 = cue.millions2; cue.r1 = cue.find - .3;                     // the replay at source intervals
  cue.filterOn = cue.deer + .12; cue.filterOff = cue.realized + .05;
  api.cues = cue;
}

// ---------- state as functions of t ----------
function boardState(t) {        // which frame the board shows, the event clock, and how that clock relates to playback
  if (t < cue.click) return { id: 'p13', ev: secs(caps[idx('F10')].event_time) - (cue.click - t), rate: '1×  event clock runs with playback' };
  if (t < cue.filterOn) return { id: 'F10', rate: 'HOLD  event clock stopped' };
  if (t < cue.filterOff) {      // filtered substory: the deer enters, is pictured, is gone
    const d = caps.filter(c => roll.filters.deer.includes(c.id)), k = Math.min(d.length - 1, Math.floor((t - cue.filterOn) / ((cue.filterOff - cue.filterOn) / d.length)));
    return { id: d[k].id, rate: 'FILTER  jumps between source times' };
  }
  if (t < cue.r0) return { id: 'F10', rate: 'HOLD  event clock stopped' };
  if (t < cue.r1) {
    const ev = sourceEvent(t); let cur = null; for (const c of caps) if (c.t <= ev) cur = c;
    return { id: cur ? cur.id : 'F10', ev, rate: `${Math.round((secs(roll.window[1]) - secs(roll.window[0])) / (cue.r1 - cue.r0))}×  SOURCE INTERVALS`, replay: true };
  }
  if (t < cue.find) return { id: 'F12', rate: 'HOLD  last frame on the roll' };
  if (t < cue.improbable) {     // scan back along the strip at even steps
    const a = idx('F10'), b = idx('F05'), k = Math.round(lerp(a, b, clamp((t - cue.find) / (cue.improbable - cue.find - .05))));
    return { id: caps[k].id, rate: 'SCAN  even steps, back along the roll' };
  }
  return { id: 'F05', rate: 'HOLD  event clock stopped' };
}
const lerp = (a, b, x) => a + (b - a) * x, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = { inOut: x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2, out: x => 1 - Math.pow(1 - x, 3) };
function circlePos(t) {          // the grease-pencil circle: on F10 from "You see?", travels to F05 on "find", closes on "improbable"
  if (t < cue.find) return evenX(idx('F10'));
  const a = idx('F10'), b = idx('F05'); return lerp(evenX(a), evenX(b), clamp((t - cue.find) / (cue.improbable - cue.find - .05)));
}
function boardRect(t) {
  const s = ease.inOut(clamp((t - cue.realized) / .7)) * (1 - ease.inOut(clamp((t - cue.find) / .8)));
  return { w: lerp(BIG.w, SMALL.w, s), h: lerp(BIG.h, SMALL.h, s), cx: 640, cy: 160 };
}

// ---------- drawing ----------
function drawFrame(ctx, im, x, y, w, h) { ctx.drawImage(im, x, y, w, h); }
function grease(ctx, x, y, rx, ry, p, seed) {   // a hand-drawn ellipse, p = how much of it is drawn
  if (p <= 0) return; ctx.save(); ctx.strokeStyle = ORANGE; ctx.lineWidth = 3.2; ctx.lineCap = 'round'; ctx.beginPath();
  const N = 60, a0 = -2.2; for (let i = 0; i <= N * p * 1.08; i++) { const a = a0 + i / N * Math.PI * 2, w = 1 + .04 * Math.sin(a * 3 + seed) + .02 * i / N;
    const px = x + Math.cos(a) * rx * w, py = y + Math.sin(a) * ry * w; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
  ctx.stroke(); ctx.restore();
}
function cross(ctx, x, y, s, p) {
  if (p <= 0) return; ctx.save(); ctx.strokeStyle = 'rgba(255,107,53,.85)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  const a = clamp(p * 2), b = clamp(p * 2 - 1); ctx.beginPath(); ctx.moveTo(x - s, y - s * .6); ctx.lineTo(x - s + 2 * s * a, y - s * .6 + 1.2 * s * a);
  if (b > 0) { ctx.moveTo(x + s, y - s * .6); ctx.lineTo(x + s - 2 * s * b, y - s * .6 + 1.2 * s * b); } ctx.stroke(); ctx.restore();
}
function hatch(ctx, x0, y0, x1, y1, alpha) {
  ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, x1 - x0, y1 - y0); ctx.clip(); ctx.strokeStyle = `rgba(201,194,184,${alpha})`; ctx.lineWidth = 1;
  ctx.beginPath(); for (let x = x0 - (y1 - y0); x < x1; x += 6) { ctx.moveTo(x, y1); ctx.lineTo(x + (y1 - y0), y0); } ctx.stroke(); ctx.restore();
}
function potential(ctx, t, api, br) {   // the camera's program: dashed cells = images it could make, none of them taken
  const a = clamp((t - cue.realized - .35) / .5) * (1 - clamp((t - cue.find) / .5)); if (a <= 0) return;
  // cell size: a few neighbours on "a possibility", shrinking to a field of thousands on "millions"
  const size = t < cue.millions ? 120 : lerp(120, 9, ease.out(clamp((t - cue.millions) / (cue.exhaust - cue.millions + .3))));
  const cw = size, ch = size * 9 / 16, gx = cw * .117, gy = ch * .237, ox = br.cx, oy = br.cy;
  const reveal = clamp((t - cue.realized - .35) / 1.2);
  const maxR = t < cue.millions ? lerp(0, 3.2, reveal) : 99;
  ctx.save(); ctx.globalAlpha = a; ctx.lineWidth = size > 30 ? 1.2 : .8; ctx.setLineDash(size > 30 ? [5, 4] : [2, 2]);
  const nx = Math.ceil(700 / (cw + gx)), ny = Math.ceil(200 / (ch + gy)); let count = 0;
  for (let j = -ny; j <= ny; j++) for (let i = -nx; i <= nx; i++) {
    const x = ox + i * (cw + gx) - cw / 2, y = oy + j * (ch + gy) - ch / 2;
    if (y + ch < 4 || y > 312 || x + cw < 0 || x > 1280) continue;
    if (x + cw > br.cx - br.w / 2 - 6 && x < br.cx + br.w / 2 + 6 && y + ch > br.cy - br.h / 2 - 6 && y < br.cy + br.h / 2 + 6) continue;
    const r = Math.hypot(i * (cw + gx) / 170, j * (ch + gy) / 100) * (size > 100 ? 1 : 1.6); if (r > maxR) continue;
    const ripple = cue && t > cue.r0 && t < cue.r1 ? .25 * Math.max(0, 1 - Math.abs(r * 0.35 - ((t * 3) % 6))) : 0;
    ctx.strokeStyle = `rgba(201,194,184,${.45 + ripple})`; ctx.strokeRect(x, y, cw, ch); count++;
    if (size > 100 && Math.abs(j) <= 1 && Math.abs(i) <= 2) {   // the program's settings on the nearest neighbours
      const st = ['f/2 · 1/60', 'f/4 · 1/250', 'f/8 · 1/1000', 'f/11 · 1/30', 'f/2.8 · 1/4000', 'f/16 · 1/8', 'f/5.6 · 1/125', 'f/1.4 · 1/2000', 'f/22 · 2s', 'f/3.5 · 1/15'];
      ctx.setLineDash([]); api.text(ctx, st[((i + 2) * 3 + (j + 1) * 7 + Math.floor(t * 4)) % 10], x + cw / 2, y + ch / 2 + 4, { size: 12, font: 'JetBrains Mono', color: '#c9c2b8', align: 'center' }); ctx.setLineDash([5, 4]);
    }
  }
  ctx.restore();
  return count;
}

export function draw(ctx, t, api) {
  const W = api.W, H = api.H, st = boardState(t), br = boardRect(t);
  ctx.fillStyle = BG; ctx.fillRect(0, 0, W, H);
  const asm = ease.out(clamp((t - cue.click - .15) / .7));     // how far the board has gone from page to contact sheet
  // --- the world, faint, behind the record ---
  if (asm > 0) { ctx.save(); ctx.globalAlpha = .07; api.cover(ctx, p13, 0, 0, W, H); ctx.restore(); api.vignette(ctx, .7); const g = ctx.createLinearGradient(0, 470, 0, 600); g.addColorStop(0, 'rgba(12,11,10,0)'); g.addColorStop(1, 'rgba(12,11,10,1)'); ctx.fillStyle = g; ctx.fillRect(0, 470, W, 250); }
  // --- potential images (the program) ---
  const nPot = potential(ctx, t, api, br);
  // --- the board: page 13 whole, then the frame the board is on ---
  const P = { x: 0, y: 0, w: 1920, h: 1080 }, F10 = caps[idx('F10')].crop.map(v => v * 1920 / 2881);
  if (asm < 1) {
    const push = 1 + .1 * ease.inOut(clamp(t / cue.click));        // hold the page, move toward the print
    const s0 = { w: P.w / push, h: P.h / push }; s0.x = lerp(0, (F10[0] + F10[2]) / 2 - s0.w / 2, ease.inOut(clamp(t / cue.click)) * .55); s0.y = lerp(0, (F10[1] + F10[3]) / 2 - s0.h / 2, ease.inOut(clamp(t / cue.click)) * .55);
    const sx = lerp(s0.x, F10[0], asm), sy = lerp(s0.y, F10[1], asm), sw = lerp(s0.w, F10[2] - F10[0], asm), sh = lerp(s0.h, F10[3] - F10[1], asm);
    const dx = lerp(0, br.cx - br.w / 2, asm), dy = lerp(0, br.cy - br.h / 2, asm), dw = lerp(W, br.w, asm), dh = lerp(H, br.h, asm);
    ctx.drawImage(p13, sx, sy, sw, sh, dx, dy, dw, dh);
    // Page 13's own caption box (page y >= ~880 of 1080) is masked in PAGE coordinates, so the mask moves with the page
    // while it shrinks into the board (repair: a screen-fixed gradient let its top line show at ~2.79 s).
    if (asm > 0) { const pd = py => dy + (py - sy) / sh * dh, ya = pd(846), yb = pd(874);
      if (yb > dy && ya < dy + dh) { ctx.save(); ctx.globalAlpha = clamp(asm * 10); ctx.beginPath(); ctx.rect(dx, dy, dw, dh); ctx.clip();
        const g = ctx.createLinearGradient(0, ya, 0, yb); g.addColorStop(0, 'rgba(12,11,10,0)'); g.addColorStop(1, 'rgba(12,11,10,1)'); ctx.fillStyle = g; ctx.fillRect(dx, ya, dw, dy + dh - ya); ctx.restore(); } }
    if (asm < 1) { ctx.save(); ctx.globalAlpha = 1 - asm; const g = ctx.createLinearGradient(0, 500, 0, 584); g.addColorStop(0, 'rgba(12,11,10,0)'); g.addColorStop(1, 'rgba(12,11,10,1)'); ctx.fillStyle = g; ctx.fillRect(0, 500, W, 220); ctx.restore(); }
  }
  if (asm > 0) {
    const im = st.id === 'p13' ? null : imgs[st.id], bx = br.cx - br.w / 2, by = br.cy - br.h / 2;
    ctx.save(); ctx.globalAlpha = asm < 1 ? clamp((asm - .85) / .15) : 1;
    if (im) { ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6; ctx.fillStyle = INK; ctx.fillRect(bx - 5, by - 5, br.w + 10, br.h + 10); ctx.shadowColor = 'transparent';
      const z = st.id === 'F05' && t > cue.improbable ? 1 + .05 * ease.inOut(clamp((t - cue.improbable) / (api.dur - cue.improbable))) : 1;
      api.cover(ctx, im, bx, by, br.w, br.h, { zoom: z }); }
    ctx.restore();
    // the board's caption: frame, event time, page
    const c = caps[idx(st.id)];
    if (c && asm >= 1) {
      const chosen = (t < cue.find && st.id === 'F10') || (t >= cue.improbable && st.id === 'F05');
      api.text(ctx, `#${c.id.slice(1)}  ${c.event_time}  p.${c.page}  ${c.note}`, bx, by + br.h + 22, { size: 13, font: 'JetBrains Mono', color: chosen ? ORANGE : INK });
      if (chosen) api.text(ctx, t >= cue.improbable ? 'CHOSEN · the improbable image' : t > cue.realized ? 'REALIZED · one possibility of the program' : 'CHOSEN', bx + br.w, by - 12, { size: 13, font: 'JetBrains Mono', weight: 700, color: ORANGE, align: 'right' });
    }
  }
  // --- shutter: an iris closes and opens on "Click." ---
  const ir = t - cue.click;
  if (ir > -.02 && ir < .3) {
    const close = ir < .08 ? ease.out(clamp(ir / .08)) : 1 - ease.out(clamp((ir - .08) / .2)), R = lerp(820, 0, close);
    ctx.save(); ctx.fillStyle = '#050505'; ctx.beginPath(); ctx.rect(0, 0, W, H);
    for (let k = 0; k <= 6; k++) { const a = k / 6 * Math.PI * 2 + close * .6, px = W / 2 + Math.cos(a) * R, py = H / 2 + Math.sin(a) * R; k ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
    ctx.fill('evenodd');
    if (ir > .08) { ctx.beginPath(); for (let k = 0; k <= 6; k++) { const a = k / 6 * Math.PI * 2 + close * .6, px = W / 2 + Math.cos(a) * R, py = H / 2 + Math.sin(a) * R; k ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
      ctx.fillStyle = `rgba(255,250,240,${.6 * (1 - clamp((ir - .08) / .22))})`; ctx.fill(); }
    ctx.restore();
  }
  if (asm <= 0) { drawClocks(ctx, t, api, st, 0); return; }
  const ui = ease.out(clamp((t - cue.click - .35) / .6));
  drawStrip(ctx, t, api, st, ui);
  drawRuler(ctx, t, api, st, ui);
  drawClocks(ctx, t, api, st, ui);
  drawRecord(ctx, t, api, st, ui, nPot);
}

function frameAlpha(t, c) {
  const f = clamp((t - cue.filterOn) / .25) * (1 - clamp((t - cue.filterOff) / .25));
  return roll.filters.deer.includes(c.id) ? 1 : 1 - .82 * f;
}
function drawStrip(ctx, t, api, st, ui) {
  ctx.save(); ctx.globalAlpha = ui;
  const x0 = evenX(0) - STRIP.fw / 2 - 14, x1 = evenX(11) + STRIP.fw / 2 + 14;
  ctx.fillStyle = '#17140f'; ctx.fillRect(x0, STRIP.y0, x1 - x0, STRIP.y1 - STRIP.y0);
  ctx.fillStyle = '#3a342c'; for (let x = x0 + 8; x < x1 - 8; x += 15) { ctx.beginPath(); ctx.roundRect(x, STRIP.y0 + 5, 8, 6, 1.5); ctx.roundRect(x, STRIP.y1 - 11, 8, 6, 1.5); ctx.fill(); }
  const fy = (STRIP.y0 + STRIP.y1) / 2 - STRIP.fh / 2;
  caps.forEach((c, i) => {
    const x = evenX(i) - STRIP.fw / 2, a = frameAlpha(t, c);
    const appear = clamp((t - cue.click - .35 - i * .045) / .15);       // the strip is laid down at an even pace
    if (appear <= 0) return;
    ctx.save(); ctx.globalAlpha *= appear * a; drawFrame(ctx, imgs[c.id], x, fy, STRIP.fw, STRIP.fh);
    // during the replay a frame flashes when the event clock reaches its source time
    if (t > cue.r0 && t < cue.r1 + .2) { const k = t - sourcePlay(c.t); if (k >= 0 && k < .25) { ctx.fillStyle = `rgba(255,250,240,${.7 * (1 - k / .25)})`; ctx.fillRect(x, fy, STRIP.fw, STRIP.fh); } }
    if (st.id === c.id && t > cue.click + .9) { ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.strokeRect(x - 1, fy - 1, STRIP.fw + 2, STRIP.fh + 2); }
    ctx.restore();
    // edge number and participant/motif marks
    ctx.save(); ctx.globalAlpha *= appear * (.4 + .6 * a);
    api.text(ctx, c.id.slice(1), x, STRIP.y1 + 13, { size: 11, font: 'JetBrains Mono', color: DIM });
    let tx = x + 18; for (const tag of c.tags) { const m = { hunter: ['H', HUNTER], deer: ['D', '#d8c9a8'], spear: ['S', DIM], camera: ['C', api.colour('THE FUNCTIONARY')], forest: ['', DIM], fire: ['', DIM] }[tag]; if (m && m[0]) { api.text(ctx, m[0], tx, STRIP.y1 + 13, { size: 11, font: 'JetBrains Mono', weight: 700, color: m[1] }); tx += 10; } }
    ctx.restore();
    // filter tag
    const fa = clamp((t - cue.filterOn) / .25) * (1 - clamp((t - cue.filterOff) / .25));
    if (fa > 0 && roll.filters.deer.includes(c.id)) api.text(ctx, 'DEER', evenX(i), fy - 4, { size: 11, font: 'JetBrains Mono', weight: 700, color: ORANGE, align: 'center', alpha: fa * ui });
  });
  // the grease pencil: one frame chosen; at the end the others are marked as the ones it was not
  const cx = circlePos(t), cy = fy + STRIP.fh / 2;
  const p = t < cue.find ? clamp((t - cue.see) / .45) : 1;
  grease(ctx, cx, cy, STRIP.fw * .62, STRIP.fh * .78, p, 1.3);
  if (t > cue.improbable) caps.forEach((c, i) => { if (c.id === 'F05') return; const d = Math.abs(i - idx('F05')); cross(ctx, evenX(i), cy, 13, clamp((t - cue.improbable - .35 - d * .09) / .22)); });
  ctx.restore();
}
function drawRuler(ctx, t, api, st, ui) {
  ctx.save(); ctx.globalAlpha = ui;
  const y = RULER.y, fy = (STRIP.y0 + STRIP.y1) / 2 + STRIP.fh / 2, lines = clamp((t - cue.see) / .6);
  // leader lines: even strip position -> source time position
  caps.forEach((c, i) => {
    const x0 = evenX(i), x1 = rulerX(c.t), a = frameAlpha(t, c);
    ctx.strokeStyle = (t >= cue.improbable && c.id === 'F05') || (t < cue.find && c.id === 'F10') ? 'rgba(255,107,53,.9)' : `rgba(244,241,234,${.3 * a})`;
    ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x0, STRIP.y1 + 18); ctx.lineTo(lerp(x0, x1, lines), lerp(STRIP.y1 + 18, y - 8, lines)); ctx.stroke();
  });
  // gaps between supplied frames: hatched and marked unknown (no capture log)
  for (const g of gaps(roll)) { const xa = rulerX(g.a) + 2, xb = rulerX(g.b) - 2; if (xb - xa < 10) continue; hatch(ctx, xa, y - 7, xb, y + 7, .35 * lines); if (xb - xa > 60) api.text(ctx, '?', (xa + xb) / 2, y + 4, { size: 12, font: 'JetBrains Mono', weight: 700, color: INK, align: 'center', alpha: lines }); }
  ctx.strokeStyle = 'rgba(244,241,234,.6)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(RULER.x0, y); ctx.lineTo(RULER.x1, y); ctx.stroke();
  caps.forEach(c => { const x = rulerX(c.t), on = (t >= cue.improbable && c.id === 'F05') || (t < cue.find && c.id === 'F10'); ctx.fillStyle = on ? ORANGE : `rgba(244,241,234,${frameAlpha(t, c)})`; ctx.fillRect(x - 1, y - (on ? 10 : 7), 2, on ? 20 : 14); });
  for (let m = 0; m <= 20; m += 5) { const te = secs(roll.window[0]) + m * 60, x = rulerX(te); api.text(ctx, clock(te).slice(0, 5), x, y + 22, { size: 11, font: 'JetBrains Mono', color: DIM, align: 'center' }); }
  api.text(ctx, '← EVENT TIME · staged', rulerX(secs('06:25:00')) + 34, y + 22, { size: 11, font: 'JetBrains Mono', color: DIM });
  // playhead of the replay
  if (t > cue.r0 - .1 && t < cue.r1 + .3) { const x = rulerX(clamp(sourceEvent(t), secs(roll.window[0]), secs(roll.window[1]))); ctx.fillStyle = ORANGE; ctx.fillRect(x - 1.5, y - 16, 3, 32); ctx.beginPath(); ctx.moveTo(x - 6, y - 20); ctx.lineTo(x + 6, y - 20); ctx.lineTo(x, y - 13); ctx.fill(); }
  // density bins, labelled by their basis
  const lab = densityLabel(roll), ba = clamp((t - cue.see - .3) / .6);
  ctx.globalAlpha = ui * ba;
  api.text(ctx, lab.head, RULER.x0, y + 42, { size: 12, font: 'JetBrains Mono', weight: 700, color: INK });
  api.text(ctx, lab.sub, RULER.x0 + 182, y + 42, { size: 12, font: 'JetBrains Mono', color: DIM });
  for (const b of bins) {
    const xa = rulerX(b.lo) + 6, xb = rulerX(b.hi) - 6;
    if (b.n === 0) { hatch(ctx, xa, BINS.base - 14, xb, BINS.base, .35); api.text(ctx, '? unknown', (xa + xb) / 2, BINS.base - 18, { size: 10, font: 'JetBrains Mono', color: DIM, align: 'center' }); continue; }
    const live = t > cue.r0 && t < cue.r1 && sourceEvent(t) >= b.lo && sourceEvent(t) < b.hi;
    ctx.fillStyle = live ? ORANGE : 'rgba(201,194,184,.75)'; ctx.fillRect(xa, BINS.base - b.n * BINS.unit, xb - xa, b.n * BINS.unit);
    api.text(ctx, String(b.n), (xa + xb) / 2, BINS.base - b.n * BINS.unit - 4, { size: 11, font: 'JetBrains Mono', color: INK, align: 'center' });
  }
  ctx.restore();
}
function drawClocks(ctx, t, api, st, ui) {
  const x = 24, y = 40, ev = st.ev != null ? st.ev : secs(caps[idx(st.id)].event_time);
  ctx.save(); ctx.fillStyle = 'rgba(10,9,8,.82)'; ctx.beginPath(); ctx.roundRect(x - 10, y - 26, 300, 196, 6); ctx.fill(); ctx.restore();
  api.text(ctx, 'EVENT TIME · staged', x, y - 6, { size: 11, font: 'JetBrains Mono', color: DIM });
  api.text(ctx, clock(ev), x, y + 28, { size: 32, font: 'JetBrains Mono', weight: 700, color: INK });
  api.text(ctx, 'PLAYBACK', x, y + 58, { size: 11, font: 'JetBrains Mono', color: DIM });
  api.text(ctx, play(t), x, y + 92, { size: 32, font: 'JetBrains Mono', weight: 700, color: '#c9c2b8' });
  api.text(ctx, st.rate, x, y + 120, { size: 12, font: 'JetBrains Mono', weight: 700, color: ORANGE });
  api.text(ctx, 'hunt on the roll: 20 min · this round: 20.08 s', x, y + 150, { size: 11, font: 'JetBrains Mono', color: DIM, alpha: ui });
}
// The record panel is laid out from the measured width of every string it can ever show (all states, not only the
// current one), right-anchored so its box mirrors the clocks panel (14 px from the frame edge) and no text ends closer
// than SAFE px to the edge. It does not move between states. (Repair: the first render placed it at fixed x=980 with a
// fixed 104 px key column, and two values ran off the frame.)
const SAFE = 26, PANEL_PAD = 12;
function measure(ctx, str, size, weight = 400) { ctx.save(); ctx.font = `normal ${weight} ${size}px "JetBrains Mono"`; const w = ctx.measureText(str).width; ctx.restore(); return w; }
function recordValues() {
  return {
    roll: ['12 frames supplied'], log: ['none · gaps unknown'],
    filter: [`deer · ${roll.filters.deer.length} of ${caps.length} · times kept`, 'off · full roll shown'],
    policy: ['replay at source intervals', 'strip at even spacing'],
    chosen: ['—', '#10  (others stay)', `#05  (${caps.length - 1} marked not)`],
  };
}
function recordLayout(ctx, W) {
  const keys = ['ROLL', 'CAPTURE LOG', 'FILTER', 'POLICY', 'CHOSEN'], vals = recordValues();
  const keyW = Math.max(...keys.map(k => measure(ctx, k, 11))) + 16;
  const valW = Math.max(...Object.values(vals).flat().map(v => measure(ctx, v, 13)));
  const legend = [['chosen', 22], ['on roll, not', 18], ['unknown', 22]], legendGap = 14;
  const legendW = legend.reduce((a, [s, icon]) => a + icon + measure(ctx, s, 12), 0) + legendGap * (legend.length - 1);
  const extraW = Math.max(measure(ctx, '1,000,000+ possible', 20, 700), measure(ctx, 'dashed = possible, never taken', 11), legendW);
  const inner = Math.max(keyW + valW, extraW), x = W - SAFE - inner;
  return { x, keyW, inner, legend, legendGap, right: x + inner };
}
function drawRecord(ctx, t, api, st, ui, nPot) {
  const L = recordLayout(ctx, api.W), x = L.x, y = 40;
  ctx.save(); ctx.globalAlpha = ui; ctx.fillStyle = 'rgba(10,9,8,.82)'; ctx.beginPath(); ctx.roundRect(x - PANEL_PAD, y - 26, L.inner + 2 * PANEL_PAD, 196, 6); ctx.fill();
  const fil = t > cue.filterOn && t < cue.filterOff, V = recordValues();
  const rows = [
    ['ROLL', V.roll[0], INK],
    ['CAPTURE LOG', V.log[0], INK],
    ['FILTER', fil ? V.filter[0] : V.filter[1], fil ? ORANGE : INK],
    ['POLICY', st.replay ? V.policy[0] : V.policy[1], st.replay ? ORANGE : INK],
    ['CHOSEN', t < cue.see ? V.chosen[0] : t < cue.improbable ? V.chosen[1] : V.chosen[2], ORANGE],
  ];
  rows.forEach(([k, v, c], i) => { api.text(ctx, k, x, y + i * 24, { size: 11, font: 'JetBrains Mono', color: DIM }); api.text(ctx, v, x + L.keyW, y + i * 24, { size: 13, font: 'JetBrains Mono', color: c }); });
  // potential images of the program, never counted as captures
  const pa = clamp((t - cue.millions) / .4) * (1 - clamp((t - cue.find) / .4));
  if (pa > 0) {
    const n = Math.round(Math.pow(10, lerp(1, 6, ease.out(clamp((t - cue.millions) / (cue.exhaust - cue.millions)))))).toLocaleString('en-US');
    api.text(ctx, 'IN THE PROGRAM', x, y + 128, { size: 11, font: 'JetBrains Mono', color: DIM, alpha: pa });
    api.text(ctx, `${n}${t > cue.exhaust - .3 ? '+' : ''} possible`, x, y + 152, { size: 20, font: 'JetBrains Mono', weight: 700, color: INK, alpha: pa });
  } else {
    api.text(ctx, 'LEGEND', x, y + 128, { size: 11, font: 'JetBrains Mono', color: DIM });
    let lx = x;                 // legend items laid out by measured width
    L.legend.forEach(([s, icon], k) => {
      if (k === 0) grease(ctx, lx + 8, y + 146, 8, 6, 1, 0); else if (k === 1) cross(ctx, lx + 6, y + 146, 6, 1); else hatch(ctx, lx, y + 140, lx + 16, y + 152, .7);
      api.text(ctx, s, lx + icon, y + 150, { size: 12, font: 'JetBrains Mono', color: INK }); lx += icon + measure(ctx, s, 12) + L.legendGap;
    });
  }
  if (t > cue.realized + .4 && t < cue.find) api.text(ctx, 'dashed = possible, never taken', x, y + 172, { size: 11, font: 'JetBrains Mono', color: DIM, alpha: clamp((t - cue.realized - .4) / .4) });
  ctx.restore();
}
