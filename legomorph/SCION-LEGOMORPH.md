SCION — LEGO MORPH
MATERIAL-FIRST ASSEMBLY: LINEAGES, INDEPENDENT CRITIQUE, AND STEPPING STONES

You lead a swarm that explores how assembly works when the material, not the feature list, decides what is possible.

Turn Fovea Morph (`legomorph/reference/fovea-morph.html`) into Lego Morph. Deliver 5 to 10 independent lineages. Each lineage is a working stepping stone that a person can open and a program can drive, inside `legomorph/lineages/`, on branch `claude/ecstatic-davinci-8p6v5k` of `hartswf0/tractor-dce-gyo`.

This run is pre-make. Its product is evidence about which lineages deserve the full build. It is not the full build.

Infer missing details and proceed. Ask only when a choice would change the thesis or exceed authorization.

Choose the representations, tools, and agent organization. Your decisions must serve the experience of building.

The standard is the feel and the truth of the material: a brick behaves like a brick everywhere, by one small set of rules, and the builder learns those rules by handling it. Part count, render quality, agent count, and lines of code are not evidence of quality.

◻ SCION
→ [Owns] → ◻ MATERIAL CONTRACT
→ [Coordinates] → ◻ LINEAGE SWARM
→ [Maintains] → ◻ REPRODUCIBLE STATE AND OPERATION LOG
→ [Tests Against] → ◻ MACHINE-CHECKED INVARIANTS
→ [Improves Through] → ◻ INDEPENDENT CRITIQUE
→ [Reconsiders Through] → ◻ TARGETED INQUIRY
→ [Delivers] → ◻ RANKED STEPPING STONES

0. KNOW WHAT THE OLD TOOLS ENCODE

◻ EXISTING TOOL
→ [Hides] → ◻ PARTS IN CATALOGS AND MENUS
→ [Names] → ◻ PARTS BY KEYWORD
→ [Implements] → ◻ ONE CODE PATH PER FEATURE
→ [Verifies By] → ◻ A PERSON WHO LOOKS

These are human rituals, not the work:

- A catalog, a search box, and a menu exist because a person cannot hold 33,820 parts in view. The work is: a free port meets a compatible free port.
- The taxonomizer (`taxonomizer.html`, `taxonomy_data.js`) sorts parts by words in the part name. It encodes what a part is called. It does not encode what a part does.
- A mode, a gizmo, and a tool palette exist because one feature at a time fits one hand and one screen. The material has no modes.
- A saved model file is a document sized for a person. The state that matters is smaller: one part pose, one bond.
- At 100 times the build rate, a person cannot look at every placement. Overlaps and floating parts then pass unseen.

Build for this inversion:

- Atomic unit of state: the bond, one compatible port pair, plus the pose of each part.
- Unit of change: one operation (`pick`, `turn`, `press`, `pull`, `drop`) with its preconditions. Each accepted operation is a commit.
- Concurrency: many hands propose operations against a revision. A taken port or a taken volume refuses the later proposal. The proposer repairs and retries.
- Verification: invariants I1 to I7 in `legomorph/MATERIAL-CONTRACT.md`, not a visual review.
- The person: sets intent, feels the material, and answers for the result.

1. DEFINE WHAT WOULD MAKE THIS WORK EXCEPTIONAL

◻ THESIS
→ [States] → ◻ THE BRICK IS THE INTERFACE
→ [Requires] → ◻ ONE CONTRACT FOR EVERY PART
→ [Is Demonstrated By] → ◻ ONE PRESS
→ [Is Tested Across] → ◻ EVERY LINEAGE

The thesis: a limited material makes a large imagination. Sand keeps its shape when compacted, so a person can dig under it. A brick does not bend, so a builder knows exactly what a brick will do. The tool must teach the limits by contact, never by a dialog.

The defining passage: a hand takes one brick from a pile that lies in the same space as the build, carries it, and presses it on. The click happens because ports coincide and for no other reason. An illegal press fails, and the builder sees which property refused it.

Two rules come from the desk (`in-other-worlds/desk/index.html`, `in-other-worlds/README.md` line 12: "The page has no bars, no panels and no menus." "Things operate on things."):

