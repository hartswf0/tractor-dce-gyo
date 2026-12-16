// check.mjs — structural checks of the animatic in plan.js, without a browser. Writes animatic.json (every cue, camera
// stop, rail window and lock resolved to seconds and frames) and prints PASS/FAIL per check. sound.py reads animatic.json.
//   node films/onyx/M-33/R1/check.mjs
// These are measured checks of geometry and timing only; they say nothing about whether the scene plays.
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
import { AXIS, K, FLOOR, CUE, TIERS, PLACARD, LABELS, MAN, HUMANITY_TOP, HUMANITY_BOTTOM, CAMERA, SOUND, ARRIVAL, cueTime } from './plan.js';
const DIR = path.dirname(fileURLToPath(import.meta.url)); const seg = JSON.parse(fs.readFileSync(path.join(DIR, 'seg.json')));
const W = 1280, H = 720, SUB = 590, fps = seg.fps;
const C = {}; for (const k of [...Object.keys(CUE), 'start', 'end']) C[k] = cueTime(seg, k);
const cam = CAMERA.map(([c, dt, v]) => [C[c] + dt, v]);
const ease = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
function camAt(t) { if (t <= cam[0][0]) return cam[0][1]; const L = cam[cam.length - 1]; if (t >= L[0]) return L[1];
  let i = 1; while (cam[i][0] < t) i++; const [t0, a] = cam[i - 1], [t1, b] = cam[i], x = ease((t - t0) / (t1 - t0)); return a.map((v, k) => v + (b[k] - v) * x); }
const proj = ([cx, cy, z], [x, y]) => [(x - cx) * z + W / 2, (y - cy) * z + H / 2];
const tierPt = (T, px, py) => { const X = (px - T.cx) * K, Y = py * K; return [T.x + X * Math.cos(T.level) - Y * Math.sin(T.level), T.y + X * Math.sin(T.level) + Y * Math.cos(T.level)]; };
const boxOf = pts => [Math.min(...pts.map(p => p[0])), Math.min(...pts.map(p => p[1])), Math.max(...pts.map(p => p[0])), Math.max(...pts.map(p => p[1]))];
const labelWorld = (T, b) => boxOf([[b[0], b[1]], [b[2], b[1]], [b[0], b[3]], [b[2], b[3]]].map(([x, y]) => tierPt(T, x, y)));
const onScreen = (c, b, maxY = SUB) => { const [x0, y0] = proj(c, [b[0], b[1]]), [x1, y1] = proj(c, [b[2], b[3]]); return x0 >= 0 && x1 <= W && y0 >= 0 && y1 <= maxY; };
const inter = (a, b) => !(a[2] <= b[0] || b[2] <= a[0] || a[3] <= b[1] || b[3] <= a[1]);
const results = []; const check = (name, ok, detail = '') => { results.push({ name, ok, detail }); console.log((ok ? 'PASS ' : 'FAIL ') + name + (detail ? '  — ' + detail : '')); };

// 1 · the schedule: tiers lock in slot order, top to bottom, inside the spoken line, each on its own cue
const locks = TIERS.map(T => ({ id: T.id, t: C[T.lockAt], start: C[T.lockAt] - T.travel, rail: T.rail }));
check('tiers lock in slot order (apex, values, control, humanity)', locks.every((l, i) => !i || l.t > locks[i - 1].t), locks.map(l => `${l.id}@${l.t.toFixed(2)}s`).join(' '));
const L3 = seg.lines.find(l => l.i === 3);
check('every lock falls inside the spoken line it illustrates', locks.every(l => l.t >= L3.t0 && l.t <= L3.t1 + 0.05));
check('rails alternate after the god is lowered (left, right, left)', TIERS.slice(1).map(T => T.rail).join(',') === 'left,right,left');
check('no two rail moves overlap', locks.every((l, i) => !i || l.start >= locks[i - 1].t));

