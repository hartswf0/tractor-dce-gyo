// build-taxonomy.mjs — from ports.json: behaviour classes, the coverage curve, and every measurement.
// Reads (never writes) the registries and the name taxonomy only to COMPARE with them.
//   node build-taxonomy.mjs   ->  behaviour-taxonomy.json, coverage.json
import fs from 'node:fs';
import path from 'node:path';
import { HERE, ROOT, resolveRef, walk, TriBuf, xfPoint, xfDir } from './ldraw-walk.mjs';
import { expandPorts } from './ports-codec.mjs';
import { shadowPorts, shadowAvailable } from './shadow.mjs';

const J = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const P = J(path.join(HERE, 'ports.json'));
const NAMES = J(path.join(HERE, 'names.json'));
const TYPES = P.meta.types;
const ids = Object.keys(P.parts);
const N = ids.length;
const ports = {};
for (const id of ids) ports[id] = expandPorts(P.parts[id].p);
const clean = (id) => !/^~|^_|^=/.test(NAMES[id] || '') && !/sticker|pattern|\(obsolete\)|\(needs work\)/i.test(NAMES[id] || '');
const pct = (a, b) => (b ? Math.round((1000 * a) / b) / 10 : 0);

// ---------------------------------------------------------------- 1. vocabulary
const vocab = TYPES.map((t) => ({ type: t, ...P.meta.typeInfo[t], parts: 0, ports: 0 }));
const otherTags = {};
for (const id of ids) {
  const seen = new Set();
  for (const p of ports[id]) { vocab[p[0]].ports++; seen.add(p[0]); }
  for (const t of seen) vocab[t].parts++;
  for (const [tag, c] of Object.entries(P.parts[id].o || {})) { (otherTags[tag] ||= { parts: 0, count: 0 }); otherTags[tag].parts++; otherTags[tag].count += c; }
}

// ---------------------------------------------------------------- 2. signatures
const mode = (arr) => { const h = new Map(); let b = null, bc = 0; for (const v of arr) { const c = (h.get(v) || 0) + 1; h.set(v, c); if (c > bc) { bc = c; b = v; } } return b; };
function signature(id) {
  const ps = ports[id];
  const other = Object.keys(P.parts[id].o || {}).sort();
  if (!ps.length && !other.length) return { kind: '(no connection feature found)', sig: '(no connection feature found)', feats: [], featsLoose: [] };
  // lattice phase of the receptors: the 20-pitch phase most sockets and up-studs share
  const vert = ps.filter((p) => (p[0] === 0 && p[4] === 3) || p[0] === 1);
  const ph = [mode(vert.map((p) => ((Math.round(p[1]) % 20) + 20) % 20)), mode(vert.map((p) => ((Math.round(p[3]) % 20) + 20) % 20))];
  const count = new Map();
  const axes = new Set();
  const feats = new Set(other), loose = new Set(other);
  for (const p of ps) {
    const line = p.length > 5, a = p[4];
    let dir;
    if (typeof a !== 'number') { dir = 'oblique'; axes.add('o'); }
    else { axes.add(a >> 1); dir = line ? (a >> 1 === 1 ? 'vertical' : 'horizontal') : a === 3 ? 'up' : a === 2 ? 'down' : 'side'; }
    let t = TYPES[p[0]];
    feats.add(t);
    if (!(t === 'tube' || (t === 'bar' && !line))) loose.add(t); // underside structure is not required in the loose reading
    if (t === 'socket' && ((((Math.round(p[1]) % 20) + 20) % 20) !== ph[0] || (((Math.round(p[3]) % 20) + 20) % 20) !== ph[1])) t = 'socket(offset)';
    const k = t + ' ' + dir;
    count.set(k, (count.get(k) || 0) + 1);
  }
  const toks = [...count.keys()].sort();
  const kindToks = [...new Set(toks.map((k) => k.replace('socket(offset)', 'socket')))];
  const kind = kindToks.concat(other.map((o) => '+' + o)).join(' · ');
  // lattice footprint and stack height from the vertical r6 ports
  const r6 = ps.filter((p) => p.length === 5 && (p[4] === 2 || p[4] === 3) && p[0] <= 2);
  let foot = '-', stack = '-';
  if (r6.length) {
    const xs = r6.map((p) => p[1]), zs = r6.map((p) => p[3]);
    const a = Math.round((Math.max(...xs) - Math.min(...xs)) / 20) + 1, b = Math.round((Math.max(...zs) - Math.min(...zs)) / 20) + 1;
    foot = Math.min(a, b) + 'x' + Math.max(a, b);
    const up = r6.filter((p) => p[0] === 0 && p[4] === 3).map((p) => p[2]), dn = r6.filter((p) => p[0] !== 0 && p[4] === 2).map((p) => p[2]);
    if (up.length && dn.length) stack = String(Math.round(mode(dn) - mode(up)));
  }
  const sig = toks.map((k) => k + ' ×' + count.get(k)).concat(other.map((o) => '+' + o)).join(' · ') + ' | ' + foot + ' | h' + stack + (axes.size > 1 ? ' | multi-axis' : '');
  return { kind, sig, feats: [...feats], featsLoose: [...loose], foot, stack, multi: axes.size > 1 };
}
const S = {};
for (const id of ids) S[id] = signature(id);

