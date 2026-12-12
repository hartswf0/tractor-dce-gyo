// make-subset.cjs — writes parts-subset.json for lineage 06 from the repository registries.
// Run from anywhere: node make-subset.cjs
// For every part it also reads the stud primitives out of ldraw/parts/*.dat (a second method)
// and records whether the registry studs agree with the geometry.
const fs = require("fs");
const path = require("path");
const ROOT = path.resolve(__dirname, "../../..");
const parts = JSON.parse(fs.readFileSync(path.join(ROOT, "nabugo-parts.json"), "utf8")).parts;
const portsReg = JSON.parse(fs.readFileSync(path.join(ROOT, "nabugo-ports.json"), "utf8"));
const compat = JSON.parse(fs.readFileSync(path.join(ROOT, "ldraw-affordance/library/compatibility.json"), "utf8"));
const byId = new Map(parts.map((p) => [p.id, p]));

// id in the pile -> registry id that holds its record (3023.dat is "~Moved to 3023b")
const WANT = {
  "3001": "3001", "3002": "3002", "3003": "3003", "3004": "3004", "3005": "3005", "3010": "3010", "3622": "3622",
  "3009": "3009", "2456": "2456",
  "3020": "3020", "3021": "3021", "3022": "3022", "3023": "3023b", "3024": "3024", "3710": "3710", "3623": "3623",
  "3666": "3666", "3460": "3460", "3795": "3795", "3034": "3034", "3031": "3031", "3032": "3032",
  "3039": "3039", "3068b": "3068b",
};
// the stated inventory for ?seed=1 (starter pile of the contract, plus enough for the demo shapes)
const PILE = {
  "3001": 30, "3002": 16, "3003": 30, "3004": 40, "3005": 40, "3010": 24, "3622": 16, "3009": 10, "2456": 12,
  "3020": 50, "3021": 24, "3022": 40, "3023": 60, "3024": 70, "3710": 36, "3623": 24, "3666": 16, "3460": 10,
  "3795": 20, "3034": 12, "3031": 8, "3032": 6, "3039": 2, "3068b": 2,
};

const TOP_STUD = /^(stud|studa|stud2|stud2a|studp01|studel)\.dat$/;
const TUBE = /^stud(3|4)[a-z0-9]*\.dat$/;
function findFile(name) {
  const n = name.replace(/\\/g, "/").toLowerCase();
  for (const d of ["parts", "p", "parts/s", "p/48", "p/8"]) {
    const f = path.join(ROOT, "ldraw", d, n);
    if (fs.existsSync(f)) return f;
  }
  return null;
}
const mul = (A, B) => { // 4x3 affine as [a..i, x,y,z]
  const [a, b, c, d, e, f, g, h, i, x, y, z] = A, [a2, b2, c2, d2, e2, f2, g2, h2, i2, x2, y2, z2] = B;
  return [a * a2 + b * d2 + c * g2, a * b2 + b * e2 + c * h2, a * c2 + b * f2 + c * i2,
    d * a2 + e * d2 + f * g2, d * b2 + e * e2 + f * h2, d * c2 + e * f2 + f * i2,
    g * a2 + h * d2 + i * g2, g * b2 + h * e2 + i * h2, g * c2 + h * f2 + i * i2,
    a * x2 + b * y2 + c * z2 + x, d * x2 + e * y2 + f * z2 + y, g * x2 + h * y2 + i * z2 + z];
};
function studsFromDat(name, M, out, depth) {
  const f = findFile(name);
  if (!f || depth > 8) return;
  for (const line of fs.readFileSync(f, "utf8").split(/\r?\n/)) {
    const t = line.trim().split(/\s+/);
    if (t[0] !== "1" || t.length < 15) continue;
    const v = t.slice(2, 14).map(Number);
    const L = [v[3], v[4], v[5], v[6], v[7], v[8], v[9], v[10], v[11], v[0], v[1], v[2]];
    const W = mul(M, L);
    const sub = t.slice(14).join(" ").replace(/\\/g, "/").toLowerCase();
    const base = sub.split("/").pop();
    if (TOP_STUD.test(base)) out.studs.push([W[9], W[10], W[11], -W[1], -W[4], -W[7]]); // position + local -Y axis
    else if (TUBE.test(base)) out.tubes.push([W[9], W[10], W[11]]);
    else studsFromDat(sub, W, out, depth + 1);
  }
}
const r3 = (x) => Math.round(x * 1000) / 1000;
const key = (p) => p.slice(0, 3).map(r3).join(",");

