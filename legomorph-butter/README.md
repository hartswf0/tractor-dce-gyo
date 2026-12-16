# LegoMorph Butter Headtrack

## The rule

A viewer looks through a fixed rectangular opening at a movable model. A builder changes the model by taking hold of a part. Looking and holding are independent. Leaning must never edit the build. A released part stays put while the viewer moves. The landing preview and the final placement must agree.

## Space

One half of the viewport height is one unit. In screen coordinates +X means right, +Y up, +Z toward the observer. The top edge is y = 1. The sides are at x = ±aspect. Glass is z = 0. At rest the eye is (0, 0, 2.4). Recentring records the mirrored midpoint and separation of the two eyes. Eye depth varies with reference separation divided by current separation. The same pixel displacement corresponds to a larger physical displacement further away. We scale it by depth and the tangent of half the estimated webcam field of view, correcting vertical movement for video aspect. One Euro filtering damps jitter. Camera field of view, mount position, head rotation and physical display size introduce uncertainty. One viewer and a flat screen are assumed. This is a relative calibration.

Project a point P along its ray from the eye E. Its image on the glass is E.xy + (P.xy − E.xy) × E.z / (E.z − P.z). The camera translates with the eye and never rotates. Each near-plane bound is the corresponding edge of the glass minus the matching eye coordinate, all multiplied by near / E.z. Near is 0.1, and eye depth stays in [0.55, 7]. The inverse matrix casts picking rays back through that same glass. The tilted building table has its own transform. Its coordinates are studs and plates. One stud is 20 LDraw units, one plate is 8.

## Actions

Slide changes two coordinates. Lift gives height its own gesture. Preview the piece, its footprint and its support before accepting a placement. Take the pieces resting on a support with it. The palette supplies a new copy. A cancelled grab restores the original arrangement. Screen controls and the parts tray stay on the glass. The optical view, touch drag, tilt and pointer all drive the same projection. Pinching with a tracked hand uses the same placement path as a pointer. A second hand can adjust the held part. Hand movement is opt-in.

## Tests and recovery

Run four optical checks before enabling tracking. Bezel points must stay fixed within 1e-5 in normalized device coordinates. Recessed markers must follow a rightward eye displacement with increasing parallax at increasing depth. A marker in front must move the other way. Leaning in must widen the angular opening. The gold knot and markers provide a second scene for visual inspection. Projection tests check the math. They cannot measure camera latency, monitor dimensions or physical alignment.

Permission, detection, lost tracking and stop are distinct states. During loading or denial, touch and mouse still work. Brief eye loss holds the last pose. A longer loss eases back to rest. A dropped hand cancels a grab. Stop releases the webcam and freezes the view. Resume opens in manual mode. Only the build is saved. Frames and landmarks stay in memory on this device.

## Play

- Drag the water to look around, scroll or pinch to lean, and press Center to return. Headtrack uses your current position as neutral. The front camera and two small tracking models are optional. The camera requires a secure browser context and network access to the models on first use. Keep one viewer facing the screen.
- Select Hands to enable pinch gestures. Hold your hand open first. Point at a brick, pinch with thumb and index, move, and open to drop. Raise your other open hand to pull the part closer or lower it to push it back. Pinch and sweep the second hand sideways for a quarter turn. If you lose the grip, pick up the original again.
- Pull straight from the edge stacks or tap a stack to change the bottom row. Tap a model to turn it, copy it, or paint it. Piece isolates a brick with any parts relying on it. A teal ghost shows a valid landing. Red means try a different position. Drag a model to a side stack to put it away. Z undoes the last edit. Esc cancels.
- Drag with two fingers or the right mouse button to turn the table. Shift-drag slides it. Arrow keys change the eye position. Use + and − for distance. With a part selected, Shift + arrows nudge it, R turns it and C starts a copy. Press Space to stop or resume when the view has focus.
- Tap the world title for Beacon Island, Freight Yard, Build Pad or Depth Chamber. Use View for tilt, night lighting, scale, sensitivity and the projection checks. To keep a separate copy, use Files to download the build JSON or an LDraw MPD. Reload JSON into any build scene. MPD export uses references to the LDraw library.

## Implementation

The one HTML file embeds the three-dimensional renderer, LDraw data, thumbnails, typefaces and credits. Headtrack and Hands load MediaPipe Tasks Vision 0.10.14 on demand. No camera frames or landmarks are saved. The camera estimator uses a 58° horizontal field of view and 1.25 initial gain. A 120 ms grace period precedes return to center.

The camera projection and inverse are constructed together in aperture(). The checkWindow() tests exercise the actual camera matrix. measure(), estimate() and euroPose() handle sensing. sensorTick() handles timeouts and reacquisition. Pointer and hand input both reach begin(), dragAt(), preview() and release(). The LDraw part library checks studs. Complete vehicles, animals, figures and loose donor components use approximate footprints. A held group moves together and settles onto a surface.

The preview is a scripted pass through the renderer, with a move of the harbour tug and the separate test chamber. It illustrates the effect of shifting the viewpoint without recording a webcam.
