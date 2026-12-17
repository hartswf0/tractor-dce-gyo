import cv2, numpy as np, subprocess, glob, json
f=glob.glob('clips/8958f73b*.mp4')[0]
p=subprocess.run(['ffmpeg','-v','error','-i',f,'-frames:v','280','-f','rawvideo','-pix_fmt','gray','-'],capture_output=True)
G=np.frombuffer(p.stdout,np.uint8).reshape(-1,480,640).astype(np.float32)
T=G[0][300:400,280:390].copy()   # hub cone + spoke roots
def prof(g,c,r0,r1):
    pol=cv2.warpPolar(g,(200,1440),c,200,cv2.WARP_POLAR_LINEAR); return pol[:,r0:r1].mean(1)
def submin(P,a0,a1):
    i0,i1=int(a0*4),int(a1*4); s=P[i0:i1]; k=int(np.argmin(s))
    d=(s[k-1]-s[k+1])/(2*(s[k-1]-2*s[k]+s[k+1])+1e-9) if 0<k<len(s)-1 else 0
    return (i0+k+d)/4, float(np.median(s)-s[k])
out=[]
for i,g in enumerate(G):
    r=cv2.matchTemplate(g[240:460,220:450],T,cv2.TM_CCOEFF_NORMED); _,mx,_,loc=cv2.minMaxLoc(r)
    dx,dy=loc[0]+220-280,loc[1]+240-300; c=(350+dx,350+dy)
    a1,c1=submin(prof(g,c,100,150),25,55); a2,c2=submin(prof(g,c,45,90),25,55)
    out.append([dx,dy,mx,a1,c1,a2,c2])
O=np.array(out,float); np.save('spoke_hub.npy',O)
for i in range(150,200,2): print(round(i/29.97,2),' '.join(f'{v:7.2f}' for v in O[i]))
a=O[:,3]; print('sd',a.std(),'frame-to-frame sd',np.diff(a).std(),'corr in/out',np.corrcoef(O[:,3],O[:,5])[0,1])
