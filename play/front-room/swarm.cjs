/* node swarm.cjs <run>   One search. Starts from the hand-drawn plans, changes a few things at a time, throws out anything that
   breaks a hard rule, keeps the best families and breeds from them again. */
const fs=require('fs'),R=require('./plans.js'),L=JSON.parse(fs.readFileSync(process.env.LIGHT||'./light.json'));
/* RUN: a plan (edge, island, carts, sit) or a school (tan, yap, ...). LIGHT and OUT can name other folders. */
const RUN=process.argv[2],GEN=34,KIDS=130;
let sd=[...RUN].reduce((a,c)=>a*31+c.charCodeAt(0)|0,7)>>>0||1;const rnd=()=>{sd^=sd<<13;sd^=sd>>>17;sd^=sd<<5;return(sd>>>=0)/4294967296},pick=a=>a[rnd()*a.length|0],q4=v=>Math.round(v*8)/8,jit=(v,d)=>q4(v+(rnd()+rnd()-1)*d),clamp=v=>Math.max(0,Math.min(1,v)),cp=o=>({build:o.build,p:Object.fromEntries(Object.entries(o.p).map(([k,v])=>[k,v&&v.slice()]))});
const fc=(k,x,y)=>{const i=Math.floor((x-L.X0)/L.C),j=Math.floor((y-L.Y0)/L.C);let s=0,n=0;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const v=(L[k][(j+b)*L.NX+i+a]);if(v>=0){s+=v;n++}}return n?s/n:0},year=p=>(fc('dec',p[0],p[1])+2*fc('mar',p[0],p[1])+fc('jun',p[0],p[1]))/4;
/* ---------- where things are allowed to go: storage stands against a wall, chairs belong to something ---------- */
const S={
 u0(s){const p=s.p.u0;if(rnd()<.12)p[2]=(p[2]+90)%360;const d=rnd()<.3?2.4:.7;p[0]=jit(p[0],d);p[1]=jit(p[1],d);S.stool(s)},
 u1(s){if(!s.p.u1)return;if(s.build==='carts'){const a=s.p.u0;s.p.u1=rnd()<.7?(a[2]%180?[a[0]+1.5,a[1],a[2]+180]:[a[0],a[1]-1.5,(a[2]+180)%360]):[jit(66,5),jit(8,4),pick([0,90,180,270])]}else store(s,'u1')},
 u2(s){if(s.p.u2)store(s,'u2')},
 desk(s){const k=rnd();s.p.desk=k<.3?[58.85,q4(8.9+rnd()*1.3),90]:k<.5?[70.45,q4(6+rnd()*5),270]:[jit(s.p.desk[0]<61?66:s.p.desk[0],2.5),jit(s.p.desk[1],2.5),pick([0,90,180,270,s.p.desk[2],s.p.desk[2]])];seat(s)},
 oak(s){s.p.oak=rnd()<.6?[71.1,q4(7+rnd()*4.8),270]:[q4(68+rnd()*1.7),13.24,0]},
 file(s){const k=rnd();s.p.file=k<.45?[q4(60.75+rnd()*1.2),3.75,180]:k<.8?[q4(66.9+rnd()*3.9),12.95,0]:[70.8,q4(6+rnd()*7),270]},
 ficus(s){const k=rnd();s.p.ficus=k<.35?[q4(60.7+rnd()*2),3.6,0]:k<.6?[57.6,q4(6.7+rnd()*.2),0]:k<.85?[70.9,q4(5+rnd()*8),0]:[q4(66.8+rnd()*4),13.1,0]},
 arm(s){const k=rnd();s.p.arm=k<.6?[jit(69.7,.3),jit(5.7,.4),pick([222,225,270,180])]:k<.85?[q4(69+rnd()*1.2),q4(8+rnd()*4),pick([270,300,315])]:[q4(63+rnd()*3),jit(5,.6),pick([135,180,225])];near(s,'octo',s.p.arm,2.6);near(s,'lamp',s.p.arm,2.2)},
 octo(s){near(s,'octo',s.p.arm,2.6)},lamp(s){near(s,'lamp',s.p.arm,2.2)},
 lamp5(s){near(s,'lamp5',rnd()<.6?s.p.desk:s.p.arm,3.3)},
 stool(s){const t=s.p.u0,u=R.BUILDS[s.build].u[0],a=t[2]*Math.PI/180,k=s.build==='edge'?(t[2]===90?-1:t[2]===270?1:pick([-1,1])):pick([-1,1]),along=s.build==='knee'?0:(rnd()-.5)*u.w*.5,d=u.d/2+(s.build==='knee'?.5:.85);s.p.stool=[t[0]+Math.cos(a)*along-Math.sin(a)*d*k,t[1]+Math.sin(a)*along+Math.cos(a)*d*k,(t[2]+(k>0?0:180))%360]}};
