#!/usr/bin/env python3
"""Rebuild the Tractor DC history index from a full main checkout.
Run 'python3 tools/manifest_history.py HEAD > manifest-history.js' at the repository root.
Counts use exact tracked paths at that revision. The reader links to GitHub for complete diffs.
"""
from collections import defaultdict
from pathlib import PurePosixPath as Path
from subprocess import check_output, Popen, PIPE
from urllib.parse import unquote
from posixpath import dirname, join, normpath
import ast, json, re, sys

def git(*args):
    return check_output(['git', *args]).decode('utf-8')

if git('rev-parse','--is-shallow-repository').strip() != 'false':
    raise SystemExit('Use a full history checkout')
sha = git('rev-parse','--verify',(sys.argv[1] if len(sys.argv)>1 else 'HEAD')+'^{commit}').strip()
files = {}
for line in git('ls-tree','-rz',sha).split('\0')[:-1]:
    head, path = line.split('\t',1)
    if not path.startswith(('.agents/', '.claude/')) and path!='manifest-history.js' and (
        Path(path).suffix.lower() in '.html .htm .js .cjs .mjs .ts .py .sh .css'.split()
        or path.startswith('.github/workflows/') and path.endswith(('.yml','.yaml'))):
        files[path] = head.split()[-1]
lookup = {f:i for i,f in enumerate(files)}
all_commits = git('log','--format=%H %cs %P',sha).splitlines()
commits = [line.split()[:2] for line in reversed(all_commits) if len(line.split()) < 4]
# Keep the original subjects short. Diffs and messages live at the linked commits.
subjects = dict(row.split(' ',1) for row in git('log','--format=%H %s',sha).splitlines() if ' ' in row)
def label(h):
    msg=subjects.get(h,'')
    if re.search(r'https?:|sk-|token|api.?key|@|passw|secret|/Users|/home/',msg,re.I):return ''
    return msg[:155]+('…' if len(msg)>155 else '')
ids = {h:i for i,(h,d) in enumerate(commits)}
changes = defaultdict(list)
for s in git('log','--no-merges','--format=@@%H','--no-renames','--name-only','-z',sha).split('\0'):
    s=s.lstrip('\n')
    if s.startswith('@@') and s[2:] in ids: cid=ids[s[2:]]
    elif s in files: changes[s].append(cid)
for f in files:
    changes[f].sort(key=lambda i:(commits[i][1],i))
    if not changes[f]:
        raise SystemExit('Missing history for '+f)
# Name only literal local references. This is a lower bound, with no indirect edges.
html_refs=re.compile(r"""<(?:script|link)\b[^>]{0,700}?\s(?:src|href)\s*=\s*['"]([^'"\n]{1,360})['"]""",re.I)
js_refs=re.compile(r"""\b(?:from\s+|import\s*(?:\(\s*)?|require\s*\(\s*)['"](\.{1,2}/[^'"\n]{1,360})['"]""")
def deps(f,src):
    ext=Path(f).suffix.lower()
    if ext=='.py':
        try:
            tree=ast.parse(src)
        except (ValueError,SyntaxError):
            return
        for n in ast.walk(tree):
            mods=[a.name for a in n.names] if isinstance(n,ast.Import) else [n.module] if isinstance(n,ast.ImportFrom) else []
            for m in filter(bool,mods):
                for parent in Path(f).parents:
                    p=str(parent/(m.replace('.','/')+'.py'))
                    if p in files:
                        yield p
                        break
        return
    if ext not in ['.html','.htm','.ts','.js','.cjs','.mjs']:return
    for rx in ([html_refs,js_refs] if ext.startswith('.ht') else [js_refs]):
        for item in rx.finditer(src):
            name=unquote(re.split(r'[?#]',item[1],1)[0])
            if rx is html_refs and item[0].lower().startswith('<link') and not name.endswith('.css'):continue
            if not name or name.startswith(('/','http:', 'https:', 'data:')): continue
            path=normpath(join(dirname(f),name))
            for suffix in ('','.js','.mjs','.ts','.cjs','/index.js'):
                if path+suffix in files:
                    yield path+suffix
                    break

def role(f):
    if f.startswith(('time-machine/snapshots/', 'time-machine/objects/')) or '/.om/history/' in f: return 'Snapshot'
    if '/vendor/' in f or f.endswith(('LDrawLoader.js','.min.js')): return 'Library'
    if f.startswith('odyssey-production/halfworld/assets/'):return 'Asset'
    if f.startswith('odyssey-production/halfworld/scenes/'):return 'Scene'
    if f.startswith('.github/workflows/'):return 'Workflow'
    if 'tests/' in f or '/test-' in f:return 'Test'
    if f.endswith(('-bundle.js','taxonomy_data.js','-data.js','-timeline.js')):return 'Data'
    if f.startswith(('odyssey/kits/', 'achilles/kits/')) and f.endswith('index.html'):return 'Kit page'
    if f.lower().endswith(('.htm','.html')):return 'Page'
    if f.endswith('.css'):return 'Style'
    return 'Code'

