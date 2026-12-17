# Outcome table, produced by `LegoMorph.outcomeTable()` (selftest.cjs)

| hand action | situation | brick | sand |
| --- | --- | --- | --- |
| take | take what lies on top (a loose part / the top of a mound) | accepted: lift | accepted: scoop x36 [sand.cells 7024 -> 6988] |
| carry | carry what the hand holds | accepted: carry | accepted: carry |
| put | put: let go above open ground | accepted: release | accepted: pour x36 [sand.cells 6988 -> 7024] |
| push | push down (a held part over coincident ports / the top of a mound) | accepted: bond x8 [bonds.length 0 -> 8] | accepted: compact x514 [sand.packed 0 -> 514] |
| push | push down, half a pitch off the ports | REFUSED: P4: no ports coincide [bonds.length 0 -> 0] |  |
| push | push sideways into what is next to it | REFUSED: P5: volume taken (P1: rigid, it does not deform or pass through) | accepted: compact x320 [sand.packed 0 -> 320] |
| push | push sideways into open space | accepted: slide |  |
| pull | pull one unit out (the upper of a bonded pair / the side of a mound) | accepted: unbond x8, lift [bonds.length 8 -> 0] | accepted: dig x39, avalanche x88 [sand.cells 7024 -> 6985] |
| pull | pull from under (the lower of a bonded pair / under the crest of a mound nobody pushed) | accepted: unbond x8, lift, fall [bonds.length 8 -> 0] | accepted: dig x72, collapse x79, avalanche x20 [sand.coveredVoids 0 -> 0] |
| pull | pull from under the crest of a mound pushed 18 times |  | accepted: dig x72 [sand.coveredVoids 72 -> 144] |
| push | push a held rigid part into the other matter | accepted: yield, rest [sand.packed 0 -> 180] |  |
| put | put a handful over a rigid part inside the tray |  | accepted: pour x36 [sand.cells 6988 -> 7024] |
| put | put a handful where there is no tray |  | REFUSED: S1: no tray here to hold grains [sand.inHand 36 -> 36] |
