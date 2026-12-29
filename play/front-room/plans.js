/* The front room: what is in it, six ways to set it up, and the checks. Feet, as in the house model.
   x runs left to right, y runs from the street wall up to the closet. Turn 0 = back toward the closet, 90 = back to the left wall,
   180 = back to the street, 270 = back to the right wall. */
(function(root){
'use strict';
/* inside faces of the walls */
const ROOM=[[56.72,2.9],[71.62,2.9],[71.62,13.78],[60.28,13.78],[60.28,16.28],[56.72,16.28]];
const DOORS=[
  {id:'entry',n:'Door to the front entry',sweep:[56.7,3.95,59.05,6.1],hinge:[56.6,3.7],r:2.4,a0:0,a1:90,at:[58,4.9]},
  {id:'hall',n:'Door to the hall',sweep:[57.1,13.85,59.8,16.3],hinge:[57.1,16.4],r:2.7,a0:-90,a1:0,at:[58.5,15.2]}];
const CLOSET=[61,12,66,13.78];                         /* standing room in front of the sliding doors */
const SHELF=[56.7,7.4,57.65,12.8];                     /* built-in shelves on the left wall */
/* id, model in room.js, name, width along the back, depth. walk = you can step through it (a chair you push in) */
const P={
  desk:{m:'rosedesk',n:'Rosewood desk',w:4.3,d:2.1},
  seat:{m:'hatchair',n:'Desk chair',w:1.7,d:1.7,soft:1},
  arm:{m:'slip',n:'Armchair',w:2.2,d:2.4},
  octo:{m:'octo',n:'Eight-sided table',w:1.9,d:1.5},
  oak:{m:'oakcase',n:'Low oak bookcase',w:3.6,d:1},
  darkR:{m:'shelfr',n:'Dark bookcase',w:3.1,d:1.1},
  darkL:{m:'shelfl',n:'Dark bookcase by the door',w:3,d:1.05},
  bench:{m:'bench2',n:'Plants',w:4.3,d:1.3},
  file:{m:'filecab',n:'File cabinet and cactus',w:1.4,d:1.6},
  ficus:{m:'ficus',n:'Ficus',w:1.3,d:1.3},
  money:{m:'money',n:'Money tree',w:1,d:1},
  lamp5:{m:'lamp5',n:'Five-shade lamp',w:1,d:1},
  lamp:{m:'lampf',n:'Floor lamp',w:.9,d:.9},
  stool:{m:'wstool',n:'Wood chair',w:1.5,d:1.5,soft:1}
};
/* six builds, every one from the same three white cases: A has the open shelves, B and C are the pair under the board.
   parts: [case, x, y, turn, height off the floor]; tops: [x, y, w, d, height, kind] */
const H=2.51;
const BUILDS={
  today:{n:'The pair with a board on top',u:[{n:'Pair with cutting board',w:2.6,d:2.6,c:[['B',-.64,0,270,0],['C',.64,0,90,0]],board:1},{n:'Third case',w:2.51,d:1.28,c:[['A',0,0,0,0]]}],note:'What is there now.'},
  edge:{n:'Low wall with a worktop',u:[{n:'Low wall',w:7.7,d:1.7,c:[['B',-2.52,0,180,0],['A',0,0,180,0],['C',2.52,0,180,0]],t:[[0,0,7.7,1.7,H,'maple']]}],note:'All three in a row under one long top. The hallway gets a clean side. The studio gets 7 ft 8 in of counter with twelve cubbies under it.',buy:'One top 92 by 20 in. Screw the cases to each other so the row cannot shift.'},
  island:{n:'Three-case island',u:[{n:'Island',w:4.6,d:2.7,c:[['B',-.95,.64,0,.12],['C',-.95,-.64,180,.12],['A',.945,0,270,.12]],t:[[0,0,4.6,2.7,H+.12,'maple']],roll:1}],note:'Two cases back to back, one across the end, one maple top. Cubbies open on three sides.',buy:'One top 55 by 32 in, a paper roll and holder, eight locking casters.'},
  carts:{n:'Two carts and a supply case',u:[{n:'Cart 1',w:2.7,d:1.5,c:[['B',0,0,0,.25]],t:[[0,0,2.7,1.5,H+.25,'walnut']],roll:1},{n:'Cart 2',w:2.7,d:1.5,c:[['C',0,0,180,.25]],t:[[0,0,2.7,1.5,H+.25,'walnut']],roll:1},{n:'Supply case',w:2.51,d:1.28,c:[['A',0,0,0,0]]}],note:'Two cases get their own wood top and wheels. The third stays put by the closet.',buy:'Two tops 32 by 18 in, eight locking casters.'},
  knee:{n:'Long top on two cases',u:[{n:'Sit-down table',w:6.2,d:2.5,c:[['B',-2.44,0,90,0],['C',2.44,0,270,0]],t:[[0,0,6.2,2.5,H,'white']],knee:1},{n:'Third case',w:2.51,d:1.28,c:[['A',0,0,0,0]]}],note:'A long top across two cases with 3 ft 7 in of leg room between them. The only build you can sit at properly.',buy:'One top 74 by 30 in.'}
};
const HOME={desk:[58.85,10,90],seat:[62.4,12.4,20],arm:[69.75,5.6,222],octo:[70.85,8.1,270],oak:[71.1,10.9,270],darkR:[70.05,3.46,180],darkL:[58.5,3.4,180],bench:[65.1,3.7,180],file:[61.7,3.75,180],ficus:[57.6,6.75,0],money:[68,4.4,0],lamp5:[60.6,7.3,0],lamp:[71.15,4.45,0],stool:[68.1,8.1,200],u0:[68.59,12.45,0],u1:[65.5,9.9,0]};
const LAYOUT=(o)=>Object.assign({},Object.fromEntries(Object.entries(HOME).filter(([k])=>k[0]!=='u'&&k!=='money')),o);
const PLANS=[
 {id:'today',n:'Today',build:'today',p:HOME,line:'The room as filmed.'},
 {id:'edge',n:'Hallway and studio',build:'edge',best:1,line:'Your three cases become a low wall. One side is the hallway, the other is a studio.',
  p:LAYOUT({u0:[62.85,6.8,90],desk:[67.1,8.9,90],seat:[69.15,8.95,270],bench:[66.2,3.55,180],file:[60.85,3.75,180],arm:[69.75,5.6,222],octo:[70.85,8,270],oak:[71.1,10.65,270],lamp5:[67.4,6.15,0],ficus:[70.95,13.15,0],stool:[64.7,6.6,90]}),
  why:'People keep crossing this room because it has two doors. So give them a real hallway, straight from door to door, and stop asking the whole room to be one. The built-in shelves on that side become the place where things land.',
  cost:'The desk leaves the built-in shelves, and you walk around the end of the low wall to get into the studio.'},
 {id:'island',n:'Worktable in the middle',build:'island',line:'One solid table with a wide top, close to the closet.',
  p:LAYOUT({desk:[58.85,9.4,90],seat:[60.75,9.4,270],u0:[66.1,8.5,0],stool:[69.1,8.7,270],lamp5:[61,3.6,0],bench:[65.6,3.55,180],file:[67,13,0],ficus:[62.5,3.7,0]}),
  why:'You can work from both long sides, so two people fit.',
  cost:'The hallway problem stays. People still cut past the table, and it will collect whatever they carry.'},
 {id:'carts',n:'Rolls away',build:'carts',line:'Two carts make a table when you need one, and clear out when you do not.',
  p:LAYOUT({desk:[58.85,9.4,90],seat:[60.75,9.4,270],u0:[66.2,9.05,0],u1:[66.2,7.55,180],u2:[69,13.05,0],stool:[68.7,8.4,270],lamp5:[61,3.6,0],bench:[65.6,3.55,180],ficus:[62.5,3.7,0],file:[66.95,12.95,0]}),
  why:'Each cart holds one job. Roll it to the desk or the window, finish, roll it back.',
  cost:'These tops are too small for a big sheet of paper, and a cart can shift when you saw or sew.'},
 {id:'sit',n:'Sit-down table',build:'knee',line:'A real table with leg room, set where the street light still reaches.',
  p:LAYOUT({desk:[58.85,9.4,90],seat:[60.75,9.4,270],u0:[65.8,8.6,0],u1:[69,13.05,0],stool:[65.8,6.9,180],lamp5:[61,3.6,0],bench:[65.6,3.55,180],ficus:[62.5,3.7,0],file:[66.95,12.95,0]}),
  why:'Sewing and drawing happen in a chair, and none of the other builds give your knees anywhere to go.',
  cost:'It is the biggest table, so it takes the most floor.'}
];
/* changes to the room itself. Each can be switched on and off in the page */
const ARCH=[
 {id:'ledge',n:'Plants go up',t:'A ledge the full width of the street window, 12 in deep, with a rail above it for hanging pots. The plants keep the only good light in the room and give back the floor. A slim grow light under the rail covers the dim hours.'},
 {id:'closet',n:'Closet doors off',t:'Take out the sliding doors, which always hide half the closet. Hang one linen curtain, put in shelves and a pegboard, and light it. The storage moves in there and out of the room.'},
 {id:'landing',n:'A place to land',t:'A runner from door to door, and three baskets in the built-in shelves by the path: coming in, going out, needs fixing. Things get dropped here because of the two doors. Now they have somewhere to go.'},
 {id:'light',n:'Three layers of light',t:'A long lamp over the worktop, a strip under the built-in shelves, and the lamps you already own by the chair and desk. The room is dim because one window does all the work.'}
];
/* ---------- geometry ---------- */
const spec=(id,b)=>id[0]==='u'?BUILDS[b].u[+id[1]]:P[id];
const ids=b=>[...Object.keys(P),...BUILDS[b].u.map((_,i)=>'u'+i)];
/* corners of a turned rectangle. Turn follows the house model: counterclockwise seen from above */
function quad(id,p,b,g=0){const s=spec(id,b),a=p[2]*Math.PI/180,c=Math.cos(a),n=Math.sin(a),w=s.w/2+g,d=s.d/2+g;return[[-w,-d],[w,-d],[w,d],[-w,d]].map(([x,y])=>[p[0]+x*c-y*n,p[1]+x*n+y*c])}
const inPoly=(p,P)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
/* overlap depth of two convex shapes, 0 if apart */
function over(A,B){let m=9e9;for(const Q of[A,B])for(let i=0;i<Q.length;i++){const a=Q[i],b=Q[(i+1)%Q.length],nx=b[1]-a[1],ny=a[0]-b[0],l=Math.hypot(nx,ny);let a0=9e9,a1=-9e9,b0=9e9,b1=-9e9;for(const q of A){const v=(q[0]*nx+q[1]*ny)/l;a0=Math.min(a0,v);a1=Math.max(a1,v)}for(const q of B){const v=(q[0]*nx+q[1]*ny)/l;b0=Math.min(b0,v);b1=Math.max(b1,v)}const o=Math.min(a1,b1)-Math.max(a0,b0);if(o<=0)return 0;m=Math.min(m,o)}return m}
const rect=r=>[[r[0],r[1]],[r[2],r[1]],[r[2],r[3]],[r[0],r[3]]];
const WALLX=[rect([50,-5,56.72,30]),rect([71.62,-5,80,30]),rect([50,-5,80,2.9]),rect([60.28,13.78,80,30]),rect([50,16.28,80,30])];
/* does this piece fit here: off the walls and other furniture */
function clash(st,id,p,slack=.12){const q=quad(id,p,st.build);for(const w of WALLX)if(over(q,w)>slack)return'wall';for(const o in st.p){if(o===id||!st.p[o])continue;const a=spec(id,st.build),b=spec(o,st.build);if((a.soft&&b.knee)||(b.soft&&a.knee)||(a.soft&&o==='desk')||(b.soft&&id==='desk'))continue;if(over(q,quad(o,st.p[o],st.build))>slack)return o}return''}
/* ---------- walking: a grid of 3 in cells, each knowing its distance to the nearest thing ---------- */
const C=.25,X0=56,Y0=2.5,NX=65,NY=57;
function field(st){const Q=[];for(const id in st.p)if(st.p[id]&&!spec(id,st.build).soft)Q.push(quad(id,st.p[id],st.build));Q.push(rect(SHELF));const f=new Float32Array(NX*NY);
  const seg=(p,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy)));return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dy)};
  for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const p=[X0+(i+.5)*C,Y0+(j+.5)*C];if(!inPoly(p,ROOM)){f[j*NX+i]=-1;continue}let d=9;for(let k=0;k<ROOM.length;k++)d=Math.min(d,seg(p,ROOM[k],ROOM[(k+1)%ROOM.length]));for(const q of Q){if(inPoly(p,q)){d=-1;break}for(let k=0;k<4;k++)d=Math.min(d,seg(p,q[k],q[(k+1)%4]))}f[j*NX+i]=d}return f}