function classes(key) {
  const m = new Map();
  for (const id of ids) { const k = S[id][key]; if (!m.has(k)) m.set(k, []); m.get(k).push(id); }
  return [...m.entries()].sort((a, b) => b[1].length - a[1].length);
}
function coverN(list, total, skipFirstIf) {
  const res = {};
  for (const q of [0.5, 0.8, 0.95]) { let acc = 0, n = 0; for (const [, m] of list) { acc += m.length; n++; if (acc >= q * total) break; } res['p' + q * 100] = n; }
  return res;
}
const kinds = classes('kind'), sigs = classes('sig');
const NONE = '(no connection feature found)';
const nNone = (kinds.find(([k]) => k === NONE) || [null, []])[1].length;
const kindsP = kinds.filter(([k]) => k !== NONE), sigsP = sigs.filter(([k]) => k !== NONE);

// ---------------------------------------------------------------- 3. name taxonomy (compare only)
const window = {};
new Function('window', fs.readFileSync(path.join(ROOT, 'taxonomy_data.js'), 'utf8'))(window);
const nameOf = {};
(function rec(node, pathArr) {
  if (node._parts) for (const p of node._parts) if (p.path === 'parts/' + p.filename) nameOf[p.filename.replace(/\.dat$/, '').toLowerCase()] = pathArr;
  if (node.children) for (const c of node.children) rec(c, [...pathArr, c.name]);
})(window.TAXONOMY_DATA, []);
const named = ids.filter((id) => nameOf[id]);
const kingdom = (id) => nameOf[id][0];
const nameClass = (id) => nameOf[id].slice(0, 4).join(' > ');
function cross(aFn, bFn, list) { // how a splits over b
  const m = new Map();
  for (const id of list) { const a = aFn(id), b = bFn(id); if (!m.has(a)) m.set(a, new Map()); const mm = m.get(a); mm.set(b, (mm.get(b) || 0) + 1); }
  return m;
}
function purity(m, total) { let s = 0; for (const mm of m.values()) s += Math.max(...mm.values()); return pct(s, total); }
function entropy(counts, total) { let h = 0; for (const c of counts) if (c) h -= (c / total) * Math.log2(c / total); return h; }
const withP = named.filter((id) => S[id].kind !== NONE);
const kOverKind = cross(kingdom, (id) => S[id].kind, withP), kOverSig = cross(kingdom, (id) => S[id].sig, withP);
const kindOverK = cross((id) => S[id].kind, kingdom, withP), sigOverK = cross((id) => S[id].sig, kingdom, withP);
const ncOverKind = cross(nameClass, (id) => S[id].kind, withP), kindOverNc = cross((id) => S[id].kind, nameClass, withP);
const Hkind = entropy([...kindOverK.values()].map((m) => [...m.values()].reduce((a, b) => a + b, 0)), withP.length);
let HkindGivenK = 0;
for (const mm of kOverKind.values()) { const t = [...mm.values()].reduce((a, b) => a + b, 0); HkindGivenK += (t / withP.length) * entropy([...mm.values()], t); }
const top = (m, n, f = (mm) => mm.size) => [...m.entries()].map(([k, mm]) => ({ name: k, parts: [...mm.values()].reduce((a, b) => a + b, 0), splitsInto: f(mm) })).sort((a, b) => b.splitsInto - a.splitsInto).slice(0, n);
const nameCompare = {
  partsWithName: named.length, partsWithNameAndPorts: withP.length,
  nameKingdoms: new Set(named.map(kingdom)).size, nameClasses4Level: new Set(named.map(nameClass)).size,
  kingdomsSplitIntoBehaviourKinds: top(kOverKind, 12),
  kingdomsSplitIntoSignatures: top(kOverSig, 12),
  behaviourKindsSpanningKingdoms: top(kindOverK, 12),
  signaturesSpanningKingdoms: top(sigOverK, 12),
  purity: {
    note: 'share of parts that fall in the majority class of the other taxonomy',
    kindGivenKingdom: purity(kOverKind, withP.length), kingdomGivenKind: purity(kindOverK, withP.length),
    kindGivenNameClass4: purity(ncOverKind, withP.length), nameClass4GivenKind: purity(kindOverNc, withP.length),
  },
  entropyBits: { behaviourKind: +Hkind.toFixed(2), behaviourKindGivenKingdom: +HkindGivenK.toFixed(2), shareExplainedByName: pct(Hkind - HkindGivenK, Hkind) },
  example: (() => { const k = S['3039']?.kind; const m = kindOverK.get(k); return k ? { part: '3039', kind: k, parts: [...m.values()].reduce((a, b) => a + b, 0), kingdoms: Object.fromEntries([...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8)) } : null; })(),
};

