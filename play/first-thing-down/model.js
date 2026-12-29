/* The first thing down: the room, the things in it, and what a person does with full hands. No drawing here, so it can be tested alone.
   Room in feet, things in inches. Every run is a list of frames: one frame for one thing that happened, with the whole inventory after it. */
(function(root){
'use strict';
const R=typeof module!=='undefined'?require('../front-room/rooms.js'):root.ROOMS,I=1/12,C=.25,GX=56,GY=2.5,NX=65,NY=57,cp=o=>JSON.parse(JSON.stringify(o));
Object.assign(R.P,{leaf:{n:'Folding leaf',w:3.04,d:2.04,h:2.62},pocket:{n:'Pocket by the door',w:1.25,d:1.42,h:3}});
/* where the furniture stands. The table is the closet door on two white cases, from the Long Bench idea */
const LAYOUT={doorTable:[65.6,8.9,0],desk:[58.85,10,90],dark:[60.35,10,270],oak:[67.3,6.7,180],c3:[70.95,11.2,270],arm:[70.35,6.3,270],octo:[70.85,8.8,270],low:[64.7,3.45,180],tallA:[70.05,3.46,180],tallB:[58.5,3.45,180],file:[61.6,3.75,180],ficus:[67.5,3.6,0],lamp:[71.1,4.55,0]};
const NAME={doorTable:'middle table',desk:'desk',oak:'oak chair',dark:'desk chair',c3:'small bench',arm:'armchair',octo:'side table',low:'plant shelf',shelf:'built-in shelf',closet:'closet',floor:'floor by the door',floor2:'floor behind the table',hall:'hall outside',pocket:'door pocket',slot:'letter slot',leaf:'folding leaf',tube:'roll by the shelves',dock:'rails under the table',hand:'hand'};
/* w along x, d along y, h high, in inches. flat: something can sit on it. sheet: can lie over small loose things. src says how we know */
const THINGS={
 shutter:{n:'Shutter in pieces',w:22,d:18,h:1.5,fixed:1,proj:'Camera repair',next:'tomorrow morning',src:'SIMULATED',parts:[['Shutter body',-6,2,5],['Blade ring',3,4,4],['Two springs',7,-3,1.5],['Four screws',-1,-5,1.6],['Fine screwdriver',2,-1,6],['Smallest washer',9,5,.4]]},
 papers:{n:'Desk pile',w:24,d:50,h:3,fixed:1,cover:1,proj:'Unknown',next:'unknown',src:'OBSERVED'},
 cutter:{n:'Cutting mat and trimmer',w:14,d:22,h:3,fixed:1,proj:'Making',next:'unknown',src:'OBSERVED'},
 plants:{n:'Three plants',w:38,d:9,h:16,fixed:1,proj:'Plants',next:'watering',src:'OBSERVED'},
 octop:{n:'Plant and cup',w:12,d:14,h:12,fixed:1,proj:'Plants',next:'watering',src:'OBSERVED'},
 books:{n:'Books on the shelf',w:9,d:48,h:11,fixed:1,proj:'Books',next:'unknown',src:'OBSERVED'},
 draw:{n:'Drawing',w:36,d:24,h:.05,flat:1,sheet:1,proj:'Drawing',next:'next evening',src:'SIMULATED'},
 parcel:{n:'Parcel',w:16,d:12,h:8,flat:1,proj:'Delivery',next:'when there is time',home:'closet',src:'SIMULATED'},
 mail:{n:'Monday mail',w:10,d:7,h:.6,sheet:1,flat:1,proj:'Letters',next:'this week',home:'shelf',src:'SIMULATED'},
 bag:{n:'Tote bag',w:15,d:9,h:12,proj:'Shopping',next:'tonight',home:'closet',src:'SIMULATED'},
 mail2:{n:'Tuesday mail',w:10,d:7,h:.6,sheet:1,flat:1,proj:'Letters',next:'this week',home:'shelf',src:'SIMULATED'},
 box:{n:'Big box',w:24,d:18,h:14,flat:1,two:1,proj:'Delivery',next:'weekend',home:'closet',src:'SIMULATED'},
 lamp2:{n:'Lamp to mend',w:18,d:14,h:9,proj:'Second repair',next:'weekend',src:'SIMULATED'},
 cable:{n:'Borrowed cable',w:8,d:8,h:1.5,sheet:1,proj:'Give back',next:'Friday',src:'SIMULATED'},
 parcel2:{n:'Second parcel',w:16,d:12,h:8,flat:1,proj:'Delivery',next:'when there is time',home:'closet',src:'SIMULATED'},
 mail3:{n:'Saturday mail',w:10,d:7,h:.6,sheet:1,flat:1,proj:'Letters',next:'this week',home:'shelf',src:'SIMULATED'}};
const SHEET=[36,24];
/* what the person cares about. Units are steps. All ASSUMED, so there is more than one */
const POLICY={easy:{n:'Quickest now',step:1,act:1.5,bend:1.5,cover:.6,hide:0,next:0},remind:{n:'Keep it in sight',step:1,act:1.5,bend:1.5,cover:3,hide:5,next:0},later:{n:'Easy to find later',step:.6,act:1,bend:1,cover:5,hide:2,next:.5}};
const OPTIONS={none:{n:'Leave it alone',s:'The table as it is'},pocket:{n:'Door pocket',s:'A shelf and letter slot between the door and the bookshelves'},board:{n:'Lift-out board',s:'The repair sits on a board that slides under the table'},leaf:{n:'Folding leaf',s:'Extra table that folds down when it is empty'}};

/* ---------- supports ---------- */
const box4=(s,p)=>{const q=R.quad(s,p);return[Math.min(...q.map(v=>v[0])),Math.min(...q.map(v=>v[1])),Math.max(...q.map(v=>v[0])),Math.max(...q.map(v=>v[1]))]};
const leafAt=p=>{const t=p.doorTable;return[...R.at(t,-.7,2.27),t[2]]};
function supports(W){const p=W.p,o=[],add=(id,r,z,x={})=>o.push({id,n:NAME[id],r,z,...x}),shr=(r,m)=>[r[0]+m,r[1]+m,r[2]-m,r[3]-m];
 if(W.opt==='pocket'){add('pocket',[56.74,6.12,58.17,7.38],3,{see:1});add('slot',[56.74,6.12,57.15,7.38],4.1,{see:1,slot:5,only:'sheet'})}
 add('doorTable',box4(R.P.doorTable,p.doorTable),2.62,{see:1});if(W.opt==='leaf'&&W.leaf)add('leaf',box4(R.P.leaf,leafAt(p)),2.62,{see:1});
 add('desk',box4(R.P.desk,p.desk),2.55,{see:1});add('c3',box4(R.P.c1,p.c3),2.51,{see:1});add('octo',box4(R.P.octo,p.octo),2.1,{see:1});add('low',box4(R.P.low,p.low),2.8,{see:1});
 add('oak',shr(box4(R.P.oak,p.oak),.06),1.5,{see:1,seat:1});add('arm',shr(box4(R.P.arm,p.arm),.28),1.45,{see:1,seat:1});
 add('shelf',[56.75,7.45,57.62,12.75],2.6,{see:1});add('floor',[59.2,4.15,61.1,6],0,{see:1,floor:1});
 add('floor2',[66.1,10.7,69.3,13.5],0,{see:1,floor:1});add('closet',[61.4,14.1,64.1,15.9],3.4,{closed:1,reach:[61.4,13.0,65.6,13.7]});
 if(W.opt==='board')add('dock',shr(box4(R.P.doorTable,p.doorTable),.3),1.7,{dock:1});return o}
const dims=(id,r)=>{const t=THINGS[id];return r%180?[t.d*I,t.w*I]:[t.w*I,t.d*I]},rectOf=it=>{const[w,d]=dims(it.id,it.r);return[it.x-w/2,it.y-d/2,it.x+w/2,it.y+d/2]},hits=(a,b,g=.02)=>a[0]<b[2]-g&&a[2]>b[0]+g&&a[1]<b[3]-g&&a[3]>b[1]+g;
const base=i=>i.id!=='draw'&&(!i.over||i.over==='draw');
const on=(W,s)=>Object.values(W.items).filter(i=>i.sup===s),above=(W,id)=>Object.values(W.items).filter(i=>i.over===id).flatMap(i=>[i,...above(W,i.id)]);

/* ---------- walking ---------- */
function walk(W,from){const p={...W.p};if(W.opt==='leaf'&&W.leaf)p.leaf=leafAt(W.p);if(W.opt==='pocket')p.pocket=[57.46,6.75,90];const f=R.field(p);const slow=new Uint8Array(NX*NY);for(const it of[...on(W,'floor'),...on(W,'floor2')]){const r=rectOf(it);for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const x=GX+(i+.5)*C,y=GY+(j+.5)*C;if(x>r[0]-.6&&x<r[2]+.6&&y>r[1]-.6&&y<r[3]+.6)slow[j*NX+i]=1}}
 const s=R.near(f,from,2.5),D=new Float64Array(NX*NY).fill(1e9),V=new Int32Array(NX*NY).fill(-1);if(s<0)return{f,D,V,s};D[s]=0;const B=[[s]];for(let k=0;k<B.length;k++){const q=B[k];if(!q)continue;for(const c of q){const d=D[c];if((d*8|0)<k)continue;const x=c%NX,y=c/NX|0;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){if(!a&&!b)continue;const X=x+a,Y=y+b;if(X<0||Y<0||X>=NX||Y>=NY)continue;const n=Y*NX+X;if(f[n]<.65)continue;const v=d+Math.hypot(a,b)*C*(slow[n]?3:1);if(v<D[n]-1e-9){D[n]=v;V[n]=c;const z=v*8|0;(B[z]||(B[z]=[])).push(n)}}}}return{f,D,V,s}}
