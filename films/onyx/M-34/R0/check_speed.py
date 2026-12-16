#!/usr/bin/env python3
# films/onyx/M-34/R0/check_speed.py — run from this folder: python3 check_speed.py
# measured check: does each archive shot show its source frames in order at source speed (12 fps source -> 2 render frames each)?
import subprocess, json, numpy as np
from PIL import Image
W,H=1280,720
raw=subprocess.run(['ffmpeg','-v','error','-i','round.mp4','-vf','format=gray','-f','rawvideo','-'],capture_output=True).stdout
V=np.frombuffer(raw,np.uint8).reshape(-1,H,W)
shots=[('A','river_mist',0,4.583,0.0,1.0),('B','wires',4.583,6.75,0.0,1.0),('C','bank_reeds',6.75,10.333,0.0,1.04),('D','pylon',10.333,13.542,0.3,1.0),('F','river_return',17.917,21.458,0.0,1.0)]   # last: the shot's zoom (C is 1.04 since the repair)
def reg(a,fx0,fx1,fy0,fy1): h,w=a.shape; return a[int(fy0*h):int(fy1*h),int(fx0*w):int(fx1*w)]
out={}
for sid,clip,t0,t1,src0,z in shots:
    m=json.load(open(f'assets/{clip}/frames.json'))
    src=[]
    for k in range(m['count']):
        im=np.asarray(Image.open(f'assets/{clip}/{k+1:04d}.jpg').convert('L')).astype(np.float32)
        h,w=im.shape; s=max(W/w,H/h)*z; sw,sh=W/s,H/s; x0,y0=(w-sw)/2,(h-sh)/2; im=im[int(y0):int(y0+sh),int(x0):int(x0+sw)]   # the cover crop
        src.append(np.asarray(Image.fromarray(reg(im,.35,.65,.2,.5).astype(np.uint8)).resize((48,27))).astype(np.float32))
    errs=[];
    for f in range(int(round(t0*24))+1,int(round(t1*24))-1,3):
        r=np.asarray(Image.fromarray(reg(V[f].astype(np.float32),.35,.65,.2,.5).astype(np.uint8)).resize((48,27))).astype(np.float32)
        d=[np.mean((r-r.mean()-(x-x.mean()))**2) for x in src]; best=int(np.argmin(d)); exp=int(np.floor((src0+f/24-t0)*12+1e-6))
        errs.append(best-exp)
    out[sid]=errs
    print(sid, 'best-match minus expected source frame (0 = source speed, in order):', errs)