// ---------------------------------------------------------------- 4. coverage curve
function curve(featKey) {
  const F = {};
  let withAny = 0;
  for (const id of ids) { F[id] = S[id][featKey]; if (S[id].feats.length) withAny++; }
  const vocabNow = new Set(['stud', 'socket']);
  const all = new Set(); for (const id of ids) for (const f of F[id]) all.add(f);
  const described = () => ids.filter((id) => S[id].feats.length && F[id].every((f) => vocabNow.has(f))).length;
  const steps = [];
  let d = described();
  steps.push({ add: 'stud + socket', vocabulary: 2, described: d, shareOfAllFiles: pct(d, N), shareOfPartsWithFeatures: pct(d, withAny) });
  const rest = new Set([...all].filter((f) => !vocabNow.has(f)));
  while (rest.size) {
    let best = null, bd = -1;
    for (const f of rest) { vocabNow.add(f); const x = described(); vocabNow.delete(f); if (x > bd || (x === bd && f < best)) { bd = x; best = f; } }
    vocabNow.add(best); rest.delete(best);
    steps.push({ add: best, inVocabulary: TYPES.includes(best), vocabulary: vocabNow.size, described: bd, gain: bd - d, shareOfAllFiles: pct(bd, N), shareOfPartsWithFeatures: pct(bd, withAny) });
    d = bd;
  }
  return { partsWithAnyFeature: withAny, steps };
}
const curveStrict = curve('feats'), curveLoose = curve('featsLoose');

