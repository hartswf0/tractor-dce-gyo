// M-42 R0 "Bell: the grand hall" — SCION 86 (a tableau that accumulates pressure), board treatment.
// Shot 1 (0 → cue.cut): one fixed view of the grand hall, no cut, no zoom. Shot 2 (cue.cut → end): the board "Shot 2 – close on the Warrior".
// Everything that happens is read from score.json (made by score.py from seg.json): the voice is the clock.
let A = {}, SC, REC = {};
const PX = 30, PY = 34, PW = 1220, K = PW / 2056, PH = 942 * K;            // shot-1 panel: page-3 panel interior (412,266)-(2468,1208)
const S = (px, py) => [PX + (px - 412) * K, PY + (py - 266) * K];          // page-3 pixel → screen
const WS = 0.47, WX = -40, WY = 48;                                        // the Warrior (page-6 cut) at the frame's left edge
const SH2 = { s: 0.76362, oy: 122, w: 2200, h: 1048 };                     // shot-2 plate: page-2 (0,122)-(2881,1495) at 0.76362

export async function setup(api) {
  for (const n of ['hall_plate.jpg', 'shot2_plate.jpg', 'warrior.png', 'troublemaker.png', 'glass.png', 'drinker.png', 'bowtie.png', 'rightman.png', 'redwoman.png', 'suitman.png'])
    A[n.split('.')[0]] = await api.img('assets/' + n);
  SC = await api.json('score.json');
  for (const r of await api.json('assets/assets.json')) REC[r.file.split('.')[0]] = r;
  // narration subtitle cards cut on the voice's own phrases (house style, our timing): replaces the length-timed chunks
  const P = SC.narration_phrases, groups = [[0, 1], [2], [3, 4], [5], [6], [7], [8]], l0 = api.lineAt(0);
  l0._c = groups.map((g, i) => ({ text: g.map(k => P[k].text).join(' '), t0: i ? P[g[0]].t0 - .05 : l0.t0, t1: i < groups.length - 1 ? P[groups[i + 1][0]].t0 - .05 : l0.t1 + .01 })); l0._m = 84;
}

// ---- native working objects ------------------------------------------------------------------------------------------
const ev = (who, what) => SC.events.filter(e => e.who === who && (!what || e.what === what));
// a one-off action envelope: rises over a, holds h, falls over b
const act = (t, t0, a = .25, h = .4, b = .4) => t < t0 ? 0 : t < t0 + a ? (t - t0) / a : t < t0 + a + h ? 1 : Math.max(0, 1 - (t - t0 - a - h) / b);
const ring = (t, t0, f = 9, d = 5) => t < t0 ? 0 : Math.exp(-(t - t0) * d) * Math.sin((t - t0) * f * 6.283);
// persistent prop/actor state: the sum of every step already taken, each eased in over dt
function accrue(t, list, val, dt = .3, api) { let s = 0; for (const e of list) s += val(e) * api.ease.out(api.clamp((t - e.t) / dt)); return s; }

function propState(t, api) {                       // the front-table wine glass: the record of every jolt (prop-state record)
  const J = ev('glass', 'jolt'); const tot = J.reduce((a, e) => a + e.strength, 0);
  const creep = accrue(t, J, e => e.strength / tot, .28, api);           // 0 → 1 over the take, never back
  let shake = 0, hop = 0; for (const e of J) { shake += .07 * e.strength * ring(t, e.t, 11, 7); hop += 5 * e.strength * Math.max(0, ring(t, e.t, 7, 10)); }
  return { dx: 30 * creep, dy: 3 * creep, rot: .26 * creep + shake, hop, creep };
}
function warriorState(t, api) {                    // actor route: he only ever moves toward the hall
  const F = ev('warrior'); const adv = accrue(t, F, e => e.advance * .7, .35, api);
  let dy = 0, rot = 0, sy = 1 + .004 * Math.sin(t * 6.283 / 3.4);
  for (const e of F) {
    if (e.what === 'stamp') dy += 5 * Math.max(0, ring(t, e.t, 3, 9));
    if (e.what === 'step') dy += 6 * Math.sin(Math.PI * api.clamp((t - e.t) / .35));
    if (e.what === 'settle') sy -= .008 * act(t, e.t, .2, .3, .5);
    if (e.what === 'grip') rot -= .012 * act(t, e.t, .2, 1.2, .8);
    if (e.what === 'set') { sy += .006 * act(t, e.t, .15, .4, .6); dy += 2 * Math.max(0, ring(t, e.t, 3, 9)); }
  }
  return { x: WX + adv, dy, rot, sy };
}
function lightDip(t) { let d = 0; for (const e of ev('glass', 'jolt')) d += .5 * e.strength * act(t, e.t, .04, .05, .35); return Math.min(.7, d); }

