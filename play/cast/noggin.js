/* Draws a head from heads.js: turns it, tips it, drops the jaw, and puts living eyes, brows and a mouth on it. */
(function(root,make){if(typeof module==='object')module.exports=make(require('./heads.js'));else root.NOGGIN=make(root.HEADS)})(this,function(HEADS){'use strict';
const PI=Math.PI,TAU=PI*2,sin=Math.sin,cos=Math.cos,cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,sm=t=>(t=cl(t),t*t*(3-2*t)),HS=1.1;
let g=null;
/* ---------- curves ---------- */
const read=(str,mx)=>{let two=false,half=false,s=str;const q=s.indexOf('|');if(q>=0){const k=s.slice(0,q);if(k==='2')two=true;else if(k==='m')half=true;s=s.slice(q+1)}
 const P=s.trim().split(/\s+/).map(p=>{const c=p.endsWith('!')?1:0,[x,y]=p.replace('!','').split(',').map(Number);return[x,y,c]});
 if(half){const n=P.length,o=[...P];for(let i=n-1;i>=0;i--){if(Math.abs(P[i][0]-mx)<.6)continue;o.push([2*mx-P[i][0],P[i][1],P[i][2]])}return[o]}
 return two?[P,P.map(p=>[2*mx-p[0],p[1],p[2]]).reverse()]:[P]};
/* a smooth line through the points, sharp where it says so */
const thread=(p,Q,shut)=>{const n=Q.length,at=i=>shut?Q[(i+n)%n]:Q[cl(i,0,n-1)];p.moveTo(Q[0][0],Q[0][1]);const tan=(a,b,c,L)=>{const dx=c[0]-a[0],dy=c[1]-a[1],d=Math.hypot(dx,dy)||1;return[dx/d*L,dy/d*L]};
 for(let i=0,m=shut?n:n-1;i<m;i++){const a=at(i-1),b=at(i),c=at(i+1),d=at(i+2),L=Math.hypot(c[0]-b[0],c[1]-b[1])*.36;const u=b[2]?tan(b,b,c,L):tan(a,b,c,L),v=c[2]?tan(b,c,c,L):tan(b,c,d,L);p.bezierCurveTo(b[0]+u[0],b[1]+u[1],c[0]-v[0],c[1]-v[1],c[0],c[1])}if(shut)p.closePath()};
/* read everything once */
for(const w in HEADS)for(const v of['front','q','side','back']){const V=HEADS[w][v];V.p=V.p.map(e=>typeof e==='string'?e:{n:e[0],f:e[1],k:e[2],c:e[3]?read(e[3],V.o[0]):[],d:e.slice(4).map(d=>typeof d==='string'?{t:d}:d[0]==='l'?{t:'l',f:d[1],w:d[2],c:read(d[3],V.o[0])}:{t:d[0],f:d[1],c:read(d[2],V.o[0])})})}
/* things nearer than the face, and further: how much more they slide when the head turns */
const DEEP={brim:.42,nose:.2,btn:-.1,ear:-.5,back:-.7,hairb:-.35,hat:.06,spec:.1,ring:-.4,hair:.05};
const ANG={front:PI/2,q:.8,side:.06,back:-.72};
/* which drawing to use for a way of facing. last: what it was, so it does not dither */
const view=(yaw,last)=>{let y=Math.atan2(sin(yaw),cos(yaw)),m=cos(y)<-.02||(Math.abs(cos(y))<=.02&&last&&last.m)?1:0;if(last&&Math.abs(cos(y))<.1)m=last.m;if(m)y=Math.atan2(sin(y),-cos(y));const h=k=>last&&last.v===k?.09:0,v=y>1.2-h('front')?'front':y>.36-h('q')?'q':y>-.26-h('side')?'side':'back';return{v,m,y,d:cl(y-ANG[v],-.42,.42)}};
/* ---------- a head ---------- F: the face. o: {lw: pen width in body units, part:'back' | 'front', blink} */
function noggin(ctx,W,at,tilt,yaw,F,t,o={}){g=ctx;const S=HEADS[W],C=S.C,Z=view(yaw,o.last),V=S[Z.v],s=V.s/HS,E=S.ey,lw=(o.lw||.5)*s,back=Z.v==='back';
 if(o.part==='back'&&!V.p.some(p=>p.n==='back'))return Z;
 const[cx,cy,rx,ry]=V.c,sd=sin(Z.d),cd=cos(Z.d),pt=cl((F.hp||0),-.5,.5),sp=sin(pt),cp=cos(pt),mo=cl(F.mo||0,0,1.1),my=V.mo?V.mo[1]:cy+ry*.5,jaw=mo*1.05*s;
 const T=(x,y,z0)=>{const u=(x-cx)/rx,v=(y-cy)/ry,z=rx*(Math.sqrt(Math.max(0,1-Math.min(1,u*u+v*v)))+z0-.18);let X=cx+(x-cx)*cd-z*sd*(back?-1:1),Y=cy+(y-cy)*cp+z*sp*-.95;if(jaw&&y>my-4)Y+=jaw*sm((y-my+4)/(ry*.22));return[X,Y]};
 const warp=(Q,z)=>Q.map(q=>{const r=T(q[0],q[1],z);r[2]=q[2];return r}),mk=(L,z,shut)=>{const p=new Path2D();for(const q of L)thread(p,warp(q,z),shut);return p};
 const col=n=>C[n]||n,pen=(p,c,w)=>{g.strokeStyle=c;g.lineWidth=w;g.stroke(p)};
 g.save();g.lineJoin=g.lineCap='round';g.translate(at[0],at[1]);g.rotate(tilt);g.scale((Z.m?-1:1)/s,1/s);g.translate(-V.o[0],-V.o[1]);
 const U=s,/* one body unit, here */side=Z.v==='side';
 /* ---------- eyes ---------- */
 const eye=i=>{const e=V.e[i];if(!e)return;const c=T(e[0],e[1],0),far=e[2],k=far*(i?1:1)*cl(1-(side?0:Math.abs(sd)*.35*(i===(sd>0?1:0)?1:-.3)),.6,1.15),w=E.w*U*k*1.1,op=o.blink?0:cl(F.eo===undefined?1:F.eo,0,1.45),h=E.h*U*1.12*Math.min(1.3,op),hap=F.hap||0,out=side?-1:i?1:-1,lid=(E.lid||.36)*U*1.05,dir=side?1:out;
  if(E.shade)return;
  if(hap>.5||op<.17){const d=hap>.5?-1:1,p=new Path2D(),b=.42*U;thread(p,d<0?[[c[0]-w,c[1]+b*1.1],[c[0]-w*.45,c[1]-b*.65],[c[0]+w*.4,c[1]-b*.7],[c[0]+w,c[1]+b]]:[[c[0]-w,c[1]+.02*U],[c[0]-w*.35,c[1]+b*1.02],[c[0]+w*.4,c[1]+b*.98],[c[0]+w,c[1]+.05*U]]);pen(p,C.hi,lid*1.08);if(E.lash)for(let j=0;j<E.lash;j++){const l=new Path2D(),x=c[0]+out*w*(1-j*.26),y=c[1]+(d<0?b*.9:.1*U+j*b*.5);l.moveTo(x,y);l.lineTo(x+out*.42*U,y+(d<0?.1:.34)*U);pen(l,C.hi,lid*.6)}
   if(d<0){const q=new Path2D();thread(q,[[c[0]-w*.6,c[1]+b*2.3],[c[0],c[1]+b*2.65],[c[0]+w*.6,c[1]+b*2.2]]);pen(q,C.sd,lw*.62)}return}
  /* white, iris, and the lid's own shadow */const p=new Path2D(),x0=c[0]-w,x1=c[0]+w,yl=c[1]+(dir<0?.02:.16)*U*(side?.4:1),yr=c[1]+(dir<0?.16:.02)*U*(side?.4:1),bot=E.h*U*.92*cl(.45+op*.55,0,1.12),L=[x0,yl],R=[x1,yr];
  p.moveTo(L[0],L[1]);p.bezierCurveTo(x0+w*.22,c[1]-h*1.18,x1-w*.42,c[1]-h*1.28,R[0],R[1]);p.bezierCurveTo(x1-w*.2,c[1]+bot*.98,x0+w*.3,c[1]+bot*1.08,L[0],L[1]);p.closePath();
  g.fillStyle=C.wh;g.fill(p);g.save();g.clip(p);const r=E.r*U*1.12*(op>1.12?.76:1),lx=cl((F.lx||0),-1,1)*(w-r*.62)+(side?w*.25:0),ly=-cl(F.ly||0,-1,1)*h*.42,ix=c[0]+(Z.m?-lx:lx)+(side||Z.v==='q'?(Z.v==='q'?.12*w:0):0),iy=c[1]-h*.05+ly;
  g.fillStyle=C.iris;g.beginPath();g.ellipse(ix,iy,r*(side?.72:far<.9?.9:1),r*1.08,0,0,TAU);g.fill();g.fillStyle='rgba(60,30,50,.2)';const sh=new Path2D();sh.moveTo(x0-2,c[1]-h*2);sh.lineTo(x1+2,c[1]-h*2);sh.lineTo(x1+2,yr);sh.bezierCurveTo(x1-w*.42,c[1]-h*.78,x0+w*.22,c[1]-h*.7,x0-2,yl);g.fill(sh);
  g.fillStyle='#fff';g.beginPath();g.arc(ix-(Z.m?-1:1)*r*.32,iy-r*.36,r*.27,0,TAU);g.fill();
  if(F.wet){g.fillStyle='rgba(180,225,250,.85)';g.beginPath();g.ellipse(c[0],c[1]+bot*.85,w*.9,bot*.34,0,0,TAU);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(ix+r*.4,iy+r*.35,r*.2,0,TAU);g.fill()}g.restore();
  /* the upper lid is the heaviest line in the face */const u=new Path2D();u.moveTo(L[0]+(dir<0?-.12*U:0),L[1]+(dir<0?.08*U:0));u.bezierCurveTo(x0+w*.22,c[1]-h*1.18,x1-w*.42,c[1]-h*1.28,R[0]+(dir>0?.12*U:0),R[1]+(dir>0?.08*U:0));pen(u,C.hi,lid);
  const l=new Path2D();l.moveTo(x0+w*.35,c[1]+bot*.8);l.quadraticCurveTo(c[0]+w*.05,c[1]+bot*1.02,x1-w*.3,c[1]+bot*.72);pen(l,C.sd,lw*.7);
  if(E.lash){for(let j=0;j<E.lash;j++){const q=new Path2D(),x=c[0]+out*w*(1.02-j*.24),y=(out<0?yl:yr)-j*h*.52;q.moveTo(x,y);q.lineTo(x+out*(.46-.06*j)*U,y-(.24+.12*j)*U);pen(q,C.hi,lid*.7)}}
  if(op<1.2&&!side){const q=new Path2D();q.moveTo(x0+w*.25,c[1]-h*1.05-.42*U);q.quadraticCurveTo(c[0]+w*.1,c[1]-h*1.2-.62*U,x1-w*.2,c[1]-h*.95-.36*U);pen(q,C.sd,lw*.55)}};
 const brow=i=>{const b=V.b[i];if(!b)return;const out=side?-1:i?1:-1,bo=F.bo||0,bt=F.bt||0,b1=(i===(Z.m?0:1)||side)?(F.b1||0):0,w=b[2]/2,c=T(b[0],b[1],.05),up=(bo*1.15+b1*1.05)*U,yi=c[1]-up-bt*1.0*U+.12*U,yo=c[1]-up+bt*.55*U+.3*U,ym=c[1]-up-bt*.12*U-.3*U,xi=c[0]-out*w*(1-cl(-bt)*.06),xo=c[0]+out*w,xm=c[0]+out*w*.12,k=(E.lash?.4:.62)*U,p=new Path2D();
  p.moveTo(xi,yi-k*.62);p.quadraticCurveTo(xm,ym-k*.95,xo,yo-k*.1);p.quadraticCurveTo(xo+out*.12*U,yo+k*.12,xo-out*.1*U,yo+k*.22);p.quadraticCurveTo(xm,ym+k*.62,xi,yi+k*.7);p.quadraticCurveTo(xi-out*.22*U,yi,xi,yi-k*.62);p.closePath();g.fillStyle=C.brow;g.fill(p);if(C.ha>'#C'){pen(p,C.hi,lw*.5)}};
 /* ---------- glasses ---------- */
 const spec=()=>{if(!V.g||!V.g.length)return;const G=V.g.map(q=>{const c=T(q[0],q[1],.12);return[c[0],c[1],q[2]*cl(1-Math.abs(sd)*.3,.7,1),q[3]]}),fr=lw*(E.shade?1:.92),round=E.shade||Math.abs(V.g[0][2]-V.g[0][3])<1.2||E.lash===2;
  if(V.t)for(let i=0;i<V.t.length;i++){const q=V.t[i],a=T(q[0],q[1],.05),b=T(q[2],q[3],-.3),p=new Path2D();p.moveTo(a[0],a[1]);p.lineTo(b[0],b[1]);pen(p,C.lens,fr*1.05)}
  if(G[1]){const a=G[0],b=G[1],x0=a[0]+a[2],x1=b[0]-b[2],y=a[1]-a[3]*(round?.16:.42),p=new Path2D();p.moveTo(x0-.3*U,y+.12*U);p.quadraticCurveTo((x0+x1)/2,y-.42*U,x1+.3*U,y+.12*U);pen(p,C.lens,fr)}
  for(const q of G){const p=new Path2D();if(round||side)p.ellipse(q[0],q[1],q[2],q[3],0,0,TAU);else{const r=Math.min(q[2],q[3])*.62;p.roundRect(q[0]-q[2],q[1]-q[3],q[2]*2,q[3]*2,[r*.7,r*.7,r*1.15,r*1.15])}
   g.save();g.clip(p);if(E.shade){g.fillStyle=C.glass;g.fill(p);g.fillStyle='rgba(20,20,32,.45)';g.fillRect(q[0]-q[2],q[1]-q[3],q[2]*2,q[3]*.7)}else{g.fillStyle='rgba(225,240,255,.05)';g.fill(p)}
   g.fillStyle=E.shade?'rgba(255,255,255,.17)':'rgba(255,255,255,.11)';for(const[a,b]of E.shade?[[-.55,.42],[.12,.16]]:[[.25,.26],[.62,.1]]){g.beginPath();const x=q[0]+q[2]*a,w=q[2]*b,m=Z.m?-1:1;g.moveTo(x-q[3]*.7,q[1]+q[3]);g.lineTo(x+q[3]*.7,q[1]-q[3]);g.lineTo(x+w+q[3]*.7,q[1]-q[3]);g.lineTo(x+w-q[3]*.7,q[1]+q[3]);g.fill()}g.restore();pen(p,C.lens,fr*(E.shade?1.15:1))}};
 /* ---------- mouth ---------- */
 const mouth=()=>{if(!V.mo)return;const m=T(V.mo[0],V.mo[1],.06);m[1]-=jaw*sm(4/(ry*.22));const ms=F.ms===undefined?.12:F.ms,W2=V.mo[2]/2*(.8+.2*cl(ms+.2))*cl(F.mw||1,.45,1.3)*(side?.9:1)*1.02,up=ms*.62*U*(side?.5:1),beard=!!S.front.p.find(p=>p.n==='beard'),xl=m[0]-W2*(side?1.05:1),xr=m[0]+W2*(side?.55:1),drop=mo*3.1*U,yl=m[1]-up*.9-(side?0:0),yr=m[1]-up*.9,mid=m[1]+up*.95-mo*.35*U,dk=C.lipd||'#5E1A22';
  if(beard){/* the bare patch under the lip */const y=m[1]+drop*.92,p=new Path2D(),a=side?.62:.98,UU=U,q=(U=>side?[[xl+W2*.1,y-.1*U,1],[xl+W2*.15,y+1.5*U],[xl+W2*.6,y+2.1*U],[xr-W2*.1,y+1.5*U],[xr+.05*W2,y+.1*U,1]]:[[m[0]-W2*a,m[1]+.1*U,1],[m[0]-W2*.98,y+.9*U],[m[0]-W2*.72,y+2.1*U],[m[0]-W2*.4,y+2.55*U,1],[m[0]-W2*.36,y+1.55*U],[m[0],y+1.35*U],[m[0]+W2*.36,y+1.55*U],[m[0]+W2*.4,y+2.55*U,1],[m[0]+W2*.72,y+2.1*U],[m[0]+W2*.98,y+.9*U],[m[0]+W2*a,m[1]+.1*U,1]])(UU*(1-.62*cl(mo)));thread(p,q,1);g.fillStyle=C.sk;g.fill(p);g.save();g.clip(p);g.fillStyle=C.sd;g.beginPath();g.ellipse(m[0],y+.75*U,W2*.5,.3*U,0,0,TAU);g.fill();g.restore()}
  const lip=beard&&C.ha<'#C'?C.hi:C.si;
  if(mo>.07){const p=new Path2D(),bx=side?.35:.0,by=m[1]+drop+up*.4;p.moveTo(xl,yl);p.bezierCurveTo(xl+W2*.4,mid+.1*U,xr-W2*.4,mid+.1*U,xr,yr);p.bezierCurveTo(xr+W2*.02,yr+(by-yr)*.75,m[0]+W2*(.62+.1*ms),by,m[0]+W2*bx,by);p.bezierCurveTo(m[0]-W2*(.62+.1*ms),by,xl-W2*.02,yl+(by-yl)*.75,xl,yl);p.closePath();g.fillStyle=dk;g.fill(p);g.save();g.clip(p);
   g.fillStyle='#D9656C';g.beginPath();g.ellipse(m[0]+W2*bx,by+.25*U,W2*.62,Math.max(.7*U,drop*.36),0,0,TAU);g.fill();
   if(ms>-.35){const h=(.62+.35*cl(ms))*U*cl(mo*2.4,.35,1);g.fillStyle='#FFFDF8';g.beginPath();g.moveTo(xl-2,yl-2*U);g.lineTo(xr+2,yr-2*U);g.lineTo(xr+2,yr+h*.6);g.quadraticCurveTo(m[0],mid+.05*U+h*1.3,xl-2,yl+h*.6);g.fill()}g.restore();pen(p,lip,lw*.82)}
  else{const p=new Path2D(),tooth=ms>.68&&!F.shut;p.moveTo(xl,yl);p.bezierCurveTo(xl+W2*.5,mid+.12*U,xr-W2*.5,mid+.12*U,xr,yr);if(tooth&&!side){const h=.95*U*cl((ms-.6)*4),q=new Path2D();q.moveTo(xl+W2*.1,yl+.08*U);q.bezierCurveTo(xl+W2*.5,mid+.12*U,xr-W2*.5,mid+.12*U,xr-W2*.1,yr+.08*U);q.bezierCurveTo(xr-W2*.45,mid+h*1.35,xl+W2*.45,mid+h*1.35,xl+W2*.1,yl+.08*U);q.closePath();g.fillStyle='#FFFDF8';g.fill(q);pen(q,lip,lw*.62)}pen(p,lip,lw*.9);
   if(ms>.35&&!beard)for(const[x,d]of side?[[xl,-1]]:[[xl,-1],[xr,1]]){const q=new Path2D();q.moveTo(x-d*.02*U,yl-.42*U);q.quadraticCurveTo(x+d*.3*U,yl,x+d*.02*U,yl+.42*U);pen(q,C.sd,lw*.62)}
   if(!beard){const y=mid+(tooth?1.75:1.05)*U,q=new Path2D();if(C.lip){const r=new Path2D();r.moveTo(xl+W2*.12,yl+.1*U);r.bezierCurveTo(xl+W2*.5,mid-.55*U,m[0]-W2*.1,mid-.75*U,m[0],mid-.42*U);r.bezierCurveTo(m[0]+W2*.1,mid-.75*U,xr-W2*.5,mid-.55*U,xr-W2*.12,yr+.1*U);r.bezierCurveTo(xr-W2*.4,mid+1.25*U+(tooth?.6*U:0),xl+W2*.4,mid+1.25*U+(tooth?.6*U:0),xl+W2*.12,yl+.1*U);g.fillStyle=C.lip;g.save();g.globalAlpha=.7;g.fill(r);g.restore();if(tooth){g.fillStyle='#FFFDF8';g.beginPath();g.moveTo(xl+W2*.14,yl+.1*U);g.bezierCurveTo(xl+W2*.5,mid+.1*U,xr-W2*.5,mid+.1*U,xr-W2*.14,yr+.1*U);g.bezierCurveTo(xr-W2*.5,mid+.85*U,xl+W2*.5,mid+.85*U,xl+W2*.14,yl+.1*U);g.fill()}pen(p,lip,lw*.85)}else{q.moveTo(m[0]-W2*.34,y);q.quadraticCurveTo(m[0],y+.2*U,m[0]+W2*.34,y);pen(q,C.sd,lw*.8)}}}};
 const curl=(part,p)=>{g.save();g.clip(p);const n=78;for(let i=0;i<n;i++){const a=i*2.39996+.7,r=Math.sqrt((i+.5)/n),x=V.o[0]+(cx-V.o[0])*1+cos(a)*r*rx*2.1,y=cy-ry*.28+sin(a)*r*ry*1.32,q=T(x,y,-.3),R=(3.1+1.6*((i*7)%5)/4)*U/9,k=(i*5)%7*.9,l=new Path2D();l.arc(q[0],q[1],R*1.5,k,k+3.6);pen(l,i%3?C.hd:C.hl,lw*(i%3?.75:.85));if(i%4===0){const m=new Path2D();m.arc(q[0]+R*.4,q[1]-R*.3,R*.62,k+2,k+5);pen(m,C.hl,lw*.6)}}g.restore()};
 const face=()=>{if(F.red&&!side&&!back){g.fillStyle='rgba(226,72,56,.26)';for(const e of V.e){const c=T(e[0],e[1]+ry*.24,0);g.beginPath();g.ellipse(c[0],c[1],2*U*e[2],1.15*U,0,0,TAU);g.fill()}}if(!E.shade||1)V.e.forEach((e,i)=>eye(i));if(!E.shade)V.b.forEach((b,i)=>brow(i))};
 const warp2=e=>e.c.map(q=>warp(q,DEEP.ear)),skinPath=()=>{const k=V.p.find(p=>p.n==='skin');return mk(k.c,0,1)};
 const has=V.p.includes('@spec');
 if(o.part!=='back'&&(W==='plaid'||W==='sneakers')&&!back)for(const e of V.p)if(e.n==='ear')for(const q of warp2(e)){const X=q.map(v=>v[0]),Y=q.map(v=>v[1]),a=Math.min(...X),b=Math.max(...X),c=Math.min(...Y),d=Math.max(...Y);g.fillStyle=C.hd;g.beginPath();g.ellipse((a+b)/2,(c+d)/2-1,(b-a)*.72,(d-c)*.74,0,0,TAU);g.fill()}
 for(const e of V.p){if(e==='@mouth'){if(o.part!=='back')mouth();continue}if(e==='@eyes'){if(o.part!=='back'){face();if(!has)spec();if(E.shade)V.b.forEach((b,i)=>brow(i))}continue}if(e==='@spec'){if(o.part!=='back')spec();continue}
  const hang=e.n==='back'&&!back;if((o.part==='back')!==hang&&o.part)continue;const z=back?(e.n==='brim'?.02:(DEEP[e.n]||0)*.6):DEEP[e.n]||0;let p=null;
  if(e.f){p=mk(e.c,z,1);if(e.k){g.strokeStyle=col(e.k);g.lineWidth=lw*2;g.stroke(p)}g.fillStyle=col(e.f);g.fill(p)}
  let cut=false;const cutOn=()=>{if(!cut&&p){g.save();g.clip(p);cut=true}},cutOff=()=>{if(cut){g.restore();cut=false}};
  for(const d of e.d){if(d.t==='s'){cutOn();g.fillStyle=col(d.f);g.fill(mk(d.c,z,1))}else if(d.t==='f'){cutOff();g.fillStyle=col(d.f);g.fill(mk(d.c,z,1))}else if(d.t==='l'){cutOn();const q=new Path2D();for(const c of d.c)thread(q,warp(c,z),0);pen(q,col(d.f),d.w*(Z.v==='side'||back?1:1)*Math.max(.8,lw/(s*.5))*(Z.v==='side'||back?.95:1))}else if(d.t==='@curl'){cutOff();curl(e,p)}}cutOff()}
 /* a torch held under the chin */
 if(F.glow&&o.part!=='back'&&!back){/* lit from below in flat tones: bright chin, plain middle, dark brow */const p=skinPath(),B=k=>{g.beginPath();g.moveTo(cx-rx*2,cy+ry*k+ry*.10);g.quadraticCurveTo(cx-rx*.55,cy+ry*k-ry*.13,cx,cy+ry*k+ry*.05);g.quadraticCurveTo(cx+rx*.55,cy+ry*k-ry*.13,cx+rx*2,cy+ry*k+ry*.10)};g.save();g.clip(p);B(.42);g.lineTo(cx+rx*2,cy+ry*3);g.lineTo(cx-rx*2,cy+ry*3);g.closePath();g.globalCompositeOperation='soft-light';g.fillStyle='rgba(255,236,150,.95)';g.fill();g.globalCompositeOperation='source-over';g.fillStyle='rgba(255,220,160,.2)';g.fill();B(-.30);g.lineTo(cx+rx*2,cy-ry*3);g.lineTo(cx-rx*2,cy-ry*3);g.closePath();g.globalCompositeOperation='multiply';g.fillStyle='rgba(126,104,160,.72)';g.fill();g.restore()}
 if(F.sweat&&o.part!=='back'&&!back){const x=cx-rx*1.62,y=cy-ry*.95,r=1.15*U,p=new Path2D();p.moveTo(x,y-2.2*r);p.bezierCurveTo(x+1.5*r,y-.2*r,x+1.1*r,y+1.1*r,x,y+1.1*r);p.bezierCurveTo(x-1.1*r,y+1.1*r,x-1.5*r,y-.2*r,x,y-2.2*r);g.fillStyle='#A9DDF6';g.fill(p);pen(p,'#2B6C93',lw*.7)}
 g.restore();return Z}
return{draw:noggin,view,HEADS,HS,thread,read}});
