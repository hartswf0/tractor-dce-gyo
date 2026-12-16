// plan.js — M-33 R1 "We are birthing a god" · SCION 89 (Wes Anderson / Robert Yeoman — Geometry That Times an Encounter).
// The animatic as data. Everything the scene moves is written here as inspectable coordinates and times, so that
// check.mjs can validate it without a browser and an editor can change the staging without touching the drawing code.
//
// WORLD space = the final frontal wide (camera z = 1). Page 4 pixels map into it at scale K, every tier centred on the AXIS.
// Times are not typed as seconds: each cue is a fraction of the spoken line it belongs to (seg.json line i=3, 1.52–9.38 s),
// so a re-voiced line moves its cues with it. The fractions were read off the voice's 10 ms loudness profile
// (sentence gaps at 2.48, 3.55, 4.73, 6.46, 8.16 s and the dip before "tool" at 9.0 s); there was no word aligner.

export const AXIS = 640;                  // the vertical line he stands on and the pyramid is built on
export const K = 0.6;                     // page-4 pixels → world pixels
export const TOP = 26;                    // world y of the apex tip
export const FLOOR = 513;                 // world y of the apron edge (the stage front he stands behind). REPAIR: was 518 (HUMANITY's
                                          //   bottom at the axis); its opaque bottom over his width is 514.2–517.6, so a 1–3 px sliver
                                          //   of him showed under it. Now the apron starts above HUMANITY's lowest opaque row (HUMANITY_BOTTOM).
const Y = py => TOP + (py - 255) * K;     // page y → world y

// Spoken-line cues: [line index, fraction of that line]. Line 2 = "Behold." Line 3 = the rest.
export const CUE = {
  behold:      [2, 0.00],   // "Behold."
  birthing:    [3, 0.00],   // "We are birthing a god."
  god:         [3, 0.110],  //   "...god" (ends ≈ 2.47 s)
  smarter:     [3, 0.134],  // "It will be smarter than us."
  us1:         [3, 0.250],  //   "...us" (≈ 3.48 s)
  faster:      [3, 0.290],  // "It will be faster than us." ("faster" ≈ 3.8 s)
  align:       [3, 0.425],  // "We must align it with 'Human Values.'"
  values:      [3, 0.610],  //   "...Values" (≈ 6.3 s)
  serves:      [3, 0.683],  // "We must make sure it serves us."
  servesUs:    [3, 0.835],  //   "...serves us" (ends ≈ 8.15 s)
  ultimate:    [3, 0.860],  // "It is the ultimate tool."
  tool:        [3, 0.962],  //   "tool" (onset ≈ 9.05 s)
};

// The tiers, cut from page 4 (assets.json has each figure_box). cx = the tier's own centre column in its PNG,
// level = rotation that levels the page's drawn perspective, from = where the rail move starts (world x of the centre),
// lockAt = the cue where it locks into its slot, travel = seconds of rail travel before the lock.
// The schedule the eye learns: god lowered from above, then alternating rails — left, right, left.
export const TIERS = [
  { id: 'apex',     file: 'assets/t0_apex.png',     page: [1651, 255],  w: 500, h: 430, cx: 242, level: 0,      rail: 'flies', from: [AXIS, -560], lockAt: 'god',   travel: 0.95, slot: 0 },
  { id: 'values',   file: 'assets/t1_values.png',   page: [1581, 670],  w: 668, h: 148, cx: 330, level: 0.012,  rail: 'left',  from: [-420, 0],   lockAt: 'values', travel: 0.85, slot: 1 },
  { id: 'control',  file: 'assets/t2_control.png',  page: [1515, 811],  w: 834, h: 157, cx: 404, level: -0.035, rail: 'right', from: [1700, 0],   lockAt: 'servesUs', travel: 0.85, slot: 2 },
  { id: 'humanity', file: 'assets/t3_humanity.png', page: [1456, 930],  w: 930, h: 191, cx: 465, level: -0.060, rail: 'left',  from: [-520, 0],   lockAt: 'tool',  travel: 0.72, slot: 3 },
];
for (const T of TIERS) { T.x = AXIS; T.y = Y(T.page[1]); T.top = T.y; T.bottom = T.y + T.h * K; }   // locked position: centre x, top y

// The title placard hangs from two cables and is registered to the apex (same page offset), so it travels with it.
export const PLACARD = { file: 'assets/placard.png', page: [1395, 462], w: 1140, h: 156, apexPage: [1651 + 242, 255] };

// Label boxes in each tier PNG's own pixels — what must stay readable at the frame where it matters.
export const LABELS = {
  values:   [250, 20, 430, 120],
  control:  [185, 50, 635, 94],
  humanity: [300, 30, 570, 132],
  tool:     [304, 89, 560, 132],      // "(RESOURCE/TOOL)" — the word that lands on him
  toolTilt: 0.045,                    // the page's lettering slopes ≈ 2.6° in this tier
};

