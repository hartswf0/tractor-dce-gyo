// passage.mjs: the representative passage of lineage 04, as plain operations for LegoMorph.apply().
// It is a script, not kernel code. It names part types only to choose which pile parts to take.
// Two towers, a bridge of three plates across them, two bricks on the bridge near the right tower.
// Pull the left tower's top brick: the load is near the remaining support; the cantilever holds.
// Pull the right tower's top brick: the same load is far from the remaining support; a bond lets go.
export function bridge(state) {
  const pool = {};
  for (const p of state.parts) if (p.where === 'pile') (pool[p.part] = pool[p.part] || []).push(p.id);
  const I = [1, 0, 0, 0, 1, 0, 0, 0, 1], y = state.floor.y, build = [], ids = {};
  const place = (name, part, t) => {
    const id = pool[part].shift();
    ids[name] = id;
    build.push({ name, op: { op: 'pick', id } }, { name, op: { op: 'press', id, t, r: I } });
    return id;
  };
  place('leftLower', '3001', [-220, y - 24, 0]);
  place('leftTop', '3001', [-220, y - 48, 0]);
  place('rightLower', '3001', [220, y - 24, 0]);
  place('rightTop', '3001', [220, y - 48, 0]);
  place('plateLeft', '3832', [-100, y - 56, 0]);
  place('plateRight', '3832', [100, y - 56, 0]);
  place('splice', '3795', [0, y - 64, 0]);
  place('loadLower', '3001', [140, y - 80, 0]);
  place('loadUpper', '3001', [140, y - 104, 0]);
  return {
    ids, build,
    holdingCase: [{ name: 'pull left tower top', op: { op: 'pull', id: ids.leftTop } }],
    restore: [{ name: 'press left tower top back', op: { op: 'press', id: ids.leftTop, t: [-220, y - 48, 0], r: I } }],
    failingCase: [{ name: 'pull right tower top', op: { op: 'pull', id: ids.rightTop } }],
  };
}