// ---------------------------------------------------------------- 5. the five validation cases
const cnt = (id, t, a) => (ports[id] || []).filter((p) => TYPES[p[0]] === t && (a === undefined || p[4] === a)).length;
const under = (id) => { const st = ports[id].filter((p) => p[0] === 0 && p[4] === 3); const so = new Set(ports[id].filter((p) => p[0] === 1).map((p) => p[1] + ',' + p[3])); return st.every((p) => so.has(p[1] + ',' + p[3])); };
const cases = [
  { part: '3001', expect: '8 sockets directly under its 8 studs', got: { studs: cnt('3001', 'stud'), sockets: cnt('3001', 'socket'), tubes: cnt('3001', 'tube') }, ok: cnt('3001', 'socket') === 8 && cnt('3001', 'stud', 3) === 8 && under('3001') },
  { part: '3005', expect: '1 socket', got: { studs: cnt('3005', 'stud'), sockets: cnt('3005', 'socket') }, ok: cnt('3005', 'socket') === 1 },
  { part: '3023', expect: '2 sockets (no entry in nabugo-ports.json)', got: { studs: cnt('3023', 'stud'), sockets: cnt('3023', 'socket'), barStubs: cnt('3023', 'bar') }, ok: cnt('3023', 'socket') === 2 },
  { part: '3068b', expect: '4 sockets, 0 studs', got: { studs: cnt('3068b', 'stud'), sockets: cnt('3068b', 'socket'), tubes: cnt('3068b', 'tube') }, ok: cnt('3068b', 'socket') === 4 && cnt('3068b', 'stud') === 0 },
  { part: '3039', expect: '4 sockets, 2 studs', got: { studs: cnt('3039', 'stud'), sockets: cnt('3039', 'socket'), tubes: cnt('3039', 'tube') }, ok: cnt('3039', 'socket') === 4 && cnt('3039', 'stud') === 2 },
];

// ---------------------------------------------------------------- 6. agreement with nabugo-ports.json (studs)
const NAB = J(path.join(ROOT, 'nabugo-ports.json')).map;
const key5 = (p) => Math.round(p[1]) + ',' + Math.round(p[2]) + ',' + Math.round(p[3]) + ',' + p[4];
const nab = { partsBoth: 0, partsExact: 0, studsNabugo: 0, studsMine: 0, studsMatched: 0, nabugoOnly: 0, mineOnly: 0, kinds: {}, partsOnlyInNabugo: 0, examples: [] };
const buf = new TriBuf();
function primsAt(id) { // second look at the geometry, only for parts that disagree
  const r = resolveRef(id + '.dat'); buf.reset(); const out = [];
  walk(r.key, r.file, buf, (base, W) => { if (/^stud/.test(base)) { out.push({ base, p: xfPoint(W, 0, 0, 0), d: xfDir(W, 0, -1, 0) }); return true; } return false; });
  return out;
}
const bump = (o, k, n = 1) => { o[k] = (o[k] || 0) + n; };
for (const id of Object.keys(NAB)) {
  if (!ports[id]) { nab.partsOnlyInNabugo++; continue; }
  const theirs = new Set(NAB[id].filter((p) => p[0] === 0).map(key5));
  const mineAll = ports[id].filter((p) => p[0] === 0);
  const mine = new Set(mineAll.filter((p) => typeof p[4] === 'number').map(key5));
  nab.partsBoth++; nab.studsNabugo += theirs.size; nab.studsMine += mine.size;
  let m = 0; for (const k of theirs) if (mine.has(k)) m++;
  nab.studsMatched += m;
  const to = [...theirs].filter((k) => !mine.has(k)), mo = [...mine].filter((k) => !theirs.has(k));
  nab.nabugoOnly += to.length; nab.mineOnly += mo.length;
  if (!to.length && !mo.length) { nab.partsExact++; continue; }
  if (nab.examples.length < 12) nab.examples.push({ part: id, nabugoOnly: to.length, mineOnly: mo.length });
  const prims = to.length ? primsAt(id) : [];
  for (const k of to) {
    const [x, y, z] = k.split(',').map(Number);
    const hit = prims.find((q) => Math.abs(q.p[0] - x) <= 0.51 && Math.abs(q.p[1] - y) <= 0.51 && Math.abs(q.p[2] - z) <= 0.51);
    bump(nab.kinds, 'nabugo-only: registry calls ' + (hit ? hit.base : '(unresolved)') + ' a stud');
  }
  for (const k of mo) bump(nab.kinds, 'mine-only: ' + (NAB[id].some((p) => p[0] === 1 && key5(p) === k) ? 'registry files it as a tube' : 'stud absent from registry (its walk stops at depth 8 / 192 ports, or dedupes after rounding)'));
}
nab.agreementParts = pct(nab.partsExact, nab.partsBoth);
nab.recallOfNabugoStuds = pct(nab.studsMatched, nab.studsNabugo);
nab.precisionOfMyStuds = pct(nab.studsMatched, nab.studsMine);
nab.kinds = Object.fromEntries(Object.entries(nab.kinds).sort((a, b) => b[1] - a[1]));
// tubes: the registry's type 1 is stud3 (solid stub) and stud4 (open tube) together
const nabT = { partsBoth: 0, partsExact: 0, theirs: 0, matched: 0 };
for (const id of Object.keys(NAB)) {
  if (!ports[id]) continue;
  const theirs = new Set(NAB[id].filter((p) => p[0] === 1).map(key5));
  const mine = new Set(ports[id].filter((p) => (p[0] === 2 || (p[0] === 3 && p.length === 5)) && typeof p[4] === 'number').map((p) => {
    // the registry seats a tube at the primitive origin; this lineage at its open mouth, 4 local units along the axis
    return key5(p);
  }));
  nabT.partsBoth++; nabT.theirs += theirs.size;
  // compare by axis line: same x,z (or the two coordinates across the axis) and same axis
  const lineKey = (k) => { const [x, y, z, a] = k.split(',').map(Number); return (a >> 1) === 0 ? 'x' + y + ',' + z + ',' + a : (a >> 1) === 1 ? 'y' + x + ',' + z + ',' + a : 'z' + x + ',' + y + ',' + a; };
  const ml = new Set([...mine].map(lineKey));
  let m = 0; for (const k of theirs) if (ml.has(lineKey(k))) m++;
  nabT.matched += m;
  if (m === theirs.size && ml.size === new Set([...theirs].map(lineKey)).size) nabT.partsExact++;
}
nabT.note = 'registry type 1 (stud3 + stud4) against this lineage\'s tube + bar-stub ports, compared by axis line (the registry seats a tube at the primitive origin, this lineage at its open mouth)';
nabT.recall = pct(nabT.matched, nabT.theirs); nabT.agreementParts = pct(nabT.partsExact, nabT.partsBoth);

