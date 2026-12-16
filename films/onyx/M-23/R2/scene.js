// films/onyx/M-23/R2/scene.js — M-23 R2 "The Zande boy's toe" · lead SCION 65 Five — Parallel Lives, Unequal Details (support SCION 93)
// Pages 2 and 3 of the chapter, cut into puppets and plates. The narration introduces the Anthropologist on page 2 (umbrella
// CULTURE), his spectacles and his Zande notebook on page 3; the rain falls on both umbrellas (both are stories). Then one
// stubbed toe exists once (tellings.js: boyPose, a master take) and is TOLD TWICE at equal length (6.5 s each): first as the
// Anthropologist tells it (witchcraft: the time goes to the stump and the glyph wall), then as the Plain Man tells it
// (carelessness: the time goes to the approach and the boy's face, and the "nonsense" is stripped from the page).
// A strip at the top keeps both edit lists in view so the redistribution of the same seconds can be seen with the sound off.
import { TELLINGS, FRAMES, boyPose, at, CONTACT_M, TELLING_LEN } from './tellings.js';

const PW = 2881, PH = 1621;
const I = {}; let R = {}, PH_ = {}, CUE = {}, DROPS = [], EYES = [];
const BAL2 = [1433, 131, 2592, 758];                    // where page 2's speech balloon was (painted out; a type card sits there)
const GLY = [1830, 370, 2440, 1470];                    // glyph wall layers (glyphs.py)
const PIV = { boy: [2480, 1547], boy_plain: [2480, 1547], plain3: [390, 1508], anth2: [1230, 1336], plain2: [790, 1452], cloud: [870, 300] };

export async function setup(api) {
  for (const n of ['plate2.jpg', 'plate3.jpg', 'anth2.png', 'plain2.png', 'cloud.png', 'boy.png', 'plain3.png', 'bal_witch.png', 'bal_stump.png', 'glyphs.png', 'wallbark.png', 'boy_plain.png'])
    I[n.split('.')[0]] = await api.img('assets/' + n);
  for (const r of await api.json('assets/assets.json')) R[r.file.split('.')[0]] = r;
  R.boy_plain = R.boy;                                     // plain.py: the same cut, the glow taken out of his face
  EYES = (await api.json('assets/plain.json')).eyes;       // the two eye whites as ellipses in page pixels
  // phrases: the voice envelope's own pauses (≥ 3 frames under 0.06) split each line into the phrases the cues hang on
  const e = api.seg.env_all, fps = api.fps;
  for (const l of api.seg.lines) {
    const ph = []; let s = null, quiet = 0;
    for (let i = Math.floor(l.t0 * fps); i <= Math.ceil(l.t1 * fps) + 1; i++) {
      const v = e[i] || 0;
      if (v >= .06) { if (s === null) s = i; quiet = 0; } else if (s !== null && ++quiet >= 3) { ph.push([s / fps, (i - quiet + 1) / fps]); s = null; quiet = 0; }
    }
    if (s !== null) ph.push([s / fps, l.t1]); PH_[l.i] = ph;
  }
  const p = (i, k, end = 0) => { const a = PH_[i]; const q = a[Math.min(k, a.length - 1)]; return q[end]; };
  // cues, by line and phrase (line 4: 8 phrases, line 6: 10, line 8: 3 — see RUN.md for the words of each)
  CUE = {
    other: p(4, 0), interp: p(4, 1), geertz: p(4, 2), specs: p(4, 3), notebook: p(4, 4), notebookEnd: p(4, 4, 1),
    believes: p(4, 5), raw: p(4, 6), story: p(4, 7), storyEnd: p(4, 7, 1),
    neat: api.lineAt(5).t0, glasses: p(6, 0), yousay: p(6, 1), rain: p(6, 2), zande: p(6, 3), says: p(6, 4), blind: p(6, 5), no: p(6, 6),
    sees: p(6, 7), seesEnd: p(6, 7, 1), his: p(6, 8), malice: p(6, 9), maliceEnd: api.lineAt(6).t1,
    scoffs: api.lineAt(7).t0, scoffsEnd: api.lineAt(7).t1, pm: api.lineAt(8).t0, super: p(8, 1), strip: p(8, 2), pmEnd: api.lineAt(8).t1,
  };
  // telling 1 starts on "But the Zande boy …", backed up so the contact lands on "stubs his toe"; telling 2 starts with the Plain Man's line
  CUE.Z = CUE.zande + (p(6, 3, 1) - p(6, 3)) * .64 - (CONTACT_M - TELLINGS.Z.shots[0].m0);
  CUE.P = CUE.pm + .03;
  CUE.witch = CUE.says + (p(6, 4, 1) - CUE.says) * .3;                    // "says, 'Witchcraft!'" — the word itself
  CUE.stripWord = CUE.strip + (CUE.pmEnd - CUE.strip) * .55;             // "strip away the nonsense"
  const rnd = api.rand(23);
  for (let k = 0; k < 90; k++) DROPS.push({ x: 470 + rnd() * 1080, v: 820 + rnd() * 380, ph: rnd() * 3000, len: 26 + rnd() * 20, s: .8 + rnd() * .5 });
}
export const cues = () => CUE;

