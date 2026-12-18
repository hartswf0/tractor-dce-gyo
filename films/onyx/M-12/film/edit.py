"""M-12 "The Bishop vs The Foreman": the shot list, cut to the chapter's voice.

The Bishop is one man: Louis Bouwmeester in a robe and staff on a stage of columns, and in his make-up mirror
(Herinnering uit het leven van onzen grootsten toneelspeler, 1919), toned cool. The Foreman's world is one place: a
building site, a block wall, a cathedral, old streets, a market and new houses, all from one 1963 film shot in Lima
(Scatter radar: space research from the ground), toned warm. Sample beat A ("Slab!", samples/M-12-slab) is dropped in
whole. Storyboard panels open most segments and develop into the shot. Places ("pl") name each shot's room in the mix.
"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'kit'))
import cfg, timing

C = cfg.load(os.path.dirname(os.path.abspath(__file__))); T = timing.Timing(C); at = T.at; SEG = T.SEG
BEAT = f'{cfg.ONYX}/samples/M-12-slab/beat_v6.mp4'; B0 = SEG['R2'] + 15.2; B1 = B0 + 358 / 24   # beat A on the R2 voice from 15.2 s
def a(p, seg=None, lead=0.05): return at(p, seg) - lead
def rel(p, start, seg=None): return round(at(p, seg) - start, 3)
FB, FW = [['THE BISHOP', 'left']], [['THE FOREMAN', 'left']]

S = []
def add(t, n, kind, **p): S.append((t, n, kind, p))

# ---- TITLE
add(0.0, 'title', 'title', src='bishop_stage', c0=26.6, src2='foreman', c0b=0.3, focus=(0.42, 0.4), focus2=(0.55, 0.4),
    chapter='CHAPTER 12', title='THE BISHOP  vs  THE FOREMAN', subtitle='The Architecture of Meaning', pl='title')
# ---- R0: the site at the edge of the city
add(SEG['R0'], 'city', 'develop', panel=1, src='cathedral', c0=0.3, g='warm', hold=1.4, pl='street')
add(a('twisting alleyways'), 'alleys', 'arch', src='street_walk', c0=0.4, g='warm', pl='street')
add(a('modern boulevards'), 'boulevard', 'arch', src='street_car', c0=1.6, g='warm', pl='street')
add(a('haphazard extensions'), 'extension', 'arch', src='extension', c0=0.5, g='warm', pl='site')
add(a('two figures stand'), 'two', 'two', src='bishop_stage', c0=14.6, src2='foreman', c0b=0.3, focus=(0.45, 0.35), focus2=(0.5, 0.4), tags=[['THE BISHOP', 'left'], ['THE FOREMAN', 'right']], pl='site')
t0 = a('The ground is littered')
add(t0, 'stones', 'label', src='stones', c0=17.6, g='warm', push=0.06, pl='site', labels=[
    ['BLOCK', 'n.', [210, 250], rel('blocks, pillars', t0), [60, 90]], ['PILLAR', 'n.', [560, 330], rel('pillars, slabs', t0), [380, 120]],
    ['SLAB', 'n.', [880, 230], rel('slabs, and beams', t0), [720, 70]], ['BEAM', 'n.', [1080, 420], rel('and beams', t0), [960, 200]]])
add(a('One figure is THE BISHOP'), 'bishop', 'arch', src='bishop_stage', c0=3.0, g='cool', push=0.10, focus=(0.55, 0.35), tags=FB, pl='stage')
add(a('robed in the heavy velvet'), 'velvet', 'arch', src='bishop_make', c0=0.2, g='cool', push=0.06, focus=(0.4, 0.4), pl='stage')
add(a('He gestures with a pointed finger'), 'point', 'arch', src='bishop_stage', c0=26.4, g='cool', push=0.14, focus=(0.4, 0.3), pl='stage')
t0 = a('baptizing the world')
add(t0, 'baptize', 'label', src='market', c0=0.5, g='warm', pl='market', size=22, labels=[
    ['HAT', 'n.', [780, 170], 0.25, [900, 60]], ['BASKET', 'n.', [270, 540], 0.85, [70, 380]], ['WOOL', 'n.', [560, 560], 1.45, [560, 400]]])
add(a('The other is THE FOREMAN'), 'foreman', 'arch', src='foreman', c0=0.3, g='warm', push=0.08, focus=(0.5, 0.35), tags=FW, pl='site')
add(a('in work boots'), 'boots', 'arch', src='kneel', c0=0.2, g='warm', pl='site')
t0 = a('his pockets bristling')
add(t0, 'pockets', 'lever', done=True, pl='paper', notes=[['slide rule', rel('slide rules', t0), [560, 120]], ['glue pot', rel('glue pots', t0), [820, 170]], ['diagrams!', rel('crumpled diagrams', t0), [600, 600]]])
# ---- R1: the golden thread (the Bishop)
add(SEG['R1'], 'observe', 'develop', panel=2, crop=[0.0, 0.0, 0.52, 1.0], src='bishop_stage', c0=32.4, g='cool', hold=1.3, push=0.08, focus=(0.45, 0.35), pl='stage')
add(a('I point, and I utter'), 'utter', 'arch', src='bishop_stage', c0=44.6, g='cool', push=0.12, focus=(0.45, 0.3), tags=FB, pl='stage')
t0 = a('Slab.', 'R1')
add(t0, 'slab', 'label', src='wall', c0=9.2, g='warm', push=0.04, pl='site', spin=1.6, labels=[['SLAB', 'n.  a flat stone', [880, 410], rel('A golden thread', t0) - 0.6, [160, 120]]])
add(a('The sentence is but a necklace'), 'necklace', 'necklace', words=['SLAB', 'PILLAR', 'BLOCK', 'BEAM', 'ARCH'], step=0.30, pl='stage')
add(a('Is this not how the child'), 'child', 'arch', src='toddler', c0=0.3, g='cool', push=0.08, pl='room')
add(a('The elders move their bodies'), 'elders', 'arch', src='toddlers', c0=0.0, speed=0.7, g='cool', pl='room')
add(a('and the child, seeing this'), 'museum3', 'develop', panel=3, src='museum', c0=0.4, g='cool', hold=1.5, pl='museum')
# ---- R2: "Slab!" (the Foreman)
add(SEG['R2'], 'dear', 'arch', src='foreman', c0=2.7, g='warm', push=0.10, focus=(0.5, 0.35), tags=FW, pl='site')
add(a('at home in a nursery'), 'nursery', 'arch', src='toddlers', c0=1.2, g='cool', pl='room')
add(a('a world frozen in glass'), 'glass', 'arch', src='museum', c0=3.0, g='cool', pl='museum')
t0 = a('You imagine a museum')
add(t0, 'plaques', 'label', src='museum', c0=0.4, g='cool', pl='museum', size=22, labels=[
    ['HEAD', 'n.', [120, 330], rel('every word', t0), [60, 470]], ['BUST', 'n.', [680, 300], rel('every word', t0) + 0.5, [560, 470]], ['FIVE', '?', [1080, 290], rel('little plaque', t0), [1000, 470]]])
add(a('But look at my assistant'), 'assistant', 'develop', panel=5, src='fore_back', c0=12.8, g='warm', hold=0.8, dev=1.0, pl='site')
add(B0, 'beat', 'insert', path=BEAT, g='warm', own_subs=True, places=[[0, 2.25, 'site'], [2.25, 3.30, 'site'], [3.30, 7.50, 'body'], [7.50, 8.44, 'site'], [8.44, 11.24, 'site'], [11.24, 14.92, 'site']])
add(B1, 'naming', 'arch', src='foreman', c0=1.0, g='warm', push=0.08, focus=(0.5, 0.35), tags=FW, pl='site')
t0 = a('I did not offer him a definition')
add(t0, 'definition', 'definition', t_strike=rel('definition', t0) - 0.45, pl='paper')
add(a('I did not paint a mental image'), 'image', 'develop', panel=2, crop=[0.5, 0.0, 1.0, 1.0], src='hammer', c0=0.6, g='warm', hold=1.0, pl='site')
t0 = a('I threw a lever')
add(t0, 'lever', 'lever', t_throw=rel('lever', t0) - 0.1, pl='paper', notes=[['a word', rel('was not a label', t0), [150, 150]], ['not a label', rel('stuck to the rock', t0), [150, 200]]])
add(a('it was a tool, just like this mallet'), 'mallet', 'arch', src='mason_lima', c0=0.3, g='warm', push=0.10, focus=(0.5, 0.55), pl='quarry')
add(a('When I shout "Slab!", I am not'), 'carry', 'arch', src='tray', c0=8.4, g='warm', pl='site')
add(a('I am modifying it'), 'wall', 'arch', src='wall', c0=12.0, g='warm', push=0.06, pl='site')
t0 = a('The word is a mechanism')
add(t0, 'mechanism', 'develop', panel=11, src='kind:lever', hold=0.9, dev=0.8, pg='warm', g='paper', pl='paper', tp=dict(t_throw=1.6, notes=[['mechanism', 1.7, [150, 150]], ['it has a job to do', max(2.2, rel('It has a job to do', t0)), [150, 200]]]))   # panel 11, the toolbox, develops into the lever
# ---- R3: five red apples
add(SEG['R3'], 'mind', 'arch', src='bishop_stage', c0=37.5, g='cool', push=0.10, focus=(0.55, 0.35), tags=FB, pl='stage')
t0 = a('He understood the meaning')
add(t0, 'meaning', 'label', src='wall', c0=13.5, g='warm', dim=0.85, pl='site', spin=1.0, labels=[['SLAB', 'the meaning?', [880, 410], 0.4, [160, 120]]])
add(a('You are obsessed with the furniture'), 'furniture', 'arch', src='foreman', c0=2.9, g='warm', push=0.08, focus=(0.5, 0.35), tags=FW, pl='site')
add(a('Send a man to the shop'), 'shop', 'develop', panel=4, crop=[0.0, 0.1, 0.36, 1.0], src='shop', c0=0.4, g='neutral', hold=1.0, dev=1.0, pl='shop')
add(a('Give him a slip of paper'), 'slip', 'card', text='five red apples', size=72, pl='shop')
t0 = a('The shopkeeper opens the drawer')
add(t0, 'drawers', 'drawers', mode='apples', t_open=rel('opens the drawer', t0), t_chart=rel('colour chart', t0), t_count=rel('recites the numbers', t0) + 0.25, pl='shop')
add(a('He hands over the fruit'), 'fruit', 'arch', src='fruit', c0=2.0, g='warm', pl='market')
t0 = a('Where, pray tell')
add(t0, 'five', 'drawers', mode='five', t_open=rel('in that drawer', t0) - 0.6, t_q=rel('Can he point', t0), pl='shop')
t1 = a('"Five" is not an object')
add(t1 - 0.93, 'flinch', 'arch', src='bishop_make2', c0=3.7, g='cool', push=0.05, focus=(0.45, 0.45), pl='stage')   # the Bishop on the Foreman's "No."
add(t1, 'five_b', 'drawers', mode='five', t_open=-5.0, t_q=-3.0, pl='shop')
add(a('It is a gear in the machine'), 'gears', 'arch', src='watch', c0=26.0, g='cool', pl='machine')
t0 = a('If you look for the meaning of "five"')
add(t0, 'ghost', 'develop', panel=10, src='kind:void', tp=dict(t_hang=2.1, t_drop=rel('ghost', t0) - 0.25), g='paper', pg='cool', hold=1.1, dev=0.9, pl='museum')
# ---- R4: the bloated command
add(SEG['R4'], 'grandeur', 'arch', src='bishop_stage', c0=9.0, g='cool', push=0.08, focus=(0.5, 0.35), tags=FB, pl='stage')
add(a('Like a train signalman'), 'signal', 'arch', src='levers', c0=9.2, g='cool', pl='machine')
t0 = a('But what of the sentence?')
add(t0, 'fragment', 'bloat', mode='fragment', t_fill=rel('Bring me a slab', t0, 'R4') - 0.4, pl='paper')
add(a('The mind must surely reconstruct'), 'grammar', 'arch', src='bishop_prof', c0=0.2, g='cool', push=0.08, focus=(0.45, 0.4), pl='stage')
add(a('Nonsense!') - 0.1, 'nonsense', 'arch', src='foreman', c0=0.3, g='warm', push=0.14, focus=(0.5, 0.3), tags=FW, pl='site')
add(a('Does the stone mason need'), 'mason', 'arch', src='bedrock', c0=8.6, g='warm', gamma=0.7, push=0.06, pl='quarry')
add(a('every time he swings his arm'), 'swing', 'arch', src='mason_lima', c0=3.4, g='warm', push=0.08, focus=(0.5, 0.45), pl='quarry')   # the arm comes down at 4.2 s
add(a('The action is the thought'), 'action', 'arch', src='hammer', c0=0.2, g='warm', push=0.08, pl='site')
t0 = a('You call "Slab!" a degenerate')
add(t0, 'bloat', 'develop', panel=6, src='kind:bloat', tp=dict(mode='bloat', t_swell=rel('a bloated command', t0) - 0.6), g='paper', pg='warm', hold=1.2, pl='paper')
add(a('they do the same work'), 'work', 'arch', src='wall', c0=15.0, g='warm', pl='site')
add(a('In the heat of the work'), 'labor', 'arch', src='crew', c0=0.3, g='warm', pl='site')
add(a('It is woven into the action'), 'loom', 'arch', src='loom', c0=0.0, g='warm', pl='machine')
add(a('like a cloud'), 'cloud', 'arch', src='clouds', c0=0.5, g='cool', pl='sky')
# ---- R5: language is this city
add(SEG['R5'], 'sweep', 'arch', src='fore_back', c0=13.6, speed=0.9, g='warm', push=0.10, focus=(0.55, 0.5), pl='site')
add(a('Language is not a calculus'), 'calculus', 'arch', src='equation', c0=1.0, g='cool', pl='room')
add(a('It is this city'), 'thiscity', 'develop', panel=7, src='arcade', c0=0.4, g='warm', hold=0.9, dev=1.0, pl='street')
add(a('new suburbs'), 'suburbs', 'arch', src='suburb', c0=0.2, g='warm', pl='street')
add(a('chemical notations'), 'notations', 'arch', src='formula', c0=0.5, g='warm', pl='room')
add(a('and primitive cries'), 'cries', 'arch', src='market2', c0=1.0, g='warm', pl='market')
t0 = a('To understand it, you must not ask')
add(t0, 'map', 'city', pl='paper', t_old=1.2, t_new=rel('how it is used', t0) - 0.5, names=[['old streets', 0.9, [560, 470]], ['new suburbs', rel('how it is used', t0), [930, 560]], ['use', rel('how it is used', t0) + 0.6, [230, 330]]])
add(a('The meaning of a word is its use'), 'use', 'develop', panel=12, src='wall', c0=0.5, g='warm', hold=1.0, pl='site')
add(a('explanations come to an end'), 'essence', 'arch', src='hands_tool', c0=8.5, g='warm', push=0.06, pl='site')
add(a('not when we find the'), 'defeat', 'arch', src='bishop_stage', c0=20.2, g='cool', push=0.05, focus=(0.55, 0.4), pl='stage')   # the Bishop leans on his staff, head down
add(a('we hit the bedrock'), 'bedrock', 'develop', panel=8, crop=[0.0, 0.3, 1.0, 1.0], src='bedrock', c0=12.6, g='warm', gamma=0.62, hold=0.8, dev=1.0, pl='quarry')
# ---- DEC
t0 = SEG['DEC']
add(t0, 'verdict', 'develop', panel=9, src='kind:ledger', hold=1.3, dev=1.0, pg='neutral', g='paper', pl='site', tp=dict(
    src='wall', c0=9.0, g='warm', t_win=rel('ninety-two', t0), t_lose=rel('thirty-five', t0), t_line=rel('thirty-five', t0) + 1.3,
    left=dict(label='USE · THE FOREMAN', rgb=[242, 164, 112], score=92, grade='DISTINCTION', rows=['shouts "Slab!" and the stone moves', 'counts five by doing it', 'the language is the labour']),
    right=dict(label='REFERENCE · THE BISHOP', rgb=[120, 196, 232], score=35, grade='FAIL', rows=['a word names a thing', 'a plaque for every word', 'looks for "five" in a drawer']),
    line='the meaning of a word is its use'))

# ---- sync sounds: one per visible action, plus the series signature (a clang under the title, ticks under the count)
def st(n): return next(t for t, nn, k, p in S if nn == n)
def pp(n): return next(p for t, nn, k, p in S if nn == n)
H = [[0.55, 'anvil', -4, 0.0], [st('swing') + 0.8, 'stone-tap', -6, 0.1]]                                                     # series signature: the title card
for n in ('lever', 'mechanism'):                                                    # the word thrown like a lever; the slab lands
    tt = st(n) + (pp(n).get('t_throw') or pp(n)['tp']['t_throw']); H += [[tt + 0.2, 'stud', -6, -0.3], [tt + 1.3, 'stone', -3, 0.3]]
for n in ('drawers', 'five'): H += [[st(n) + pp(n)['t_open'], 'creak', -16, 0.0]]  # a shop drawer slides out
tc = st('drawers') + pp('drawers')['t_count']; H += [[tc + 0.42 * k, 'stud', -9, -0.4 + 0.2 * k] for k in range(5)]   # counting the apples
L = pp('verdict')['tp']; tv = st('verdict')                                         # series signature: the DEC count ticks, then a stamp
for key, pan in (('t_win', -0.4), ('t_lose', 0.4)):
    ts = tv + L[key]; H += [[ts + 0.07 * k, 'stud', -11 - k, pan] for k in range(6)] + [[ts + 0.5, 'stone2', -4, pan]]
extra = dict(subs_extra=[], hits=sorted(H))
if __name__ == '__main__' or True:
    timing.build(C, S, extra)