// ---------------------------------------------------------------- 7. agreement with the LDCad shadow library (independent witness)
const sh = { available: shadowAvailable };
if (shadowAvailable) {
  const near = (a, b) => Math.abs(a[0] - b[0]) <= 1 && Math.abs(a[1] - b[1]) <= 1 && Math.abs(a[2] - b[2]) <= 1;
  const uniq = (list) => { const o = []; for (const p of list) if (!o.some((q) => near(p, q))) o.push(p); return o; };
  const so = { parts: 0, exact: 0, shadowSites: 0, found: 0, mineSites: 0, mineInShadow: 0, mineLattice: 0, mineLatticeInShadow: 0, shadowSideSockets: 0, shadowSitesThatAreMyTubes: 0, missByKingdom: {}, partsWithMiss: 0, allShadowSitesFound: 0, candidates: 0, candidatesInShadow: 0, foundWithCandidates: 0, missExamples: [], extraExamples: [] };
  const typeRecall = {}, typeExtra = {};
  let partsWithSnaps = 0, partsTypeSetEqual = 0, partsShadowSubset = 0;
  for (const id of ids) {
    const sp = shadowPorts(id + '.dat');
    if (!sp || !sp.length) continue;
    partsWithSnaps++;
    // type sets
    const sTypes = new Set(sp.map((s) => s.t).filter((t) => t !== 'other'));
    const mTypes = new Set(S[id].feats);
    let sub = true;
    if (mTypes.has('click-hinge')) mTypes.add('hinge-finger'); // LDCad files both under SNAP_FGR
    if (mTypes.has('tube')) mTypes.add('socket');              // LDCad files a stud seat in a ring as a plain stud hole
    for (const t of sTypes) { (typeRecall[t] ||= { shadowParts: 0, alsoMine: 0 }); typeRecall[t].shadowParts++; if (mTypes.has(t)) typeRecall[t].alsoMine++; else sub = false; }
    for (const t of mTypes) if (!sTypes.has(t)) bump(typeExtra, t);
    if (sub) partsShadowSubset++;
    if (sub && [...mTypes].every((t) => sTypes.has(t))) partsTypeSetEqual++;
    // socket sites
    const sAll = sp.filter((s) => s.t === 'socket');
    const sDown = uniq(sAll.filter((s) => s.n[1] > 0.985).map((s) => s.p));
    so.shadowSideSockets += uniq(sAll.filter((s) => s.n[1] <= 0.985).map((s) => s.p)).length;
    if (!sDown.length) continue;
    const mineS = ports[id].filter((p) => p[0] === 1).map((p) => [p[1], p[2], p[3]]);
    const mineT = ports[id].filter((p) => p[0] === 2 && p[4] === 2).map((p) => [p[1], p[2], p[3]]);
    const vert = ports[id].filter((p) => (p[0] === 0 && p[4] === 3) || p[0] === 1);
    const ph = [mode(vert.map((p) => ((Math.round(p[1]) % 20) + 20) % 20)), mode(vert.map((p) => ((Math.round(p[3]) % 20) + 20) % 20))];
    const onLat = (p) => (((Math.round(p[0]) % 20) + 20) % 20) === ph[0] && (((Math.round(p[2]) % 20) + 20) % 20) === ph[1];
    so.parts++; so.shadowSites += sDown.length; so.mineSites += mineS.length;
    const f = sDown.filter((p) => mineS.some((q) => near(p, q)) || mineT.some((q) => near(p, q))).length;
    so.shadowSitesThatAreMyTubes += sDown.filter((p) => mineT.some((q) => near(p, q))).length;
    if (f < sDown.length) bump(so.missByKingdom, nameOf[id] ? kingdom(id) : '?');
    const g = mineS.filter((q) => sDown.some((p) => near(p, q))).length;
    const lat = mineS.filter(onLat);
    const cand = P.parts[id].w || [];
    so.candidates += cand.length; so.candidatesInShadow += cand.filter((q) => sDown.some((p) => near(p, q))).length;
    so.foundWithCandidates += sDown.filter((p) => mineS.some((q) => near(p, q)) || mineT.some((q) => near(p, q)) || cand.some((q) => near(p, q))).length;
    so.found += f; so.mineInShadow += g; so.mineLattice += lat.length; so.mineLatticeInShadow += lat.filter((q) => sDown.some((p) => near(p, q))).length;
    if (f === sDown.length && g === mineS.length) so.exact++;
    if (f === sDown.length) so.allShadowSitesFound++;
    if (f < sDown.length) so.partsWithMiss++;
    if (f < sDown.length && clean(id) && so.missExamples.length < 40) so.missExamples.push({ part: id, d: NAMES[id], shadow: sDown.length, found: f });
    if (g < mineS.length && clean(id) && so.extraExamples.length < 40) so.extraExamples.push({ part: id, d: NAMES[id], mine: mineS.length, inShadow: g });
  }
  so.recall = pct(so.found, so.shadowSites); so.precision = pct(so.mineInShadow, so.mineSites);
  so.precisionOnLattice = pct(so.mineLatticeInShadow, so.mineLattice); so.exactParts = pct(so.exact, so.parts);
  so.partsAllShadowSitesFound = pct(so.allShadowSitesFound, so.parts); so.recallWithCandidates = pct(so.foundWithCandidates, so.shadowSites); so.candidatePrecision = pct(so.candidatesInShadow, so.candidates);
  for (const t of Object.keys(typeRecall)) typeRecall[t].recall = pct(typeRecall[t].alsoMine, typeRecall[t].shadowParts);
  sh.note = 'LDCad shadow snaps are hand-written by another author and are not read by the derivation. SNAP_CLEAR / SNAP_INCL are followed approximately.';
  sh.sockets = so;
  sh.partsWithSnaps = partsWithSnaps;
  sh.typePresenceRecall = typeRecall;
  sh.typesIFoundThatShadowLacks = typeExtra;
  sh.partsWhereEveryShadowTypeWasFound = { parts: partsShadowSubset, share: pct(partsShadowSubset, partsWithSnaps) };
  sh.partsWithEqualTypeSets = { parts: partsTypeSetEqual, share: pct(partsTypeSetEqual, partsWithSnaps) };
}

