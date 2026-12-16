// tools/onyx/baseline.js — the house storyboard: what a segment looks like before a swarm has animated it.
// Pages of the film shown whole with a slow move, the title card, the decision card. Films with no pages get a typographic board.
let pages = [], film = null, cast = null, round = null;
export async function setup(api) {
  const s = api.seg, C = await api.json('/onyx-scion.json'); film = C.films.find(f => f.id === s.film); round = film.rounds.find(r => r.n === (s.seg === 'DEC' ? 'D' : s.seg));
  let files = []; if (film.figures.count) { const m = await api.json('/' + film.figures.path + '/manifest.json'); files = m.files.map(f => '/' + film.figures.path + '/' + f.file); }
  if (files.length) { const total = Math.max(...film.rounds.filter(r => r.lines).map(r => r.lines[1])) + 1; let a = 0, b = files.length - 1;
    if (s.seg === 'TITLE') { a = b = 0; } else if (s.seg === 'DEC') { a = b = files.length - 1; } else if (round && round.lines) { a = Math.floor(round.lines[0] / total * files.length); b = Math.max(a, Math.ceil((round.lines[1] + 1) / total * files.length) - 1); }
    pages = await Promise.all(files.slice(a, b + 1).map(f => api.img(f))); }
}
export function draw(ctx, t, api) {
  const { W, H, seg } = api, n = pages.length;
  if (n) { const each = seg.duration / n; for (let k = 0; k < n; k++) { const u = (t - k * each) / each; if (u < -0.08 || u > 1.08) continue; const a = api.clamp((u + .08) / .16) ; const z = 1.03 + .07 * api.clamp(u) ; const dir = k % 2 ? 1 : -1;
      api.cover(ctx, pages[k], 0, 0, W, H, { zoom: z, cx: .5 + dir * .04 * (api.clamp(u) - .5), cy: .48, alpha: k === 0 && u < .08 ? 1 : a }); } api.vignette(ctx, .35); }
  else { ctx.fillStyle = '#0d0d10'; ctx.fillRect(0, 0, W, H); const l = api.line(t); if (l && seg.seg !== 'TITLE' && seg.seg !== 'DEC') { const e = api.env(l.speaker, t); ctx.fillStyle = api.colour(l.speaker); ctx.globalAlpha = .12 + .25 * e; ctx.beginPath(); ctx.arc(W / 2, H * .4, 120 + 90 * e, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
      api.text(ctx, l.speaker, W / 2, H * .4 + 14, { size: 44, weight: 700, align: 'center', font: 'JetBrains Mono', color: api.colour(l.speaker) }); } }
  if (seg.seg === 'TITLE') { ctx.fillStyle = 'rgba(8,8,10,.72)'; ctx.fillRect(0, 0, W, H); const a = api.span(t, .2, 1, api.ease.out);
    api.text(ctx, film.id + ' · ONYX', W / 2, 250, { size: 20, font: 'JetBrains Mono', weight: 700, color: '#ff6b35', align: 'center', alpha: a });
    api.text(ctx, film.fighters[0], W / 2, 330 - 20 * (1 - a), { size: 64, weight: 700, align: 'center', alpha: a }); api.text(ctx, 'vs', W / 2, 385, { size: 28, style: 'italic', font: 'Merriweather', align: 'center', color: '#c9c2b8', alpha: a });
    api.text(ctx, film.fighters[1], W / 2, 455 + 20 * (1 - a), { size: 64, weight: 700, align: 'center', alpha: a }); api.text(ctx, film.subtitle || '', W / 2, 530, { size: 24, style: 'italic', font: 'Merriweather', align: 'center', color: '#c9c2b8', maxW: 1000, alpha: api.span(t, 1.2, 2) }); }
  else if (seg.seg === 'DEC') { ctx.fillStyle = 'rgba(8,8,10,.8)'; ctx.fillRect(0, 0, W, H); api.text(ctx, 'DECISION', W / 2, 190, { size: 22, font: 'JetBrains Mono', weight: 700, color: '#ff6b35', align: 'center' });
    const rows = [[film.p1, film.score1], [film.p2, film.score2]].filter(r => r[1] != null); rows.forEach(([nm, sc], k) => { const y = 290 + k * 130, g = api.span(t, .8 + k * .5, 2.6 + k * .5, api.ease.out), win = film.winner === nm;
      api.text(ctx, nm, 240, y, { size: 34, weight: 700, color: win ? '#ffb347' : '#e8e4dc' }); ctx.fillStyle = '#26262b'; ctx.fillRect(240, y + 18, 800, 16); ctx.fillStyle = win ? '#ff6b35' : '#6b6b73'; ctx.fillRect(240, y + 18, 800 * g * Math.min(1, sc / 50), 16);
      api.text(ctx, String(Math.round(sc * g)), 1060, y + 36, { size: 40, weight: 700, font: 'JetBrains Mono', color: win ? '#ffb347' : '#e8e4dc' }); });
    if (film.winner) api.text(ctx, film.winner === 'TIE' ? 'A tie' : film.winner + ' takes it', W / 2, 600, { size: 30, style: 'italic', font: 'Merriweather', align: 'center', color: '#f4f1ea', alpha: api.span(t, 3.6, 4.6) }); }
  else { ctx.fillStyle = 'rgba(8,8,10,.7)'; ctx.beginPath(); ctx.roundRect(24, 22, 16 + ctx.measureText('').width + (seg.film.length + seg.seg.length + seg.name.length + 6) * 9.2, 30, 6); ctx.fill();
    api.text(ctx, `${seg.film} · ${seg.seg} · ${seg.name}`, 36, 43, { size: 15, font: 'JetBrains Mono', weight: 700, color: '#ff6b35' }); }
}
