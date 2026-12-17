# 05-ports-from-geometry

## Bet
Sort every part by what its ports do, not by its name. Read the ports from `ldraw/` geometry alone: walk each `.dat` tree, compose transforms, take typed ports from the primitives, and derive the receptor lattice (sockets) that the registries lack. Then measure how small the port vocabulary can be.

## Interface
`window.LegoMorph`: `lineage`, `ready`, `getState()` (2,693 shown parts with poses, `where: "pile"|"hand"`, `bonds: []`), `invariants()` (V1–V7 recomputed in the page from `ports.json`, plus I4, I5, I6, I7), `exportLDraw()`, `apply(op)`, `log()`.
Verbs kept: `pick`, `turn`, `drop`. `press` and `pull` are refused with `refusedBy: "P4"`: this table sorts, it forms no bonds. Added: `ports(partId)` → `[{type, gender, p, n, length?}]`, `classOf(partId)` → `{kind, parts, signature, nameKingdoms}`, `part(partId)`, `find(partId)`, `piles()`, `coverage`.
Hand: press a part to pick it up, drag to turn it, tap the table to let go; drag the table to move, wheel or pinch to come closer. One live label follows the part under the hand. No menu, no panel.

## The port vocabulary
23,511 part files (the 23,513 directory entries include 2 folders); 54.0 M triangles walked; 355,477 ports on 17,709 parts.

| Type | Gender · section | Evidence | Parts | Ports |
| --- | --- | --- | ---: | ---: |
| stud | M · r6 × 4 | `stud`, `stud2`, `stud-logo*` … | 7,223 | 189,231 |
| socket | F · r6 × 4 | derived by the socket rule | 12,100 | 87,265 |
| tube | F · r6 (stud seat inside an open tube) | `stud4*`, `stud16*` … | 4,978 | 27,420 |
| bar | M · r4 | `stud3` stub, `handle2`, outward r4 cylinder ≥ 8 long | 4,720 | 15,398 |
| barhole | F · r4 | open studs, inward full r4 cylinder | 3,801 | 21,119 |
| clip | F · r4, lateral | `clip*`, inward partial r4 cylinder | 1,550 | 3,005 |
| pin | M · r6 × 20 | `connect*`, `confric*` | 233 | 393 |
| pinhole | F · r6 bore | `peghole*`, `beamhole`, `connhole*` | 1,513 | 9,513 |
| axle | M · cross | `axle`, outward `axlehol8` | 447 | 632 |
| axlehole | F · cross | `axlehole`, `axl2hole` …, inward `axlehol8` | 908 | 1,501 |

Outside the vocabulary, named and counted: minifig-joint 1,362 parts, duplo-system 458, click-hinge 116, electric 109, hinge-finger 97, other-system 91, gear-tooth 80, wheel-pin 42, wheel-pin-hole 23, bush-lock 11, ball-socket 8, steer-end 7, ball 6.