// ---------------------------------------------------------------- 8. discoveries measured on the way
const disc = { candidateSockets: 0, partsWithCandidateSockets: 0, tubePortsDown: 0, socketsTotal: 0, socketsOffLattice: 0, partsWithOffLatticeSocket: 0, partsStudsNoReceptor: 0, partsReceptorNoStud: 0 };
for (const id of ids) {
  const ps = ports[id];
  const st = ps.filter((p) => p[0] === 0).length, so = ps.filter((p) => p[0] === 1), tu = ps.filter((p) => p[0] === 2).length;
  disc.tubePortsDown += tu; disc.socketsTotal += so.length;
  if (P.parts[id].w) { disc.candidateSockets += P.parts[id].w.length; disc.partsWithCandidateSockets++; }
  const m = /socket\(offset\) down ×(\d+)/.exec(S[id].sig);
  if (m) { disc.socketsOffLattice += +m[1]; disc.partsWithOffLatticeSocket++; }
  if (st && !so.length && !tu) disc.partsStudsNoReceptor++;
  if (!st && (so.length || tu)) disc.partsReceptorNoStud++;
}
const conf = { 0: 0 }; for (const id of ids) bump(conf, String(P.parts[id].c));
const flags = {}; for (const id of ids) for (const f of P.parts[id].f || []) bump(flags, f);

