// M-34 R0 "Bell: the bank of the Rhine" — SCION 77 Baraka, contemplative counterpoint across scales.
// Six held shots, every archive shot at its source speed and in source order. The voice is the clock: cuts fall in the
// narrator's own pauses, found from the loudness envelope in setup(), so a re-voiced line moves the cuts with it.
// Working objects (named in RUN.md): SHOTS (observed action intervals + framing/horizon + scale + movement density),
// PAIRS (comparison pairs with their documented differences), sourceTime() (the protected-speed rule),
// narratorPauses() (duration annotations from the voice), drawShot(), drawMeasure() (the drawn blueprint laid over the river).
// The score is not drawn here: score.json + score.py hold its phrases, entry and exit points (see RUN.md).

// ── Observed intervals. clip = assets folder; src0 = second inside the fetched frames where the shot starts.
// scale: the scale the shot works at; horizon: where the horizon/waterline sits on screen (0..1 of height);
// density: a hand annotation of how much moves in the frame (0 still … 1 busy), checked by watching the frames.
export const SHOTS = [
  { id: 'A', clip: 'river_mist',   src0: 0.0, kind: 'archive', scale: 'environmental', horizon: .52, density: .15,
    frame: { cx: .5, cy: .5, z0: 1.00, z1: 1.03 }, words: 'In a forest near the Rhine river, the air is thick with the smell of pine',
    tag: 'ARCHIVE · Winter River 1 · 2006 · stand-in, not the Rhine' },
  { id: 'B', clip: 'wires',        src0: 0.0, kind: 'archive', scale: 'human-made',    horizon: null, density: .3,
    grade: 'brightness(1.28) contrast(1.08)', frame: { cx: .5, cy: .5, z0: 1.00, z1: 1.00 }, words: 'and the hum of high-voltage wires',
    tag: 'ARCHIVE · Singing Wires · 1951' },
  { id: 'C', clip: 'bank_reeds',   src0: 0.0, kind: 'archive', scale: 'environmental', horizon: .55, density: .55,
    frame: { cx: .5, cy: .5, z0: 1.04, z1: 1.04 }, words: 'Two figures stand on the bank. One is The Engineer',   // 1.04: crops the source's own 12-px side bars
    tag: 'ARCHIVE · Parker River National Wildlife Refuge · 2006 · the bank, empty' },
  { id: 'D', clip: 'pylon',        src0: 0.3, kind: 'archive', scale: 'human-made',    horizon: .78, density: .35,
    frame: { cx: .5, cy: .42, z0: 1.00, z1: 1.00 }, words: '(representing Instrumental, Modern Technology)',
    tag: 'ARCHIVE · Singing Wires · 1951' },
  { id: 'E', img: 'blueprint',                kind: 'drawn',   scale: 'paper',         horizon: .27, density: .2,
    frame: { px0: 0, px1: 1, cy: .40, z0: 1.14, z1: 1.22 },   // px: 0 = plate's left edge in frame … 1 = its right edge words: 'He wears a hard hat and holds a blueprint of a hydroelectric dam.',
    tag: 'DRAWN · this film’s page 10, lettering re-set · not a real plan' },
  { id: 'F', clip: 'river_return', src0: 0.0, kind: 'archive+drawn', scale: 'environmental under measure', horizon: .5, density: .25,
    frame: { cx: .5, cy: .5, z0: 1.00, z1: 1.02 }, words: 'He sees the river as a source of energy potential.',
    tag: 'ARCHIVE · Winter River 2 · 2006 · with the page-10 drawing laid over it' },
];
// ── Comparison pairs: what looks alike, and what the cut must not erase.
export const PAIRS = [
  { a: 'B', b: 'C', affinity: 'thin dark lines crossing a pale sky', difference: 'the wires hang still and carry load; the reeds move because the wind moves them. Neither causes the other.' },
  { a: 'A', b: 'F', affinity: 'a river under bare trees in mist', difference: 'two different archive rivers (separate 2006 records), neither the Rhine; in F a drawing that is not in the water is laid over it.' },
  { a: 'C', b: 'D', affinity: 'an upright thing standing in open land', difference: 'reeds grow there; the pylon was put there. The bank stays empty: no figure is shown standing on it.' },
];

