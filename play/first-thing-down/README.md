# The first thing down

A person comes in with both hands full and the phone rings. Where does the parcel go, and what does that do to the rest of the week? Open `index.html` (one file, works offline).

- `model.js` the room, the things and the week, with no drawing code. Same input, same week, every time.
- `scenario.json` the week as plain data, for all four designs. `page.html` and `app.js` are the page; `node build.cjs` joins everything into `index.html`.
- The room is read off film. The shutter repair, the parcels, the visitor and the effort costs are made up.

## What it shows, with the starting guesses

| | Parcel lands on | Drawing starts without clearing | Things shifted |
|---|---|---|---|
| Leave it alone | middle table | 0 of 3 | 5 |
| Door pocket | middle table | 0 of 3 | 6 |
| Door pocket, table moved 6 in | door pocket | 2 of 3 | 2 |
| Lift-out board | middle table | 0 of 3 | 5 |
| Folding leaf | middle table | 3 of 3 | 4 |

If the phone rings at the door, the parcel goes on the floor, or in the pocket if there is one.

Test: `NODE_PATH=$(npm root -g) node tests/first-thing-down.cjs` (48 weeks checked for lost things, then the page by touch on a phone-sized screen).
