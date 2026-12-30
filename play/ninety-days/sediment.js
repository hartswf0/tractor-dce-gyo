/* Ninety days: where loose stuff settles in the front room, day by day. No drawing in here.
   Three kinds of stuff, no single objects: PASS comes in through a door, WORK is out for a job, STRAY has no home.
   Costs are in seconds, sizes in feet, tiles are about 4 inches (10 cm) square. Every rate and cost is ASSUMED. Only the geometry is measured. */
(function(root){
'use strict';
const R=typeof module!=='undefined'?require('../front-room/rooms.js'):root.ROOMS;
R.P.pile={n:'Pile',w:.66,d:.66,h:.6};
const LAYOUT={doorTable:[65.6,8.9,0],desk:[58.85,10,90],dark:[60.35,10,270],oak:[67.3,6.7,180],c3:[70.95,11.2,270],arm:[70.35,6.3,270],octo:[70.85,8.8,270],low:[64.7,3.45,180],tallA:[70.05,3.46,180],tallB:[58.5,3.45,180],file:[61.6,3.75,180],ficus:[67.5,3.6,0],lamp:[71.1,4.55,0]};
/* the desk slides 13 in toward the street with its chair pushed under, the table 6 in and the file cabinet 7 in toward the side window.
   Every gap on the way is then about 33 in: cabinet to desk, desk to table, desk to closet wall */
const MOVED={desk:[58.75,8.9,90],dark:[59.5,8.9,270],doorTable:[66.1,8.9,0],file:[62.15,3.75,180]};
/* the trays sit on the two ends of the built-in shelf, a step from each door. On the wall beside the doors they would cut the path to 9 in */
const TRAYS=[[57.2,8.02],[57.2,12.18]];
const T=.328,C=.25,GX=56,GY=2.5,NX=65,NY=57,ENTRY=[59.1,4.9],HALL=[59.3,14.9],SPEED=4;
/* foot: how many tiles one takes up. life: days until it leaves by itself. home: seconds to decide, walk and put it in a drawer */
const KIND=[{id:'pass',n:'Just came in',eg:'mail, keys, bags, mugs',foot:4,life:1.5,home:[6,12]},{id:'work',n:'Work in progress',eg:'tools, parts, sketches',foot:2,life:4,home:[8,14]},{id:'stray',n:'No home yet',eg:'spare parts, odd cables, offcuts',foot:1,life:60,home:[8,25]}];
/* the seven changes. The numbers beside each are what it does to the seconds */
const FIX=[
 {id:'trays',n:'Trays by both doors',s:'A small tray inside each door. Holds about a day of mail and keys.'},
 {id:'under',n:'Shelf under the top',s:'Open bays six inches under the table. Tools slide straight in.'},
 {id:'carry',n:'Two carry trays',s:'Loose things live in two trays. Both hang on the wall at night.'},
 {id:'tilt',n:'Tilting top',s:'The top tips up 15 degrees after work. Nothing loose stays on it.'},
 {id:'cups',n:'Cups on the edge',s:'Three small cups outside the rim: in, scrap and no home. They hold four things each.'},
 {id:'mark',n:'Marked-out top',s:'A ruled mat covers most of the top, so stray things look wrong there.'},
 {id:'fold',n:'Fold-down leaves',s:'The top drops to a 15 inch strip between jobs.'}];
const box4=(k,p)=>{const q=R.quad(R.P[k],p);return[Math.min(...q.map(v=>v[0])),Math.min(...q.map(v=>v[1])),Math.max(...q.map(v=>v[0])),Math.max(...q.map(v=>v[1]))]};
const NAME={doorTable:'Middle table',desk:'Desk',c3:'White case',octo:'Side table',low:'Oak bookcase',shelf:'Built-in shelf',oak:'Oak chair',arm:'Armchair',floor:'Floor by the front door',floor2:'Floor behind the table',floor3:'Floor in front of the table'};
/* flat places. bend: extra seconds to stoop. used: share that is taken by things that belong there */
function places(p){const o=[],shr=(r,m)=>[r[0]+m,r[1]+m,r[2]-m,r[3]-m],t=box4('doorTable',p.doorTable),add=(id,r,z,bend,used=0)=>o.push({id,r,z,bend,used});
 add('doorTable',t,2.62,0);add('desk',box4('desk',p.desk),2.55,0,.55);add('c3',box4('c1',p.c3),2.51,0,.45);add('octo',box4('octo',p.octo),2.1,.3,.4);add('low',box4('low',p.low),2.8,0,.75);add('shelf',[56.75,7.45,57.62,12.75],2.6,.2,.6);add('oak',shr(box4('oak',p.oak),.1),1.5,.8);add('arm',shr(box4('arm',p.arm),.3),1.45,1);
 add('floor',[59.2,4.2,61,5.9],0,2.2);add('floor2',[66.1,Math.min(12.4,t[3]+.5),69.3,13.6],0,2.4);add('floor3',[63,Math.max(4.6,t[1]-1.6),65.4,t[1]-.35],0,2.4);return o}
/* every place cut into tiles */
function tiles(p){const S=places(p),L=[],F=R.field(p);S.forEach((s,k)=>{const nx=Math.max(1,Math.round((s.r[2]-s.r[0])/T)),ny=Math.max(1,Math.round((s.r[3]-s.r[1])/T));s.nx=nx;s.ny=ny;s.at=L.length;s.k=k;for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)L.push({s:k,i,j,x:s.r[0]+(i+.5)*(s.r[2]-s.r[0])/nx,y:s.r[1]+(j+.5)*(s.r[3]-s.r[1])/ny,own:!s.z&&!(F[Math.floor((s.r[1]+(j+.5)*(s.r[3]-s.r[1])/ny-GY)/C)*NX+Math.floor((s.r[0]+(i+.5)*(s.r[2]-s.r[0])/nx-GX)/C)]>.1)||s.used>0&&(j/ny>1-s.used||s.id==='desk'&&i/nx<s.used||s.id==='shelf'&&(j%5)<3)?1:0});s.n=nx*ny});return{S,L}}
/* .15 ft: three-inch squares read this much low. Checked on two gaps worked out by hand, 20.1 and 33.7 in */
/* the widest way from door to door: open up the roomiest floor first until the two doors join */
function corridor(p,piles=[],A=ENTRY,B=HALL,ra=1,rb=1.35){const q={...p};piles.forEach((v,i)=>q['pile'+i]=[v[0],v[1],0]);const f=R.field(q).slice(),far=(k,e)=>Math.hypot(GX+(k%NX+.5)*C-e[0],GY+((k/NX|0)+.5)*C-e[1]);const s=R.near(f,A,2.5),t=R.near(f,B,2.5);if(s<0||t<0)return{w:0,at:null};const ids=[];for(let k=0;k<f.length;k++){if(f[k]<=0)continue;if(far(k,A)<ra||far(k,B)<rb)f[k]=9;ids.push(k)}ids.sort((a,b)=>f[b]-f[a]);const U=new Int32Array(f.length).fill(-1),find=a=>{while(U[a]!==a)a=U[a]=U[U[a]];return a};for(const k of ids){U[k]=k;const x=k%NX,y=k/NX|0;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const X=x+a,Y=y+b,n=Y*NX+X;if((a||b)&&X>=0&&Y>=0&&X<NX&&Y<NY&&U[n]>=0)U[find(n)]=find(k)}if(U[s]>=0&&U[t]>=0&&find(s)===find(t))return{w:f[k]*2+.15,at:[GX+(x+.5)*C,GY+(y+.5)*C]}}return{w:0,at:null}}
/* how willing each tile is, for something carried past. This is the map people see */
function pull(p,L,S){const f=R.field(p),r=R.route(f,ENTRY,HALL)||{pt:[ENTRY,[62,6],HALL]},P=[];let cum=0;const pt=r.pt,fk=q=>f[Math.floor((q[1]-GY)/C)*NX+Math.floor((q[0]-GX)/C)];
 for(let i=0;i<pt.length;i++){if(i)cum+=Math.hypot(pt[i][0]-pt[i-1][0],pt[i][1]-pt[i-1][1]);const a=pt[Math.max(0,i-4)],b=pt[Math.min(pt.length-1,i+4)],t1=Math.atan2(pt[i][1]-a[1],pt[i][0]-a[0]),t2=Math.atan2(b[1]-pt[i][1],b[0]-pt[i][0]);let tn=Math.abs(t2-t1);tn=Math.min(tn,2*Math.PI-tn);const door=i<5||i>pt.length-6?.45:1,v=SPEED*door*Math.max(.35,Math.min(1,fk(pt[i])/1.6))*(1-.45*Math.min(1,tn/1.2));P.push({x:pt[i][0],y:pt[i][1],d:cum,v})}
 const len=cum,t=S[0].r,stance=[(t[0]+t[2])/2,t[1]-1],one=(dir)=>L.map(c=>{let m=1e9;for(const q of P){const far=Math.max(0,Math.hypot(c.x-q.x,c.y-q.y)-2.45),k=(dir>0?q.d:len-q.d)*.16+2*far/SPEED*1.6+(q.v/SPEED)*.7;if(k<m)m=k}return m+S[c.s].bend});
 const work=L.map(c=>{const dx=Math.max(0,Math.abs(c.x-stance[0])-2),far=Math.max(0,Math.hypot(dx,c.y-stance[1])-2.6);return 2*far/SPEED*1.6+S[c.s].bend+.12*Math.hypot(c.x-stance[0],c.y-stance[1])});
 return{inn:one(1),out:one(-1),work,path:P,len,stance}}
