// films/onyx/M-23/R2/tellings.js — the parallel structure of R2 as data (SCION 65 Five, with SCION 93 What Is Neorealism?).
// One event (the stubbed toe) exists once, as a MASTER TAKE: the boy's pose as a function of master time m (seconds).
// Each telling is an EDIT LIST over that one take: which interval of m it shows, in which framing, with which account
// layered on top. Both tellings have the same total length (TELLING_LEN); what differs is where the time goes.
// Nothing in a telling may change the take itself: boyPose(m) is shared, only the edit and the annotations differ.
import { ease, clamp, lerp, noise } from '../../../../tools/onyx/lib.js';

export const TELLING_LEN = 6.5;                       // seconds, both tellings
export const CONTACT_M = 2.6;                         // master time of the toe meeting the root

// ---- participants: who is in this round, as the pages and the script describe them (no inference from appearance) ----
export const PARTICIPANTS = {
  'THE ANTHROPOLOGIST': { source: 'page 2 (hooded, spectacles, CULTURE umbrella; the page labels him) · page 3 (the spectacled figure holding the notebook)', self: 'script: "representing Cultural Interpretivism, after Geertz"; spectacles; notebook on Zande witches and Navaho hermaphrodites', voice: 'Kokoro-82M synthetic' },
  'THE PLAIN MAN': { source: 'page 2 (hat, COMMON SENSE umbrella; labelled) · page 3 (hat, denim, left)', self: 'script: "representing Common Sense"; "a man who walks into a stump is a fool"', voice: 'Kokoro-82M synthetic' },
  'NARRATOR': { source: 'voice only', self: 'narration', voice: 'Kokoro-82M synthetic' },
  'THE ZANDE BOY': { source: 'page 3 (right)', self: 'none: he does not speak in the script. His word "Witchcraft!" reaches us only as the Anthropologist quotes it, in English. Untranslated original: none exists; verification status: quotation, not testimony.', voice: 'none' },
};

// ---- the shared situation and its two accounts ----
export const SITUATION = { id: 'TOE-1', what: 'a boy walking past the stump strikes his toe on its root', where: 'page 3, the stump in the forest; the boy on the right, beside the glyph wall' };

// master take: the boy's pose (page-pixel offsets and radians, pivot at the bottom-centre of his cut) at master time m
export function boyPose(m) {
  let dx = 0, dy = 0, rot = 0, shock = 0;
  if (m < CONTACT_M) {                                  // walking the last steps toward the root
    const u = clamp(m / CONTACT_M), step = Math.abs(Math.sin(m * Math.PI * 1.9));
    dx = 70 * (1 - ease.inOut(u)); dy = -7 * step; rot = .018 * Math.sin(m * Math.PI * 1.9);
  } else if (m < CONTACT_M + .16) {                     // the toe meets the root: the body pitches forward
    const u = ease.out((m - CONTACT_M) / .16); rot = -.085 * u; dy = 5 * u; dx = -10 * u; shock = 1;
  } else if (m < 3.9) {                                 // recoil and hops on one foot
    const u = (m - CONTACT_M - .16) / (3.9 - CONTACT_M - .16);
    rot = lerp(-.085, .045, ease.out(clamp(u * 2.4))); dy = -26 * Math.abs(Math.sin(u * Math.PI * 3)) * (1 - .55 * u); dx = -10 + 6 * u; shock = 1 - u;
  } else if (m < 5.2) {                                 // settles, trembling
    const u = (m - 3.9) / 1.3; rot = .045 * (1 - ease.out(u)) + .008 * noise(m * 13, 3) * (1 - u); dx = -4 * (1 - u);
  } else { rot = .003 * Math.sin(m * 1.7); dy = 1.5 * Math.sin(m * 1.9); }   // stands, breathing, looking
  return { dx, dy, rot, shock };
}

// framings (page-pixel camera: centre x, centre y, width) used by the edits
export const FRAMES = {
  WIDE: [1440, 820, 2560],     // the whole clearing: the Plain Man left, the stump and the Anthropologist centre, the boy right
  BOY: [2330, 955, 1100],      // the boy from the chest up, the glyph wall behind him
  CAUSE: [2010, 905, 1480],    // the boy, the wall and the stump's flank: the Zande question is "why this stump, why now"
  FACE: [2395, 860, 740],      // the boy's face: the Plain Man's question is "why didn't he look"
};

// the two edit lists. a = seconds into the telling, m0..m1 = master-time interval shown, frame = framing (from -> to)
export const TELLINGS = {
  Z: { n: 1, teller: 'THE ANTHROPOLOGIST', cause: 'WITCHCRAFT', label: "THE ANTHROPOLOGIST'S TELLING", balloon: 'bal_witch',
       shots: [{ part: 'approach', m0: .75, m1: 2.6, frame: ['WIDE', 'WIDE'] }, { part: 'toe', m0: 2.6, m1: 3.9, frame: ['BOY', 'BOY'] }, { part: 'cause: malice', m0: 3.9, m1: 7.25, frame: ['CAUSE', 'CAUSE'], push: .05 }] },
  P: { n: 2, teller: 'THE PLAIN MAN', cause: 'CARELESSNESS', label: "THE PLAIN MAN'S TELLING", balloon: 'bal_stump',
       shots: [{ part: 'approach', m0: 0, m1: 2.6, frame: ['WIDE', 'WIDE'] }, { part: 'toe', m0: 2.6, m1: 5.0, frame: ['FACE', 'FACE'], push: .04 }, { part: 'cause: not looking', m0: 5.0, m1: 6.5, frame: ['WIDE', 'WIDE'] }] },
};
for (const T of Object.values(TELLINGS)) { let a = 0; for (const s of T.shots) { s.a = a; s.d = s.m1 - s.m0; a += s.d; } T.len = a; }

// where a telling is at time t (T0 = its start on the round's clock): the shot, the master time, progress in the shot
export function at(T, T0, t) {
  const x = t - T0; if (x < 0 || x >= T.len) return null;
  const s = T.shots.find(s => x >= s.a && x < s.a + s.d) || T.shots[T.shots.length - 1];
  return { shot: s, m: s.m0 + (x - s.a), u: (x - s.a) / s.d, x };
}

// a check anyone can run (node -e): both tellings are the same length and both contain the contact
export function audit() {
  const out = []; for (const [k, T] of Object.entries(TELLINGS)) {
    out.push({ telling: k, len: +T.len.toFixed(3), parts: T.shots.map(s => [s.part, +s.d.toFixed(2), s.m0, s.m1]), shows_contact: T.shots.some(s => s.m0 <= CONTACT_M && s.m1 > CONTACT_M) });
  } return { equal: Math.abs(TELLINGS.Z.len - TELLINGS.P.len) < 1e-9 && Math.abs(TELLINGS.Z.len - TELLING_LEN) < 1e-9, tellings: out };
}