// ---------- camera: a page-pixel window [cx, cy, w] onto a 16:9 frame ----------
function cam(cx, cy, w) { const h = w * 9 / 16; const x0 = Math.min(Math.max(cx - w / 2, 0), PW - w), y0 = Math.min(Math.max(cy - h / 2, 0), PH - h); return { x0, y0, w, h, s: 1280 / w }; }
const S = (c, x, y) => [(x - c.x0) * c.s, (y - c.y0) * c.s];
function plate(ctx, im, c, filter) { const k = im.width / PW; ctx.save(); if (filter) ctx.filter = filter; ctx.drawImage(im, c.x0 * k, c.y0 * k, c.w * k, c.h * k, 0, 0, 1280, 720); ctx.restore(); }
// a cut figure placed at its own page position, moved by (dx, dy), turned by rot about a page-pixel pivot; extra() draws in page pixels
function fig(ctx, c, name, o = {}) {
  const r = R[name], im = I[name], [bx0, by0, bx1, by1] = r.figure_box, pv = o.pivot || PIV[name] || [(bx0 + bx1) / 2, by1];
  ctx.save(); const [sx, sy] = S(c, pv[0] + (o.dx || 0), pv[1] + (o.dy || 0)); ctx.translate(sx, sy); ctx.rotate(o.rot || 0); ctx.scale(c.s * (o.sc || 1), c.s * (o.sc || 1)); ctx.translate(-pv[0], -pv[1]);
  if (o.alpha != null) ctx.globalAlpha *= o.alpha;
  if (o.shadow) { ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = o.shadow; ctx.shadowOffsetY = o.shadow * .4; }
  if (o.filter) ctx.filter = o.filter;
  ctx.drawImage(im, bx0, by0, bx1 - bx0, by1 - by0); ctx.shadowColor = 'transparent'; ctx.filter = 'none';
  if (o.jaw && o.jaw.open > .4) { const j = o.jaw, d = j.open, w = j.x1 - j.x0, h = j.y1 - j.y0, k = im.width / (bx1 - bx0);
    ctx.fillStyle = '#2a1210'; ctx.fillRect(j.x0 + w * .14, j.y0 - 1, w * .72, d + 1.5); ctx.drawImage(im, (j.x0 - bx0) * k, (j.y0 - by0) * k, w * k, h * k, j.x0, j.y0 + d, w, h); }
  if (o.glow) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = o.glow; ctx.drawImage(im, bx0, by0, bx1 - bx0, by1 - by0); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; }
  if (o.extra) o.extra(ctx);
  ctx.restore();
}
// a page-pixel layer that is not a cut (glyph layers) — same mapping as the plate
function layer(ctx, c, im, box, o = {}) { ctx.save(); if (o.alpha != null) ctx.globalAlpha = o.alpha; if (o.op) ctx.globalCompositeOperation = o.op; if (o.filter) ctx.filter = o.filter;
  const [a, b] = S(c, box[0], box[1]); ctx.drawImage(im, a, b, (box[2] - box[0]) * c.s, (box[3] - box[1]) * c.s); ctx.restore(); }

// ---------- small drawn things in the house manner ----------
function tag(ctx, api, str, x, y, col, o = {}) {           // a mono label on a dark chip
  ctx.save(); ctx.globalAlpha *= o.alpha ?? 1; ctx.font = `700 ${o.size || 14}px "JetBrains Mono"`; const w = ctx.measureText(str).width;
  const ax = o.align === 'right' ? x - w - 20 : o.align === 'center' ? x - w / 2 - 10 : x;
  ctx.fillStyle = 'rgba(8,8,10,.8)'; ctx.beginPath(); ctx.roundRect(ax, y - (o.size || 14) - 8, w + 20, (o.size || 14) + 16, 5); ctx.fill();
  ctx.fillStyle = col; ctx.fillRect(ax, y - (o.size || 14) - 8, 3, (o.size || 14) + 16); ctx.fillText(str, ax + 11, y + 1); ctx.restore(); return w + 20;
}
function sight(ctx, a, b, col, u, label, api) {           // a dotted line of sight drawn from a to b as u goes 0→1
  if (u <= 0) return; const x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u;
  ctx.save(); ctx.setLineDash([5, 11]); ctx.lineCap = 'round'; ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(8,8,10,.55)'; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(x, y); ctx.stroke();
  ctx.lineWidth = 5; ctx.strokeStyle = col; ctx.stroke(); ctx.setLineDash([]);
  if (u >= 1) { const g = Math.atan2(b[1] - a[1], b[0] - a[0]); ctx.translate(b[0], b[1]); ctx.rotate(g); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(6, 0); ctx.lineTo(-12, -8); ctx.lineTo(-12, 8); ctx.closePath(); ctx.fill(); }
  ctx.restore();
}
function burst(ctx, x, y, r, a, seed = 1) {                // a comic impact star, white with an ink edge
  if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.beginPath();
  for (let k = 0; k < 22; k++) { const g = k / 22 * Math.PI * 2, rr = k % 2 ? r * .45 : r * (.85 + .3 * Math.abs(Math.sin(k * 7.1 + seed))); ctx.lineTo(Math.cos(g) * rr, Math.sin(g) * rr); }
  ctx.closePath(); ctx.fillStyle = '#fff7d6'; ctx.strokeStyle = '#140c10'; ctx.lineWidth = 4; ctx.fill(); ctx.stroke(); ctx.restore();
}
function stress(ctx, x, y, s, a) {                          // three pain strokes beside a head
  if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = '#fff2c4'; ctx.lineCap = 'round';
  for (let k = 0; k < 3; k++) { const g = -2.5 + k * .5; ctx.lineWidth = 5 * s; ctx.beginPath(); ctx.moveTo(x + Math.cos(g) * 30 * s, y + Math.sin(g) * 30 * s); ctx.lineTo(x + Math.cos(g) * 58 * s, y + Math.sin(g) * 58 * s); ctx.stroke(); }
  ctx.restore();
}
function balloon(ctx, im, x, y, w, pop) {                   // a page balloon popped in at screen (x, y) = its top-left
  if (pop <= 0) return; const sc = .6 + .4 * Math.min(1, pop * 1.1) + .06 * Math.sin(Math.min(1, pop) * Math.PI); const h = w * im.height / im.width;
  ctx.save(); ctx.translate(x + w / 2, y + h); ctx.scale(sc, sc); ctx.globalAlpha *= Math.min(1, pop * 2); ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 5;
  ctx.drawImage(im, -w / 2, -h, w, h); ctx.restore();
}
function ground(ctx, a = .85) { const g = ctx.createLinearGradient(0, 560, 0, 720); g.addColorStop(0, 'rgba(6,6,9,0)'); g.addColorStop(1, `rgba(6,6,9,${a})`); ctx.fillStyle = g; ctx.fillRect(0, 560, 1280, 160); }

