# Oracle report: a second reading of part geometry

Written by the invariant critic, before reading any lineage. All numbers below are MEASURED with
`legomorph/verify/geometry-oracle.mjs` on this repository (`ldraw/`, `nabugo-ports.json`, `nabugo-parts.json`).

## Method

- Source: `ldraw/parts/<id>.dat`, parsed recursively. Line type 1 references are resolved, lower-cased and with
  backslashes turned to slashes, against `ldraw/parts` (and `parts/s`), then `ldraw/p` (and `p/48`, `p/8`).
  Matrices and offsets are composed down the tree. `nabugo-ports.json` and `nabugo-parts.json` are not read.
- Stud: a reference to a stud primitive. Position is the primitive origin (centre of the stud base). Axis is the
  primitive's local -Y after the composed matrix, normalised.
- Body box: bounding box of every vertex of line types 2, 3 and 4, excluding seatable stud primitives.
- Socket rule: take the vertices on the lowest plane of the body (`y = max y`). Their X-Z rectangle is the underside
  footprint. One socket per 20 x 20 LDU cell of that rectangle, at the cell centre, on the bottom plane, normal +Y.
  Two refinements: a bottom outline inset by at most 2 LDU (the groove of a tile) uses the body box as the rectangle;
  a cell whose centre is covered by a face lying in the bottom plane is closed and gets no socket.
- `socketConfidence: "low"` when any of these holds: no flat underside; the bottom outline is not a rectangle (its
  convex hull fills less than 98% of its box); a side is not a multiple of 20 LDU; the lowest outline covers less
  than 95% of the body box (stepped or sloped underside); a cell is closed; the part has non-System studs or studs
  that point down; a subfile is missing.
- `boxLike: false` when the top face or the bottom face covers less than 90% of the body box (slopes). The checker
  then treats a box overlap with that part as INCONCLUSIVE, not FAIL.

## Which primitives count as a seatable stud

Decided from the description line of the 80 `stud*.dat` files in `ldraw/p`.

| Class | Primitives | Treatment |
| --- | --- | --- |
| Seatable System stud | `stud`, `studa`, `stud2`, `stud2a`, `stud6`, `stud6a`, `stud9`, `stud10`, `stud13`, `stud15`, `stud17`, `stud17a`, `stud26`, `studp01`, `studel`, `studh`, `studhl`, `studhr`, `studx`, `studxa`, `studline`, `stud-logo*`, `stud2-logo*` | A stud port. Left out of the body box. |
| Underside | `stud3*`, `stud4*`, `stud12`, `stud16*`, `stud18a`, `stud21a`, `stud22a`, `stud23*`, `stud2s*` | Body geometry. `stud4*` positions are kept as hollow tubes. |
| Other systems | Duplo `stud7*`, `stud8*`, `stud11`, `stud20`, `stud27*`, `stud28*`; Scala `stud5`, `stud19`, `stud24`; Quatro `stud14`, `stud25`; `mstud*`, `zstud`, `clikitsstud`, `hipstud*` | Recorded, not seatable, kept in the body box. The part gets low socket confidence. |

The `stug*` group files are not in the list: the parser descends into them and finds their studs.

## The ten starter parts

| Part | Description | Studs | Sockets | Body box (LDU) | Confidence | Expected |
| --- | --- | --- | --- | --- | --- | --- |
| 3001 | Brick 2 x 4 | 8 at y=0 | 8 at y=24 | [-40,0,-20, 40,24,20] | high | 8 and 8: met |
| 3003 | Brick 2 x 2 | 4 | 4 at y=24 | [-20,0,-20, 20,24,20] | high | |
| 3004 | Brick 1 x 2 | 2 | 2 at y=24 | [-20,0,-10, 20,24,10] | high | |
| 3005 | Brick 1 x 1 | 1 | 1 at y=24 | [-10,0,-10, 10,24,10] | high | 1 and 1: met |
| 3020 | Plate 2 x 4 | 8 | 8 at y=8 | [-40,0,-20, 40,8,20] | high | |
| 3022 | Plate 2 x 2 | 4 | 4 at y=8 | [-20,0,-20, 20,8,20] | high | |
| 3023 | Plate 1 x 2 (file says "~Moved to 3023b") | 2 | 2 at y=8 | [-20,0,-10, 20,8,10] | high | 2 and 2: met |
| 3024 | Plate 1 x 1 | 1 | 1 at y=8 | [-10,0,-10, 10,8,10] | high | |
| 3039 | Slope Brick 45 2 x 2 | 2 | 4 at y=24 | [-20,0,-30, 20,24,10] | high, `boxLike` false | 2 and 4: met |
| 3068b | Tile 2 x 2 with Groove | 0 | 4 at y=8 | [-20,0,-20, 20,8,20] | high (groove rule) | 0 and 4: met |

