import numpy as np,subprocess as sp,sys,json
from scipy.ndimage import gaussian_filter1d as g,median_filter
from scipy.signal import find_peaks
def analyse(file):
 pcm=np.frombuffer(sp.check_output(['ffmpeg','-loglevel','error','-i',file,'-ar','12000','-ac','1','-f','f32le','-']),'f')
 print(file,len(pcm),len(pcm)/12000)
 frames=np.lib.stride_tricks.sliding_window_view(np.pad(pcm,480),960)[::125]
 rms=20*np.log10(1e-6+np.mean(frames**2,axis=1)**.5)
 ft=abs(np.fft.rfft(frames*np.hanning(960),4096))[:,:750].astype('f')
 hz=np.arange(ft.shape[1])*12000/4096
 freq=(ft[:,19:300].argmax(axis=1)+19)*12000/4096
 air=10*np.log10(1e-10+np.sum(ft[:,370:]**2,axis=1)/1.47e6)
 return rms,freq,air,ft,hz
if __name__=='__main__':
 for s in sys.argv[1:]:
  db,f,a,ft,hz=analyse(s)
  print(np.percentile(db,[10,25,50,95,99]),np.percentile(a,[20,50,97]))
  voiced=median_filter(db,size=21)>-38
  for l,r in np.where(np.diff(np.r_[0,voiced,0]))[0].reshape(-1,2):
   print('%.2f-%.2f '%(l/96,r/96),np.round(f[l:r:32]).astype(int),round(max(db[l:r])))