function store(s,id){s.p[id]=rnd()<.6?[q4(67.6+rnd()*2.6),13.1,0]:[70.95,q4(6.5+rnd()*5),270]}
function near(s,id,c,r){const a=rnd()*6.283,d=1.3+rnd()*(r-1.3);s.p[id]=[Math.max(57.4,Math.min(71.1,q4(c[0]+Math.cos(a)*d))),Math.max(3.5,Math.min(13.2,q4(c[1]+Math.sin(a)*d))),0];if(id==='octo')s.p.octo[2]=270}
function seat(s){const d=s.p.desk,a=d[2]*Math.PI/180;s.p.seat=[d[0]+Math.sin(a)*2,d[1]-Math.cos(a)*2,(d[2]+180)%360]}
/* ---------- hard rules ---------- */
function legal(s){for(const id in s.p)if(s.p[id]){const c=R.clash(s,id,s.p[id],.05);if(c&&!(HOMEOK.has(id+c)))return false}
  for(const id in s.p)if(s.p[id]){const q=R.quad(id,s.p[id],s.build);if(R.DOORS.some(d=>R.over(q,R.rect(d.sweep))>.12))return false;if(R.over(q,R.rect(R.CLOSET))>.15)return false}return useful(s)}
/* a layout also has to be usable: the bookcase can be opened, the worktop can be stood at, nothing is boxed in */
const ahead=(p,w,d,o)=>{const a=p[2]*Math.PI/180;return[p[0]+Math.sin(a)*(d/2+o),p[1]-Math.cos(a)*(d/2+o)]};
function clearAt(s,q,r,skip){const sq=[[q[0]-r,q[1]-r],[q[0]+r,q[1]-r],[q[0]+r,q[1]+r],[q[0]-r,q[1]+r]];if(!R.inPoly(q,R.ROOM))return false;for(const k in s.p)if(s.p[k]&&!skip.includes(k)&&R.over(R.quad(k,s.p[k],s.build),sq)>.05)return false;return true}
function useful(s){const o=s.p.oak,f=ahead(o,3.6,1,.9),a=o[2]*Math.PI/180;let n=0;for(const t of[-1.2,0,1.2])if(clearAt(s,[f[0]+Math.cos(a)*t,f[1]+Math.sin(a)*t],.55,['stool','seat','lamp','lamp5','octo']))n++;if(n<2)return false;
  const t=s.p.u0,u=R.BUILDS[s.build].u[0],b=t[2]*Math.PI/180;let best=0;for(const k of s.build==='edge'?[t[2]===270?1:-1]:[-1,1]){let c=0;for(let i=0;i<7;i++){const l=(i/6-.5)*(u.w-1);if(clearAt(s,[t[0]+Math.cos(b)*l-Math.sin(b)*k*(u.d/2+1.05),t[1]+Math.sin(b)*l+Math.cos(b)*k*(u.d/2+1.05)],.7,['stool','lamp']))c++}best=Math.max(best,c/7*u.w)}if(best<(s.build==='edge'?3.6:s.build==='carts'?2.2:3.2))return false;
  if(s.build==='edge'&&t[2]%180!==90)return false;return true}
