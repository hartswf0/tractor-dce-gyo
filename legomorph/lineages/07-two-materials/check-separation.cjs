#!/usr/bin/env node
// check-separation.cjs — is "material-based, not feature-based" true in this code?
// 1. The tool code (index.html, tool.js, world.js) must not contain a material word,
//    a part id from the catalog, or a comparison against a material/model name.
// 2. The generic interpreter is held to the same words (it may name its two units of
//    matter, "ported-body" and "cell-field", which are contract data values).
// 3. Material words may appear only in contract, catalog, and scene data files.
const fs = require('fs'), path = require('path');
const here = __dirname;
const TOOL = ['index.html', 'tool.js', 'world.js'], INTERPRETER = ['interpreter.js'];
const DATA = fs.readdirSync(here).filter(f => /\.json$/.test(f));
const contracts = DATA.filter(f => /contract\.json$/.test(f)).map(f => JSON.parse(fs.readFileSync(path.join(here, f), 'utf8')));
const catalog = JSON.parse(fs.readFileSync(path.join(here, 'parts.subset.json'), 'utf8'));
const words = ['brick', 'sand', 'stud', 'grain', 'plate', 'tile', 'tube']; // 'slope' is left out: the repose law is about slopes of a heap
const names = contracts.map(c => c.material);
const partIds = Object.keys(catalog.parts);
const strip = s => s.replace(/window\.LegoMorph|Lego Morph/g, ''); // the product name is not a material branch
const rules = [
  { name: 'material word', re: new RegExp(words.join('|'), 'i') },
  { name: 'contract name', re: new RegExp(names.map(n => `['"\`]${n}['"\`]`).join('|')) },
  { name: 'part id', re: new RegExp(`\\b(${partIds.join('|')})\\b`) },
  { name: 'branch on material identity', re: /\.(name|material|model|part|family)\s*(===|!==|==|!=)\s*['"`]|switch\s*\(\s*[\w.]*\.(name|model|part|material)\s*\)/ },
];
function scan(files) {
  const hits = [];
  for (const f of files) fs.readFileSync(path.join(here, f), 'utf8').split('\n').forEach((line, i) => {
    for (const r of rules) if (r.re.test(strip(line))) hits.push({ file: f, line: i + 1, rule: r.name, text: line.trim().slice(0, 100) });
  });
  return hits;
}
const tool = scan(TOOL), interp = scan(INTERPRETER);
const count = files => files.reduce((n, f) => n + fs.readFileSync(path.join(here, f), 'utf8').split('\n').length, 0);
const dataWords = DATA.filter(f => new RegExp(words.slice(0, 4).join('|'), 'i').test(fs.readFileSync(path.join(here, f), 'utf8')));
const out = {
  ok: tool.length === 0 && interp.length === 0,
  words, contractNames: names, partIds,
  tool: { files: TOOL, lines: count(TOOL), hits: tool },
  interpreter: { files: INTERPRETER, lines: count(INTERPRETER), hits: interp, unitModels: [...new Set(contracts.map(c => c.unit.model))] },
  dataFilesThatNameMaterials: dataWords,
};
console.log(JSON.stringify(out, null, 1));
process.exit(out.ok ? 0 : 1);
