# The encounter, twice

[Try the studies](https://hartswf0.github.io/tractor-dce-gyo/) · [Inspect the history](https://hartswf0.github.io/tractor-dce-gyo/?view=history) · [See the two readings of Ithaca](https://hartswf0.github.io/tractor-dce-gyo/?encounter=reader)

The first file already had an audience. A hacker, a designer and a programmer stand in an empty place. They have to get a greeting across. The [comments in Hello World](hello-world.mpd#L63-L94) describe silence as the obstacle. The last step says that the viewer receives the message.

Who checked with the viewer?

Ten months later, a model of a ship and a sleeping passenger passed its technical checks. Given stills without titles, AI readers described a discovery of treasure. The sleeper was in the file. Getting him home was the point. The first account allowed that the man might be asleep. After a sailor moved and a rug went down, the next account led with the sleeper and suggested Ithaca. Both readers entertained alternatives.

That is my reading of the development of Tractor DC. **The work keeps moving the check one person further along.** First the author has to find out what the software did with an instruction. Then another builder has to be able to amend it. Eventually a stranger has to make sense of the picture without any of those instructions.

The files and dates below are evidence. The questions connecting them are an interpretation. The shared exercises are new. Nothing in the early commits establishes that a particular bug led to a later project.

## 13–14 November 2025 · Who assembled this person?

Read [line 285](hello-world.mpd#L282-L293) as a novice. You asked for a torso. Naturally you put an arm on either side. Now open the [part itself](ldraw/parts/973c01.dat#L14-L18). The torso is a little assembly that already asks for two arms and two yellow hands. Your two arm placements share the same shoulder positions as the library pair but use different rotations. They overlap. Counting the limbs in a front view is a poor way to discover this.

The same thing happens on lines 307–308 and 327–328. In the study we pull those six pieces out where you can see them. Undo the repair. All 138 top-level placements are back. The other plausible repair would be to use the bare torso, keep the separately posed arms and supply hands yourself. A helper needs to ask which pose matters before it can decide those two repairs mean the same thing.

[Gold](https://hartswf0.github.io/tractor-dce-gyo/?study=gold) makes a placement small enough to edit by hand. Its name invokes the gold standard. The [first import](https://github.com/hartswf0/tractor-dce-gyo/commit/d0f08c8) already includes Gold and the tutorial, so their order before import is unknown. The [next day's Grace notes](GRACE-EDITOR-PHILOSOPHY.md) raise a different objection. Why should a single missing part take the rest of the scene away? Grace gives the absence a place. The pink marker also tells the next builder where to resume.

## 16–17 November · What does a person get to choose?

The [first Minifigurator](https://github.com/hartswf0/tractor-dce-gyo/commit/6bf6280) arrives on the 16th. A [single commit on the 17th](https://github.com/hartswf0/tractor-dce-gyo/commit/afb25f4) contains its successor and several related tools. Their order within that commit cannot be recovered. Their differences become clearer when you give each the same assignment.

*Get two workers to the edge of a forest. One arrives late.*

| Tool | What you supply | What a helper can do | What you still decide |
|---|---|---|---|
| [Minifigurator](minifigurator-02.html) | Two roles | Assemble two figures from body slots and retain their identities | Can we tell the workers apart from behind? |
| [Vehiculator](vehiculator.html) | A kind of transport | Choose a chassis, wheels and steering parts. Check both sides. | Does the vehicle explain the delay? |
| [Locationator](locationator.html) | A place to wait | Lay a floor and place landmarks, openings and props | Where does the forest begin? |
| [Sceneerator](sceneerator.html) | A baseplate or hull | Share the shell and its dimensions before the other placements | Where is there room to arrive? |
| [Worldinator](worldinator.html) | A remembered world | Search the [index of references](ip-index.json), separate mentions from scene files and collect candidates | Is it the right place, or just the right name? |
| [Movieator](movieator.html) | A particular moment | Look up the model associated with a shot and timecode in an existing sequence | Which two shots would let us infer lateness? |

The last question exposes a limit of assembly. You can deliver every object on the list and still never show that somebody waited.

[Swiss, Frank and Grace](swiss-frank-grace-studio.html) put those choices on one desk. Swiss opens material like a pocketknife with a set of tools. Frank stitches selections together, a nod to Frankenstein. The distinction between **add** and **replace** is the whole drama of the Frank exercise. Does the person already waiting on the platform survive the arrival of the others?

## 19–24 November · Can the correction travel back?

In [Courage](COURAGE-SKELETON-PIPELINE.md), every stud has a route back to an instruction. Grace can tell you a part is absent. Courage can help when all the parts exist, yet a brick floats above a plate. The word *courage* refers to taking a close look. The four studs in the study lead to one line. Moving them independently would destroy the brick.

The [Homer studio](HOMER-STUDIO-OLOG.md) tries to keep that relationship alive across editors. Courage saves the build and measurements in a **GOLD snapshot**. Gold the editor is a separate thing. [Weaver](WAG-UNIFIED-WEAVER-OLOG.md) connects a source line to an entity and its points in space. WERE proposes a change. MASTER checks it. The revised model can return to Courage. If moving the cart leaves a wheel behind, the transfer has lost a relationship that a person could see immediately.

## 26–28 November · What did framing remove?

[Mento](MENTO-HOMER-OLOG.md) shortens *memento*. A saved position, target and field of view let someone revisit a shot. [Ball Jar](ball-jar.html) puts Courage and Mento 373 next to each other. Its relay forwards selected fields from the build to the camera. I can document that operation. I could not establish an origin for the name *Ball Jar*.

Turn the view in [the Jar study](https://hartswf0.github.io/tractor-dce-gyo/?study=jar). The person in the white helmet was there the entire time. The camera can remove someone from the evidence available to a viewer while leaving every placement intact.

## 10–12 December · The index becomes part of the problem

The [Manifold Index](https://hartswf0.github.io/tractor-dce-gyo/sitemap-manifold-index.html) offers different ways to navigate the same material. The [Genome](https://hartswf0.github.io/tractor-dce-gyo/project-genome-dce-gyo.html) separates intent, decision, artifact and trail. The [Glossary](https://hartswf0.github.io/tractor-dce-gyo/pattern-glossary.html) explains names and recurring operations. They answer three questions a file list collapses together. Where am I? Why did this branch exist? What can I carry into the next tool?

The manifest borrows a fourth idea from the supplied spatial desktop widget. Other views stay close at hand while one becomes legible. Each study remembers its own change while you move among them. A dark, empty editor forces the newcomer to invent the first interesting problem before they can tell why anyone made the tool.

## August–October 2026 · Who gets to judge?

[Nabugo's opening note](NABUGO.md) goes back to Ball Jar by name. Two windows that exchange documents still lack a common basis for comparing builds. Nabugo puts two builders in the same arena under the same scoring rules. In this study the distance between two people drops from 136 to 103 units. The score can settle who brought them closer. It cannot tell us if they now look like friends.

Then comes [Ithaca](ithaca/README.md). Read [what the first observers saw](odyssey/keyframes/blind/round-1.md#L272-L274) before looking at the [next reading](odyssey/keyframes/blind/round-2-OD-B13-S01.json#L56-L66). Their mistake became a direction to the people staging the scene. A later camera path hit a rock. In another take the sleeper sank into the shore. Each repair changed what a witness could see.

There are two useful jobs here for an AI. Give the **builder** the instructions, part definitions and a narrow change to check. Give the **reader** the resulting picture with the intended answer withheld. If you tell the reader ahead of time that Odysseus is asleep, you have spent the very evidence you needed.

## How to check a study

The dates identify the earliest commit for the named tool or family in this repository. The first Minifigurator study opens its second version. The Frank study opens the combined studio. Several sibling tools share a commit. The [code inventory](https://hartswf0.github.io/tractor-dce-gyo/?view=history) records its own cutoff and counting method.

The index contains paired, locally rendered examples. Save MPD exports the three-dimensional LDraw model for the current state. The first study saves the complete [original tutorial](hello-world.mpd) or removes precisely six placement lines. Its picture isolates just the cast on a display plate. The other studies use small new scenes. Grace uses a real pink proxy brick to demonstrate a missing reference without causing a failed download. Camera studies change the indicated view in a comment and leave the model coordinates intact. Studio handoffs, searches and scores are illustrated with small local examples. Open the named application for its complete interface.

Copy AI brief includes the task, its checks and the relevant file text. After an edit, the brief includes both states. Nothing is sent to a model by this page. The original applications and linked records need a connection.

### Image and model credits

The [Hello World tutorial](hello-world.mpd) credits Garden-Uprising-Tutorial-Series and carries its original CCAL 2.0 notice. The saved repair retains that notice. The comparison views were rendered from the repository's [LDraw geometry](ldraw/parts/) using Three.js, with alternate arrangements, lighting, camera positions and markers. LDraw parts and primitives are credited under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The torso shortcut is by Magnus Forsberg. The prepared geometry set draws on these contributors.

Alex Taylor [anathema], Chris Dee [cwdee], Christian M. Angele [cma_1971], Donald Sutter [technog], Evert-Jan Boer [ejboer], Franklin W. Cain [fwcain], J.C. Tchang [tchang], James Jessiman, Magnus Forsberg [MagFors], Marc Klein [marckl], Mark Kennedy [mkennedy], Massimo Maso [Sirio], Max Martin Richter [MMR1988], Michael Heidemann [mikeheide], Niels Karsdorp [nielsk], Orion Pobursky [OrionP], Owen Burgoyne [C3POwen], Paul Easter [pneaster], Philippe Hurbain [Philo], Rene Rechthaler [Blechtaler], Steffen [Steffen], Steve Bliss [sbliss], Takeshi Takahashi [RainbowDolphin], Thomas Burger [grapeape], Tim Gould [timgould], Tore Eriksson [Tore_Eriksson], Vincent Messenet [Cheenzo], Willy Tschager [Holly-Wood], [PTadmin].