const cell=c=>[GX+(c%NX+.5)*C,GY+((c/NX|0)+.5)*C],trail=(w,c)=>{const o=[];while(c>=0){o.push(cell(c));c=w.V[c]}return o.reverse()};
/* standing spots from which a rectangle can be reached */
function stands(w,r,max=1.5){const o=[];for(let c=0;c<NX*NY;c++){if(w.D[c]>1e8)continue;const[x,y]=cell(c),dx=Math.max(r[0]-x,0,x-r[2]),dy=Math.max(r[1]-y,0,y-r[3]),d=Math.hypot(dx,dy);if(d<=max)o.push([c,x,y,w.D[c]])}return o}
const REACH=2.35;

/* ---------- choosing a place to put something ---------- */
/* every support is asked. ctx: {free: is the other hand free, rush, ban:[supports], ask: item is being tidied} */
function options(W,id,from,pol,ctx={}){const t=THINGS[id],P=POLICY[pol],w=walk(W,from),out=[];
 for(const s of supports(W)){if((ctx.ban||[]).includes(s.id))continue;const no=(why,k)=>out.push({s:s.id,n:s.n,no:why,k});
  if(s.dock)continue;
  if(s.closed&&!ctx.free){no('Needs a free hand to pull the curtain','hand');continue}if(s.only&&!t[s.only]){no('Only letters go in there','fit');continue}
  const sw=(s.r[2]-s.r[0]),sd=(s.r[3]-s.r[1]);if(![[t.w,t.d],[t.d,t.w]].some(([a,b])=>a*I<=sw+.01&&b*I<=sd+.01)){const a=Math.min(sw,sd)*12;no(`Too small. It is ${Math.floor(a+.05)} in deep and this needs ${Math.min(t.w,t.d)} in`,'size');continue}
  const here=on(W,s.id),st=stands(w,s.reach||s.r);if(!st.length){no('No way to get close enough','reach');continue}
  if(s.slot){if(here.length>=s.slot){no('Full','full');continue}const b=st.reduce((a,c)=>c[3]<a[3]?c:a);out.push(mk(s,b,57,6.75,90,null,0));continue}
  let best=null;const tryAt=(x,y,r,over,cover)=>{let q=null;for(const c of st){const h=s.closed?0:Math.hypot(c[1]-x,c[2]-y);if(h>REACH)continue;const v=c[3]+h*.6;if(!q||v<q[0])q=[v,c]}if(!q)return;const m=mk(s,q[1],x,y,r,over,cover,q[0]);if(!best||m.cost<best.cost-1e-9)best=m};
  for(const r of[0,90]){const[a,b]=dims(id,r);if(a>sw+.01||b>sd+.01)continue;const nx=Math.max(1,Math.ceil((sw-a)*6)),ny=Math.max(1,Math.ceil((sd-b)*6));for(let i=0;i<=nx;i++)for(let j=0;j<=ny;j++){const x=s.r[0]+a/2+(sw-a)*i/nx,y=s.r[1]+b/2+(sd-b)*j/ny,q=[x-a/2,y-b/2,x+a/2,y+b/2];if(here.some(h=>base(h)&&hits(q,rectOf(h),.01)))continue;const dr=here.find(h=>h.id==='draw'&&hits(q,rectOf(h),.01));if(dr&&ctx.nostack)continue;tryAt(x,y,r,dr?'draw':null,dr?.5:0)}}
  /* or on top of something */
  if(!ctx.nostack)for(const h of here){if(h.id==='draw')continue;const b=THINGS[h.id];if(above(W,h.id).some(k=>k.over===h.id))continue;if(b.flat&&(t.sheet||t.w*t.d<=b.w*b.d))tryAt(h.x,h.y,h.r,h.id,t.sheet&&b.sheet?.3:.4);else if(t.sheet&&(b.cover||b.parts)){if(b.parts)tryAt(h.x+.5,h.y+.2,0,h.id,1);else tryAt(h.x,h.y,0,h.id,1)}}
  if(best)out.push(best);else no(here.length?`No clear patch. ${THINGS[here[0].id].n} ${here[0].id==='plants'?'are':'is'} in the way`:'Out of reach',here.length?'full':'reach')}
 function mk(s,c,x,y,r,over,cover,far){const acts=1+(s.closed?1:0),bend=s.floor?1:s.seat?.35:0,steps=(far===undefined?c[3]:far)/2.5,rush=ctx.rush?1.5:1,home=t.home===s.id;const cost=P.step*steps*rush+P.act*acts+P.bend*bend+P.cover*cover+P.hide*(s.see?0:1)+P.next*(home?-3:0)+(s.seat&&ctx.calm?.5:0);return{s:s.id,n:s.n,x,y,r,over,cost,steps,acts,bend,cover,cell:c[0]}}
 out.sort((a,b)=>(a.no?1e6:a.cost)-(b.no?1e6:b.cost)||(a.s<b.s?-1:1));return{list:out,w}}

