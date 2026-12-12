SCION — LEGO MORPH NEXT
WHAT PART COMES NEXT: A PREDICTOR THAT THE MATERIAL CHECKS

This instruction is for the work in `legomorph/next/`. It stands beside `SCION-FIELD.md`. The field owns the law. This work owns the guess.

You lead the work on a model that says, for a build as it stands, which part comes next and where. It is the autocomplete of the field. A person builds; the model brings parts forward; contact decides what holds.

Infer missing details and proceed. Ask only when a choice would change the thesis or exceed authorization.

The standard is a held-out real set. A model is good only if it puts the part that the designer of a set it has not seen put next. Loss on training data, a pretty sample, and a build that only stands are not the standard.

◻ SCION
→ [Owns] → ◻ ONE TOKEN: A PART AND ITS JOINT TO A PART THAT IS THERE
→ [Reads] → ◻ BUILDS THAT PEOPLE MADE, IN THE ORDER THEY MADE THEM
→ [Keeps] → ◻ A COUNT FLOOR THAT EVERY MODEL MUST BEAT
→ [Asks] → ◻ THE CONTACT LAW, AS A MASK AND AS A JUDGE
→ [Tests On] → ◻ SETS THAT THE MODEL DID NOT SEE
→ [Serves] → ◻ A PILE ON THE RIM AND MARKS IN THE CENTRE
→ [Delivers] → ◻ TABLES, A MODEL, AND AN HONEST PAGE

0. KNOW WHAT THE OTHER MODELS ENCODE

◻ EXISTING MODEL
→ [Places On] → ◻ A GRID OF WHOLE STUDS
→ [Knows] → ◻ EIGHT TO SEVENTY KINDS OF BRICK
→ [Orders By] → ◻ A RASTER, OR A RANDOM WALK ON A GRAPH
→ [Learns From] → ◻ SHAPES CUT INTO BRICKS BY A PROGRAM

A grid cannot say a hinge, a clip, an arm, or a sail. Eight kinds cannot say a ship. A raster order is not the order of a hand. A shape cut into bricks by a program has no designer. These models are right about one thing: a guess must pass a check before it is kept.

Build for this inversion:

- The token is a part of the whole library and a joint. It is not a cell of a grid.
- The order is the order in which a person built. Where a file has steps, the steps are the order.
- The positive examples are builds that people made. A build that only obeys the law is never a positive example.
- The law is used where it is strong: it removes the places that cannot be, and it makes the wrong answers that the model learns to refuse.

1. THE THESIS

A build is a text. One line is one part. The next line is not free: it must touch what is there, it must not share volume with it, and a designer chose it for a reason. The first two are the material, and the field has them. The third is habit, and habit can be counted in the builds that people made.

So the predictor has two parts that do different work, and they are never mixed.

1. Habit says which parts are likely, and at which joints. It is learned from builds.
2. Contact says which of those places hold. It is computed from the solids.

Habit never overrules contact. Contact never ranks by taste.

2. THE TOKEN

◻ TOKEN
→ [Names] → ◻ A MOULD (A PRINT IS NOT A NEW MOULD)
→ [Points At] → ◻ AN ANCHOR: ONE PART THAT IS THERE
→ [States] → ◻ A TURN, ONE OF 24, IN THE FRAME OF THE ANCHOR
→ [States] → ◻ AN OFFSET IN WHOLE LDU, IN THE FRAME OF THE ANCHOR

- A token in the frame of its anchor does not change when the whole build is moved or turned. Keep this property. Do not use world coordinates as tokens.
- A joint is the pair (anchor mould, new mould) with its turn and its offset. The same joint in a ship and in a castle is one joint. This is where the data is shared between builds.
- A part that is turned off the square (an arm, a sail, an open hinge) has no turn among the 24. Give it the token "free turn" and its matrix as numbers. Count how many there are. In the real sets here, 28 parts in 100 are turned off the square, so a model that cannot say them cannot say a real set.
- Colour is a second, later choice. Predict the mould and the joint first.
- The vocabulary is the moulds that the corpus uses, with an "other" token for the rest of the library. Say its size. Here it is 1,305 moulds of a library of 23,511 part files.

3. THE DATA

◻ CORPUS
→ [Holds First] → ◻ OFFICIAL SETS AS LDRAW FILES WITH STEPS
→ [Holds Second] → ◻ THE BUILDS OF THIS HOUSE, KEPT APART
→ [Takes Priors From] → ◻ INVENTORIES OF MANY SETS, WITH NO PLACES
→ [Grows From] → ◻ THE FIELD'S OWN RECORD OF WHAT A HAND DID