## The socket rule
A socket is a stud-shaped void under a part: a cylinder r 6, depth 4, axis Y, opening down, tested on the half-pitch lattice (10 LDU; phase from the part's own vertical ports). OPENING: its mouth is the lowest material within a stud radius. FREE: no triangle comes nearer than 5.4 to the axis inside the void. HELD: triangles at 5.4–6.6 touch it from directions that leave no angular gap over 180°. A candidate blocked by less than 1.5 LDU may settle off the nearest surface and counts if held there. A void inside a tube primitive or a vertical bore is that port, not a new socket. Free voids that are touched but not held are listed apart (`w`) and are not ports. The rule reads triangles only (`socket-probe.mjs`).

## What it proves
- MEASURED: the five cases pass. 3001: 8 sockets under 8 studs (+3 tube seats). 3005: 1. 3023: 2 (absent from `nabugo-ports.json`). 3068b: 4 sockets, 0 studs. 3039: 4 sockets, 2 studs.
- MEASURED: studs agree with `nabugo-ports.json` on 7,417 of 7,831 shared parts (94.7%); 24,614 of my 24,616 studs are in the registry. All 2,335 registry-only studs are primitives the registry names studs by file name: Duplo `stud7/7a` 2,107, underside cross `studxa/stud12` 137, Scala and Quatro 84, others 7 (2 of them plain studs). Tubes: 93.0% found by axis line.
- MEASURED: against the LDCad shadow library (hand-written by another author, never read by the derivation), 10,563 parts with downward stud holes: recall 88.4% of 64,451 sites, precision 84.5% (91.2% for sockets on the part's own lattice), 81.0% of parts identical, 93.4% of parts with every shadow site found.
- MEASURED coverage (a part is fully described when it has a feature and all its feature types are in the vocabulary; share of 23,511 files): stud + socket 18.1% → + tube 30.8% → + bar 42.7% → + barhole 55.2% → + pinhole 59.1% → + axlehole 62.5% → + clip 65.4% → + minifig-joint 71.2% → + duplo-system 73.2% → + axle 74.9% → + pin 75.9% … all 22 types 78.4%. If tube seats and underside stubs count as structure, not ports, stud + socket alone give 37.8%. 5,089 files (21.6%) show no connection feature.
- MEASURED: 949 behaviour kinds (which type faces which way) and 3,321 signatures (with counts, footprint, stack height). 9 kinds cover 50% of the 18,422 parts with features, 50 cover 80%, 336 cover 95%; signatures need 34, 628, 2,400; 1,911 signatures hold one part.
- MEASURED: name and behaviour disagree. The name kingdom explains 30.9% of the entropy of the behaviour kind (6.16 → 4.26 bits). Only 25.4% of parts sit in the majority kind of their kingdom. OTHER splits into 362 kinds, TECHNIC 229, MINIFIG 162, BRICK 158. The kind of 3039 (stud up, socket down, tube down) holds 998 parts from 28 kingdoms; "socket down" spans 29. The name taxonomy's SLOPE holds 127 parts; 791 descriptions begin with "Slope" and fall into 33 kinds.
- MEASURED discoveries: 8,011 sockets on 1,749 parts lie off the part's own stud lattice (half-pitch seats that LDCad omits, e.g. two under 2450); a stud fits every vertical pin hole (the probe finds the 5 bores of 32316); minifig torsos form one class of 787 by their hand clips.
- STRUCTURAL: the derivation (`ldraw-walk`, `primitive-ports`, `socket-probe`, `derive`, `build-ports`) contains no part id, name, or family; file names appear only in `primitive-ports.mjs`. Part ids appear only in the measuring script and the self-test.
- JUDGED: the minimal property set is three sections (r 6, r 4, cross) × two genders, plus grip direction (axial or lateral) and length. Socket and tube mate with the same stud, so tube is a position, not a property; pin and pinhole are the r 6 pair made long. Ten names, six properties.
- UNKNOWN: side-facing sockets (LDCad lists 2,451, e.g. the back of 4070); how many of the 5,089 portless files truly have no port.

## What failed
- Features drawn with raw polygons are invisible to a primitive walk. Presence recall against LDCad: socket 98.7%, barhole 97.6%, bar 94.6%, axle 89.1%, pin 86.8%, pinhole 85.5%, clip 85.1%, axlehole 75.9%, finger and click hinges 16.3%. So "fully described" is an upper bound.
- Thin-walled and tubeless parts do not hold a stud in any single void: 733 (Brick 10 x 10) gives 0 of 100, windscreen 21 gives 0 of 8. Counting touched-only voids lifts recall to 93.6% but only 23.7% of those 45,724 candidates are real, so they stay out of the ports.
- Settling up to 3.5 LDU made false sockets in train rails; cut to 1.5 LDU (keeps the minifig foot holes, which sit 1 LDU off the lattice).
- Bars, bar holes and hand-drawn clips are inferred from plain r 4 cylinders and BFC INVERTNEXT parity: 4,098 parts carry the flag `section-inferred`. Ball joints (plain spheres) are not found.
- The page draws each part as a box with ports, tumbled by box stacking, not physics. The five build operations are not implemented.

## How to reproduce
`node build-ports.mjs` (about 30 s on 4 cores → `ports.json`, `names.json`), `node build-taxonomy.mjs` (→ `behaviour-taxonomy.json`, `coverage.json`), `python3 -m http.server 8705 --directory <repo>`, `node selftest.cjs` (prints V1–V7, I4–I7; writes `shot.png`). One part: `node build-ports.mjs 3001`.

## Next stepping stone
Give lineages 02 and 03 `ports.json` as their registry: 12,100 parts with sockets instead of none. Then probe the other five directions with the same rule, and replace the single-void HELD test with a collective one (a set of touched voids whose contacts oppose) to recover tubeless parts.