/* ---------- a run ---------- */
const START={shutter:['doorTable',18.5,1,0],papers:['desk',0,0,0],cutter:['c3',0,0,0],plants:['low',0,0,0],octop:['octo',0,0,0],books:['shelf',0,-5,0]};
/* d day, h time of day. The same demands arrive in every version of the room */
const SCRIPT=[{d:1,h:'6 pm',k:'enter',a:['parcel','mail'],key:'in1'},{d:1,h:'6 pm',k:'ring',key:'ring'},{d:1,h:'8 pm',k:'draw',key:'draw1'},{d:1,h:'10 pm',k:'tidy',skip:1,key:'night1'},
 {d:2,h:'8 am',k:'washer',key:'washer'},{d:2,h:'3 pm',k:'seat',key:'seat2'},{d:2,h:'6 pm',k:'enter',a:['bag','mail2'],key:'in2'},{d:2,h:'6 pm',k:'drop',key:'drop2'},{d:2,h:'10 pm',k:'tidy',key:'night2'},
 {d:3,h:'6 pm',k:'enter',a:['box'],key:'in3'},{d:3,h:'6 pm',k:'drop',key:'drop3'},{d:3,h:'8 pm',k:'draw',key:'draw3'},{d:3,h:'10 pm',k:'tidy',miss:1,key:'night3'},
 {d:4,h:'5 pm',k:'enter',a:['lamp2','cable'],key:'in4'},{d:4,h:'5 pm',k:'work',a:'lamp2',key:'work4'},{d:4,h:'5 pm',k:'drop',key:'drop4'},{d:4,h:'10 pm',k:'tidy',key:'night4'},
 {d:5,h:'9 am',k:'fetch',a:'cable',key:'cable'},{d:5,h:'3 pm',k:'seat',key:'seat5'},{d:6,h:'6 pm',k:'enter',a:['parcel2','mail3'],key:'in6'},{d:6,h:'6 pm',k:'ring',key:'ring6'},{d:6,h:'8 pm',k:'draw',key:'draw6'},{d:6,h:'10 pm',k:'tidy',key:'night6'},
 {d:7,h:'11 am',k:'finish',key:'finish'}];
