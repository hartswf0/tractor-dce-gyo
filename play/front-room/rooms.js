/* The front room: what is in it, six different kinds of room it could be, and how a layout is judged.
   Feet. x runs left to right, y from the street wall up to the closet. Turn 0 = back toward the closet, 90 = back to the left wall,
   180 = back to the street, 270 = back to the right wall. */
(function(root){
'use strict';
const X0=56.72,X1=71.62,Y0=2.9,Y1=13.78,ROOM=[[X0,Y0],[X1,Y0],[X1,Y1],[60.28,Y1],[60.28,16.28],[X0,16.28]];
const DOORS=[{id:'entry',n:'front entry',sweep:[56.7,4.08,59.05,6.1],hinge:[56.6,3.7],r:2.4,a0:0,a1:90},{id:'hall',n:'hall',sweep:[57.1,13.85,59.8,16.3],hinge:[57.1,16.4],r:2.7,a0:-90,a1:0}];
const SHELF=[56.7,7.4,57.65,12.8],CLOSET=[61.4,12.3,65.6,13.78],WINDOWS=[[62.5,2.9,68.45,4.2],[70.4,4.9,71.62,7.9]];
/* w along the back, d front to back, h high. soft: a chair you can push in or step past */
const P={
 desk:{n:'Rosewood desk',w:4.3,d:2.1,h:2.55},arm:{n:'Armchair',w:2.2,d:2.4,h:3.2,seat:1},oak:{n:'Oak chair',w:1.5,d:1.5,h:3.1,soft:1,seat:1},dark:{n:'Dark wood chair',w:1.6,d:1.6,h:3.1,soft:1,seat:1},
 octo:{n:'Eight-sided table',w:1.9,d:1.5,h:2.1},low:{n:'Low oak bookcase',w:3.6,d:1,h:2.8},tallA:{n:'Tall dark bookcase',w:3.1,d:1.1,h:7.6},tallB:{n:'Other tall bookcase',w:3,d:1.05,h:6.7},
 bench:{n:'Plant bench',w:4.3,d:1.3,h:2.3},file:{n:'File cabinet and cactus',w:1.4,d:1.6,h:4},ficus:{n:'Ficus',w:1.3,d:1.3,h:4,plant:1},money:{n:'Money tree',w:1,d:1,h:5,plant:1},lamp5:{n:'Five-shade lamp',w:.9,d:.9,h:5.5},lamp:{n:'Floor lamp',w:.9,d:.9,h:4.8},
 c1:{n:'White case',w:2.51,d:1.28,h:2.51},c2:{n:'White case',w:2.51,d:1.28,h:2.51},c3:{n:'White case',w:2.51,d:1.28,h:2.51},
 stack:{n:'Two white cases, stacked',w:2.51,d:1.28,h:5.02},row:{n:'Three white cases in a row',w:7.53,d:1.28,h:2.51},
 /* the closet door, put to work */
 long:{n:'Door bench on wheels',w:6.7,d:2.5,h:2.92,table:1},trestle:{n:'Door on trestles',w:6.7,d:2.5,h:2.5,table:1},sill:{n:'Door along the window',w:6.7,d:2.5,h:2.62,table:1},coffee:{n:'Door as a low table',w:6.7,d:2.5,h:1.4},bed:{n:'Daybed',w:7.53,d:2.51,h:1.7,seat:1},big:{n:'Desk and door, back to back',w:6.7,d:4.6,h:2.6,table:1},doorUp:{n:'Door on the wall',w:2.5,d:.2,h:6.7},doorTable:{n:'Door table',w:6.7,d:2.5,h:2.62,table:1}};
const TODAY={desk:[58.85,10,90],dark:[62.4,12.4,20],arm:[69.75,5.6,222],octo:[70.85,8.1,270],low:[71.1,10.9,270],tallA:[70.05,3.46,180],tallB:[58.5,3.4,180],bench:[65.1,3.7,180],file:[61.7,3.75,180],ficus:[57.4,6.75,0],money:[68,4.4,0],lamp5:[60.6,7.3,0],lamp:[71.15,4.45,0],oak:[68.1,8.1,200],c1:[67.95,12.45,270],c2:[69.23,12.45,90],c3:[65.5,9.9,0]};

/* ---------- small geometry ---------- */
const rad=Math.PI/180,quad=(s,p,g=0)=>{const c=Math.cos(p[2]*rad),n=Math.sin(p[2]*rad),w=s.w/2+g,d=s.d/2+g;return[[-w,-d],[w,-d],[w,d],[-w,d]].map(([x,y])=>[p[0]+x*c-y*n,p[1]+x*n+y*c])};
const at=(p,x,y)=>{const c=Math.cos(p[2]*rad),n=Math.sin(p[2]*rad);return[p[0]+x*c-y*n,p[1]+x*n+y*c]};        /* a point in the piece's own frame. -y is its front */
const inPoly=(p,Q)=>{let c=false;for(let i=0,j=Q.length-1;i<Q.length;j=i++){const a=Q[i],b=Q[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
function over(A,B){let m=9e9;for(let k=0;k<2;k++){const Q=k?B:A;for(let i=0;i<Q.length;i++){const a=Q[i],b=Q[(i+1)%Q.length],nx=b[1]-a[1],ny=a[0]-b[0],l=Math.hypot(nx,ny);let a0=9e9,a1=-9e9,b0=9e9,b1=-9e9;for(const q of A){const v=(q[0]*nx+q[1]*ny)/l;if(v<a0)a0=v;if(v>a1)a1=v}for(const q of B){const v=(q[0]*nx+q[1]*ny)/l;if(v<b0)b0=v;if(v>b1)b1=v}const o=Math.min(a1,b1)-Math.max(a0,b0);if(o<=0)return 0;if(o<m)m=o}}return m}
const rect=r=>[[r[0],r[1]],[r[2],r[1]],[r[2],r[3]],[r[0],r[3]]],seg=(p,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy)));return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dy)};
const WALLS=[rect([50,-5,X0,30]),rect([X1,-5,80,30]),rect([50,-5,80,Y0]),rect([60.28,Y1,80,30]),rect([50,16.28,80,30])];
const kind=k=>P[k]||P.c1;

/* ---------- six kinds of room. g holds the genes, make() turns them into places for every mode ---------- */
const mv=(p,x,y,t)=>[...at(p,x,y),(((p[2]+t)%360)+360)%360];
const slot=(id,q)=>{if(!q||q[0]==='o')return null;const s=P[id],[w,t]=q;return w==='s'?[X0+s.w/2+.03+t*(X1-X0-s.w-.06),Y0+s.d/2+.03,180]:w==='r'?[X1-s.d/2-.03,Y0+s.w/2+t*(Y1-Y0-s.w),270]:w==='t'?[66.35+s.w/2+t*Math.max(0,X1-66.4-s.w),Y1-s.d/2-.03,0]:w==='l'?[X0+s.d/2+.03,6.75,90]:q.p};
const nook=g=>{const a=g.arm,k=g.side?1:-1;return{arm:a,octo:mv(a,k*2,-.1,0),lamp:mv(a,-k*1.62,.6,0)}};
const seatAt=(p,x,y,t)=>mv(p,x,y,t);
const wallThings=(g,o)=>{const r={};for(const k in o)r[k]=slot(k,g[k]);return r};
const D={
 bench:{n:'The Long Bench',k:'Workshop',one:'The closet door becomes a rolling bench you stand at, and the room is a workshop around it.',
  wall:['tallA','tallB','low','file','ficus','bench','c3'],genes:{st:'free',park:'free',desk:'desk'},work:'long',
  make:g=>{const b={...nook(g),...wallThings(g,{tallA:1,tallB:1,low:1,file:1,ficus:1,c3:1}),desk:g.desk,dark:seatAt(g.desk,0,-1.5,180),lamp5:mv(g.desk,g.side?-2.68:2.68,.3,0),oak:mv(g.arm,(g.side?1:-1)*1.1,-3.7,180)};return[{n:'Building',p:{...b,long:g.st}},{n:'Parked',p:{...b,long:g.park}}]}},
 empty:{n:'The Empty Floor',k:'Put it all away',one:'Nothing stands in the middle. The door hangs flat on the wall as a pin-up board, and comes down onto folding legs when you want a table.',
  wall:['tallA','tallB','low','file','ficus','stack','c3','doorUp'],genes:{st:'free',arm2:'arm',desk:'desk'},work:'trestle',
  make:g=>{const w=wallThings(g,{tallA:1,tallB:1,low:1,file:1,ficus:1,stack:1,c3:1}),b={...w,desk:g.desk,dark:seatAt(g.desk,0,-1.5,180),lamp5:mv(g.desk,g.side?-2.68:2.68,.3,0)};return[{n:'Clear',p:{...b,...nook(g),oak:mv(g.arm,(g.side?1:-1)*1.1,-3.7,180),doorUp:slot('doorUp',g.doorUp)}},{n:'Table out',p:{...b,...nook({arm:g.arm2,side:g.side}),trestle:g.st,oak:seatAt(g.st,-1,-1.65,180)}}]}},
 closet:{n:'Behind the Curtain',k:'Closet office',one:'The desk moves into the closet. Pull the curtain and work disappears, and the whole room is a lounge.',
  wall:['tallA','tallB','low','file','ficus','c3'],genes:{st:'free'},work:'desk',fixed:{desk:[63.35,15.27,0]},
  make:g=>{const b={...nook(g),...wallThings(g,{tallA:1,tallB:1,low:1,file:1,ficus:1,c3:1}),desk:[63.35,15.27,0],coffee:g.st,lamp5:slot('lamp5',g.lamp5),oak:mv(g.st,g.ox,g.side?1.95:-1.95,g.side?0:180)};return[{n:'Working',p:{...b,dark:[63.35,13.75,180]}},{n:'Curtain closed',p:{...b,dark:mv(g.st,g.dx,g.side?-1.95:1.95,g.side?180:0)}}]}},
 window:{n:'The Window Bench',k:'Plants and people share the light',one:'The door runs along the street window. Plants on the glass side, two of you working on the room side, all in the good light.',
  wall:['tallA','tallB','low','file','ficus','bench','c3'],genes:{desk:'desk',wx:'wx'},work:'sill',
  make:g=>{const s=[g.wx,Y0+1.28,180],b={...nook(g),...wallThings(g,{tallA:1,tallB:1,low:1,file:1,ficus:1,bench:1,c3:1}),sill:s,desk:g.desk,lamp5:mv(g.desk,g.side?-2.68:2.68,.3,0)},f=(k,d)=>mv(g.arm,k*1.15,-d,180);return[{n:'Working',p:{...b,oak:mv(s,-1,-1.7,180),dark:mv(s,1,-1.7,180)}},{n:'Company',p:{...b,oak:f(-1,4),dark:f(1,4)}}]}},
 daybed:{n:'The Daybed',k:'Reading and guests',one:'The three cases lie on their backs with the door across them. It is a sofa by day and a single bed at night.',
  wall:['tallA','tallB','low','file','ficus'],genes:{st:'free',desk:'desk'},work:'desk',
  make:g=>{const a=nook(g),b={...wallThings(g,{tallA:1,tallB:1,low:1,file:1,ficus:1}),arm:a.arm,lamp:a.lamp,bed:g.st,desk:g.desk,dark:seatAt(g.desk,0,-1.5,180),lamp5:mv(g.desk,g.side?-2.68:2.68,.3,0),oak:mv(g.arm,(g.side?1:-1)*2.1,-.2,0)};return[{n:'Sofa',p:{...b,octo:mv(g.st,g.ox*.6,-2.3,0)}},{n:'Guest bed',p:{...b,octo:mv(g.st,g.side?4.8:-4.8,.3,0)}}]}},
 big:{n:'The Big Table',k:'Everyone at one table',one:'The desk and the door go back to back. That makes about 25 square feet of table, with a seat on each long side.',
  wall:['tallA','tallB','low','file','ficus','c3'],genes:{st:'free',desk:'desk',st2:'free'},work:'big',
  make:g=>{const b={...nook(g),...wallThings(g,{tallA:1,tallB:1,low:1,file:1,ficus:1,c3:1})};return[{n:'Together',p:{...b,big:g.st,dark:mv(g.st,.4,-2.75,180),oak:mv(g.st,-1,2.75,0),lamp5:slot('lamp5',g.lamp5)}},{n:'Apart',p:{...b,desk:g.desk,dark:seatAt(g.desk,0,-1.5,180),doorTable:g.st2,oak:seatAt(g.st2,0,-1.65,180),lamp5:slot('lamp5',g.lamp5)}}]}}};

/* ---------- walking: 3 inch cells, each knowing how far it is from the nearest solid thing ---------- */
const C=.25,GX=56,GY=2.5,NX=65,NY=57,BASEF=(()=>{const f=new Float32Array(NX*NY);for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const p=[GX+(i+.5)*C,GY+(j+.5)*C];if(!inPoly(p,ROOM)||inPoly(p,rect(SHELF))){f[j*NX+i]=-1;continue}let d=9;for(let k=0;k<ROOM.length;k++)d=Math.min(d,seg(p,ROOM[k],ROOM[(k+1)%ROOM.length]));const s=rect(SHELF);for(let k=0;k<4;k++)d=Math.min(d,seg(p,s[k],s[(k+1)%4]));f[j*NX+i]=d}return f})();
function field(p){const f=BASEF.slice();for(const id in p){if(!p[id]||kind(id).soft)continue;const q=quad(kind(id),p[id]);let a=9e9,b=-9e9,c=9e9,d=-9e9;for(const v of q){a=Math.min(a,v[0]);b=Math.max(b,v[0]);c=Math.min(c,v[1]);d=Math.max(d,v[1])}const R=2;for(let j=Math.max(0,Math.floor((c-R-GY)/C));j<Math.min(NY,(d+R-GY)/C);j++)for(let i=Math.max(0,Math.floor((a-R-GX)/C));i<Math.min(NX,(b+R-GX)/C);i++){const k=j*NX+i;if(f[k]<0)continue;const pt=[GX+(i+.5)*C,GY+(j+.5)*C];if(inPoly(pt,q)){f[k]=-1;continue}for(let e=0;e<4;e++){const m=seg(pt,q[e],q[(e+1)%4]);if(m<f[k])f[k]=m}}}return f}
const STEP=[];for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)if(a||b)STEP.push([a,b,Math.hypot(a,b)*C]);
function near(f,p,r=1.7){const i0=Math.round((p[0]-GX)/C-.5),j0=Math.round((p[1]-GY)/C-.5);let b=1e9,c=-1;for(let j=Math.max(0,j0-8);j<=Math.min(NY-1,j0+8);j++)for(let i=Math.max(0,i0-8);i<=Math.min(NX-1,i0+8);i++){const d=Math.hypot(i-i0,j-j0)*C,k=j*NX+i;if(d>r||f[k]<.7)continue;const s=d-Math.min(1.2,f[k])*.8;if(s<b){b=s;c=k}}return c}
/* the roomiest way from a to b, then the shortest of those. wide is the narrowest gap on it, leaving out the last step at each end */
function route(f0,a,b){const s=near(f0,a),t=near(f0,b);if(s<0||t<0)return null;const f=f0.slice();for(const e of[s,t])for(let j=-5;j<6;j++)for(let i=-5;i<6;i++){const X=e%NX+i,Y=(e/NX|0)+j,k=Y*NX+X;if(X>=0&&Y>=0&&X<NX&&Y<NY&&i*i+j*j<27&&f0[k]>=.7)f[k]=Math.max(f[k],1.7)}
 for(const m of[1.5,1.25,1.05,.9,.7]){const D=new Float64Array(NX*NY).fill(1e9),V=new Int32Array(NX*NY).fill(-1),B=[[s]];D[s]=0;if(f[s]<m)continue;for(let k=0;k<B.length;k++){const q=B[k];if(!q)continue;if(D[t]<k/8)break;for(let h=0;h<q.length;h++){const c=q[h],d=D[c];if((d*8|0)<k)continue;const x=c%NX,y=c/NX|0;for(const[ex,ey,w]of STEP){const X=x+ex,Y=y+ey;if(X<0||Y<0||X>=NX||Y>=NY)continue;const n=Y*NX+X;if(f[n]<m)continue;const v=d+w*(1+.35*Math.max(0,1.5-f[n]));if(v<D[n]-1e-6){D[n]=v;V[n]=c;const z=v*8|0;(B[z]||(B[z]=[])).push(n)}}}}
  if(D[t]>=1e8)continue;const pt=[];let c=t,w=1.5,pin=null;while(c>=0){pt.push([GX+(c%NX+.5)*C,GY+((c/NX|0)+.5)*C]);if(f[c]<w){w=f[c];pin=pt[pt.length-1]}c=V[c]}pt.reverse();let L=0;for(let i=1;i<pt.length;i++)L+=Math.hypot(pt[i][0]-pt[i-1][0],pt[i][1]-pt[i-1][1]);return{pt,len:L,wide:w*2,pin}}return null}

