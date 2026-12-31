/* The ways to the couch. Finds a walking line through the real rooms, keeps it off the furniture, and measures how much room there is on each side.
   Runs in Node and in the page. Feet; x right, z toward the street. */
(function(root,make){if(typeof module==='object')module.exports=make();else root.ROUTES=make()})(this,function(){
'use strict';
return function(A){
 const NX=178,NY=138,N=NX*NY,open=i=>i>=0&&A.costs[i]<=6,cl=(v,a,b)=>Math.max(a,Math.min(b,v));
 /* free space from a point in one direction */
 const reach=(x,y,z,dx,dz,max)=>{const l=A.level(x,y,z);for(let d=.25;d<max;d+=.25)if(!open(A.cell(l,x+dx*d,-(z+dz*d))))return d-.25;return max};
 const ground=(x,y,z)=>{const c=A.cell(A.level(x,y,z),x,-z);if(c<0)return-1.27;const g=A.at(c).y;return isNaN(g)?y:g};
 return function(way,seed){const raw=[];
  for(let k=0;k<way.length-1;k++){const a=way[k],b=way[k+1];if(a[3]){const l=Math.hypot(b[0]-a[0],b[2]-a[2]);for(let d=0;d<=l;d+=.5)raw.push([a[0]+(b[0]-a[0])*d/l,a[1]+(b[1]-a[1])*d/l,a[2]+(b[2]-a[2])*d/l]);continue}const F=A.flow(1);F.goal(b[0],b[1],b[2]);F.work();let x=a[0],y=a[1],z=a[2],n=0;while(n++<900){const j=A.next(F.f,x,y,z);if(j<0||F.f[j]<=1)break;const q=A.at(j);x=q.x;y=q.y;z=q.z;raw.push([x,y,z]);if(Math.hypot(x-b[0],z-b[2])<.8&&Math.abs(y-b[1])<2)break}if(n>899)throw Error('no way '+k)}
  /* even steps */const even=(P,st)=>{const o=[P[0].slice()];let c=P[0].slice(),k=1,need=st;while(k<P.length){const q=P[k],d=Math.hypot(q[0]-c[0],q[2]-c[2]);if(d<need){need-=d;c=q.slice();k++;continue}const t=need/d;c=[c[0]+(q[0]-c[0])*t,c[1]+(q[1]-c[1])*t,c[2]+(q[2]-c[2])*t];o.push(c.slice());need=st}return o};
  let P=even(raw,.5);
  for(let it=0;it<90;it++){const Q=P.map(p=>p.slice());for(let i=1;i<P.length-1;i++){const p=P[i],a=P[i-1],b=P[i+1],tx=b[0]-a[0],tz=b[2]-a[2],l=Math.hypot(tx,tz)||1,sx=-tz/l,sz=tx/l;let x=p[0]+((a[0]+b[0])/2-p[0])*.5,z=p[2]+((a[2]+b[2])/2-p[2])*.5;if(it%3===0&&it<80){const R=reach(p[0],p[1],p[2],sx,sz,3),L=reach(p[0],p[1],p[2],-sx,-sz,3),m=cl((R-L)/2,-1,1)*.45;x+=sx*m;z+=sz*m}const c=A.cell(A.level(x,p[1],z),x,-z);if(open(c)){Q[i][0]=x;Q[i][2]=z}}P=Q;if(it%15===14)P=even(P,.5)}
  P=even(P,.5);const n=P.length,D=[];for(let i=0;i<n;i++){const a=P[Math.max(0,i-2)],b=P[Math.min(n-1,i+2)],l=Math.hypot(b[0]-a[0],b[2]-a[2])||1;D.push([(b[0]-a[0])/l,(b[2]-a[2])/l])}
  const drop=p=>{const h=A.ray(p[0],p[1]+3.2,p[2],0,-1,0,7,A.G.shell|A.G.ramp);return h?h.y:ground(...p)},Y=P.map(drop),ys=Y.map((_,i)=>{let s=0,w=0;for(let k=-3;k<=3;k++){const v=Y[cl(i+k,0,n-1)];s+=v;w++}return s/w});
  const side=P.map((p,i)=>{const d=D[i];return[reach(p[0],p[1],p[2],d[1],-d[0],3.2),reach(p[0],p[1],p[2],-d[1],d[0],3.2)]});
  /* how far a lane is from the middle; never jumps, so a turn is always gentle */
  let w=side.map((s,i)=>P[i][2]>3?2.2:cl(Math.min(s[0],s[1])-.1,0,2.4));w=w.map((_,i)=>{let m=9;for(let k=-5;k<=5;k++)m=Math.min(m,w[cl(i+k,0,n-1)]);return m});w=w.map((_,i)=>{let s=0;for(let k=-4;k<=4;k++)s+=w[cl(i+k,0,n-1)];return s/9});
  const room=P.map((p,i)=>{const r=A.room(p[0],Y[i],p[2]);return r?r.id:'OUT'});
  return{P,D,y:ys,w,side,room,len:(n-1)*.5,at(s,o){const u=cl(s*2,0,n-1.001),i=u|0,f=u-i,a=P[i],b=P[i+1],d=D[i],e=D[i+1],W=w[i]+(w[i+1]-w[i])*f;let dx=d[0]+(e[0]-d[0])*f,dz=d[1]+(e[1]-d[1])*f;const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;const k=(o||0)*W;return{x:a[0]+(b[0]-a[0])*f-dz*k,y:ys[i]+(ys[i+1]-ys[i])*f,z:a[2]+(b[2]-a[2])*f+dx*k,dx,dz,w:W,room:room[i],i}}}}}});
