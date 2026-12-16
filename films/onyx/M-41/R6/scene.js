// M-41 R6 "The silver burns" — SCION 59 Ball: graphic constancy across sources (+ SCION 1 Gilliam: the smallest fragment moves).
// One round anchor (ANCHOR in edl.js) holds still while the thing in it keeps changing: shekel, cistern, sack, loaf, coin,
// money-changer's pan, crown of thorns, a pleading face, a wax seal, a bronze mirror, the burning coin that turns over and is
// a skull, and last the skull-coin rolling out of the potter's field. Every picture is drawn in code (sources.js); every
// placement is a translation + uniform scale computed from the measured mask (assets/ledger.json, made by build_sources.mjs).
// control.js renders the same shots, same order, same timing, unregistered (each source fitted whole into the frame).
import { SOURCES } from './sources.js';
import { ANCHOR, regMatrix, fitMatrix, shots } from './edl.js';
let SH, LEDGER;
export async function setup(api) {
  LEDGER = await api.json('assets/ledger.json');
  SH = shots(api.seg, (sp, t) => api.env(sp, t));
}
export function shotAt(t) { return SH.find(s => t >= s.t0 && t < s.t1) || SH[SH.length - 1]; }
export function draw(ctx, t, api) { drawWith(ctx, t, api, true); }
export function drawWith(ctx, t, api, registered) {
  ctx.fillStyle = '#0b0a09'; ctx.fillRect(0, 0, api.W, api.H);
  const sh = shotAt(t), S = SOURCES[sh.src], L = LEDGER.sources[sh.src];
  const z = api.key(t, sh.zoom), p = { ...S.defaults, ...(sh.state ? sh.state(t) : {}) };
  if ('robe' in S.defaults) p.robe = api.colour('THE MONEY-CHANGER');
  const sk = sh.shake ? sh.shake(t) : 0, dx = sk * api.noise(t * 31, 1), dy = sk * api.noise(t * 29, 2);
  ctx.save(); ctx.setTransform(...(registered ? regMatrix(L, z, dx, dy) : fitMatrix(S, api.W, api.H)));
  ctx.beginPath(); ctx.rect(0, 0, S.w, S.h); ctx.clip();                 // nothing outside the source picture is ever shown
  S.draw(ctx, p, false);
  ctx.restore();
  api.vignette(ctx, .4);
  if (!registered) tag(ctx, t, api, sh, S, L, registered);   // inspection label on the control cut only; the film carries no HUD
}
// The ledger line, top left: which source fills the anchor, what it is and what it is for here. Repair after the independent
// critic: this is inspection data (it lives in assets/ledger.json), not picture. Burned into the round it named each image's
// meaning before the viewer could feel it, so it is drawn only on the unregistered control cut, which is a lab comparison.
function tag(ctx, t, api, sh, S, L, registered) {
  const a = Math.min(1, (t - sh.t0) / .12, (sh.t1 - t) / .06 + .4);
  ctx.save(); ctx.globalAlpha = Math.max(0, a) * .9; ctx.font = '700 14px "JetBrains Mono"'; ctx.textBaseline = 'top';
  const id = sh.src === 'S01' && Math.cos((sh.state && sh.state(t).spin) || 0) < 0 ? 'S01 reverse' : sh.src;
  const txt = `${S.category} · ${S.purpose}`, w1 = ctx.measureText(id).width; ctx.font = '400 14px "JetBrains Mono"'; const w2 = ctx.measureText(txt).width;
  ctx.fillStyle = 'rgba(8,8,10,.62)'; ctx.fillRect(22, 20, w1 + w2 + 38, 28);
  ctx.fillStyle = '#ff6b35'; ctx.font = '700 14px "JetBrains Mono"'; ctx.fillText(id, 32, 27);
  ctx.fillStyle = '#e8e2d6'; ctx.font = '400 14px "JetBrains Mono"'; ctx.fillText(txt, 32 + w1 + 14, 27);
  ctx.globalAlpha *= .55; ctx.font = '400 11px "JetBrains Mono"'; ctx.fillStyle = '#d8d2c6';
  ctx.fillText(registered ? `anchor ${ANCHOR.x},${ANCHOR.y} r${ANCHOR.r} · registration confidence ${L.registration_confidence.toFixed(2)}` : 'CONTROL · unregistered · whole source fitted', 32, 54);
  ctx.restore();
}
