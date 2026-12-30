# Ninety days

Where loose stuff settles in the front room over 90 days, and which of seven fixes stops it.

- `sediment.js` the simulation, no drawing. Open it with Node.
- `results.cjs` runs every mix of fixes and 54 kinds of household, writes `results.js` (about two minutes).
- `app.js`, `page.html` the page. `node build.cjs` makes the one-file `index.html`.
- `node tests/ninety-days.cjs` and `NODE_PATH=$(npm root -g) node tests/ninety-days-page.cjs` from the repo root.

Result: slide the desk 13 in, put an open shelf under the top, clear it out on Fridays. The shelf is the only fix that passes all four checks alone, mostly because it holds the most.

Measured: the room and furniture, read off film. Simulated: everything about the mess. Not tested: real people.
