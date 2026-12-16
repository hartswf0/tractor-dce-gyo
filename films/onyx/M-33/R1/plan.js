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
export const FLOOR = 518;                 // world y of the apron edge (the stage front he stands behind; = HUMANITY's bottom)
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
// Pivot = the point of the PNG that sits on the axis at FLOOR-relative height; he is scaled so that his head clears the
// CONTROL label and only his head and raised hand stay above HUMANITY once it has passed in front of him.
export const MAN = {
  file: 'assets/man.png', w: 525, h: 748, scale: 0.26,
  anchor: [150, 0],               // PNG point placed at (AXIS, headTop): the top of his head, on the axis
  headTop: 421,                   // world y of the top of his head (CONTROL's lettering ends at 416.4 above it)
  shoulder: [255, 222],           // arm pivot in PNG px
  armCut: [[236, 140], [262, 330]], // the line that separates arm (right of it) from body
  jaw: { x0: 140, y0: 110, x1: 196, y1: 137 },
  // arm angle (radians, about the shoulder; 0 = as drawn on the page, presenting) keyed to cues
  arm: [['start', 0.95], ['behold', -0.05, 0.35], ['god', -0.62, 0.5], ['align', -0.1, 0.5], ['serves', -0.18, 0.4], ['ultimate', 0.05, 0.3], ['tool', -0.78, 0.28]],
};

// Camera: centre (world) and zoom, as pan-stops. Each move is [cue or 'start', offset s, [cx, cy, z], hold-to-next].
// Every move reveals one new relation: up to the god arriving over him; back to show the empty schedule between them;
// down one slot per tier as it locks; down to him as the last tier passes in front; back to the whole pyramid.
export const CAMERA = [
  ['start',    0.00, [AXIS, 455, 2.60]],   // frontal medium: him, on the axis, the empty base slot behind
  ['birthing', -0.10, [AXIS, 455, 2.60]],
  ['god',      0.00, [AXIS, 178, 1.55]],   // tilt up the axis: the apex lowering above him (arrives with "god")
  ['smarter',  0.10, [AXIS, 178, 1.55]],
  ['us1',      0.05, [AXIS, 300, 1.08]],   // pull back: god above, him below, three empty slots between ("than us")
  ['align',    0.10, [AXIS, 300, 1.08]],
  ['align',    1.20, [AXIS, 318, 1.80]],   // pan-stop 1: the HUMAN VALUES slot, its tier arriving on the rail from the left
  ['serves',  -0.05, [AXIS, 318, 1.80]],
  ['serves',   0.55, [AXIS, 420, 1.80]],   // pan-stop 2: CONTROL and the base slot, and him between them
  ['tool',     0.12, [AXIS, 420, 1.80]],   //   held: CONTROL locks from the right, HUMANITY passes in front of him from the left
  ['tool',     0.62, [AXIS, 285, 1.15]],   // back to the frontal wide: the completed pyramid, him inside its base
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
  { at: 'end', dt: -0.40, kind: 'knock', gain: 0.9 },     // offscreen: a stone set down on a metal rack (R2 is "The stone on the rack")
  { at: 'end', dt: -0.26, kind: 'knock', gain: 0.6 },
];
// The offscreen arrival: her circle's rim enters from the left after the last word, out of the symmetry.
export const ARRIVAL = { at: 'end', dt: -0.42, travel: 0.34, colour: '#ffb347', cx: -250, cy: 330, r: 400 };

export function cueTime(seg, name) {
  if (name === 'start') return 0;
  if (name === 'end') return seg.duration;
  const [i, f] = CUE[name]; const l = seg.lines.find(l => l.i === i); return l.t0 + f * (l.t1 - l.t0);
}
