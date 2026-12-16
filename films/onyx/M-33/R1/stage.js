// stage.js — the drawing code for M-33 R1 (SCION 89). All positions and times come from plan.js; this file only draws them.
// makeScene('final') is the round; makeScene('noman') is the same without him (pixel test); makeScene('diag') is the reduced-decoration diagnostic cut (no texture, glow, shadow or
// cables; the same routes, locks, camera and timing, with the plan's cue names and the camera state printed in the corner).
import { AXIS, K, TOP, FLOOR, CUE, TIERS, PLACARD, LABELS, MAN, CAMERA, ARRIVAL, cueTime } from './plan.js';

const HIS = '#6fc3ff';   // THE SINGULARITARIAN's colour in the other rounds of this film (R3, R5), where api.colour gives him PAIR[1]
const CREAM = '#d8d0b9', INK = '#141416', ORANGE = '#ff6b35';

export function makeScene(mode = 'final') {
  const diag = mode === 'diag', noman = mode === 'noman';   // 'noman' = the final cut without him: a pixel test of the swallow
  let C = {}, img = {}, body, arm, slots = {}, dots, camKeys, armKeys;

  // ---- setup: load the cuts, split the puppet, build the slot silhouettes, resolve every cue to seconds -----------------
  async function setup(api) {
    for (const T of TIERS) img[T.id] = await api.img(T.file);
    img.placard = await api.img(PLACARD.file); img.man = await api.img(MAN.file);
    for (const k of [...Object.keys(CUE), 'start', 'end']) C[k] = cueTime(api.seg, k);
    // puppet: split man.png along MAN.armCut. arm = right of the line (plus 22 px of shoulder overlap, hidden behind the body)
    const [[ax0, ay0], [ax1, ay1]] = MAN.armCut, bottom = 330;
    const poly = (g, dx) => { g.beginPath(); g.moveTo(ax0 + dx, ay0 - 60); g.lineTo(MAN.w + 10, ay0 - 60); g.lineTo(MAN.w + 10, bottom); g.lineTo(ax1 + dx, bottom); g.lineTo(ax1 + dx, ay1); g.lineTo(ax0 + dx, ay0); g.closePath(); };
    body = canvas(MAN.w, MAN.h); let g = body.getContext('2d'); g.drawImage(img.man, 0, 0); g.globalCompositeOperation = 'destination-out'; poly(g, 0); g.fill();
    arm = canvas(MAN.w, MAN.h); g = arm.getContext('2d'); g.drawImage(img.man, 0, 0); g.globalCompositeOperation = 'destination-in'; poly(g, -22); g.fill();
    // slots: each tier's own silhouette, as an empty outlined place in the wall — the schedule made visible before it is kept
    for (const T of TIERS) {
      const im = img[T.id], s = canvas(im.width + 8, im.height + 8), q = s.getContext('2d');
      for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2], [-1.5, -1.5], [1.5, 1.5], [-1.5, 1.5], [1.5, -1.5]]) q.drawImage(im, 4 + dx, 4 + dy);
      q.globalCompositeOperation = 'source-in'; q.fillStyle = diag ? '#555' : 'rgba(120,52,30,.55)'; q.fillRect(0, 0, s.width, s.height);
      q.globalCompositeOperation = 'destination-out'; q.drawImage(im, 4, 4);
      q.globalCompositeOperation = 'destination-over'; q.drawImage(silhouette(im, diag ? '#bbb' : 'rgba(150,120,90,.16)'), 4, 4);
      slots[T.id] = s;
      if (T.id === 'apex') {          // the apex cut carries the clipped title letters; its slot is the plain triangle
        q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, s.width, s.height); q.beginPath(); q.moveTo(4 + 241, 4 + 2); q.lineTo(4 + 6, 4 + 421); q.lineTo(4 + 493, 4 + 410); q.closePath();
        q.fillStyle = diag ? '#bbb' : 'rgba(150,120,90,.16)'; q.fill(); q.lineWidth = 4; q.strokeStyle = diag ? '#555' : 'rgba(120,52,30,.55)'; q.stroke();
      }
    }
    // halftone: the page's printed dot, as a world-space pattern so it moves with the camera
    dots = canvas(8, 8); g = dots.getContext('2d'); g.fillStyle = CREAM; g.fillRect(0, 0, 8, 8); g.fillStyle = 'rgba(110,80,50,.13)'; g.beginPath(); g.arc(4, 4, 1.25, 0, 7); g.fill();
    camKeys = CAMERA.map(([c, dt, v]) => [C[c] + dt, v]);
    armKeys = MAN.arm.map(([c, a, d]) => [C[c], a, d || 0]);
  }
  function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function silhouette(im, col = '#000') { const c = canvas(im.width, im.height), q = c.getContext('2d'); q.drawImage(im, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = col; q.fillRect(0, 0, c.width, c.height); return c; }

  // ---- the native working objects, as functions of t --------------------------------------------------------------------
  function camera(t, api) { return api.key(t, camKeys); }                                          // [cx, cy, z]
  function tierState(T, t, api) {                                                                   // rail position, locked?
    const lock = C[T.lockAt], s0 = lock - T.travel; let x = T.x, y = T.y, p = api.span(t, s0, lock, api.ease.inOut);
    const rail = x => x * x * (3 - 2 * x);   // a winch / rail: starts, runs, stops on the lock
    if (T.rail === 'flies') y = api.lerp(T.from[1], T.y, api.span(t, s0, lock, rail));
    else x = api.lerp(T.from[0], T.x, api.span(t, s0, lock, rail));
    const since = t - lock, recoil = since > 0 && since < 0.35 ? Math.sin(since * 40) * Math.exp(-since * 14) * 3 : 0;   // the stop: a 3 px knock
    if (T.rail === 'flies') y += recoil; else x += recoil * (T.rail === 'left' ? 1 : -1);
    return { x, y, p, locked: t >= lock, since, visible: t >= s0 - 0.02 };
  }
  function armAngle(t, api) {                                                                       // arm keyed to cues, each move centred on its cue
    let a = armKeys[0][1];
    for (let i = 1; i < armKeys.length; i++) { const [c, v, d] = armKeys[i]; a = api.lerp(a, v, api.span(t, c - d / 2, c + d / 2, api.ease.inOut)); }
    return a;
  }

  function drawTier(ctx, T, st, o = {}) {                                                           // pivot = (cx, 0) of the PNG on (x, y)
    const im = img[T.id]; ctx.save(); ctx.translate(st.x, st.y); ctx.rotate(T.level); ctx.scale(K, K);
    if (o.shadow && !diag) { ctx.shadowColor = 'rgba(40,20,10,.45)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 6; }
    ctx.drawImage(im, -T.cx, 0); ctx.shadowColor = 'transparent';
    if (o.after) o.after(ctx, -T.cx); ctx.restore();
  }

  // ---- draw ----------------------------------------------------------------------------------------------------------------
  function draw(ctx, t, api) {
    const W = api.W, H = api.H, talk = api.env('THE SINGULARITARIAN', t), [cx, cy, z] = camera(t, api);
    ctx.fillStyle = INK; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.setTransform(z, 0, 0, z, W / 2 - cx * z, H / 2 - cy * z);

    // wall: the screen of page 4, cream with its printed dot, framed by two dark pilasters (the frame is symmetric on the axis)
    if (diag) { ctx.fillStyle = '#cfcfcf'; ctx.fillRect(-400, -900, 2080, 1700); }
    else { ctx.fillStyle = ctx.createPattern(dots, 'repeat'); ctx.fillRect(-400, -900, 2080, 1700); }

    // slots and axis: what the schedule expects before it happens
    for (const T of TIERS) { const s = slots[T.id]; ctx.save(); ctx.translate(T.x, T.y); ctx.rotate(T.level); ctx.scale(K, K); ctx.drawImage(s, -T.cx - 4, -4); ctx.restore(); }
    ctx.strokeStyle = diag ? '#000' : ORANGE; ctx.globalAlpha = 0.7; ctx.lineWidth = 1.6 / Math.max(1, z * 0.7);
    ctx.beginPath(); ctx.moveTo(AXIS, -60); ctx.lineTo(AXIS, FLOOR); ctx.stroke();
    for (const T of TIERS) { const yy = (T.top + T.bottom) / 2; ctx.beginPath(); ctx.moveTo(AXIS - 9, yy); ctx.lineTo(AXIS + 9, yy); ctx.stroke(); }   // the pan-stops
    ctx.globalAlpha = 1;

    // the god: apex + title lowered from the flies on two cables, landing with "god"
    const A = TIERS[0], sa = tierState(A, t, api);
    if (sa.visible) {
      const px = AXIS + (PLACARD.page[0] - PLACARD.apexPage[0]) * K, py = sa.y + (PLACARD.page[1] - PLACARD.apexPage[1]) * K;
      if (!diag) { ctx.strokeStyle = '#2a2420'; ctx.lineWidth = 1.4; ctx.beginPath(); for (const xx of [px + 40, px + PLACARD.w * K - 40]) { ctx.moveTo(xx, py + 4); ctx.lineTo(xx, -1200); } ctx.stroke(); }
      drawTier(ctx, A, sa, { shadow: true });
      // the brain wakes: once when it lands on "god", again on "smarter"
      const glow = Math.max(api.pulse(t, C.god - 0.05, C.god + 0.45, 0.12), 0.8 * api.pulse(t, C.smarter + 0.1, C.smarter + 0.6, 0.12));
      if (glow > 0.01 && !diag) { const bx = AXIS + (248 - A.cx) * K, by = sa.y + 112 * K, g = ctx.createRadialGradient(bx, by, 4, bx, by, 95);
        g.addColorStop(0, `rgba(255,150,90,${0.75 * glow})`); g.addColorStop(1, 'rgba(255,80,40,0)'); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(bx - 100, by - 100, 200, 200); ctx.restore(); }
      ctx.save(); if (diag) ctx.globalAlpha = 0.85; ctx.drawImage(img.placard, px, py, PLACARD.w * K, PLACARD.h * K); ctx.restore();
      // "faster than us": traces shoot out of the apex, symmetric, in a quarter second
      const f = api.span(t, C.faster - 0.05, C.faster + 0.22, api.ease.out), fo = 1 - api.span(t, C.faster + 0.9, C.faster + 1.4);
      if (f > 0 && fo > 0) traces(ctx, sa.y, f, fo);
    }
    // HUMAN VALUES (from the left), CONTROL (from the right): the alternation the eye learns
    for (const T of [TIERS[1], TIERS[2]]) { const s = tierState(T, t, api); if (s.visible) drawTier(ctx, T, s, { shadow: true }); }

    // him: on the axis, in the base slot; the arm keyed to the cues; the jaw on his own voice
    if (!noman) puppet(ctx, t, api, talk);

    // HUMANITY (RESOURCE/TOOL): the last rail, from the left again, rolling over him and locking on "tool". He is wholly
    // inside its outline (plan.js MAN, HUMANITY_TOP), so it swallows him; the orange box then closes where he stood
    const Hm = TIERS[3], sh = tierState(Hm, t, api);
    if (sh.visible) drawTier(ctx, Hm, sh, { shadow: true, after: (c, ox) => {
      const b = LABELS.tool, k = api.span(t, C.tool + 0.02, C.tool + 0.16, api.ease.out);
      if (k > 0) { const mx = ox + (b[0] + b[2]) / 2, my = (b[1] + b[3]) / 2; c.save(); c.translate(mx, my); c.rotate(LABELS.toolTilt); c.strokeStyle = diag ? '#000' : ORANGE; c.lineWidth = 5; c.beginPath();
        c.roundRect(-(b[2] - b[0]) / 2 - 6, -(b[3] - b[1]) / 2 - 4, (b[2] - b[0] + 12) * k, b[3] - b[1] + 8, 8); c.stroke(); c.restore(); }   // follows the page's sloping lettering
    } });

    // the apron and the ceiling: the stage's own frame, in front of everything that stands behind it. REPAIR: the dark side
    // pilasters were removed. They showed as pillarbox bars in every wide and letterbox-only in every medium, so the frame
    // seemed to change aspect ratio four times for no story reason. The frame is now always the wall over the apron.
    ctx.fillStyle = diag ? '#333' : INK; ctx.fillRect(-400, FLOOR, 2080, 900); ctx.fillRect(-400, -1500, 2080, 1500 - 30);
    if (!diag) { ctx.fillStyle = ORANGE; ctx.fillRect(-400, FLOOR, 2080, 2); ctx.fillRect(-400, -32, 2080, 2); }
    ctx.restore();

    // the offscreen arrival: as the base locks over him, her circle enters from the left with two knocks and breaks the
    // symmetry. A disc with a rim, in her colour, stopping clear of the pyramid (check.mjs).
    const ar = api.span(t, C[ARRIVAL.at] + ARRIVAL.dt, C[ARRIVAL.at] + ARRIVAL.dt + ARRIVAL.travel, api.ease.out);
    if (ar > 0) { const x = ARRIVAL.cx - 420 * (1 - ar); ctx.save();
      ctx.beginPath(); ctx.arc(x, ARRIVAL.cy, ARRIVAL.r, 0, 7); ctx.fillStyle = diag ? 'rgba(170,100,0,.15)' : 'rgba(255,179,71,.16)'; ctx.fill();
      ctx.lineWidth = 16; ctx.strokeStyle = INK; ctx.beginPath(); ctx.arc(x, ARRIVAL.cy, ARRIVAL.r, -1.3, 1.3); ctx.stroke();
      ctx.lineWidth = 9; ctx.strokeStyle = diag ? '#a60' : ARRIVAL.colour; ctx.stroke(); ctx.restore(); }

    if (diag) hud(ctx, t, api, [cx, cy, z]);
    subtitles(ctx, t, api);
  }

  function traces(ctx, ay, f, fo) {
    ctx.save(); ctx.globalAlpha = fo; ctx.strokeStyle = diag ? '#900' : '#c23a26'; ctx.fillStyle = ctx.strokeStyle; ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (const s of [-1, 1]) for (const [y0, x0, y1, len] of [[ay + 52, 34, ay + 34, 250], [ay + 80, 50, ay + 80, 290], [ay + 108, 66, ay + 124, 240]]) {
      const L = len * f, bx = AXIS + s * (x0 + 40), ex = AXIS + s * (x0 + L);
      ctx.beginPath(); ctx.moveTo(AXIS + s * x0, y0); ctx.lineTo(bx, y0); ctx.lineTo(bx + s * 20, y1); ctx.lineTo(Math.abs(ex - AXIS) > Math.abs(bx + s * 20 - AXIS) ? ex : bx + s * 20, y1); ctx.stroke();
      if (f > 0.95) { ctx.beginPath(); ctx.arc(ex + s * 5, y1, 5, 0, 7); ctx.stroke(); }
    }
    ctx.restore();
  }

  function puppet(ctx, t, api, talk) {
    const s = MAN.scale, [axp, ayp] = MAN.anchor, [sx, sy] = MAN.shoulder, a = armAngle(t, api), sway = 0.012 * api.noise(t * 0.7, 3) + 0.01 * talk;
    ctx.save(); ctx.translate(AXIS, MAN.headTop + MAN.h * s); ctx.rotate(sway); ctx.translate(-AXIS, -(MAN.headTop + MAN.h * s));
    ctx.translate(AXIS - axp * s, MAN.headTop - ayp * s); ctx.scale(s, s);
    ctx.save(); ctx.translate(sx, sy); ctx.rotate(a); ctx.translate(-sx, -sy); ctx.drawImage(arm, 0, 0); ctx.restore();    // arm behind the body
    ctx.drawImage(body, 0, 0);
    const j = MAN.jaw, open = 6 * talk;
    if (open > 0.6) { const w = j.x1 - j.x0, h = j.y1 - j.y0; ctx.fillStyle = '#2a1210'; ctx.fillRect(j.x0 + w * .2, j.y0 - 1, w * .6, open + 2); ctx.drawImage(body, j.x0, j.y0, w, h, j.x0, j.y0 + open, w, h); }
    ctx.restore();
  }

  function hud(ctx, t, api, cam) {
    const names = Object.keys(C).filter(k => Math.abs(t - C[k]) < 0.12);
    ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.7)'; ctx.fillRect(10, 10, 430, 58); ctx.fillStyle = '#fff'; ctx.font = '700 15px "JetBrains Mono"';
    ctx.fillText(`t=${t.toFixed(2)}s  f=${Math.round(t * api.fps)}  cam=(${cam.map(v => v.toFixed(2)).join(', ')})`, 20, 33);
    ctx.fillStyle = ORANGE; ctx.fillText(names.length ? 'cue: ' + names.join(' ') : '', 20, 56); ctx.restore();
  }

  // the house subtitle, copied from lib.js so that his tag carries his colour in the rest of this film (see RUN.md)
  function subtitles(ctx, t, api) {
    const l = api.line(t); if (!l) return; const W = api.W, H = api.H; const c = api.chunks(l).find(c => t >= c.t0 && t < c.t1) || api.chunks(l).slice(-1)[0];
    const size = 27, maxW = 980, y0 = H - 54; ctx.save(); ctx.font = `400 ${size}px "Inter"`;
    const full = ctx.measureText(c.text).width, lines = api.wrap(ctx, c.text, full > maxW ? Math.min(maxW, Math.max(320, full / Math.ceil(full / maxW) * 1.1)) : maxW), lh = size * 1.32, top = y0 - (lines.length - 1) * lh, w = Math.max(...lines.map(s => ctx.measureText(s).width));
    ctx.fillStyle = 'rgba(8,8,10,.74)'; const bx = W / 2 - w / 2 - 20, by = top - size - 30, bw = w + 40, bh = lines.length * lh + 44; ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 8); ctx.fill();
    ctx.fillStyle = HIS; ctx.fillRect(bx, by, 4, bh); ctx.font = `700 13px "JetBrains Mono"`; ctx.textAlign = 'left'; ctx.fillText(l.speaker, bx + 16, by + 19);
    ctx.font = `400 ${size}px "Inter"`; ctx.textAlign = 'center'; ctx.fillStyle = '#f4f1ea'; lines.forEach((s, i) => ctx.fillText(s, W / 2, top + i * lh)); ctx.restore();
  }

  return { setup, draw, cues: () => C, camera, tierState };
}
