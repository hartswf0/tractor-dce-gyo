# Cerebro · Mano Guía

[Light the harbor](./?world=lantern) · [Open Beacon](./?world=beacon) · [Open Odyssey](./?world=odyssey) · [Open the empty plate](./?world=yard)

## Cerebro Mental

[All editions and test instructions](./mental/) · [The Keeper](./?take=keeper)

Fit the four-part lamp on the tower. Choose **Play the keeper**. Raise a hand to start a six-second shot. Move your head, wave, or pinch to turn a wrist. Drag up in the shot to perform by touch. The fixed camera records the rendered view only when you choose **Save film** in browsers that support video export. The replay uses local joint angles with a short lead-in. Leaving the shot clears those angles. The character uses two hand landmark sets and a face detector. Arm motion is inferred from hand position. There is no body or expression model.

The Keeper starts fresh on each visit and skips the builder save. The eight comparison editions have independent browser saves. Each snapshot corresponds to one prior version of `cerebro/index.html` in Git, with only its storage key changed.

## Light the harbor

Find the red and yellow lantern in a gold circle on the right. Pinch it or drag it into the light above the tower. Open your fingers to switch on the beam. Pluck the yellow lens from the tower to switch it off. The boat, breakwater, dock and tower are real pieces. Pull them apart, rebuild or undo. The lantern is saved in the same room as your build.

## Look closer

Tap either left corner of the plate to turn it 90° counterclockwise. Tap either right corner for clockwise. A pinching claw on the arrow works too. A brick sitting at a corner gets the tap before the plate. The compass keeps both arrows in reach when zoomed in. Undo reverses a turn.

Tap the gold camera circle to track your head and hands together. Allow the camera and look straight ahead for a moment. Two dots show which claws are tracked. The compass ring lets you switch head and hand tracking independently. Tap the gold circle again to stop.

Lean sideways to look around. Lean toward the screen to enlarge the area under your claw. A forward lean during a grip holds the contact point steady and helps a brick snap onto nearby studs. Open the claw to place. Lean back to see the room again. Tracking estimates distance relative to the first centered view. Use the compass to recenter.

Grab, axis steps and placement have different pitches. The lamp plays a short rising chord. The sound control in the compass file ring also mutes vibration.

## Try the red brick in Beacon

1. Point with an open hand. Pinch the red brick with thumb and index. Move it over the plate.
2. Face your free palm toward the camera. Start at a comfortable distance. Give a short push toward the lens to move the brick toward the back wall. Pull toward yourself to bring it forward. Small changes move a stud at a time. A longer motion covers more ground. Hold still to stop. The blue sidewall marks are one stud apart with a long tick every five. The blue dots follow the brick. Red means you hit a limit or another piece. Reverse from there. If the dots turn into hollow amber rings, the depth is paused. Bring your free palm back into view at a comfortable distance. When the dots turn blue, start a new stroke from that stud.
3. Raise or lower your palm to change height. The first clear motion sets the axis. Rest briefly before switching axes. In front view, vertical motion also adjusts depth. The camera estimates push and pull from changes in palm size, so keep the palm facing the lens.
4. Pinch the other hand to brace the brick. Sweep that closed hand sideways to turn it. Open the first hand to place.
5. Tap or briefly pinch a brick once for the grid. Repeat on the same brick for its tools. Tap or pinch empty space to clear the selection.

On a touchscreen, start dragging a piece, then slide a second finger up to lift or sideways to turn. Hold on a stack to inspect it. Pinch empty space to zoom. The compass opens the view ring.

## Use tools without letting go

Keep the first hand pinched. Make a V with your free index and middle fingers to send a copy to the rim while the original stays in your claw. Holding a V makes one copy. Relax to an open palm before making the next one.

Make a fist with your free hand until the numbered ring opens. Show a number with that hand. The thumb is ignored. Hold the number until the green arc fills and the tool clicks. Changing the number restarts the arc. Curl back into a fist before it fills and hold briefly to cancel. The brick stays still while you choose.

| Fingers | Action |
| --- | --- |
| 1 | Turn the brick or assembly 90°. |
| 2 | Send a copy to the edge. Keep holding the original. |
| 3 | Park the original at the edge. |
| 4 | Open the color ring. Keep your palm open and sweep toward a color. Hold there or pinch to apply it to the grabbed piece. |

## Move one step with one hand

Select a piece. The blue scale on the left changes depth (Z), the green scale on the right changes height (Y) and the gold scale below changes position across the plate (X). Tap or briefly pinch toward an arrow for one step. Drag along the scale for several steps. Open to set it down. The other two axes stay fixed. The center of each scale is a neutral grip.

Each horizontal or depth step moves one stud. Each height step moves one plate. Up on the blue scale moves away from you. The scales follow the view through quarter turns. The marks on the walls show the moving build and each axis has its own pitch. The readout shows the change while you slide. A blocked step stops at the last clear position. Undo reverses the entire slide.

Select a piece and open your hand, or keep a piece pinched and open the other hand. Show one sign until its arc fills. Open the hand again before repeating.

- Thumb up lands the outlined pieces on the first supporting studs or the floor, keeping the same X and Z.
- Thumb down deletes the outlined pieces after the red arc fills. Relax early to cancel. Undo brings them back.
- A V with index and middle fingers parks a duplicate at the side. While holding, keep moving the original with the first hand.

Use the green scale to adjust height by a single plate.

## Choose how much to carry

Tap or pinch the count above a connected build to change what moves. The outline and count preview the choice. Lift the section that depends on the selected brick, the whole connected model, or just the selected piece. Equivalent choices are skipped. A roof on two columns stays in place when only one of them leaves. Choosing a single piece can leave loose pieces in midair.

Try the front corner of the lighthouse base. Change the count, then move the selection one step. Open the tool ring and tap the layers symbol to spread the section apart for inspection.

## The edges

Pull loose pieces in from the sides or below. Pick up the base of a stack to carry its attached pieces. Leave it at either side and pull it back when you need it. Tap an overhead model to enter its room or pull it down to borrow a copy. Lift a build into the sky to start a new room from a copy. Swipe across the models for more rooms. Undo also reverses a change of room.

The lighthouse, cottage and helicopter are editable studies. The raft uses Tractor's 33-piece Odyssey model. The empty room lends a baseplate.

## Keeping work

Cerebro saves in this browser under WAG.cerebro.v1. The compass ring leads to the file ring. Save JSON to keep the rooms and parked pieces, or export the current build as an LDraw MPD. Open Cerebro JSON, Head Butter saves or compatible Tractor parts JSON. Imports require parts from this room's library, supported colors and positions on the 40 × 40 plate. Unknown parts stop the import. Transparent blue on the raft maps to blue. The room limit is 40. Export before clearing browser storage.

The camera runs locally in a worker and turns off when the tab is hidden. A single capture supplies both detectors. Hand results can arrive before the face pass. The online page loads the existing [tracking assets](../mano-guia-master/vision/) on demand. Use HTTPS or localhost for the camera. Click sounds and vibration depend on browser support.

Based on [Head Butter](../head-butter/), Hand Butter and [Beacon](https://hartswf0.github.io/in-other-worlds/legomorph/beacon/). Three.js and LDraw credits are embedded in the page. [Tracking credits](../mano-guia-master/README.md#sources).
