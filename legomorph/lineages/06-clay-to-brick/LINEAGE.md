# 06-clay-to-brick

## Bet
Shape soft clay (Fovea Morph superform SDF and text DSL, ported to CPU in `clay.js`), then hand the shape to the hard material. A slider at the bottom edge walks from clay (0) to bricks (1). The walk is not a blend: each step is one `pick` + `press` of a part from the pile (back: `pull` + `drop`), so every slider position is a legal assembly. Question: can a morph cross from soft to hard and stay legal?

## Interface
`window.LegoMorph`: `lineage`, `ready`, `getState()` (parts with `where`, bonds, `floor:{y:0, studded:false}`, `hand`), `apply(op)` with all five contract verbs, `pull(id)`, `press(id,t,r)`, `log()`, `refusals()`, `invariants()` (I1 to I7), `exportLDraw()`, `ports(partId)`. Added:
- `setClay(dslText)`: `add|cut round|box name() pos() size() rot() taper() round() k() color() [mirror]`, Fovea units, floor at y = -0.82, 1 unit = 300 LDU. Seated bricks return to the pile first.
- `legalize(options)`: plans and seats. Options `{threshold:0.5, seat:false, morph:u, phase:[px,pz]}`. Returns `{lattice, counts, volume:{clay,bricks,match,iou}, loss:{count,byReason,cells:[{cell,p,fill,reason}]}, repair, refusedPresses, invariants}`.
- `morph(u)`: 0 = clay, all parts in the pile; 1 = every planned part seated. `getClay()`, `report()`, `settled()`.
- Bond: `{a, aPort, b, bPort, joint, p}`; `a` owns the stud; port numbers index `ports(part)`.
- A `pull` that strands parts is accepted; the stranded parts fall to the pile (P6) and are listed in `fell`.
- The page opens at morph 0 (clay, empty build). `?morph=0.6` opens mid-way. `?clay=` takes DSL text.
- On the page: drag a clay piece to move it; the top-edge grip opens the clay as text with the loss list.

## The legalizer (the rule, in order)
1. Sample the clay on the 20 x 8 x 20 LDU lattice, 32 samples per cell, at four lattice phases (the floor has no studs, so phase is free); keep the phase with the best overlap. A cell is wanted when clay fills at least half of it.
2. Catalog from data only: a part is usable when its box is a whole number of cells, a stud port sits over every cell, and its height is a whole number of plates. Receptors are not in the registry (tubes are not sockets): one female receptor is derived under each footprint cell at `y = b[4]`, normal +Y, when the box matches footprint `s`.
3. Fill each layer. Overhang cells first: the best part that reaches back over a stud below. Then the rest, largest volume first; among equals the part that ties more parts below and puts fewer edges over seams below. A part h plates high starts only on a layer that is a multiple of h.
4. Build the planned bond graph. For each floating part or loose island, remove it and a side neighbour, place a part that straddles both, refill, and keep the change only if floating cells or components go down.
5. Give back what still has no bond path. Report the loss map: `no-bond-path`, `pile-exhausted`, `thin` (clay fills 15 to 50 % of a cell with no wanted neighbour).
6. Seat order: lowest first, each part bonded to an earlier one or resting on the floor. Each seat is a kernel `press`; the kernel alone decides P2, P4, P5. Pile parts are chosen by nearest colour to the clay.

## What it proves
- MEASURED `?seed=1` mug (handle = overhang, grip = hole, cavity): 2,820 wanted cells, 2,800 built, 249 parts from a pile of 598 (349 left), 1,158 bonds, 1 bond component. I1, I2, I3, I4, I6 pass.
- MEASURED volume: clay 8,807,000 LDU³, bricks 8,960,000 LDU³, match 1.017, IoU 0.923. Plan time 273 to 455 ms in Chromium (two runs).
- MEASURED loss: 42 cells = 20 `no-bond-path` (the floating Steam lump and isolated Spoon cells) + 22 `thin` (the 12 LDU Spoon rod).
- MEASURED the morph stays legal: all 250 seat positions forward and 36 backward pass I1 to I4 and I6 (node); 9 stops in the browser selftest. Pile + hand + build = 598 at each.
- MEASURED finite pile: a 20 x 20 x 37-layer block wants 8,426 cells; 4,762 built with 594 parts; 3,664 cells reported `pile-exhausted`; 4 parts left (2 slopes, 2 tiles: their ports do not cover their footprint, so the catalog rule rejects them).
- MEASURED repair: arch with a ball on top, 4 components to 1 (3 of 4 repairs kept), match 0.978, IoU 0.916. T-beam: 72 floating cells to 0 (4 of 16 kept).
- MEASURED illegal operations refused with a reason: overlap P5, mid-air P4, half-stud offset P5, 30 degree turn P2, unknown verb P1, press of a part not in the hand P8.
- MEASURED stud ports of all 24 parts agree between `nabugo-ports.json` and stud primitives read from `ldraw/parts/*.dat` (`make-subset.cjs`).
- MEASURED I5: comment-stripped `kernel.js` and `legalizer.js` contain 0 of 24 part ids and 0 family words (checked at load).
- STRUCTURAL parts are not spawned: the planner reserves pile instances; one `InstancedMesh` per part type has a fixed count.
- JUDGED the screenshot reads as one shape in two materials; the loss cells read as a map.
- UNKNOWN whether derived receptors are true for every part: the rule trusts box and footprint, not underside geometry.
- UNKNOWN strength: a 4-stud cantilever is legal here. Clutch and leverage are lineage 04.

## What failed
- First fill (best part per cell in scan order): 411 parts, pile exhausted, 105 cells lost. Largest-first per layer: 332 parts, 15 cells lost.
- Bricks 3 plates high went out of phase between neighbouring columns and locked walls into 1-wide stacks. The course rule in step 3 fixed it: 249 parts, 0 cells lost to the pile.
- Thin shapes match badly: T-beam match 1.216, IoU 0.787 (an 18 LDU slab becomes 24 LDU).
- A bricks-only pile loses 234 mug cells; they are labelled `pile-exhausted` although the cause is height, not count.
- Bricks cannot be handled by pointer on the page, only through `apply`. Parts are drawn as box plus studs from data; the slope shows as a box. Body volume is the box, so I1 is conservative for non-cuboid parts.
- Upright parts only (yaw 0 or 90). No sideways building. Parts that hang from above are seated with no check of an insertion path.
- The clay cut plane sits at the lowest unseated layer; a brick seated above it is hidden inside the clay.

## How to reproduce
`python3 -m http.server 8706 --directory <repo>` then `node legomorph/lineages/06-clay-to-brick/selftest.cjs` (prints counts, volume, loss list, invariants, refusals; writes `shot.png` at morph 0.6). Page: `http://localhost:8706/legomorph/lineages/06-clay-to-brick/index.html?seed=1`. Data: `node make-subset.cjs` rewrites `parts-subset.json`.

## Next stepping stone
Let the loss map push back on the clay: drag a red cell and the nearest clay piece moves until that cell has a bond path. Then the hard material edits the soft one, and the morph runs both ways.