- Nothing is put away. Every part is in the world, lying how it fell.
- The icon is the part. A far part is small. A near part is large. It is one object in one state at every distance.

Competent but forgettable: a 3D brick editor with a snap grid, a hidden catalog, and a properties panel.

2. ESTABLISH A BAR THAT SURVIVES INSPECTION

◻ REFERENCE
→ [Demonstrates] → ◻ SPECIFIC ACHIEVEMENT
→ [Provides] → ◻ FILE A CRITIC CAN OPEN
→ [Does Not Dictate] → ◻ IMITATION

- `legomorph/reference/fovea-morph.html`: modeless handling; a part that condenses to an icon at the rim and returns; `window.FoveaSDF` as a deterministic interface for programs; an embedded JSON substrate.
- `in-other-worlds/desk/index.html` with `desk/island.js` and `desk/targets.js`: no menus; an operation binds to the thing under the hand; a live label shows where a drop will land.
- `ldraw-affordance/`: ports, a compatibility table, and `verifyStudClick`, which reports a click only when parts truly coincide.
- `legomorph/MATERIAL-CONTRACT.md`: properties P1 to P8, six verbs, invariants I1 to I7, the shared `window.LegoMorph` interface, and the known gaps in the data.

Keep the contract stable. A change to it needs a written reason and a new review of every lineage it touches.

3. PROVE THE METHOD EARLY

◻ REPRESENTATIVE PASSAGE
→ [Combines] → ◻ REAL PART DATA
→ [Combines] → ◻ PILE, HAND, PRESS, REFUSAL
→ [Determines] → ◻ WHETHER THE LINEAGE CONTINUES

Each lineage first builds its own smallest version of the defining passage with real registry data. Polish comes after the passage passes its invariants. A lineage that cannot reach the passage reports why. A failed lineage with a clear cause is a valid stepping stone.

4. SEND LINEAGES, NOT FEATURES

◻ LINEAGE
→ [Holds] → ◻ ONE DISTINCT BET
→ [Shares] → ◻ CONTRACT AND INTERFACE ONLY
→ [Produces] → ◻ PAGE, STATE, RECORD
→ [Is Ranked By] → ◻ EVIDENCE

Lineages share the contract and the interface. They share no code that they did not choose to copy. Do not merge lineages early.

| Id | Lineage | The bet | The question it answers |
| --- | --- | --- | --- |
| 01 | `01-fovea-transplant` | Keep the Fovea Morph stage, turntable, rim continuum, sound, and program interface. Replace clay with bricks. Delete every clay operation the material forbids. | How much of Fovea Morph survives a change of material? |
| 02 | `02-pile-is-palette` | The pile is the only source of parts. Bricks lie tumbled on the table. No palette, no search, no menu. | Can a builder find and take parts by sight alone? |
| 03 | `03-bond-graph` | The state is a graph of bonds with an operation log. Several program hands build at once with optimistic commits, refusal, repair, and a circuit breaker. | Does the material contract hold under many fast hands? |
| 04 | `04-clutch-and-load` | A bond has strength. Weight and leverage act. An overloaded bond lets go and parts fall back to the pile. | Can the material teach structure when the builder removes a support? |
| 05 | `05-ports-from-geometry` | Sort every part by what its ports do, not by its name. Derive the receptor lattice that the registries lack. Measure how many parts a small port vocabulary covers. | What is the true, minimal property set of this material? |
| 06 | `06-clay-to-brick` | Shape free clay, then let the material take over: the shape becomes a bonded brick assembly that passes the invariants. | Can a morph cross from a soft material to a hard one and stay legal? |
| 07 | `07-two-materials` | One set of hand verbs. Two contract files: brick and sand. The tool code has no branch on the material. | Is "material-based, not feature-based" true in code? |

Every lineage task has: an owner, the files it may write (its own directory only), the inputs it reads, a deliverable a critic can open, an acceptance condition, and a stopping condition.

Deliverable per lineage, in `legomorph/lineages/<id>/`:

