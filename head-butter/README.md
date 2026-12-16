# Brain Butter · Head Butter

[Open the room](https://hartswf0.github.io/tractor-dce-gyo/head-butter/) · [Watch a stack leave and return](https://hartswf0.github.io/tractor-dce-gyo/head-butter/preview.mp4)

Pull the blue square onto the red brick. Grab the red brick by its exposed end. Drag both to an edge and let go. The little stack stays there until you pull it back into the room, even across a reload.

## Build

- Pull a piece from any edge, or tap it and tap a landing spot. The supply refills as you move away.
- The outline shows where you will land. A red outline cancels a drop. Hold the base to carry a stack. Tap a single piece first to separate it from a selection.
- Let go beyond the floor or near an edge to keep a piece or a stack loose. A dotted circle marks your work. Nearby pieces move over to make space. Bring it back by grabbing it again. Up to 32 builds can sit around the room. Undo and redo cover both the grid and the edges.
- Tap a piece to change its color, turn it, copy it or remove it. Tap the figure to wave or walk. After choosing Walk, tap open floor.
- Drag open space to look around. Double-tap open space or pinch to zoom. When zoomed in, drag empty space to pan. The crosshair resets the view.
- XZ moves along the floor. Switch to XY to lift a piece vertically. The two curved arrows turn the whole plate. A mouse wheel changes eye distance, or height while carrying. Hold Shift and scroll to zoom.
- Save a JSON file for the full workspace. The cube exports the pieces in the room as an LDraw MPD. The performer uses the enlarged Hand Butter scale. The current workspace also saves automatically in this browser.

## Camera

Choose **Track** for one camera session that tracks the head and both hands. Head and Hands are also available independently. Allow camera access when you want either. Face the screen, lean to look behind a piece and use the crosshair to recenter. For Hands, start with your hand open. Point with your index finger, pinch your thumb to it, move, then open to place. Raise or lower your other palm for height, or pinch and sweep sideways with that hand for a quarter turn. The figure follows the two hands. If the claw goes gray, keep pinching and bring the same hand back. It holds the last position for about nine tenths of a second. After that it returns the piece to its starting place.

The yellow jaw follows your fingers. Approach a brick to draw the point toward it. A green ring marks the target. Pinch to close the claw and lift. You can reach a thin part without lining up with its exact edge. A short click marks the catch and a lower one marks the landing. On devices with vibration support you can also feel those contacts through the device. Tap the speaker to turn both cues off.

 Pause releases the camera. Resume starts in manual mode.

The page embeds the grid, type, parts, rig, credits and Three.js. Camera tools load MediaPipe and the selected models on demand over the network. Use HTTPS or localhost for tracking. Images and landmarks stay in memory on the device. Ordinary building works without a camera.

[Open with timing](https://hartswf0.github.io/tractor-dce-gyo/head-butter/?timing=1) and tap **Track**. While tracking, three timings appear near the bottom. **Move** measures the latest video sample to drawing its pose. **Check** measures sampling to receiving corrected landmarks. Both show the median over the last reporting interval. **Pinch** shows the most recent confirmed closing gesture, from sampling the confirming frame to submitting the draw. These numbers exclude time waiting for a usable frame, camera exposure and physical display delay. The readout stays on your device.

## Keys

| Key | Action |
| --- | --- |
| Q / E | Turn the plate |
| R / C | Turn or copy the selection |
| Shift + click | Add or remove a piece from the selection |
| F | Switch floor and vertical planes |
| Arrow keys | Nudge the selection or move the eye |
| Page up / down | Adjust height or depth during a grip |
| Z / Y | Undo or redo |
| Esc | Cancel a grip or clear the selection |
| B / V / H | Track both, head alone or hands alone |
| 0 / Space | Center or pause |
| T | Run the four projection checks |

## How the room works

The original Hand Butter room spans 800 × 800 LDraw units. A square is one stud, 20 units across. A plate is 8 units high and a brick is 24. The turning plate, five starting pieces and jointed Citizen performer use Hand Butter geometry. Positions snap to the stud grid. Height can also be set freely for staging. Contact checks use part bounds and available stud positions. They do not simulate gravity or certify a physical build.

An off-axis projection holds the display plane fixed while a single viewer moves. The inverse of that same projection locates a grip on the plate. Looking alone never edits a piece. A held assembly turns and changes scale as it passes between the glass and the room. The preview video drives the same interaction code with a scripted eye path and synthetic hand landmarks.

The camera feeds a single motion pass for the eyes, wrists and fingertips. Each frame gets one three-level grayscale pyramid. Matching small patches across successive frames moves the view and grips together. A worker runs the face detector and hand model on the same occasional frame. At most one frame is in flight for those corrections. A late result is moved forward to the latest frame before use. Only a measured thumb-to-index distance can commit a pinch or release. The browser skips unchanged frames and lowers resolution and shadow detail when tracking lags. Eye spacing gives relative distance. Sideways head turns and poor lighting can affect the estimate.

A short forecast of fingertip motion scores nearby projected brick bounds. A direct hit takes priority. During finger closure, the previous aim remains valid within a limited time and palm displacement. The wrist, palm and handedness help keep the same grip across frames. An opening needs a second observation. A new gesture alone cannot take over a missing hand.

Hand Butter 07, 11 and 18 supply the stage, pointing code, LDraw parts and minifigure rig. Beacon Island inspired the edge interaction. Credits and license notices are included in the HTML.
