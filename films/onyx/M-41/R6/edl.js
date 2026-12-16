// edl.js — the cut list of R6 and the registration rule. One anchor: the round object of every source is put at ANCHOR
// (centre and equal-area radius, measured from its mask in assets/ledger.json). Allowed transforms: translation + uniform
// scale (z, about the anchor). Times come from the spoken lines in seg.json (offsets from each line's start).
import { ease, key, span, pulse, clamp } from '../../../../tools/onyx/lib.js';
export const ANCHOR = { x: 640, y: 290, r: 150 };
// the registration matrix [a,b,c,d,e,f] (canvas setTransform order) for a source measured as L = {cx, cy, r_eq}, zoom z
export function regMatrix(L, z = 1, dx = 0, dy = 0) { const k = ANCHOR.r / L.r_eq * z; return [k, 0, 0, k, ANCHOR.x - k * L.cx + dx, ANCHOR.y - k * L.cy + dy]; }
// the unregistered control: the whole source fitted into the frame, same order and timing
export function fitMatrix(src, W = 1280, H = 720) { const k = Math.min(W / src.w, H / src.h); return [k, 0, 0, k, (W - src.w * k) / 2, (H - src.h * k) / 2]; }

export function shots(seg, env = () => 0) {
  const at = i => seg.lines.find(l => l.i === i).t0;
  const a = at(37), b = at(38), c = at(40), d = at(41), end = seg.duration;
  const MC = 'THE MONEY-CHANGER';
  return [
    { id: 'k01', src: 'S01', t0: 0, t1: a + 2.42, words: 'He takes the thirty pieces of silver.', zoom: [[0, .9], [a + 2.42, 1]], pulse: 'silver',
      state: t => ({ pile: key(t, [[0, 3], [a + .45, 3], [a + 1.9, 29]], ease.lin) }) },
    { id: 'k02', src: 'S02', t0: a + 2.42, t1: a + 2.90, words: 'But this', zoom: [[a + 2.42, 1], [a + 2.9, 1.015]], pulse: 'stone', note: 'recap R0: the brother in the pit' },
    { id: 'k03', src: 'S03', t0: a + 2.90, t1: a + 3.38, words: 'time, the', zoom: [[a + 2.9, 1], [a + 3.38, 1.015]], pulse: 'burlap', note: 'recap R4: the money returns in the sack' },
    { id: 'k04', src: 'S04', t0: a + 3.38, t1: a + 3.86, words: 'substitution', zoom: [[a + 3.38, 1], [a + 3.86, 1.015]], pulse: 'bread', note: 'recap R5: bread for a body' },
    { id: 'k05', src: 'S01', t0: a + 3.86, t1: a + 5.22, words: 'fails.', zoom: [[a + 3.86, 1], [a + 5.22, 1.06]], pulse: 'silver',
      state: t => ({ stain: span(t, a + 4.2, a + 4.9, ease.out) }), note: 'the substitution fails: the silver takes the blood' },
    { id: 'k06', src: 'S05', t0: a + 5.22, t1: a + 6.72, words: 'The exchange does not stop', zoom: [[a + 5.22, 1], [a + 6.72, 1.04]], pulse: 'brass',
      state: t => ({ take: span(t, a + 5.45, a + 6.6, ease.inOut) }) },
    { id: 'k07', src: 'S06', t0: a + 6.72, t1: b, words: 'the sacrifice; it enables it.', zoom: [[a + 6.72, 1], [a + 7.67, 1.03], [a + 8.55, .48]], pulse: 'thorn', release: [a + 7.67, a + 8.55],
      omit: a + 7.67, state: t => ({ press: pulse(t, a + 8.3, b, .25) * (.6 + .4 * Math.sin((t - a) * 6)), t: t - (a + 6.72) }),
      note: 'contextual release: the irregular ring is a crown, pressed onto a head by a soldier\'s reed' },
    { id: 'k08', src: 'S07', t0: b, t1: c, words: 'I am innocent!', zoom: [[b, 1], [c, 1.05]], pulse: 'heart',
      state: t => ({ mouth: clamp(env(MC, t) * 1.25), t: t - b }) },
    { id: 'k09', src: 'S08', t0: c, t1: c + 1.14, words: 'I followed the rule!', zoom: [[c, 1], [c + 1.14, 1.04]], pulse: 'wax',
      state: t => ({ lift: span(t, c + .05, c + .7, ease.out) }) },
    { id: 'k10', src: 'S09', t0: c + 1.14, t1: d - .04, words: 'I tried to be a wise man!', zoom: [[c + 1.14, 1], [d - .04, 1.07]], pulse: 'bronze',
      state: t => ({ mouth: clamp(env(MC, t) * 1.3), t: t - c, dim: span(t, c + 2.6, d - .1) }) },
    { id: 'k11', src: 'S01', t0: d - .04, t1: d + 4.26, words: 'But the silver burns his hand. The Joker has turned up a skull.', zoom: [[d - .04, 1], [d + 1.9, 1.05], [d + 3.1, 1.0]], pulse: 'silver',
      state: t => { const sp = key(t, [[d + 2.05, 0], [d + 3.1, 3 * Math.PI]], ease.inOut); return {
        heat: span(t, d + .65, d + 1.25, ease.out), curl: .32 * pulse(t, d + 1.15, d + 1.9, .15), stain: 0, t: t - d,
        spin: sp, lift: Math.sin(clamp((t - d - 2.0) / 1.15) * Math.PI) * .9 }; },
      shake: t => pulse(t, d + .75, d + 1.75, .1) * 3, note: 'return to the anchor, slower; the coin burns and turns over: skull' },
    { id: 'k12', src: 'S10', t0: d + 4.26, t1: end, words: 'The cycle of exchange has collapsed back into the cycle of blood.', zoom: [[d + 4.26, 1], [d + 5.0, 1], [d + 6.9, .55]], pulse: 'field',
      state: t => ({ hop: 26 * Math.abs(Math.sin(clamp((t - d - 4.26) / .5) * Math.PI)) * (1 - clamp((t - d - 4.26) / .5)), wob: .06 * Math.sin((t - d) * 9) * (1 - span(t, d + 4.26, d + 5.2)),
        dx: key(t, [[d + 5.3, 0], [d + 6.75, 1500]], ease.in), blood: span(t, d + 6.6, d + 7.5, ease.out), heat: .9 - .6 * span(t, d + 4.3, d + 7) }),
      note: 'exit: the coin rolls out of frame like a wheel; the field of blood stays' },
  ];
}