/* ---------- judging a layout ---------- */
const UNDER={dark:['desk','long','trestle','sill','big','doorTable'],oak:['desk','long','trestle','sill','big','doorTable','coffee']};
/* how far things sink into walls, doors or each other, in feet. 0 means it all fits */
function tangle(p,isCloset){let v=0,who=[];const ids=Object.keys(p).filter(k=>p[k]),Q={};for(const k of ids)Q[k]=quad(kind(k),p[k],-.02);const hit=(d,a,b)=>{if(d>.05){v+=d+.15;who.push([a,b,d])}};
 for(let i=0;i<ids.length;i++){const a=ids[i],s=kind(a);if(!(isCloset&&(a==='desk'||a==='dark'&&p[a][1]>13)))for(const w of WALLS)hit(over(Q[a],w),a,'wall');hit(over(Q[a],rect(SHELF)),a,'shelves');for(const d of DOORS)hit(over(Q[a],rect(d.sweep)),a,d.id+' door');if(!s.soft)hit(over(Q[a],rect(CLOSET)),a,'closet');if(s.h>3)for(const w of WINDOWS)if(!s.seat&&!s.plant&&!/lamp|file/.test(a))hit(over(Q[a],rect(w))*.8,a,'window');
  for(let j=i+1;j<ids.length;j++){const b=ids[j];if((UNDER[a]||[]).includes(b)||(UNDER[b]||[]).includes(a))continue;hit(over(Q[a],Q[b]),a,b)}}return{v,who}}
