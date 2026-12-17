import sys,subprocess,glob
from PIL import Image,ImageDraw
f=glob.glob(f'clips/{sys.argv[1]}*.mp4')[0]; a,b,st=map(float,sys.argv[2:5]); x0,y0,x1,y1=map(int,sys.argv[5:9]); out=sys.argv[9]; cols=int(sys.argv[10]); z=float(sys.argv[11]) if len(sys.argv)>11 else 2
ts=[];t=a
while t<=b+1e-6: ts.append(round(t,3)); t+=st
ims=[]
for t in ts:
    subprocess.run(['ffmpeg','-v','error','-y','-ss',str(t),'-i',f,'-frames:v','1','/tmp/claude-0/s/026075556152/scratchpad/_c.png'])
    im=Image.open('/tmp/claude-0/s/026075556152/scratchpad/_c.png').convert('RGB').crop((x0,y0,x1,y1)); im=im.resize((int((x1-x0)*z),int((y1-y0)*z))); d=ImageDraw.Draw(im)
    for x in range((x0//20+1)*20,x1,20): X=(x-x0)*z; d.line([X,0,X,4 if x%100 else 10],fill='yellow'); 
    for x in range((x0//100+1)*100,x1,100): X=(x-x0)*z; d.line([X,0,X,im.height],fill=(255,255,0)); d.text((X+2,12),str(x),fill='yellow')
    for y in range((y0//100+1)*100,y1,100): Y=(y-y0)*z; d.line([0,Y,im.width,Y],fill=(255,255,0)); d.text((2,Y+2),str(y),fill='yellow')
    for y in range((y0//20+1)*20,y1,20): Y=(y-y0)*z; d.line([0,Y,4,Y],fill='yellow')
    d.rectangle([0,im.height-16,70,im.height],fill='black'); d.text((3,im.height-14),f't={t}',fill='white'); ims.append(im)
w,h=ims[0].size; rows=(len(ims)+cols-1)//cols; S=Image.new('RGB',(w*cols,h*rows))
for i,im in enumerate(ims): S.paste(im,((i%cols)*w,(i//cols)*h))
S.save(out,quality=88)
