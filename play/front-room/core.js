/* Front room: the room, the pieces, the measuring and the search. Runs in the page and in Node.
   One cell is 10 cm. x runs left to right, y runs up from the street wall. Turn 0 = back to the top wall,
   1 = back to the left wall, 2 = back to the street, 3 = back to the right wall. */
(function(root){
'use strict';
const W=47,H=43,N=W*H, CELL_FT=.32808;
const inside=(x,y)=>x>=0&&y>=0&&(y<35?x<W:x<12&&y<H);
const ROOM={
  poly:[[0,0],[47,0],[47,35],[12,35],[12,43],[0,43]],
  entry:{n:'Entry door',swing:[0,4,7,11],at:[1,7.5]},
  hall:{n:'Hall door',swing:[2,35,10,43],at:[6,42]},
  closet:{n:'Closet',front:[14,28,29,35],at:[21,34]},
  windows:[{n:'Street window',line:[18,0,37,0],at:[27.5,0],strip:[18,0,37,5]},{n:'Side window',line:[47,7,47,16],at:[47,11.5],strip:[42,7,47,16]}],
  shelf:[0,15,3,31], up:310
};
/* w runs along the back, d is depth. chair: the last 6 cells of depth are the seat, open to walk through. */
const PIECES={
  desk:{n:'Rosewood desk',w:13,d:12,chair:6},
  plants:{n:'Plant bench',w:13,d:5,back:1},
  chair:{n:'Armchair',w:8,d:8},
  octo:{n:'Side table',w:6,d:5},
  oak:{n:'Oak bookcase',w:11,d:3,back:1,tall:1},
  darkA:{n:'Dark bookcase',w:10,d:4,back:1,tall:1},
  darkB:{n:'Small bookcase',w:9,d:3,back:1,tall:1},
  ficus:{n:'Ficus',w:5,d:5,tall:1},
  lamp:{n:'Floor lamp',w:3,d:3},
  lamp5:{n:'Five-shade lamp',w:3,d:3},
  case1:{n:'White case',w:8,d:4,back:1,cube:4},
  case2:{n:'White case',w:8,d:4,back:1,cube:4},
  case3:{n:'White case',w:8,d:4,back:1,cube:4}
};
/* Builds. use = how many of the three cases already in the room go into it. tall2 = 2 by 4 cases to buy. */
const KITS={
  board:{n:'Board on two cases',w:8,d:8,use:2,cube:8,sit:0,wheels:0,note:'What is there today: two cases back to back with a cutting board on top.'},
  paper:{n:'Paper-roll table',w:16,d:8,top:112,use:3,cube:12,sit:2,wheels:1,note:'Two cases back to back, one across the end, a roll of kraft paper over the top. Two stools tuck under the overhang.'},
  sewing:{n:'Sewing table',w:15,d:9,use:3,cube:12,sit:1,wheels:1,note:'The same three-case pinwheel under a thick maple top, with drawers in the end case.'},
  knee:{n:'Knee-space table',w:18,d:10,use:3,cube:12,sit:2,wheels:1,note:'Three cases set apart under one big top, so you can pull a stool right in.'},
  twin:{n:'Twin carts',w:9,d:6,two:1,use:2,cube:8,sit:0,wheels:1,note:'Two cases, each with its own wood top. Push them together or roll them apart.'},
  grid:{n:'Long cutting table',w:18,d:10,use:0,tall2:2,cube:16,sit:0,wheels:1,note:'Two tall cases on their sides, back to back, under one gridded cutting top.'},
  cart:{n:'Single cart',w:9,d:5,use:1,cube:4,sit:0,wheels:1,note:'One case on wheels with two drawers and a pine top. The smallest of them.'},
  island:{n:'Fixed island',w:16,d:9,use:0,tall2:2,cube:16,sit:0,wheels:0,note:'Two tall cases on short metal feet under a gray top. It stays where you put it.'}
};
const isKit=id=>id==='kitA'||id==='kitB';
const spec=(id,kit)=>isKit(id)?KITS[kit]:PIECES[id];
const dims=(id,r,kit)=>{const s=spec(id,kit);return r&1?[s.d,s.w]:[s.w,s.d]};
const idsFor=kit=>{const k=KITS[kit],out=['kitA'];if(k.two)out.push('kitB');for(const id in PIECES)if(!/^case/.test(id)||+id[4]>k.use)out.push(id);return out};
/* the part of a piece you cannot walk through, and the seat of the desk */
function solid(id,p,kit){const[w,h]=dims(id,p.r,kit),c=spec(id,kit).chair||0;let b=[p.x,p.y,p.x+w,p.y+h];
  if(c){if(p.r===0)b[1]+=c;else if(p.r===1)b[2]-=c;else if(p.r===2)b[3]-=c;else b[0]+=c}return b}
function seatBox(p){const s=solid('desk',p),[w,h]=dims('desk',p.r);return p.r===0?[p.x,p.y,p.x+w,s[1]]:p.r===1?[s[2],p.y,p.x+w,p.y+h]:p.r===2?[p.x,s[3],p.x+w,p.y+h]:[p.x,p.y,s[0],p.y+h]}
const FACE=[[0,1],[-1,0],[0,-1],[1,0]];          /* where you look when you sit at a desk with this turn */
const full=(id,p,kit)=>{const[w,h]=dims(id,p.r,kit);return[p.x,p.y,p.x+w,p.y+h]};
const hit=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3];
const boxIn=b=>b[0]>=0&&b[1]>=0&&b[2]<=W&&b[3]<=H&&(b[3]<=35||b[2]<=12);
const area=b=>(b[2]-b[0])*(b[3]-b[1]), mid=b=>[(b[0]+b[2])/2,(b[1]+b[3])/2];
/* player rule: stay in the room, do not pass through another piece */
function fits(st,id,p){const b=full(id,p,st.kit);if(!boxIn(b))return false;for(const o in st.p)if(o!==id&&st.p[o]&&hit(b,full(o,st.p[o],st.kit)))return false;return true}
/* planner rule: doors must also swing and the tall pieces stay out from under the wall shelf */
function legal(st,id,p){const b=full(id,p,st.kit);if(!boxIn(b)||hit(b,ROOM.entry.swing)||hit(b,ROOM.hall.swing))return false;if(spec(id,st.kit).tall&&hit(b,ROOM.shelf))return false;for(const o in st.p)if(o!==id&&st.p[o]&&hit(b,full(o,st.p[o],st.kit)))return false;return true}

const TODAY={kit:'board',p:{kitA:{x:33,y:27,r:0},desk:{x:4,y:16,r:1},plants:{x:20,y:0,r:2},chair:{x:36,y:7,r:0},octo:{x:42,y:15,r:3},oak:{x:44,y:21,r:3},darkA:{x:37,y:0,r:2},darkB:{x:1,y:0,r:2},ficus:{x:0,y:11,r:0},lamp:{x:44,y:4,r:0},lamp5:{x:11,y:13,r:0},case3:{x:24,y:21,r:0}}};
const copy=s=>({kit:s.kit,p:Object.fromEntries(Object.entries(s.p).map(([k,v])=>[k,v?{x:v.x,y:v.y,r:v.r}:null]))});

/* ---------- measuring ---------- */
const sat=new Int32Array((W+1)*(H+1)), occ=new Uint8Array(N), tall=new Uint8Array(N), firm=new Uint8Array(N);
const outside=new Uint8Array(N);for(let y=0;y<H;y++)for(let x=0;x<W;x++)outside[y*W+x]=inside(x,y)?0:1;
const FLOOR=outside.reduce((s,v)=>s+1-v,0);
const sum=(x0,y0,x1,y1)=>sat[y1*(W+1)+x1]-sat[y0*(W+1)+x1]-sat[y1*(W+1)+x0]+sat[y0*(W+1)+x0];
function paint(st){occ.set(outside);tall.fill(0);firm.fill(0);for(const id in st.p){const p=st.p[id];if(!p)continue;const b=solid(id,p,st.kit),t=spec(id,st.kit).tall;for(let y=Math.max(0,b[1]);y<b[3]&&y<H;y++)for(let x=Math.max(0,b[0]);x<b[2]&&x<W;x++){occ[y*W+x]=1;if(t){tall[y*W+x]=1;if(id!=='ficus')firm[y*W+x]=1}}}
  for(let y=0;y<H;y++){let run=0;for(let x=0;x<W;x++){run+=occ[y*W+x];sat[(y+1)*(W+1)+x+1]=sat[y*(W+1)+x+1]+run}}}
/* walking distance for a body k cells wide, from any spot touching the start boxes. Straight step 5, diagonal 7. */
const Q=Array.from({length:8},()=>[]);
function walk(k,starts){const D=new Int32Array(N).fill(-1),open=(x,y)=>x>=0&&y>=0&&x+k<=W&&y+k<=H&&sum(x,y,x+k,y+k)===0;for(const q of Q)q.length=0;let live=0;
  for(const b of starts)for(let y=Math.max(0,b[1]-k);y<=Math.min(H-k,b[3]);y++)for(let x=Math.max(0,b[0]-k);x<=Math.min(W-k,b[2]);x++){const dx=x+k<=b[0]||x>=b[2],dy=y+k<=b[1]||y>=b[3];if(dx&&dy)continue;if(D[y*W+x]<0&&open(x,y)){D[y*W+x]=0;Q[0].push(y*W+x);live++}}
  for(let d=0;live;d++){const q=Q[d&7];for(let i=0;i<q.length;i++){const c=q[i];live--;if(D[c]!==d)continue;const x=c%W,y=c/W|0;for(let j=0;j<8;j++){const X=x+DX[j],Y=y+DY[j];if(X<0||Y<0||X>=W||Y>=H)continue;const n=Y*W+X,e=d+(j<4?5:7);if((D[n]<0||D[n]>e)&&open(X,Y)&&(j<4||(open(X,y)&&open(x,Y)))){D[n]=e;Q[e&7].push(n);live++}}}q.length=0}
  return D}
const DX=[1,-1,0,0,1,1,-1,-1],DY=[0,0,1,-1,1,-1,1,-1];
/* best arrival at a box, or -1 */
function arrive(D,k,b){let best=-1,at=-1;for(let y=Math.max(0,b[1]-k);y<=Math.min(H-k,b[3]);y++)for(let x=Math.max(0,b[0]-k);x<=Math.min(W-k,b[2]);x++){if((x+k<=b[0]||x>=b[2])&&(y+k<=b[1]||y>=b[3]))continue;const d=D[y*W+x];if(d>=0&&(best<0||d<best)){best=d;at=y*W+x}}return[best,at]}
function trail(D,k,at){const out=[];let c=at,g=0;while(c>=0&&g++<400){out.push([c%W+k/2,(c/W|0)+k/2]);if(D[c]===0)break;let n=-1,b=D[c];const x=c%W,y=c/W|0;for(let j=0;j<8;j++){const X=x+DX[j],Y=y+DY[j];if(X<0||Y<0||X>=W||Y>=H)continue;const d=D[Y*W+X];if(d>=0&&d<b){b=d;n=Y*W+X}}c=n}return out}
function clearLine(a,b){const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*1.5);for(let i=1;i<n;i++){const x=Math.floor(a[0]+(b[0]-a[0])*i/n),y=Math.floor(a[1]+(b[1]-a[1])*i/n);if(x<0||y<0||x>=W||y>=H)continue;if(tall[y*W+x])return false;if(!inside(x,y)&&!(x>=0&&x<12))return false}return true}
const DOORK=[[0,4,1,11],[2,42,10,43]];
const norm=a=>((a%360)+360)%360, gap=(a,b)=>{const d=Math.abs(norm(a)-norm(b));return Math.min(d,360-d)};
const SECT=['N','NE','E','SE','S','SW','W','NW'], sector=b=>SECT[Math.round(norm(b)/45)%8];
const bearing=(st,p,up)=>{const dx=p[0]-23.5,dy=p[1]-17.5;return Math.hypot(dx,dy)<6?null:norm(up+Math.atan2(dx,dy)*180/Math.PI)};

