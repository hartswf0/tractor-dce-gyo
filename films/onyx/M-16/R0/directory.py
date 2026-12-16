#!/usr/bin/env python3
"""films/onyx/M-16/R0/directory.py — the Library of Mind as a machine-readable fictional directory (SCION 74 native state).

Writes directory.json, which scene.js and sound.py both read:
  phrases   the narration split at its own pauses (from seg.json loudness envelopes; no typed times), each with its words
  cues      named moments (entry boundaries, field writes, the match, the schema revision) = phrase start + word offset
  schema    v1 (what the catalogue starts with) and v2 (what the cases force it to become)
  cases     records with typed fields; every value carries its assertion source; unknown values stay null
  cards     the fact cards in the drawer (numbered), the question card and the answer card
  xrefs     cross-reference graph: every edge must resolve to a case, a card, or a recorded missing entry
  missing   the missing-entry register
  checks    the structural validation below (case ids, field types, xref targets, contradictions flagged, not fixed)
Run:  python3 films/onyx/M-16/R0/directory.py
"""
import json, re, sys
from pathlib import Path

D = Path(__file__).resolve().parent
seg = json.load(open(D / 'seg.json'))
fps, env = seg['fps'], seg['env']['NARRATOR']

# ---- narration register: phrases at the voice's own pauses (>= 3 frames below 0.06) ----
def phrases_from_env(env, thr=0.06, min_gap=3):
    out, start, quiet = [], None, 0
    for i, v in enumerate(env + [0] * (min_gap + 1)):
        if v >= thr:
            if start is None: start = i
            quiet = 0; last = i
        elif start is not None:
            quiet += 1
            if quiet >= min_gap: out.append((start / fps, (last + 1) / fps)); start = None
    return out

TEXT = [  # the phrase texts in order (the script's two lines, split where the voice pauses)
    "In the vast Library of Mind,", "where the books of the world are kept,",
    "two scholars are arguing about how to organize the shelves.",
    "One is The Archivist", "(representing Predicate Calculus/Uniform Proof Procedures).",
    "He is a creature of immense patience", "and zero imagination.",
    "He insists that every fact must be written on a standard index card,",
    "and every question must be answered by blindly shuffling the entire deck",
    "until a logical match is found.",
]
spans = phrases_from_env(env)
if len(spans) != len(TEXT):   # a re-voiced script: fall back to splitting each line by characters
    print(f'warning: {len(spans)} pauses found, expected {len(TEXT)}; splitting lines by length', file=sys.stderr)
    spans, k = [], 0
    for L in seg['lines']:
        parts = [p for p in TEXT if p in L['text']]; tot = sum(len(p) for p in parts); t = L['t0']
        for p in parts: d = (L['t1'] - L['t0']) * len(p) / tot; spans.append((t, t + d)); t += d
assert ''.join(TEXT).replace(' ', '') == ''.join(l['text'] for l in seg['lines']).replace(' ', ''), 'phrases do not cover the script'

phrases = []
for i, ((a, b), txt) in enumerate(zip(spans, TEXT)):
    words, pos, n = [], 0, len(txt)
    for m in re.finditer(r'\S+', txt):   # word times by character position inside the phrase
        words.append({'w': m.group(), 't0': round(a + (b - a) * m.start() / n, 3), 't1': round(a + (b - a) * m.end() / n, 3)})
    phrases.append({'i': i, 't0': round(a, 3), 't1': round(b, 3), 'text': txt, 'words': words})

def word(pi, w, end=False):
    for x in phrases[pi]['words']:
        if x['w'].strip('().,/').lower().startswith(w.lower()): return x['t1' if end else 't0']
    raise KeyError((pi, w))

