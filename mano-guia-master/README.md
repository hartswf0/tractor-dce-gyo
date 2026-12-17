# Mano Guía · Master Builder

Open the [cottage](./) or the [building yard](./?world=yard). Tap **Track** for both your head and your hands. **Head** and **Claws** also work separately. The head ring follows the angle and depth of your lean. A dot above the Claws control lights for each hand in view. Gold jaws are open, green jaws have closed, and gray jaws indicate a gap in tracking. Hold your head comfortably still for a moment. The camera stays local. Touch works without permission. Hiding the page stops capture.

The claw follows your fingertip. The small landing ring marks the stud where the brick will drop. Hold near a seam and the target stays put until you move across it. Opening your fingers releases the piece on the first clear reading. Small head movements are filtered so you can line up a piece without shifting the view.

## Look inside

The cottage roof starts in focus. Lean sideways to orbit around it, rise to look down, and lean closer to expose successive layers. Drag **Focus** clockwise to advance the cutaway, or tap it once to look under the roof. Pinch and release a brick in place to choose a new center. Drag to move. While holding a piece, lean sideways to check the alignment. The cut height stays put while the piece is in your hand.

Green points show matching stud contacts for parts with known connectors. In section view a grab lifts one piece. A red outline means the proposed placement intersects something hidden. The part returns when released. Tap a brass stud on the island rim or hold open water to bring up the view ring. **Fit** restores the whole model.

## Build with the rings

Tap or briefly pinch any brick to bring its ring into view. Close the ring with the cross to work unobstructed. The twenty pieces around the edge always replenish.

- **Turn** tries a clear quarter-turn, then other orientations if needed. Drag it around the ring to choose the angle in 90-degree steps.
- **Stack** switches between a single part and a supported assembly. A cutaway automatically isolates a single part.
- **Trade** lights up compatible parts on the edge. Pick one to replace the selection and park the outgoing unit. The fit check uses basic stud and box geometry.
- **Copy** places a duplicate on the edge. **Park** takes the original out of the build and keeps its parts together.
- **Paint** opens a ring of ten physical color samples. **Focus** controls the section depth.
- On the view ring **Plan** looks straight down. **Orbit** or **Pan** changes what a drag over open water does. **Center** resets the head reference and pan. **Undo** and **Redo** step through the build history.

## Build a row

Reach for the floating arch. Pause over the grid for the second chime, then pull horizontally along the studs and release. The original stays by the water. A whole row takes one undo. For a single move, release before the chime.

- Pinch a different piece with each hand. Open either pinch to place just that piece. Aim the second pinch at the held piece to turn it, or drag open water to move the view. Two pinches on open water zoom the scene.
- A double pinch makes a copy at the edge. Dip a held piece in the sun to cycle colors.
- Tap the shell to undo. Hold for redo. Ring the bell to toggle sound.
- Grab the world in the bubble to travel. Carry a piece into the bubble to take a copy. Hold the bubble to go home.
- Pull the bottle inward or pinch it on camera to visit the next numbered Odyssey scene. Tap the bottle on the screen to import a local file. Hold it on the screen to export JSON.

## World data

The 164 numbered Odyssey cards, the Beacon island, the yard, the raft, the horse, the Sirens and Hello World ship with the build. Example links include [Book I](./?world=OD-B01-S01) and [Sirens](./?world=sirens). An exact repo path from [worlds.json](worlds.json) also works via the world query. Other repo files require a network connection. Local imports accept Butter and Mano Guía JSON, Beacon snapshots, and LDraw MPD or LDR references.

Local edits use a separate storage key. Export important builds. Browser storage is limited. Large models use more memory. Mirrored or flexible geometry, surface printing and connection estimates can differ from the source. The cutaway uses part heights. Collision estimates use bounding boxes. This is a design tool and does not certify structural stability.

## Sources

Watson Hartsoe's Hand Butter, Brain Butter, [Beacon Island](https://hartswf0.github.io/in-other-worlds/legomorph/beacon/) and Tractor's Odyssey cards. Three.js and LDraw notices and part author metadata are embedded in the app and the compressed model pack. The model pack is a gzip stream split into two binary files.

The camera worker uses [MediaPipe Tasks Vision 0.10.14](https://www.npmjs.com/package/@mediapipe/tasks-vision/v/0.10.14), [Hand Landmarker](https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task) and [BlazeFace short range](https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite). The vision directory holds compressed local copies and the Apache license. Serve this directory over HTTPS or localhost.
