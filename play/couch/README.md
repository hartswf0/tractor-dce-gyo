# Race to the Couch

A cartoon race through the real furnished 3D house, in one unbroken shot. The show starts in 16 seconds and everybody wants the couch.

- **Swipe** up to jump, down to slide, sideways to dodge. Arrow keys work too. Chalk arrows on the floor show how for the first few runs.
- **Run well** and you go faster. Fast enough, keep left in the dining room and go straight through the wall.
- **Get there in time** and something new happens on the couch. There are 16, and each leaves its picture on the string over the fireplace. Tap a picture to see it again.
- **On the start screen** swipe the TV to change the way in, swipe the person to change who you are, tap to go. Two, four and seven pictures open the other three ways.
- Nothing lies over the picture. The only controls outside it are the strip at the bottom.

How it is made: `node build.cjs` puts everything in one file, `index.html`, with no network. The house, the physics and the sound kit come from `../arena`, the people and dogs from `../cast`.

| File | What is in it |
|---|---|
| `route.js` | the four ways through the rooms |
| `race.js` | the race itself, no pictures: jumps, slides, the others and their habits |
| `look.js` | the inked look, and the paper people posed twelve times a second while the camera stays smooth |
| `gags.js` | what happens on the couch |
| `app.js` | the camera, the TV, the string of pictures, sound, touch |

Whatever comes between the camera and the runner opens up, so a wall or a door never hides you.

Tests: `node tests/couch.cjs` (ways and robot players) and `node tests/couch-page.cjs` (real swipes and taps, every gag, memory). `PART=phone`, `small`, `wide` or `gags` runs one part.
