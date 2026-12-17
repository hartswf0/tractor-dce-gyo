import sys,json,subprocess,glob,numpy as np,cv2
sys.path.insert(0,'/home/user/tractor-dce-gyo/tools/onyx'); import cut
name,cid=sys.argv[1:3]; keys=json.loads(sys.argv[3])  # [[t,[x0,y0,x1,y1],[[nx,ny],..]],...]
clip=glob.glob(f'clips/{cid}*.mp4')[0]; out=[]
for t,box,neg in keys:
    subprocess.run(['ffmpeg','-v','error','-y','-ss',f'{t:.3f}','-i',clip,'-frames:v','1','fr/_t2.png'])
    im=cv2.imread('fr/_t2.png'); c=[(box[0]+box[2])/2,(box[1]+box[3])/2]
    m,iou=cut.sam2(im,box,[c],neg)
    # clip mask to the prompt box (expanded)
    bb=np.zeros_like(m); x0,y0,x1,y1=[int(v) for v in box]; pad=int(__import__("os").environ.get("PAD","15"))
    bb[max(0,y0-pad):y1+pad,max(0,x0-pad):x1+pad]=1; m=m*bb
    cs,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE); cmax=max(cs,key=cv2.contourArea)
    q=cv2.boxPoints(cv2.minAreaRect(cmax)).tolist(); ys,xs=np.nonzero(m)
    out.append(dict(t=t,ok=True,iou=float(iou),quad=q,bbox=[int(xs.min()),int(ys.min()),int(xs.max()),int(ys.max())],area=int(m.sum())))
    cv2.imwrite(f'fr/{name}_{t:.3f}.png',np.dstack([im,m*255]))
json.dump(out,open(f'track_{name}.json','w'),indent=0); print([(o['t'],o['area'],o['bbox']) for o in out])
