# Tractor DC, from one line to a film

[Edit a brick](https://hartswf0.github.io/tractor-dce-gyo/?study=brick) · [Explore the commit history](https://hartswf0.github.io/tractor-dce-gyo/?view=history) · [Watch the two readings of Ithaca](https://hartswf0.github.io/tractor-dce-gyo/?encounter=reader)

**Tractor DC is a set of browser tools for building, checking and filming digital LEGO models.** The model is a text file. That gives you and an AI assistant something you can both read and change. The picture lets you check what those changes did.

Suppose a red brick needs to turn blue. Here is the whole instruction that puts it on the plate.

```text
1 4 0 -24 0 1 0 0 0 1 0 0 0 1 3001.dat
```

Change the second number from **4** to **1**. The brick turns blue. Its shape and position stay the same. If it moved, the edit changed too much.

- The first **1** tells the program to place a part or a smaller model.
- **4** gives its colour. Red is 4, blue is 1 and yellow is 14.
- **0 −24 0** gives the position along three axes. A stud is the bump on a brick. Stud centres are 20 units apart. One brick is 24 units tall. Up means a smaller Y value. Stack a second brick here and its Y becomes −48.
- The next **nine numbers** form a three-by-three matrix. In this line they leave the part facing its original direction. Turn changes those numbers.
- **[3001.dat](ldraw/parts/3001.dat)** names the file containing the shape of a two-by-four brick.

[LDraw](https://www.ldraw.org/article/218.html) is the convention that gives these numbers their meaning. A loader follows the filenames and places the shapes. Three.js draws the result in the browser. **Gold** is the editor that puts the instructions and that view next to each other.

A part file usually ends in `.dat`. A model can be saved as `.ldr`. A multi-part document, or **MPD**, can store several named models together. A wheel built from a rim and tyre can have its own name. Four lines in the car can place the same wheel four times. Change the shared wheel definition and all four change. Change one placement and only that wheel moves. This is the advantage of making a **subassembly**.

## The first mistake worth keeping

The [first recorded import on 13 November 2025](https://github.com/hartswf0/tractor-dce-gyo/commit/d0f08c8) already contains Gold and a tutorial called Hello World. Three people spell out a greeting. [Line 285](hello-world.mpd#L282-L293) places a torso. Lines 287 and 288 add arms. That sounds right until you open the [torso definition](ldraw/parts/973c01.dat#L14-L18). It already supplies two arms and two yellow hands.

The mistake repeats on three figures. [Try the repair](https://hartswf0.github.io/tractor-dce-gyo/?study=hello). Removing six references leaves 132 placements and all six hands. The file can be perfectly readable to the computer and still encode a misunderstanding about what counts as one part.

## One job, several tools

Give the builder one direction. *Two workers arrive at the edge of a forest in a cart. One gets out.* Each tool lets you make a different decision about those words.

| Tool | Input | Operation | Output |
|---|---|---|---|
| [Gold](https://hartswf0.github.io/tractor-dce-gyo/?study=gold) | Lines of LDraw | Edit a colour, position or part name and rebuild the view | Revised model text |
| [Grace](https://hartswf0.github.io/tractor-dce-gyo/?study=grace) | A partly broken build | Keep the available pieces visible while finding the missing reference | A scene you can continue repairing |
| [Minifigurator](https://hartswf0.github.io/tractor-dce-gyo/?study=cast) | Two roles | Choose heads, clothes and accessories by body slot | Two distinguishable figures |
| [Vehiculator](https://hartswf0.github.io/tractor-dce-gyo/?study=vehicle) | A vehicle type | Fit wheels and steering parts to the chassis | A cart you can place as a group |
| [Locationator](https://hartswf0.github.io/tractor-dce-gyo/?study=place) | A setting | Lay a floor and add landmarks and props | A forest edge |
| [Sceneerator](https://hartswf0.github.io/tractor-dce-gyo/?study=scene) | Baseplate or hull | Set the dimensions other builds must fit | A shared space for the cart and workers |
| [Worldinator](https://hartswf0.github.io/tractor-dce-gyo/?study=world) | A remembered name | Search existing files and separate actual builds from mentions | Models collected for reuse |
| [Swiss, Frank and Grace](https://hartswf0.github.io/tractor-dce-gyo/?study=frank) | Those separate builds | Swiss selects, Frank combines, Grace previews | A single scene |
| [Courage](https://hartswf0.github.io/tractor-dce-gyo/?study=courage) | A model with a suspicious gap | Match stud positions to the lines that placed them | Measurements, diagnostics and a GOLD file |
| [Weaver](https://hartswf0.github.io/tractor-dce-gyo/?study=weaver) | The recorded points | Group them by source line | A way to identify a part by touching its geometry |
| [Homer](https://hartswf0.github.io/tractor-dce-gyo/?study=homer) | A selection and model | Pass them between editors and checkers in one workspace | A correction you can send back to the starting view |
| [Mento](https://hartswf0.github.io/tractor-dce-gyo/?study=mento) | An assembled scene | Choose the camera position, target and field of view | Saved camera views |
| [Ball Jar](https://hartswf0.github.io/tractor-dce-gyo/?study=jar) | A scene in Courage | Pass it to Mento 373 beside the editor | The build and the camera shot side by side |
| [Movieator](https://hartswf0.github.io/tractor-dce-gyo/?study=movie) | A moment in an existing sequence | Look up which model belongs to that shot | A link from time in the film back to an assembly |
| [Nabugo](https://hartswf0.github.io/tractor-dce-gyo/?study=nabugo) | Two ways to build and a shared test | Build, measure, change the inputs and repeat | Results you can compare under that rule |

These are related experiments. The table describes their jobs. You can use any one on its own. Some exchanges were working integrations, others were proposals. For example the [Grace design notes](GRACE-EDITOR-PHILOSOPHY.md) describe graceful recovery when a part is absent. The small demonstration uses a pink brick to reserve the empty place.

## Three records that answer different needs

**The instruction tells you what to build.** In the [paired prompt file](prompt-library/LEGOS-GPT_Grace-Master-Builder.poml), LEGOS-GPT takes ordinary language and writes an outline in YAML, a format for labelled lists. It specifies a place, people, goals, obstacles and changes. Grace Master Builder turns that outline into plain LDraw text. That is a role assigned to an AI. Grace the editor is the browser program that can open the result. Compare the [scene outline](prompt-library/LEGOS-scene-template.yaml) with the [model template](prompt-library/MPD-template-HELLO.mpd.txt).

Here is an example brief for an edit.

> Move the cart one stud toward the driver. List the affected lines. Give every wheel the same displacement as the chassis. Leave both workers where they are. Return the revised MPD and tell me what to check in the picture.

You can check this by subtracting old positions from new ones. The cart parts must all have the same difference. The difference for every worker part must be zero. A picture from the front can hide a wheel left behind.

**A snapshot tells you what exists now.** Gold the editor and a **GOLD snapshot** are separate things. In a [real export from Courage](test-wag_gold_scene_1_2025-11-21_16-25-59.json) the field `mpd_content` preserves 259 lines. The field `stud_skeleton` contains 2,168 recorded points. Its first point has `lineNum` 22. Counting from zero, that leads back to the 23rd line, which places `parts/4207.dat`. The count describes points reported by that version of the tool. You can inspect the line even if you no longer have the original editor open.

**A trace tells you how it got there.** The [arena log](arena-traces.json) has seven runs. In the first one, S01, there are 138 events. Read entries 89–98, counting from zero. The builder requests three undos. The tool replies that 11 pieces remain. A new batch seats six pieces. The builder names the result `tower`. Now 17 pieces can be used by name. A final picture alone would conceal both the rejected attempt and the moment a group became reusable.

In that file, `say` records a message, `run` a requested operation and `back` a result. Those records let another person reconstruct an exchange. They cannot establish every reason a choice was made.

## What changes on the next pass

- **Repair.** Change one instruction, render again and compare. Keep the part that worked. Undo an unwanted change.
- **Search.** In [Nabugo’s two local loops](nabugo-loops.js), Forager holds the building instructions steady and looks for suitable parts. Scriptorium varies the program that generates the assembly. Both test the result against explicit rules. These loops can run without an AI service.
- **Read.** Give a new observer the image alone. Ask them to name the objects, describe the action, offer a likely interpretation and identify what is hard to see. Revise the staging and repeat. The [reader instructions](tools/forage/blind.py) withhold the intended answer.

The last test changes what counts as a mistake. In *Home to Ithaca*, the crew carries a sleeping passenger and his gifts ashore. The [first reading of frame K5](odyssey/keyframes/blind/round-1.md#L272-L274) led with sailors discovering treasure. It mentioned a possible sleeper as an alternative. In the [next reading](odyssey/keyframes/blind/round-2-OD-B13-S01.json#L56-L66), the sleeper was prominent enough to suggest the return to Ithaca. The reader still gave that guess only 0.4 confidence. [Compare the images and takes](https://hartswf0.github.io/tractor-dce-gyo/?encounter=reader).

A builder who knows the passage can see the sleeping man almost anywhere. A viewer has only what the camera gives them. **The first encounter is with what the machine built from your words. The second is with what someone else understood from the thing you built.** The difference can send you back to a camera angle, a pose or a single part.

## How the work grew

My reading of the chronology is that each working tool made a new kind of mistake visible. The dates are first appearances in this repository. They cannot settle which idea came first inside a single import.

- **13–14 November 2025.** [Gold and Hello World](https://github.com/hartswf0/tractor-dce-gyo/commit/d0f08c8) put readable text alongside geometry. [Grace](https://github.com/hartswf0/tractor-dce-gyo/commit/08833d6) made missing parts a problem for the editor to handle.
- **16–17 November.** The [first figure builder and prompt pair](https://github.com/hartswf0/tractor-dce-gyo/commit/6bf6280) and [several related builders](https://github.com/hartswf0/tractor-dce-gyo/commit/afb25f4) moved the work up a level. A builder could ask for a worker or choose a wheel instead of typing each coordinate.
- **19–24 November.** [Courage](COURAGE-SKELETON-PIPELINE.md), [Homer](HOMER-STUDIO-OLOG.md) and [Weaver](WAG-UNIFIED-WEAVER-OLOG.md) dealt with keeping the identity of a part as it passed between tools. In the proposed return path, WERE edits the transformation and MASTER checks it before the file comes back.
- **26–28 November.** [Mento](MENTO-HOMER-OLOG.md) and [Ball Jar](https://hartswf0.github.io/tractor-dce-gyo/ball-jar.html) made the camera a separate object you could work on. The records document what Ball Jar connects. They do not establish why it has that name.
- **December.** The [Manifold Index](https://hartswf0.github.io/tractor-dce-gyo/sitemap-manifold-index.html) maps where things live. The [Genome](https://hartswf0.github.io/tractor-dce-gyo/project-genome-dce-gyo.html) connects intentions, decisions and artifacts. The [Glossary](https://hartswf0.github.io/tractor-dce-gyo/pattern-glossary.html) records recurring names and operations. The collection itself had become hard to read.
- **August–October 2026.** [Nabugo](NABUGO.md) compares how builders operate. The [Ithaca records](ithaca/README.md) compare what viewers take from the result. An assembly can pass a geometry check and still make a homecoming look like a treasure hunt.

## Using the examples

The first model runs locally. Drag to orbit, or focus the view and use the arrow keys. Home resets the camera. Type in the line and press Enter to apply or Escape to restore. Click a brick or choose its line to select it. Undo steps back through edits. Save the MPD to keep the build beyond this tab. Open in Gold passes the current placements to the full editor.

This small kit has five brick shapes, six colours, quarter turns and at most six placed bricks above a fixed plate. It accepts positions that can float or overlap. The other sixteen studies illustrate operations with paired renders and downloadable models. Hello World displays the cast separately and exports the full tutorial. Camera studies preserve the parts and describe the view in a comment. The example prompts are new. Copy AI brief copies the instructions and relevant file text or saves a text file. This page sends nothing to an AI service.

[Earlier notes on these studies](https://github.com/hartswf0/tractor-dce-gyo/blob/4fc2ca238bae84b5c78470196688f605b3747707/hello-world-notes.md) · [Development history and counting method](https://hartswf0.github.io/tractor-dce-gyo/?view=history)

### Image and model credits

The [Hello World tutorial](hello-world.mpd) credits Garden-Uprising-Tutorial-Series and carries its original CCAL 2.0 notice. The saved repair retains that notice. The comparison views were rendered from the repository's [LDraw geometry](ldraw/parts/) using Three.js, with alternate arrangements, lighting, camera positions and markers. LDraw parts and primitives are credited under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The torso shortcut is by Magnus Forsberg. The prepared geometry set draws on these contributors.

Alex Taylor [anathema], Chris Dee [cwdee], Christian M. Angele [cma_1971], Donald Sutter [technog], Evert-Jan Boer [ejboer], Franklin W. Cain [fwcain], J.C. Tchang [tchang], James Jessiman, Magnus Forsberg [MagFors], Marc Klein [marckl], Mark Kennedy [mkennedy], Massimo Maso [Sirio], Max Martin Richter [MMR1988], Michael Heidemann [mikeheide], Niels Karsdorp [nielsk], Orion Pobursky [OrionP], Owen Burgoyne [C3POwen], Paul Easter [pneaster], Philippe Hurbain [Philo], Rene Rechthaler [Blechtaler], Steffen [Steffen], Steve Bliss [sbliss], Takeshi Takahashi [RainbowDolphin], Thomas Burger [grapeape], Tim Gould [timgould], Tore Eriksson [Tore_Eriksson], Vincent Messenet [Cheenzo], Willy Tschager [Holly-Wood], [PTadmin].

The first build uses [part 3001](ldraw/parts/3001.dat) by James Jessiman, parts 3003, 3004, 3005, 3010 and plate 3036, and their constituent primitives. The local renderer stores their triangles as indexed coordinates rounded to hundredths of an LDraw unit. [Three.js](https://github.com/mrdoob/three.js) is bundled under the MIT license.
