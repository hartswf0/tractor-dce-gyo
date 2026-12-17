// LDraw text to a flat list of parts. Each line of type 1 is one part: colour, place, a 3 x 3 matrix, a file name.
// An MPD file holds several models; a line that names one of them is followed, and its parts are placed through it.
// Used by the field in the browser and by the checks in Node, so both read a build the same way.
export function flatLDraw(text) {
  const models = new Map(); let cur = null, first = null, press = null;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim(), f = line.split(/\s+/);
    if (f[0] === '0' && f[1] === 'FILE') { cur = []; const n = f.slice(2).join(' ').toLowerCase(); models.set(n, cur); first ??= n; continue; }
    if (f[0] === '0' && f[1] === 'NOFILE') { cur = null; continue; }
    // the field writes this line before the parts of a pressed body (a person, a vehicle that came whole): they are one body
    if (f[0] === '0' && f[1] === '!PRESSED') { press = f[2] ?? null; continue; }
    if (f[0] !== '1' || f.length < 15) continue;
    if (!cur) { cur = []; models.set('', cur); first ??= ''; }
    cur.push({ press, colour: +f[1], t: [+f[2], +f[3], +f[4]], m: f.slice(5, 14).map(Number), file: f.slice(14).join(' ').toLowerCase().replace(/\\/g, '/') });
  }
  const out = [];
  const walk = (name, T, M, colour, depth) => {
    for (const r of models.get(name) ?? []) {
      const t = [0, 1, 2].map((i) => T[i] + M[3 * i] * r.t[0] + M[3 * i + 1] * r.t[1] + M[3 * i + 2] * r.t[2]);
      const m = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) m.push(M[3 * i] * r.m[j] + M[3 * i + 1] * r.m[3 + j] + M[3 * i + 2] * r.m[6 + j]);
      const c = r.colour === 16 ? colour : r.colour;
      // a model inside the text is followed; a part file inside the text (an unofficial part) is a part, not a model
      // a file may carry a library part under the set's name ("6285 - 2540.dat"): it is that part
      if (models.has(r.file) && !r.file.endsWith('.dat') && depth < 12) walk(r.file, t, m, c, depth + 1); else out.push({ file: r.file.replace(/^\d+(-\d+)? - (?=\S+\.dat$)/, ''), t, m, colour: c, ...(r.press && depth === 0 ? { press: r.press } : {}) });
    }
  };
  if (first !== null) walk(first, [0, 0, 0], [1, 0, 0, 0, 1, 0, 0, 0, 1], 16, 0);
  return out;
}