cues = {
    'riffle': phrases[1]['t0'], 'riffle_end': phrases[1]['t1'],
    'scholars': phrases[2]['t0'], 'arguing': word(2, 'arguing'), 'shelves': word(2, 'shelves'),
    'one': phrases[3]['t0'], 'archivist_name': word(3, 'Archivist'),
    'represents': phrases[4]['t0'], 'represents_end': phrases[4]['t1'],
    'patience': word(5, 'patience'), 'immense': word(5, 'immense'), 'zero': word(6, 'zero'), 'imagination': word(6, 'imagination'),
    'insists': phrases[7]['t0'], 'fact': word(7, 'fact'), 'standard': word(7, 'standard'), 'card': word(7, 'card'),
    'question': word(8, 'question'), 'blindly': word(8, 'blindly'), 'shuffling': word(8, 'shuffling'), 'deck': word(8, 'deck'),
    'until': phrases[9]['t0'], 'match': word(9, 'match'), 'found': word(9, 'found'), 'found_end': phrases[9]['t1'],
    'end': seg['duration'],
}
cues = {k: round(v, 3) for k, v in cues.items()}
# entry boundaries: where one record hands over to the next; each gets the recurring room sound (sound.py)
boundaries = [('catalogue opens', 0.0), ('entry: scholars, arguing', cues['scholars']), ('entry 0-A opened; 0-B not filed', cues['one']),
              ('entry: the deck', cues['insists']), ('match filed; schema revised', cues['found'])]

# ---- schema, cases, cards ----
SRC_L0, SRC_L1 = 'narration line 0 (synthetic voice)', 'narration line 1 (synthetic voice)'
schema = {
    'v1': {'NAME': 'text', 'REPRESENTS': 'text', 'PATIENCE': 'scale', 'IMAGINATION': 'scale', 'METHOD': 'text'},
    'v2': {'NAME': 'text', 'REPRESENTS': 'text', 'PATIENCE': 'scale', 'IMAGINATION': 'scale', 'METHOD': 'text', 'IGNORE': 'text'},
    'revision': {'from': 'v1', 'to': 'v2', 'adds': 'IGNORE', 'at': cues['found'],
                 'because': 'case 0-A answered the shelving question only by trying every card; the schema has no field for what a search may skip, '
                            'and the one scholar who could fill it (0-B) is not filed. The new field is left blank: unknown, not completed.'},
}
cases = [
    {'id': '0-A', 'portrait': {'page': 1, 'crop': [560, 420, 1060, 980], 'kind': 'drawn comic figure (project page), fictional'},
     'fields': {
        'NAME': {'v': 'The Archivist', 'src': SRC_L1, 'cue': 'archivist_name'},
        'REPRESENTS': {'v': 'Predicate Calculus / Uniform Proof Procedures', 'src': SRC_L1, 'cue': 'represents'},
        'PATIENCE': {'v': 1.0, 'label': 'immense', 'src': SRC_L1, 'cue': 'immense'},
        'IMAGINATION': {'v': 0.0, 'label': 'zero', 'src': SRC_L1, 'cue': 'zero'},
        'METHOD': {'v': 'shuffle the entire deck', 'src': SRC_L1, 'cue': 'shuffling'},
     }},
    {'id': '0-B', 'portrait': {'page': 1, 'crop': [1930, 330, 2430, 890], 'kind': 'drawn comic figure (project page), fictional'},
     'missing': True,
     'fields': {k: {'v': None, 'src': 'not narrated in R0'} for k in schema['v1']},
     'evidence': {'object': 'the SHRDLU orb', 'asset': 'assets/orb.png', 'page': 1, 'figure_box': [1749, 410, 2029, 691]}},
]
cards = {
    'drawer': [  # what the riffle shows, in order; № 0001 is the card that answers at the end
        {'no': '0001', 'text': 'RULE: one fact per standard card.'},
        {'no': '0002', 'text': 'Turing is human.'},
        {'no': '0003', 'text': 'All humans are fallible.'},
        {'no': '0004', 'text': 'Books are kept on shelves.'},
        {'no': '0005', 'text': 'Socrates is a man.'},
        {'no': '0006', 'text': 'Shelves hold books.'},
        {'no': '0007', 'text': 'A card holds one fact.'},
        {'no': '0008', 'text': 'Every question has an answer.'},
        {'no': '0009', 'text': 'Turing is a banana?'},
    ],
    'scholars': {'no': '0010', 'text': 'SCHOLARS, ARGUING — 2 entries (0-A, 0-B) · subject: how to organize the shelves'},
    'question': {'no': 'Q-1', 'text': 'How should the shelves be organized?', 'src': SRC_L0},
    'answer': {'no': '0001', 'text': 'RULE: one fact per standard card.'},
}
xrefs = [
    {'from': 'card Q-1', 'to': 'card 0010', 'kind': 'the question is the scholars\' subject', 'show': ['shelves', 'question']},
    {'from': 'card Q-1', 'to': 'card 0001', 'kind': 'match: the answer is the catalogue\'s own first rule (circular)', 'show': ['riffle', 'found']},
    {'from': 'case 0-B', 'to': 'schema v2.IGNORE', 'kind': 'the missing entry\'s evidence object is the only thing that could fill the new field', 'show': ['one', 'found']},
    {'from': 'case 0-A.METHOD', 'to': 'card 0001', 'kind': 'method finds its own premise', 'show': ['shuffling', 'found']},
]
missing = [{'id': '0-B', 'reason': 'the narration of R0 introduces only one scholar ("One is The Archivist"); the other is found in the catalogue but not described',
            'kept_visible': 'evidence object: the SHRDLU orb (cut from page 1) stays pinned to the empty card', 'resolves_in': 'R1 and later rounds (not checked here)',
            'consequence': 'schema v2 field IGNORE stays blank because 0-B is unfiled'}]