function measure(st,opt={}){paint(st);const m={},P=st.p,K=KITS[st.kit],up=opt.up??ROOM.up,seven=7;
  const ks=['kitA','kitB'].filter(i=>P[i]).map(i=>solid(i,P[i],st.kit));m.kits=ks;
  m.doors=[ROOM.entry,ROOM.hall].filter(d=>!Object.keys(P).some(i=>P[i]&&hit(full(i,P[i],st.kit),d.swing))).length;
  const c=ROOM.closet.front;let cf=0;for(let x=c[0];x<c[2];x++){let ok=1;for(let y=c[1];y<c[3];y++)if(occ[y*W+x]){ok=0;break}cf+=ok}m.closet=cf/(c[2]-c[0]);
  const start=ks.length?ks:[DOORK[0]],D=walk(seven,start),stops={entry:[0,4,1,11],hall:[2,42,10,43],closet:[14,34,29,35]};
  const go={};m.lost=0;for(const s in stops){go[s]=arrive(D,seven,stops[s]);if(go[s][0]<0)m.lost++}
  if(!ks.length)m.lost++;
  m.dist={entry:go.entry[0],hall:go.hall[0],closet:go.closet[0]};
  if(P.desk){const s=seatBox(P.desk),f=FACE[P.desk.r],a=mid(s),v=P.desk.r;m.seat=a;m.face=f;
    go.desk=arrive(D,seven,s);if(go.desk[0]<0)m.lost++;
    m.sees=[ROOM.entry,ROOM.hall].filter(d=>{const dx=d.at[0]-a[0],dy=d.at[1]-a[1],L=Math.hypot(dx,dy)||1;return (dx*f[0]+dy*f[1])/L>=0&&clearLine(a,d.at)}).length;
    /* what is behind the chair */
    let back=9;for(let k=0;k<9;k++){const x=Math.floor(a[0]-f[0]*(3+k)),y=Math.floor(a[1]-f[1]*(3+k));if(!inside(x,y)||firm[y*W+x]){back=k;break}}
    const bx=a[0]-f[0]*(3+back),by=a[1]-f[1]*(3+back),win=(by<0.6&&bx>18&&bx<37)||(bx>46.4&&by>7&&by<16);m.back=back<=2&&!win?1:back<=2?.4:back<=5?.3:0;m.backWin=win&&back<=2;
    m.inRush=a[1]>3&&a[1]<16; m.inHall=a[0]>1&&a[0]<11;
    let ah=0;for(let k=1;k<45;k++){const x=Math.floor(a[0]+f[0]*k),y=Math.floor(a[1]+f[1]*k);if(!inside(x,y)||tall[y*W+x])break;ah=k}m.ahead=ah;
    m.faceDeg=norm(up+[0,270,180,90][v]);m.deskAt=bearing(st,mid(solid('desk',P.desk)),up)}
  else{m.sees=0;m.back=0;m.ahead=0;m.inRush=m.inHall=false;m.faceDeg=null;m.deskAt=null}
  /* something at table height or taller crossing the line from the entry door to the side window */
  m.buffer=Object.keys(P).some(i=>{if(!P[i]||i==='lamp'||i==='lamp5')return false;const b=solid(i,P[i],st.kit);return b[0]>7&&b[2]<44&&Math.min(b[3],12)-Math.max(b[1],6)>=4});
  const steps=d=>d<0?0:d/5*.1/.7, dk=go.desk?go.desk[0]:-1;
  m.steps=m.lost?null:Math.round(steps(go.closet[0])+2*steps(Math.max(0,dk))+steps(go.hall[0]));
  m.go=go;m.D=D;
  m.table=ks.reduce((s,b)=>s+(K.top||area(b)),0)*.01;m.surface=m.table+(P.desk?.78:0);
  m.cubes=(ks.length?K.cube/(K.two?2:1)*ks.length:0)+['case1','case2','case3'].filter(i=>P[i]).length*4;
  let sides=0,smin=99;if(ks[0]){const b=ks[0],strip=[[b[0],b[3],b[2],b[3]+seven],[b[0],b[1]-seven,b[2],b[1]],[b[0]-seven,b[1],b[0],b[3]],[b[2],b[1],b[2]+seven,b[3]]];for(const s of strip){if(s[0]<0||s[1]<0||s[2]>W||s[3]>H)continue;if(sum(...s)<=area(s)*.06)sides++}}m.sides=sides;
  const kc=ks[0]?mid(ks[0]):[23,17];m.kc=kc;m.light=ks[0]?Math.max(0,1-Math.max(0,Math.min(...ROOM.windows.map(w=>Math.hypot(w.at[0]-kc[0],w.at[1]-kc[1])))-8)/26):0;
  let wb=0;for(const w of ROOM.windows){const s=w.strip;for(let y=s[1];y<s[3];y++)for(let x=s[0];x<s[2];x++)wb+=tall[y*W+x]}m.winBlock=wb;
  let used=0;for(let i=0;i<N;i++)used+=occ[i]&&!outside[i];m.used=used/FLOOR;m.floor=(FLOOR-used)*.01;
  let big=0;for(let y=0;y<35;y++)for(let x=0;x<W;x++)while(x+big+1<=W&&y+big+1<=35&&sum(x,y,x+big+1,y+big+1)===0)big++;m.open=big;
  let bn=0,bk=0,fr=0;for(const i in P){const q=P[i],s=spec(i,st.kit);if(!q||!s.back)continue;bn++;const b=full(i,q,st.kit),wall=q.r===0?(b[2]<=12&&b[3]>35?43:35)-b[3]:q.r===1?b[0]:q.r===2?b[1]:W-b[2];if(wall<=1)bk++;
    const f=q.r===0?[b[0],b[1]-5,b[2],b[1]]:q.r===1?[b[2],b[1],b[2]+5,b[3]]:q.r===2?[b[0],b[3],b[2],b[3]+5]:[b[0]-5,b[1],b[0],b[3]];f[0]=Math.max(0,f[0]);f[1]=Math.max(0,f[1]);f[2]=Math.min(W,f[2]);f[3]=Math.min(H,f[3]);fr+=Math.max(0,1-sum(...f)/Math.max(1,area(f)))}
  m.walls=bn?bk/bn:1;m.fronts=bn?fr/bn:1;
  if(P.plants){const a=mid(full('plants',P.plants)),d=Math.min(...ROOM.windows.map(w=>Math.hypot(w.at[0]-a[0],w.at[1]-a[1])));m.plants=Math.max(0,Math.min(1,1-(d-5)/14))}else m.plants=0;
  const nearSeat=i=>{if(!P[i])return 0;const a=mid(full(i,P[i]));let d=99;if(P.chair)d=Math.min(d,Math.hypot(a[0]-P.chair.x-4,a[1]-P.chair.y-4)-5);if(P.desk)d=Math.min(d,Math.hypot(a[0]-m.seat[0],a[1]-m.seat[1])-6);return Math.max(0,Math.min(1,1-(d-2)/9))};
  m.lamps=(nearSeat('lamp')+nearSeat('lamp5'))/2;
  let wx=0,wy=0,ww=0;for(const i in P)if(P[i]){const b=solid(i,P[i],st.kit),w=area(b)*(spec(i,st.kit).tall?2.2:1),a=mid(b);wx+=a[0]*w;wy+=a[1]*w;ww+=w}m.bal=ww?Math.max(0,1-Math.hypot(wx/ww-23.5,wy/ww-17.5)/11):0;
  if(P.desk&&ks[0]){const b=ks[0],s=solid('desk',P.desk),gx=Math.max(b[0]-s[2],s[0]-b[2],0),gy=Math.max(b[1]-s[3],s[1]-b[3],0);m.deskGap=Math.hypot(gx,gy)}else m.deskGap=30;
  const all=idsFor(st.kit);m.out=all.filter(i=>!P[i]).length;m.left=all.filter(i=>!P[i]);
  m.buy=(K.tall2||0);m.up=up;return m}

