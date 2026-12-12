// Check: sand under the contact rules. A 2 x 4 brick is pushed 4 LDU into loose sand and into packed sand, and taken out.
// The loose print slumps. The packed print stays, is fired, and the same rules then say whether the brick is held in it.
import { loadPart } from './ldraw.mjs';
import { voxelize } from './voxel.mjs';
import { prep, drop, seat, collides } from './fit.mjs';
import { makeSand, settleSand, press, wet, toSolid, limitUnder, volume } from './web/sand.mjs';

const brick = prep(voxelize(loadPart('3001').tris, 0.5));
function run(label, packed) {
  const s = makeSand({ cells: 280, bed: 120, height: 10 });
  settleSand(s); if (packed) wet(s);
  const v0 = volume(s);
  let bed = prep(toSolid(s));
  const rest = drop(bed, brick, 0, 0);
  // push the brick down 8 cells (4 LDU): the sand under it is cut to the brick and goes up around it
  const t = [0, rest + 8, 0], limit = new Float32Array(s.W * s.W).fill(1e9);
  limitUnder(s, brick, t, limit);
  const moved = press(s, limit); s.ceil = limit;
  settleSand(s);
  const v1 = volume(s);
  // the brick is lifted out: nothing is over the sand now
  s.ceil = new Float32Array(s.W * s.W).fill(1e9);
  const sweeps = settleSand(s);
  let depth = 0; for (let p = 0; p < limit.length; p++) if (limit[p] < 1e8) depth = Math.max(depth, 10 - s.h[p]);
  // fire it: from here it is a rigid solid, and only the contact rules speak
  s.fired = true; bed = prep(toSolid(s));
  const back = drop(bed, brick, 0, 0), a = seat(bed, brick, [0, back, 0]);
  const off = drop(bed, brick, 30, 0), b = seat(bed, brick, [30, off, 0]);
  console.log(`${label}: moved ${moved.toFixed(0)} LDU3 · volume ${v0.toFixed(0)} -> ${v1.toFixed(0)} -> ${volume(s).toFixed(0)} · print left ${depth.toFixed(1)} LDU deep after ${sweeps} sweeps`);
  console.log(`   brick back in the print: sits ${((back - rest) * 0.5).toFixed(1)} LDU below the first rest · ${JSON.stringify(a)}`);
  console.log(`   brick 15 LDU to the side: ${JSON.stringify(b)}`);
}
run('loose sand ', false);
run('packed sand', true);