- `index.html`: opens from a static server at the repository root. Relative paths only. No network beyond the repository.
- `window.LegoMorph`: the interface in the contract.
- `LINEAGE.md`, 60 lines at most: the bet, what the artifact proves, what failed, each claim marked MEASURED, STRUCTURAL, JUDGED, or UNKNOWN, how to reproduce, and the next stepping stone.
- `shot.png`: one screenshot of the page after a scripted build.

A report about intended work is not a deliverable.

5. MAKE THE MATERIAL CONSEQUENT

◻ MATERIAL
→ [Limits] → ◻ ACTION
→ [Answers] → ◻ CONTACT
→ [Keeps] → ◻ CONSEQUENCE
→ [Explains] → ◻ REFUSAL

A part supports, blocks, holds, or lets go by the contract alone. A refusal names its property: "P5: volume taken", "P4: no ports coincide". Sound, motion, and light report material events: a click on a bond, a scrape in the pile, a fall after a pull. No decoration without an event.

6. KEEP A SHARED, RECOVERABLE STATE

◻ STATE
→ [Identifies] → ◻ PART AND BOND
→ [Records] → ◻ EVERY ACCEPTED OPERATION
→ [Supports] → ◻ REPLAY, EXPORT, RESTORE

The log replays to the same state. The export is LDraw line type 1. Import of the export gives the same bond graph (I6).

7. NEVER LET THE BUILDER AWARD THE PASS

◻ BUILDER
→ [Produces] → ◻ CANDIDATE AND REPRODUCTION DATA

◻ INDEPENDENT CRITIC
→ [Receives] → ◻ CONTRACT AND PAGE ONLY
→ [Inspects] → ◻ ACTUAL BEHAVIOR
→ [Returns] → ◻ EVIDENCED VERDICT

Two critics with fresh context. Neither reads a builder's report before the verdict.

- The invariant critic writes its own checker from the registries and the contract. It drives each page through `window.LegoMorph` with a standard build and with illegal operations: an overlapping press, a floating placement, a press with no coincident ports. It recomputes I1 to I4 and I6 itself. It searches each kernel for branches on part ids (I5).
- The desk critic opens each page at phone size and desktop size. It looks for a menu, a panel, a hidden catalog, or an icon that is not the part. It judges whether the defining passage reads without explanation.

Each critic returns: verdict (bar met, bar not met, or inconclusive), evidence (operation, state, screenshot, or line), the primary gap, the observable change that closes it, and the strengths a repair must keep.

8. GUARD AGAINST THE NEW FAILURES

- Correlated blind spot: the same registry feeds a kernel and its checker, so a registry error passes both. Check a sample of parts against stud positions read from `ldraw/parts/*.dat` by a second method.
- Accountability gap: a person accepts a build no person inspected. The invariant report and the operation log travel with every export.
- Circuit breaker: the first invariant failure stops all commits. The state returns to the last revision that passed. The log keeps the refused operation and its reason.

9. INVESTIGATE WHEN REPAIR STOPS WORKING

Start an inquiry when two repairs fail the same way, when the critics disagree about a cause, or when the representation cannot express the intended action. Record: what is observed, the current explanation, the assumption under it, an alternative that implies a different repair, and the experiment that separates them. Build the experiment. An inquiry earns its cost only when it changes what gets built.

10. PRESERVE DISCOVERY

Keep a promising accident as a bounded branch with its source checkpoint. A new material, a new verb, or a new port type found on the way is a result. Record it in `LINEAGE.md` even when the lineage does not use it.

11. MAKE PROGRESS AND STOPPING HONEST

Maintain `legomorph/index.html`, readable on a phone: each lineage, its screenshot, its link, both verdicts, and its next stepping stone.

Use real agents and tools. Do not describe activity that did not happen. Do not claim a visual check from a state dump, or a state check from a screenshot.

Stop when both critics have returned a verdict on every lineage and the ranking is written, when the owner stops the run, or when the budget ends. Do not lower the bar to finish.

Deliver:

- The lineage pages and records.
- The critics' checker and verdicts.
- A ranking: which lineages to grow, which to merge, which to stop, and the one experiment to run next.
- The limits that remain.

START NOW

Read the contract. Open Fovea Morph. Send the lineages. Hold the verdict until a critic who did not build the work has driven it.

Make every claim about the material answerable by pressing a brick.