// 2 · camera: keys in time order; every stop shows only wall (never past the backdrop); each move changes what is in view
check('camera keys are in time order', cam.every((k, i) => !i || k[0] >= cam[i - 1][0]), cam.map(k => k[0].toFixed(2)).join(' '));
const wall = [-400, -900, 1680, 800];
check('camera never sees past the wall', cam.every(([, c]) => { const v = [c[0] - W / 2 / c[2], c[1] - H / 2 / c[2], c[0] + W / 2 / c[2], c[1] + H / 2 / c[2]]; return v[0] >= wall[0] && v[1] >= wall[1] && v[2] <= wall[2] && v[3] <= wall[3]; }));
// in view = at least half of it inside the frame above the subtitle band, with the rails where they are at that moment
const smooth = x => x * x * (3 - 2 * x), clamp = x => Math.max(0, Math.min(1, x));
const tierAt = (T, t) => { const p = smooth(clamp((t - (C[T.lockAt] - T.travel)) / T.travel)); return { ...T, x: T.rail === 'flies' ? T.x : T.from[0] + (T.x - T.from[0]) * p, y: T.rail === 'flies' ? T.from[1] + (T.y - T.from[1]) * p : T.y }; };
const thingsAt = t => ({ man: [AXIS - 40, MAN.headTop, AXIS + 40, FLOOR], ...Object.fromEntries(TIERS.map(T => [T.id, labelWorld(tierAt(T, t), LABELS[T.id] || [T.cx - 60, 20, T.cx + 60, T.h - 20])])) });
const frac = (c, b) => { const [x0, y0] = proj(c, [b[0], b[1]]), [x1, y1] = proj(c, [b[2], b[3]]); const iw = Math.max(0, Math.min(x1, W) - Math.max(x0, 0)), ih = Math.max(0, Math.min(y1, SUB) - Math.max(y0, 0)); return iw * ih / ((x1 - x0) * (y1 - y0)); };
const seen = (c, t) => { const th = thingsAt(t); return Object.keys(th).filter(k => frac(c, th[k]) >= 0.5); };
const moves = []; for (let i = 1; i < cam.length; i++) { const a = cam[i - 1][1], b = cam[i][1]; if (a.join() === b.join()) continue; const s0 = seen(a, cam[i - 1][0]), s1 = seen(b, cam[i][0]);
  moves.push({ from: cam[i - 1][0], to: cam[i][0], enters: s1.filter(k => !s0.includes(k)), leaves: s0.filter(k => !s1.includes(k)), scaleChange: (b[2] / a[2]).toFixed(2) }); }
check('every camera move changes what is in view (a new relation, or one taken away)', moves.every(m => m.enters.length || m.leaves.length), moves.map(m => `${m.from.toFixed(2)}→${m.to.toFixed(2)} +[${m.enters}] -[${m.leaves}]`).join('; '));

// 3 · each lock is seen: at its lock time the locking tier's label is fully on screen and above the subtitle band
for (const T of TIERS.slice(1)) { const c = camAt(C[T.lockAt]); const b = labelWorld(T, LABELS[T.id]);
  check(`${T.id} label on screen and above y=${SUB} when it locks`, onScreen(c, b), `cam=(${c.map(v => v.toFixed(1))}) label screen y ${proj(c, [0, b[1]])[1].toFixed(0)}–${proj(c, [0, b[3]])[1].toFixed(0)}`); }
{ const A = TIERS[0], c = camAt(C.god), tip = proj(c, [AXIS, A.y]), base = proj(c, [AXIS, A.bottom]); check('apex fully on screen and above the band when it lands on "god"', tip[1] >= 0 && base[1] <= SUB, `apex screen y ${tip[1].toFixed(0)}–${base[1].toFixed(0)}`); }