// ---------------------------------------------------------------- write
const STARTER = new Set(['3001', '3003', '3004', '3005', '3020', '3022', '3023', '3024', '3039', '3068b']);
function sample(members, n) { // real members, most common signature first, plain parts before variants
  const bySig = new Map();
  for (const id of members) { const k = S[id].sig; if (!bySig.has(k)) bySig.set(k, []); bySig.get(k).push(id); }
  const groups = [...bySig.values()].sort((a, b) => b.length - a.length);
  for (const g of groups) g.sort((a, b) => (clean(b) - clean(a)) || (a.length - b.length) || (a < b ? -1 : 1));
  const out = members.filter((id) => STARTER.has(id)).slice(0, n); // the contract's starter pile, for display only
  const deepest = Math.max(...groups.map((g) => g.length));
  for (let r = 0; out.length < n && r < deepest; r++) for (const g of groups) { if (g[r] && out.length < n && !out.includes(g[r]) && P.parts[g[r]].b) out.push(g[r]); }
  return out;
}
const kindIndex = new Map(kinds.map(([k], i) => [k, i]));
const sigIndex = new Map(sigs.map(([k], i) => [k, i]));
const tax = {
  meta: {
    lineage: '05-ports-from-geometry', files: N,
    levels: 'kind = which port types face which way (no counts). signature = kind + counts + lattice footprint + stack height + multi-axis.',
    partsField: 'parts[id] = [kindIndex, signatureIndex]',
  },
  kinds: kinds.map(([k, m]) => {
    const kk = {}; for (const id of m) if (nameOf[id]) bump(kk, kingdom(id));
    return { kind: k, parts: m.length, signatures: new Set(m.map((id) => S[id].sig)).size, kingdoms: Object.fromEntries(Object.entries(kk).sort((a, b) => b[1] - a[1]).slice(0, 6)), nKingdoms: Object.keys(kk).length, sample: sample(m, Math.max(1, Math.min(36, Math.round(1.2 * Math.sqrt(m.length))))).map((id) => [id, NAMES[id]]) };
  }),
  signatures: sigs.map(([k, m]) => [k, m.length]),
  parts: Object.fromEntries(ids.map((id) => [id, [kindIndex.get(S[id].kind), sigIndex.get(S[id].sig)]])),
};
fs.writeFileSync(path.join(HERE, 'behaviour-taxonomy.json'), JSON.stringify(tax));

