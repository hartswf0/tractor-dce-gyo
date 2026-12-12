// scan.mjs: the machine check for invariant I5. It reads the kernel source as text and looks
// for any branch on a part id, a part name word, or a family word. It is a checker, not kernel code.
export function scanKernelSource(sourceText, registry) {
  const src = sourceText.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/.*$/gm, '$1');
  const names = new Set(Object.keys(registry.parts).map((s) => s.toLowerCase()));
  for (const e of Object.values(registry.parts)) {
    names.add(String(e.registryId).toLowerCase());
    for (const w of e.d.toLowerCase().split(/[^a-z]+/)) if (w.length > 3) names.add(w);
  }
  // 1. a quoted literal that equals a part id or a name word
  const lits = [...src.matchAll(/(['"`])((?:\\.|(?!\1).)*)\1/g)].map((m) => m[2].trim().toLowerCase()).filter((s) => names.has(s));
  // 2. a bare part id used as a number or word next to a comparison
  const ids = [...names].filter((n) => /\d/.test(n)).map((n) => n.replace(/[^\w]/g, ''));
  const bare = ids.filter((n) => new RegExp('[!=<>]=?\\s*' + n + '\\b|\\bcase\\s+' + n + '\\b').test(src));
  // 3. a comparison, switch, ternary or string test on the part field
  const cmp = src.match(/\.part\s*[!=]==?|[!=]==?\s*[\w.]+\.part\b|switch\s*\([^)]*\.part\b|\.part\s*\)\s*\?|\.(startsWith|includes|match|test|indexOf)\([^)]*\.part\b|\.part\.(startsWith|includes|match|indexOf|slice|charAt)/g) || [];
  const found = lits.concat(bare, cmp);
  return { ok: !found.length, detail: found.length ? 'found in kernel.mjs: ' + found.join(' | ') : 'kernel.mjs scanned (' + src.length + ' chars): 0 literals equal to any of ' + names.size + ' part ids or name words, 0 comparisons on the part field' };
}
