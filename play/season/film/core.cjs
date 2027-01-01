/* opens the real page with nobody watching, winds one episode to any moment and hands back the picture, words and cards and all */
const {chromium}=require('playwright'),path=require('path');
module.exports=async({n,W,H,fine=1,bare=false,page='live.html',q=.95,wait=false})=>{
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']}),p=await b.newPage({viewport:{width:W,height:H}});
 p.on('pageerror',e=>console.log('PAGE',n,e.message.slice(0,200)));p.on('console',m=>m.type()==='error'&&console.log('LOG',n,m.text().slice(0,200)));
 /* the same dice every time, so any stretch can be drawn on its own and still join up */
 await p.addInitScript(`window.FINE=${fine};{let s=${n*7919+11};Math.random=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}`);
 await p.goto('file://'+path.join(__dirname,'..',page)+'#bench');
 await p.waitForFunction(()=>window.__c&&window.SHOW&&document.documentElement.classList.contains('bench'),null,{timeout:90000});
 const len=await p.evaluate(async([n,W,H,bare,wait])=>{const c=__c,S=SHOW;c.hold=true;await Promise.all([...document.fonts].map(f=>f.load().catch(()=>0)));S.bare=bare;await new Promise(r=>{const s=document.createElement('script');s.src='v'+String(n).padStart(2,'0')+'.js';s.onload=s.onerror=r;document.head.appendChild(s)});S.VO=VO[n];{let s=n*7919+11;Math.random=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
  const cv=document.createElement('canvas'),ov=document.createElement('canvas');cv.width=ov.width=W;cv.height=ov.height=H;const x=cv.getContext('2d'),o=ov.getContext('2d'),gl=document.getElementById('gl');
  const F=window.FILM={f:0,on:true,cv,go(){if(!S.gen){F.on=false;return}S.sim(1/24);F.f++;if(!S.gen)F.on=false},
   /* draw the people and not the room: a pose is reached through the drawings before it, so a frame that is jumped to needs them too */
   warm(){const r=c.gl.render;c.gl.render=()=>{};try{c.draw()}finally{c.gl.render=r}},
   /* what the camera and the people are doing, to tell a held drawing from a moving one */
   draw(){c.draw();x.drawImage(gl,0,0,W,H);S.over(o,W,H);x.drawImage(ov,0,0)},
   async pic(q,type='image/jpeg'){const b=await new Promise(r=>cv.toBlob(r,type,q)),a=new Uint8Array(await b.arrayBuffer());let z='';for(let i=0;i<a.length;i+=32768)z+=String.fromCharCode.apply(null,a.subarray(i,i+32768));return btoa(z)}};
  if(!wait)S.play(EPS.find(e=>e.n===n));return SEASON.len[n]||66},[n,W,H,bare,wait]);
 /* go on to frame f */
 const to=f=>p.evaluate(f=>{while(FILM.f<f&&FILM.on){FILM.go();if(FILM.f>f-36&&FILM.f<f)FILM.warm()}return[FILM.f,FILM.on]},f),pic=async()=>Buffer.from(await p.evaluate(async q=>{FILM.draw();return FILM.pic(q)},q),'base64');
 return{b,p,len,to,pic}};