/* path from a to b that keeps the most room, then the shortest of those. wide = narrowest place on it, in feet */
const cell=p=>[Math.round((p[0]-X0)/C-.5),Math.round((p[1]-Y0)/C-.5)];
function near(f,p,r=1.6){const[i0,j0]=cell(p);let b=null;for(let j=Math.max(0,j0-7);j<=Math.min(NY-1,j0+7);j++)for(let i=Math.max(0,i0-7);i<=Math.min(NX-1,i0+7);i++){const d=Math.hypot(i-i0,j-j0)*C;if(d>r||f[j*NX+i]<.7)continue;const s=d-Math.min(1.2,f[j*NX+i])*.8;if(!b||s<b[0])b=[s,j*NX+i]}return b?b[1]:-1}
function dij(f,s,min){const D=new Float64Array(NX*NY).fill(1e9),V=new Int32Array(NX*NY).fill(-1),B=[[s]];D[s]=0;for(let k=0;k<B.length;k++){const b=B[k];if(!b)continue;for(let h=0;h<b.length;h++){const c=b[h],d=D[c];if((d*8|0)<k)continue;const x=c%NX,y=c/NX|0;for(let a=-1;a<2;a++)for(let e=-1;e<2;e++){if(!a&&!e)continue;const X=x+a,Y=y+e;if(X<0||Y<0||X>=NX||Y>=NY)continue;const n=Y*NX+X;if(f[n]<min)continue;const v=d+Math.hypot(a,e)*C*(1+.35*Math.max(0,1.5-f[n]));if(v<D[n]-1e-6){D[n]=v;V[n]=c;const q=v*8|0;(B[q]||(B[q]=[])).push(n)}}}}return[D,V]}
function route(f0,a,b){const s=near(f0,a),t=near(f0,b);if(s<0||t<0)return null;const f=f0.slice();for(const e of[s,t])for(let j=-5;j<6;j++)for(let i=-5;i<6;i++){const X=e%NX+i,Y=(e/NX|0)+j;if(X>=0&&Y>=0&&X<NX&&Y<NY&&Math.hypot(i,j)<5.2&&f0[Y*NX+X]>=.7)f[Y*NX+X]=Math.max(f[Y*NX+X],1.7)}let lo=null;for(const m of[1.6,1.5,1.375,1.25,1.125,1,.9,.8,.7]){const[D,V]=dij(f,s,m);if(D[t]<1e8){lo=[D,V,m];break}}if(!lo)return null;const[D,V]=lo,pt=[];let c=t,w=1.5,pin=null;while(c>=0){pt.push([X0+(c%NX+.5)*C,Y0+((c/NX|0)+.5)*C]);if(f[c]<w){w=f[c];pin=pt[pt.length-1]}c=V[c]}pt.reverse();let L=0;for(let i=1;i<pt.length;i++)L+=Math.hypot(pt[i][0]-pt[i-1][0],pt[i][1]-pt[i-1][1]);return{pt,len:L,wide:w*2,pin}}
/* ---------- what a layout does ---------- */
function where(st){const d=st.p.desk,a=d?d[2]*Math.PI/180:0,seat=d?[d[0]+Math.sin(a)*2,d[1]-Math.cos(a)*2]:null;let t=null;const B=BUILDS[st.build];
  let bi=B.u.findIndex(u=>u.t||u.board);const main=st.p['u'+bi];if(main){const q=[];for(const id of ids(st.build)){if(id[0]!=='u'||!st.p[id]||!(spec(id,st.build).t||spec(id,st.build).board))continue;q.push(quad(id,st.p[id],st.build))}t={quads:q,c:main}}return{seat,face:d?[-Math.sin(a),Math.cos(a)]:null,table:t}}