let clips = {}, blueprint, lines, cuts = [];
// The narrator's pauses (≥ 0.2 s under 8% loudness), from the voice envelope: the duration annotations the cuts obey.
export function narratorPauses(api) {
  const e = api.seg.env.NARRATOR, out = []; let run = null;
  for (let i = 0; i <= e.length; i++) { const v = i < e.length ? e[i] : 0;
    if (v < .08) { if (run === null) run = i; } else { if (run !== null && i - run >= 5) out.push([run / api.fps, i / api.fps]); run = null; } }
  return out.filter(p => p[0] > .1);     // not the lead-in silence
}
export async function setup(api) {
  for (const s of SHOTS) if (s.clip && !clips[s.clip]) clips[s.clip] = await api.clip('assets/' + s.clip);
  // both made by build_plate.py from page 10 with its pseudo-lettering painted out and real words set (repair, see RUN.md)
  blueprint = await api.img('assets/blueprint.jpg'); lines = await api.img('assets/blueprint_lines.png');
  // pauses of 0.2 s or more: 0 after "river", 1 after "pine", 2 after "wires", 3 after "bank", 4 after "Engineer",
  // 5 after "Technology)", 6 after "dam" (the breath after "Instrumental," is shorter). Cuts sit in the middle of 1, 2, 4, 5, 6.
  const p = narratorPauses(api), mid = k => p[k] ? (p[k][0] + p[k][1]) / 2 : null;
  const fall = [4.58, 6.73, 10.33, 13.52, 17.9];         // only if a pause is not found
  const b = [1, 2, 4, 5, 6].map((k, i) => mid(k) ?? fall[i]);
  cuts = [0, ...b.map(x => Math.round(x * api.fps) / api.fps), api.dur];
  SHOTS.forEach((s, i) => { s.t0 = cuts[i]; s.t1 = cuts[i + 1]; });
  phraseCards(api, p);
}
// Subtitle cards that change on the cuts. The house chunker splits a line by length, which put "and the" at the end of a card
// and showed "He sees the river" over the blueprint. Here every word gets an estimated time (speaking rate taken as even
// across the line's voiced stretches between pauses) and a line breaks into cards at the cut times. The house renderer
// (api.subtitles) draws them unchanged: we only hand it the cards (l._c) it would otherwise compute.
function phraseCards(api, p) {
  for (const l of api.seg.lines) {
    const gaps = p.filter(g => g[0] > l.t0 && g[1] < l.t1), voiced = []; let a = l.t0;
    for (const g of gaps) { voiced.push([a, g[0]]); a = g[1]; } voiced.push([a, l.t1]);
    const total = voiced.reduce((s, v) => s + v[1] - v[0], 0), words = l.text.split(/\s+/), chars = words.map(w => w.length + 1), sum = chars.reduce((x, y) => x + y, 0);
    let acc = 0; const at = words.map((w, i) => { let x = acc / sum * total; acc += chars[i];
      for (const v of voiced) { if (x <= v[1] - v[0] + 1e-6) return v[0] + x; x -= v[1] - v[0]; } return l.t1; });
    // a break before word k is natural if word k-1 ends a clause or word k opens a parenthesis; snap to one within 3 words
    const natural = k => /[.,;:)]["”’]?$/.test(words[k - 1]) || /^\(/.test(words[k]);
    const breaks = cuts.filter(c => c > l.t0 && c < l.t1).map(c => { let k = at.findIndex(x => x >= c); if (k < 1) return null;
      for (let d = 0; d <= 3; d++) for (const j of [k - d, k + d]) if (j >= 1 && j < words.length && natural(j)) return [j, c]; return [k, c]; }).filter(Boolean);
    const cards = []; let i0 = 0, t0 = l.t0;
    for (const [k, c] of breaks) { cards.push({ text: words.slice(i0, k).join(' '), t0, t1: c }); i0 = k; t0 = c; }
    cards.push({ text: words.slice(i0).join(' '), t0, t1: l.t1 });
    l._c = cards.filter(c => c.text); l._m = 84;
  }
}
// The protected-speed rule: an archive shot shows source second (src0 + time since the cut), nothing else. No ramps, no loops.
export function sourceTime(s, t) { return s.src0 + (t - s.t0); }
const shotAt = t => SHOTS.find(s => t >= s.t0 && t < s.t1) || SHOTS[SHOTS.length - 1];

