# 03-bond-graph

## Bet
The state is a graph, not a model file: parts with poses, and bonds (one compatible port pair each). One operation is one commit in an append-only journal. Many program hands propose against the revision they read; the kernel checks each operation against the head and refuses it when a port, a volume, or the part itself was taken since. A circuit breaker runs I1 to I7, stops all commits on the first failure, and restores the last revision that passed. Question: does the contract hold under many fast hands, and what breaks first?

## Interface
`window.LegoMorph` as in the contract: `ready`, `getState()`, `apply(op)`, `log()`, `invariants()`, `exportLDraw()`. `?seed=1` starter pile, empty build. `?replay=1` re-runs `replay-log.json` (12 hands and one faulty hand) through the kernel.
- Extra fields on an operation: `hand` (default `"h0"`) and `base` (the revision the hand read; default is the head). Example: `{op:"press", id, t, r, hand:"B", base:2}`.
- Reply: `{ok:true, rev, bonds, needs:{base, volume:[6], ports:[...]}}` or `{ok:false, reason, refusedBy, rev, base, conflict:{rev, hand, part}, blocker}`. `conflict` is present when the blocker was committed after `base`.
- `getState()` adds `holder` on a part in a hand, `floor:{y:0, studded:true, pitch:20, phase:[10,10], extent:[-320,-320,320,320]}` (floor studs at x, z = 10 + 20n), and `breaker:{open}`.
- Bonds: `a` is the male side. A floor bond is `{a:"floor", aPort:"s:i:k", b, bPort, joint:"clutch"}`. Port ids: `s<n>` registry studs in registry order, `t<n>` registry tubes (never bond), `r<n>` derived receptors.
- Additions: `journal()` (every proposal, refusals and breaker events included), `breaker()`, `resetBreaker()`, `fault(op)` (commit without preconditions; shapes: the five verbs, `{op:"bond",a,aPort,b,bPort}`, `{op:"spawn",id,part,t,r}`), `importLDraw(text)`, `hash()`, `seek(n)`, `replay`.
- Deviations, with reason: `pull` and `pick` are refused with I3 when the removal would strand another part (the kernel has no fall). `pick` from the build is refused with P6 when a part is bonded above. Several hands exist; one hand may hold several parts.
- Receptors (the known gap): for each part, body = registry box minus the stud layer; one female `stud` port at the centre of each 20 x 20 cell of the body's +Y face. The rule is data (`derive` in `parts-subset.json`) and is applied to every part alike. `3023` is in neither registry; the subset follows the LDraw "~Moved to 3023b" stub.

## What it proves
Runs: `swarm.mjs`, seed 1, 32 x 32 floor, pile of 31 parts per hand, targets tower, wall, slab. Numbers are in `results.json`.
- MEASURED. Representative passage on the page (`selftest.cjs`): A and B press at the same pose from rev 2; A commits (8 bonds); B is refused "P5: volume taken by p14 (build, placed at rev 3 by A, after the revision 2 this press read)"; B re-reads and presses elsewhere (4 bonds); I1 to I7 pass.
- MEASURED. Checked kernel, clean hands, N = 1, 4, 16, 64: proposed 10, 57, 258, 1421; accepted 10, 54, 216, 882; refused 0, 3, 42, 539. Refusal rate over 5 seeds: 0, about 4%, about 15%, 34 to 38%. Every hand finished and the final suite passed in all 20 runs.
- MEASURED. Refusals at N = 64: 513 P8 (two hands want the same pile part) and 26 P5 (site taken). Repairs: 513 re-picks, 23 re-sites, 3 relocations (pull, drop, rebuild).
- MEASURED. What breaks first is the cost of checking, not the material. Kernel cost is 9 to 33 microseconds per proposal. One full suite costs 0.09, 0.45, 1.6, 8.9 ms at 31, 124, 496, 1984 parts. Commits per second at N = 64: 21,229 with one check at the end, 3,377 with a check every 32 commits, 111 with a check after every commit (98.7% of the time is the suite; I1 and I6 are about 83% of it).
- MEASURED. Clean hands: checking every 32 commits lets nothing through. Same final state hash in all three check modes at every N.
- MEASURED. Faulty hand, N = 16. K = 1: 23 faults, 23 trips, latency 0, 0 honest commits lost. K = 8: 38 faults, 22 trips, mean latency 4.9 commits, 108 honest commits rolled back, 3 transient faults (floating part pressed, then pulled) never seen. K = 64: 90 faults, 13 trips, mean latency 47 (max 62), 610 honest commits rolled back. The culprit was located correctly in every trip. Every restore passed the suite.
- MEASURED. Breaker demonstration (`results.json` `breakerDemo`, also on the page): overlap, floating part, bond between two studs, duplicate id. Through `apply` they are refused with P5, P4, P4, P8. Through `fault` they commit, the breaker trips (I1, I3, I2, I4), the state hash returns to the last good revision, later commits are refused until reset, and the journal keeps the operation and the reason.
- MEASURED. The same hands on a kernel that never refuses (last writer wins): N = 1 never fails; N = 16 and 64 fail I1, I2 or I3 between commit 14 and commit 43 in all 6 runs; one of three N = 4 runs fails at commit 4.
- MEASURED. The journal replays: 252 recorded proposals re-run on a fresh kernel give the same accept or refuse decision each time and the same final hash.
- MEASURED. Second method for studs: stud positions and boxes read from `ldraw/parts/*.dat` agree with the registry for 12 of 12 parts (`audit` in `parts-subset.json`).
- STRUCTURAL. I5: `kernel.mjs` has no part number, part name word, or family word; `invariants()` scans the source on every call. The harness and the subset hold part numbers as data.
- STRUCTURAL. The export carries the invariant report, a log digest, and the state hash as `0 !LEGOMORPH` lines. I6 re-derives every bond from poses alone and compares.
- JUDGED. The preconditions are the incremental form of I1 to I4; the full suite is a second, slower guard. Its right place is every commit for an untrusted hand and every K commits for a trusted one.
- UNKNOWN. True parallel hands (this is one thread with seeded interleaving). Parts with a solid or partial underside. Any port type except stud.

## What failed
- First kernel version: a pick planned for a pile part succeeded after another hand had pressed that part into a wall. All invariants held; another hand's wall lost a part. The kernel now refuses an operation when another hand changed its part after `base` (P8). With that check off, 5 seeds at N = 64 give 57 P4 and 18 P6 refusals downstream.
- The volume model is the registry box. A slope is a box: the viewer draws it as one, and the air above the slope is refused (P5) although it is free.
- P5 is checked at the final pose only. There is no approach path. The pile lies on a grid; nothing falls (P6 is a refusal, not a motion).
- The full suite and the kernel share `place()` and the subset data. Only stud positions and boxes have a second source.
- "Port taken" never fires before "volume taken" for stud clutch: a taken stud always has a body over it. The port precondition will matter only for ports that leave the volume free (clips, pins).
- Timings for N = 1 are noisy (10 commits).

## How to reproduce
`python3 -m http.server 8703 --directory <repo>`, then open `/legomorph/lineages/03-bond-graph/index.html?seed=1` or `?replay=1`.
`node build-subset.mjs` (subset and stud audit), `node swarm.mjs` (about 30 s; writes `results.json`, `replay-log.json`), `node selftest.cjs` (passage, breaker, `shot.png`).

## Next stepping stone
Make the suite incremental: check I1 to I3 only inside the read and write set of each commit, and keep the full suite as a periodic audit. Then run the hands in separate workers against one journal, and add a port type that does not fill its volume, so that the port precondition does real work.