const HOMEOK=new Set(['ficuswall','darkRwall','darkLwall']);
/* ---------- what is measured, each 0 to 1 ---------- */
const HV={desk:3,oak:3,file:2,arm:2,octo:1,lamp:.5,lamp5:.5,ficus:1};
function measure(s){const r=R.report(s);if(!r.through||!r.toCloset||!r.toTable||!(r.toDesk||r.deskOnly)||r.through.wide<1.65||r.toCloset.wide<1.65)return null;const w=R.where(s),d=s.p.desk,P=s.p,dist=(p,Q)=>Math.min(...Q.map(q=>Math.hypot(p[0]-q[0],p[1]-q[1]))),path=r.through.pt,t=w.table.c;
  if(!r.toDesk)return null;{const a=ahead(P.arm,2.2,2.4,.9),q=R.route(R.field(s),[63.5,12.6],a);if(!q||q.wide<1.5)return null}const back=[w.seat[0]-w.face[0]*3.2,w.seat[1]-w.face[1]*3.2],wall=!R.inPoly(back,R.ROOM)||['oak','darkR'].some(i=>R.inPoly(back,R.quad(i,P[i],s.build)));
  const inch=r.through.wide*12,pl=(year(P.ficus)*1.4+year(P.file)*1.4+year(P.oak)+year(P.octo))/4.8,eff=Object.keys(HV).reduce((a,k)=>a+(Math.hypot(P[k][0]-R.HOME[k][0],P[k][1]-R.HOME[k][1])>.8?HV[k]:0),0),da=((t[2]-d[2])%90+90)%90,gap=Math.min(Math.abs(t[0]-d[0]),Math.abs(t[1]-d[1]));
  const quiet=Math.min(dist(w.seat,path),dist(P.stool,path));
  return{r,inch,pl,eff,v:{wide:clamp((inch-20)/16),lane:clamp((quiet-.8)/3.2),trip:clamp(1-(r.trip-4)/12),open:clamp((r.circle-3.4)/3),sides:clamp((r.edge-4)/12),doors:(r.seesEntry?.6:0)+(r.seesHall?.4:0),wall:wall?1:0,plant:clamp(Math.log(Math.max(1,pl/40))/Math.log(10)),work:clamp(Math.log(Math.max(1,year(t)/40))/Math.log(12)),easy:clamp(1-eff/11),line:da<1?clamp(1-gap/1.2)*.4+.6:0,turn:Math.min(d[0]-56.7,71.6-d[0],d[1]-2.9,13.8-d[1])>1.9?1:0,top:clamp(r.top/15),knee:s.build==='knee'?1:0,roll:s.build==='carts'?1:s.build==='island'?.5:0,closet:clamp((r.toCloset.wide*12-20)/16)}}}
const BASE={wide:1,closet:.6,plant:.6,easy:.3,open:.3};
const RUNS={edge:{b:'edge',w:{lane:1,trip:.8,doors:.8,wall:.6,line:.5,work:.4}},island:{b:'island',w:{sides:1,trip:.8,doors:.6,work:.5,easy:.6}},carts:{b:'carts',w:{open:1,trip:.8,work:.5,easy:.6,doors:.6}},sit:{b:'knee',w:{work:1.4,trip:.6,sides:.4,doors:.6,easy:.4}},
 tan:{w:{doors:2,wall:1.5,lane:1.5}},yap:{w:{turn:1.4,wall:1.2,doors:.8,open:1}},khuu:{w:{line:2,plant:1.4,lane:.6,open:.6}},diamond:{w:{turn:2.4,wall:.8,doors:.6}},cho:{w:{open:2.6,plant:1.8,doors:.6}},too:{w:{easy:3.4,doors:.6,wall:.4}},
 lihotzky:{w:{trip:2.6,top:1,work:.8}},gilbreth:{w:{knee:1.2,trip:1.4,work:1.2}},charnas:{w:{lane:1.6,trip:1.4,top:1.2}},mcdonald:{w:{lane:1.8,trip:1.2,roll:1}},ohno:{w:{trip:2.4,roll:1.2,open:.6}},aicher:{w:{sides:2.4,top:1,open:.6,work:.6}}};