const SOFT=.38,cache={};
function prep(p){const k=JSON.stringify(p);if(cache[k])return cache[k];const{S,L}=tiles(p),E=pull(p,L,S),ex=a=>Float64Array.from(a,v=>Math.exp(-v/SOFT));const mid=a=>{const m=Math.min(...a);return a.map(v=>Math.exp(-(v-m)/.9))};
 const h=[mid(E.inn),mid(E.out),mid(E.work)],heat=L.map((c,i)=>c.own?0:.42*h[0][i]+.2*h[1][i]+.38*h[2][i]);return cache[k]={p,S,L,E,W:[ex(E.inn),ex(E.out),ex(E.work)],heat}}
/* cfg: fix {id:1}, lazy (seconds someone will spend putting a thing away), stray (extra homeless things a week), jobs (work days a week), seed, days,
   move: desk behind the table, habit: chance that a thing meant to be emptied is, friday: the table gets cleared too, with whatever time is left, size: how much every fix holds, 1 is as drawn */
const FRI=26;
const DEF={fix:{},lazy:4,stray:0,jobs:4,habit:.8,seed:1,days:90,move:0,friday:0,size:1};
const layout=c=>({...LAYOUT,...(c.move?MOVED:{})});
function run(c0){const c={...DEF,...c0},p=layout(c),A=prep(p),{S,L,W}=A,F=c.fix;let r=(c.seed*7919+13)|0;const rnd=()=>{r=(r+0x6D2B79F5)|0;let t=Math.imul(r^r>>>15,1|r);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},exp=m=>-Math.log(1-rnd())*m;
 const n=L.length,top=S[0],load=new Uint8Array(n),cnt=new Int32Array(S.length),items=[],free=S.map(s=>{let k=0;for(let i=s.at;i<s.at+s.n;i++)k+=!L[i].own;return k});
 /* bounded homes. cap in things, takes: which kinds, sec: seconds to use */
 const B={};if(F.trays){B.tray0={cap:7,takes:[1,0,.25],sec:.3,door:0};B.tray1={cap:5,takes:[1,0,.25],sec:.3,door:1}}if(F.under)B.under={cap:46,takes:[.25,1,.6],sec:.3};if(F.carry)B.carry={cap:22,takes:[.35,1,.8],sec:.25};if(F.cups)B.cups={cap:12,takes:[.3,.5,1],sec:.3};for(const k in B){B[k].n=0;B[k].id=k;B[k].cap=Math.round(B[k].cap*c.size)}
 let tilted=false,folded=false,build=false;const spine=c=>Math.abs(c.j-(top.ny-1)/2)<=1.5,openT=i=>{const c=L[i];if(c.own)return false;if(c.s)return true;return!(tilted||folded&&!spine(c))};
 const log=[],moved={n:0};let uid=0;
 const cells=(i,foot)=>{const c=L[i],s=S[c.s],o=[];for(const[a,b]of foot===4?[[0,0],[1,0],[0,1],[1,1]]:foot===2?[[0,0],[1,0]]:[[0,0]]){let x=c.i+a,y=c.j+b;if(x>=s.nx)x=c.i-a;if(y>=s.ny)y=c.j-b;if(x<0)x=0;if(y<0)y=0;const k=s.at+y*s.nx+x;if(!o.includes(k)&&openT(k))o.push(k)}return o.length?o:[i]};
 const wt=new Float64Array(n);
 const drop=(it,mode,ban)=>{const w=W[mode];let sum=0;for(let k=0;k<S.length;k++){const s=S[k];if(ban===k)for(let i=s.at;i<s.at+s.n;i++)wt[i]=0;else{const dirty=1+1.8*Math.min(1,cnt[k]/4),clean=k===0&&F.mark?Math.exp(-2.6*Math.max(0,1-cnt[0]/14)):1;for(let i=s.at;i<s.at+s.n;i++){wt[i]=openT(i)?w[i]*dirty*clean*Math.exp(-1.15*load[i]):0}}for(let i=s.at;i<s.at+s.n;i++)sum+=wt[i]}
  let q=rnd()*sum,i=0;for(;i<n-1;i++){q-=wt[i];if(q<=0)break}while(i<n-1&&!wt[i])i++;it.c=cells(i,KIND[it.k].foot);it.s=L[i].s;it.b=null;for(const j of it.c)load[j]++;cnt[it.s]++};
 const take=it=>{if(it.b)it.b.n--;else{for(const j of it.c)load[j]--;cnt[it.s]--}it.c=[]};
 const homeSec=k=>{const[a,b]=KIND[k].home;return a+rnd()*(b-a)};
 /* a place made for it, if there is one with room in it */
 const pocket=(it,door)=>{let best=null,v=0;for(const k in B){const b=B[k];if(b.n>=b.cap||!b.takes[it.k])continue;if(b.door!==undefined&&(door===undefined||b.door!==door))continue;if(b.door===undefined&&door!==undefined&&it.k===0&&rnd()<.5)continue;const q=b.takes[it.k]*Math.exp(-b.sec/c.lazy);if(q>v){v=q;best=b}}return best&&rnd()<v?best:null};
 const arrive=(k,mode,door)=>{const it={id:++uid,k,born:day,end:day+exp(KIND[k].life),c:[]};const b=pocket(it,door);if(b){it.b=b;b.n++;items.push(it);return}if(rnd()<Math.exp(-homeSec(k)/c.lazy))return;drop(it,mode);items.push(it)};
 const clearTop=()=>items.filter(i=>!i.b&&i.s===0);let day=0,ready=0,jobs=0,area=0;const snap=()=>{const pile=[];let occ=0,room=0,hid=0;for(let i=top.at;i<top.at+top.n;i++)occ+=load[i]>0;const k3=[0,0,0],on=S.map(()=>[0,0,0]);for(const it of items){if(it.b)hid++;else{room++;on[it.s][it.k]++}k3[it.k]++}return{d:day,top:occ/top.n,room,hid,k:k3,on,tilted,folded,build,box:Object.fromEntries(Object.values(B).map(b=>[b.id,b.n/b.cap])),grid:c.keep?items.filter(i=>!i.b).map(i=>[i.id,i.k,...i.c]):null,inb:c.keep?Object.fromEntries(Object.keys(B).map(k=>[k,items.filter(i=>i.b===B[k]).map(i=>i.k)])):null}};
 log.push(snap());
 for(day=1;day<=c.days;day++){const wd=(day-1)%7;build=[0,2,4,5,1,3,6].slice(0,c.jobs).includes(wd);
  for(let i=items.length;i--;)if(items[i].end<day){take(items[i]);items.splice(i,1)}
  for(let i=0,m=3+Math.floor(rnd()*3);i<m;i++){const d=rnd()<.72?0:1;arrive(0,d,d)}
  if(build){jobs++;tilted=false;folded=false;let cl=0;for(let i=top.at;i<top.at+top.n;i++)cl+=!load[i];const a=cl/top.n*(R.P.doorTable.w*R.P.doorTable.d)-(F.carry?3:0);area+=a;if(a>=12)ready++;for(let i=0,m=7+Math.floor(rnd()*5);i<m;i++)arrive(1,2)}
  let ns=(1.5+c.stray/7);ns=Math.floor(ns)+(rnd()<ns%1?1:0);for(let i=0;i<ns;i++)arrive(2,rnd()<.55?2:rnd()<.7?0:1);
  /* the end of the day: things with an easy place get one chance each, then the top is tilted, folded or left */
  for(const it of clearTop()){if(!build&&rnd()<.6)continue;const b=pocket(it);if(b&&rnd()<.92){take(it);it.b=b;b.n++;continue}if(build&&rnd()<Math.exp(-homeSec(it.k)*(F.mark?.75:1)/c.lazy)){take(it);items.splice(items.indexOf(it),1)}}
  if(build&&(F.tilt||F.fold)){const loose=clearTop().filter(it=>F.tilt||it.c.some(i=>!spine(L[i]))),eff=2+.9*loose.length;if(rnd()<Math.exp(-eff/(c.lazy*4))){if(F.tilt)tilted=true;if(F.fold)folded=true;for(const it of loose){take(it);drop(it,2,F.tilt?0:undefined);moved.n++}}}
  /* Friday. The same small effort whatever the furniture: up to FRI things looked at, everything in the fixes first, then the table if asked.
     Tools still in use stay. One in four of the rest goes back because nobody can decide */
  if(wd===4&&rnd()<c.habit){const pick=l=>{for(let i=l.length;i>1;){const j=rnd()*i--|0;[l[i],l[j]]=[l[j],l[i]]}return l},l=[...pick(items.filter(i=>i.b&&i.k!==1)),...(c.friday?pick(clearTop().filter(i=>i.k!==1)):[])].slice(0,FRI);for(const it of l)if(rnd()<.75){take(it);items.splice(items.indexOf(it),1)}}
  log.push(snap())}
 return{log,ready:jobs?ready/jobs:1,area:jobs?area/jobs:0,moved:moved.n,cfg:c,items,A,piles(d){return null}}}