// 4 · the decisive handoff: on "tool", (RESOURCE/TOOL) is on screen, above the band, and not covered by him or anything later
{ const Hm = TIERS[3], tb = labelWorld(Hm, LABELS.tool);
  for (const [name, t] of [['lock', C.tool], ['lock + 0.3 s', C.tool + 0.3], ['last frame (no subtitle on screen)', (seg.frames - 1) / fps]]) { const c = camAt(t), band = t > L3.t1 ? H - 20 : SUB;
    check(`(RESOURCE/TOOL) on screen above y=${band} at ${name}`, onScreen(c, tb, band), `screen y ${proj(c, [0, tb[1]])[1].toFixed(0)}–${proj(c, [0, tb[3]])[1].toFixed(0)}`); }
  const Tc = TIERS[2], lb = LABELS.control[3], hx = [-22, 0, 22].map(dx => Tc.cx + dx / K), edge = Math.max(...hx.map(x => tierPt(Tc, x, lb)[1]));
  check('his head does not cover the CONTROL lettering (its lower edge over the width of his head)', MAN.headTop > edge, `head top ${MAN.headTop}, lettering ends at ${edge.toFixed(1)}`);
  // REPAIR: the first version checked the opposite ("his head stays above HUMANITY"), and that is what left a floating head
  // and hand on the last image. Now: once HUMANITY has rolled over him, no part of him is outside its outline.
  const s = MAN.scale, wx = px => AXIS + (px - MAN.anchor[0]) * s, wy = py => MAN.headTop + (py - MAN.anchor[1]) * s;
  const armAt = t => { const ks = MAN.arm.map(([c, a, d]) => [C[c], a, d || 0]); let a = ks[0][1]; for (const [c, v, d] of ks.slice(1)) { const x = clamp((t - (c - d / 2)) / Math.max(d, 1e-6)); a += (v - a) * ease(x); } return a; };
  const hand = a => { const [sx, sy] = MAN.shoulder; return [[440, 165], [515, 175], [490, 215]].map(([x, y]) => [sx + (x - sx) * Math.cos(a) - (y - sy) * Math.sin(a), sy + (x - sx) * Math.sin(a) + (y - sy) * Math.cos(a)]); };
  const edgeAt = x => { const T = HUMANITY_TOP; if (x <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (x <= T[i][0]) return T[i - 1][1] + (T[i][1] - T[i - 1][1]) * (x - T[i - 1][0]) / (T[i][0] - T[i - 1][0]); return T[T.length - 1][1]; };
  const lead = Hm.w - Hm.cx, s0 = C[Hm.lockAt] - Hm.travel;           // HUMANITY's leading (right) edge, world px right of its centre
  const leadX = t => { const p = smooth(clamp((t - s0) / Hm.travel)); return Hm.from[0] + (Hm.x - Hm.from[0]) * p + lead * K; };
  let tCov = null; for (let f = Math.floor(s0 * fps); f <= seg.frames; f++) { const t = f / fps, right = Math.max(wx(522), ...hand(armAt(t)).map(p => wx(p[0]))); if (leadX(t) > right + 6) { tCov = t; break; } }
  check('HUMANITY has rolled over all of him by 8.95 s (the critic watched from 8.9 s)', tCov !== null && tCov <= 8.95, `covered from ${tCov?.toFixed(3)} s (frame ${Math.round(tCov * fps)})`);
  const worst = []; for (let f = Math.round(tCov * fps); f < seg.frames; f++) { const t = f / fps, a = armAt(t), sway = 0.025 * 0.21 * MAN.h;   // ±sway at the head, px
    const pts = [[wx(104), wy(2)], [wx(194), wy(2)], [wx(150), wy(0)], ...hand(a).map(([x, y]) => [wx(x), wy(y)])];
    worst.push(Math.max(...pts.map(([x, y]) => Math.max(edgeAt(x - sway), edgeAt(x + sway)) + 2 - y))); }
  check('no part of him rises above HUMANITY\'s opaque top edge from then to the last frame (no floating head or hand)', Math.max(...worst) <= 0, `worst margin ${(-Math.max(...worst)).toFixed(1)} px below the edge`);
  check('his cut-off legs stay behind the apron', MAN.headTop + MAN.h * s > FLOOR + 20, `cut edge at ${(MAN.headTop + MAN.h * s).toFixed(0)}, floor ${FLOOR}`);
  { const PANEL = 609, bad = []; for (let f = Math.round(5.9 * fps); f <= Math.round(7.0 * fps); f++) { const c = camAt(f / fps), y = proj(c, [AXIS, FLOOR])[1]; if (y > PANEL) bad.push(f); }
    check('5.9–7.0 s: he (head to apron edge) is above the subtitle panel (top y 609)', !bad.length, bad.length ? 'frames ' + bad.join(',') : `apron edge at ≤ ${Math.max(...Array.from({ length: 27 }, (_, i) => proj(camAt(5.9 + i * 0.04), [AXIS, FLOOR])[1])).toFixed(0)} px`); }
  const lowB = Math.min(...HUMANITY_BOTTOM.map(p => p[1])); check('HUMANITY\'s opaque bottom reaches below the apron edge over his width (no sliver of him under it)', lowB > FLOOR, `lowest opaque bottom ${lowB}, apron edge ${FLOOR}`);
  const c = camAt(C.end), ring = [ARRIVAL.cx - ARRIVAL.r - 8, 0, ARRIVAL.cx + ARRIVAL.r + 8, H], pyr = boxOf([proj(c, tierPt(Hm, 0, 146)), proj(c, tierPt(Hm, Hm.w, 146)), proj(c, [AXIS, TIERS[0].y])]);
  check('the arriving rim stays off the pyramid', !inter(ring, pyr), `rim x ≤ ${ring[2].toFixed(0)}, pyramid x ≥ ${pyr[0].toFixed(0)}`); }

// 5 · the round: nothing scheduled after the last frame; the last spoken word is followed by the arrival
check('all cues and sounds inside the round', SOUND.every(s => C[s.at] + s.dt >= 0 && C[s.at] + s.dt + (s.dur || 0) <= seg.duration) && Object.values(C).every(v => v <= seg.duration));
{ const a0 = C[ARRIVAL.at] + ARRIVAL.dt, a1 = a0 + ARRIVAL.travel, k = SOUND.filter(x => x.kind === 'knock').map(x => C[x.at] + x.dt);
  check('the offscreen arrival enters by 9.3 s, after HUMANITY has locked over him', a0 <= 9.3 && a0 > C.tool, `enters ${a0.toFixed(2)} s, settles ${a1.toFixed(2)} s; lock ${C.tool.toFixed(2)} s`);
  check('a knock sounds inside the arrival window and by 9.3 s', k.some(x => x >= a0 - 0.02 && x <= Math.min(a1, 9.3)), `knocks at ${k.map(x => x.toFixed(2)).join(', ')} s`); }

const out = { film: seg.film, seg: seg.seg, fps, frames: seg.frames, duration: seg.duration, note: 'generated by check.mjs from plan.js + seg.json',
  cues: Object.fromEntries(Object.entries(C).map(([k, v]) => [k, { t: +v.toFixed(3), frame: Math.round(v * fps) }])),
  rails: locks.map(l => ({ ...l, t: +l.t.toFixed(3), start: +l.start.toFixed(3), frame: Math.round(l.t * fps) })),
  camera: cam.map(([t, v]) => ({ t: +t.toFixed(3), frame: Math.round(t * fps), cx: v[0], cy: v[1], z: v[2] })), moves,
  sound: SOUND.map(s => ({ ...s, t: +(C[s.at] + s.dt).toFixed(3) })), arrival: { ...ARRIVAL, t: +(C[ARRIVAL.at] + ARRIVAL.dt).toFixed(3) },
  checks: results };
fs.writeFileSync(path.join(DIR, 'animatic.json'), JSON.stringify(out, null, 1));
console.log(`${results.filter(r => r.ok).length}/${results.length} checks pass · animatic.json written`); process.exit(results.every(r => r.ok) ? 0 : 1);