rows=[];seen={};users=defaultdict(set)
with Popen(['git','cat-file','--batch'], stdin=PIPE, stdout=PIPE) as proc:
    for f,blob in files.items():
        proc.stdin.write((blob+'\n').encode())
        proc.stdin.flush()
        info=proc.stdout.readline().split()
        if info[1]!=b'blob':raise SystemExit('Unavailable file '+f)
        raw=proc.stdout.read(int(info[2]))
        assert proc.stdout.read(1)==b'\n'
        lines=raw.splitlines()
        for target in deps(f,raw.decode('utf8','replace')):
            if target!=f: users[target].add(lookup[f])
        # Count each path for the file index, identical contents only once within a system.
        rows.append([f, sum(bool(line.strip()) for line in lines), len(lines), changes[f], role(f), seen.setdefault(blob,lookup[f])])
    proc.stdin.close()
for row in rows:row.append(sorted(users[row[0]]))

systems=[]
def system(key, title, why, demo, subject, *scope):
    """A source collection. Empty scope counts the subject only. A trailing slash selects a subtree."""
    def matches(f):
        return any(f.startswith(s) if s.endswith('/') else f==s for s in (scope or [subject]))
    ids=[lookup[f] for f in files if matches(f)]
    assert ids and lookup[subject] in ids and (not demo or demo in files), (key,subject,demo)
    systems.append([key,title,why,demo,lookup[subject],ids])