/* two people working at once: closet to table, and hall door to desk. Shared floor cells. */
function crossing(st,m){if(!m.kits.length||!st.p.desk||m.lost)return 60;const a=trail(m.D,7,m.go.closet[1]);const D2=walk(7,[seatBox(st.p.desk)]),h=arrive(D2,7,[2,42,10,43]);if(h[0]<0)return 60;const b=trail(D2,7,h[1]);let n=0;for(const p of a)if(b.some(q=>Math.abs(p[0]-q[0])<6&&Math.abs(p[1]-q[1])<6))n++;return n}

/* ---------- compass arithmetic, for the schools that use it ---------- */
const LO=[['NW'],['W'],['NE'],['S'],['N'],['SW'],['E'],['SE']].map(a=>a[0]);
function fly(c,back){const o={C:c};LO.forEach((s,i)=>o[s]=((c-1+(back?-1:1)*(i+1))%9+9)%9+1);return o}
const solarYear=d=>{const y=d.getFullYear();return d.getMonth()<1||(d.getMonth()===1&&d.getDate()<4)?y-1:y};
const yearStar=y=>((2024-y)%9+9+2)%9+1;
/* from 2020, a rat year: the branch sits at 30 degree steps */
const taiSui=y=>norm(((y-2020)%12)*30), killings=y=>[180,90,0,270][((y-2020)%4+4)%4];
const M24=['Ren','Zi','Gui','Chou','Gen','Yin','Jia','Mao','Yi','Chen','Xun','Si','Bing','Wu','Ding','Wei','Kun','Shen','Geng','You','Xin','Xu','Qian','Hai'];
const YANG=[1,0,0, 0,1,1, 1,0,0, 0,1,1, 1,0,0, 0,1,1, 1,0,0, 0,1,1], HOME={1:0,8:1,3:2,4:3,9:4,2:5,7:6,6:7};
function natal(period,facing){const b=fly(period),mi=d=>Math.floor(norm(d+22.5)/15),f=mi(facing),s=mi(facing+180);const go=i=>{const star=b[SECT[Math.floor(i/3)]],pal=star===5?Math.floor(i/3):HOME[star];return fly(star,!YANG[pal*3+i%3])};return{base:b,water:go(f),mountain:go(s),facing:M24[f],sitting:M24[s]}}
const KUA={1:['SE','E','S','N'],2:['NE','W','NW','SW'],3:['S','N','SE','E'],4:['N','S','E','SE'],6:['W','NE','SW','NW'],7:['NW','SW','NE','W'],8:['SW','NW','W','NE'],9:['E','SE','N','S']};
const deg=s=>SECT.indexOf(s)*45;