// the type card that sits where page 2's balloon was
function card(ctx, api, c, t) {
  const [a, b] = S(c, BAL2[0], BAL2[1]), [d, e] = S(c, BAL2[2], BAL2[3]); const x0 = Math.max(8, a - 6), y0 = Math.max(8, b), x1 = Math.min(1272, d), y1 = Math.min(560, e);
  if (x1 - x0 < 40 || y1 - y0 < 40) return; const AC = api.colour('THE ANTHROPOLOGIST'), PC = api.colour('THE PLAIN MAN');
  ctx.save(); ctx.fillStyle = 'rgba(10,9,14,.9)'; ctx.beginPath(); ctx.roundRect(x0, y0, x1 - x0, y1 - y0, 10); ctx.fill(); ctx.fillStyle = '#ff6b35'; ctx.fillRect(x0, y0, 4, y1 - y0);
  ctx.beginPath(); ctx.rect(x0, y0, x1 - x0, y1 - y0); ctx.clip();
  const L = x0 + 26, W = x1 - x0 - 46, in_ = (t0, d = .35) => api.clamp((t - t0) / d);
  if (t < CUE.believes - .2) {
    if (t < CUE.interp - .1) {
      api.text(ctx, 'ROUND 2 OF 6', L, y0 + 44, { font: 'JetBrains Mono', size: 15, weight: 700, color: '#ff6b35' });
      api.text(ctx, "The Zande boy's toe", L, y0 + 92, { font: 'Merriweather', style: 'italic', size: 36, color: '#f4f1ea', maxW: W });
      ctx.fillStyle = 'rgba(255,255,255,.15)'; ctx.fillRect(L, y0 + 122, Math.min(W, 380), 1);
      api.text(ctx, 'One stubbed toe,', L, y0 + 166, { font: 'Inter', weight: 700, size: 26, color: '#f4f1ea', maxW: W });
      api.text(ctx, 'told twice.', L, y0 + 200, { font: 'Inter', weight: 700, size: 26, color: '#ff6b35', maxW: W });
      api.text(ctx, 'THE OTHER FIGURE →', L, y0 + 270, { font: 'JetBrains Mono', size: 15, weight: 700, color: AC, alpha: in_(CUE.other + .9) });
    } else {
      api.text(ctx, 'THE ANTHROPOLOGIST', L, y0 + 44, { font: 'JetBrains Mono', size: 15, weight: 700, color: AC });
      const typed = 'Cultural Interpretivism'.slice(0, Math.floor(api.clamp((t - CUE.interp) / 1.3) * 23));
      api.text(ctx, typed, L, y0 + 92, { font: 'Inter', weight: 700, size: 32, color: '#f4f1ea', maxW: W });
      api.text(ctx, 'after Geertz', L, y0 + 178, { font: 'Merriweather', style: 'italic', size: 26, color: '#c9c2b8', alpha: in_(CUE.geertz) });
    }
  } else {                                                  // "Common Sense is not a raw truth, but a cultural story … chaos at bay"
    let y = y0 + 58; const sz = W < 300 ? 24 : 34;
    y += api.text(ctx, '“COMMON SENSE”', L, y, { font: 'Inter', weight: 700, size: sz, color: PC, maxW: W, alpha: in_(CUE.believes - .3) });
    const ra = in_(CUE.raw); y += 8; api.text(ctx, 'raw truth', L, y + sz, { font: 'Merriweather', style: 'italic', size: sz, color: '#c9c2b8', alpha: ra });
    if (ra > 0) { ctx.font = `italic 400 ${sz}px "Merriweather"`; const w = ctx.measureText('raw truth').width * api.clamp((t - CUE.raw - .45) / .35); ctx.fillStyle = '#ff6b35'; ctx.fillRect(L - 4, y + sz * .7, w + 8, 4); }
    y += sz * 1.5 + 8; y += api.text(ctx, 'a cultural story', L, y + sz, { font: 'Merriweather', style: 'italic', weight: 700, size: sz, color: AC, maxW: W, alpha: in_(CUE.story + .3) });
    api.text(ctx, 'to keep the chaos at bay', L, y + sz * 2.2, { font: 'Inter', weight: 700, size: sz * .78, color: '#c9c2b8', maxW: W, lh: 1.3, alpha: in_(CUE.story + 1.6) });
  }
  ctx.restore();
}

// rain from the page-2 cloud; drops stop on the two umbrellas (canopy curves in page pixels) and splash
function canopy(x, pmdx) { const u = x - pmdx; if (u > 495 && u < 1045) { const k = u < 790 ? .00273 : .00166; return 712 + k * (u - 790) ** 2; }
  if (x > 1058 && x < 1500) { const k = x < 1265 ? .00286 : .00272; return 640 + k * (x - 1265) ** 2; } return 1460; }
