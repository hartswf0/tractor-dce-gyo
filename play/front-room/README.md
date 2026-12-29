# Front room makeover

A sliding furniture puzzle in one real room. Open `index.html`.

- `core.js`: the room on a 10 cm grid, the pieces, the seven table builds, the measuring, the twelve schools and the search. Runs in the page and in Node.
- `plans.js`: each school's saved run. Made by `node play/front-room/solve.cjs`, one process per core.
- `view3d.js`: the same plan in 3D, with three.js r128 from cdnjs. The tiles work without it.
- `ui.js`: the board, levels, schools, compare and tables.
- Test: `node tests/front-room.cjs`.

Each school follows the SCION order: today's room, a spoiler that makes it as bad as it can, two builds on the same budget, a critic with hard rules, then a pick. The "swarm" is six copies of a plan searching at different temperatures and trading places. No language models run in the page.

The schools are readings of published ideas by the people named. None of them made or approved this.

To add a room, write its outline, doors, windows and pieces in `core.js` the way `ROOM`, `PIECES` and `TODAY` are written.