/* ---------- the twelve schools ---------- */
const clamp=v=>Math.max(0,Math.min(1,v)), band=(v,a,b,s)=>v<a?clamp(1-(a-v)/s):v>b?clamp(1-(v-b)/s):1;
/* each term: [what a person would call it, how well the plan does from 0 to 1] */
const T={
  walls:['Shelves back onto walls',m=>m.walls],fronts:['Shelves can be reached',m=>m.fronts],closet:['Closet opens',m=>clamp(m.closet/.85)],window:['Tall pieces off the windows',m=>clamp(1-m.winBlock/30)],
  plants:['Plants at a window',m=>m.plants],lamps:['A lamp by each seat',m=>m.lamps],
  sees:['Desk sees the doors',m=>m.sees/2],back:['Wall behind the desk chair',m=>m.back],calm:['Desk off the door lines',m=>(m.inRush?0:.6)+(m.inHall?0:.4)],buffer:['Something breaks the door-to-window line',m=>m.buffer?1:0],
  sides:['Room around the table',m=>clamp(m.sides/3)],around:['All four sides open',m=>m.sides/4],light:['Daylight on the table',m=>m.light],size:['Table size',m=>clamp(m.table/1.7)],cubes:['Cubbies',m=>clamp(m.cubes/20)],
  open:['One big open floor area',m=>clamp((m.open-9)/9)],steps:['Few steps per job',m=>m.steps==null?0:clamp(1-(m.steps-6)/14)],near:['Desk and table one turn apart',m=>band(m.deskGap,9,11,8)],
  ratio:['35 to 55 percent of the floor used',m=>band(m.used,.35,.55,.2)],balance:['Weight spread evenly',m=>m.bal],
  center:['Middle of the room',m=>clamp(1-Math.hypot(m.kc[0]-24,m.kc[1]-17)/16)],
  focal:['Good view from the hall door',(m,s)=>{const p=s.p.plants;if(!p)return 0;const a=mid(full('plants',p));return clamp(1-Math.abs(a[0]-22)/20)*(p.r===2?1:.4)}],
  ahead:['Open room in front of the desk',m=>clamp((m.ahead-8)/16)],
  success:['Desk faces your success direction',(m,s,o)=>m.faceDeg==null?0:clamp(1-Math.max(0,gap(m.faceDeg,deg(KUA[o.kua][0]))-22.5)/50)],
  stars:['Desk in a strong sector',(m,s,o)=>{if(m.deskAt==null)return .5;const t=o.chart[sector(m.deskAt)];return t===9?1:t===1?.9:t===8?.7:t===6||t===4?.45:t===5||t===2?0:.25}],
  heavy:['Heavy table in a quiet sector',(m,s,o)=>{const b=bearing(s,m.kc,m.up);if(b==null)return .4;const t=o.chart[sector(b)];return t===5||t===2?.2:t===8||t===6?1:.6}],
  wealth:['Plants in the far left corner',(m,s)=>{const p=s.p.plants;if(!p)return 0;const a=mid(full('plants',p));return clamp(1-Math.hypot(Math.max(0,32-a[0]),Math.max(0,a[1]-11))/16)}],
  middle:['Middle of the room stays clear',m=>{const b=m.kits[0];if(!b)return 1;const x=Math.max(0,Math.min(b[2],30)-Math.max(b[0],17)),y=Math.max(0,Math.min(b[3],24)-Math.max(b[1],11));return clamp(1-x*y/90)}],
  year:['Quiet in this year\'s hard sectors',(m,s,o)=>{let v=1;const b=bearing(s,m.kc,m.up);for(const p of[b,m.deskAt])if(p!=null){const t=o.annual[sector(p)];if(t===5)v-=.5;else if(t===2)v-=.25;else if(t===9||t===1)v+=.1}return clamp(v)}],
  jupiter:['Desk does not face the year\'s Tai Sui',(m,s,o)=>m.faceDeg==null?1:gap(m.faceDeg,taiSui(o.year))<=30?0:gap(m.faceDeg+180,killings(o.year))<=45?.3:1],
  chiral:['Raw on the left, finished on the right',(m,s)=>{if(!m.kits[0]||!m.seat)return 0;const f=m.face,l=[-f[1],f[0]],k=m.kits[0],cl=ROOM.closet.at,hl=ROOM.hall.at,d=(p,q)=>(p[0]-q[0])*l[0]+(p[1]-q[1])*l[1],kc=mid(k);return clamp(.5+d(cl,kc)/24)*.5+clamp(.5-d(hl,kc)/24)*.5}],
  apart:['Two people never cross',(m,s)=>clamp(1-crossing(s,m)/14)],
  small:['Only as much table as the job needs',m=>band(m.table,.45,1.1,.8)],
  dock:['Carts can park side by side',(m,s)=>{if(m.kits.length<2)return .55;const a=m.kits[0],b=m.kits[1],g=Math.max(a[0]-b[2],b[0]-a[2],0)+Math.max(a[1]-b[3],b[1]-a[3],0);return band(g,0,2,10)}],
  gaze:['Table looks to the window and the door',m=>clamp(.4*(m.light>.5)+.6*clearLine(m.kc,ROOM.hall.at))]
};
const BASE={walls:3,fronts:1.5,closet:2.5,window:1.5};
const V={
  path:['No 28 in walkway to every door, the closet and the desk',m=>m.lost>0],
  doors:['A door cannot open all the way',m=>m.doors<2],
  closet:['The closet is blocked',m=>m.closet<.55],
  blind:['The desk cannot see either door',m=>m.sees<1],
  noback:['Nothing solid behind the desk chair',m=>m.back<.9],
  rush:['The desk chair sits in the entry-door line',m=>m.inRush],
  wall:['The desk stares at a wall under 32 in away',m=>m.ahead<8],
  five:['The table is in this year\'s Five Yellow sector',(m,s,o)=>{const b=bearing(s,m.kc,m.up);return b!=null&&o.annual[sector(b)]===5}],
  sui:['The desk faces the year\'s Tai Sui',(m,s,o)=>m.faceDeg!=null&&gap(m.faceDeg,taiSui(o.year))<=15],
  cross:['The two work paths cross',(m,s)=>crossing(s,m)>3],
  far:['A job takes more than 14 steps',m=>m.steps==null||m.steps>14],
  aisle:['The aisle is not 35 to 43 in',m=>m.deskGap<9||m.deskGap>11],
  round:['You cannot walk around the table',m=>m.sides<4],
  tight:['Fewer than two sides of the table are open',m=>m.sides<2],
  swing:['Too much furniture for the room',m=>m.used>.55],
  far2:['The plants are not in the far left corner',(m,s)=>T.wealth[1](m,s)<.7]
};
const EVERY=['desk','plants','oak','darkA','darkB','ficus','lamp','lamp5','chair','octo','case1','case2','case3'], no=(...x)=>EVERY.filter(i=>!x.includes(i));
const SWARMS=[
 {id:'F1',g:'Feng shui',n:'Sightlines first',who:'Cliff Tan',keep:no('octo'),kits:['paper','twin'],w:{sees:3,back:3,calm:3,buffer:1.5,lamps:2,sides:1.5,light:1,open:1},v:['blind','noback','rush','tight'],idea:'No compass and no birthdays. A seat should have a wall behind it, see who comes in, and stay out of the line between a door and a window.',never:'A desk with its back to the door.',say:'Oh no: your back is to the door.'},
 {id:'F2',g:'Feng shui',n:'Star chart',who:'Joey Yap',keep:no('octo','lamp5'),kits:['island','sewing'],w:{stars:4,heavy:2,back:2,sees:1.5,sides:1,cubes:1},v:['tight'],idea:'Work out which sectors of the room are strong in this period, then put the desk in one and the heavy table in a quiet one.',never:'Lucky charms. Only real furniture counts.',compass:1},
 {id:'F3',g:'Feng shui',n:'Proportion and color',who:'Julie Khuu',keep:no(),kits:['sewing','knee'],w:{ratio:3,balance:3,focal:3,plants:1.5,lamps:1.5,sides:1,sees:1},v:['swing','tight'],idea:'It has to look designed. Fill about half the floor, spread the weight, and give the hall door something good to look at.',never:'Furniture out of scale with the room.'},
 {id:'F4',g:'Feng shui',n:'Personal direction',who:'Marie Diamond',keep:no('octo','darkB'),kits:['knee','cart'],w:{success:4,ahead:3,back:2,sees:1.5,sides:1,light:1},v:['wall'],idea:'Turn the desk to face your own success direction, with open room in front of you rather than a wall.',never:'A desk that stares at a blank wall.',compass:1,personal:1},
 {id:'F5',g:'Feng shui',n:'Read from the door',who:'Anjie Cho and Laura Morris',keep:no('octo','case3'),kits:['paper','cart'],w:{wealth:4,middle:3,plants:2,sees:1.5,back:1,light:1,sides:1},v:['doors','far2'],idea:'Ignore the compass. Stand in the hall door: the far left corner is for living things and the middle stays clear.',never:'Anything that stops a door opening fully.'},
 {id:'F6',g:'Feng shui',n:'This year\'s chart',who:'Lillian Too',keep:no('octo'),kits:['island','sewing'],w:{year:4,jupiter:3,back:1.5,sees:1,lamps:1,cubes:1,sides:1},v:['five','sui'],idea:'Some sectors are bad luck to disturb this year. Keep the work out of them and never sit facing the year\'s ruler.',never:'Work or building in the Five Yellow sector.',compass:1},
 {id:'K1',g:'Work flow',n:'Cockpit',who:'Margarete Schütte-Lihotzky',keep:no('octo','chair','lamp'),kits:['twin','cart'],w:{near:5,steps:3,light:3,cubes:1,open:1},v:['aisle','far'],idea:'One person, one turn. Pull desk and table close enough that you pivot instead of walking.',never:'An aisle wider than one person needs.'},
 {id:'K2',g:'Work flow',n:'Pin and thread',who:'Lillian Gilbreth',keep:no('octo'),kits:['sewing','paper'],w:{steps:6,sides:2,center:2,light:1,cubes:1},v:['far'],idea:'Run a thread along every trip in one job, then move things until the thread is short.',never:'Someone else\'s path through the middle of your job.'},
 {id:'K3',g:'Work flow',n:'Everything in its place',who:'Escoffier and Dan Charnas',keep:no('octo','lamp5'),kits:['knee','twin'],w:{chiral:5,sees:1.5,sides:2,cubes:2,steps:1.5},v:['tight'],idea:'Work moves one way, left to right: raw material from the closet, finished work toward the hall. Hands never cross.',never:'Finished work landing on the raw side.'},
 {id:'K4',g:'Work flow',n:'Chalk lines',who:'Richard and Maurice McDonald',keep:no('octo','chair','lamp','ficus','darkB'),kits:['grid','twin'],w:{apart:6,size:2,sides:2,steps:1,open:1},v:['cross'],idea:'Cut the list first, then draw the room in chalk and act it out. Two people should work at once and never cross.',never:'Two paths that cross.'},
 {id:'K5',g:'Work flow',n:'Small batches',who:'Taiichi Ohno and Shigeo Shingo',keep:no('octo','chair','darkB'),kits:['twin','cart'],w:{small:4,dock:3,steps:3,open:2,sides:1},v:['far'],idea:'An empty tabletop fills with half-done work. Keep it small, and roll in one loaded cart per job.',never:'A big bare surface to pile things on.'},
 {id:'K6',g:'Work flow',n:'Shared island',who:'Otl Aicher and Christopher Alexander',keep:no('octo','darkB','lamp5','case1'),kits:['grid','island'],w:{around:5,center:3,gaze:3,size:2,sees:1},v:['round'],idea:'Put the table in the middle so people face each other over it, with a way around all four sides.',never:'Working alone facing a wall.'}
];
const DEFAULT={up:ROOM.up,kua:1,year:2026,period:0};
function options(o={}){const q={...DEFAULT,...o};q.annual=fly(yearStar(q.year));q.chart=q.period?natal(q.period,norm(q.up+180)).water:fly(9);return q}
function judge(st,sw,o){const m=measure(st,o),w={...BASE,...sw.w},terms=[];let s=0,t=0;for(const k in w){const v=clamp(T[k][1](m,st,o));terms.push([k,v,w[k]]);s+=v*w[k];t+=w[k]}
  const bad=['path','doors','closet',...sw.v].filter((v,i,a)=>a.indexOf(v)===i&&V[v][1](m,st,o));
  return{m,terms,bad,score:Math.max(0,Math.round(1000*s/t-bad.length*80)/10),raw:s/t-bad.length*.08-m.lost*.06}}

