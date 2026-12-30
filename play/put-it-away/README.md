# Put it away

A sliding game for one thumb. Slide things sideways, they drop into gaps, and a full layer gets put away. Every slide brings in a new layer from the drawer. Chains and streaks multiply. Plants score more the longer you keep them, gifts take out three layers, the cat won't budge. One tap turns the flat board into a 3D room and back, in the middle of a game.

- `game.js` the rules, with no drawing. `art.js` the things and their faces, `sound.js` sounds made on the spot, `app.js` and `page.html` the game.
- `node build.cjs` joins it all into `index.html`, which works offline.

The curtain marks the edge of the game: closed is out, open is in. It closes when you leave the page or lose. Today's pile changes with the day of the week, and the first try is the one that counts.

`tests/put-it-away-spoilsport.cjs` attacks it: broken saves, reloads in the middle of losing, three fingers at once, buttons mid-drag, turning and hiding the phone.

Tests: `node tests/put-it-away.cjs` checks the rules and how long different players last (half of the careless ones last 12 slides, casual 90, careful 290). `NODE_PATH=$(npm root -g) node tests/put-it-away-page.cjs` plays the page by touch in both views.