function rain(ctx, c, t, amt, pmdx, api) {
  const n = Math.floor(DROPS.length * amt); ctx.save();
  for (let i = 0; i < n; i++) { const d = DROPS[i], span = 1100, y = 400 + ((t * d.v + d.ph) % span), cy = canopy(d.x, pmdx);
    if (y < cy) { const [sx, sy] = S(c, d.x, y), L = d.len * c.s * d.s; const g = ctx.createLinearGradient(sx, sy - L, sx, sy); g.addColorStop(0, 'rgba(160,230,255,0)'); g.addColorStop(1, 'rgba(190,240,255,.85)');
      ctx.strokeStyle = g; ctx.lineWidth = 2.6 * c.s * d.s + .6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(sx, sy - L); ctx.lineTo(sx, sy); ctx.stroke(); }
    else if (y - cy < d.v * .14 && cy < 1400) { const q = (y - cy) / (d.v * .14), [sx, sy] = S(c, d.x, cy); ctx.strokeStyle = `rgba(200,245,255,${.85 * (1 - q)})`; ctx.lineWidth = 2 * c.s + .5;
      for (const sgn of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(sx + sgn * 14 * c.s * q, sy - 22 * c.s * q, sx + sgn * 26 * c.s * q, sy - 6 * c.s * q); ctx.stroke(); } }
  } ctx.restore();
}

// spectacles drawn onto the Plain Man (page 2): "glasses you cannot feel"
function specs(ctx, a, glint) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; const L = [846, 991], Rr = [889, 988], r = 19;
  ctx.fillStyle = 'rgba(190,230,255,.22)'; ctx.strokeStyle = 'rgba(30,26,40,.95)'; ctx.lineWidth = 6;
  for (const [x, y] of [L, Rr]) { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(225,245,255,.95)'; ctx.lineWidth = 2.5; for (const [x, y] of [L, Rr]) { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(L[0] + r, L[1]); ctx.quadraticCurveTo(867, 981, Rr[0] - r, Rr[1]); ctx.stroke();
  if (glint > 0) for (const [x, y] of [L, Rr]) { ctx.save(); ctx.beginPath(); ctx.arc(x, y, r - 2, 0, 7); ctx.clip(); ctx.globalAlpha *= glint; ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.translate(x, y); ctx.rotate(-.7); ctx.fillRect(-30 + 60 * glint, -30, 7, 60); ctx.restore(); }
  ctx.restore();
}
function lensGlint(ctx, c, lenses, r, u) {                  // a glint sweeping across round lenses (page pixels)
  if (u <= 0 || u >= 1) return; for (const [x, y] of lenses) { const [sx, sy] = S(c, x, y); ctx.save(); ctx.beginPath(); ctx.arc(sx, sy, r * c.s, 0, 7); ctx.clip();
    ctx.translate(sx, sy); ctx.rotate(-.7); const g = ctx.createLinearGradient(-r * c.s, 0, r * c.s, 0); const p = -1.4 + 2.8 * u;
    ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fillRect(p * r * c.s - 6 * c.s, -r * c.s * 1.5, 12 * c.s, r * c.s * 3); ctx.fillRect(p * r * c.s + 12 * c.s, -r * c.s * 1.5, 4 * c.s, r * c.s * 3); ctx.restore(); }
}
function underline(ctx, c, pts, u, col) {                    // an ink underline drawn along page-pixel points
  if (u <= 0) return; ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath();
  const n = pts.length - 1, upto = u * n; for (let k = 0; k <= Math.floor(upto) && k <= n; k++) { const [x, y] = S(c, ...pts[k]); k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
  if (upto < n) { const k = Math.floor(upto), f = upto - k, a = pts[k], b = pts[k + 1]; const [x, y] = S(c, a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f); ctx.lineTo(x, y); }
  ctx.stroke(); ctx.restore();
}

// the editorial strip: both edit lists over the same 6.5 s, the active one with a playhead
function strip(ctx, api, t) {
  const showZ = api.clamp((t - CUE.Z + .3) / .3), showP = api.clamp((t - CUE.P + .3) / .3); if (showZ <= 0) return;
  ctx.save(); ctx.globalAlpha = showZ; ctx.fillStyle = '#08080a'; ctx.fillRect(0, 0, 1280, showP > 0 ? 72 : 44); ctx.fillStyle = 'rgba(255,107,53,.9)'; ctx.fillRect(0, showP > 0 ? 71 : 43, 1280, 1);
  const BX = 600, BW = 600, k = BW / TELLING_LEN;
  const row = (T, T0, y, a) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; const col = api.colour(T.teller), live = t >= T0 && t < T0 + T.len, done = t >= T0 + T.len;
    ctx.font = '700 12px "JetBrains Mono"'; ctx.fillStyle = col; ctx.textAlign = 'left'; ctx.fillText(`${T.n} · ${T.label} · ${T.cause}`, 16, y + 5);
    for (const s of T.shots) { const x = BX + s.a * k, w = s.d * k - 3, on = live && t - T0 >= s.a && t - T0 < s.a + s.d;
      ctx.fillStyle = on ? col : done || live && t - T0 > s.a ? col + '88' : 'rgba(255,255,255,.12)'; ctx.fillRect(x, y - 8, w, 17);
      ctx.fillStyle = on ? '#0a0a0c' : '#f4f1ea'; ctx.font = '700 10.5px "JetBrains Mono"'; ctx.fillText(`${s.part} ${s.d.toFixed(2)}s`, x + 5, y + 4.5); }
    if (live) { const x = BX + (t - T0) * k; ctx.fillStyle = '#fff'; ctx.fillRect(x - 1, y - 12, 2, 25); }
    ctx.fillStyle = '#c9c2b8'; ctx.font = '400 12px "JetBrains Mono"'; ctx.fillText(`${T.len.toFixed(2)} s`, BX + BW + 10, y + 5); ctx.restore(); };
  row(TELLINGS.Z, CUE.Z, 22, t < CUE.P ? 1 : .9); row(TELLINGS.P, CUE.P, 50, showP);
  ctx.restore();
}

