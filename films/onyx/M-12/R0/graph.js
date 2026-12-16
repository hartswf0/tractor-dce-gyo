// films/onyx/M-12/R0/graph.js — the depth scene graph and camera path of R0, as data plus the pure functions that project it.
// Shared by scene.js (drawing) and check.mjs (numerical invariants, camera export for the sound bed). No drawing here.
//
// Coordinates: page pixels of media/ch12_THE-BISHOP-vs-THE-FOREMAN/1.png (2881×1621). Every layer is a billboard at a depth z
// (page-pixel units, the two fighters' ground line z≈0, + is farther). A layer is sized so that from the REST camera
// (P0, D0, fz 1) it lands exactly where the page drew it: the page is the rest view of the scene, not a texture on a wall.
// Depth is not guessed per layer: it comes from where the thing touches the ground on the page (contactY) through one
// ground-plane model, zg(y). Things whose contact the page does not show are marked with an explicit reason.

export const S0 = 0.49, D0 = 1000, P0 = [1440.5, 808], YS = 1520, YH = 905, ZBACK = 4000, W = 1280, H = 720;
export const PANEL = [62, 56, 2819, 1560];                       // page 1's drawn panel
export const PLATE = { x0: -570, y0: 4, w: 4021, h: 1808 };       // plate.jpg in page px: the panel, its margins reflected outward (assets.json)
export const zg = y => (y <= YH + 1 ? ZBACK : Math.min(ZBACK, D0 * (YS - YH) / (y - YH) - D0));   // ground plane: contact row -> depth

// ---- the depth scene graph (plane depths, contact rows, dramaturgical function) ----
// fn: shield | reveal | lure | confine | distant witness  (§7 of the swarm: depth planes as dramaturgical functions)
export const LAYERS = {
  backdrop:        { src: 'plate', rows: [4, 1028], z: ZBACK, fn: 'distant witness', why: 'old city, towers, sky: above the horizon row 905 and the ground rows that zg puts at the cap' },
  ground:          { src: 'plate', rows: [1028, 1812], step: 12, fn: 'confine', why: 'one strip per 12 rows, each at zg(row): a tilted plane, so feet stay planted while the camera moves' },
  ibeam:           { src: 'ibeam.webp', contactY: 1040, fn: 'lure', why: 'steel column, base on the page at row 1040' },
  stub_column:     { src: 'stub_column.webp', contactY: 1340, fn: 'confine', why: 'broken drum behind the Bishop, base at 1340 (hidden by the caption on the page; extended, see assets.json)' },
  column:          { src: 'column.webp', contactY: 1545, fn: 'shield', why: 'big ruined column, plinth front edge at 1545' },
  slab:            { src: 'slab.webp', rowsDepth: { lift: 110, front: 1440 }, step: 8, fn: 'lure', why: 'a flat stone: sliced into rows, each at the depth of the ground under it (top surface lifted 110 rows, front face at 1440)' },
  stairs:          { src: 'stairs.webp', contactY: 1515, fn: 'confine', why: 'steel stair stringers, lowest beam at 1515' },
  bishop_front:    { src: 'bishop_front.webp', contactY: 1513, fn: 'reveal', why: 'feet at 1513' },
  foreman_front:   { src: 'foreman_front.webp', contactY: 1540, fn: 'reveal', why: 'boots at 1540' },
  bishop_profile:  { src: 'bishop_profile.webp', page: 6, z: -450, g: 1.0, anchor: [[440, 420], [1100, 520]], fn: 'shield',
                     why: 'page 6 profile, cut at the thigh by its panel: contact not on screen, so he is set 450 in front of the ground line (he has stepped toward us); at that depth g=1.0 keeps his world size within ~10% of his page-1 size; every shot that holds him keeps his cut edge below frame' },
  foreman_profile: { src: 'foreman_profile.webp', page: 6, contactY: 1540, g: 0.8, anchor: [[2300, 1540], [2090, 1540]], fn: 'reveal', why: 'page 6 profile, boots at the same ground row as his front view' },
  card_bishop:     { src: 'card_bishop.webp', z: -520, fn: 'shield', why: 'page 1 caption box used as a sign on a typographic plane in front of the world (stylistic exception, flagged)' },
  card_foreman:    { src: 'card_foreman.webp', z: -520, fn: 'shield', why: 'same, for the Foreman' },
};
for (const L of Object.values(LAYERS)) if (L.z == null && L.contactY != null) L.z = zg(L.contactY);
export const parallax = z => D0 / (D0 + z);                      // screen motion per unit of lateral camera motion, relative to the ground line