function sees(st,from,to){for(let i=0;i<ROOM.length;i++){const a=ROOM[i],b=ROOM[(i+1)%ROOM.length];if(cross(from,to,a,b))return false}for(const id of['darkR','darkL'])if(st.p[id]){const q=quad(id,st.p[id],st.build);for(let i=0;i<4;i++)if(cross(from,to,q[i],q[(i+1)%4]))return false}for(let i=0;i<4;i++)for(const u of ids(st.build))if(u[0]==='u'&&spec(u,st.build).tall&&st.p[u]){const q=quad(u,st.p[u],st.build);if(cross(from,to,q[i],q[(i+1)%4]))return false}return true}
function cross(a,b,c,d){const o=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);return o(a,b,c)*o(a,b,d)<0&&o(c,d,a)*o(c,d,b)<0}
function report(st){const f=field(st),w=where(st),r={},Q=[];for(const id in st.p)if(st.p[id])Q.push([id,quad(id,st.p[id],st.build)]);
  r.doors=DOORS.map(d=>{const h=Q.find(([id,q])=>over(q,rect(d.sweep))>.15);return{id:d.id,n:d.n,ok:!h,by:h&&h[0]}});
  const cl=Q.filter(([id,q])=>!spec(id,st.build).soft&&over(q,rect(CLOSET))>.15).map(q=>q[0]);r.closet={ok:!cl.length,by:cl[0]};
  const E=[58.6,5.2],Hh=[58.6,14.6],Cl=[63.5,12.6];r.through=route(f,E,Hh);r.toCloset=route(f,Hh,Cl);
  const side=[];if(w.table)for(const q of w.table.quads)for(let i=0;i<4;i++){const a=q[i],b=q[(i+1)%4],L=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=(b[1]-a[1])/L,ny=-(b[0]-a[0])/L;let ok=0;for(const t of[.25,.5,.75]){const p=[a[0]+(b[0]-a[0])*t+nx*1.05,a[1]+(b[1]-a[1])*t+ny*1.05],[ci,cj]=cell(p);if(ci>=0&&cj>=0&&ci<NX&&cj<NY&&f[cj*NX+ci]>.55)ok++}if(ok>=2)side.push({p:[(a[0]+b[0])/2+nx*1.2,(a[1]+b[1])/2+ny*1.2],L})}
  r.sides=side.length;r.edge=side.reduce((s,q)=>s+q.L,0);
  if(side.length){const T=side.map(s=>[route(f,Cl,s.p),s]).filter(q=>q[0]).sort((a,b)=>a[0].len-b[0].len)[0];if(T){r.toTable=T[0];const S=w.seat&&side.map(s=>route(f,s.p,w.seat)).filter(Boolean).sort((a,b)=>a.len-b.len)[0];if(S)r.toDesk=S}}
  if(!r.toDesk&&w.seat)r.deskOnly=route(f,Cl,w.seat);
  r.trip=(r.toTable?r.toTable.len:0)+(r.toDesk?r.toDesk.len:0);
  let a=0,n=0,big=0;for(let i=0;i<f.length;i++)if(f[i]>-1||inPoly([X0+(i%NX+.5)*C,Y0+((i/NX|0)+.5)*C],ROOM)){n++;if(f[i]>0)a++;big=Math.max(big,f[i])}r.open=a/n;r.circle=big*2;
  if(w.seat){r.seesEntry=sees(st,w.seat,[56.9,4.9])&&(w.face[0]*(56.9-w.seat[0])+w.face[1]*(4.9-w.seat[1])>-Math.hypot(56.9-w.seat[0],4.9-w.seat[1])*.35);r.seesHall=sees(st,w.seat,[58.45,16.2])&&(w.face[0]*(58.45-w.seat[0])+w.face[1]*(16.2-w.seat[1])>0)}
  r.top=BUILDS[st.build].u.reduce((s,u)=>s+(u.board?u.w*u.d:u.t?u.t.reduce((q,t)=>q+t[2]*t[3],0):0),0);
  r.moved=Object.keys(P).filter(id=>st.p[id]&&HOME[id]&&!P[id].soft&&Math.hypot(st.p[id][0]-HOME[id][0],st.p[id][1]-HOME[id][1])>1.2);return r}
const state=pl=>({build:pl.build,p:Object.fromEntries(Object.entries(pl.p).map(([k,v])=>[k,v.slice()]))});
const API={ARCH,ROOM,DOORS,CLOSET,SHELF,P,BUILDS,HOME,PLANS,H,spec,ids,quad,over,inPoly,rect,clash,report,where,state,route,field};
if(typeof module!=='undefined')module.exports=API;else root.ROOMS=API;
})(typeof self!=='undefined'?self:this);