/* ---------- the search: six workers at different temperatures that trade places ---------- */
function rng(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const list=(sw,kit)=>idsFor(kit).filter(i=>isKit(i)||sw.keep.includes(i));
function wallSpot(id,kit,R){const r=R()*4|0,[w,h]=dims(id,r,kit),ri=n=>Math.floor(R()*(n+1));if(r===0){if(R()<.1&&w<=2)return{x:ri(12-w),y:43-h,r};return{x:12+ri(Math.max(0,35-w)),y:35-h,r}}if(r===1)return{x:0,y:ri(35-h),r};if(r===2)return{x:ri(W-w),y:0,r};return{x:W-w,y:ri(35-h),r}}
function anySpot(id,kit,R){const r=R()*4|0,[w,h]=dims(id,r,kit);return{x:Math.floor(R()*(W-w+1)),y:Math.floor(R()*(35-h+1)),r}}
function scatter(ids,kit,R){for(let t=0;t<200;t++){const st={kit,p:{}};let ok=true;for(const id of [...ids].sort((a,b)=>area([0,0,...dims(b,0,kit)])-area([0,0,...dims(a,0,kit)]))){let k=0,p;do{p=spec(id,kit).back?wallSpot(id,kit,R):anySpot(id,kit,R)}while(!legal(st,id,p)&&++k<400);if(k>=400){ok=false;break}st.p[id]=p}if(ok)return st}return null}
function propose(st,ids,R){const id=ids[R()*ids.length|0],s=spec(id,st.kit),p=st.p[id],u=R();let q;
  if(u<.5){const j=R()<.6?1:4;q={x:p.x+Math.round((R()*2-1)*j),y:p.y+Math.round((R()*2-1)*j),r:p.r}}
  else if(u<.62)q={x:p.x,y:p.y,r:R()*4|0};
  else if(u<.72){const o=ids[R()*ids.length|0];if(o===id)return null;const a=st.p[id],b=st.p[o],n={kit:st.kit,p:{...st.p,[id]:null,[o]:null}},pa={x:b.x,y:b.y,r:s.back?b.r:a.r},pb={x:a.x,y:a.y,r:spec(o,st.kit).back?a.r:b.r};if(!legal(n,id,pa))return null;n.p[id]=pa;if(!legal(n,o,pb))return null;n.p[o]=pb;return n}
  else q=(s.back?R()<.95:R()<.25)?wallSpot(id,st.kit,R):anySpot(id,st.kit,R);
  if(!legal(st,id,q))return null;return{kit:st.kit,p:{...st.p,[id]:q}}}
/* returns an object you can step, so a page can show it working */
function search(sw,kit,o,seed,flip=1,ids=list(sw,kit),grade=judge){const R=rng(seed),T0=[.004,.009,.018,.035,.06,.1],F=s=>flip*grade(s,sw,o).raw;const reps=[];for(const t of T0){const s=scatter(ids,kit,R);if(s)reps.push({s,e:F(s),t})}
  const S={best:null,e:-1e9,evals:reps.length,trace:[],reps,step(n){for(let i=0;i<n;i++){const k=i%reps.length,a=reps[k];const q=propose(a.s,ids,R);if(q){const e=F(q);S.evals++;if(e>=a.e||R()<Math.exp((e-a.e)/a.t)){a.s=q;a.e=e;if(e>S.e+1e-9){S.e=e;S.best=copy(q);S.trace.push([S.evals,copy(q)])}}}
      if(i%60===59){const j=R()*(reps.length-1)|0,x=reps[j],y=reps[j+1];if(Math.log(R())<(y.e-x.e)*(1/x.t-1/y.t)){[x.s,y.s]=[y.s,x.s];[x.e,y.e]=[y.e,x.e]}}
      if(i%900===899){reps[0].s=copy(S.best);reps[0].e=S.e}}return S}};
  if(!reps.length)return null;for(const a of reps)if(a.e>S.e){S.e=a.e;S.best=copy(a.s)}S.trace.push([S.evals,copy(S.best)]);return S}

/* one school, start to finish: today, broken on purpose, build A, build B on the same budget, then the pick */
function pick(A,B,sw,o){const a=judge(A,sw,o),b=judge(B,sw,o);return a.bad.length!==b.bad.length?(a.bad.length<b.bad.length?0:1):a.score>=b.score?0:1}
const thin=(tr,n)=>{if(tr.length<=n)return tr;const o=[];for(let i=0;i<n;i++)o.push(tr[Math.round(Math.pow(i/(n-1),.7)*(tr.length-1))]);return o};
function run(sw,o,seed=1,steps=12000,seeds=2){const go=(kit,k)=>{let b=null,ev=0;for(let i=0;i<seeds;i++){const s=search(sw,kit,o,seed*101+k*13+i);if(!s)continue;s.step(steps);ev+=s.evals;if(!b||s.e>b.e)b=s}return b&&{s:b.best,trace:thin(b.trace,14),evals:ev}};
  const x=search(sw,sw.kits[0],o,seed*7+3,-1);x.step(2500);const A=go(sw.kits[0],1),B=go(sw.kits[1],2);return{id:sw.id,broken:x.best,A,B,win:pick(A.s,B.s,sw,o)}}

/* ---------- levels for the player ---------- */
const G={
  doors:['Both doors open all the way',m=>m.doors===2],closet:['Most of the closet is reachable',m=>m.closet>=.6],path:['A 28 in walkway to every door, the closet and the desk',m=>m.lost===0],
  sees2:['From the desk you can see both doors',m=>m.sees===2],back:['A wall or bookcase behind the desk chair',m=>m.back>=.9],calm:['The desk chair is out of both door lines',m=>!m.inRush&&!m.inHall],
  own:['A table made only from the three cases you have',m=>m.kits.length>0&&m.buy===0],size:['At least 11 sq ft of tabletop',m=>m.table>=1.03],three:['Three sides of the table open',m=>m.sides>=3],two:['Two sides of the table open',m=>m.sides>=2],
  light:['The table gets window light',m=>m.light>=.5],plants:['Plants at a window',m=>m.plants>=.6],cubes:['At least 12 cubbies',m=>m.cubes>=12],out:['No more than two pieces left in the hall',m=>m.out<=2],steps:['One job in 14 steps or fewer',m=>m.steps!=null&&m.steps<=14],
  big:['An open spot 6 ft 6 in square',m=>m.open>=20],
  win:['No tall piece across a window',m=>m.winBlock<=6]
};
const LEVELS=[
  {id:'clear',n:'Clear the way',t:'Start from the room as it is. Slide things until you can walk everywhere.',goals:['doors','closet','path','big'],start:'today'},
  {id:'table',n:'Build the table',t:'Your three white cases can become one real worktable. Pick a build and find it a home.',goals:['doors','path','own','size','two','light'],start:'today',kit:'sewing'},
  {id:'desk',n:'Turn the desk',t:'Today you sit facing the shelves. Find a spot where you see who comes in.',goals:['doors','path','sees2','back','calm'],start:'today'},
  {id:'maker',n:'Maker room',t:'All of it at once, with almost nothing left in the hall.',goals:['doors','closet','path','sees2','back','size','three','cubes','plants','win','out','steps'],start:'today',kit:'paper'},
  {id:'beat',n:'Beat a school',t:'Pick one of the twelve schools and score higher than its own plan.',goals:[],start:'today'}
];
/* biggest differences between two judged plans, for the reason line */
function why(a,b){return a.terms.map((t,i)=>[t[0],(t[1]-b.terms.find(q=>q[0]===t[0])[1])*t[2]]).sort((p,q)=>q[1]-p[1])}
/* the finished table is a kit; what is a cell in feet and inches */
const inches=c=>Math.round(c*3.937);
const API={W,H,ROOM,PIECES,KITS,TODAY,SWARMS,LEVELS,G,T,V,SECT,KUA,DEFAULT,inside,spec,dims,full,solid,seatBox,mid,fits,legal,hit,idsFor,isKit,copy,measure,crossing,trail,walk,arrive,seatFace:FACE,judge,search,run,pick,thin,list,options,why,inches,fly,natal,yearStar,taiSui,killings,solarYear,sector,bearing,norm,gap,deg,area,boxIn,rng};
if(typeof module!=='undefined')module.exports=API;else root.FR=API;
})(typeof self!=='undefined'?self:this);
