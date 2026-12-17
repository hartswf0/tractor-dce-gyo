// ports-codec.mjs — compact port arrays.
//   point port  [type, x, y, z, axis]
//   line port   [type, x, y, z, axis, length]            two-way feature along the axis (bore, axle, bar, clip)
//   run         [type, x, y, z, axis, length, n, dx, dy, dz]   n equal ports, each a step further
// axis is an index into AXES, or a unit vector [nx, ny, nz] when the feature is oblique.
export const AXES = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];

export function expandPorts(packed) {
  const out = [];
  for (const e of packed) {
    if (e.length <= 6) { out.push(e); continue; }
    for (let i = 0; i < e[6]; i++) {
      const p = [e[0], e[1] + i * e[7], e[2] + i * e[8], e[3] + i * e[9], e[4]];
      if (e[5]) p.push(e[5]);
      out.push(p);
    }
  }
  return out;
}

export function packPorts(ports) {
  const out = [];
  const groups = new Map();
  for (const p of ports) {
    if (typeof p[4] !== 'number') { out.push(p); continue; }
    const k = p[0] + '|' + p[4] + '|' + (p[5] || 0);
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(p);
  }
  for (const g of groups.values()) {
    let rest = g;
    for (const [run, f1, f2] of [[1, 2, 3], [3, 1, 2], [2, 1, 3]]) { // run along x, then z, then y
      const lines = new Map();
      for (const p of rest) { const k = p[f1] + '|' + p[f2]; if (!lines.has(k)) lines.set(k, []); lines.get(k).push(p); }
      const left = [];
      for (const line of lines.values()) {
        line.sort((a, b) => a[run] - b[run]);
        let i = 0;
        while (i < line.length) {
          let j = i + 1;
          const step = j < line.length ? Math.round((line[j][run] - line[i][run]) * 100) / 100 : 0;
          while (step > 0 && j + 1 < line.length && Math.abs(line[j + 1][run] - line[j][run] - step) < 0.011) j++;
          const n = step > 0 ? j - i + 1 : 1;
          if (n >= 3) {
            const d = [0, 0, 0]; d[run - 1] = step;
            out.push([line[i][0], line[i][1], line[i][2], line[i][3], line[i][4], line[i][5] || 0, n, d[0], d[1], d[2]]);
            i = j + 1;
          } else { left.push(line[i]); i++; }
        }
      }
      rest = left;
    }
    for (const p of rest) out.push(p);
  }
  return out;
}
