# Material Contract: brick v0

This file is the stable bar for every Lego Morph lineage.
A lineage may add to this contract. A lineage must not weaken it without a written reason in its `LINEAGE.md`.

The rule behind the contract: **the material is the source of each interaction.**
A part never gets its own code path. To add a part is to add data.

## Units and frame

- Unit: LDU. Stud pitch 20. Brick height 24. Plate height 8. Stud height 4.
- LDraw frame: Y points down. "Up" is -Y.
- Part origin for a standard brick: centre of the top face. Example `3001` (Brick 2 x 4): bounding box `[-40,-4,-20, 40,24,20]`, 8 studs at `y=0`.

## Properties of the material

| Id | Property | Meaning |
| --- | --- | --- |
| P1 | Rigid | A part does not bend, stretch, taper, blend, melt, cut, or scale. |
| P2 | Quantized pose | A free part has any pose. A bonded part has a pose that its bonds fix: lattice position and one of 24 axis-aligned orientations, unless a joint declares a free axis. |
| P3 | Ports | The interactive surface of a part is its set of ports: `{type, gender, p, n}`. Nothing else on the part takes part in assembly. |
| P4 | Clutch | A bond exists only where two compatible ports coincide: positions equal within tolerance, normals opposed. The rule table is data (`ldraw-affordance/library/compatibility.json`). |
| P5 | Exclusion | Two parts never occupy the same volume. |
| P6 | Weight | An unbonded part falls until the floor, the pile, or another part holds it. |
| P7 | Reversible | Every bond can come apart. No glue. A part that comes off is the same part as before. |
| P8 | Conserved | Parts are not created or destroyed during a session. Pile plus hand plus build is constant. |

## Verbs

These verbs follow from the properties. A lineage that needs another verb must derive it from a property and say which one.

`pick` · `carry` · `turn` · `press` · `pull` · `drop`

The operations that Fovea Morph gives to clay are illegal for this material:
blend, melt, taper, stretch, resize, cut, mirror-as-copy, spawn-from-nothing.

## Invariants (machine-checked)

| Id | Invariant |
| --- | --- |
| I1 | No two parts overlap in volume (stud-into-socket overlap of a declared bond is the only exception). |
| I2 | Every recorded bond names two ports that are compatible by the rule table and coincident within tolerance. |
| I3 | Every part in the build has a bond path to the floor or baseplate, or rests on the floor. No floating parts. |
| I4 | Part count is conserved across every operation. |
| I5 | The kernel source contains zero branches on a part id, part name, or family name. |
| I6 | Export then import gives the same parts, poses, and bond graph. |
| I7 | Every rejected operation returns a material reason: which property or invariant refused it. |

## Data in this repository

| Asset | Path | Content |
| --- | --- | --- |
| Port registry | `nabugo-ports.json` | 7,831 parts, 44,329 ports. `map[partId] = [[type, x, y, z, axisIdx]]`; type 0 stud (male), 1 tube (female); axes `[+X,-X,+Y,-Y,+Z,-Z]`. |
| Part registry | `nabugo-parts.json` | 16,910 parts: `{id, d, c, b:[AABB], s:[footprint], h}`. |
| Port engine | `ldraw-affordance/src/engine.js` | `compatibility`, `snapChild`, `inspectSeam`, `bestConnection`, `findCoincidentConnections`, `toLDraw`. Pure math. |
| Geometry oracle | `ldraw-affordance/src/ldraw-connectors.js` | `LDrawConnectorOracle` reads stud primitives from `.dat` files. `verifyStudClick` reports a click only when parts truly coincide. |
| Calibrated parts | `ldraw-affordance/library/core.json` | 19 hand-calibrated parts with stud, pin, and axle ports. |
| Snap index | `wag-viewer-prime-integration-20251112-055341 copy/ldraw-connectivity-index.json` | 3,004 parts from the LDCad shadow library; includes clip, finger-grip, technic-hole. |
| LDraw library | `ldraw/` | `parts/` 23,513 files, `p/` 1,715 files, `LDConfig.ldr`. |
| Name taxonomy | `taxonomy_data.js`, `taxonomizer.html` | 33,820 parts sorted by keywords in the part name. It holds no connection logic. |
| three.js 0.180 | `legomorph/vendor/three/` | `three.module.min.js`, `addons/loaders/LDrawLoader.js`, `addons/controls/OrbitControls.js`. |
| Fovea Morph | `legomorph/reference/fovea-morph.html` | The source tool. |

## Known gaps in the data

- **Tubes are not sockets.** The port registry records real tubes. `3001` has 8 studs and 3 tubes. `3005` (Brick 1 x 1) has 1 stud and 0 tubes. `3023` (Plate 1 x 2) has no entry. A stud does not coincide with a tube centre; it seats between tube and wall. The receptor lattice under a part must be derived from the footprint `s` and the box `b`, or from geometry.
- **Axes, pins, clips, and hinges** have ports only in `core.json` (19 parts) and in the snap index, where orientation is dropped and some positions are null.
- **`LDRAW-ASSEMBLY-GRAMMAR.md`** gives stud heights that disagree with the real part origins. Trust the registries and the `.dat` files.

## Program interface

Every lineage page exposes the same object, so a critic can check any lineage without reading its code.

```js
window.LegoMorph = {
  lineage: "02-pile-is-palette",
  ready: Promise,              // resolves when the page can accept operations
  getState(),                  // {units:"LDU", rev, parts:[{id, part, color, t:[x,y,z], r:[9], where:"pile"|"hand"|"build"}],
                               //  bonds:[{a, aPort, b, bPort, joint}]}
  apply(op),                   // {op:"pick"|"turn"|"press"|"pull"|"drop", ...} -> {ok:true, rev} | {ok:false, reason, refusedBy:"P5"|"I3"|...}
  log(),                       // every accepted operation since load, in order
  invariants(),                // {ok, results:[{id:"I1", ok, detail}]}
  exportLDraw(),               // string, LDraw line type 1
}
```

`r` is a row-major 3 x 3 rotation matrix. `t` is in LDU in the LDraw frame.

### Operations

| Operation | Shape | Accepted when |
| --- | --- | --- |
| pick | `{op:"pick", id}` | The part is in the pile, or in the build with no part bonded above it. The part goes to the hand. |
| turn | `{op:"turn", id, r:[9]}` | The part is in the hand. |
| press | `{op:"press", id, t:[x,y,z], r:[9]}` | The part is in the hand, the volume is free (P5), and the pose forms at least one bond or rests on the floor (P4, P6). The reply lists the bonds: `{ok:true, rev, bonds:[...]}`. |
| pull | `{op:"pull", id}` | The part is in the build. Its bonds break. The part goes to the hand. |
| drop | `{op:"drop", id}` | The part is in the hand. The part returns to the pile. |

`getState()` also returns `floor: {y, studded}`. The floor is the plane `y = floor.y`; a brick that rests on it has its bottom face on that plane. `studded` says whether the floor acts as a baseplate with a stud at every lattice point.

### Starter pile

With the URL parameter `?seed=1`, every brick lineage loads the same deterministic pile. The pile holds at least 4 each of `3001`, `3003`, `3004`, `3005`, `3020`, `3022`, and 2 each of `3023`, `3024`, `3039`, `3068b`. A lineage may add more parts.

A lineage whose bet needs other verbs (for example 05 and 06) documents them in the "Interface" section of its `LINEAGE.md` and keeps `getState()`, `invariants()`, and `exportLDraw()`.
A lineage for a material other than brick states its own properties, verbs, and invariants in the same three-table form.