// ---------- page 3 world: the stump, the boy, the Plain Man, the glyph wall ----------
// Page 3 paints the Zande account into the picture: the glyph wall and the boy's glowing eyes. Those are not the take;
// they are the Anthropologist's account layer. o.plain (0..1) is the Plain Man's account: the wall is wiped down to the bark
// it would be without the story (wallbark.png) and the boy's eyes and face are ordinary (boy_plain.png, irises drawn here).
// o.strip (0..1) is the later colour drain on "strip away the nonsense".
function world3(ctx, api, t, c, o = {}) {
  const sat = o.strip ?? 0, pl = o.plain ?? 0;
  const drain = sat > 0 ? `saturate(${1 - .82 * sat}) brightness(${1 - .12 * sat})` : null;
  plate(ctx, I.plate3, c, drain);
  if (o.glow) layer(ctx, c, I.glyphs, GLY, { alpha: o.glow * (1 - pl), op: 'lighter' });
  if (pl > 0) {                                              // a wipe from the top of the wall down, with a soft leading edge
    const [, ya] = S(c, GLY[0], GLY[1]), [, yb] = S(c, GLY[2], GLY[3]), edge = 46, yw = ya - edge + (yb - ya + 2 * edge) * pl;
    for (const [y, a] of [[yw - edge, 1], [yw, .55], [yw + edge * .5, .25]]) { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 1280, y); ctx.clip();
      layer(ctx, c, I.wallbark, GLY, { alpha: a, filter: drain }); ctx.restore(); }
  }
  if (o.threads) threads(ctx, c, t, o.threads);
  const pmTalk = api.env('THE PLAIN MAN', t);
  fig(ctx, c, 'plain3', { rot: (o.pmRot || 0) + .004 * Math.sin(t * 1.3), dy: o.pmDy || 0, shadow: 10, filter: sat > 0 ? `saturate(${1 - .3 * sat})` : null,
    jaw: { x0: 476, y0: 878, x1: 560, y1: 936, open: 9 * pmTalk }, extra: o.pmExtra });
  const bp = boyPose(o.m ?? 8);
  fig(ctx, c, 'boy', { dx: bp.dx, dy: bp.dy, rot: bp.rot, shadow: 14, extra: pl >= 1 ? null : o.boyExtra });
  if (pl > 0) fig(ctx, c, 'boy_plain', { dx: bp.dx, dy: bp.dy, rot: bp.rot, alpha: pl, extra: x => { irises(x, o.gaze || [0, 0], 1); o.boyExtra && o.boyExtra(x); } });
  return bp;
}
// ordinary eyes for the Plain Man's boy: an iris and pupil inside each eye white, looking where gaze points ([-1..1, -1..1])
function irises(ctx, g, a) {
  for (const e of EYES) { const [cx, cy] = e.c, rot = e.ang * Math.PI / 180, mn = Math.min(...e.ax), mx = Math.max(...e.ax), r = mn * .92;
    ctx.save(); ctx.globalAlpha *= a; ctx.beginPath(); ctx.ellipse(cx, cy, e.ax[0], e.ax[1], rot, 0, 7); ctx.clip();
    const ix = cx + g[0] * (mx - r * .6), iy = cy + g[1] * mn * .75;
    ctx.fillStyle = '#3b2417'; ctx.beginPath(); ctx.arc(ix, iy, r, 0, 7); ctx.fill();
    ctx.strokeStyle = '#170c08'; ctx.lineWidth = r * .22; ctx.stroke();
    ctx.fillStyle = '#0a0605'; ctx.beginPath(); ctx.arc(ix, iy, r * .46, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,250,240,.85)'; ctx.beginPath(); ctx.arc(ix - r * .3, iy - r * .35, r * .2, 0, 7); ctx.fill();
    const lid = ctx.createLinearGradient(0, cy - mn, 0, cy); lid.addColorStop(0, 'rgba(40,20,20,.55)'); lid.addColorStop(1, 'rgba(40,20,20,0)');
    ctx.fillStyle = lid; ctx.fillRect(cx - mx - 2, cy - mn - 2, 2 * mx + 4, mn + 2);
    ctx.restore(); }
}
// "malice": thin threads run from the glyph wall to the stump's flank where the boy was hurt
function threads(ctx, c, t, a) {
  ctx.save(); ctx.globalAlpha *= a; ctx.lineCap = 'round';
  for (let k = 0; k < 7; k++) { const sx = 1960 + k * 52, sy = 560 + ((k * 137) % 700), ex = 1680 + (k % 3) * 40, ey = 1140 + k * 34, u = api_clamp((a * 1.6) - k * .08);
    const [x0, y0] = S(c, sx, sy), [x1, y1] = S(c, ex, ey), mx = (x0 + x1) / 2 + 40 * Math.sin(t * 2 + k), my = (y0 + y1) / 2 - 60;
    ctx.setLineDash([u * 900, 2000]); ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(mx, my, x1, y1); ctx.strokeStyle = 'rgba(20,6,10,.7)'; ctx.lineWidth = 8; ctx.stroke();
    ctx.strokeStyle = `rgba(255,${70 + k * 14},${50 + k * 6},1)`; ctx.lineWidth = 4; ctx.stroke(); }
  ctx.restore();
}
const api_clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (A, B, u) => A.map((v, i) => v + (B[i] - v) * u);
const lerp2 = (a, b, u) => a + (b - a) * u;
// the Plain Man's page balloon, at its own place on page 3 lowered 80 px so its tail touches his hat (tail tip page 636,554)
function stumpBalloon(ctx, c, pop) { const [x, y] = S(c, 414, 194 + 80); balloon(ctx, I.bal_stump, x, y, 416 * c.s, pop); }

