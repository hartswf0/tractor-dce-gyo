// A single audio/video timeline. Native HLS on Safari and fragmented MP4
// on other modern browsers. Fetch from the nearest keyframe on a jump.
function attachMovie(video){
 const durations=[5.666667, 4.333333, 5.041667, 6.833333, 4.0, 5.416667, 3.958333, 5.916667, 4.5, 5.958333, 4.875, 3.875, 6.0, 4.916667, 4.166667, 5.75, 4.0, 4.875, 6.583333, 2.625];
 const mime='video/mp4; codecs="avc1.640028, mp4a.40.2"';
 const ac=new AbortController();
 let closed=false,url,source,busy=false,buffer;
 const stop=()=>{closed=true;ac.abort();if(url)URL.revokeObjectURL(url)};
 if(video.canPlayType('application/vnd.apple.mpegurl') && (!window.MediaSource || /iPad|iPhone|Macintosh/i.test(navigator.userAgent))){
  video.src='sirens.m3u8';
  return stop
 }
 const ms=window.MediaSource;
 let list=durations.map((_,n)=>'verse-'+String(n).padStart(2,'0')+'.m4s');
 async function bytes(name){
  const r=await fetch(name,{signal:ac.signal});
  if(!r.ok)throw Error(name);
  return await r.arrayBuffer()
 }
 if(!ms || !ms.isTypeSupported(mime)){
  Promise.all(['init.mp4',...list].map(bytes)).then(parts=>{
   if(closed)return;
   url=URL.createObjectURL(new Blob(parts,{type:'video/mp4'}));video.src=url;video.play().catch(()=>{})
  }).catch(()=>{if(!closed)video.onerror()});return stop
 }
 source=new ms();url=URL.createObjectURL(source);
 const seen=new Set();
 const ends=durations.map((_,i)=>durations.slice(0,i+1).reduce((x,y)=>x+y,0));
 function append(data){return new Promise((ok,err)=>{
  buffer.addEventListener('updateend',ok,{once:true});
  buffer.addEventListener('error',err,{once:true});buffer.appendBuffer(data)
 })}
 async function pump(){
  if(closed||busy||!buffer||source.readyState!=='open')return;
  busy=true;
  try{
   for(;;){
    if(closed||source.readyState!=='open')break;
    const now=video.currentTime;
    let first=ends.findIndex(t=>t>now-.025);if(first===-1)first=list.length-1;
    let k=first;
    while(k<list.length && seen.has(k))k++;
    if(k===list.length||k>first+2){
     if(seen.size===list.length)source.endOfStream();
     break
    }
    const data=await bytes(list[k]);if(closed)return;
    await append(data);seen.add(k)
   }
  }catch(e){if(!closed)video.onerror()}
  finally{busy=false}
 }
 source.addEventListener('sourceopen',async()=>{
  if(closed||buffer)return;
  busy=true;
  try{
   buffer=source.addSourceBuffer(mime);buffer.timestampOffset=-0.083;
   const data=await bytes('init.mp4');if(closed)return;
   await append(data);source.duration=ends.at(-1);
   for(const ev of ['seeking','timeupdate','waiting'])video.addEventListener(ev,pump,{signal:ac.signal});
   busy=false;pump()
  }catch(e){if(!closed)video.onerror()}
 },{once:true});
 video.src=url;return stop
}
