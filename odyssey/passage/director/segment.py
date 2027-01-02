"""Package the web encode without re-encoding. Run in director/ after encode.sh."""
from pathlib import Path
import re,json,subprocess,sys
source=Path(sys.argv[1]).resolve()
dest=Path(sys.argv[2] if len(sys.argv)>2 else 'output/stream')
dest.mkdir(exist_ok=True,parents=True)
subprocess.run(['ffmpeg','-v','error','-y','-i',str(source),'-map','0:v','-map','0:a','-c','copy',
                '-hls_time','5','-hls_list_size','0','-hls_playlist_type','vod','-hls_segment_type','fmp4',
                '-hls_fmp4_init_filename','init.mp4','-hls_segment_filename','verse-%02d.m4s',
                '-hls_flags','independent_segments','sirens.m3u8'],cwd=dest,check=True)
pl=dest/'sirens.m3u8'
dur=[float(x) for x in re.findall(r'#EXTINF:([0-9.]+)',pl.read_text())]
data=(dest/'init.mp4').read_bytes()
pos=data.index(b'avcC')
codec=data[pos+5:pos+8].hex()
meta=json.loads(subprocess.check_output(['ffprobe','-v','error','-select_streams','v:0','-show_entries','stream=start_time','-of','json',str(pl)]))
offset=round(float(meta['streams'][0]['start_time']),3)
s=Path('../stream.js').read_text()
s=re.sub(r'const durations=\[.*?\]', 'const durations='+json.dumps(dur),s)
s=re.sub(r'avc1\.[\da-fA-F]{6}','avc1.'+codec,s)
s=re.sub(r'timestampOffset=-?[0-9.]+','timestampOffset='+str(-offset),s)
(dest/'stream.js').write_text(s)
print(len(dur),'segments,',sum(dur),'seconds')
