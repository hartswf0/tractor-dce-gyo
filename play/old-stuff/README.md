# Old stuff, small rooms

Five small games and five short films in one cut-paper newspaper style. Everything is drawn in code. No pictures, no libraries.

| Game | Idea | File |
|---|---|---|
| Pivot | A big thing has a place and an angle | `src/pivot.js` |
| Don't Put It Down | A table fills up with choices nobody has made | `src/toss.js` |
| Quick Change | One small room can be many rooms, one at a time | `src/change.js` |
| Pass It Down | The parts of a house move at different speeds | `src/pass.js` |
| Shelf Life | One thing deep, nothing hides | `src/shelf.js` |

- `src/kit.js`: paper, print dots, ransom letters, cut-out things, puppets, sound, and the shell every game shares. A new game is one object: `KIT.game({id, start, tick, draw, down, move, up, key})`.
- `src/items.js`: 27 things, as plain shapes and colours.
- `node build.cjs` makes one self-contained page for each game, and the films page.
- `NODE_PATH=$(npm root -g) bash films/all.sh OUT` draws the films frame by frame, makes their sound, and joins the two. `films/film.js` holds all five.

Tests:

    node tests/old-stuff.cjs [pivot|shelf|change|toss|pass]
    NODE_PATH=$(npm root -g) node tests/old-stuff-page.cjs [id|all] [width height]

The first plays each game with robots: every Pivot level is searched for a way through, then carried there by two robot movers. The second opens the real pages and plays by touch and keys.

The fonts are small subsets of open fonts (SIL Open Font License or Apache License).
