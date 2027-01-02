"""Timebase, source/encoded audio, and consecutive frame checks. Run from this directory."""
import cv2 as cv, numpy as np, json, subprocess,sys
from pathlib import Path
cv.setNumThreads(1)
path=Path(sys.argv[1])
cuts=json.load(open('performance.json'))['cuts']
def pcm(path):
 return np.frombuffer(subprocess.check_output(['ffmpeg','-loglevel','error','-i',str(path),'-vn','-ar','48000','-ac','1','-f','f32le','-']),'f')
if len(sys.argv)>2:
 ref=pcm(sys.argv[2])
 out=pcm(path)
 print('audio',len(ref)/48000,len(out)/48000, 'peak',np.max(np.abs(out)))
 n=min(len(ref),len(out))
 print('audio correlation',np.corrcoef(ref[:n],out[:n])[0,1])
 for a,b in [(0,3),(49,53),(82,86),(92,99.28)]:
  l=int(a*48000);r=int(b*48000)
  print(a,b,round(np.corrcoef(ref[l:r],out[l:r])[0,1],6))
meta=json.loads(subprocess.check_output(['ffprobe','-loglevel','error','-select_streams','v:0','-show_entries','frame=best_effort_timestamp_time','-of','json',str(path)]))
pts=np.array([float(z['best_effort_timestamp_time'])for z in meta['frames']])
print('Frames',len(pts),'peak timestamp error in ms',1000*max(abs(pts-np.arange(len(pts))/24)))
v=cv.VideoCapture(str(path))
print('format',*[v.get(k) for k in (3,4,5,7)],flush=True)
luma=[]
dist=[]
for i in range(len(pts)):
 good,rgb=v.read();assert good
 small=cv.cvtColor(cv.resize(rgb,(480,270),interpolation=cv.INTER_AREA),cv.COLOR_BGR2GRAY)
 if i:dist.append(cv.absdiff(small,prev).mean())
 prev=small;luma.append(small.mean())
dist=np.array(dist);luma=np.array(luma)
print('cut   start   mean diff   peak diff  luma Δ   3-frame Δ  outliers')
for j,(a,b) in enumerate(zip(cuts,cuts[1:])):
 if a>=len(pts)-3:break
 d=dist[a:b-1]
 out=[(i+a+1,round(float(d[i]),1)) for i in range(2,len(d)-2) if d[i]>1.95*np.median(d[i-2:i+3]) or abs(luma[i+a-1]+luma[i+a+1]-2*luma[i+a])>3]
 print('%2d %7d    %5.2f      %5.2f   %5.2f   %5.2f'%(j,a,d.mean(),d.max(),max(abs(np.diff(luma[a:b]))),max(abs(np.diff(luma[a:b],n=2)))),out[:8])
print('duplicate pairs',np.where(dist<.05)[0].tolist())