/* clear floor in front of a point, measured the way a body moves: a strip as wide as your shoulders */
function room4(f,p,dir,from=0,max=4){for(let d=from;d<max;d+=.2){const x=p[0]+dir[0]*d,y=p[1]+dir[1]*d,i=Math.floor((x-GX)/C),j=Math.floor((y-GY)/C);if(i<0||j<0||i>=NX||j>=NY)return d;let m=-1;for(const s of[-.45,.45]){const a=Math.floor((x-dir[1]*s-GX)/C),b=Math.floor((y+dir[0]*s-GY)/C);m=a<0||b<0||a>=NX||b>=NY||f[b*NX+a]<=0?-1:0;if(m<0)break}if(m<0)return d}return max}
const fwd=p=>[Math.sin(p[2]*rad),-Math.cos(p[2]*rad)];
function judge(d,g,L){return grade(d,D[d].make(g),L,D[d].wall.filter(k=>g[k]&&g[k][0]==='o'))}
/* fast: L is given by the swarm, which gives up early on hopeless layouts */
function grade(d,M,L,gone=[],full){const CARD=D[d]||{work:'desk'};for(const m of M)for(const k in m.p)if(!m.p[k])delete m.p[k];const cl=v=>Math.max(0,Math.min(1,v));let bad=0;const T=M.map(m=>{const t=tangle(m.p,d==='closet');bad+=t.v;return t});if(L&&!full&&bad>1.1)return{bad:bad+6,M,T};
 const r={M,T,modes:[]};for(const m of M){if(L&&!full&&bad>1.6)return{bad:bad+4,M,T};const p=m.p,f=field(p),o={f};o.thru=route(f,[58.6,5.2],[58.6,14.6]);o.closet=route(f,[58.6,14.6],[63.5,12.8]);const seats=['arm','oak','dark','bed'].filter(k=>p[k]);o.up={};for(const k of seats){const q=p[k],F=fwd(q),work=k!=='arm'&&k!=='bed'&&(UNDER[k]||[]).some(t=>p[t]&&t!=='coffee'&&over(quad(kind(k),q,.35),quad(P[t],p[t]))>0);
    /* pushing back from a table needs room behind the chair. rising from a lounge chair needs room in front */
    const dir=work?[-F[0],-F[1]]:F,half=kind(k).d/2;o.up[k]=[room4(f,[q[0]+dir[0]*half,q[1]+dir[1]*half],dir,.15),work,route(f,[58.6,6.6],[q[0]+dir[0]*(half+.9),q[1]+dir[1]*(half+.9)])]}
   const t=['long','trestle','sill','big','doorTable'].find(k=>p[k]);if(t){const q=p[t],s=P[t];o.sides=[[0,-1,s.d/2],[0,1,s.d/2],[-1,0,s.w/2],[1,0,s.w/2]].map(([x,y,h])=>{const a=at(q,x*h,y*h),b=at(q,x*(h+1),y*(h+1)),dir=[b[0]-a[0],b[1]-a[1]];return room4(f,a,dir,.15)})}
   r.modes.push(o);
   if(!o.thru)bad+=1.5;else bad+=Math.max(0,1.95-o.thru.wide)*1.5;if(!o.closet)bad+=1;else bad+=Math.max(0,1.95-o.closet.wide);for(const k in o.up){const[c,w,way]=o.up[k];bad+=Math.max(0,(w?2.4:1.9)-c)*.7;if(!way)bad+=.8;else bad+=Math.max(0,1.7-way.wide)}
   if(o.sides&&t!=='sill'&&!(d==='bench'&&m.n==='Parked')&&o.sides.filter(s=>s>2.3).length<(d==='bench'?3:2))bad+=.4*((d==='bench'?3:2)-o.sides.filter(s=>s>2.3).length)}
 /* the armchair has to face the people it is there for, close enough to talk */
 const aim={closet:'coffee',daybed:'bed'}[d];if(aim&&M[0].p.arm&&M[0].p[aim]){const a=M[0].p.arm,b=M[0].p[aim],F=fwd(a),dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy);r.face=(dx*F[0]+dy*F[1])/l;bad+=Math.max(0,.8-r.face)*.8+Math.max(0,l-6)*.2}
 r.bad=bad;
 /* a day in the room, first mode: come in, drop the bag at the shelves, get supplies, work, desk, sit and read, leave by the hall */
 const p=M[0].p,o=r.modes[0],wk=CARD.work,stop=[['Come in',[58.6,5.2]],['Drop the bag at the shelves',[58.9,8.2]],['Closet',[63.5,12.8]]],w=p[wk]||p.desk,fr=k=>{const q=p[k],F=fwd(q);return[q[0]+F[0]*1.6,q[1]+F[1]*1.6]};
 if(d!=='closet'&&p[wk]&&wk!=='desk'){const s=P[wk];const c=[[0,-1],[0,1]].map(([x,y])=>at(w,0,y*(s.d/2+1.1))).filter(q=>inPoly(q,ROOM)).sort((a,b)=>Math.hypot(a[0]-63.5,a[1]-12.8)-Math.hypot(b[0]-63.5,b[1]-12.8));if(c[0])stop.push([wk==='sill'?'Work at the window':'Work at the '+(wk==='big'?'table':'bench'),c[0],wk==='long'?0:(wk==='big'?'oak':0)])}
 if(p.desk)stop.push([d==='closet'?'Work in the closet':'Desk',(()=>{const F=fwd(p.desk);return[p.desk[0]+F[0]*2,p.desk[1]+F[1]*2]})(),'dark']);
 if(p.arm)stop.push(['Read in the armchair',fr('arm'),'arm']);if(p.bed)stop.push(['Stretch out on the daybed',fr('bed'),'bed']);stop.push(['Leave by the hall',[58.6,14.6]]);
 r.day=[];let walk=0,tight=9;for(let i=1;i<stop.length;i++){const q=route(o.f,stop[i-1][1],stop[i][1]);r.day.push({n:stop[i][0],seat:stop[i][2]||0,q});if(q){walk+=q.len;tight=Math.min(tight,q.wide);bad+=Math.max(0,1.6-q.wide)}else{walk+=15;bad+=.7}}r.bad=bad;r.walk=walk;r.tight=tight===9?0:tight;
 const fc=(k,x,y)=>{if(!L)return 0;const i=Math.floor((x-L.X0)/L.C),j=Math.floor((y-L.Y0)/L.C);let s=0,n=0;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const v=L[k][(j+b)*L.NX+i+a];if(v>=0){s+=v;n++}}return n?s/n:0},yr=q=>q?(fc('dec',q[0],q[1])+2*fc('mar',q[0],q[1])+fc('jun',q[0],q[1]))/4:0,lg=(v,a,b)=>cl(Math.log(Math.max(1,v)/a)/Math.log(b/a));
 r.light={read:yr(p.arm),work:yr(d==='closet'?p.coffee:w),plants:(q=>q.length?q.reduce((a,k)=>a+yr(p[k]),0)/q.length:0)(['ficus','file','low'].filter(k=>p[k]))};
 const ups=r.modes.flatMap(m=>Object.values(m.up).map(u=>u[0]));r.up=Math.min(...ups);r.thru=Math.min(...r.modes.map(m=>m.thru?m.thru.wide:0));r.clear=Math.max(...r.modes.map(m=>{let b=0;for(const v of m.f)if(v>b)b=v;return b*2}));
 const see=(k,back)=>{const q=p[k];if(!q)return 0;const F=fwd(q);let s=0;for(const e of[[57,5],[58.5,16]]){const dx=e[0]-q[0],dy=e[1]-q[1],l=Math.hypot(dx,dy);if((dx*F[0]+dy*F[1])/l>.1)s+=.5}return s};
 const cz=p.arm,gather=['oak','dark','bed'].filter(k=>M[M.length-1].p[k]).map(k=>{const q=M[M.length-1].p[k];return Math.hypot(q[0]-cz[0],q[1]-cz[1])}),talk=gather.length?cl(1-Math.abs(Math.min(...gather)-4.5)/5):0;
 const v={flow:cl((r.thru*12-22)/12),up:cl((r.up-1.8)/1.4),walk:cl(1-(walk-28)/30),tight:cl((r.tight*12-18)/16),read:lg(r.light.read,50,400),work:lg(r.light.work,50,500),plants:lg(r.light.plants,40,350),clear:cl((r.clear-3)/5),door:see('arm')*.5+see('dark')*.5,talk};
 const W={bench:{work:1.2,walk:1.2,tight:1.2,clear:1.6},empty:{clear:3},closet:{talk:1.6,read:1.4,clear:.8},window:{talk:1,plants:1.4},daybed:{read:2,talk:1},big:{tight:1.4,up:1.2,work:1}}[d]||{},B={flow:1.2,up:1.4,walk:.7,tight:.8,read:.7,work:.6,plants:.6,clear:.5,door:.6,talk:.4};let a=0,n=0;for(const k in B){const w=B[k]+(W[k]||0);a+=w*v[k];n+=w}r.v=v;r.gone=gone;r.score=a/n-r.gone.length*.05;r.fit=r.score-bad*.6;return r}