const out = {
  units: "LDU",
  generated: new Date().toISOString().slice(0, 10),
  note: "Subset of nabugo-parts.json and nabugo-ports.json for lineage 06. ports: [type,x,y,z,axis]; type 0 stud (male), 1 tube (female, NOT a socket). 'check' compares registry studs with studs read from ldraw/parts/*.dat.",
  axes: portsReg.axes,
  rules: compat.rules.filter((r) => r.a.type === "stud"),
  positionTolerance: compat.positionTolerance,
  normalTolerance: compat.normalTolerance,
  parts: {},
  pile: { "1": PILE },
};
for (const [id, src] of Object.entries(WANT)) {
  const p = byId.get(src);
  if (!p) throw new Error("no registry record for " + src);
  const reg = portsReg.map[src] || null;
  const dat = { studs: [], tubes: [] };
  studsFromDat(src + ".dat", [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0], dat, 0);
  const datUp = dat.studs.filter((s) => s[4] < -0.99); // normal -Y = up
  const regStuds = reg ? reg.filter((q) => q[0] === 0) : null;
  let agree = null;
  if (regStuds) {
    const A = new Set(regStuds.map((q) => key(q.slice(1)))), B = new Set(datUp.map(key));
    agree = A.size === B.size && [...A].every((k) => B.has(k));
  }
  const ports = reg ? reg : datUp.map((s) => [0, r3(s[0]), r3(s[1]), r3(s[2]), 3]);
  out.parts[id] = {
    d: p.d.replace(/\s+/g, " "), src, b: p.b, s: p.s, ports,
    portSource: reg ? "nabugo-ports.json" : "ldraw/parts/" + src + ".dat (no registry entry)",
    check: { registryStuds: regStuds ? regStuds.length : null, datStuds: datUp.length, datTubes: dat.tubes.length, agree },
  };
}
// colours of the pile, read from ldraw/LDConfig.ldr; weights say how the seeded pile is dyed
const PALETTE = [[84, 0.5], [92, 0.2], [19, 0.15], [72, 0.15]];
out.palette = PALETTE;
out.colors = {};
for (const line of fs.readFileSync(path.join(ROOT, "ldraw/LDConfig.ldr"), "utf8").split(/\r?\n/)) {
  const m = line.match(/!COLOUR\s+(\S+)\s+CODE\s+(\d+)\s+VALUE\s+(#[0-9A-Fa-f]{6})/);
  if (m && PALETTE.some((p) => p[0] === Number(m[2]))) out.colors[m[2]] = { name: m[1], hex: m[3] };
}
// the seed clay: a mug. It has an overhang (the handle), a hole (the grip), a cavity,
// one lump that floats (clay may; a brick may not) and one rod thinner than a stud.
out.clay = { "1": [
  "add box name(Cup) pos(0,-0.36,0) size(0.4,0.46,0.4) round(0.45) k(0) color(terracotta)",
  "cut box name(Hollow) pos(0,-0.2,0) size(0.2667,0.46,0.2667) k(0.02) color(cream)",
  "add box name(Handle) pos(0.4833,-0.36,0) size(0.1833,0.26,0.0667) k(0.03) color(terracotta)",
  "cut round name(GripHole) pos(0.5,-0.36,0) size(0.1,0.16,0.2) k(0.02) color(cream)",
  "add round name(Steam) pos(0,0.3,0) size(0.08,0.06,0.08) k(0) color(cream)",
  "add box name(Spoon) pos(-0.1,0.02,0.04) size(0.02,0.36,0.02) rot(0,0,16) k(0) color(slate)",
].join("\n") };
const file = path.join(__dirname, "parts-subset.json");
fs.writeFileSync(file, JSON.stringify(out));
const rows = Object.entries(out.parts).map(([id, p]) => `${id.padEnd(6)} ${p.d.padEnd(28)} studs reg=${p.check.registryStuds} dat=${p.check.datStuds} agree=${p.check.agree} tubes(dat)=${p.check.datTubes}`);
console.log(rows.join("\n"));
console.log("pile total", Object.values(PILE).reduce((a, b) => a + b, 0), "bytes", fs.statSync(file).size);