const run=RUNS[RUN],W={...BASE,...run.w},score=m=>{let a=0,n=0;for(const k in W){a+=W[k]*m.v[k];n+=W[k]}return a/n};
const seeds=R.PLANS.filter(p=>p.id!=='today'&&(!run.b||p.build===run.b)).map(p=>{const s=R.state(p);s.p.bench=s.p.money=null;seat(s);return s});
let tried=0,broke=0;const bins=new Map(),seen=new Map();let pop=[];
function add(s,g,par){tried++;const key=JSON.stringify([s.build,s.p]);if(seen.has(key))return null;seen.set(key,1);if(!legal(s)){broke++;return null}const m=measure(s);if(!m){broke++;return null}const o={s,m,f:score(m),g,par};const b=s.build+(run.b?Math.round(m.inch/1.5):'')+'|'+Math.round(m.pl/(run.b?18:1e9));const c=bins.get(b);if(!c||o.f>c.f)bins.set(b,o);return o}
const kick=(s,n)=>{const o=cp(s);for(let i=0;i<n;i++)S[pick(['u0','u0','u0','u1','u2','desk','oak','file','ficus','arm','octo','lamp','lamp5','stool'])](o);return o};
for(const s of seeds)for(let i=0;i<420;i++){const o=add(kick(s,i?1+(rnd()*4|0):0),0);if(o)pop.push(o)}
const hist=[];const keep=()=>{pop.sort((a,b)=>b.f-a.f);const c={},o=[];for(const p of pop){const k=p.s.build;c[k]=(c[k]||0)+1;if(c[k]<=(run.b?24:9)&&o.length<30)o.push(p)}pop=o;hist.push(+(pop[0]?pop[0].f:0).toFixed(3))};keep();
for(let g=1;g<=GEN;g++){const kids=[];for(let i=0;i<KIDS;i++){const a=pop[Math.floor(rnd()*rnd()*pop.length)],o=kick(a.s,1+(rnd()*3|0)),mate=pop[rnd()*pop.length|0];if(rnd()<.3&&mate.s.build===o.build){const k=pick(['oak','file','ficus','lamp5']);o.p[k]=mate.s.p[k].slice()}const q=add(o,g);if(q)kids.push(q)}pop.push(...kids);keep()}
const pack=o=>({b:o.s.build,p:Object.fromEntries(Object.entries(o.s.p).filter(([k,v])=>v&&!/^dark/.test(k)).map(([k,v])=>[k,[+v[0].toFixed(3),+v[1].toFixed(3),Math.round(v[2]*1)%360]])),i:Math.round(o.m.inch),l:Math.round(o.m.pl),t:+o.m.r.trip.toFixed(1),e:o.m.eff,f:+o.f.toFixed(3)});
const all=[...bins.values()].sort((a,b)=>b.f-a.f),best=pop[0],top=all.filter(o=>o.f>best.f*.62).slice(0,60);
const out={run:RUN,tried,broke,hist,best:pack(best),all:run.b?top.map(pack):undefined,runner:run.b?undefined:all.map(o=>[o.s.build,+o.f.toFixed(3)])};
if(run.b){const by=(k)=>top.reduce((a,o)=>k(o)>k(a)?o:a);out.picks={path:pack(by(o=>o.m.inch*10+o.f)),plant:pack(by(o=>o.m.pl+o.f)),easy:pack(by(o=>-o.m.eff*10+o.f))}}
fs.writeFileSync((process.env.OUT||'.')+'/'+RUN+'.json',JSON.stringify(out));console.log(RUN.padEnd(9),'tried',tried,'broke',broke,'first',hist[0],'best',hist.at(-1),best.s.build,'in',Math.round(best.m.inch),'plant',Math.round(best.m.pl),'trip',best.m.r.trip.toFixed(1),'eff',best.m.eff,'dots',top.length,JSON.stringify(Object.fromEntries(Object.entries(best.m.v).map(([k,v])=>[k,+v.toFixed(1)]))));