/* what is wrong with a layout, worst first, and which pieces to blame */
const IN=v=>Math.round(v*12)+' in';
function gripes(r){const o=[];r.T.forEach(t=>t.who.forEach(([a,b,d])=>o.push([d+.5,P[b]?`${kind(a).n} runs into the ${kind(b).n.toLowerCase()}`:b==='wall'?`${kind(a).n} is through a wall`:b==='window'?`${kind(a).n} blocks a window`:/door/.test(b)?`${kind(a).n} stops the ${b}`:`${kind(a).n} blocks the ${b}`,[a,b]])));
 r.modes&&r.modes.forEach((m,i)=>{if(!m.thru)o.push([1.4,'No way through from door to door',[]]);else if(m.thru.wide<2.2)o.push([2.3-m.thru.wide,`Only ${IN(m.thru.wide)} to walk through, door to door`,[]]);for(const k in m.up){const[c,w,way]=m.up[k];if(c<(w?2.4:1.9))o.push([(w?2.55:2.05)-c,`Only ${IN(c)} to get up from the ${kind(k).n.toLowerCase()}`,[k]]);if(!way)o.push([.9,`You cannot reach the ${kind(k).n.toLowerCase()}`,[k]])}});
 if(r.face<.7)o.push([1,'Armchair has its back to the others',['arm']]);
 const s=new Set();return o.sort((a,b)=>b[0]-a[0]).filter(q=>!s.has(q[1])&&s.add(q[1]))}
const API={gripes,X0,X1,Y0,Y1,ROOM,DOORS,SHELF,CLOSET,WINDOWS,P,TODAY,D,kind,quad,at,over,rect,inPoly,slot,field,route,near,tangle,judge,grade,fwd};
if(typeof module!=='undefined')module.exports=API;else root.ROOMS=API;
})(typeof self!=='undefined'?self:this);