# The scope for each entry is explicit. A collection may overlap another one.
wag='wag-viewer-prime-integration-20251112-055341 copy/'
hw='odyssey-production/halfworld/'
kit='tools/forage/product/'
system('prime','Beta Prime viewer','The same viewer loads parts in Assembly Arena, Nabugo and Word to World.','assembly-arena.html','beta-prime-engine.js')
system('gold','Gold & Grace','Edit an LDraw scene as text and see the selected bricks in 3D.',wag+'wag-gold-editor.html',wag+'wag-gold-editor.html',wag+'wag-gold-editor.html',wag+'wag-grace-editor.html',wag+'beta-prime-engine.js')
system('taxonomy','Parts taxonomy','The catalog builders turn part records into a tree you can explore in Taxonomizer.','taxonomizer.html','build-part-taxonomy.js','build-part-taxonomy.js','build-taxonomy-primitives.js','build-part-geometry.js','taxonomizer.html')
system('swiss','Swiss, Frank & Grace','Choose a scene in Swiss, arrange its pieces in Frank and send it to Grace.','swiss-frank-grace-studio.html','swiss-frank-grace-studio.html','swiss-frank-grace-studio.html',wag+'swiss-designator.html',wag+'swiss-frank-scene.html')
system('courage','Courage & stud skeletons','Courage connects a line of model text to the studs it places in space.',wag+'wag-courage.html',wag+'wag-courage.html',wag+'wag-courage.html','build-mpd-skeleton.js','build-part-skeletons.js','wag-stud-skeleton-test-harness.html')
system('homer','Homer Studio','Follow a model across editors as they exchange selections and geometry.','homer.html','homer.html','homer.html','homer-studio.html','homer-research-log.html')
system('mento','Mento','A virtual camera turns the editor into a set. Change the lens and frame a shot.','mento-369.html','mento-369.html','mento-368.html','mento-369.html','mento-371.html','mento-372.html','mento-373.html')
system('onyx','ONYX reader','The chapter reader pairs a debate with the decision it produced.','onyx-thumb.html','onyx-thumb.html','onyx-thumb.html','parse-chapter-script.js','parse-chapter-dialogue.js','parse-chapters-final-verdicts.js')
system('nabugo','Nabugo & ATORScript','A construction script grows a graph of assemblies and compiles it into a model.','nabugo.html','nabugo-atorscript.js',*[f for f in files if f.startswith(('nabugo','build-nabugo'))])
system('ports','LDraw connections','The bench checks whether two parts can mate and what still blocks the joint.','ldraw-affordance/bench/index.html','ldraw-affordance/src/engine.js','ldraw-affordance/')
system('beaver','Build Like a Beaver','Watch a builder choose a part, attempt a connection and check the result.','ldraw-affordance/beaver/index.html','ldraw-affordance/beaver/handshake.js','ldraw-affordance/beaver/','ldraw-affordance/tests/beaver-closed-loop.mjs')
system('checks','Workflow checks','Automated tests exercise connections, hand controls, movie rigs and theatre scenes.','','.github/workflows/assembly-vignettes.yml','.github/workflows/','tests/','ldraw-affordance/tests/')
system('slipcase','Slipcase','The compiler turns research notes and models into a linked reader, cards and diagrams.','slipcase/index.html','slipcase-build/compile.py','slipcase-build/')
system('arena','Assembly Arena','Replay how the model grew and inspect the choices at each step.','assembly-arena.html','assembly-arena.html','slipcase-build/arena/','assembly-arena.html')
system('world','World engine','One simulation runs walking, driving, construction, characters and filmmaking.','word-to-world.html','world/main.js','world/')
system('word','Word to World','Turn a written instruction into a build you can walk around.','word-to-world.html','word-to-world.html')
system('momento','Word to Momento','Direct a shot inside the same world and play it back as a sequence.','word-to-momento.html','world/film.js','word-to-momento.html','world/film.js')
system('theatre','From Homer to Homer','Trace the steps between a line of Homer and a staged performance.','from-homer-to-homer.html','from-homer-to-homer-v3.js','from-homer-to-homer.html','from-homer-to-homer-v2.js','from-homer-to-homer-v3.js')
system('movieator','Movieator rigs','Move the cast and adjust how the figures perform in a shot.','movieator-production-v3.html','movieator-rig-v3.js',*[f for f in files if f.startswith(('movieator-production','movieator-rig')) and not f.endswith('data.js')])
system('cinerium','Cinerium','Give a character a line and see how the face and performance change.','cinerium.html','world/cinerium.js','cinerium.html','world/cinerium.js','world/cinerium-backdrop.js','world/cinerium-ui.js')
system('butter','Hand Butter','Point at a plate and pick a position in depth. The input code handles calibration and spatial selection.','WAG-HAND-BUTTER.HTML','src/hand-butter/spatial-core.js','src/hand-butter/','src/hand-butter-11/','WAG-HAND-BUTTER.HTML')
system('versions','World time machine','Compare saved versions of the world side by side.','word-to-world-time-machine.html','word-to-world-time-machine.html','word-to-world-time-machine.html','time-machine/archive.css','time-machine/archive.js')
system('halfworld','Halfworld renderer','A shared drawing engine gives hundreds of characters, places and scenes the same halftone look.','odyssey/forensics/origins.html',hw+'engine/halfworld-engine.mjs',hw+'engine/')
system('atlas','Halfworld assets & scenes','Each asset and scene is a program. The local history begins with a single import.','odyssey/forensics/origins.html',hw+'scenes/_scene-contract.mjs',hw+'assets/',hw+'scenes/')
system('game','Nobody’s Hands','The game builder adds the Odyssey to Hand Butter. Separate scripts prepare dialogue, audio and mobile play.','play/odyssey-game.html','tools/odyssey-game.js',*[f for f in files if f.startswith(('tools/odyssey-game','tools/odyssey-mobile','tools/test-odyssey'))])
system('tools','Production tools','The scripts behind assembly, camera planning, acting and export. Open a file to see its revision history.','','tools/odyssey-forage.js','tools/')
system('forage','Odyssey forage','The builders find parts in donor models, then assemble and check each card in the atlas.','odyssey-forage.html','tools/odyssey-forage.js','tools/odyssey-forage.js',*[f for f in files if f.startswith('tools/forage/') and not f.startswith(kit)])
system('readymades','Film Butter','Rebuild a set from the forage, place the cast and record a take.','film-readymades/production/Film-Butter-Odyssey.html','film-readymades/build_odyssey.py','film-readymades/')
system('kitlib','Kit library','The kit scripts share one set of rules for placing parts on the stud grid.','odyssey/kits/index.html',kit+'kitlib.py')
system('kitpages','Kit page generator','One script publishes the Odyssey kit catalog and the individual builds from their manifests.','odyssey/kits/index.html',kit+'kitpages.py')
system('performance','Performance engine','Translate spoken lines and pauses into a timed score for the figures’ bodies.','odyssey/perform/index.html','tools/perform/compile.js','tools/perform/')
system('camera','The Cinematographer','The solver checks a shot against the posed cast and set. Compare its choices with the earlier cut.','odyssey/perform/camera.html','tools/cinematographer/solve.js','tools/cinematographer/')
system('cascade','Odyssey in Cascade','Follow the processing steps behind the film through five working graphs.','odyssey/cascade/index.html','odyssey/cascade/index.html','odyssey/cascade/')
system('making','Making the films','Scripts collect earlier takes and assemble a film about how the scenes changed.','odyssey/making/index.html','odyssey/making/index.html','odyssey/making/index.html','tools/making/')
system('sea','The sea','The film player moves boats, swimmers and the surface of the sea together.','odyssey/watch/index.html','film-readymades/odyssey-sea.js')
system('metis','Metis','Check where a moving body passes through a prop, a hull or the set.','','tools/metis/clip.js','tools/metis/')
system('shield','Shield of Achilles','The shared 3D renderer animates the shield’s figures across the films and the critical edition.','shield-films.html','films/shield-of-achilles/shared/lego3d.js','films/shield-of-achilles/shared/','tools/achilles-forage.js','tools/render_all_9_films.js')
system('worldtext','Worldtext','The timing script pairs each spoken word with the bricks that appear as the shield takes shape.','worldtext.html','tools/build_worldtext_final.py','tools/build_worldtext_final.py','tools/render_worldtext_master_film.js','worldtext.html')
system('morph','LegoMorph catalog','The sync script brings the world listings into this manifest. Stills and films stay with the worlds.','','tools/sync_legomorph.py')

data=dict(sha=sha,total=len(all_commits),commits=[[h,d,label(h)] for h,d in commits],files=rows,systems=systems)
print('// Generated by tools/manifest_history.py at '+sha)
print('window.TRACTOR_HISTORY='+json.dumps(data,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')+';')
