function startPassage(){
'use strict';
const $=id=>document.getElementById(id),R=$('room'),canvas=$('world'),V=$('movie'),base='https://hartswf0.github.io/tractor-dce-gyo/', link=p=>base+p;
let data={films:[]};
const cover='cover.jpg',keep=n=>Math.max(0,Math.min(1,n)), roman=n=>['','I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV','XV','XVI','XVII','XVIII','XIX','XX','XXI','XXII','XXIII','XXIV'][n];
function el(tag,cl,txt){const a=document.createElement(tag);a.className=cl||'';if(txt)a.textContent=txt;return a}
function ext(a,p){a.href=link(p);a.target='_blank';a.rel='noopener';return a}
const clock=n=>Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0');
const shorten=a=>a.replace(/^FILM · |^TRAILER · |^MOTION · |, PERFORMED$/g,'').replace(/, PERFORMED$/,'').toLowerCase().replace(/(^|\s)[a-z]/g,a=>a.toUpperCase()).replaceAll('Lego','LEGO').replaceAll('Beflix','BEFLIX');
const icon=k=>'<svg aria-hidden="true"><use href="#'+k+'"/></svg>';
$('cover').src=cover;
// The movie and the cue sheet don't depend on any gallery images.
window.installArchive=(catalogue,sprites)=>{
 data=catalogue;
 $('find').disabled=false;
 $('library').classList.remove('busy');
 $('library').setAttribute('aria-busy','false');
 let kind='Films',book=0;
let items=data.archive.map(([path,name,note],idx)=>({path,name:shorten(name),note,idx}));
const archiveFilms=data.films.map((f,i)=>({path:f.src,name:f.title,small:'Book '+roman(f.book)+'  /  Scene '+Number(f.id.slice(-2)),pic:f.poster,cue:i,duration:f.seconds,book:f.book}));
const kits=data.kits.map(([folder,name,b,pic])=>({name,pic,path:'odyssey/kits/'+folder+'/',small:'Book '+roman(b)+'  /  Set'}));
for(let f of items.slice(4,17))if(data.pics[f.path]){f.pic=f.path;f.small='Game'}
const games=[{name:'The Sirens',small:'Steer the galley',action:'play',pic:'COVER'},...[2,17].map((idx,i)=>({...items[idx],pic:'play/odyssey-game/shots/'+(i?'02-raft-hand-built':'01-opening-hand-guide')+'.png',name:'Nobody’s Hands',small:i?'Gestures & keys':'Phone'})),...items.slice(4,17).filter(a=>a.pic),...items.slice(3,17).filter(a=>!a.pic)];
const studio=items.filter(x=>[21,22,23,24,25,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,19,20,26].includes(x.idx));
for(let [i,p]of [[22,'films/odyssey/making-of.jpg'],[70,'odyssey/creatures/media/argos.jpg'],[19,'films/odyssey/OD-B22-S01-acted.jpg'],[20,'films/odyssey/OD-B12-S03-acted.jpg']])items[i].pic=p;
studio.sort((a,b)=>Number(!!b.pic)-Number(!!a.pic));
const allKits=[{name:'The galley',small:'3D  /  Take apart',pic:'COVER',action:'build'},...kits];
const searchSet=[{name:'The Sirens',pic:'COVER',action:'film',small:'Trance Siren Song · 1:39'},...archiveFilms,...allKits,...games.slice(0,1),...items.filter(i=>!archiveFilms.some(f=>f.path===i.path))];
function card(f,plain=false){
 let a=el(f.action||f.cue!==undefined?'button':'a',plain||!f.pic?'plain':'entry');
 if(f.action)a.onclick=()=>open(f.action);
 else if(f.cue!==undefined)a.onclick=()=>open('archive',f.cue);
 else ext(a,f.path);
 const sub=f.small||(f.idx!==undefined?'Project '+String(f.idx+1).padStart(2,'0'):'Tractor DC');
 if(!plain&&f.pic){
  let box=el('div','still'+(f.cue!==undefined?' film':''));
  let img=el('img');img.src=f.pic==='COVER'?cover:data.pics[f.pic];img.alt='';img.loading='lazy';box.append(img);
  let tag=el('span');tag.innerHTML=f.duration?icon('tri')+clock(f.duration):f.action?icon(f.action==='play'?'helm':f.action==='film'?'tri':'layers'):icon('away');
  box.append(tag);a.append(box,el('small','meta',sub),el('span','name',f.name))
 }else{
  a.append(el('small','',sub),el('span','','↗'),document.createTextNode(f.name));if(f.note)a.append(el('p','',f.note))
 }
 return a
}
function list(){
 let search=!$('query').hidden,term=$('search').value.trim().toLowerCase();
 document.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-pressed',!search&&b.dataset.kind===kind));
 let show=search?searchSet.filter(f=>[f.name,f.small,f.note,f.path,f.book?'Book '+f.book:''].join(' ').toLowerCase().includes(term)):({Films:archiveFilms.filter(f=>!book||f.book===book),Kits:allKits,Games:games,Studio:studio,Index:items})[kind];
 $('heading').textContent=search?term?(show.length+' result'+(show.length===1?'':'s')):'Search the collection':({Films:book?'Book '+roman(book):'In story order',Games:'Games',Kits:'The models',Studio:'Behind the scenes',Index:'All 89 projects'})[kind];
 let bar=$('tools');bar.replaceChildren();
 if(!search&&kind==='Films'){
  let sel=el('select');sel.setAttribute('aria-label','Choose a book');
  for(let i=0;i<=24;i++)sel.add(new Option(i?'Book '+roman(i):'All books',i,false,book===i));
  sel.onchange=()=>{book=+sel.value;list();bar.querySelector('select').focus({preventScroll:true})};
  bar.append(sel);
  if(!book)bar.append(ext(el('a','','Full film ↗'),'odyssey/watch/index.html#so-far'))
 }else if(!search&&kind==='Kits')bar.append(ext(el('a','','Kit library ↗'),'odyssey/kits/index.html'));
 let g=$('catalog');g.replaceChildren();g.className=kind==='Index'&&!search?'index':'';
 for(let f of show){
   let item=card(f,!search&&kind==='Index');
   if(f.note)item.title=f.note;
   g.append(item)
  }
 if(!show.length)g.append(el('p','','Try a name, a place or a book number.'))
}
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{kind=b.dataset.kind;$('query').hidden=true;list()});
$('find').onclick=()=>{$('query').hidden=false;list();$('library').scrollIntoView();$('search').focus({preventScroll:true})};
$('search').oninput=list;$('unfind').onclick=()=>{$('query').hidden=true;$('search').value='';list()};
list();
 map=chartRenderer(chart,sprites,gates);
 if(mode==='play'&&!chart.hidden){$('launch').disabled=false;prepare('play')}
};
window.archiveUnavailable=()=>{
 $('catalog').textContent='The collection could not load. ';
 $('catalog').append(ext(el('a','','Open the original index ↗'),'?section=odyssey&catalogue=1'));
 $('library').setAttribute('aria-busy','false');
 if(mode==='play'&&!chart.hidden)showNotice('The chart could not load. Try the 3D view.')
};
let engine;
async function loadStage(){
 if(typeof theatre==='function')return;
 engine??=new Promise((ok,fail)=>{let s=el('script');s.src='stage.js';s.onload=ok;s.onerror=()=>{engine=null;fail()};document.head.append(s)});
 return engine
}
let detach=null;
let mode='',archive=0,timer=0,scene,dirty=true,pts=new Map(),running=false;
const cuts=music.cuts.slice(0,-1).map(v=>v/24), titles=['First call','The galley','The answer','At the oars','The low voice','He hears','The passage','Three voices','The painted eye','Blue wings','Wax in their ears','The swell','He turns','Liftoff','Over the water','An intake of breath','Second voice','The plea','Within reach','The knot','Hold the stroke','The return','Last call','The catch','The island','Ropes hold','The last breath','Eight oars','Open water'];
const chapterNames=['Approach','Island','Flight','Escape'];
const inks=['#ff9c54','#6fdfe5','#ff7463'];
const noteNames=['call','answer','descent'];
let cursor=0,userScore=null,highlight=-1;
const frameCue=V.requestVideoFrameCallback?.bind(V) || (cb=>setTimeout(cb,42));
const stopCue=V.cancelVideoFrameCallback?.bind(V) || clearTimeout;
const portrait=matchMedia('(max-aspect-ratio: 1/1) and (min-height: 540px)');
function scoreLayout(){
 const on=mode==='film' && (userScore??portrait.matches);
 $('songButton').hidden=mode!=='film';
 $('songButton').setAttribute('aria-expanded',String(on));
 $('stage').classList.toggle('scored',on);$('songbook').hidden=!on;
}
portrait.addEventListener('change',()=>{userScore=null;scoreLayout()});
$('songButton').onclick=()=>{userScore=$('songbook').hidden;scoreLayout();trackSong()};
function controlAt(t){
 const z=Math.max(0,Math.min(t*24,music.samples.length-1)),i=Math.floor(z);
 const a=music.samples[i],b=music.samples[Math.min(i+1,music.samples.length-1)];
 return a.map((x,j)=>x+(b[j]-x)*(z-i))
}
const calls=[];
for(let j=0;j<4;j++){
 const row=el('section'),name=el('div','',chapterNames[j]);
 name.append(el('small','',clock(music.phrases[3*j][0])));row.append(name);
 for(let i=0;i<3;i++){
  const k=j*3+i,[a,b]=music.phrases[k],button=el('button');
  button.setAttribute('aria-label',chapterNames[j]+' '+noteNames[i]+' at '+clock(a));
  button.style.setProperty('--tone',inks[i]);
  let line='',fill='';
  for(let l=0;l<=72;l++){
   const [v,pitch]=controlAt(a+(b-a)*l/72);
   const h=33-25*pitch,strokeWidth=v*2.4;
   line+=(l?'L':'M')+(l+4)+','+(h-strokeWidth).toFixed(1);
   fill='L'+(l+4)+','+(h+strokeWidth).toFixed(1)+fill;
  }
  button.innerHTML='<svg aria-hidden="true" viewBox="0 0 80 40"><path fill="currentColor" d="'+line+fill+'Z"/></svg>';
  button.onclick=()=>{V.currentTime=Math.max(0,a-.21);V.play().catch(()=>{});videoInfo();trackSong()};
  row.append(button);calls.push(button);
 }
 $('phrases').append(row)
}
function trackSong(){
 stopCue(cursor);
 if(mode!=='film')return;
 videoInfo();
 if(!$('songbook').hidden){
  const t=V.currentTime;
  const i=music.phrases.findIndex(([a,b])=>t>=a-.21&&t<b+.12);
  if(i!==highlight){
   calls[highlight]?.classList.remove('current');
   calls[i]?.classList.add('current');highlight=i
  }
  if(i>=0){
   const [start,end]=music.phrases[i];
   calls[i].style.setProperty('--played',(4+92*keep((t-start)/(end-start))).toFixed(2)+'%')
  }
 }
 if(!V.paused&&!V.ended)cursor=frameCue(trackSong)
}
let lastShot=-1;
function videoInfo(){
 if(!['archive','film'].includes(mode))return;
 const i=mode==='archive'?archive:Math.max(0,cuts.filter(t=>t<=V.currentTime+.001).length-1);
 if(i===lastShot)return;lastShot=i;
 $('shot').textContent=mode==='archive'?'Book '+roman(data.films[i].book)+' · '+(i+1)+' / 49':(i+1)+' / '+cuts.length+'  ·  '+titles[i];
 $('prev').disabled=false;$('next').disabled=false
}
function skip(dir){
 if(mode==='archive')open('archive',(archive+dir+49)%49);
 else{V.currentTime=cuts[(lastShot+dir+cuts.length)%cuts.length];V.play().catch(()=>{});videoInfo()}
}
$('prev').onclick=()=>skip(-1);$('next').onclick=()=>skip(1);
V.addEventListener('timeupdate',videoInfo);V.addEventListener('seeked',trackSong);V.addEventListener('play',trackSong);
V.onended=()=>{if(mode==='archive'&&archive<48)skip(1)};
function showNotice(msg,url,title){
 let a=$('notice');a.replaceChildren(el('p','',msg));if(url)a.append(ext(el('a','',title+' ↗'),url));a.hidden=false;
}
V.onerror=()=>{if(mode==='archive')showNotice('This scene needs an internet connection.','odyssey/watch/index.html#'+data.films[archive].id,'Open the original player');else if(mode==='film'&&V.hasAttribute('src'))showNotice('The movie could not load. Try reopening the player.')};
let build={yaw:.58,pitch:.38,zoom:56,spread:0};
const keys=new Set(),g={};
const waves=new Audio();waves.preload='none';waves.src='crossing.m4a';waves.volume=.82;
$('audioBtn').onclick=()=>{waves.muted=!waves.muted;$('audioBtn').textContent=waves.muted?'Sound off':'Sound on'};