// a page point (X, Y) on a plane at depth z, seen by camera c = {px, py, D, fz}: screen x, y and screen px per page px
export function proj(X, Y, z, c) {
  const k = (D0 + z) / D0, d = c.D + z, s = S0 * D0 * c.fz / d;
  return { x: W / 2 + (P0[0] + (X - P0[0]) * k - c.px) * s, y: H / 2 + (P0[1] + (Y - P0[1]) * k - c.py) * s, s: s * k, d };
}
// inverse: the page point on plane z that camera c sees at screen (sx, sy)
export function unproj(sx, sy, z, c) {
  const k = (D0 + z) / D0, s = S0 * D0 * c.fz / (c.D + z);
  return [P0[0] + ((sx - W / 2) / s + c.px - P0[0]) / k, P0[1] + ((sy - H / 2) / s + c.py - P0[1]) / k];
}
// camera that puts page point (X, Y) of plane zf at screen centre from distance D with focal multiplier fz
export function lookAt(X, Y, zf, D, fz) { const k = (D0 + zf) / D0; return { px: P0[0] + (X - P0[0]) * k, py: P0[1] + (Y - P0[1]) * k, D, fz }; }

// thin-lens style circle of confusion (screen px) for a plane at z when focused at zF: the focus curve
export const coc = (z, c, zF) => Math.min(7, 3.2 * c.fz * Math.abs(1 - (c.D + zF) / (c.D + z)));

