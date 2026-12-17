// primitive-ports.mjs — THE ONE TABLE.
// The only place where a file name decides anything. A primitive name is material evidence:
// the LDraw library draws every stud with stud*.dat, every pin with connect*.dat, and so on.
// Each row gives the port a primitive carries, in the primitive's own frame.
//   pt   point port: position p, outward normal n (the direction the feature leaves the part)
//   open bore opening: position p, outward normal n; two openings back to back share one bore
//   seg  line feature from a to b (unit-length primitives are scaled by the referring line)
// Local frames were measured from the primitive geometry (see LINEAGE.md) — not guessed.

export const TYPES = ['stud', 'socket', 'tube', 'bar', 'barhole', 'clip', 'pin', 'pinhole', 'axle', 'axlehole'];
// gender and section of each type: the candidate minimal property set of the material
export const TYPE_INFO = {
  stud:     { gender: 'M', section: 'r6', mates: ['socket', 'tube', 'pinhole'], note: 'cylinder r6 h4' },
  socket:   { gender: 'F', section: 'r6', mates: ['stud'], note: 'DERIVED: stud-sized void in the underside gripped by walls, tubes, bars' },
  tube:     { gender: 'F', section: 'r6', mates: ['stud'], note: 'open underside tube r8/r6; a stud seats inside it, half a pitch off the socket lattice' },
  bar:      { gender: 'M', section: 'r4', mates: ['barhole', 'clip'], note: 'cylinder r4: handle, or the solid underside stub of 1 x N parts' },
  barhole:  { gender: 'F', section: 'r4', mates: ['bar'], note: 'hole r4 in an open stud' },
  clip:     { gender: 'F', section: 'r4', mates: ['bar'], note: 'lateral grip on a bar, 8 long' },
  pin:      { gender: 'M', section: 'r6', mates: ['pinhole'], note: 'Technic pin end, 20 (or 10, 40) long, collar or friction ribs' },
  pinhole:  { gender: 'F', section: 'r6', mates: ['pin', 'stud'], note: 'bore r6, counterbore r8' },
  axle:     { gender: 'M', section: 'x', mates: ['axlehole'], note: 'cross section, slides' },
  axlehole: { gender: 'F', section: 'x', mates: ['axle'], note: 'cross bore' },
};

const UP = [0, -1, 0];
const O = [0, 0, 0];
const T = {};
const add = (names, spec) => { for (const n of names.split(/\s+/)) if (n) (T[n + '.dat'] ||= []).push(spec); };

// --- studs: y in [-4,0], r 6, leave the part along local -Y
add(`stud studa stud10 stud13 stud15 stud26 studel studh studhl studhr studp01 studline
     stud-logo stud-logo2 stud-logo3 stud-logo4 stud-logo5`, { k: 'pt', t: 'stud', p: O, n: UP });
// open studs: a stud, and a bar hole r4 entered from the top
add(`stud2 stud2a stud6 stud6a stud9 stud17 stud17a
     stud2-logo stud2-logo2 stud2-logo3 stud2-logo4 stud2-logo5`, { k: 'pt', t: 'stud', p: O, n: UP });
add(`stud2 stud2a stud6 stud6a stud9 stud17 stud17a
     stud2-logo stud2-logo2 stud2-logo3 stud2-logo4 stud2-logo5`, { k: 'pt', t: 'barhole', p: [0, -4, 0], n: UP });
// --- underside tubes: y in [-4,0] local, open at local y=-4 (the referring line flips and stretches them)
add(`stud4 stud4a stud4o stud4od stud4oda stud4h stud4f1n stud4f1s stud4f1w stud4f2n stud4f2s stud4f2w
     stud4f3n stud4f3s stud4f4n stud4f4s stud4f5n stud16 stud16a stud16od stud21a stud22a`,
  { k: 'pt', t: 'tube', p: [0, -4, 0], n: UP });
// --- solid underside stub r4 between the sockets of 1 x N parts
add(`stud3 stud3a`, { k: 'pt', t: 'bar', p: [0, -4, 0], n: UP, len: 4 });
// --- Technic pin holes. peghole: one opening at the origin, bore runs +Y. beamhole/connhole: a whole bore.
add(`peghole peghole2 peghole3 peghole4 peghole5 peghole6`, { k: 'open', t: 'pinhole', p: O, n: UP });
add(`beamhole connhole connhol2`, { k: 'seg', t: 'pinhole', a: [0, -10, 0], b: [0, 10, 0] });
add(`beamhol2`, { k: 'seg', t: 'pinhole', a: [0, -5, 0], b: [0, 5, 0] });
add(`connhol3`, { k: 'open', t: 'pinhole', p: [0, -10, 0], n: UP });
// --- Technic pins: collar at the origin, tip at local -Y
add(`connect connect2 connect5 connect6 connect7 connect8 connect10
     confric confric2 confric4 confric5 confric6 confric8 confric9 confric10 confric11 confric12`,
  { k: 'pt', t: 'pin', p: O, n: UP, len: 20 });
