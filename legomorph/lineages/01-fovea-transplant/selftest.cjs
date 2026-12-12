// Self-test for lineage 01-fovea-transplant.
// Serve the repository root first:  python3 -m http.server 8701 --directory <repo>
// Then:  node selftest.cjs            (optional: BASE=http://localhost:8701 node selftest.cjs)
// It drives the page only through window.LegoMorph and through real pointer input, prints the
// invariant report, and writes shot.png next to this file.
const path = require("path");
const { chromium } = require("playwright");

const BASE = process.env.BASE || "http://localhost:8701";
const URL = BASE + "/legomorph/lineages/01-fovea-transplant/index.html?seed=1";
const I = [1, 0, 0, 0, 1, 0, 0, 0, 1], Y90 = [0, 0, 1, 0, 1, 0, -1, 0, 0];
let failed = 0;
const check = (name, ok, detail) => { if (!ok) failed += 1; console.log((ok ? "  ok   " : "  FAIL ") + name + (detail ? "  ->  " + detail : "")); };

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, hasTouch: true });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("requestfailed", (r) => errors.push("request failed " + r.url()));
  const offsite = [];
  page.on("request", (r) => { if (!r.url().startsWith(BASE) && !r.url().startsWith("data:") && !r.url().startsWith("blob:")) offsite.push(r.url()); });
  await page.goto(URL);
  await page.evaluate(() => window.LegoMorph.ready);
  const LM = (fn, arg) => page.evaluate(fn, arg);
  const apply = (op) => LM((o) => window.LegoMorph.apply(o), op);
  const state = () => LM(() => window.LegoMorph.getState());
  const take = async (part) => { const s = await state(); const p = s.parts.find((x) => x.part === part && x.where === "pile"); if (!p) throw new Error("pile has no " + part); return p.id; };
  const place = async (part, t, r) => { const id = await take(part); const a = await apply({ op: "pick", id }); const b = await apply({ op: "press", id, t, r: r || I }); return { id, pick: a, press: b }; };

  console.log("\n== 0. load: " + URL);
  const s0 = await state();
  const count = {}; for (const p of s0.parts) count[p.part] = (count[p.part] || 0) + 1;
  check("interface: lineage, ready, getState, apply, log, invariants, exportLDraw", await LM(() => ["getState", "apply", "log", "invariants", "exportLDraw"].every((k) => typeof window.LegoMorph[k] === "function") && window.LegoMorph.lineage === "01-fovea-transplant" && window.LegoMorph.ready instanceof Promise));
  check("getState shape: units, rev, floor{y,studded}, parts[{id,part,color,t,r,where}], bonds", s0.units === "LDU" && s0.rev === 0 && typeof s0.floor.y === "number" && typeof s0.floor.studded === "boolean" && s0.parts.every((p) => p.id && p.part && Number.isFinite(p.color) && p.t.length === 3 && p.r.length === 9 && p.where === "pile") && Array.isArray(s0.bonds), JSON.stringify(s0.floor));
  check("starter pile (seed=1) holds the contract parts", ["3001", "3003", "3004", "3005", "3020", "3022"].every((k) => count[k] >= 4) && ["3023", "3024", "3039", "3068b"].every((k) => count[k] >= 2), JSON.stringify(count));
  const audit = await LM(() => window.LegoMorph.audit());
  check("registry studs agree with studs read from ldraw/parts/*.dat (second method)", audit.filter((a) => a.portRow === "registry").every((a) => a.studsAgree && a.boxAgree), audit.filter((a) => a.portRow === "registry").length + " parts agree; from .dat only: " + audit.filter((a) => a.portRow !== "registry").map((a) => a.part).join(","));

  console.log("\n== 1. representative passage");
  const A = await take("3001");
  const rimA = await LM((id) => window.LegoMorph.screenOf(id), A);
  const pickA = await apply({ op: "pick", id: A });
  check("pick a 2x4 from the pile -> hand", pickA.ok && (await state()).parts.find((p) => p.id === A).where === "hand", A + " was seen at rho " + rimA.rho.toFixed(2) + " (" + rimA.tier + "), lens scale " + rimA.lensScale.toFixed(2));
  const pressA = await apply({ op: "press", id: A, t: [0, -24, 0], r: I });
  check("press it on the floor at the fovea: rests (P6), no bond", pressA.ok && pressA.bonds.length === 0, JSON.stringify(pressA));
  const B = await take("3001");
  await apply({ op: "pick", id: B });
  const air = await apply({ op: "press", id: B, t: [0, -200, 0], r: I });
  check("press in mid-air is refused with P4/P6/I3", !air.ok && ["P4", "P6", "I3"].includes(air.refusedBy), air.reason);
  const over = await apply({ op: "press", id: B, t: [10, -30, 0], r: I });
  check("overlapping press is refused with P5", !over.ok && over.refusedBy === "P5", over.reason);
  const half = await apply({ op: "press", id: B, t: [10, -48, 0], r: I });
  check("half-pitch press (studs meet no socket) is refused", !half.ok && ["P4", "P5"].includes(half.refusedBy), half.reason);
  const tilt = await apply({ op: "press", id: B, t: [0, -48, 0], r: [Math.SQRT1_2, 0, Math.SQRT1_2, 0, 1, 0, -Math.SQRT1_2, 0, Math.SQRT1_2] });
  check("press at 45 degrees is refused with P2", !tilt.ok && tilt.refusedBy === "P2", tilt.reason);
  const pressB = await apply({ op: "press", id: B, t: [0, -48, 0], r: I });
  const portsA = await LM((id) => window.LegoMorph.portsOf(id), A), portsB = await LM((id) => window.LegoMorph.portsOf(id), B);
  const coincide = pressB.ok && pressB.bonds.every((b) => {
    const pa = (b.a === A ? portsA : portsB).find((q) => q.id === b.aPort), pb = (b.b === A ? portsA : portsB).find((q) => q.id === b.bPort);
    return pa && pb && pa.gender === "male" && pb.gender === "female" && Math.hypot(pa.wp[0] - pb.wp[0], pa.wp[1] - pb.wp[1], pa.wp[2] - pb.wp[2]) < 0.01 && pa.wn[0] * pb.wn[0] + pa.wn[1] * pb.wn[1] + pa.wn[2] * pb.wn[2] < -0.999;
  });
  check("press onto the first part: 8 bonds, each a coincident stud/receptor pair with opposed normals", pressB.ok && pressB.bonds.length === 8 && coincide, pressB.ok ? pressB.bonds.length + " bonds, first " + JSON.stringify(pressB.bonds[0]) : pressB.reason);
  for (const verb of ["melt", "blend", "taper", "stretch", "resize", "cut", "mirror", "spawn"]) {
    const r = await apply({ op: verb, id: B });
    check("clay verb " + verb + " is refused by property", !r.ok && /^P[1-8]$/.test(r.refusedBy), r.reason);
  }
  const C0 = await take("3005"); await apply({ op: "pick", id: C0 });
  const squash = await apply({ op: "turn", id: C0, r: [2, 0, 0, 0, 1, 0, 0, 0, 1] });
  check("turn with a scaling matrix is refused with P1", !squash.ok && squash.refusedBy === "P1", squash.reason);
  await apply({ op: "drop", id: C0 });
  const stuck = await apply({ op: "pick", id: A });
  check("pick of a part with a part bonded above is refused", !stuck.ok && stuck.refusedBy === "P4", stuck.reason);

  console.log("\n== 2. scripted build");
  await apply({ op: "pick", id: B }); await apply({ op: "drop", id: B });             // take the top part off again
  await apply({ op: "pick", id: A }); await apply({ op: "press", id: A, t: [0, -24, 0], r: I });
  const steps = [
    ["3001", [0, -24, 40], I, 0], ["3001", [20, -48, 20], Y90, 8], ["3003", [-20, -48, 20], I, 4], ["3020", [0, -56, 20], I, 8],
    ["3039", [-20, -80, 30], I, 4], ["3005", [10, -80, 10], I, 1], ["3024", [30, -64, 10], I, 1], ["3023", [20, -64, 30], I, 2],
    ["3004", [-120, -24, -60], I, 0], ["3004", [-120, -48, -60], I, 2], ["3004", [-120, -72, -60], I, 2], ["3068b", [110, -8, -70], I, 0],
  ];
  const ids = [A];
  for (const [part, t, r, want] of steps) {
    const res = await place(part, t, r);
    ids.push(res.id);
    check("press " + part + " at " + JSON.stringify(t) + ": " + want + " bonds", res.press.ok && res.press.bonds.length === want, res.press.ok ? res.id : res.press.reason);
  }
  const smooth = await take("3005"); await apply({ op: "pick", id: smooth });
  const onTile = await apply({ op: "press", id: smooth, t: [110, -32, -70], r: I });
  check("press on a studless top: it touches, nothing clutches -> P4", !onTile.ok && onTile.refusedBy === "P4", onTile.reason);
  await apply({ op: "drop", id: smooth });
  const [s2, s3] = [ids[10], ids[11]];                // middle and top of the 3-stack
  const pull = await apply({ op: "pull", id: s2 });
  const afterPull = await state();
  check("pull the middle of a 3-stack: bonds break, the top part loses support and falls to the pile", pull.ok && pull.fell.length === 1 && pull.fell[0] === s3 && afterPull.parts.find((p) => p.id === s3).where === "pile", JSON.stringify(pull));
  await apply({ op: "press", id: s2, t: [-120, -48, -60], r: I });
  await apply({ op: "pick", id: s3 }); await apply({ op: "press", id: s3, t: [-120, -72, -60], r: I });

  console.log("\n== 3. a real pointer: drag a part from the pile onto the build");
  await LM(() => window.LegoMorph.settled());
  const sA = await state();
  const loose = sA.parts.find((p) => p.part === "3003" && p.where === "pile" && p.r.every((v, i) => Math.abs(v - (i % 4 === 0 ? 1 : 0)) < 1e-9)) || sA.parts.find((p) => p.part === "3003" && p.where === "pile");
  const from = await LM((id) => window.LegoMorph.screenOf(id), loose.id);
  const to = await LM(() => window.LegoMorph.screenOfPoint([20, -52, -10]));          // over the free studs of the cross part
  const logBefore = (await LM(() => window.LegoMorph.log())).length;
  await page.mouse.move(from.x, from.y); await page.mouse.down();
  for (let i = 1; i <= 24; i++) { await page.mouse.move(from.x + (to.x - from.x) * i / 24, from.y + (to.y - from.y) * i / 24); await page.waitForTimeout(16); }
  const tagText = await page.evaluate(() => document.getElementById("tag").textContent);
  await page.mouse.up();
  const sB = await state(), logAfter = await LM(() => window.LegoMorph.log());
  const dragged = sB.parts.find((p) => p.id === loose.id);
  check("mouse drag: pick + press through the same kernel, bonded where ports coincide", dragged.where === "build" && sB.bonds.some((b) => b.a === loose.id || b.b === loose.id) && logAfter.length === logBefore + 2, loose.id + " -> t " + JSON.stringify(dragged.t) + ", live label: \"" + tagText + "\", log +" + (logAfter.length - logBefore));
  // the same gesture with touch pointers, released at the rim: the part goes back to the pile
  const cdp = await ctx.newCDPSession(page);
  const loose2 = sB.parts.find((p) => p.where === "pile" && p.part === "3022");
  const f2 = await LM((id) => window.LegoMorph.screenOf(id), loose2.id);
  const touch = (type, x, y) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y, id: 1 }] });
  await touch("touchStart", f2.x, f2.y);
  for (let i = 1; i <= 12; i++) { await touch("touchMove", f2.x + (720 - f2.x) * i / 12, f2.y + (450 - f2.y) * i / 12); await page.waitForTimeout(16); }
  const held = (await state()).parts.find((p) => p.id === loose2.id).where;
  for (let i = 1; i <= 12; i++) { await touch("touchMove", 720 + (1425 - 720) * i / 12, 450 + (60 - 450) * i / 12); await page.waitForTimeout(16); }
  await touch("touchEnd", 0, 0);
  const sC = await state();
  check("touch drag: carried in the hand, let go at the rim (rho >= 0.83) -> drop, back in the pile", held === "hand" && sC.parts.find((p) => p.id === loose2.id).where === "pile", loose2.id + " held=" + held + ", last ops " + JSON.stringify((await LM(() => window.LegoMorph.log())).slice(-2).map((e) => e.op)));

  console.log("\n== 4. invariants");
  const inv = await LM(() => window.LegoMorph.invariants());
  for (const r of inv.results) check(r.id, r.ok, r.detail);
  check("all invariants", inv.ok && !inv.breaker.tripped, "rev " + inv.rev);
  const fin = await state();
  const bondedParts = new Set(fin.bonds.flatMap((b) => [b.a, b.b]));
  check("scripted build has at least 6 bonded parts", bondedParts.size >= 6, bondedParts.size + " bonded parts, " + fin.bonds.length + " bonds, " + fin.parts.filter((p) => p.where === "build").length + " in build, " + fin.parts.filter((p) => p.where === "pile").length + " in pile");
  const text = await LM(() => window.LegoMorph.exportLDraw());
  const type1 = text.split("\n").filter((l) => l.startsWith("1 "));
  const back = await LM((t) => window.LegoMorph.importLDraw(t.split("\n").filter((l) => !l.includes("!LEGOMORPH")).join("\n")), text);
  check("exportLDraw: one type-1 line per part; import of bare type-1 lines re-derives the bond graph", type1.length === fin.parts.length && back.bonds.length === fin.bonds.length, type1.length + " lines, " + back.bonds.length + " bonds re-derived; e.g. " + type1[0]);
  const replay = await LM(() => window.LegoMorph.verifyReplay());
  check("the log replays to the same state", replay.ok, replay.detail);
  const sub = await LM(() => window.LegoMorph.substrate());
  check("JSON substrate is live", sub.rev === fin.rev && sub.parts.length === fin.parts.length, "zones: " + JSON.stringify(sub.parts.reduce((m, p) => { m[p.zone] = (m[p.zone] || 0) + 1; return m; }, {})));
  check("no page errors, no request outside the repository server", errors.length === 0 && offsite.length === 0, errors.concat(offsite).join(" | ") || "clean");

  await LM(() => window.LegoMorph.view({ yawDeg: 38, pitchDeg: 40, dist: 640, focus: [0, 0, 0] }));
  await LM(() => window.LegoMorph.settled());
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(__dirname, "shot.png") });
  console.log("\nshot.png written (1440x900 @2x). refusals by property: " + inv.results[6].detail.split(": ").pop());
  console.log(failed ? "\nSELFTEST FAILED: " + failed + " check(s)" : "\nSELFTEST PASSED");
  await browser.close();
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error("SELFTEST ERROR", e); process.exit(2); });
