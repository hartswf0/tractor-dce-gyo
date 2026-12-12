// Browser reader for the LDraw library in this repository. Any of the 23,513 parts loads by id.
import { parseText, flatten } from '../ldraw-core.mjs';

export function makeLibrary(base) {
  const files = new Map();     // name -> parsed | null
  const pending = new Map();
  let prims = null;
  const primSet = async () => prims || (prims = fetch(new URL('web/prims.json', import.meta.url.replace(/web\/[^/]*$/, ''))).then((r) => r.json()).then((a) => new Set(a)));
  async function get(name) {
    if (files.has(name)) return files.get(name);
    if (pending.has(name)) return pending.get(name);
    const p = (async () => {
      const set = await primSet();
      const dir = set.has(name) ? 'p/' : 'parts/';
      let parsed = null, head = '';
      try {
        const r = await fetch(base + dir + name);
        if (r.ok) { const text = await r.text(); parsed = parseText(text); head = (text.split(/\r?\n/, 1)[0] || '').replace(/^0\s+/, '').trim(); parsed.desc = head; }
      } catch { /* missing file */ }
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
