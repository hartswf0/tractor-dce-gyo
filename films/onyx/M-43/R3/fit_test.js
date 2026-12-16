import * as S from './scene.js';
export async function setup(api) { await S.setup(api); }
export const subtitles = false;
export function draw(ctx, t, api) {
  ctx.fillStyle = '#555'; ctx.fillRect(0, 0, api.W, api.H);
  const casts = ['amph', 'jup', 'tart', 'dom'], tau = t < 1 ? 0 : t < 2 ? 3.2 : 1.1;
  casts.forEach((c, i) => S.drawFigure(ctx, api, { x: 60 + i * 320, y: 1150, k: 1.25, tau, cast: c }));
}
