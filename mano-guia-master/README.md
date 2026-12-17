# Mano Guía · Master Builder

Open the [cottage](./) or the [building yard](./?world=yard). Use the golden palm once to enable the camera. Hold your head comfortably still for a moment. The camera stays local. Touch works without permission. Hiding the page stops capture.

## Look inside

The cottage roof starts in focus. Lean sideways to orbit around it, rise to look down, and lean closer to expose successive layers. You can also drag the brass bead clockwise, or tap it once to look under the roof. Pinch and release a brick in place to choose a new center. Drag to move. The view stays still during a grab.

Green points show matching stud contacts for parts with known connectors. In section view a grab lifts one piece. A red outline means the proposed placement intersects something hidden. The part returns when released. Touch open water to return to the whole model.

## Build a row

Reach for the floating arch. Pause over the grid for the second chime, then pull horizontally along the studs and release. The original stays by the water. A whole row takes one undo. For a single move, release before the chime.

- A second pinch turns the held object. Two fingers on open water zoom the scene.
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