function drawShot(ctx, s, t, api) {
  const u = api.clamp((t - s.t0) / (s.t1 - s.t0)), f = s.frame;
  if (s.clip) {
    const c = clips[s.clip], im = c.at(sourceTime(s, t), false);
    if (s.grade) ctx.filter = s.grade;                     // a recorded tonal lift (B only): the 1951 print is dim; no time change
    api.cover(ctx, im, 0, 0, api.W, api.H, { zoom: api.lerp(f.z0, f.z1, u), cx: f.cx, cy: f.cy });
    ctx.filter = 'none';
  } else {                                // the drawn page: a slow read along the dam crest, left to right
    // Repair: the first build panned the focus cx .22→.78 with a cubic ease, but cover() clamps the crop to the plate, so the
    // focus only moved the picture between cx ≈ .44 and .56 — two still holds and a 0.4 s jump at 15.5 s. The pan now runs
    // over exactly the reachable range, on a sine ease, so the plate moves for the whole shot.
    const z = api.lerp(f.z0, f.z1, u), sc = Math.max(api.W / blueprint.width, api.H / blueprint.height) * z, half = api.W / sc / 2 / blueprint.width;
    const k = .5 - .5 * Math.cos(Math.PI * api.lerp(f.px0, f.px1, u));
    ctx.fillStyle = '#f3f1ec'; ctx.fillRect(0, 0, api.W, api.H);
    api.cover(ctx, blueprint, 0, 0, api.W, api.H, { zoom: z, cx: api.lerp(half, 1 - half, k), cy: f.cy });
  }
}
// The engineer's way of seeing, laid over the river: page-10 line art wiped on from the left as he "sees the river",
// the formula for hydro power arriving on "energy potential". The water keeps moving underneath at source speed.
function drawMeasure(ctx, s, t, api) {
  const l = api.lineAt(1); if (!l) return;
  const sees = l.t1 - 2.6, wipe = api.span(t, sees, sees + 1.5, api.ease.inOut), num = api.span(t, l.t1 - 1.0, l.t1 - 0.4, api.ease.out);
  if (wipe <= 0) return;
  const w = 1100, h = w * lines.height / lines.width, x = 90, y = 56;   // ends above the subtitle band
  ctx.save(); ctx.beginPath(); ctx.rect(x, 0, w * wipe, api.H); ctx.clip();
  ctx.globalAlpha = .78; ctx.drawImage(lines, x, y, w, h); ctx.restore();
  if (num > 0) {
    api.text(ctx, 'P = ρ · g · Q · H', 1170, 100, { font: 'JetBrains Mono', size: 30, weight: 700, color: '#ff6b35', align: 'right', alpha: num, stroke: 'rgba(0,0,0,.55)', strokeW: 5 });
  }
}
function drawTag(ctx, s, t, api) {   // source identity on screen: archive, drawn, or drawn over archive
  const a = api.pulse(t, s.t0 + .35, s.t1 - .15, .3) * .62; if (a <= 0) return;
  api.text(ctx, s.tag, 22, 30, { font: 'JetBrains Mono', size: 13, color: s.kind === 'drawn' ? '#5a4a3a' : '#e8e2d6', alpha: a, stroke: s.kind === 'drawn' ? null : 'rgba(0,0,0,.6)', strokeW: 3 });
}
export function draw(ctx, t, api) {
  const s = shotAt(t);
  drawShot(ctx, s, t, api);
  if (s.id === 'F') drawMeasure(ctx, s, t, api);
  if (s.kind !== 'drawn') api.vignette(ctx, .35);
  drawTag(ctx, s, t, api);
}
