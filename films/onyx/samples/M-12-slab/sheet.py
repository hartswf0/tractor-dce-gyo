import sys,subprocess,glob
from PIL import Image,ImageDraw
f=glob.glob(f'clips/{sys.argv[1]}*.mp4')[0]; a,b,st=map(float,sys.argv[2:5]); out=sys.argv[5]; cols=int(sys.argv[6]) if len(sys.argv)>6 else 6
ts=[];t=a
while t<=b+1e-6: ts.append(round(t,3)); t+=st
ims=[]
for t in ts:
    subprocess.run(['ffmpeg','-v','error','-y','-ss',str(t),'-i',f,'-frames:v','1','/tmp/claude-0/s/026075556152/scratchpad/_s.png'])
    im=Image.open('/tmp/claude-0/s/026075556152/scratchpad/_s.png').convert('RGB'); W,H=im.size; d=ImageDraw.Draw(im)
    for x in range(0,W,80): d.line([x,0,x,6],fill='yellow'); d.text((x+2,8),str(x),fill='yellow')
    for y in range(0,H,80): d.line([0,y,6,y],fill='yellow'); d.text((8,y+2),str(y),fill='yellow')
    d.rectangle([0,H-22,90,H],fill='black'); d.text((4,H-18),f't={t}',fill='white'); ims.append(im.resize((W//2,H//2)))
w,h=ims[0].size; rows=(len(ims)+cols-1)//cols
S=Image.new('RGB',(w*cols,h*rows))
for i,im in enumerate(ims): S.paste(im,((i%cols)*w,(i//cols)*h))
S.save(out,quality=85)
