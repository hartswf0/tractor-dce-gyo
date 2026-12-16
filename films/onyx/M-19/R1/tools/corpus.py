#!/usr/bin/env python3
"""IMAGE CORPUS for M-19 R1 (SCION 4 primitive 'image corpus').
Every fragment is a rectangle of one of the film's own 12 pages, chosen by eye from 1400-px-wide views
(scale 1400/2881) and stored here in full-page pixels. Writes ../corpus.json and tmp/corpus_sheet.jpg to check the crops."""
import json, sys
from pathlib import Path
from PIL import Image, ImageDraw
SEG = Path(__file__).resolve().parents[1]; REPO = SEG.parents[3]
PAGES = 'media/ch19_THE-WEAVER-vs-THE-CONSTRUCTOR'
K = 2881 / 1400
# id, page, thumb box (x0,y0,x1,y1 on the 1400-px view), cluster, words (what a reader can read on it)
F = [
 ('b_manuscript', 7, (148,158,302,345), 'BOOK', 'handwritten manuscript'),
 ('b_alliance',   7, (455,108,942,202), 'BOOK', 'language natural probabilistic programs'),
 ('b_engine',     4, (40,642,700,748),  'BOOK', 'inference engine thousand worlds'),
 ('b_pattern',   10, (640,425,1365,487),'BOOK', 'statistical pattern matching reasoning'),
 ('b_surface',    2, (28,678,478,748),  'BOOK', 'statistical surface structural depth'),
 ('b_authors',    1, (380,95,1030,130), 'BOOK', 'wong grand lew goodman mansinghka andreas tenenbaum'),
 ('b_danger',     5, (40,690,478,748),  'BOOK', 'linguistic plausibility physical possibility'),
 ('q_green',      6, (402,38,752,232),  'POEM', 'green ideas sleep furiously silent screaming void apple regret'),
 ('q_redblock',   8, (58,38,462,322),   'POEM', 'red block pretty heavy blue one light smash'),
 ('q_invalid',   10, (338,488,592,612), 'POEM', 'syntactically perfect logically invalid'),
 ('q_clock',      6, (58,42,242,208),   'POEM', 'melting clock'),
 ('q_moon',       6, (244,28,402,172),  'POEM', 'moon'),
 ('q_blueprint',  6, (828,368,1112,560),'POEM', 'green ideas sleep furiously apple regret'),
 ('c_scroll',     8, (688,158,1122,472),'CODE', 'condition mass red-block simulate-physics'),
 ('c_top',        8, (758,48,1182,162), 'CODE', 'code path load'),
 ('c_define',     7, (1088,112,1342,198),'CODE','define strength probabilistic'),
 ('c_bayes',      7, (808,538,1032,622),'CODE', 'bayesian'),
 ('c_poml',       1, (28,678,262,748),  'CODE', 'poml role dark matter guardian grader'),
 ('c_p1code',     1, (1088,95,1332,200),'CODE', 'code'),
 ('c_stream',     2, (28,196,300,300),  'CODE', 'biography code stream'),
 ('v_interface',  7, (468,236,684,330), 'VOICE','i shall be the interface translating the tapestry'),
 ('v_engine',     7, (716,266,904,352), 'VOICE','and i the engine shall verify the world'),
 ('v_mimicry',    2, (906,72,1138,190), 'VOICE','without causal engines prediction is mere mimicry'),
 ('v_bridge',     5, (356,110,634,184), 'VOICE','but the words the pattern predicts a bridge here'),
 ('v_fluency',    5, (650,126,1044,224),'VOICE','fluency is not physics weaver statistics weight'),
 ('f_dials',      2, (878,548,1112,632),'PHYSICS','mass friction latent variables'),
 ('f_239',        4, (533,408,848,582), 'PHYSICS','23.9% mathematical precision'),
 ('f_simresult', 10, (912,298,1118,388),'PHYSICS','simulation result causal link broken probability'),
 ('f_counter',   10, (1188,58,1368,322),'PHYSICS','counterfactual world'),
 ('f_priors',     4, (1092,42,1362,222),'PHYSICS','gaussian priors strength laziness count outcomes'),
 ('f_blocks',     1, (718,118,932,312), 'PHYSICS','falling blocks'),
 ('f_invalid',    5, (922,378,1066,468),'PHYSICS','invalid structure'),
 ('w_world',     12, (398,88,1000,140), 'WORLD','but simulating the next world'),
 ('w_bubbles',    4, (540,82,900,392),  'WORLD','world 250 world 999 world 1'),
 ('m_cloak',      7, (62,498,302,584),  'WORD', 'language is thought word statistics'),
 ('m_hood',       7, (296,190,414,305), 'WORD', 'word statistics language is thought'),
 ('m_nextword',  12, (612,38,1078,92),  'WORD', 'predicting the next word'),
 ('m_cloak2',     7, (58,618,302,724),  'WORD', 'thought language is thought word statistics'),
 ('g_predict',    2, (452,26,572,142),  'TOKEN','predict'),
 ('g_token',      2, (446,104,546,162), 'TOKEN','token'),
 ('g_gravity',    2, (664,86,796,186),  'TOKEN','gravity'),
 ('g_mass',       2, (884,560,958,630), 'TOKEN','mass'),
 ('g_world',      4, (748,358,840,390), 'TOKEN','world 999'),
 ('g_regret',     6, (624,138,716,188), 'TOKEN','regret'),
 ('g_predict2',   2, (592,26,706,132),  'TOKEN','predict'),
 ('a_falls',     10, (350,252,556,302), 'APPLE','if apple falls then gravity exists'),
 ('a_falls2',    10, (352,318,556,372), 'APPLE','if gravity exists then apple falls'),
 ('a_regret',     6, (428,138,712,186), 'APPLE','the apple tastes of regret'),
 ('mp_blue',      2, (1188,38,1372,232),'MAP',  'blueprint'),
 ('mp_held',      1, (1088,358,1322,642),'MAP', 'blueprint'),
 ('mp_right',    12, (938,448,1142,642),'MAP',  'blueprint'),
 ('t_itself',     2, (128,72,348,192),  'THOUGHT','language is thought itself'),
 ('t_arch',       1, (588,575,805,705), 'THOUGHT','the architecture of thought'),
 ('t_thinking',  12, (318,38,600,92),   'THOUGHT','thinking is not'),
]
out = []
for fid, pg, b, cl, words in F:
    box = [round(b[0] * K), round(b[1] * K), min(2881, round(b[2] * K)), min(1621, round(b[3] * K))]
    out.append(dict(id=fid, page=pg, src=f'/{PAGES}/{pg}.png', box=box, cluster=cl, words=words,
                    rights='project-owned figure page (ONYX M-19 page %d)' % pg))
json.dump(dict(note='SCION 4 image corpus: every fragment is a rectangle of a project-owned page; box is full-page pixels [x0,y0,x1,y1] of the 2881x1621 PNG.', fragments=out), open(SEG / 'corpus.json', 'w'), indent=1)
if '--sheet' in sys.argv:
    pages = {}; tiles = []
    for f in out:
        if f['page'] not in pages: pages[f['page']] = Image.open(REPO / PAGES / f'{f["page"]}.png').convert('RGB')
        im = pages[f['page']].crop(f['box']); im.thumbnail((300, 170)); tiles.append((f['id'], im))
    cols = 6; rows = (len(tiles) + cols - 1) // cols; S = Image.new('RGB', (cols * 310, rows * 195), (20, 20, 20)); d = ImageDraw.Draw(S)
    for i, (n, im) in enumerate(tiles):
        x, y = (i % cols) * 310 + 5, (i // cols) * 195 + 5; S.paste(im, (x, y)); d.text((x, y + 175), n, fill=(255, 200, 80))
    S.save(SEG / 'tmp/corpus_sheet.jpg', quality=85)
print(len(out), 'fragments')
