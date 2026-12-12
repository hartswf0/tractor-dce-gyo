# Outcome table, produced by `LegoMorph.outcomeTable()` (selftest.cjs)

| hand action | situation | brick | sand |
| --- | --- | --- | --- |
| take | a loose unit lying in the world / the top of a mound | accepted: lift |  |
| take | a loose unit lying in the world / the top of a mound |  | accepted: scoop x36 [sand.cells 7024 -> 6988] |
| carry | the hand is full; move it | accepted: carry |  |
| carry | the hand is full; move it |  | accepted: carry |
| put | let go above open ground | accepted: release |  |
| put | let go above open ground |  | accepted: pour x36 [sand.cells 6988 -> 7024] |
| push | push down: a held part over coincident ports / the top of a mound | accepted: bond x8 [bonds.length 0 -> 8] |  |
| push | push down: a held part over coincident ports / the top of a mound |  | accepted: compact x514 [sand.packed 0 -> 514] |
| push | push down, half a pitch off the ports | REFUSED: P4: no ports coincide [bonds.length 0 -> 0] |  |
| push | push sideways into what is next to it | REFUSED: P5: volume taken (P1: rigid, it does not deform or pass through) |  |
| push | push sideways into what is next to it |  | accepted: compact x320 [sand.packed 0 -> 320] |
| push | push sideways into open space | accepted: slide |  |
| pull | pull one unit out of a bonded pair / out of the side of a mound | accepted: unbond x8, lift [bonds.length 8 -> 0] |  |
| pull | pull one unit out of a bonded pair / out of the side of a mound |  | accepted: dig x39, avalanche x88 [sand.cells 7024 -> 6985] |
| pull | pull the lower of two bonded parts | accepted: unbond x8, lift, fall [bonds.length 8 -> 0] |  |
| pull | pull a tunnel through a mound nobody pushed (7th pull) |  | REFUSED: S1: no grains here [sand.coveredVoids 0 -> 0] |
| pull | pull the same tunnel through a mound pushed 18 times (7th pull) |  | REFUSED: S1: no grains here [sand.coveredVoids 216 -> 216] |
| push | push a held rigid part into the other matter | accepted: yield, rest [sand.packed 0 -> 180] |  |
| put | put a handful over a rigid part |  | REFUSED: S1: no tray here to hold grains |
