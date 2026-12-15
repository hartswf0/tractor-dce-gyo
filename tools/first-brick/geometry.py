"""Read only the solid faces of the six official LDraw parts used in the first build."""
import json,numpy as np
from pathlib import Path
from collections import defaultdict
from functools import cache
here=Path(__file__).resolve().parent
base=here.parents[1]/'ldraw'

@cache
def data(n):
 f=next(base/i/n for i in ['p','parts',''] if (base/i/n).is_file())
 polys=defaultdict(list)
 for l in f.read_text(errors='ignore').splitlines():
  p=l.split()
  if not p or p[0] not in ['1','3','4']:continue
  c=int(p[1],0)
  if p[0]=='1':
   m=np.array(p[5:14],float).reshape(3,3)
   v=np.array(p[2:5],float)
   for k,P in data(p[-1].replace('\\','/').lower()).items():
    polys[c if k==16 else k].append(P@m.T+v)
  else:
   a=np.array(p[2:2+3*int(p[0])],float).reshape(-1,3)
   polys[c].append(a if len(a)==3 else a[[0,1,2,0,2,3]])
 return {c:np.vstack(arr) for c,arr in polys.items()}
out={}
for key in ('3036','3001','3003','3004','3005','3010'):
 vals=data(key+'.dat')[16].round(4).ravel().tolist();vertices={};indices=[]
 for i in range(0,len(vals),3):
  xyz=tuple(round(x*100) for x in vals[i:i+3])
  if xyz not in vertices:vertices[xyz]=len(vertices)
  indices.append(vertices[xyz])
 out[key]=[[v for point in vertices for v in point],indices]
(here/'primitives.json').write_text(json.dumps(out,separators=(',',':')))