// page-3 puppet: pivot given in page px, drawn at its own place on the plate
function put(ctx, api, name, pvx, pvy, o = {}) {
  const r = REC[name], [fx0, fy0, fx1, fy1] = r.figure_box, [x, y] = S(pvx, pvy);
  api.sprite(ctx, A[name], { x: x + (o.dx || 0), y: y + (o.dy || 0), pivot: [(pvx - fx0) / (fx1 - fx0), (pvy - fy0) / (fy1 - fy0)], scale: K / r.scale, rot: o.rot || 0, sy: o.sy, shadow: o.shadow });
}
function tag(ctx, api, x, y, lines, col, alpha) {
  if (alpha <= 0) return; ctx.save(); ctx.globalAlpha = alpha; ctx.font = '700 12px "JetBrains Mono"';
  const w = Math.max(...lines.map(l => ctx.measureText(l).width)) + 16, h = lines.length * 16 + 8;
  ctx.fillStyle = 'rgba(12,12,14,.82)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, 4); ctx.fill(); ctx.fillStyle = col; ctx.fillRect(x, y, 3, h);
  lines.forEach((l, i) => { ctx.fillStyle = i ? '#d8d2c8' : col; ctx.fillText(l, x + 9, y + 17 + i * 16); }); ctx.restore();
}
function sparkle(ctx, x, y, r, a) { if (a <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a; ctx.fillStyle = '#fff6e0';
  ctx.beginPath(); ctx.moveTo(x, y - r); ctx.lineTo(x + r * .16, y - r * .16); ctx.lineTo(x + r, y); ctx.lineTo(x + r * .16, y + r * .16); ctx.lineTo(x, y + r); ctx.lineTo(x - r * .16, y + r * .16); ctx.lineTo(x - r, y); ctx.lineTo(x - r * .16, y - r * .16); ctx.closePath(); ctx.fill();
  const g = ctx.createRadialGradient(x, y, 0, x, y, r * .7); g.addColorStop(0, 'rgba(255,240,200,.8)'); g.addColorStop(1, 'rgba(255,240,200,0)'); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); ctx.restore(); }

// the plan he states, drawn on the floor: one hundred against one hundred (board annotation, perspective rows)
function divisions(ctx, t, api, labels = false) {
  const c = SC.cue; if (t < c.div1) return;
  const blocks = [{ t0: c.div1, t1: c.against, cx: 462, dir: 1, col: api.colour('THE WARRIOR') }, { t0: c.div2, t1: c.div_end, cx: 792, dir: -1, col: '#9fb4cc' }];
  const close = api.span(t, c.div2 + .3, c.cut, api.ease.inOut);
  blocks.forEach((b, bi) => {
    if (t < b.t0) return; const n = Math.floor(100 * api.clamp((t - b.t0) / (b.t1 - b.t0)));
    const adv = b.dir * (bi === 0 ? 10 * api.span(t, c.against, c.div2, api.ease.inOut) : 0) + b.dir * 12 * close;
    ctx.save(); if (!labels)
    for (let i = 0; i < Math.max(n, 0) + (n >= 100 ? 0 : 0); i++) {
      const r = Math.floor(i / 10), col = i % 10, sz = 6.5 + r * .5, y = 456 + r * 10 + r * r * .14, x = b.cx + adv + (col - 4.5) * (10.5 + r * .55);
      ctx.fillStyle = b.col; ctx.globalAlpha = .95; ctx.fillRect(x - sz / 2, y - sz * .55, sz, sz * .55);
      ctx.globalAlpha = .7; ctx.strokeStyle = '#1a1410'; ctx.lineWidth = 1; ctx.strokeRect(x - sz / 2, y - sz * .55, sz, sz * .55);
    }
    ctx.restore(); if (!labels) return; ctx.save();
    ctx.globalAlpha = api.clamp((t - b.t0) / .3); ctx.font = '700 12px "JetBrains Mono"'; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(12,12,14,.8)';
    const lx = b.cx + adv, lab = Math.min(100, n) + ' DIVISIONS'; ctx.strokeText(lab, lx, 447); ctx.fillStyle = b.col; ctx.fillText(lab, lx, 447);
    ctx.restore();
  });
}

function header(ctx, api, txt) {
  ctx.save(); ctx.font = '700 13px "JetBrains Mono"'; ctx.fillStyle = '#9c968c'; ctx.fillText(txt, PX, 23);
  ctx.textAlign = 'right'; ctx.fillStyle = '#ff6b35'; ctx.fillText('M-42 · R0 · BELL: THE GRAND HALL', PX + PW, 23); ctx.restore();
}