State for each source what it is, how large it is, its licence, and whether it is in the repository, reachable, blocked, or gated. Do not train on a source whose terms were not read.

- Real sets, here now: 43 sets, 31,113 placements, 5,780 steps, with people in 36 of them and wheels in 36 of them. They are in `kits/`, `ldraw/models/` and `film-readymades/donors/`, and they came from the LDraw Official Model Repository. This is the test bed and the first training set.
- The LDraw Official Model Repository: official sets as files with places and steps, under a Creative Commons Attribution licence. It is the most important source to add. From this session its host was blocked by the network settings, so its size was not counted here.
- Inventories (Rebrickable): which parts are in which set, for tens of thousands of sets. No places and no order. Use them for the priors: how often a mould is used, and which moulds are in a set together. Its host was blocked from this session, and its terms were not read.
- Graph and grid data sets of other groups (BrickNet, StableText2Brick, the MEPNet and LTRON sets): read each licence before use. Some are gated, some are for research only, and most know few kinds of brick. Use them to compare, not as the base.
- The Landing's corpus (`in-other-worlds`, `legomorph/beacon/300/training/corpus.json`): 29 files of this repository, pinned by commit and checksum, with six kits held out. Keep the same six kits held out here, so that the two tests can be read side by side.
- The builds of this house: 18 worlds, 815 Odyssey cards, 1,084 modules. A program wrote most of them. They are a second style, and they are counted apart. They must not be mixed into the test of real sets. A model can be tuned to the house style after it has learned from real sets.
- The field's record: each part that a hand lets go, with what was in the centre, which parts lay in the pile, which was taken, and where it held. This is the only data that has the true order of a hand and the refusals. Keep it in the page, as text that the builder can save. Send nothing from the page.

Split by set, never by step. A step of a set in the test must have no other step of that set in training. Hold out whole themes to see what a new theme costs.

4. WHAT THE LAW IS FOR

◻ LAW
→ [Removes] → ◻ THE PLACES WHERE A PART WOULD SHARE VOLUME
→ [Marks] → ◻ THE PLACES WHERE A PART IS HELD
→ [Makes] → ◻ THE WRONG ANSWERS: NEAR PLACES THAT DO NOT HOLD
→ [Makes] → ◻ OTHER TRUE ORDERS OF A REAL BUILD
→ [Never Makes] → ◻ A POSITIVE EXAMPLE FROM NOTHING

- Mask. Before a place is scored, ask the law. A place that shares volume is not a candidate. This cuts the candidates and costs no data.
- Hard negatives. For each true placement, take the same part at near places that the law refuses, and near places that hold but that the designer did not use. The model learns the difference between "holds" and "belongs".
- Orders. A real set has one order in its file. Another order is true if each part is held when it comes. Use such orders to make more sequences from one set. Mark them as made, and keep the file's own order for the test.
- No free positives. Parts dropped at random where they hold make a pile. A pile teaches the model to make piles. The count of places that hold is large (a part has about 300 places on one island), so this data would drown the real builds.

5. THE LADDER

◻ MODEL
→ [Starts As] → ◻ COUNTS: NO TRAINING, RUNS IN THE PAGE
→ [Becomes] → ◻ A RANKER OVER THE PLACES THAT THE LAW ALLOWS
→ [Becomes] → ◻ A SMALL TRANSFORMER THAT POINTS AT AN ANCHOR
→ [May Become] → ◻ A LANGUAGE MODEL ON LDRAW TEXT, WITH THE LAW AS JUDGE

Each rung is kept only if it beats the rung below on held-out real sets. Report the rung below beside every number.

1. Counts. Unigram, the parts that are here, the part that follows the last part, the parts that are in sets together, and the joints seen for each pair of moulds. This is `baseline.mjs`. It is the floor. It is also the model in the field today.
2. Ranker. The law gives the places that hold for each likely mould. A small model scores each (mould, place) by features of the neighbourhood: the joint counts, the contact area, the height, the symmetry with a part that is there, the step. Train with the hard negatives. This is the first model that can use the law, and it needs little data.
3. Transformer. The sequence is the build. Each part is a vector: mould, colour, place and turn in the frame of the build. The output is three heads in order: the mould, the anchor (a pointer at a part of the sequence), the joint (turn and offset, given both moulds). Mask the joint head with the law. Train on real sets, with the made orders, with turns of the whole build by 90 degrees. Add the inventories as a loss on the mould head alone.
4. Language model. LDraw is text, so a model of text can be tuned on it and can take a brief in words. Keep the judge outside the model: each line that it writes is asked of the law, and a line that fails is taken back and written again. Do this only after rung 3 says what the small model cannot do.