// ---- the camera path: keys at cue points of the voice (line index, fraction of that line), never typed seconds ----
// look: page point at screen centre, on plane zf; D: distance to the ground line; fz: focal multiplier; focus: depth in focus.
// cut: true = hard cut to this key (board treatment: cut on the line). [i, f] = line i, fraction f of it; [-2] just after the last word; [-3] the end.
export const CUES = {
  hold_end: [0, 0.046], push: [0, 0.03], city_old: [0, 0.16], alleys: [0, 0.24], boulevards: [0, 0.30], extensions: [0, 0.40],
  figures: [0, 0.47], site: [0, 0.60], ground: [0, 0.69], blocks: [0, 0.835], pillars: [0, 0.875], slabs: [0, 0.915], beams: [0, 0.955],
  bishop: [1, 0.0], bishop_named: [1, 0.043], solemn: [1, 0.082], velvet: [1, 0.164], antiquity: [1, 0.25], gesture: [1, 0.331],
  finger: [1, 0.38], baptize: [1, 0.44], tag1: [1, 0.447], tag2: [1, 0.478], tag3: [1, 0.508], other: [1, 0.561], foreman_named: [1, 0.592],
  restless: [1, 0.634], boots: [1, 0.712], pockets: [1, 0.773], slide_rules: [1, 0.812], glue_pots: [1, 0.86], diagrams: [1, 0.918],
  faceoff: [1, 0.945], windup: [1, 0.985], strike: [-2, 0.0], end: [-3, 0],
};
export function cueTime(seg, name) {
  const [i, f] = CUES[name];
  if (i === -2) return seg.lines[seg.lines.length - 1].t1 + 0.05;   // just after the last word
  if (i === -3) return seg.duration;
  const l = seg.lines.find(q => q.i === i); return l.t0 + f * (l.t1 - l.t0);
}
// how far beyond the old D the city shots sit: enough that every standing plane (nearest-to-far: column -39 ... stub column 414) is behind the lens
export const THROUGH = 650;
// a key past the standing planes with the same far-plane framing as (look, D, fz): the far plane's scale goes as fz / (D + ZBACK)
const past = (look, D, fz) => ({ look, D: D - THROUGH, fz: fz * (D - THROUGH + ZBACK) / (D + ZBACK) });
export function cameraKeys(seg) {
  const T = n => cueTime(seg, n), Z = LAYERS;
  const zb = Z.bishop_front.z, zf = Z.foreman_front.z;
  return [
    // the page, held whole (its lettering dissolves), then the push through its planes into the city
    { t: 0, look: [1440.5, 810.5, 0], D: 1000, fz: 0.9067, focus: 0 },                 // the whole page, its cream border included
    { t: 0.45, look: [1440.5, 810.5, 0], D: 1000, fz: 0.9067, focus: 0 },
    { t: T('hold_end') - 0.3, look: [1440.5, 808, 0], D: 1000, fz: 1, focus: 0, e: 'inOut' },   // into the panel
    { t: T('hold_end'), look: [1440.5, 808, 0], D: 1000, fz: 1, focus: 0 },
    // REPAIR (after independent critique): the city keys used to leave the camera at D 220-240, still in FRONT of the fighters' plane
    // (z 0..12) and the stub column (z 414). Re-framing the far city then needs thousands of units of lateral travel, which swept the
    // Bishop's mitre, the stub column and the column back across the lens at 3.3-3.6 s. past() puts the camera physically beyond every
    // standing plane for these shots (D - 650, so the stub column at 414 is behind it too) and rescales fz so the far plane is framed
    // exactly as before. Behind the camera, the near planes are culled by depth (proj().d < 30), so no lateral move can bring them back.
    { t: T('city_old'), ...past([1560, 760, 0], 230, 1.25), focus: ZBACK, e: 'inOut' },
    // "a sprawling labyrinth of twisting alleyways" — the old town, left
    { t: T('alleys'), ...past([780, 540, ZBACK], 220, 1.55), focus: ZBACK },
    // "modern boulevards" — the towers; "haphazard extensions" — scaffolds and steel, right
    { t: T('boulevards'), ...past([1430, 560, ZBACK], 220, 1.6), focus: ZBACK },
    { t: T('extensions'), ...past([2150, 660, ZBACK], 240, 1.6), focus: ZBACK },
    // "two figures stand amidst a dusty construction site" — back out through the planes; the men come in from the sides
    { t: T('figures') + 0.5, look: [1780, 820, 0], D: 640, fz: 1.15, focus: 300 },
    { t: T('site'), look: [1440, 860, 0], D: 1000, fz: 1.08, focus: 0, e: 'inOut' },
    // "The ground is littered with building stones:" — down to the ground, left
    { t: T('ground'), look: [1440, 900, 0], D: 960, fz: 1.08, focus: 0 },
    { t: T('blocks'), look: [430, 1110, 0], D: 640, fz: 1, focus: 300, e: 'inOut' },
    // "blocks, pillars, slabs, and beams." — a low lateral glide past the six planes, left to right
    { t: T('pillars'), look: [560, 1080, 0], D: 640, fz: 1, focus: 300, e: 'lin' },
    { t: T('slabs'), look: [1440, 1150, 0], D: 600, fz: 1, focus: 300, e: 'lin' },
    { t: T('beams'), look: [2300, 1060, 0], D: 640, fz: 1, focus: 300, e: 'lin' },
    { t: T('bishop') - 0.001, look: [2620, 1000, 0], D: 660, fz: 1, focus: 300, e: 'out' },
    // CUT "One figure is THE BISHOP" — found behind his name: the near card slides off faster than he does
    { t: T('bishop'), look: [560, 860, zb], D: 760, fz: 1, focus: zb, cut: true },
    { t: T('bishop_named') + 0.35, look: [960, 860, zb], D: 720, fz: 1, focus: zb, e: 'out' },
    // "a man of solemn demeanor" — in on the face
    { t: T('solemn') + 0.2, look: [990, 790, zb], D: 470, fz: 1, focus: zb, e: 'inOut' },
    // "robed in the heavy velvet of classical antiquity" — down the robe to the hem
    { t: T('velvet') + 0.1, look: [975, 800, zb], D: 450, fz: 1, focus: zb },
    { t: T('gesture') - 0.05, look: [880, 1180, zb], D: 560, fz: 1, focus: zb, e: 'inOut' },
    // CUT "He gestures with a pointed finger" — the profile (page 6), in front of the world, pointing into it
    { t: T('gesture'), look: [1380, 900, 0], D: 880, fz: 1, focus: -450, cut: true },
    { t: T('finger') + 0.25, look: [1420, 920, 0], D: 820, fz: 1, focus: -450, e: 'out' },          // the finger lands: a short push
    { t: T('baptize') + 0.2, look: [1470, 960, 0], D: 830, fz: 1, focus: -450, e: 'inOut' },
    // "as if baptizing the world with nouns." — follow the finger: slab, beam, city get their names
    { t: T('other') - 0.05, look: [1660, 960, 0], D: 860, fz: 1, focus: 600, e: 'inOut' },
    // CUT "The other is THE FOREMAN" — found behind his name, as the Bishop was
    { t: T('other'), look: [1700, 900, zf], D: 760, fz: 1, focus: zf, cut: true },
    { t: T('foreman_named') + 0.4, look: [2090, 900, zf], D: 740, fz: 1, focus: zf, e: 'out' },
    // "a restless pragmatic figure in work boots"
    { t: T('restless') + 0.6, look: [2090, 960, zf], D: 700, fz: 1, focus: zf },
    { t: T('boots') + 0.3, look: [2080, 1320, zf], D: 540, fz: 1, focus: zf, e: 'inOut' },
    // "his pockets bristling with slide rules, glue pots, and crumpled diagrams"
    { t: T('pockets') + 0.25, look: [2060, 960, zf], D: 470, fz: 1, focus: zf, e: 'inOut' },
    { t: T('slide_rules') + 0.15, look: [2230, 1060, zf], D: 380, fz: 1, focus: zf, e: 'inOut' },
    { t: T('glue_pots') + 0.15, look: [2010, 1030, zf], D: 380, fz: 1, focus: zf, e: 'inOut' },
    { t: T('diagrams') + 0.15, look: [2120, 900, zf], D: 360, fz: 1, focus: zf, e: 'inOut' },
    // CUT the face-off: both profiles, reference and use, the slab between them
    { t: T('faceoff'), look: [1560, 900, 0], D: 860, fz: 1, focus: -450, cut: true },
    { t: T('windup') - 0.1, look: [1580, 910, 0], D: 830, fz: 1, focus: 0, e: 'inOut' },     // focus passes from the pointing man to the working one
    { t: T('end'), look: [1600, 920, 0], D: 800, fz: 1, focus: 0, e: 'lin' },
  ];
}
const EASE = { lin: x => x, out: x => 1 - Math.pow(1 - x, 3), inOut: x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2, sine: x => .5 - .5 * Math.cos(Math.PI * x) };
export function camera(keys, t) {
  const K = keys.map(k => ({ ...k, ...lookAt(k.look[0], k.look[1], k.look[2], k.D, k.fz) }));
  if (t <= K[0].t) return { ...K[0], zF: K[0].focus };
  let i = 1; while (i < K.length - 1 && K[i].t <= t) i++;
  const a = K[i - 1], b = K[i]; if (t >= b.t) return { ...b, zF: b.focus };
  if (b.cut) return { ...a, zF: a.focus };
  const x = (EASE[b.e || 'sine'])((t - a.t) / (b.t - a.t)), L = (p, q) => p + (q - p) * x;
  // move in inverse distance so dolly speed feels even; focus in inverse depth (a focus pull). A move that passes through the
  // fighters' ground line (one key at D <= 0) cannot use 1/D (it would cross infinity), so it moves in inverse distance to the far plane.
  const r = Math.min(a.D, b.D) <= 0 ? ZBACK : 0;
  const D = 1 / L(1 / (a.D + r), 1 / (b.D + r)) - r, zF = 1 / L(1 / (a.D + a.focus), 1 / (b.D + b.focus)) - D;
  return { px: L(a.px, b.px), py: L(a.py, b.py), D, fz: L(a.fz, b.fz), zF, shot: a.shot };
}