/* the four checks. wide: 38 in was the wish, but the walls and built-in shelves stop any path here at about 33, so a doorway's 32 is the test */
const GATE={clear:.12,area:12,ready:.8,wide:32,open:.8,left:.5};
/* one thing on the floor gets stepped over. Two or more in one spot is a pile you walk round */
const floorPiles=(A,g)=>{const m={},n={};for(const[,,...c]of g){const k=new Set();for(const i of c){const t=A.L[i];if(!A.S[t.s].z){const q=Math.round(t.x/.7)+','+Math.round(t.y/.7);(m[q]=m[q]||[]).push([t.x,t.y]);k.add(q)}}for(const q of k)n[q]=(n[q]||0)+1}return Object.keys(m).filter(q=>n[q]>1).map(q=>[m[q].reduce((a,v)=>a+v[0],0)/m[q].length,m[q].reduce((a,v)=>a+v[1],0)/m[q].length])};
/* the average of many separate households over the last two weeks of the 90 days. kept: things sitting in the fixes. open: share of days the way is a doorway wide */
function measure(c,N=24){const o={top30:0,top:0,room:0,kept:0,area:0,ready:0,open:0},w=[];for(let i=0;i<N;i++){const r=run({...c,seed:i*17+3,days:90,keep:1}),L=r.log.slice(77),av=f=>L.reduce((a,l)=>a+f(l),0)/L.length;o.top+=av(l=>l.top)/N;o.top30+=r.log.slice(24,38).reduce((a,l)=>a+l.top,0)/14/N;o.room+=av(l=>l.room)/N;o.kept+=av(l=>l.hid)/N;o.ready+=r.ready/N;o.area+=r.area/N;for(const d of[78,82,86,90])w.push(corridor(r.A.p,floorPiles(r.A,r.log[d].grid)).w*12)}w.sort((a,b)=>a-b);o.wide=w[w.length>>1];o.open=w.filter(v=>v>=GATE.wide).length/w.length;return o}
/* room0 is what is loose in the room when nothing is changed and nobody clears up */
const checks=(o,room0)=>[o.top<=GATE.clear,o.area>=GATE.area&&o.ready>=GATE.ready,o.open>=GATE.open,o.room<=room0*GATE.left];
const API={R,LAYOUT,MOVED,TRAYS,KIND,FIX,NAME,T,GATE,ENTRY,HALL,layout,run,measure,checks,prep,corridor,floorPiles,places,tiles};
if(typeof module!=='undefined')module.exports=API;else root.SED=API;
})(typeof self!=='undefined'?self:this);
