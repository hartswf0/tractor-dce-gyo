import cv2, numpy as np, subprocess, glob, json
f=glob.glob('clips/5c80f5c2*.mp4')[0]
p=subprocess.run(['ffmpeg','-v','error','-i',f,'-t','12','-f','rawvideo','-pix_fmt','gray','-'],capture_output=True)
G=np.frombuffer(p.stdout,np.uint8).reshape(-1,480,640).astype(np.float32); fps=25
P2=json.load(open('pan2.json'))
i0=int(1.0*fps); T=G[i0][235:300,195:265].copy()   # beacon pair + pier at clip 1.0
res=[]; x,y=195,235
for i in range(i0,len(G)):
    sx0,sy0=max(0,x-40),max(0,y-20); win=G[i][sy0:y+85,sx0:x+110]
    if win.shape[1]<T.shape[1]+2: break
    r=cv2.matchTemplate(win,T,cv2.TM_CCOEFF_NORMED); _,mx,_,loc=cv2.minMaxLoc(r)
    # subpixel
    lx,ly=loc
    def sp(a,b,c): return (a-c)/(2*(a-2*b+c)+1e-9)
    ddx=sp(r[ly,lx-1],r[ly,lx],r[ly,lx+1]) if 0<lx<r.shape[1]-1 else 0; ddy=sp(r[ly-1,lx],r[ly,lx],r[ly+1,lx]) if 0<ly<r.shape[0]-1 else 0
    nx,ny=sx0+lx+ddx,sy0+ly+ddy
    if mx<0.6: break
    x,y=int(round(nx)),int(round(ny)); t=i/fps
    res.append(dict(t=round(t,3),x=float(nx-195),y=float(ny-235),m=float(mx),pan2=P2[int(round(t*24))]-P2[int(round(1.0*24))] if int(round(t*24))<len(P2) else None))
json.dump(res,open('tower.json','w'))
for r in res[::6]: print(r)
print('last',res[-1])
