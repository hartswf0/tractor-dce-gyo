// test scene: all castings of the one take side by side (rest t<1, bow 1-2, raise 2-3), head crops at 2x from t>=3
import * as S from './scene.js';
export async function setup(api) { await S.setup(api); }
export const subtitles = false;
export function draw(ctx, t, api) {
  ctx.fillStyle = '#6b7178'; ctx.fillRect(0, 0, api.W, api.H);
  const casts = [['amph', 0], ['jup', 0], ['hood', 0], ['amph', 1]], tau = [0, 3.2, 1.1, 0, 3.2, 1.1][Math.min(5, Math.floor(t))];
  if (t < 3) casts.forEach(([c, m], i) => S.drawFigure(ctx, api, { x: 40 + i * 320, y: 1150, k: 1.25, tau, cast: c, mask: m }));
  else casts.forEach(([c, m], i) => S.drawFigure(ctx, api, { x: -260 + i * 320 + (i % 2) * 0, y: 1700 + (i > 1 ? 0 : 0), k: 2.2, tau, cast: c, mask: m }));
}