add(`connect3 connect4`, { k: 'pt', t: 'pin', p: O, n: UP, len: 10 });
add(`confric3`, { k: 'pt', t: 'pin', p: O, n: UP, len: 40 });
// --- axles and axle holes: unit length along +Y, stretched by the referring line
add(`axle`, { k: 'seg', t: 'axle', a: O, b: [0, 1, 0] });
add(`axlehole axl2hole axl3hole axl4hole axlehol4 axlehol5`, { k: 'seg', t: 'axlehole', a: O, b: [0, 1, 0] });
// --- clips: the axis of the bar they hold, 8 long (frames checked against the clip geometry)
add(`clip1 clip4 clip5 clip7 clip12 clip13 clip15 clip16`, { k: 'seg', t: 'clip', a: [0, -4, 0], b: [0, 4, 0] });
add(`clip2 clip9 clip10 clip14`, { k: 'seg', t: 'clip', a: [0, -4, -10], b: [0, 4, -10] });
add(`clip3 clip6`, { k: 'seg', t: 'clip', a: [-4, 2, 0], b: [4, 2, 0] });
add(`clip8 clip11`, { k: 'seg', t: 'clip', a: [0, -6, -4], b: [0, -6, 4] });
// --- bar handles
add(`handle2`, { k: 'seg', t: 'bar', a: [-7, 0, 4], b: [7, 0, 4] });

// --- connection features OUTSIDE the vocabulary: named, counted, not given ports.
const other = (names, tag) => { for (const n of names.split(/\s+/)) if (n) (T[n + '.dat'] ||= []).push({ k: 'other', t: tag }); };
other(`arm1 arm2 arm3 h1 h2 finger1`, 'hinge-finger');
other(`clh1 clh2 clh3 clh4 clh5 clh6 clh6d clh6u clh7 clh8 clh9 clh10 clh11 clh12 clh13 clh14`, 'click-hinge');
other(`joint8ball`, 'ball');
other(`joint8socket1 joint8socket2 joint8socket3`, 'ball-socket');
other(`wpin wpin2 wpin2a wpin3 wpin4 wpin5a wpin5e`, 'wheel-pin');
other(`wpinhole wpinhol2`, 'wheel-pin-hole');
other(`bushlock bushloc2 bushloc3 bushloc4`, 'bush-lock');
other(`steerend`, 'steer-end');
other(`hipstud hipstuda hipstudh knob1`, 'minifig-joint');
other(`tooth8 tooth8a tooth16 tooth24 tooth24a tooth24b tooth24c tooth40 toothb12 toothb14 toothb20 tootb28 tootb28s
       toothb28d toothd28 toothl toothr`, 'gear-tooth');
other(`plug34 rail12v`, 'electric');
other(`stud7 stud7a stud8 stud8a stud8s2 stud11 stud20 stud27 stud27a stud28 stud28a daxle daxlehole daxlehub dconnhole
       ddoorhinge ddoorhingepin dhingepin1 dhingepin2 dhingesocket dnpeghole dsnappin dsnapridge dtooth dtooth8 dtoothc
       dtruncdoorhinge dtruncdoorhingeedge duphandle1 duplohol duplopin primobot primotop stud14 stud25`, 'duplo-system');
other(`stud5 stud19 stud24 conscala mstud mstud3 mstud4 znap1 znap2 znap2a znap3a znap3b znap3c znap4 znap5 znap6 zstud
       clikitshole clikitsstud slotm`, 'other-system');

// --- features the library draws with plain surfaces instead of a named feature primitive.
// Read by section, not by name of part: the surface primitive, its radius, and which way it faces.
//   cylinder r4 facing outward, >= 70% of the circle, >= 8 long  -> bar
//   cylinder r4 facing inward, whole circle, >= 4 long           -> barhole
//   cylinder r4 facing inward, 40%..95% of the circle, 5..12 long -> clip
//   cross perimeter (axlehol8 and its reduced forms): outward -> axle, inward -> axlehole
export const CYLINDER_RE = /^(\d+)-(\d+)cyl[io]\.dat$/;
export const SECTION_RULES = {
  r: 4, rTol: 0.06,
  bar: { minCover: 0.7, minLen: 8 },
  barhole: { minCover: 0.95, minLen: 4 },
  clip: { minCover: 0.4, maxCover: 0.95, minLen: 5, maxLen: 12 },
};
export const CROSS_PERIMETER = new Set(['axlehol8.dat', 'axl2hol8.dat', 'axl3hol8.dat']);

export const PRIMITIVE_PORTS = T;
// Underside structure that is evidence for sockets but is not itself a port (used only for confidence).
export const UNDERSIDE_STRUCTURE = new Set(['stud3.dat', 'stud3a.dat', 'stud4.dat', 'stud4a.dat', 'stud12.dat', 'studx.dat',
  'studxa.dat', 'ridge.dat', 'ridgea.dat', 'ridgee.dat', 'ridges.dat', 'stud4s.dat', 'stud4s2.dat', 'stud2s.dat', 'stud23.dat']);
