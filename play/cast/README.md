# The cast

Seven people and two dogs, drawn by code. No pictures are loaded: every line, ear and sleeve is a curve worked out when it is needed, so there is a drawing for every angle, every pose between two poses, and every face.

- `draw.js`: the drawings. `new DRAW.Rig(who)` is one person or dog. `DRAW.POSE` and `DRAW.DPOSE` hold the poses, the face lists hold the faces, and a rig eases from one to the next like a spring.
- `cast.js`: `CAST.load(url, map)`, then `CAST.draw(g, who, x, y, height, {view, go, run, gait, ph, wag, sit, pose, flip})` for games that draw flat. `x, y` is where the feet stand. `ph` goes from 0 to 1 for one full step cycle. `CAST.facing(dx, dy)` says which view to show.
- Who: `plaid`, `stripes`, `zip`, `hoodie`, `sneakers`, `cap`, `emerald`, and the dogs `gold` and `cream`. The names are only what they wear.

## How they move

`index.html` is a page to play with them, next to the old films they learned from. Change `page.html`, then run `node build.cjs`.

Dogs walk hind foot, front foot, then the other side. In a trot, opposite corners land together. A gallop goes between two pictures: stretched out, and gathered under.

How long a foot stays down comes from measured dogs. Twenty Labradors: at a walk 59.6 % of a step for front feet and 55.6 % for hind feet, at a trot 43.5 % and 36.7 % (Carr, Canapp and Zink 2015, [PMC4687030](https://pmc.ncbi.nlm.nih.gov/articles/PMC4687030/), CC BY). The order of the feet in golden and Labrador retrievers: Catavitello, Ivanenko and Lacquaniti 2015, [PMC4517757](https://pmc.ncbi.nlm.nih.gov/articles/PMC4517757/), CC BY.

## The films in `ref/`

Short silent cuts, made smaller. All three films are in the public domain, from the Library of Congress. They were cranked by hand, so they show the shape and order of a move and not its exact speed.

- `run`, `leap`, `turn`, `sit`: [Laura Comstock's bag-punching dog](https://www.loc.gov/item/96519192/), Edison, 1901.
- `paws`, `shock`, `innocent`: [Stealing a dinner](https://www.loc.gov/item/96519666/), American Mutoscope and Biograph, 1903.
- `walk`: [Stanford University, California](https://www.loc.gov/item/00694307/), Edison, 1897.

What Bad Dog took from them: people jump before they chase, the dog leaps when it grabs, and it spins when something is home.

## Modern films, for looking only

They are on [Mixkit](https://mixkit.co/) under its own free licence, so they are linked from the page and not copied here. In "Footsteps", one full walking cycle (two steps) takes about 1.17 seconds. The people in Bad Dog take 1.07. A running corgi takes about half a second for a stride, and the dog in Bad Dog 0.58. Begging on two legs, catching in the air and dancing came from these.