contradictions = [
    {'what': 'answer card 0001 is the rule the question was meant to test', 'class': 'deliberate', 'note': 'the Archivist\'s method returns its premise'},
    {'what': 'card 0009 "Turing is a banana?" sits in a deck of facts', 'class': 'unresolved', 'note': 'from page 1\'s speech balloon; left in the deck, not corrected'},
]

# ---- structural checks (measured, not perceptual) ----
checks = []
ids = {c['id'] for c in cases}; card_ids = {c['no'] for c in cards['drawer']} | {cards['scholars']['no'], cards['question']['no']}
checks.append(('case ids unique and well-formed', len(ids) == len(cases) and all(re.fullmatch(r'\d-[A-Z]', i) for i in ids)))
for c in cases:
    for k, t in schema['v1'].items():
        f = c['fields'].get(k); ok = f is not None and (f['v'] is None or (t == 'text' and isinstance(f['v'], str)) or (t == 'scale' and isinstance(f['v'], float) and 0 <= f['v'] <= 1))
        checks.append((f'{c["id"]}.{k} typed {t} (or unknown)', ok))
        if f and f['v'] is not None: checks.append((f'{c["id"]}.{k} has an assertion source and a cue', bool(f.get('src')) and f.get('cue') in cues))
miss_ids = {m['id'] for m in missing}
checks.append(('every missing case is in the missing register', {c['id'] for c in cases if c.get('missing')} == miss_ids))
checks.append(('missing case keeps every field unknown (not silently completed)', all(f['v'] is None for c in cases if c.get('missing') for f in c['fields'].values())))
def resolves(ref):
    kind, _, name = ref.partition(' ')
    if kind == 'case': return name.split('.')[0] in ids
    if kind == 'card': return name in card_ids
    if kind == 'schema': v, _, fld = name.partition('.'); return fld in schema.get(v, {})
    return False
for x in xrefs: checks.append((f'xref {x["from"]} -> {x["to"]} resolves', resolves(x['from']) and resolves(x['to']) and all(s in cues for s in x['show'])))
checks.append(('answer card is a drawer card', cards['answer']['no'] in {c['no'] for c in cards['drawer']}))
checks.append(('schema v2 only adds fields', all(k in schema['v2'] for k in schema['v1'])))
checks.append(('cues inside the round and in speech order', all(0 <= v <= seg['duration'] for v in cues.values())
               and cues['scholars'] < cues['one'] < cues['insists'] < cues['blindly'] < cues['found']))
checks.append(('phrases found at the voice pauses', len(spans) == len(TEXT)))

out = {'film': 'M-16', 'seg': 'R0', 'note': 'fictional directory; all persons are drawn comic characters; voice is synthetic (Kokoro-82M)',
       'phrases': phrases, 'cues': cues, 'boundaries': [{'name': n, 't': round(t, 3)} for n, t in boundaries],
       'schema': schema, 'cases': cases, 'cards': cards, 'xrefs': xrefs, 'missing': missing, 'contradictions': contradictions,
       'checks': [{'check': c, 'ok': bool(o)} for c, o in checks]}
json.dump(out, open(D / 'directory.json', 'w'), indent=1, ensure_ascii=False)
bad = [c for c, o in checks if not o]
print(f'directory.json: {len(phrases)} phrases, {len(cues)} cues, {len(checks)} checks, {len(bad)} failed')
for p in phrases: print(f"  {p['t0']:6.2f}-{p['t1']:6.2f}  {p['text']}")
for c in bad: print('  FAILED:', c)
sys.exit(1 if bad else 0)