const DOOR=[59.1,4.9],RING=[60.5,6.35];
function world(cfg){const W={p:cp({...LAYOUT,...(cfg.p||{})}),opt:cfg.opt||'none',leaf:false,docked:false,items:{},hands:{L:null,R:null},me:DOOR.slice(),out:[]};const S=supports(W);for(const id in START){const[s,x,y,r]=START[id],q=S.find(v=>v.id===s).r,turn=W.p[s]?((W.p[s][2]-LAYOUT[s][2])%360+360)%360:0,a=turn*Math.PI/180;W.items[id]={id,sup:s,x:(q[0]+q[2])/2+(x*Math.cos(a)-y*Math.sin(a))*I,y:(q[1]+q[3])/2+(x*Math.sin(a)+y*Math.cos(a))*I,r:(r+turn)%180,over:null,born:0,n:1}}W.items.draw={id:'draw',sup:'tube',x:57.45,y:13.25,r:0,over:null,born:0,n:1};return W}
const low=s=>/^[MTS]\w+day/.test(s)?s:s[0].toLowerCase()+s.slice(1),the=id=>/^[MTS]\w+day/.test(THINGS[id].n)?THINGS[id].n.replace(' mail',"'s mail"):'the '+low(THINGS[id].n),A=n=>n[0].toUpperCase()+n.slice(1),st=n=>{const k=Math.max(1,Math.round(n));return k===1?'one step':k+' steps'};
function run(cfg={}){const pol=cfg.policy||'easy',W=world(cfg),F=[],M={draw:[0,0],seat:[0,0],moves:0,lifts:0,tidy:0,fail:[]};let ev=null,n=0,path=null,days=0;
 const say=(k,text,x={})=>{F.push({k,text,d:ev?ev.d:1,h:ev?ev.h:'6 pm',key:(ev?ev.key:'start')+'.'+(n++),ev:ev?ev.key:'start',me:W.me.slice(),path,hands:{...W.hands},items:cp(W.items),out:W.out.slice(),leaf:W.leaf,docked:W.docked,m:cp({draw:M.draw,seat:M.seat,moves:M.moves,lifts:M.lifts,tidy:M.tidy}),...x});path=null};
 const go=(w,c)=>{path=trail(w,c);W.me=cell(c)},free=()=>!W.hands.L||!W.hands.R,held=()=>[W.hands.R,W.hands.L].filter(Boolean).filter((v,i,a)=>a.indexOf(v)===i),drop=id=>{for(const h of['L','R'])if(W.hands[h]===id)W.hands[h]=null};
 const why=(b,l)=>{const alt=l.find(o=>!o.no&&o.s!==b.s),no=l.find(o=>o.no);return{pick:b,list:l.slice(0,12).map(({s,n,no,cost,steps,acts,bend,cover,x,y,r})=>({s,n,no,cost,steps,acts,bend,cover,x,y,r})),alt,no}};
 /* put one thing down and remember what else was possible */
 const put=(id,ctx={},verb)=>{const o=options(W,id,W.me,pol,{free:Object.values(W.hands).some(v=>!v),...ctx}),b=o.list[0];if(!b||b.no){if(ctx.keep||!W.hands.L&&!W.hands.R){say('stuck',`Nowhere else in the room will take ${the(id)}.`,{item:id,at:W.items[id]&&W.items[id].sup,why:why(b||{},o.list),ok:0});return null}drop(id);W.items[id]={id,sup:'hall',x:58.4,y:17,r:0,over:null,born:ev.d,n:F.length,from:'hand'};say('put',`Nowhere in the room will take ${the(id)}. It is left in the hall outside.`,{item:id,at:'hall',why:why(b||{},o.list),ok:0});return null}go(o.w,b.cell);const from=W.items[id]?W.items[id].sup:'hand',kids=above(W,id);drop(id);const old=W.items[id];W.items[id]={id,sup:b.s,x:b.x,y:b.y,r:b.r,over:b.over||null,born:old?old.born:ev.d,n:F.length,from};for(const k of kids){k.sup=b.s;k.x=b.x;k.y=b.y;k.r=b.r}
  const y=why(b,o.list),on=b.over?`on top of ${the(b.over)}`:`${/slot|closet|pocket/.test(b.s)?'in':'on'} the ${b.n}`;say('put',(verb?verb(on,b):`${A(the(id))} goes ${on}, ${st(b.steps)} away.`)+(y.alt&&!ctx.quiet?` Next best was the ${y.alt.n}.`:''),{item:id,why:y,at:b.s});return b};
 const lift=(id,ban,verb)=>{const it=W.items[id];if(it.sup==='hall'){M.moves++;return put(id,{ban,quiet:1,calm:1,free:true,keep:1},verb)}const w=walk(W,W.me),S=supports(W).find(s=>s.id===it.sup),q=(S.reach||S.dock)?stands(w,S.reach||S.r):stands(w,rectOf(it),2.2),c=q.sort((a,b)=>a[3]-b[3])[0];if(c)go(w,c[0]);M.moves++;const b=put(id,{ban,quiet:1,calm:1,free:true,keep:1},verb);return b};
 /* can this shape lie flat, and what is in the way. Returns the cheapest spot */
 const flat=(tab)=>{const w=walk(W,W.me);let best=null;const S=supports(W).filter(s=>['doorTable','leaf','desk'].includes(s.id));if(W.opt==='leaf'&&!W.leaf){const r=box4(R.P.leaf,leafAt(W.p));S.push({id:'leaf',n:'folding leaf',r,open:1})}
  for(const s of S)for(const[a,b]of[SHEET,[SHEET[1],SHEET[0]]]){const aw=a*I,bw=b*I,sw=s.r[2]-s.r[0],sd=s.r[3]-s.r[1];if(aw>sw+.01||bw>sd+.01)continue;const L=on(W,s.id).filter(base),N=Math.ceil((sw-aw)*12)||1;for(let i=0;i<=N;i++)for(const j of[0,.5,1]){const x=s.r[0]+(sw-aw)*i/N,y=s.r[1]+(sd-bw)*j,q=[x,y,x+aw,y+bw],B=L.filter(h=>hits(q,rectOf(h),.01));let cost=s.open?.5:0,no=0;for(const h of B){if(THINGS[h.id].fixed){if(h.id==='shutter'&&W.opt==='board')cost+=1;else no=1}else cost+=1}if(no&&!(best===null))continue;const v=(no?100:0)+cost+.001*(i+j*3);if(!best||v<best.v){if(!no&&!stands(w,q,1.2).length)continue;best={v,q,s:s.id,n:s.n,B:B.map(h=>h.id),open:s.open,no}}}}return best};
 const draw=()=>{M.draw[1]++;const dr=W.items.draw,up=above(W,'draw').filter(k=>k.over==='draw');
  if(dr.sup!=='tube'){const w=walk(W,W.me),c=stands(w,rectOf(dr),1.3).sort((a,b)=>a[3]-b[3])[0];if(c)go(w,c[0]);if(!up.length){M.draw[0]++;return say('fit',`The drawing is still out on the ${NAME[dr.sup]}, with nothing on it. Work starts straight away.`,{ok:1,at:dr.sup})}M.fail.push(ev.key);say('fit',`The drawing is still out on the ${NAME[dr.sup]}, under ${up.map(k=>the(k.id)).join(' and ')}.`,{ok:0,block:up.map(k=>k.id),at:dr.sup});for(const k of up)if(!lift(k.id,[dr.sup],on=>`${A(the(k.id))} gets moved ${on.replace(/^(on|in) the/,'$1to the')}.`))return say('stop',`${A(the(k.id))} cannot be moved, so there is no drawing tonight.`,{ok:0,at:dr.sup});return say('fit','Now the drawing is clear.',{ok:1,late:1,at:dr.sup})}
  const f=flat(),lay=()=>{const q=f.q;Object.assign(dr,{sup:f.s,x:(q[0]+q[2])/2,y:(q[1]+q[3])/2,r:q[2]-q[0]>q[3]-q[1]?0:90,n:F.length,from:'tube',born:ev.d})};const ob=f.B.filter(id=>!(id==='shutter'&&W.opt!=='board'&&!f.no));
  if(!f.no&&!f.B.length){if(f.open){W.leaf=true;const w=walk(W,W.me),c=stands(w,f.q,1.4).sort((a,b)=>a[3]-b[3])[0];if(c)go(w,c[0]);M.moves++;say('open','The leaf swings up. One hand is enough.',{at:'leaf'})}else{const w=walk(W,W.me),c=stands(w,f.q,1.2).sort((a,b)=>a[3]-b[3])[0];if(c)go(w,c[0])}M.draw[0]++;lay();say('fit',f.open?'The drawing lies flat on the leaf. Nothing on the table had to move.':`The drawing lies flat on the ${f.n}. Work starts straight away.`,{sheet:f.q,ok:1,at:f.s});return}
  {const w=walk(W,W.me),c=stands(w,f.q,1.6).sort((a,b)=>a[3]-b[3])[0];if(c)go(w,c[0])}
  M.fail.push(ev.key);say('fit',`The drawing will not lie flat. ${A(the((f.B.find(x=>x!=='shutter')||f.B[0])))} is in the way.`,{sheet:f.q,ok:0,block:f.B,at:f.s});if(f.no){say('stop','Nothing else can be moved without breaking up the repair. No drawing tonight.',{});return}
  if(f.open){W.leaf=true;M.moves++;say('open','The leaf swings up.',{at:'leaf'})}
  for(const id of f.B){if(id==='shutter'){dock(1);continue}if(!lift(id,[f.s],(on)=>`${A(the(id))} gets moved ${on.replace(/^(on|in) the/,'$1to the')} to make room.`)){say('stop',`${A(the(id))} cannot be moved, so there is no drawing tonight.`,{ok:0,at:f.s});return}}
  lay();say('fit','Now the drawing lies flat.',{sheet:f.q,ok:1,late:1,at:f.s})};
 const dock=inn=>{const it=W.items.shutter;if(!inn){const h=world(cfg).items.shutter,dr=W.items.draw,q=[h.x-22*I/2-.05,h.y-18*I/2-.05,h.x+22*I/2+.05,h.y+18*I/2+.05];for(const k of on(W,'doorTable').filter(k=>k.id!=='draw'&&base(k)&&hits(q,rectOf(k),.01)))lift(k.id,['doorTable'],on=>`${A(the(k.id))} is where the board goes, so it moves ${on}.`);if(dr.sup==='doorTable'&&hits(q,rectOf(dr),.01)){for(const k of above(W,'draw').filter(k=>k.over==='draw'))lift(k.id,['doorTable'],on=>`${A(the(k.id))} comes off the drawing and goes ${on}.`);Object.assign(dr,{sup:'tube',x:57.45,y:13.25,r:0,from:'doorTable',n:F.length});M.moves++;say('roll','The drawing is where the board goes, so it gets rolled up first.',{item:'draw',at:'tube'})}}W.docked=!!inn;const s=supports(W).find(v=>v.id===(inn?'dock':'doorTable')).r;it.sup=inn?'dock':'doorTable';if(!inn){const w=world(cfg).items.shutter;it.x=w.x;it.y=w.y}else{it.x=(s[0]+s[2])/2;it.y=(s[1]+s[3])/2}for(const k of above(W,'shutter')){k.sup=it.sup;k.x=it.x;k.y=it.y}M.moves++;say('dock',inn?'Both hands lift the board. The whole repair slides under the table in one piece.':'The board slides back out.',{at:'dock',item:'shutter'})};
 const seat=()=>{M.seat[1]++;const s=['oak'].map(id=>on(W,id))[0],w=walk(W,W.me),S=supports(W).find(v=>v.id==='oak'),c=stands(w,S.r).sort((a,b)=>a[3]-b[3])[0];if(c)go(w,c[0]);if(!s.length){M.seat[0]++;say('seat','A visitor comes. The oak chair is free, so they sit down.',{ok:1,at:'oak'});return}M.fail.push(ev.key);say('seat',`A visitor comes. ${A(the(s[0].id))} is on the oak chair.`,{ok:0,at:'oak',block:s.map(i=>i.id)});for(const i of s.filter(i=>!i.over))lift(i.id,['oak','arm'],on=>`${A(the(i.id))} goes ${on} so someone can sit.`)};
 const find=(id,part)=>{const it=W.items[id];if(!it)return;const w=walk(W,W.me),S=supports(W).find(v=>v.id===it.sup),c=stands(w,S.reach||S.r,S.reach?1.5:2).sort((a,b)=>Math.hypot(a[1]-it.x,a[2]-it.y)+a[3]*.05-Math.hypot(b[1]-it.x,b[2]-it.y)-b[3]*.05)[0];if(c)go(w,c[0]);const was=S.dock;if(was)dock(0);const up=above(W,id),nm=part?'the smallest washer':the(id);if(up.length){for(const u of up.reverse()){M.lifts++;say('bury',`${A(the(u.id))} is lying over ${part?'the repair':nm}. It has to be lifted first.`,{item:u.id,block:[u.id]});lift(u.id,[W.items[id].sup],on=>`${A(the(u.id))} goes ${on}.`)}}say('found',`Found ${nm}${up.length?', after moving '+(up.length===1?'one thing':up.length+' things'):was?' once the board was out':' straight away'}.`,{part,item:id,at:it.sup,ok:!up.length})};
 /* ten minutes: at most three things go back */
 const tidy=()=>{const S=['leaf','doorTable','oak','arm','floor','floor2','hall','pocket'],L=Object.values(W.items).filter(i=>THINGS[i.id].home&&S.includes(i.sup)&&base(i));let k=0;const all=['hall',...supports(W).map(s=>s.id)];for(const i of L.sort((a,b)=>(S.indexOf(a.sup)-S.indexOf(b.sup))||(a.id<b.id?-1:1))){for(const u of[i,...above(W,i.id)].reverse()){if(k>=3)break;k++;const h=THINGS[u.id].home;if(!h){lift(u.id,[i.sup],on=>`${A(the(u.id))} is in the way, so it goes ${on}.`);continue}const o=options(W,u.id,W.me,pol,{free:true,ban:all.filter(s=>s!==h)}).list[0];if(!o||o.no){say('full',`There is no room left ${h==='closet'?'in':'on'} the ${NAME[h]}. ${A(the(u.id))} stays where it is.`,{item:u.id,at:h,ok:0});continue}M.tidy++;M.moves--;lift(u.id,all.filter(s=>s!==h),on=>`Tidying. ${A(the(u.id))} goes ${on}.`)}}
  const dr=W.items.draw;if(dr.sup!=='tube'){const l=above(W,'draw');if(l.length)say('refuse',`The drawing cannot be rolled up. ${A(the(l[0].id))} is on it.`,{at:dr.sup,block:l.map(i=>i.id),ok:0});else{k++;const w=walk(W,W.me),c=stands(w,rectOf(dr),1.6).sort((a,b)=>a[3]-b[3])[0];if(c)go(w,c[0]);const from=dr.sup;Object.assign(dr,{sup:'tube',x:57.45,y:13.25,r:0,from,n:F.length});say('roll','The drawing gets rolled up and stood by the shelves.',{item:'draw',at:'tube'})}}
  if(W.leaf){const l=on(W,'leaf').sort((a,b)=>(b.over?1:0)-(a.over?1:0));if(l.length)say('refuse',`The leaf will not fold. ${A(the(l[0].id))} is still on it.`,{at:'leaf',block:l.map(i=>i.id),ok:0});else{W.leaf=false;say('open','The leaf is empty, so it folds down.',{at:'leaf'})}}if(!k)say('tidy','Ten minutes to tidy. Nothing needs putting back.')};
 say('start','A small camera shutter is in pieces on the middle table. It has to stay that way until it is mended.');
 for(const e of SCRIPT){ev=e;n=0;
  if(e.k==='enter'){W.me=DOOR.slice();e.a.forEach((id,i)=>{W.hands[i?'L':'R']=id;if(THINGS[id].two)W.hands.L=id});say('enter',`In through the front door with ${e.a.map(the).join(' and ')}. ${e.a.length>1||THINGS[e.a[0]].two?'Both hands are full.':''}`.trim());W.ent=(W.ent||[]).concat(e.a)}
  else if(e.k==='ring'){const w=walk(W,W.me),c=cfg.ring==='door'?w.s:R.near(w.f,RING);go(w,c);const id=W.hands.R,o=options(W,id,W.me,pol,{free:false,rush:1});say('ring',`The phone rings. ${A(the(id))} has to go somewhere, now.`,{hold:1,item:id,why:why(o.list[0],o.list)});put(id,{rush:1});const m=W.hands.L;if(m)put(m,{free:true},(on,b)=>`The call ends. ${A(the(m))} goes ${on}.`)}
  else if(e.k==='drop'){for(const id of held()){const w=walk(W,W.me);put(id,{})}}
  else if(e.k==='draw')draw();
  else if(e.k==='tidy'){if(e.skip){say('tidy','Too tired to tidy tonight. Everything stays where it is.',{skip:1})}else if(e.miss&&cfg.miss!==false){say('tidy','Nobody tidies tonight.',{skip:1})}else tidy();if(W.docked){}}
  else if(e.k==='washer'){W.me=DOOR.slice();say('need','Morning. The repair needs its smallest washer.');find('shutter',1)}
  else if(e.k==='fetch'){say('need','The borrowed cable has to go back today.');find(e.a);const id=e.a;if(W.items[id]){W.out.push(id);delete W.items[id];say('exit','The cable leaves with its owner.')}}
  else if(e.k==='seat')seat();
  else if(e.k==='work'){const id=e.a,o=options(W,id,W.me,pol,{ban:supports(W).map(s=>s.id).filter(s=>!['doorTable','leaf','desk','c3'].includes(s)),nostack:1}).list[0];if(o&&!o.no){put(id,{ban:supports(W).map(s=>s.id).filter(s=>!['doorTable','leaf','desk','c3'].includes(s)),nostack:1},(on)=>`A second repair starts ${on}.`)}else{say('nofit','No table is clear enough to start the second repair. It gets put down to wait.',{ok:0,item:id});M.fail.push(e.key);put(id,{})}}
  else if(e.k==='finish'){if(W.docked)dock(0);if(above(W,'shutter').length)find('shutter');W.out.push('shutter');delete W.items.shutter;say('exit','The shutter is mended and goes back in the camera.');say('end','That was one week.',{end:1})}}
 return{F,M,cfg,W}}