// The puppet: page 4, cut whole (man.png, 525×748, figure_box 1039,630 → 1564,1378), split in the scene into body and arm.
// Pivot = the point of the PNG that sits on the axis. REPAIR (after the independent critique): he is sized and placed so
// that ALL of him that shows above the apron lies inside HUMANITY's outline. The first version scaled him (0.26, head at
// 421) so that "only his head and raised hand stay above HUMANITY", which left a floating head and hand on the last image.
// Now the base tier swallows him whole: headTop sits below HUMANITY's measured top edge over his width (HUMANITY_TOP),
// and no arm pose after the tier starts to arrive lifts the hand out of it. check.mjs and a pixel test verify this.
export const MAN = {
  file: 'assets/man.png', w: 525, h: 748, scale: 0.21,
  anchor: [150, 0],               // PNG point placed at (AXIS, headTop): the top of his head, on the axis
  headTop: 455,                   // world y of the top of his head: below HUMANITY's opaque top edge (≤ 450.9 over his width)
  shoulder: [255, 222],           // arm pivot in PNG px
  armCut: [[236, 140], [262, 330]], // the line that separates arm (right of it) from body
  jaw: { x0: 140, y0: 110, x1: 196, y1: 137 },
  // arm angle (radians, about the shoulder; 0 = as drawn on the page, presenting) keyed to cues. The first version started
  // at 0.95 (lowered), a pose the rigid cut cannot make: its shoulder overlap stuck out behind him (0.0–0.4 s). It now starts
  // half-lowered and never goes past 0.3. After 'ultimate' the hand stays low, presenting the tier that is arriving.
  arm: [['start', 0.3], ['behold', -0.05, 0.35], ['god', -0.62, 0.5], ['align', -0.1, 0.5], ['serves', -0.18, 0.4], ['ultimate', 0.12, 0.3]],
};
// HUMANITY's top edge in world y, measured from the alpha of t3_humanity.png (first fully opaque row, alpha ≥ 250, per column, through K and
// level, at the locked position): [world x, world y]. The puppet must stay below this line once the tier is over him.
// and its opaque bottom edge over his width, measured the same way (last row with alpha ≥ 250): the apron must start above it.
export const HUMANITY_BOTTOM = [[595, 514.2], [607, 514.7], [619, 514.6], [631, 515.1], [643, 515.6], [655, 516.0], [667, 515.9], [679, 515.8], [691, 516.3], [703, 516.2], [715, 516.6], [728, 517.1], [740, 517.6]];
export const HUMANITY_TOP = [[579, 450.9], [603, 450.6], [627, 450.4], [651, 450.2], [675, 449.9], [699, 449.1], [723, 448.8], [747, 448.6]];

// Camera: centre (world) and zoom, as pan-stops. Each move is [cue or 'start', offset s, [cx, cy, z], hold-to-next].
// Every move reveals one new relation: up to the god arriving over him; back to show the empty schedule between them;
// down one slot per tier as it locks; down to him as the last tier passes in front; back to the whole pyramid.
export const CAMERA = [
  ['start',    0.00, [AXIS, 462, 2.90]],   // frontal medium: him, on the axis, in the empty base slot
  ['birthing', -0.10, [AXIS, 462, 2.90]],
  ['god',      0.00, [AXIS, 178, 1.55]],   // tilt up the axis: the apex lowering above him (arrives with "god")
  ['smarter',  0.10, [AXIS, 178, 1.55]],
  ['us1',      0.05, [AXIS, 306, 1.08]],   // pull back: god above, him below, three empty slots between ("than us")
  ['align',    0.10, [AXIS, 306, 1.08]],
  ['align',    1.20, [AXIS, 372, 1.60]],   // pan-stop 1: the HUMAN VALUES slot, its tier arriving from the left, with him
                                           //   below it and above the subtitle panel (REPAIR: was [AXIS, 318, 1.80], which put
                                           //   the panel over his torso 5.9–7.0 s)
  ['serves',  -0.05, [AXIS, 372, 1.60]],
  ['serves',   0.55, [AXIS, 440, 2.00]],   // pan-stop 2: CONTROL and the base slot, and him between them
  ['tool',     0.12, [AXIS, 440, 2.00]],   //   held: CONTROL locks from the right, HUMANITY rolls in from the left over him
  ['tool',     0.62, [AXIS, 285, 1.15]],   // back to the frontal wide: the completed pyramid with him inside its base
];

// Sound cues written into round.wav by sound.py (newly composed, synthetic; the voice is untouched).
export const SOUND = [
  { at: 'god', dt: -0.95, kind: 'winch', dur: 0.95 },          // exactly the apex's travel on the flies
  { at: 'god', dt: 0.00, kind: 'lock', gain: 0.9 },
  { at: 'values', dt: -0.85, kind: 'rail', dur: 0.85 },
  { at: 'values', dt: 0.00, kind: 'lock', gain: 0.8 },
  { at: 'servesUs', dt: -0.85, kind: 'rail', dur: 0.85 },
  { at: 'servesUs', dt: 0.00, kind: 'lock', gain: 0.8 },
  { at: 'tool', dt: -0.72, kind: 'rail', dur: 0.72 },
  { at: 'tool', dt: 0.00, kind: 'lock', gain: 1.15, low: true },
  // offscreen: two knocks on metal as her circle enters (R2 opens on a stone set on a rack). REPAIR: keyed to the lock on
  // "tool", not to the end of the round. They were at 9.68/9.82 s and too quiet to carry the arrival.
  { at: 'tool', dt: 0.12, kind: 'knock', gain: 1.0 },
  { at: 'tool', dt: 0.30, kind: 'knock', gain: 0.8 },
];
// The offscreen arrival: her circle enters from the left, out of the symmetry, as the base locks over him. REPAIR: it
// started at end − 0.42 s (9.66 s) and was a bare rim over the side bar; now it enters with the first knock (9.20 s),
// settles by 9.65 s, and is a tinted disc whose rim stops well clear of the pyramid.
export const ARRIVAL = { at: 'tool', dt: 0.12, travel: 0.45, colour: '#ffb347', cx: -170, cy: 330, r: 400 };

export function cueTime(seg, name) {
  if (name === 'start') return 0;
  if (name === 'end') return seg.duration;
  const [i, f] = CUE[name]; const l = seg.lines.find(l => l.i === i); return l.t0 + f * (l.t1 - l.t0);
}
