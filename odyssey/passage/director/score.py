"""Sample performance controls at 96 Hz. Only input is the final stereo recording."""
from partials import analyse, np, g, median_filter, json, sys
db,f,air,ft,hz=analyse(sys.argv[1])
clip=lambda x: np.clip(x,0,1)
mask=median_filter(db,size=21)>-38
phrases=np.where(np.diff(np.r_[0,mask,0]))[0].reshape(-1,2)
assert len(phrases)==12
lev=g(clip((db+37)/25),4)
breath=g(clip((air+79)/28)*(1-lev),6)
# Track the strongest low partial. Reject doubling caused by overtones.
f0=f.copy()
for i in range(len(f)):
 j=round(f[i]*4096/12000);low=round(.5*j)
 if j>40 and max(ft[i,low-2:low+3])>.41*ft[i,j]:f0[i]/=2
pitch=g(median_filter(clip(np.log2(f0/63)/1.72),size=13),6)
weighted=(ft**2 @ hz)/np.maximum(1e-8,(ft**2).sum(1))
timbre=g(clip((weighted-82)/260),5)
times=np.arange(len(db))/96
def edge(k):return round(phrases[k,0]/4)
def release(k):return round(phrases[k,1]/4)
def bend(k,after,before,high=False):
 start=phrases[k,0]+round(after*96)
 end=phrases[k,0]+round(before*96)
 val=g(pitch,10)[start:end]
 return round((start+np.argmax(val if high else -val))/4)
# Cuts keyed to the attack, descending turns, and rests of the twelve calls.
cuts=[0, release(0),edge(1),release(1),edge(2),bend(2,3,5.1),release(2),
 edge(3),release(3),edge(4),release(4),edge(5),bend(5,2.5,5),release(5),
 edge(6),release(6),edge(7),release(7),edge(8),bend(8,2.3,4),bend(8,5,7),release(8),
 edge(9),release(9),edge(10),release(10),edge(11),bend(11,3,5),bend(11,7,8.9),2383]
for i,c in enumerate(cuts):print(i,round(c/24,3))
# The stroke period follows the low sustained note. Distribute drift so the
# blades re-enter on the attack of each call, keeping velocity continuous.
raw=.37+.46*g(lev,31)+.17*g(lev*pitch,29)+.14*clip((times-49)/16)-.19*clip((times-78)/17)
phase=np.cumsum(raw)/96
anchors=[*phrases[:,0],len(times)-1]
phase-=phase[anchors[0]]-.135
for start,end in zip(anchors,anchors[1:]):
 delta=phase[end]-phase[start]
 d=clip((np.arange(len(times))-start)/(end-start))
 phase+=(round(delta)-delta)*d*d*(3-2*d)
# Long swell under the boat follows the sustained fundamental with a delay.
swell=g(lev*(1.15-pitch*.50),18)
values=np.array([lev,pitch,timbre,breath,phase,swell]).T
open('performance.json','w').write(json.dumps(dict(cuts=cuts,phrases=(phrases/96).round(4).tolist(),samples=values.round(5).tolist()),separators=(',',':')))

# Reduced controls for the web player and the interactive crossing.
data=json.load(open('performance.json'))
data['samples']=[[round(row[i],3) for i in [0,1,4,5]] for row in data['samples'][::4]]
open('calls.js','w').write('const music='+json.dumps(data,separators=(',',':'))+';\n')
