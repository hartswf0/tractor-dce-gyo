// selftest.cjs — lineage 06-clay-to-brick. Runs the representative passage in Chromium.
// Serve the repository root first:  python3 -m http.server 8706 --directory <repo>
// Then:                             node selftest.cjs            (URL override: LEGOMORPH_URL)
const { chromium } = require("playwright");
const path = require("path");
const URL = process.env.LEGOMORPH_URL || "http://localhost:8706/legomorph/lineages/06-clay-to-brick/index.html?seed=1";

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  page.on("requestfailed", (r) => errors.push("request failed: " + r.url()));
  const external = [];
  page.on("request", (r) => { if (!r.url().startsWith("http://localhost:8706/")) external.push(r.url()); });
  await page.goto(URL);
  await page.evaluate(() => window.LegoMorph.ready);

  const out = await page.evaluate(async () => {
    const LM = window.LegoMorph, o = {};
    const brief = (inv) => inv.results.map((r) => r.id + ":" + (r.ok === null ? "n/a" : r.ok ? "ok" : "FAIL")).join(" ");
    o.lineage = LM.lineage;
    o.atLoad = { where: LM.getState().parts.reduce((a, p) => (a[p.where] = (a[p.where] || 0) + 1, a), {}), floor: LM.getState().floor, inv: brief(LM.invariants()) };
    o.clay = LM.getClay();
    // 1. the passage: clay -> bricks from the pile
    const rep = LM.legalize();
    o.report = rep;
    // 2. the morph stays legal at every stop, and parts are conserved
    o.scrub = [];
    for (const u of [0, 0.1, 0.25, 0.4, 0.6, 0.8, 1, 0.5, 1]) {
      const m = LM.morph(u), inv = LM.invariants(), st = LM.getState();
      o.scrub.push({ u, seated: m.seated, pile: m.pile, total: st.parts.length, bonds: st.bonds.length, inv: brief(inv), ok: inv.ok });
    }
    o.final = LM.invariants();
    // 3. the result is a real assembly: pull one brick, illegal presses are refused with a reason, press it back
    const st = LM.getState(), build = st.parts.filter((p) => p.where === "build");
    const bondedAbove = new Set(st.bonds.map((b) => b.a));
    const top = build.filter((p) => !bondedAbove.has(p.id)).sort((a, b) => a.t[1] - b.t[1])[0];   // highest part with nothing on it
    const other = build.find((p) => p.id !== top.id);
    o.ops = [];
    const rec = (name, r) => o.ops.push({ name, ok: r.ok, refusedBy: r.refusedBy || null, reason: r.reason || null, bonds: r.bonds ? r.bonds.length : undefined, fell: r.fell ? r.fell.length : undefined });
    rec("pull top brick " + top.id + " (" + top.part + ")", LM.pull(top.id));
    rec("press into another brick (overlap)", LM.press(top.id, other.t, other.r));
    rec("press in mid air (floating)", LM.press(top.id, [0, -900, 0], top.r));
    rec("press half a stud off (no coincident ports)", LM.press(top.id, [top.t[0] + 10, top.t[1], top.t[2]], top.r));
    rec("press with a 30 degree turn", LM.press(top.id, top.t, [Math.cos(0.5), 0, Math.sin(0.5), 0, 1, 0, -Math.sin(0.5), 0, Math.cos(0.5)]));
    rec("stretch verb", LM.apply({ op: "stretch", id: top.id, k: 2 }));
    rec("press a part that is not in the hand (spawn)", LM.press(other.id, [0, -900, 0], other.r));
    rec("press it back where it was", LM.press(top.id, top.t, top.r));
    const low = build.filter((p) => p.t[1] > -40).sort((a, b) => b.t[1] - a.t[1])[0];
    rec("pull a brick of the bottom course " + low.id, LM.pull(low.id));
    rec("drop it on the pile", LM.apply({ op: "drop", id: low.id }));
    o.afterOps = brief(LM.invariants());
    o.afterOpsWhere = LM.getState().parts.reduce((a, p) => (a[p.where] = (a[p.where] || 0) + 1, a), {});
    o.ldrawHead = LM.exportLDraw().split("\n").slice(0, 12);
    // 4. the pile is finite: a block larger than the pile
    LM.setClay("add box name(Block) pos(0,-0.32,0) size(0.5,0.5,0.5) k(0)");
    const big = LM.legalize();
    o.big = { counts: big.counts, volume: big.volume, loss: big.loss.byReason, refused: big.refusedPresses.length, inv: brief(big.invariants) };
    // 5. back to the seed clay, at morph 0.6 for the picture
    LM.setClay(o.clay);
    LM.legalize({ morph: 0.6 });
    o.shotState = { morph: LM.morph(0.6), inv: brief(LM.invariants()) };
    await LM.settled();
    return o;
  });

  const r = out.report;
  console.log("lineage            ", out.lineage);
  console.log("at load            ", JSON.stringify(out.atLoad));
  console.log("clay (DSL)\n" + out.clay.split("\n").map((l) => "    " + l).join("\n"));
  console.log("lattice            ", JSON.stringify(r.lattice));
  console.log("counts             ", JSON.stringify(r.counts));
  console.log("volume             ", JSON.stringify(r.volume), "(LDU^3; match = bricks / clay)");
  console.log("repair             ", JSON.stringify(r.repair), "plan ms", r.ms);
  console.log("loss               ", r.loss.count, "cells", JSON.stringify(r.loss.byReason), "clay volume in them", r.loss.volume);
  for (const c of r.loss.cells) console.log("    " + c.reason.padEnd(16) + "cell [" + c.cell.join(",") + "]  at [" + c.p.join(",") + "]  clay fill " + c.fill);
  console.log("refused presses    ", r.refusedPresses.length);
  console.log("invariants after legalize (morph 1):");
  for (const i of r.invariants.results) console.log("    " + i.id + " " + (i.ok === null ? "n/a " : i.ok ? "ok  " : "FAIL") + " " + i.detail);
  console.log("scrub:");
  for (const s of out.scrub) console.log("    u=" + String(s.u).padEnd(5) + "seated " + String(s.seated).padEnd(4) + " pile " + s.pile + " total " + s.total + " bonds " + String(s.bonds).padEnd(5) + s.inv);
  console.log("operations on the result:");
  for (const o of out.ops) console.log("    " + (o.ok ? "accepted" : "refused ") + "  " + o.name + (o.ok ? (o.bonds !== undefined ? "  bonds " + o.bonds : "") + (o.fell !== undefined ? "  fell " + o.fell : "") : "  -> " + o.refusedBy + " | " + o.reason));
  console.log("after operations   ", out.afterOps, JSON.stringify(out.afterOpsWhere));
  console.log("export head:\n" + out.ldrawHead.map((l) => "    " + l).join("\n"));
  console.log("finite pile (block)", JSON.stringify(out.big));
  console.log("shot state         ", JSON.stringify(out.shotState));
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(__dirname, "shot.png") });
  console.log("external requests  ", external.length, "page errors", errors.length, errors.slice(0, 5).join(" | "));
  const pass = r.invariants.results.filter((i) => ["I1", "I2", "I3"].includes(i.id)).every((i) => i.ok) && out.scrub.every((s) => s.ok) && errors.length === 0;
  console.log(pass ? "SELFTEST PASS (I1, I2, I3 hold on the result and at every morph stop)" : "SELFTEST FAIL");
  await browser.close();
  process.exit(pass ? 0 : 1);
})().catch((e) => { console.error(e); process.exit(1); });