/* conservation: every thing that ever existed is on a support, in a hand, or recorded as gone */
function audit(f,entered){const all=new Set([...Object.keys(START),'draw',...entered]),seen=[...Object.keys(f.items),...Object.values(f.hands).filter(Boolean).filter((v,i,a)=>a.indexOf(v)===i),...f.out];return seen.length===all.size&&new Set(seen).size===all.size&&seen.every(i=>all.has(i))}
/* first frame where two weeks part ways */
const sig=f=>[f.ev,f.k,f.item||'',f.at||'',f.ok===undefined?'':f.ok,f.late||''].join();
function split(a,b){for(let i=0;i<Math.max(a.F.length,b.F.length);i++)if(!a.F[i]||!b.F[i]||sig(a.F[i])!==sig(b.F[i]))return i;return-1}
/* will the furniture go here */
function check(p){const q=cp(p),t=R.tangle(q);if(t.who.length){const[a,b]=t.who.sort((x,y)=>y[2]-x[2])[0],nm=k=>NAME[k]||(R.P[k]?low(R.P[k].n):k);return R.P[b]?`Hits the ${nm(b)}`:b==='wall'?'Goes through the wall':b==='window'?'Blocks the window':/door/.test(b)?`Stops the ${b} from opening`:b==='closet'?'Blocks the closet':`Hits the ${b}`}const r=R.route(R.field(q),[58.6,5.2],[58.6,14.6]);if(!r)return'Nobody could walk from door to door';if(r.wide<1.5)return`Leaves only ${Math.floor(r.wide*12)} in to walk through`;const leaf=null;return''}
const checkOpt=(p,opt)=>{if(opt==='leaf'){const q={...p,leaf:leafAt(p)};const t=R.tangle(q).who.find(w=>w.includes('leaf'));if(t){const o=t[0]==='leaf'?t[1]:t[0];return`No room to open the leaf. It hits the ${NAME[o]||(R.P[o]?low(R.P[o].n):o)}`}}return check(p)};
/* room as seen in a frame, for the sheet test and the inspector */
const freeSheet=(f,cfg,q)=>{const W={p:{...LAYOUT,...(cfg.p||{})},opt:cfg.opt,leaf:f.leaf,items:f.items};return Object.values(W.items).filter(i=>base(i)&&['doorTable','leaf','desk'].includes(i.sup)&&hits(q,rectOf(i),.01)).map(i=>i.id)};
const API={R,LAYOUT,THINGS,NAME,POLICY,OPTIONS,SCRIPT,SHEET,START,supports,rectOf,dims,above,run,audit,split,check,checkOpt,leafAt,freeSheet,options,world,walk,the,box4};
if(typeof module!=='undefined')module.exports=API;else root.DROP=API;
})(typeof self!=='undefined'?self:this);