function shot1(ctx, t, api) {
  const c = SC.cue;
  ctx.save(); ctx.beginPath(); ctx.rect(PX, PY, PW, PH); ctx.clip();
  ctx.drawImage(A.hall_plate, PX, PY, PW, PH);
  // light: chandelier and sconces breathe; every jolt of the front table dips them for a moment
  const dip = 1 - lightDip(t); ctx.save(); ctx.globalCompositeOperation = 'lighter';
  [[640, 43, 190, .16], [487, 189, 60, .14], [790, 189, 60, .14], [1153, 156, 60, .12]].forEach(([x, y, r, a], i) => {
    const f = a * dip * (1 + .18 * api.noise(t * 3.1 + i * 7, i)); const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(255,214,150,${f})`); g.addColorStop(1, 'rgba(255,214,150,0)'); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); });
  ctx.restore();
  // BG: the dinner goes on (the rule)
  let nod = 0, ndy = 0; for (const e of ev('bowtie', 'bite')) { const a = act(t, e.t, .25, .15, .35); nod += .09 * a; ndy += 3 * a; }
  put(ctx, api, 'bowtie', 998, 780, { rot: nod, dy: ndy });
  let rb = 0; for (const e of ev('redwoman', 'bite')) rb += act(t, e.t, .35, .3, .45);
  put(ctx, api, 'redwoman', 1095, 1040, { rot: -.05 * rb, dx: -1.5 * rb });
  let tk = 0; for (const e of ev('suitman', 'talk')) tk += act(t, e.t, .4, .5, .6);
  put(ctx, api, 'suitman', 1985, 1150, { rot: -.022 * tk + .004 * Math.sin(t * 2.3), dx: -2 * tk });
  let sip = 0; for (const e of ev('drinker', 'sip')) sip += act(t, e.t, .4, .7, .5);
  put(ctx, api, 'drinker', 2126, 823, { rot: -.07 * sip, dy: -2 * sip });
  // MG-right: the one guest who turns toward the Warrior, and turns back to his plate
  const turn = api.clamp(act(t, ev('rightman', 'turn')[0].t, .5, ev('rightman', 'back')[0].t - ev('rightman', 'turn')[0].t - .5, .6));
  put(ctx, api, 'rightman', 2345, 1219, { rot: -.03 * turn + .003 * Math.sin(t * 1.7), dx: -4 * turn });
  // FLOOR: the stated plan, behind the standing figure
  divisions(ctx, t, api);
  // MG: the Troublemaker stands apart and does nothing but drink
  let tsip = 0; for (const e of ev('troublemaker', 'sip')) tsip += act(t, e.t, .35, .5, .5);
  put(ctx, api, 'troublemaker', 1423, 1220, { rot: .006 * Math.sin(t * 6.283 / 4.3) - .012 * tsip, sy: 1 + .003 * Math.sin(t * 6.283 / 3.9) });
  divisions(ctx, t, api, true);
  // FG: the front-table glass (persistent state) and the Warrior
  const g = propState(t, api);
  put(ctx, api, 'glass', 872, 982, { dx: g.dx, dy: g.dy - g.hop, rot: g.rot });
  const w = warriorState(t, api);
  ctx.save(); ctx.filter = 'sepia(.22) saturate(.85) brightness(.97)';
  api.sprite(ctx, A.warrior, { x: w.x, y: WY + 1192 * WS + w.dy, pivot: [0, 1], scale: WS, rot: w.rot, sy: w.sy, shadow: 14 });
  ctx.restore();
  const wp = (cx, cy) => [w.x + cx * WS, WY + cy * WS + w.dy];      // warrior-cut pixel → screen (rotation is tiny)
  // armor and sword catch the light on the words
  { const a = act(t, c.armor, .12, .25, .4), [x, y] = wp(470, 395); sparkle(ctx, x, y, 22 * a, a); }
  { const p = api.span(t, c.sword, c.sword + .55, api.ease.inOut), a = act(t, c.sword, .08, .4, .3); const [x, y] = wp(340 + 300 * p, 640 + 520 * p); sparkle(ctx, x, y, 20 * a, a); }
  // board annotations: who is who, and the gap between them
  const ap = api.clamp((t - c.two_figures) / .7) * api.clamp((c.warrior - .2 - t) / .4);
  if (ap > 0) { const x0 = w.x + 300, x1 = S(1318, 0)[0], y = 108, xm = api.lerp(x0, x1, api.ease.out(api.clamp((t - c.two_figures) / .8)));
    ctx.save(); ctx.globalAlpha = ap; ctx.strokeStyle = '#ff6b35'; ctx.lineWidth = 2; ctx.setLineDash([7, 5]); ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(xm, y); ctx.stroke(); ctx.setLineDash([]);
    ctx.beginPath(); ctx.moveTo(x0, y - 9); ctx.lineTo(x0, y + 9); ctx.moveTo(xm, y - 9); ctx.lineTo(xm, y + 9); ctx.stroke(); ctx.restore();
    tag(ctx, api, (x0 + x1) / 2 - 34, y - 34, ['APART'], '#ff6b35', ap * api.clamp((t - c.apart + .3) / .3)); }
  const ta = api.clamp((t - c.warrior) / .3) * api.clamp((c.armor - .3 - t) / .5);
  const tl = ['THE WARRIOR']; if (t > c.conflict) tl.push('CONFLICT'); if (t > c.thesis) tl.push('THESIS vs ANTITHESIS');
  tag(ctx, api, w.x + 230, 66, tl, api.colour('THE WARRIOR'), ta);
  ctx.restore();
  ctx.strokeStyle = '#2a2724'; ctx.lineWidth = 2; ctx.strokeRect(PX, PY, PW, PH);
  header(ctx, api, 'SHOT 1 — THE GRAND HALL');
}

function shot2(ctx, t, api) {
  const c = SC.cue, cam = api.key(t, [[c.cut, [1100, 524, 2150]], [c.w_conquer + .2, [1110, 520, 2120]], [c.w_defeat, [1300, 455, 1760]],
    [c.w_impose, [1310, 450, 1740]], [c.w_impose + .45, [1400, 405, 1520], api.ease.out], [c.w_blood, [1410, 400, 1500]], [SC.duration, [1435, 382, 1400], api.ease.inOut]]);
  const [cx, cy, vw] = cam, sc = PW / vw, ox = PX - (cx - vw / 2) * sc, oy = PY + PH / 2 - cy * sc;
  const talk = api.env('THE WARRIOR', t);
  ctx.save(); ctx.beginPath(); ctx.rect(PX, PY, PW, PH); ctx.clip(); ctx.translate(ox, oy); ctx.scale(sc, sc);
  ctx.drawImage(A.shot2_plate, 0, 0);
  // jaw: the chin block under the mouth line drops with the voice (viseme clock)
  const J = { x0: 1085, y0: 341, x1: 1195, y1: 420 }, d = 6 * talk;
  if (d > .4) { const w = J.x1 - J.x0, h = J.y1 - J.y0; ctx.fillStyle = '#1a0c0a'; ctx.fillRect(J.x0 + w * .2, J.y0 - 1, w * .6, d + 2); ctx.drawImage(A.shot2_plate, J.x0, J.y0, w, h, J.x0, J.y0 + d, w, h); }
  // the balloon carries the words he actually says, word by word, on their phrase
  const ph = SC.warrior_phrases.filter(p => t >= p.t0 - .05).slice(-1)[0] || SC.warrior_phrases[0];
  const words = ph.text.split(' '), shown = t < ph.t0 ? 1 : Math.max(1, Math.ceil(words.length * api.clamp((t - ph.t0) / ((ph.t1 - ph.t0) * .8)) + .001));
  ctx.font = '600 50px "Inter"'; const lines = api.wrap(ctx, ph.text, 540), lh = 58, top = 197 - (lines.length - 1) * lh / 2 + 14;
  let wi = 0; ctx.textBaseline = 'alphabetic';
  lines.forEach((ln, li) => { const lw = ctx.measureText(ln).width; let x = 1640 - lw / 2;
    for (const wd of ln.split(' ')) { const vis = wi < shown; const blood = /blood/.test(wd);
      if (vis) { ctx.fillStyle = blood ? '#8e1410' : '#151212'; ctx.fillText(wd, x, top + li * lh); }
      x += ctx.measureText(wd + ' ').width; wi++; } });
  ctx.restore();
  // "written in blood": the board fills with red from the floor up, the balloon stays white
  const red = .62 * api.span(t, c.w_blood + .2, SC.duration, api.ease.inOut);
  if (red > 0) { ctx.save(); ctx.beginPath(); ctx.rect(PX, PY, PW, PH); ctx.clip(); ctx.globalCompositeOperation = 'multiply';
    const g = ctx.createLinearGradient(0, PY + PH, 0, PY + PH * .3); g.addColorStop(0, `rgba(150,20,14,${red})`); g.addColorStop(1, 'rgba(150,20,14,0)'); ctx.fillStyle = g; ctx.fillRect(PX, PY, PW, PH); ctx.restore(); }
  ctx.strokeStyle = '#2a2724'; ctx.lineWidth = 2; ctx.strokeRect(PX, PY, PW, PH);
  header(ctx, api, 'SHOT 2 — CLOSE ON THE WARRIOR');
}

export function draw(ctx, t, api) {
  ctx.fillStyle = '#0d0d10'; ctx.fillRect(0, 0, api.W, api.H);
  if (t < SC.cue.cut) shot1(ctx, t, api); else shot2(ctx, t, api);
  const l = api.line(t); if (l && l.speaker === 'NARRATOR') api.subtitles(ctx, t);   // the Warrior's words are lettered in his balloon
}
export const subtitles = false;
