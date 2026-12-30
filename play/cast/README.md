# The cast

Seven people and two dogs, cut from pixel drawings and jointed like paper puppets, for any game on this site.

- `cast.webp`, `cast.json`: the cut-outs. Each has a front, a back, a side, a three-quarter and a top view.
- `cast.js`: `CAST.load(url, map)`, then `CAST.draw(g, who, x, y, height, {view, go, run, gait, ph, wag, sit, pose, flip})`. `x, y` is where the feet stand. `ph` goes from 0 to 1 for one full step cycle. `CAST.facing(dx, dy)` says which view to show.
- Who: `plaid`, `stripes`, `zip`, `hoodie`, `sneakers`, `cap`, `emerald`, and the dogs `gold` and `cream`. The names are only what they wear.

## How they move

Dogs walk hind foot, front foot, then the other side. In a trot, opposite corners land together. A gallop goes between two pictures: stretched out, and gathered under.

How long a foot stays down comes from measured dogs. Twenty Labradors: at a walk 59.6 % of a step for front feet and 55.6 % for hind feet, at a trot 43.5 % and 36.7 % (Carr, Canapp and Zink 2015, [PMC4687030](https://pmc.ncbi.nlm.nih.gov/articles/PMC4687030/), CC BY). The order of the feet in golden and Labrador retrievers: Catavitello, Ivanenko and Lacquaniti 2015, [PMC4517757](https://pmc.ncbi.nlm.nih.gov/articles/PMC4517757/), CC BY.
