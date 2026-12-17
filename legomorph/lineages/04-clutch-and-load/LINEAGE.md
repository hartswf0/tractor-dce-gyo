# Lineage 04: clutch and load

## Bet
A bond has strength, and the builder learns structure from it. Each stud-in-socket pair holds a finite pull. Weight acts on every part (P6). An overloaded pair lets go, and the parts that lose their path to the floor fall back to the pile. There is no dialog and no rule text for load: the bridge sags, the strained seam whitens and creaks, and then it holds or it falls.

## Interface
`window.LegoMorph` as the contract defines it: `lineage`, `ready`, `getState()` (with `floor:{y:0, studded:true, pitch:20, phase:[10,10]}`), `apply(op)`, `log()`, `invariants()`, `exportLDraw()`. Additions:
- `loads()` -> `[{a, aPort, b, bPort, joint, p:[x,y,z], demand, capacity, ratio, net, unit:"N", slipped?}]`, one entry per bond. `demand` is the tension on the pair, `net` the signed axial force (negative is compression).
- `apply` reply and `log()` carry material events: `{rev, material:true, op:"letgo", bond, demand, capacity, cause}` and `{rev, material:true, op:"fall", id, cause, t, r}`. Replay uses only the five verbs; the events follow from them.
- `drop` takes an optional `t` (where the hand lets go). `importLDraw(text)` -> `{parts, bonds}` (pure). `ports(id)` -> world ports. `mass(id)`, `deflection()`, `refusals()`, `check(pressOp)` (dry run), `passage.bridge()` (the scripted passage as operations), `view.hold` (keeps the frame before a let-go, for the screenshot).
- Bond convention: `a` is the stud owner or `"floor"`, `b` the socket owner. Port ids: `sN` studs in registry order, `rN` derived sockets, `s@x,z` floor studs.
- URL: `?seed=1` loads the pile only. `?seed=1&passage=bridge` also plays the scripted build, so a person can pull a support by hand.
- Hand: drag a part to take it (a part with something bonded above needs a longer tug, which is `pull`); release on studs to press; release elsewhere to drop; tap a loose part, or wheel / R / second finger while carrying, to turn it a quarter.

## The load model
Files: `material.json` (every constant), `kernel.mjs` (`solve`, `evaluate`), no numbers in code except tolerances.
- Parts are rigid bodies with 6 degrees of freedom. The floor is fixed.
- Each clutch pair is four grip points on the stud rim (radius 6 LDU). Each grip point is three equal linear springs: one along the stud axis, two across. Static equilibrium under gravity (+Y) is solved by direct stiffness (dense Gaussian elimination).
- Demand of a pair = sum of axial tension on its four grip points. Capacity = `clutch.force_N` = 1.0 N. Compression and shear have no limit.
- If the worst pair exceeds capacity it lets go and the system is solved again (a zipper). Parts with no bond path to the floor fall and become loose pile parts. The result is a pure function of the build, so it replays.
- Mass from volume: a shell of wall 4 LDU, open at the socket face, plus solid studs, times ABS density 1.05 g/cm3. 2 x 4 brick = 2.31 g.
- Receptor lattice (the known gap): one socket at the centre of every 20 LDU cell of the box's local +Y face, taken from the box `b`; the count is checked against footprint `s`. Tubes stay in the data and are never used as sockets.
Where it is wrong:
- 1.0 N per pair is an order-of-magnitude figure from memory, not a measurement. Every outcome scales with it.
- Compression is carried at the stud rim (lever 12 LDU for one row), not at the wall edge (10 LDU): about 20 percent optimistic for one-row seams.
- First-yield removal, no plastic redistribution, no friction after slip, no bending of plates, no bracing by side faces.
- The hand's own press force is not a load. Statics only: no impact, no swing. A fallen sub-assembly breaks into loose parts and lands at the nearest free place, not where dynamics would put it.
- The floor is an unbounded baseplate, so a tower cannot topple; its floor bonds can only let go.
- `clutch.slip_ldu` (0.25) sets only the size of the visible sag. It is chosen so the sag can be seen; it is not measured.

## What it proves
- MEASURED: one build, two outcomes, same numbers. Bridge of three plates (18 studs between supports) on two towers, two 2 x 4 bricks near the right tower. Both supports: max ratio 0.062. Pull left tower top: root pairs carry 0.738 N of 1.000 N and it holds. Pull right tower top: 1.266 N > 1.000 N, both root pairs let go, 3 plates and 2 bricks fall to the pile.
- MEASURED: the solver equals a hand calculation, M/(24) - V/8 per root pair: 18.10 N.LDU gives 0.738 N; 30.78 N.LDU gives 1.266 N.
- MEASURED: I1 to I7 pass after the build, after the collapse and at the end. Part count 44 before and after. Replay of 23 operations on a fresh page reproduces the state and the 7 material events.
- MEASURED: refusals name a property: overlap P5, floating P4, off-lattice P5, scaled matrix P1, unknown verb P1.
- MEASURED: mouse (1440 x 900) and touch (390 x 844) pointer events drive pick, press, pull and drop; pulling a brick from under another makes the upper one fall.
- MEASURED: stud positions of all 13 part types match `ldraw/parts/*.dat` read by a second method (`tools/make-subset.py`).
- STRUCTURAL: demand does not depend on `slip_ldu` (all springs share one stiffness). The kernel has no branch on a part id or name; `scan.mjs` checks this for I5. Every refusal leaves through one function that requires a property.
- JUDGED: the sag and the white seam read as strain in `shot.png`. Nobody but the builder has judged it.
- UNKNOWN: whether a builder learns the lever rule from this without being told. Whether the creak sound helps (not heard in headless runs). Behaviour of a bond that slips while the structure still stands (`slipped:true`), which no test reached. The circuit breaker never fired.

## What failed
- With real constants a plate bridge does not fail under its own weight at table scale: by this model a 2-wide plate needs about 27 studs of cantilever on one row (computed, not built). The passage therefore needs a long span plus a load. The constants were kept; the passage was changed.
- `3023` has no registry entry. The subset tool follows the LDraw "~Moved to 3023b" header. This is data work, not kernel code.
- A phone in portrait shows only the middle of the pile; the rest needs a two-finger pan.
- The slope (`3039`) is a box for exclusion and mass.

## How to reproduce
`python3 -m http.server 8704 --directory <repo>` then `node legomorph/lineages/04-clutch-and-load/selftest.cjs`. It prints the numbers above and writes `shot.png` (the strained bridge in the frame before it lets go), `shot-hold.png`, `shot-after.png`. By hand: open `index.html?seed=1&passage=bridge` and drag either tower's top brick out.

## Next stepping stone
Replace first-yield with a limit analysis (each pair capped at capacity, solved as a small linear program) and add one-sided contact, so that a tower on a plain table can topple and a braced wall can be told from a stack. Then measure the real clutch force of one pair and put it in `material.json`.