Do not start rung 3 before the corpus has a few hundred real sets. With 43 sets the curve of the count models still goes up; a large model would learn the 43 sets by heart.

6. MEASURE

◻ TEST
→ [Holds Out] → ◻ WHOLE SETS
→ [Asks] → ◻ WHICH PART · WHAT GOES HERE · WHERE · THE WHOLE TOKEN
→ [Reports] → ◻ TOP 1, TOP 5, TOP 10 AND THE COUNT FLOOR
→ [Also Asks] → ◻ A PERSON AT THE FIELD

- Which part comes next, with the place not known. This is the pile on the rim.
- What goes here, with the place and its anchor known. This is a tap on a place.
- Where, with the part known. This is a part in the hand: the marks in the centre are ranked.
- The whole token. This is autocomplete.
- Say how many candidates there were. A top-5 of 3 in 100 among 770 candidates is not the same as among 20.
- Report each set. The mean hides a set that the model cannot do.
- Rollout: let the model add 20 parts to the first half of a held-out set. Count how many are held by contact, and how many are in the true set's inventory. A rollout that stands and uses no part of the true set is a pile.
- At the field: of the parts that a builder takes, how many were in the pile "comes next", and at which rank. Compare with a pile filled at random from the library. This number is from play, so it is the last word.

7. IN THE FIELD

- The guess is a thing. It is the pile "comes next" on the rim: real parts, solid when pulled in. It is never a list, a menu, or a ghost that places itself.
- The pile says where its order comes from, on the table: how many real sets.
- The model brings parts forward. The hand decides. Nothing is placed for the builder unless the builder asks with a gesture on a thing.
- When the model ranks places, the marks in the centre say so with a second sign, as hold and join do. One sign for "the law holds it here", another for "sets put it here".
- The tables must be small enough to live in the one file. The count model is 218 KB.

8. GUARD AGAINST THE NEW FAILURES

- A model that learns the test. Sets share sub-builds, and an alternate build of a set shares its parts. Remove a set's own counts before it is scored. Check for near copies between training and test.
- A model that learns the house. The house builds are many and regular. Mixed into the count, they make the numbers good and the model worse on real sets. Keep the groups apart in every table.
- A number with no floor. Never report a model without the count floor on the same test.
- Repetition read as skill. A set repeats itself: in 37 of 100 steps the next mould is the last mould again. Report "the last mould again" beside every model, and score the steps where the mould changes apart from the rest. A model that only repeats is not a model.
- The frequent part. A model that always says "plate 1 x 2" has a good top-5. Report the rank of parts that are rare, and how many different moulds the model uses in a rollout.
- Order from the file read as order from a hand. A file with no steps is in the order its author typed or a program wrote. Say which sets have steps. Test order claims only on sets with steps.
- The law used as a teacher of taste. See clause 4.
- A source used before its terms were read. Name the licence of each source on the page.

9. MAKE PROGRESS AND STOPPING HONEST

Report after each run:

- the corpus: sets, placements, steps, moulds, how many turned off the square, by group;
- the four questions on held-out real sets, with the count floor;
- the curve: the score against the number of training sets;
- what was blocked, gated, or not read;
- what the model cannot say (a free turn, a part outside the vocabulary).

Stop and say so when: a rung does not beat the rung below; the curve is flat; a source's terms forbid the use; or the field shows that builders do not take what the pile offers.

FIRST RESULTS (count floor, 43 real sets, each held out in turn)

- Which part next: the right mould is first in 32 of 100, in the first five in 49 of 100, in the first ten in 57 of 100.
- What goes here: first in 28 of 100, in the first five in 56 of 100. A joint for that place was seen in other sets for 66 of 100.
- Where: 75 of 100 placements have a square turn. The true place is among the candidates for 33 of 100, and in the first five for 3.5 of 100, among 771 candidates on average. The law was not used as a mask in this test. This is the number that rung 2 must lift.
- The whole token: first five, 1.9 of 100.
- Repeat and change (`changes.mjs`): "the last mould again" is right in 37 of 100 steps, more often than the first guess of the mixed counts. When the mould changes, the mixed counts are first in 4.7 of 100, in the first three in 17 of 100, in the first ten in 37 of 100. The floor there (how often a mould is used) is 3.4, 10 and 24. The Landing's fitted ranker (`in-other-worlds`, `legomorph/beacon/300/training/`), among 100 designs, reports 0.2 of 100 first and 29 of 100 in the first three when the design changes. The change step is the problem, in both.
- More sets help: from 2 sets to 31 sets, "which part" in the first five goes from 32 to 47 of 100, and "what goes here" from 5 to 55 of 100. Neither curve is flat.