const chart=$('chart'),gates=[[-42,-6],[1,8],[46,-8],[89,7]];
let map;
let chartMode;
function lightweight(){
 const test=document.createElement('canvas'),gl=test.getContext('webgl2');
 if(!gl)return true;
 let e=gl.getExtension('WEBGL_debug_renderer_info');
 const soft=e&&/swiftshader|llvmpipe|software/i.test(gl.getParameter(e.UNMASKED_RENDERER_WEBGL));
 gl.getExtension('WEBGL_lose_context')?.loseContext();
 return !!soft
}
function showChart(){
 const lite=mode==='play'&&chartMode;
 canvas.hidden=!['play','build'].includes(mode)||lite;chart.hidden=!lite;
 $('switchView').textContent=lite?'3D view':'Chart';
}
$('switchView').onclick=()=>{
 if(running)pause();
 chartMode=!chartMode;showChart();prepare('play')
};
function prepare(to){
 $('wait').hidden=false;
 requestAnimationFrame(()=>requestAnimationFrame(async ()=>{
  if(to!==mode)return;
  if(to==='play'&&!chart.hidden&&!map){$('launch').disabled=true;return}
  $('launch').disabled=false;
  try{
   if(!scene&&!canvas.hidden){await loadStage();if(to!==mode||canvas.hidden)return;if(!scene)scene=theatre(canvas,false)}
   resize();paint();$('wait').hidden=true;
  }catch(e){
   $('wait').hidden=true;
   if(to==='play'){chartMode=true;showChart();resize();paint();$('switchView').hidden=true;return}
   $('hud').hidden=true;$('boatControls').hidden=true;$('buildControls').hidden=true;
   showNotice('The 3D viewer needs WebGL. You can still watch the film and steer from the chart.','odyssey/kits/sirens/index.html','See the original model')
  }
 }))
}
function stop(){
 running=false;waves.pause();cancelAnimationFrame(timer);timer=0;keys.clear();pts.clear();
 stopCue(cursor);if(!V.paused)V.pause();if(detach){detach();detach=null}V.removeAttribute('src');V.replaceChildren();V.load()
}
function close(){mode='';stop();R.close()}
$('close').onclick=close;
R.oncancel=e=>{e.preventDefault();close()};
document.querySelectorAll('[data-action]').forEach(b=>b.onclick=()=>open(b.dataset.action));
function open(to,idx=0){
 if(to==='film' && mode==='film'){V.play().catch(()=>{});return}
 stop();mode=to;
 scoreLayout();
 V.setAttribute('aria-label',mode==='archive'?data.films[idx].title:'The Sirens');
 let film=mode==='film'||mode==='archive',orig=mode==='archive';
 if(!R.open)R.showModal();R.classList.toggle('archive',orig);
 $('modes').hidden=orig;$('now').textContent=orig?data.films[idx].title:'The Sirens';
 $('notice').hidden=true;$('wait').hidden=true;
 for(let b of document.querySelectorAll('#modes button'))b.setAttribute('aria-pressed',b.dataset.action===mode);
 $('filmControls').hidden=!film;$('boatControls').hidden=mode!=='play';$('buildControls').hidden=mode!=='build';
 $('modelMenu').hidden=mode!=='build';V.hidden=!film;canvas.hidden=film;chart.hidden=true;$('hud').hidden=mode!=='play';
 if(film){
  archive=idx;lastShot=-1;
  let f=data.films[idx];
  V.poster=orig?data.pics[f.poster]:cover;
  if(orig){
   V.crossOrigin='anonymous';let cc=document.createElement('track');cc.kind='captions';cc.label='English';cc.srclang='en';cc.src=link(f.vtt);V.append(cc)
  }else V.removeAttribute('crossorigin');
  if(orig)V.src=link(f.src);else detach=attachMovie(V);
  if(!orig){
   let cc=el('track');cc.kind='captions';cc.label='Sound descriptions';cc.srclang='en';cc.src='song.vtt';V.append(cc)
  }
  ext($('source'),'odyssey/watch/index.html#'+(orig?f.id:'OD-B12-S03'));
  V.play().catch(()=>{});videoInfo();trackSong();return
 }
 if(to==='play'){
  if(chartMode===undefined)chartMode=lightweight();
  resetGame()
 }else resetBuild();
 showChart();prepare(to)
}
function resize(){
 if(!R.open)return;
 if(!chart.hidden){
  if(!map)return;
  let r=Math.min(2,window.devicePixelRatio||1);map.resize(Math.round(chart.clientWidth*r),Math.round(chart.clientHeight*r));
  dirty=true;paint();return
 }
 if(!scene||canvas.hidden)return;
 let w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
 let ratio=Math.min(devicePixelRatio||1,Math.sqrt((mode==='play'?660000:1600000)/(w*h)));
 scene.size(Math.round(w*ratio),Math.round(h*ratio));dirty=true;
 if(!running)paint()
}
new ResizeObserver(resize).observe($('stage'));
const slider=$('tiller'),spread=$('spread');
function resetBuild(){
  $('modelGroup').value='all';build.group='all';spread.disabled=false;
  Object.assign(build,{yaw:.6,pitch:.39,zoom:50,spread:0});spread.value=0;invalidate()
 }
 $('modelGroup').onchange=e=>{
  build.group=e.target.value;build.zoom={all:50,hull:51,sail:46,crew:32,oars:46}[build.group];
  if(build.group==='oars'){build.pitch=1.06;build.yaw=.63}
  if(build.group==='sail'){build.yaw=1.04;build.pitch=.31}
  if(build.group==='crew'){build.yaw=-.39;build.pitch=.37}
  spread.disabled=build.group!=='all';invalidate()
 };