// one telling at time t: the shot's framing, the shared take at master time m, and this telling's own account on top
function telling(ctx, api, t, key) {
  const T = TELLINGS[key], T0 = CUE[key], q = at(T, T0, t); if (!q) return false;
  const s = q.shot, f = mix(FRAMES[s.frame[0]], FRAMES[s.frame[1]], q.u); const push = s.push || 0;
  const c = cam(f[0], f[1], f[2] * (1 - push * api.ease.inOut(q.u)));
  const AC = api.colour('THE ANTHROPOLOGIST'), PC = api.colour('THE PLAIN MAN');
  const stripU = key === 'P' ? api.span(t, CUE.stripWord - .45, CUE.stripWord + .75, api.ease.inOut) : 0;
  const causeZ = key === 'Z' && s.part.startsWith('why');
  const glow = key === 'Z' ? (causeZ ? .55 + .35 * Math.sin((t - T0) * 3.2) ** 2 : .12) : .12;
  const plainU = key === 'P' ? api.span(t, CUE.pm + .15, CUE.pm + 1.15, api.ease.inOut) : 0;   // "Witchcraft is nonsense."
  // where the Plain Man's boy looks: up and away while he walks (not at the ground), down at his foot once it is hurt
  const km = q.m - CONTACT_M, gaze = km < 0 ? [.55, -.75] : [lerp2(.55, -.1, api.clamp(km / .35)), lerp2(-.75, .9, api.clamp(km / .35))];
  const bp = world3(ctx, api, t, c, { m: q.m, glow, strip: stripU, plain: plainU, gaze, threads: causeZ ? api.span(t, CUE.sees + .4, CUE.sees + 1.4) * .9 : 0 });
  const eyes = (() => { const pv = [2480 + bp.dx, 1547 + bp.dy], e = [2385 - 2480, 793 - 1547], co = Math.cos(bp.rot), si = Math.sin(bp.rot); return S(c, pv[0] + e[0] * co - e[1] * si, pv[1] + e[0] * si + e[1] * co); })();
  if (s.part === 'toe') {                                   // the contact: same frames of the take in both tellings
    const k = q.m - CONTACT_M; burst(ctx, ...S(c, 2215 + bp.dx, c.y0 + 455 / c.s), 60 * c.s / 1.16 * (1 + .25 * api.clamp(k / .2)), api.clamp(1 - (k - .25) / .35) * (k >= 0 ? 1 : 0), 3);
    stress(ctx, eyes[0] + 95 * c.s / 1.16, eyes[1] - 70 * c.s / 1.16, c.s / 1.16, api.clamp((k - .2) / .2) * api.clamp((1.6 - k) / .4));
  }
  ground(ctx, s.frame[0] === 'WIDE' ? .9 : .5);
  // the account each teller lays over the same frames
  if (key === 'Z') {
    if (s.part === 'toe') balloon(ctx, I.bal_witch, 300, 92, 330, api.span(t, CUE.witch - .15, CUE.witch + .25));
    if (causeZ) balloon(ctx, I.bal_witch, 1010, 120, 250, api.clamp((t - CUE.witch + .15) / .4) * api.clamp((CUE.blind + .2 - t) / .3));
    if (causeZ) {
      const bl = api.pulse(t, CUE.blind, CUE.sees - .05, .15); if (bl > 0) { ctx.save(); ctx.globalAlpha = bl; ctx.strokeStyle = AC; ctx.lineWidth = 3; ctx.setLineDash([6, 6]); ctx.beginPath(); ctx.ellipse(eyes[0] + 5, eyes[1], 85 * c.s / .86, 34 * c.s / .86, 0, 0, 7); ctx.stroke(); ctx.restore(); }
      if (t > CUE.blind) tag(ctx, api, t < CUE.no ? 'BLIND?' : 'BLIND? NO.', eyes[0] - 40, eyes[1] - 72, AC, { alpha: api.clamp((t - CUE.blind) / .25) * api.clamp((CUE.sees + .2 - t) / .25) });
      const su = api.span(t, CUE.sees - .1, CUE.sees + .35, api.ease.out), st = S(c, 1795, 1060);
      sight(ctx, [eyes[0] - 30, eyes[1] + 6], st, AC, su, null, api);
      if (su >= 1) tag(ctx, api, 'HE SEES THE STUMP', st[0] - 10, st[1] - 26, AC, { align: 'center', size: 17, alpha: api.clamp((t - CUE.sees - .35) / .2) });
      tag(ctx, api, 'CAUSE: WHY THIS STUMP, WHY NOW? → MALICE', 18, 104, AC, { alpha: api.clamp((t - T0 - s.a) / .3) });
    } else if (s.part === 'approach') tag(ctx, api, 'TOLD AS WITCHCRAFT', 18, 104, AC, { alpha: api.clamp((t - T0) / .3) });
  } else {
    if (s.part === 'approach') {
      tag(ctx, api, 'TOLD AS CARELESSNESS', 18, 132, PC, { alpha: api.clamp((t - T0) / .3) });
      const su = api.span(t, T0 + .5, T0 + 1.1, api.ease.out), to = [eyes[0] + 150, eyes[1] - 150];
      sight(ctx, [eyes[0] + 6, eyes[1] - 8], to, PC, su, null, api); if (su >= 1) tag(ctx, api, 'NOT LOOKING AT THE GROUND', to[0] - 250, to[1] - 18, PC, { alpha: api.clamp((t - T0 - 1.1) / .2) });
    }
    // his balloon only where he is in the frame (the wide why-shot), its tail on him
    if (s.part.startsWith('why')) stumpBalloon(ctx, c, api.clamp((t - T0 - s.a) / .3));
    if (s.part.startsWith('why')) { tag(ctx, api, 'CAUSE: HE WASN\'T LOOKING → A FOOL', 1262, 104, PC, { align: 'right', alpha: api.clamp((t - T0 - s.a) / .3) });
      if (stripU > 0) tag(ctx, api, 'THE NONSENSE, STRIPPED AWAY', 1262, 142, PC, { align: 'right', alpha: api.clamp(stripU * 2) }); }
  }
  return true;
}

