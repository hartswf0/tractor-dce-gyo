# legomorph/verify: the independent invariant checker

Written from `MATERIAL-CONTRACT.md` and the LDraw files only, before reading any lineage. Geometry comes from
`geometry-oracle.mjs` (see `ORACLE-REPORT.md`), never from the page or `nabugo-ports.json`.

```
python3 -m http.server 8710 --directory /home/user/tractor-dce-gyo &          # a static server at the repository root
node legomorph/verify/verify.mjs http://localhost:8710/legomorph/lineages/<id>/index.html --out report.json
node legomorph/verify/verify.mjs --static legomorph/lineages/<id>              # I5: candidate branches on a part
node legomorph/verify/fixture/run-fixtures.mjs                                 # proof: good page passes, each fault is caught
node legomorph/verify/geometry-oracle.mjs [ids] | --compare 300 | --json <id>  # the oracle alone
```

`verify.mjs` adds `?seed=1`, awaits `LegoMorph.ready`, prints one line per check (PASS, FAIL, INCONCLUSIVE) and exits
0 (no FAIL), 1 (a FAIL), or 2 (the checker stopped). Options: `--pre "<js>"` runs in the page first;
`--op-extra '{"hand":"critic","rev":"$rev"}'` adds fields to every operation; `--timeout <ms>` (default 60000).

| Row | What it does |
| --- | --- |
| S0, PILE | Object, `ready`, `lineage`, `getState()` shape (`units, rev, parts[id, part, t, r, where], bonds, floor`), `invariants`, `exportLDraw`; starter pile minimum. Missing `apply`/`log` is noted, not failed. |
| BUILD | Standard script at a site clear of the pile: 3001 on the floor; 3001 on top, half offset (4 studs); 3003 on top; a second 3003 beside it; 3020 bridging two bricks (8 studs); pull the plate, drop; pick the top 3003 from the build, drop. FAIL when a legal operation is refused. |
| OPS | Accepted: `rev` rises, `log()` grows, the part is where the verb puts it, the pressed pose is the pose asked, press lists bonds. Refused: parts and bonds unchanged. |
| POSE | Every `r` is a rotation (P1); every build part is axis-aligned (P2) unless its bonds declare a joint. |
| I1 | Oriented body boxes of build parts, pairwise through a 40 LDU spatial hash; also studs entering a body where no socket coincides; also parts or studs under the floor. |
| I2 | Every recorded bond: some stud of one part meets a socket of the other. A floor bond needs the part on the floor. |
| I2+ | Every geometric stud/socket pair between two build parts has a recorded bond between those parts. |
| I3 | Every build part reaches a part resting on `floor.y` through geometric bonds. Contact without a bond does not count. |
| I4 | Part count, multiset of part ids, and set of instance ids are equal before and after every operation applied. |
| I5 | `--static` only. Regex search of `.js`, `.mjs`, inline scripts, and local files they import. Prints hits; a person decides. |
| I6a, I6b | Type 1 lines of `exportLDraw()` against build parts. If an import exists: export, fresh page, import, compare parts, poses, bond graph, part count. |
| I7 | Every refusal has a non-empty `reason` and a `refusedBy` that names P1-P8 or I1-I7. A throw is a failure. |
| ADV-* | Illegal operations on a two-brick base, each must be refused with the state unchanged: overlap (3 poses), mid-air (2), 10 LDU off the lattice, 30 degree turn, scaled and sheared matrix, mirror matrix, unknown part id (5 verbs), clay verbs, press from the pile, pick under a bonded part. If accepted, the row records the pose, bonds, and the checker's I1-I3 on that state. `ADV-pullunder` accepts a refusal or a state that still passes I3 and I4. |
| INV | The page's `invariants()` at every checked state against the checker's I1, I2, I3. Any disagreement is a FAIL. |

**Tolerances.** Port coincidence 0.5 LDU with normals opposed (dot <= -0.99). Overlap: penetration above 0.5 LDU on every separating
axis. Floor contact 0.5 LDU. Pose equality 0.05 LDU and 0.001 per matrix entry. A stud is tested as a 9 x 4 x 9 LDU box.

## Blind spots

- Volume is a bounding box. A slope's empty wedge counts as solid, so an overlap with a non-box part is INCONCLUSIVE.
  Hollow undersides count as solid; pile and hand parts are not tested for overlap.
- Sockets follow one rule (20 x 20 cells of the lowest plane). No side anti-studs, second-level sockets, pins, axles,
  clips, or hinges. Parts with `socketConfidence: "low"` give INCONCLUSIVE. A stud seated in a hollow tube is detected
  and gives INCONCLUSIVE in I2 and I3. The sockets have no second data source.
- I2 proves that the two parts of a bond share a true stud/socket pair. It does not prove the named `aPort`/`bPort`.
- I4 and I7 only see operations the checker applies. I5 is a text search: it misses computed branches and data tables
  that encode a part. I6b needs an import function; the bond graph is compared by part and position, not by port.
- The checker assumes `apply` settles before it returns (or returns a Promise). It does not test concurrency, replay
  of `log()`, sound, rendering, or whether the picture matches the state. It tries one site and one script.