function invalidate(){dirty=true;if(!timer)timer=requestAnimationFrame(()=>{timer=0;paint()})}
function zoom(f){build.zoom=Math.min(108,Math.max(17,build.zoom*f));invalidate()}
$('resetBuild').onclick=resetBuild;$('in').onclick=()=>zoom(.84);$('out').onclick=()=>zoom(1.19);
spread.oninput=()=>{build.spread=+spread.value/100;invalidate()};
canvas.onwheel=e=>{if(mode==='build'){e.preventDefault();zoom(Math.exp(e.deltaY*.001))}};
function readout(){
 $('stat').textContent=g.pass+' / 4   ·   '+('◆'.repeat(g.life))+'◇'.repeat(3-g.life);
 $('meter').firstChild.style.width=(100*keep((g.x+84)/177))+'%';
}
function panel(kicker,title,desc,action){
 $('eyebrow').textContent=kicker;$('result').textContent=title;$('how').textContent=desc;$('launch').textContent=action;$('inset').hidden=false;
}
function resetGame(){
 Object.assign(g,{x:-84,z:0,vz:0,turn:0,phase:controlAt(72)[2],voice:0,note:0,swell:0,songTime:72,life:3,pass:0,target:0,step:0,done:false,elapsed:0,impact:0,flash:0});
 slider.value=0;running=false;waves.pause();readout();$('pause').textContent='Start';
 panel('Book XII','Steer the galley','Drag left or right through four gold rings. The song pulls you toward the island. Miss a gate and lose a life.','Set out');invalidate()
}
let prev=0;
function begin(){
 if(g.done)resetGame();if(chart.hidden?!scene:!map)return;waves.currentTime=g.elapsed===0?0:g.songTime-72;waves.play().catch(()=>{});
 cancelAnimationFrame(timer);$('inset').hidden=true;running=true;$('pause').textContent='Pause';prev=performance.now();(chart.hidden?canvas:chart).focus({preventScroll:true});timer=requestAnimationFrame(tick)
}
function pause(){
 if(!running)return;running=false;waves.pause();keys.clear();$('pause').textContent='Resume';
 panel('Book XII','Oars up','Your position is saved for this crossing.','Resume')
}
$('reset').onclick=resetGame;$('launch').onclick=begin;$('pause').onclick=()=>running?pause():begin();
function step(dt){
 g.elapsed+=dt;
 let v=keys.has('ArrowLeft')||keys.has('a')?-1:keys.has('ArrowRight')||keys.has('d')?1:0;
 if(v){g.target=Math.max(-1,Math.min(1,g.target+v*dt*1.28));slider.value=g.target*100}
 // Follow the audio clock even when a slow phone misses animation frames.
 const clockTime=waves.readyState>=2&&!waves.paused?waves.currentTime:g.elapsed;
 const sample=controlAt(72+clockTime);
 g.voice=sample[0];g.note=sample[1];g.swell=sample[3];
 g.songTime=72+clockTime;
 let pull=(2.85+2.35*g.swell)*Math.exp(-Math.pow((g.x+3)/26,2));
 let acc=7.8*(g.target*14-pull-g.z)-5.1*g.vz;
 g.vz+=acc*dt;g.z+=g.vz*dt;g.turn=Math.max(-.43,Math.min(.43,g.vz*.04));
 g.flash=Math.max(0,g.flash-dt);g.impact=Math.max(0,g.impact-dt);g.x+=dt*(8.4-3*g.impact);g.phase=sample[2];
 if(g.step<4&&g.x+16>=gates[g.step][0]){
  let gap=Math.abs(g.z+Math.sin(g.turn)*14-gates[g.step][1]);
  if(gap<5.8){g.pass++;g.flash=.31}else{g.life--;g.impact=1}
  g.step++
 }
 if(g.life<=0||g.x>=93){
  g.done=true;running=false;waves.pause();let win=g.life>0;
  panel(g.pass+' of 4 gates',win?'Open water':'On the rocks',win?g.pass===4?'Four clean passes. Nobody broke the stroke.':'You made it past the island. Can you clear all four?':'Lead the bow into each ring. Correct for the pull near the island.','Sail again');$('pause').textContent='Again'
 }
}
function tick(t){
 timer=0;if(!running||mode!=='play')return;let d=Math.min(.11,(t-prev)/1000);prev=t;
 while(d>0&&running){let dt=Math.min(1/60,d);step(dt);d-=dt}
 readout();dirty=true;paint();if(running)timer=requestAnimationFrame(tick)
}
function paint(){
 if(!dirty||!R.open)return;
 if(!chart.hidden&&mode==='play'){if(map&&g.elapsed!==undefined)map.draw(g);dirty=false;return}
 if(!scene||canvas.hidden)return;
 dirty=false;
 if(mode==='build')scene.frame(0,'build',build);
 if(mode==='play')scene.frame(g.elapsed+2.65,'play',g)
}
slider.oninput=()=>{g.target=+slider.value/100;if(!running&&!g.done)begin()};
function steer(e){
 let box=e.currentTarget.getBoundingClientRect();g.target=2*keep((e.clientX-box.x)/box.width)-1;slider.value=g.target*100
}
const distance=()=>{let [a,b]=[...pts.values()];return Math.hypot(a.x-b.x,a.y-b.y)};
canvas.onpointerdown=e=>{
 e.currentTarget.setPointerCapture(e.pointerId);pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(mode==='play'&&running)steer(e)
};
canvas.onpointermove=e=>{
 let a=pts.get(e.pointerId);if(!a)return;
 if(mode==='play'){if(running)steer(e);return}
 let old=pts.size===2?distance():0;
 let next={x:e.clientX,y:e.clientY};pts.set(e.pointerId,next);
 if(pts.size===2){zoom(Math.max(old,5)/Math.max(distance(),5));return}
 build.yaw-=(next.x-a.x)*.008;build.pitch=Math.min(1.4,Math.max(-.46,build.pitch+(next.y-a.y)*.007));invalidate()
};
canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=e=>pts.delete(e.pointerId);
for(let a of ['onpointerdown','onpointermove','onpointerup','onpointercancel','onlostpointercapture'])chart[a]=canvas[a];
window.addEventListener('keydown',e=>{
 if(!R.open){if(e.key==='Escape'&&!$('query').hidden)$('unfind').click();if(e.key==='/'&&e.target.tagName!=='INPUT'){e.preventDefault();$('find').click()}return}
 if(['INPUT','SELECT'].includes(e.target.tagName))return;
 if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();if(mode==='play')$('pause').click();else if(!V.hidden)V.paused?V.play():V.pause();return}
 if(mode==='play'){if(['ArrowLeft','ArrowRight'].includes(e.key))e.preventDefault();keys.add(e.key)}
 if(mode==='build'&&/^Arrow/.test(e.key)){build.yaw+=e.key==='ArrowLeft'?-.15:e.key==='ArrowRight'?.15:0;build.pitch=Math.max(-.46,Math.min(1.4,build.pitch+(e.key==='ArrowUp'?.1:e.key==='ArrowDown'?-.1:0)));invalidate()}
});
window.addEventListener('keyup',e=>keys.delete(e.key));window.addEventListener('blur',()=>{keys.clear();if(mode==='play')pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){V.pause();if(mode==='play')pause()}});
document.body.classList.remove('pending');
if(location.hash==='#watch')open('film');
}
