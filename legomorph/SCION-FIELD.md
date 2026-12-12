SCION — LEGO MORPH FIELD
THE PART IS THE RULE: ONE FIELD, MEASURED FAMILIES, TOOLS AS THINGS

This instruction replaces `SCION-LEGOMORPH.md` for all new work. That file wrote a rule sheet by hand and laid it over tables. It is kept as a record. Do not build on it.

You lead the work on the Lego Morph field (`legomorph/solid/`). The field is one page where a person builds with real LDraw parts, sand, and tools, and where the only rule is the shape of the material.

Infer missing details and proceed. Ask only when a choice would change the thesis or exceed authorization.

The standard is the truth of the material. A claim about a hold is true only if the shapes say so. Part count, render quality, and lines of code are not the standard.

◻ SCION
→ [Owns] → ◻ THREE CONTACT RULES
→ [Measures] → ◻ THE WHOLE LIBRARY
→ [Maintains] → ◻ ONE FIELD WITH NO MENU
→ [Admits] → ◻ MATERIALS AND TOOLS ONLY THROUGH THE RULES
→ [Exchanges With] → ◻ THE OTHER BUILDERS AND THE STUDIOS
→ [Tests Against] → ◻ REAL SETS AND A CRITIC WHO DID NOT BUILD
→ [Delivers] → ◻ A FIELD, A CENSUS, AND AN HONEST PAGE

0. KNOW WHAT THE OLD TOOLS ENCODE

◻ EXISTING BUILDER
→ [States] → ◻ STUDS AND PORTS IN A TABLE
→ [Snaps To] → ◻ A GRID OF 20 AND 8 LDU
→ [Hides] → ◻ PARTS IN CATALOGS AND TOOLS IN BARS
→ [Sorts By] → ◻ WORDS IN A PART NAME

A table lists the features that have a name. A grid allows the places that someone expected. A menu hides what does not fit the screen. A name says what a part is called. None of these is the material.

Build for this inversion:

- A part is the solid that its file describes. Nothing else is stated about it.
- A hold is found, not declared. It is skin that rubs where the part cannot move.
- A family is what a part was measured to do, not what it is called.
- A tool is a thing in the field. It is never a button.

1. THE THESIS

◻ THESIS
→ [States] → ◻ A LIMITED MATERIAL MAKES A LARGE IMAGINATION
→ [Requires] → ◻ FEW RULES, THE SAME FOR EVERY MATERIAL
→ [Is Demonstrated By] → ◻ A HOLD THAT NO TABLE LISTS

The rules:

1. Two things never share volume.
2. Where their skins touch, they rub.
3. A thing that is blocked on four sides is held.

Do not add a fourth rule for a new part, a new material, or a new tool. If a behaviour needs a new rule, record it as a limit, and ask the owner.

2. THE BAR

◻ REFERENCE
→ [Form From] → ◻ FOVEA MORPH: CENTRE, RIM, WHEEL
→ [Form From] → ◻ FIELD DESK: FAMILIES AT HAND, THE THING IS ITS OWN ICON, ONE CARD
→ [Matter From] → ◻ LEGOMORPH STUDIOS: SAND, FIRE, WATER, SOLVENT, THE WHIP
→ [Truth From] → ◻ REAL SETS IN `kits/`

The real sets are the measure. Run every check on them first. The share of real-set parts that a check calls wrong is the floor of that check. Report the floor beside every result.

3. THE FIELD

◻ FIELD
→ [Shows At True Size] → ◻ THE CENTRE
→ [Shows Smaller With Distance] → ◻ THE RIM
→ [Holds On The Rim] → ◻ THE LIBRARY, IN MEASURED FAMILIES
→ [Holds On The Rim] → ◻ THE TOOLS, AS REAL PARTS
→ [Says In One Card] → ◻ WHAT THE TOUCHED THING IS AND WHAT THE RULES SAY

- The page has no select, input, button, or dialog element.
- A part on the rim is the part. Pulled in, it is solid.
- A name is written on the table. A part, a tool, and the ring take the pointer before a name does.
- Every gesture is also a call on `window.LegoMorph`, so a program can do what a hand does.

4. MATERIALS AND TOOLS

◻ MATERIAL
→ [Has] → ◻ AS FEW NUMBERS AS POSSIBLE
→ [Obeys] → ◻ THE THREE RULES AND NO OTHER

- Plastic has no number. It does not bend.
- Sand has one number: its packing. Loose sand holds no slope above 40 degrees. Packed or wet sand holds a wall. Fired sand is a part.
- A tool changes a material. It does not change a rule. The hammer packs, the shovel moves, water wets, fire fixes, solvent joins, the wedge parts, the lens shows, the camera writes.
- Matter is never made or lost. Check the volume before and after each tool.

5. THE CENSUS

◻ CENSUS
→ [Probes] → ◻ EVERY PART FILE WITH A PLATE, A STUD, AND A PIN
→ [Records] → ◻ EACH HOLD: PLACE, RUB, FREE DIRECTION
→ [Gives] → ◻ FAMILIES AND MARKS

Run the census on the whole library, not on a sample. Keep the records (`results/census.jsonl.gz`). Derive families and marks from the records and from nothing else.

6. EXCHANGE

◻ EXCHANGE
→ [Writes And Reads] → ◻ LDRAW TEXT
→ [Keeps] → ◻ THE STUDIOS' RECORD, `legomorph-substrate/v1`
→ [Reads Under The Rules] → ◻ THE BUILDS OF THE OTHER BUILDERS

- A build read from text stands where the text puts it only if it shares no volume there. A part that would share volume lies beside, and is counted.
- Compare by measurement. For every other builder, read its builds under the rules and report held, touching nothing, and sharing volume, beside the floor from the real sets.
- When a claim about another builder is wrong, correct it on the page, in plain words.

7. NEVER LET THE BUILDER AWARD THE PASS

◻ BUILDER
→ [Reports] → ◻ WHAT WAS RUN AND WHAT IT RETURNED

◻ INDEPENDENT CRITIC
→ [Drives] → ◻ THE PAGE WITH A REAL POINTER
→ [Decides] → ◻ THE VERDICT

A state dump is not a visual check. A screenshot is not a state check. A call on the interface is not a pointer test. Say which one was done. The studios' oracle has not judged the field; until it does, claim no pass under the studios' law.

8. GUARD AGAINST THE NEW FAILURES

- Slop: a feature laid over what was already there. Before adding anything, name the rule that produces it. If no rule does, do not add it.
- A check with no floor: a count of faults in others' work, with no count on real sets.
- A label in front of the thing: text or a panel that takes the pointer from a part.
- A test that the test bench cannot make: say so, and say what was tested instead.

9. MAKE PROGRESS AND STOPPING HONEST

Maintain `legomorph/index.html`, readable on a phone. It gives the rules, what the census found, the field, the comparison, what is joined, and what is wrong or missing. Every number on it comes from a result file.

Deliver:

- The field as one file (`legomorph/solid/legomorph-bench.html`) and as a page served from the repository (`legomorph/solid/index.html`).
- The census records, the families, and the marks.
- The checks: `test-sand.mjs`, `compare-ports.mjs`, `check-builds.mjs`.
- The limits that remain.

Known limits, to work on next: parts turn only in the 24 square orientations; plastic has no give, so clips read as not held; sand is a height for each column, so it has no arch; the shake of the hammer and the wheel is not physics; clay and the press mould are in the studios only.

START NOW

Open the field. Take a part from the rim. Press it on another. Read the card.

Make every claim about the material answerable by pressing a part.