export function draw(ctx, t, api) {
  const AC = api.colour('THE ANTHROPOLOGIST'), PC = api.colour('THE PLAIN MAN'), C = CUE;
  const aTalk = api.env('THE ANTHROPOLOGIST', t);
  if (t < C.specs - .3) {                                   // page 2: "The other figure is The Anthropologist … after Geertz"
    const k = api.key(t, [[0, [1150, 760, 2300]], [C.other, [1150, 760, 2300]], [C.other + 2.2, [1250, 900, 1700]], [C.specs - .3, [1290, 930, 1480], api.ease.lin]]);
    const c = cam(...k); plate(ctx, I.plate2, c);
    fig(ctx, c, 'cloud', { dy: 6 * Math.sin(t * .8), rot: .01 * Math.sin(t * .6) });
    rain(ctx, c, t, .35, 0, api);
    const dim = api.span(t, C.other + .3, C.other + 1.5) * .45;
    fig(ctx, c, 'plain2', { rot: .006 * Math.sin(t * 1.1), shadow: 10, filter: dim > 0 ? `brightness(${1 - dim}) saturate(${1 - dim})` : null });
    const step = api.span(t, C.other + .4, C.other + 1.8, api.ease.inOut);
    fig(ctx, c, 'anth2', { dx: 26 * step, dy: 10 * step, sc: 1 + .04 * step, rot: -.02 * Math.sin(Math.min(1, step) * Math.PI) + .012 * Math.sin(t * 1.4), shadow: 12, glow: .18 * api.pulse(t, C.other + .9, C.interp, .4) });
    card(ctx, api, c, t);
  } else if (t < C.believes - .3) {                         // page 3: his spectacles, then his notebook
    const c = cam(...api.key(t, [[C.specs - .3, [1165, 860, 640]], [C.notebook + .1, [1170, 870, 600]], [C.notebook + 1.0, [1240, 1075, 540]], [C.believes - .3, [1265, 1090, 500], api.ease.lin]]));
    plate(ctx, I.plate3, c);
    lensGlint(ctx, c, [[1118, 844], [1200, 847]], 30, api.span(t, C.specs + .35, C.specs + .95));
    tag(ctx, api, 'THE ANTHROPOLOGIST · SPECTACLES', 24, 98, AC, { alpha: api.clamp((t - C.specs) / .3) * api.clamp((C.notebook + .8 - t) / .3) });
    if (t > C.notebook + .8) tag(ctx, api, 'HIS NOTEBOOK', 24, 98, AC, { alpha: api.clamp((t - C.notebook - .8) / .3) });
    const nb = C.notebook, d = C.notebookEnd - nb;
    underline(ctx, c, [[1256, 1044], [1306, 1046]], api.span(t, nb + d * .55, nb + d * .62), '#ff6b35');          // "Zande"
    underline(ctx, c, [[1226, 1068], [1302, 1080]], api.span(t, nb + d * .62, nb + d * .7), '#ff6b35');           // "witches"
    underline(ctx, c, [[1234, 1130], [1290, 1140], [1350, 1150]], api.span(t, nb + d * .78, nb + d * .95), AC);   // "hermaphrodites"
    api.vignette(ctx, .45);
  } else if (t < C.neat - .25) {                            // page 2: both umbrellas under the cloud — both are stories
    const c = cam(...api.key(t, [[C.believes - .3, [1000, 640, 2000]], [C.storyEnd, [1010, 660, 1880], api.ease.lin]]));
    plate(ctx, I.plate2, c);
    const r = .45 + .55 * api.span(t, C.story + 1.2, C.story + 2.6);
    fig(ctx, c, 'cloud', { dy: 8 * Math.sin(t * .9), rot: .015 * Math.sin(t * .7) });
    fig(ctx, c, 'plain2', { rot: .006 * Math.sin(t * 1.1), shadow: 10, glow: .28 * api.pulse(t, C.believes + .3, C.raw + .9, .3) });
    fig(ctx, c, 'anth2', { dx: 26, dy: 10, sc: 1.04, rot: .012 * Math.sin(t * 1.4), shadow: 12, glow: .3 * api.pulse(t, C.story + .2, C.story + 1.8, .3) });
    rain(ctx, c, t, r, 0, api);
    card(ctx, api, c, t);
  } else if (t < C.zande - .2) {                            // page 2: "You think you are seeing reality neat … glasses … Rain wets, come inside."
    const k = api.key(t, [[C.neat - .25, [805, 1000, 1250]], [C.glasses - .05, [820, 1000, 1220]], [C.glasses + .6, [862, 985, 640]], [C.yousay - .1, [866, 985, 610], api.ease.lin], [C.rain - .1, [800, 830, 1250]], [C.zande - .2, [790, 830, 1230], api.ease.lin]]);
    const c = cam(...k); plate(ctx, I.plate2, c);
    fig(ctx, c, 'cloud', { dy: 8 * Math.sin(t * .9), rot: .015 * Math.sin(t * .7) });
    const go = api.span(t, C.rain + 1.0, C.rain + 1.8, api.ease.inOut);                 // "come inside": he turns to go
    const turn = api.span(t, C.neat, C.neat + .7, api.ease.inOut);
    fig(ctx, c, 'anth2', { dx: 26 - 30 * turn, dy: 10, sc: 1.04, rot: -.035 * turn + .02 * aTalk * Math.sin(t * 9), shadow: 12,
      jaw: { x0: 1116, y0: 952, x1: 1160, y1: 986, open: 5 * aTalk } });
    const sp = api.span(t, C.glasses + .7, C.glasses + 1.5);
    fig(ctx, c, 'plain2', { dx: -60 * go, rot: .006 * Math.sin(t * 1.1) - .05 * go + .02 * Math.sin(go * Math.PI), shadow: 10,
      extra: x => specs(x, sp, api.span(t, C.glasses + 1.4, C.glasses + 2.0)) });
    rain(ctx, c, t, .55 + .45 * api.span(t, C.rain - .2, C.rain + .4), -60 * go, api);
    if (t > C.rain - .1) tag(ctx, api, 'COMMON SENSE: RAIN WETS → COME INSIDE', 24, 98, PC, { alpha: api.clamp((t - C.rain + .1) / .3) });
    if (sp > 0 && t < C.yousay + .2) tag(ctx, api, 'GLASSES HE CANNOT FEEL', 24, 98, AC, { alpha: sp * api.clamp((C.yousay + .2 - t) / .3) });
  } else if (telling(ctx, api, t, 'Z')) {                   // TELLING 1
  } else if (t < C.scoffs - .35) {                          // the gloss: "But his common sense tells him … unless there is malice involved."
    const k = api.key(t, [[C.Z + TELLING_LEN, [2150, 905, 1300]], [C.his + 1.5, [2120, 905, 1280], api.ease.lin], [C.his + 2.2, [1480, 860, 1500]], [C.malice - .1, [1500, 860, 1460], api.ease.lin], [C.malice + .6, [1850, 900, 2150]], [C.scoffs, [1860, 900, 2100], api.ease.lin]]);
    const c = cam(...k);
    const mal = api.span(t, C.malice + .3, C.maliceEnd);
    world3(ctx, api, t, c, { m: 8 + (t - C.Z - TELLING_LEN), glow: .25 + .4 * api.pulse(t, C.his + .2, C.his + 1.9, .4) + .6 * mal, threads: mal });
    ground(ctx, .6);
    if (t < C.his + .2) { const st = S(c, 1795, 1060), bp = boyPose(8), e = S(c, 2385 + bp.dx, 793 + bp.dy); sight(ctx, [e[0] - 30, e[1] + 6], st, AC, 1); tag(ctx, api, 'HE SEES THE STUMP', st[0] - 10, st[1] - 26, AC, { align: 'center', alpha: api.clamp((C.his + .2 - t) / .3) }); }
    if (t < C.his + 2.0) tag(ctx, api, 'HIS COMMON SENSE', 24, 98, AC, { alpha: api.clamp((t - C.his) / .3) * api.clamp((C.his + 2 - t) / .3) });
    else if (t < C.malice) tag(ctx, api, "STUMPS DON'T HURT PEOPLE…", 24, 98, AC, { alpha: api.clamp((t - C.his - 2) / .3) });
    else tag(ctx, api, '…UNLESS THERE IS MALICE', 24, 98, AC, { alpha: api.clamp((t - C.malice) / .3) });
  } else if (t < C.P) {                                     // "The Plain Man scoffs."
    const c = cam(...api.key(t, [[C.scoffs - .35, [440, 870, 1050]], [C.P, [450, 860, 990], api.ease.lin]]));
    const sc = api.span(t, C.scoffs + .45, C.scoffs + .75, api.ease.out) * (1 - api.span(t, C.scoffsEnd + .1, C.P, api.ease.inOut));
    const shake = .022 * Math.sin((t - C.scoffs) * 22) * api.pulse(t, C.scoffs + .7, C.scoffsEnd + .2, .15);
    world3(ctx, api, t, c, { m: 8 + (t - C.Z - TELLING_LEN), glow: .15, pmRot: -.04 * sc + shake, pmDy: -6 * sc,
      pmExtra: x => { const a = api.pulse(t, C.scoffs + .5, C.scoffsEnd + .1, .15); if (a <= 0) return; x.save(); x.globalAlpha = a; x.strokeStyle = '#fff2c4'; x.lineCap = 'round'; x.lineWidth = 5;
        for (let i = 0; i < 3; i++) { const g = .2 + i * .25, d = 30 + 18 * api.clamp((t - C.scoffs - .5) / .4); x.beginPath(); x.moveTo(575 + Math.cos(g) * 20, 885 + Math.sin(g) * 20); x.lineTo(575 + Math.cos(g) * (20 + d), 885 + Math.sin(g) * (20 + d)); x.stroke(); } x.restore(); } });
    ground(ctx, .6);
    tag(ctx, api, 'THE PLAIN MAN', 24, 98, PC, { alpha: api.clamp((t - C.scoffs + .2) / .3) });
  } else if (telling(ctx, api, t, 'P')) {                   // TELLING 2
  } else {                                                  // the end: what is left after the stripping, both edits in view
    const c = cam(...FRAMES.WIDE);
    world3(ctx, api, t, c, { m: 6.5 + (t - C.P - TELLING_LEN), glow: 0, strip: 1, plain: 1, gaze: [-.1, .9] });
    ground(ctx, .9);
    tag(ctx, api, 'CAUSE: HE WASN\'T LOOKING → A FOOL', 1262, 104, PC, { align: 'right' });
    tag(ctx, api, 'THE NONSENSE, STRIPPED AWAY', 1262, 142, PC, { align: 'right' });
    stumpBalloon(ctx, c, 1);
  }
  strip(ctx, api, t);
}
