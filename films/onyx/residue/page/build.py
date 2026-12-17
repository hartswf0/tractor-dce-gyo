import json, os, re
from PIL import Image, ImageOps
T='/home/user/tractor-dce-gyo'; OUT='/tmp/claude-0/s/026075556152/scratchpad/reserve'
F=json.load(open(f'{T}/films/onyx/residue/forage.json')); FL=F['films']
man={m['id']:m for m in json.load(open(f'{T}/chapters/manifest.json'))}
films=json.load(open(f'{T}/films/onyx/plates/films.json')); rank=json.load(open(f'{T}/films/onyx/plates/rank.json'))
order=[r['id'] for r in (rank['ranked'] if isinstance(rank,dict) and 'ranked' in rank else rank)] if not isinstance(rank,dict) or 'ranked' in rank else list(FL)
AF='/home/user/.onyx-kit/cache/arch_frames'; CW,CH=160,120
shots={s['id']:s for s in json.load(open('/home/user/cineosis-lab/lab/lab-data.json'))['shots']}
def cell(p):
    c=Image.new('RGB',(CW,CH),(20,20,20))
    try: im=Image.open(p).convert('RGB'); im=ImageOps.contain(im,(CW,CH)); c.paste(im,((CW-im.width)//2,(CH-im.height)//2))
    except Exception: pass
    return c
GH={'bolas':'https://hartswf0.github.io/bolas/','secondhand-motion':'https://hartswf0.github.io/secondhand-motion/','cineosis-lab':'https://hartswf0.github.io/cineosis-lab/','tractor-dce-gyo':'https://hartswf0.github.io/tractor-dce-gyo/'}
def href(proj):
    if not proj: return None
    r,_,rest=proj.partition('/'); return GH.get(r,'')+(rest+'/' if rest and not rest.endswith('.mp4') else rest)
def label(proj):
    p=proj or ''; p=re.sub(r'^(tractor-dce-gyo|cineosis-lab|bolas|secondhand-motion)/','\\1 · ',p); return p.replace('/',' / ')
data={'films':[], 'reach':[]}
thin_a,thin_r=0.287,0.278
for fid in FL:
    m=man[fid]; fm=films.get(fid,{}); rows=[]
    for k,n in enumerate(FL[fid]['needs']):
        cells=[]
        for a in n['archive'][:3]: cells.append(('archive',f"{AF}/{a['id']}.jpg",a['title'],a.get('year'),f"https://www.movingimagearchive.com/sources/{a['slug']}?clip={a['id']}"))
        for r in n['residue'][:4]: cells.append(('residue',r['f'],label(r['project']),None,href(r['project'])))
        for r in n['own'][:1]: cells.append(('own',r['f'],label(r['project']),None,href(r['project'])))
        sp=Image.new('RGB',(CW*len(cells),CH)); [sp.paste(cell(c[1]),(i*CW,0)) for i,c in enumerate(cells)]
        fn=f"s/{fid}-{k}.jpg"; sp.save(f"{OUT}/{fn}",quality=78)
        thin=n['archive'][0]['s']<thin_a and (not n['residue'] or n['residue'][0]['s']<thin_r)
        rows.append({'kind':n['kind'],'side':n['side'],'need':n['need'],'q':n['q'],'sprite':fn,'thin':thin,
            'cells':[{'lane':c[0],'t':c[2],'y':c[3],'u':c[4]} for c in cells],
            'rep':[{'src':x['src'],'title':x['title'],'text':x['text'][:140],'where':x['where']} for x in n['repertoire'][:3]]})
    data['films'].append({'id':fid,'title':m['subtitle'],'p1':m['p1'],'p2':m['p2'],'winner':m['winner'],'needs':rows})
for i,p in enumerate(F['projects_by_reach'][:16]):
    # a frame from that project, from the needs it answered
    fr=None
    for o in FL.values():
        for n in o['needs']:
            for r in n['residue'][:3]:
                if r['project']==p['project'] and not fr: fr=r
    if fr: cell(fr['f']).resize((320,240)).save(f"{OUT}/r/{i}.jpg",quality=82)
    data['reach'].append({'project':p['project'],'label':label(p['project']),'needs':p['needs'],'films':p['films'],'img':f"r/{i}.jpg" if fr else None,'about':(fr or {}).get('about',''),'u':href(p['project'])})
json.dump(data,open(f'{OUT}/data.json','w'))
print(len(data['films']), sum(len(f['needs']) for f in data['films']), sum(r['thin'] for f in data['films'] for r in f['needs']))
print([ (r['label'],r['about'][:80]) for r in data['reach']])
