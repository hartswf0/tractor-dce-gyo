// Browser reader for the LDraw library in this repository. Any of the 23,513 parts loads by id.
import { parseText, flatten } from '../ldraw-core.mjs';

// With `pack` (a Map of file name -> LDraw text) the library is read from the pack and nothing is fetched:
// that is how the single-file build carries its parts.
export function makeLibrary(base, pack = null) {
  const files = new Map();     // name -> parsed | null
  const pending = new Map();
  let prims = null;
  const primSet = async () => prims || (prims = fetch(new URL('web/prims.json', import.meta.url.replace(/web\/[^/]*$/, ''))).then((r) => r.json()).then((a) => new Set(a)));
  async function get(name) {
    if (files.has(name)) return files.get(name);
    if (pending.has(name)) return pending.get(name);
    const p = (async () => {
      let parsed = null, head = '', text = null;
      if (pack) text = pack.get(name) ?? null;
      else {
        const set = await primSet();
        const dir = set.has(name) ? 'p/' : 'parts/';
        try { const r = await fetch(base + dir + name); if (r.ok) text = await r.text(); } catch { /* missing file */ }
      }
      if (text !== null) { parsed = parseText(text); head = (text.split(/\r?\n/, 1)[0] || '').replace(/^0\s+/, '').trim(); parsed.desc = head; }
      files.set(name, parsed);
      if (parsed) await Promise.all(parsed.refs.map((ref) => get(ref.file)));
      return parsed;
    })();
    pending.set(name, p);
    return p;
  }
  return {
    async loadPart(id) {
      const name = id.toLowerCase().replace(/\.dat$/, '') + '.dat';
      const root = await get(name);
      if (!root) return null;
      const g = flatten(name, files);
      return { id: name.slice(0, -4), desc: root.desc, tris: g.tris, lines: g.lines };
    },
  };
}