Every stud axis is [0,-1,0]. The first run gave 3068b low confidence because the groove makes the lowest outline
38 x 38 LDU; the groove refinement above is the fix, and it is the only rule change made after seeing results.

## Correlated-blind-spot check: studs against `nabugo-ports.json`

Sample: 300 parts drawn with a seeded shuffle (seed 7) from the 7,831 parts the registry holds. Every one has a
`.dat` file. A stud agrees when positions match within 0.5 LDU and the axis matches.

| Measure | Value |
| --- | --- |
| Parts in full agreement | 283 of 300 (94.3%). Seeds 1, 2, 3 give 285, 288, 287. |
| Registry type 0 studs in the sample | 1,045 |
| Oracle seatable studs in the sample | 955 |
| Studs matched in position and axis | 954 |
| Whole registry, same test | 7,408 of 7,831 parts agree (94.6%) |
| Whole registry, System parts only (name has no Duplo, Quatro, Scala, Modulex, Znap, Clikits, Hubelino) | 7,344 of 7,411 agree (99.1%) |

Kinds of disagreement in the sample of 300 (17 parts):

| Count | Kind | Reading |
| --- | --- | --- |
| 15 | The registry has studs the oracle lacks, on Duplo parts (`stud7`, `stud8`). | The registry files Duplo studs as type 0, the same type as a System stud. A Duplo stud has a 40 LDU pitch and does not seat in a System socket. A kernel that trusts type 0 will let a 3001 click onto a Duplo brick. |
| 1 | The registry has a stud the oracle lacks: `4150p03`, at [0,4,0] with axis +Y. | The registry turns `stud12` (Stud Underside Cross) into a male stud that points down. The oracle treats it as underside body. |
| 1 | The oracle finds a stud the registry lacks: `827`, axis [-0.39,-0.92,0]. | The registry stores one of six axes, so a tilted stud is dropped. |

Whole registry: 354 parts in the first kind, 38 in the second family (registry studs the oracle lacks on System parts:
`4150*`, Minitalia `u81xx`, `2376`, Hubelino), 30 with tilted studs, 1 axis difference (`4719c02`, a `hipstud`).

For the ten starter parts the two sources agree on every stud. The correlated blind spot for studs is therefore small
for System bricks and real for Duplo and for tilted studs.

## Other registry findings a lineage can trip on

- **3023 is absent from both registries.** `nabugo-ports.json` has no `3023` (the contract says so) and
  `nabugo-parts.json` has none either; both hold `3023b`. The starter pile requires `3023`. A lineage must alias it
  or read the `.dat` file. The checker's pile check counts `3023b` toward `3023` and says so in a note.
- **Registry tubes are not sockets** (the contract says so). Registry type 1 entries against oracle sockets:
  3001 3 against 8, 3003 1 against 4, 3004 1 against 2, 3005 0 against 1, 3020 3 against 8, 3022 1 against 4,
  3024 0 against 1, 3039 1 against 4, 3068b 1 against 4.
- **`nabugo-parts.json` boxes are sometimes too large.** In a seeded sample of 1,000 parts, 878 boxes equal the
  oracle box (body plus studs) within 0.5 LDU; 122 are larger on some side; none is smaller. Example: `11477`
  (Slope Brick Curved 2 x 1) is [-10,-16,-60, 10,25,27.4] in the registry and [-10,-16,-20, 10,0,20] from the
  vertices. The registry seems to bound each curved primitive by its full unit box. The nine starter parts the
  registry holds have exact boxes. A kernel that uses `b` for exclusion is safe on the starter pile and will refuse
  legal presses next to curved parts.
- **Footprint `s`.** For parts with high socket confidence in both sources, the oracle socket count equals
  `s[0] * s[1]` in 2,971 of 3,784 cases at the time of the test. Most of the rest have a stepped underside
  (the lowest outline is smaller than the body box); those parts now get low confidence.

## Coverage and limits of the oracle

- Socket confidence is high for 2,368 of the 7,831 registry parts (90 of the sample of 300). For the rest the
  checker reports INCONCLUSIVE where a verdict would depend on their sockets.
- The socket rule covers the lowest plane only. Sockets on a second level (the lip of `11477`), anti-studs on the
  side of a part, and a stud seated in a hollow tube (a 3003 centred on one stud) are outside the rule. The checker
  detects the stud-in-tube case from `stud4*` positions and reports INCONCLUSIVE for it.
- No pins, axles, clips, bars, or hinges.
- Line type 5 is skipped; a part made only of optional lines has no body.
- The sockets have no second source in this repository. The rule was checked against the expected counts of the
  ten starter parts and against real-brick reasoning only.

## Reproduce

```
node legomorph/verify/geometry-oracle.mjs                      # the ten parts
node legomorph/verify/geometry-oracle.mjs --compare 300 --rows # agreement with nabugo-ports.json, seed 7
node legomorph/verify/geometry-oracle.mjs --json 3039          # full record of one part
```