const cov = {
  meta: { lineage: '05-ports-from-geometry', files: N, note: 'Every number is recomputed by build-taxonomy.mjs from ports.json and the repository.' },
  vocabulary: vocab, outsideVocabulary: Object.fromEntries(Object.entries(otherTags).sort((a, b) => b[1].parts - a[1].parts)),
  totals: { files: N, withAnyPort: ids.filter((id) => ports[id].length).length, withAnyFeature: curveStrict.partsWithAnyFeature, noFeatureFound: nNone, ports: vocab.reduce((a, v) => a + v.ports, 0) },
  validation: { ok: cases.every((c) => c.ok), cases },
  behaviourClasses: {
    kinds: { count: kindsP.length, coverPartsWithFeatures: coverN(kindsP, N - nNone), top: kindsP.slice(0, 15).map(([k, m]) => ({ kind: k, parts: m.length })) },
    signatures: { count: sigsP.length, coverPartsWithFeatures: coverN(sigsP, N - nNone), singletons: sigsP.filter(([, m]) => m.length === 1).length, top: sigsP.slice(0, 15).map(([k, m]) => ({ signature: k, parts: m.length })) },
    includingTheNoFeatureClass: { kinds: kinds.length, coverAllFiles: coverN(kinds, N), signatures: sigs.length, coverAllFilesSignatures: coverN(sigs, N) },
  },
  nameTaxonomy: nameCompare,
  coverage: {
    definition: 'A part is fully described when it has at least one connection feature and every feature type found on it is in the vocabulary. Features outside the 10 port types (hinge fingers, gear teeth, ...) are named and counted, and enter the curve as candidate types.',
    strict: curveStrict,
    undersideStructureNotRequired: { note: 'same curve when tube seats and solid underside stubs are treated as structure that makes sockets, not as ports a description must name', ...curveLoose },
    caveat: 'Upper bound. A feature drawn with raw polygons instead of a primitive is invisible to this walk; see ldcadShadow.typePresenceRecall for the measured miss rate.',
  },
  nabugoPorts: { studs: nab, tubes: nabT },
  ldcadShadow: sh,
  discoveries: disc, confidenceHistogram: conf, flags,
};
fs.writeFileSync(path.join(HERE, 'coverage.json'), JSON.stringify(cov, null, 1));
console.log('validation', cov.validation.ok, JSON.stringify(cases.map((c) => [c.part, c.ok, c.got])));
console.log('vocabulary', vocab.map((v) => `${v.type} ${v.parts}/${v.ports}`).join(' | '));
console.log('other', JSON.stringify(cov.outsideVocabulary));
console.log('totals', JSON.stringify(cov.totals));
console.log('kinds', kindsP.length, JSON.stringify(cov.behaviourClasses.kinds.coverPartsWithFeatures), 'signatures', sigsP.length, JSON.stringify(cov.behaviourClasses.signatures.coverPartsWithFeatures));
console.log('curve strict', curveStrict.steps.slice(0, 14).map((s) => `${s.add}:${s.described}(${s.shareOfAllFiles}%)`).join(' > '));
console.log('curve loose ', curveLoose.steps.slice(0, 14).map((s) => `${s.add}:${s.described}(${s.shareOfAllFiles}%)`).join(' > '));
console.log('nabugo studs', JSON.stringify({ ...nab, examples: undefined }));
console.log('nabugo tubes', JSON.stringify(nabT));
if (sh.sockets) console.log('shadow sockets', JSON.stringify({ ...sh.sockets, missExamples: sh.sockets.missExamples.map((e) => e.part + ' ' + e.d + ' ' + e.found + '/' + e.shadow), extraExamples: sh.sockets.extraExamples.map((e) => e.part + ' ' + e.d + ' ' + e.inShadow + '/' + e.mine) }, null, 0), '\nshadow types', JSON.stringify(sh.typePresenceRecall), JSON.stringify(sh.partsWhereEveryShadowTypeWasFound));
console.log('name', JSON.stringify(nameCompare.purity), JSON.stringify(nameCompare.entropyBits));
console.log('sizes', ['behaviour-taxonomy.json', 'coverage.json'].map((f) => f + ' ' + (fs.statSync(path.join(HERE, f)).size / 1048576).toFixed(2) + 'MB').join(', '));
