/* The house you can move through: solid map, walking, doors between floors, the three games. No drawing.
   x right, y street to back, h up, feet. Angle 0 looks to the back, 90 to the right. */
(function(root,make){if(typeof module==='object')module.exports=make();else root.WORLD=make()})(this,function(){
'use strict';
const WHO={
 person:{r:.3,tall:5.6,step:1.3,speed:7.5,jump:1.8,eye:5.2,reach:2.6},
 cat:{r:.25,tall:.75,step:1.3,speed:10.5,jump:4.8,eye:.9,reach:1.15},
 mouse:{r:.05,tall:.25,step:1.05,speed:6.4,jump:1.8,eye:.3,reach:.75}};
const THINGS=[['banana','Banana','KITCHEN'],['brush','Toothbrush','BATH'],['pillow','Pillow','MASTER'],['hammer','Hammer','BSHOP'],['weight','Dumbbell','BGYM'],['paint','Paintbrush','BART'],['plant','Plant','CRAFT'],['cushion','Cushion','LIVING'],['donut','Donut','DEN'],['plate','Plate','DINING'],['towel','Towel','BLAUN'],['shirt','Shirt','WALKIN']];
const G=26,rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
return function World(map,seed){
 /* map: {NX,NY,X0,Y0,Z0,rooms,main:Uint8Array,down:Uint8Array} five bytes a cell, one bit per quarter foot of height */
 const{NX,NY,X0,Y0,Z0,rooms}=map,W={who:'person',lv:'main',x:58.6,y:18.2,h:0,v:0,a:-90,ground:true,t:0,on:false,done:false,carry:[],things:[],mice:[],cat:null,lives:3,left:0,ev:[],safe:0,warp:0};
 let rnd=rng(seed||1);const say=(k,o)=>W.ev.push({k,...o});
 const inside=(x,y,p)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>y)!==(p[j][1]>y)&&x<(p[j][0]-p[i][0])*(y-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;return c};
 const roomAt=(lv,x,y)=>rooms.find(r=>r.lv===lv&&inside(x,y,r.p))||null,cx=x=>Math.floor((x-X0)*4),cy=y=>Math.floor((y-Y0)*4),cz=h=>Math.floor((h-Z0)*4+.02),px=a=>a/4+X0+.125,py=b=>b/4+Y0+.125,pz=c=>c/4+Z0;
 const bit=(g,a,b,c)=>a<0||b<0||a>=NX||b>=NY?true:c<0?true:c>39?false:(g[(b*NX+a)*5+(c>>3)]>>(c&7)&1)===1;
 const onMain=(x,y)=>x>52.5&&x<56.5&&y>9.9&&y<15.6||x>35.2&&x<49&&y>31.4&&y<35,onDown=(x,y)=>x>52.6&&x<56.4&&y>8.4&&y<17||x<42.6&&y>31.3;
 const go4=[[1,0],[-1,0],[0,1],[0,-1]];
 const discs={},disc=r=>discs[r]||(discs[r]=(()=>{const k=[],n=Math.ceil(r*4);for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++)if(Math.hypot(i,j)*.25<=r+(r<.1?.01:.11))k.push([i,j]);return k})());
 /* cells under a body standing anywhere, not only on a cell middle */
 const under=(x,y,r)=>{if(r<.1)return[[cx(x),cy(y)]];const o=[],q=r*.72;for(const[i,j]of[[0,0],[r,0],[-r,0],[0,r],[0,-r],[q,q],[-q,q],[q,-q],[-q,-q]]){const a=cx(x+i),b=cy(y+j);if(!o.some(z=>z[0]===a&&z[1]===b))o.push([a,b])}return o};
 const clear=(g,C,c,n)=>{for(const[a,b]of C)for(let z=c;z<c+n;z++)if(bit(g,a,b,z))return false;return true};
 const topUnder=(g,C,from)=>{for(let c=from;c>0;c--)for(const[a,b]of C)if(bit(g,a,b,c-1))return c;return 0};
 /* every place a body can walk to from the hall or the bottom stair, with the height of the floor there */
 const floods={},flood=(lv,r,tall,step)=>{const K=[lv,r,tall,step].join();if(floods[K])return floods[K];const g=map[lv],D=disc(r),n=Math.ceil(tall*4),s=Math.round(step*4),H=new Int8Array(NX*NY).fill(-1),
   free=(a,b,z0)=>{for(const d of D){const k=((b+d[1])*NX+a+d[0])*5;for(let z=z0;z<z0+n;z++)if(z>=0&&z<40&&g[k+(z>>3)]>>(z&7)&1)return false}return true},top=(a,b,c)=>{for(let z=c;z>0;z--)for(const d of D)if(g[((b+d[1])*NX+a+d[0])*5+(z-1>>3)]>>(z-1&7)&1)return z;return 0},
   /* one step the way the body really moves: straight on if there is room, else up as little as will do */
   next=(a,b,c,x,y)=>{if(x<4||y<4||x>=NX-4||y>=NY-4||lv==='main'&&(px(x)<-19.8||px(x)>75.3||py(y)<-13.8||py(y)>57.3))return-1;const X=px(x),Y=py(y),f0=lv==='main'?onMain(X,Y):onDown(X,Y);if(f0&&(lv==='down'?c>=10:c<=4))return-1;if(free(x,y,c))return top(x,y,c);for(let k=1;k<=s;k++)if(free(x,y,c+k))return free(a,b,c+k)?c+k:-1;return-1};
  const s0=lv==='main'?[58.6,18.2]:[54.5,5.6],q=new Int32Array(NX*NY);let i=0,m=0;{const a=cx(s0[0]),b=cy(s0[1]);H[b*NX+a]=top(a,b,8);q[m++]=b*NX+a}
  while(i<m){const k=q[i++],a=k%NX,b=(k-a)/NX,c=H[k];for(const[x,y]of go4){const j=k+x+y*NX;if(H[j]>=0)continue;const f=next(a,b,c,a+x,b+y);if(f>=0&&f<40){H[j]=f;q[m++]=j}}}
  H.next=next;H.all=q.subarray(0,m);/* leave out spots you could drop into and not walk back from */const C=field(H,cx(s0[0]),cy(s0[1]));for(const k of H.all)if(C[k]<0)H[k]=-1;H.all=H.all.filter(k=>H[k]>=0);H.E=null;return floods[K]=H};
 /* which of the four neighbours each place really leads to */
 const edges=H=>{if(H.E)return H.E;const E=new Uint8Array(NX*NY);for(const k of H.all){const a=k%NX,b=(k-a)/NX;for(let d=0;d<4;d++){const j=k+go4[d][0]+go4[d][1]*NX;if(H[j]>=0&&H.next(a,b,H[k],a+go4[d][0],b+go4[d][1])===H[j])E[k]|=1<<d}}return H.E=E};
 const Q=new Int32Array(NX*NY),field=(H,a,b,out,lim=9999)=>{ /* how many steps to a,b from everywhere */
  out=out||new Int16Array(NX*NY);out.fill(-1);const E=edges(H);let q=0,n=0;const i0=b*NX+a;if(H[i0]<0)return out;out[i0]=0;Q[n++]=i0;while(q<n){const i=Q[q++],d=out[i]+1;if(d>lim)break;for(let k=0;k<4;k++){const j=i+go4[k][0]+go4[k][1]*NX;if(out[j]<0&&H[j]>=0&&E[j]>>(k^1)&1){out[j]=d;Q[n++]=j}}}return out};
 const near=(H,x,y,m)=>{const a=cx(x),b=cy(y);for(let r=0;r<=m;r++)for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++)if(Math.max(Math.abs(i),Math.abs(j))===r&&a+i>0&&b+j>0&&a+i<NX&&b+j<NY&&H[(b+j)*NX+a+i]>=0)return[a+i,b+j];return null};
 const PLAIN='LIVING ENTRY DINING KITCHEN HALL BATH STUDY CRAFT BED2 MASTER WALKIN MBATH DEN PORCH STORE BGYM BMAKE BART BASEMENT BLAUN BHVAC BCHG BSHOP'.split(' ');
 const spot=(lv,H,wide,ids,far)=>{for(let k=0;k<6000;k++){const R=rooms.filter(r=>r.lv===lv&&ids.includes(r.id)),r=R[Math.floor(rnd()*R.length)],xs=r.p.map(q=>q[0]),ys=r.p.map(q=>q[1]),x=Math.min(...xs)+rnd()*(Math.max(...xs)-Math.min(...xs)),y=Math.min(...ys)+rnd()*(Math.max(...ys)-Math.min(...ys)),a=cx(x),b=cy(y);if(!inside(x,y,r.p)||H[b*NX+a]<0||H[b*NX+a]>7)continue;let ok=true;for(let i=-wide;i<=wide&&ok;i++)for(let j=-wide;j<=wide;j++)if(H[(b+j)*NX+a+i]<0){ok=false;break}if(!ok||far&&!far(px(a),py(b),r))continue;return{lv,x:px(a),y:py(b),h:pz(H[b*NX+a]),room:r.id}}return null};
 const apart=(L,m)=>(x,y)=>L.every(q=>Math.hypot(q.x-x,q.y-y)>m);
 const HOLE={lv:'main',x:58.6,y:18.2};
 const put=(lv,x,y,a)=>{const w=WHO[W.who],H=flood(lv,w.r,w.tall,w.step),n=near(H,x,y,28);W.lv=lv;W.x=px(n[0]);W.y=py(n[1]);W.a=a;W.v=0;W.h=pz(H[n[1]*NX+n[0]]);W.ground=true};
 W.start=(who,at,s)=>{rnd=rng(s||(Date.now()&0xffffff));W.who=who;Object.assign(W,{t:0,on:true,done:false,carry:[],things:[],mice:[],cat:null,lives:3,safe:3,warp:.6,ev:[],drops:0});const w=WHO[who];
  let p=null;if(at)p={lv:at.lv,x:at.x,y:at.y};p=p||(who==='person'?{lv:'main',x:50.4,y:6.5}:HOLE);put(p.lv,p.x,p.y,at||who==='person'?0:who==='cat'?-90:0);
  if(who==='person'){for(const[k,n,home]of THINGS){const lv=rnd()<.62?'main':'down',H=flood(lv,.3,5.6,1.3),q=spot(lv,H,1,PLAIN,(x,y,r)=>r.id!==home&&apart(W.things.filter(t=>t.lv===lv),7)(x,y));W.things.push({k,n,home,...q,st:0})}W.left=W.things.length}
  else if(who==='mouse'){for(let i=0;i<10;i++){const lv=i<7?'main':'down',H=flood(lv,.05,.25,1.05),q=spot(lv,H,1,PLAIN,(x,y)=>Math.hypot(x-HOLE.x,y-HOLE.y)>7&&apart(W.things.filter(t=>t.lv===lv),9)(x,y));W.things.push({k:'cheese',n:'Cheese',...q,st:0})}W.left=10;W.cat={lv:'main',x:40,y:24,h:0,a:0,mode:'prowl',t:0,cell:null,next:null,p:0,see:0};const H=flood('main',.25,.75,1.3),n=near(H,40,24,20);W.cat.cell=n;Object.assign(W.cat,{x:px(n[0]),y:py(n[1])})}
  else{for(let i=0;i<8;i++){const lv=i<5?'main':'down',H=flood(lv,.05,.25,1.05),q=spot(lv,H,0,PLAIN,(x,y)=>Math.hypot(x-W.x,y-W.y)>9&&apart(W.mice.filter(t=>t.lv===lv),8)(x,y));W.mice.push({...q,a:rnd()*360,cell:[cx(q.x),cy(q.y)],next:null,st:0,fear:0,dir:Math.floor(rnd()*4)})}W.left=8}};
 const blocked=(x,y,h)=>{const w=WHO[W.who];return!clear(map[W.lv],under(x,y,w.r),cz(h),Math.ceil(w.tall*4))};
 function shove(dx,dy){const w=WHO[W.who],g=map[W.lv];const x=W.x+dx,y=W.y+dy;if(W.lv==='main'&&(x<-20||x>75.5||y<-14||y>57.5))return false;const C=under(x,y,w.r),n=Math.ceil(w.tall*4),c=cz(W.h);if(clear(g,C,c,n)){W.x=x;W.y=y;return true}
  if(!W.ground&&W.v>0)return false;const s=Math.round(w.step*4);for(let k=1;k<=s;k++)if(clear(g,C,c+k,n)){if(!clear(g,under(W.x,W.y,w.r),c+k,n))return false;W.x=x;W.y=y;W.h=pz(c+k);W.ground=true;W.v=0;return true}return false}
 W.jump=()=>{if(!W.on||!W.ground||W.warp>0)return false;W.v=Math.sqrt(2*G*WHO[W.who].jump);W.ground=false;say('jump');return true};
 /* the two ways between floors */
 const stairs=()=>{const f=W.h;if(W.lv==='main'){if(onMain(W.x,W.y)&&f<-.3)return W.y>30?['down',45.2,33.2,180]:['down',54.5,6,180]}else if(onDown(W.x,W.y)&&f>1)return W.y>30?['main',32.6,33.2,-90]:['main',55.4,18.2,0];return null};
 let tick=0;const cf=new Int16Array(NX*NY),mf=new Int16Array(NX*NY);let cfK='',mfK='';
 W.step=(dt,mx,my)=>{ /* mx,my: wanted move in room directions, length up to 1 */
  if(!W.on||W.done)return;dt=Math.min(dt,.05);W.t+=dt;tick+=dt;if(W.safe>0)W.safe-=dt;if(W.warp>0){W.warp-=dt;return}
  const w=WHO[W.who],m=Math.hypot(mx,my);if(m>1){mx/=m;my/=m}const D=w.speed*dt,n=Math.max(1,Math.ceil(D/.12));W.run=0;if(m>.05){const x0=W.x,y0=W.y;for(let i=0;i<n;i++){shove(mx*D/n,0);shove(0,my*D/n)}W.run=Math.hypot(W.x-x0,W.y-y0)/dt}
  /* up and down */
  const C=under(W.x,W.y,w.r),g=map[W.lv];if(W.ground){const f=pz(topUnder(g,C,cz(W.h)));if(W.h-f<=w.step)W.h=f;else{W.ground=false;W.v=0}}
  if(!W.ground){let nh=W.h+W.v*dt;W.v-=G*dt;if(W.v>0||nh>W.h){if(!clear(g,C,cz(nh),Math.ceil(w.tall*4))){nh=W.h;W.v=0}W.h=nh}else{const f=pz(topUnder(g,C,cz(W.h)));if(nh<=f){W.h=f;W.v=0;W.ground=true;say('land')}else W.h=nh}}
  const s=stairs();if(s){put(...s);W.warp=.55;W.safe=Math.max(W.safe,1.5);say('floor',{lv:s[0]});if(W.cat)W.cat.follow=3.5}
  if(W.who==='person')person();else if(W.who==='mouse')mouse(dt);else hunter(dt)};
 function finish(){W.done=true;W.on=false;W.carry=[];say('won')}
 function person(){for(const t of W.things)if(t.st===0&&t.lv===W.lv&&W.carry.length<3&&Math.hypot(t.x-W.x,t.y-W.y)<2&&Math.abs(t.h-W.h)<4){t.st=1;W.carry.push(t);say('take',{t})}
  const r=roomAt(W.lv,W.x,W.y);if(r)for(const t of[...W.carry])if(t.home===r.id){t.st=2;W.carry.splice(W.carry.indexOf(t),1);W.left--;Object.assign(t,{lv:W.lv,x:W.x,y:W.y,h:W.h});say('home',{t})}if(!W.left)finish()}
 /* walking from cell to cell, for the ones you do not steer */
 function amble(o,H,sp,dt,pick){let d=sp*dt;while(d>0){if(!o.next){o.next=pick(o);if(!o.next)return}const x=px(o.next[0]),y=py(o.next[1]),l=Math.hypot(x-o.x,y-o.y);if(l>.001){const want=Math.atan2(x-o.x,y-o.y)*57.2958;let q=((want-o.a+540)%360)-180;o.a+=q*Math.min(1,dt*9)}if(l<=d){o.x=x;o.y=y;o.cell=o.next;o.next=null;d-=l}else{o.x+=(x-o.x)/l*d;o.y+=(y-o.y)/l*d;d=0}}
  const h=pz(H[o.cell[1]*NX+o.cell[0]]);o.h+=(h-o.h)*Math.min(1,dt*12)}
 const lead=(H,c,i,j)=>{const E=edges(H),k=c[1]*NX+c[0],d=(k,i,j)=>E[k]>>(i>0?0:i<0?1:j>0?2:3)&1;return i&&j?d(k,i,0)&&d(k+i,0,j)&&d(k,0,j)&&d(k+j*NX,i,0):d(k,i,j)};
 const step8=(H,F,c,up)=>{let best=null,b=F[c[1]*NX+c[0]];for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){if(!i&&!j)continue;const k=(c[1]+j)*NX+c[0]+i;if(H[k]<0||F[k]<0||(up?F[k]<=b:F[k]>=b)||!lead(H,c,i,j))continue;b=F[k];best=[c[0]+i,c[1]+j]}return best};
 const roam=(o,H)=>{const at=k=>{const a=o.cell[0]+go4[k][0],b=o.cell[1]+go4[k][1];return lead(H,o.cell,go4[k][0],go4[k][1])?[a,b]:null};if(rnd()<.95&&at(o.dir|0))return at(o.dir|0);for(let i=0;i<8;i++){const k=Math.floor(rnd()*4);if(at(k)){o.dir=k;return at(k)}}return null};
 const see=(lv,x,y,h,X,Y,Hh)=>{const l=Math.hypot(X-x,Y-y,Hh-h),n=Math.ceil(l/.2);for(let i=1;i<n;i++){const k=i/n;if(bit(map[lv],cx(x+(X-x)*k),cy(y+(Y-y)*k),cz(h+(Hh-h)*k)))return false}return true};W.see=see;
 function hunter(dt){const H=flood(W.lv,.05,.25,1.05),n=near(H,W.x,W.y,8);if(n){const K=W.lv+n;if(K!==mfK){mfK=K;field(H,n[0],n[1],mf,64)}}for(const o of W.mice){if(o.st||o.lv!==W.lv)continue;const far=mf[o.cell[1]*NX+o.cell[0]],d=Math.hypot(o.x-W.x,o.y-W.y);if(d<8&&far>=0&&far<48){if(o.fear<=0)say('squeak',{x:o.x,y:o.y});o.fear=1.6}else o.fear-=dt;
   amble(o,H,o.fear>0?7.2:1.6,dt,q=>{if(q.fear>0&&far>=0){const u=step8(H,mf,q.cell,true);if(u&&rnd()<.9)return u}return roam(q,H)});
   if(Math.hypot(o.x-W.x,o.y-W.y)<(W.ground?1.15:1.6)&&Math.abs(o.h-W.h)<3){o.st=1;W.left--;say('catch',{x:o.x,y:o.y})}}if(!W.left)finish()}
 function mouse(dt){for(const t of W.things)if(!t.st&&t.lv===W.lv&&Math.hypot(t.x-W.x,t.y-W.y)<.7&&Math.abs(t.h-W.h)<.8){t.st=2;W.left--;say('cheese',{t})}if(!W.left)return finish();
  const c=W.cat,H=flood(c.lv,.25,.75,1.3);c.t-=dt;if(c.follow>0){c.follow-=dt;if(c.follow<=0){c.lv=W.lv;const s=W.lv==='main'?[55.4,18.4]:[54.5,5.8],n=near(flood(W.lv,.25,.75,1.3),s[0],s[1],12);Object.assign(c,{x:px(n[0]),y:py(n[1]),cell:n,next:null,mode:'prowl',t:0});say('cat')}return}
  const n=near(H,W.x,W.y,5),d=Math.hypot(c.x-W.x,c.y-W.y);let far=-1;if(n){const K=c.lv+n;if(K!==cfK){cfK=K;field(H,n[0],n[1],cf,120)}far=cf[c.cell[1]*NX+c.cell[0]]}
  const got=10-W.left;c.p=0;
  if(c.mode==='nap'){if(c.t<=0)c.mode='prowl';return}
  if(c.mode==='crouch'){c.p=1;const q=((Math.atan2(W.x-c.x,W.y-c.y)*57.2958-c.a+540)%360)-180;c.a+=q*Math.min(1,dt*6);if(c.t<=0){c.mode='leap';c.t=.34;const l=Math.max(.1,d);c.vx=(W.x-c.x)/l*Math.min(15,(l+.8)/.34);c.vy=(W.y-c.y)/l*Math.min(15,(l+.8)/.34);say('leap')}return}
  if(c.mode==='leap'){c.p=2;c.up=Math.sin(Math.max(0,c.t)/.34*3.14)*.8;for(let i=0;i<4;i++){const X=c.x+c.vx*dt/4,Y=c.y+c.vy*dt/4,k=cy(Y)*NX+cx(X);if(H[k]>=0&&Math.abs(H[k]-H[c.cell[1]*NX+c.cell[0]])<=5){c.x=X;c.y=Y;c.cell=[cx(X),cy(Y)];c.h=pz(H[k])}}c.next=null;if(d<.75&&W.safe<=0&&Math.abs(c.h-W.h)<1.2)return caught();if(c.t<=0){c.up=0;c.mode='rest';c.t=.9}return}
  if(c.mode==='rest'){if(c.t<=0)c.mode='chase';return}
  const spot2=W.safe<=0&&far>=0&&(far<34||far<100&&see(c.lv,c.x,c.y,c.h+.9,W.x,W.y,W.h+.3));
  if(c.mode==='prowl'){amble(c,H,2.6,dt,o=>roam(o,H));if(spot2&&c.t<=0){c.mode='chase';c.lost=0;say('seen')}return}
  /* chase */
  if(!spot2)c.lost=(c.lost||0)+dt;else if(!n||far<4&&d>1)c.lost=(c.lost||0)+dt*.8;else c.lost=Math.max(0,(c.lost||0)-dt);if(c.lost>2.4||W.safe>0){c.mode='prowl';c.t=4;say('lost');return}
  if(d<3.6&&d>.4&&Math.abs(c.h-W.h)<1.2&&see(c.lv,c.x,c.y,c.h+.5,W.x,W.y,W.h+.2)){c.mode='crouch';c.t=.5-.015*got;return}
  if(d<.6&&W.safe<=0&&Math.abs(c.h-W.h)<1)return caught();if(far>0)amble(c,H,5.5+.12*got,dt,o=>step8(H,cf,o.cell,false))}
 function caught(){W.lives--;say('caught');W.cat.mode='nap';W.cat.t=4;W.cat.up=0;if(W.lives<=0){W.done=true;W.on=false;say('lost all');return}W.safe=3.5;W.warp=.7;put('main',HOLE.x,HOLE.y,-90);if(W.cat.lv!=='main')W.cat.follow=6;else if(Math.hypot(W.cat.x-W.x,W.cat.y-W.y)<10){const H=flood('main',.25,.75,1.3),n=near(H,30,26,20);Object.assign(W.cat,{x:px(n[0]),y:py(n[1]),cell:n,next:null})}}
 /* what the arrow points at */
 W.aim=()=>{const mid=r=>{const H=flood(r.lv,.3,5.6,1.3);let bx=0,by=0,n=0;for(const q of r.p){bx+=q[0];by+=q[1];n++}const k=near(H,bx/n,by/n,16);return k?{lv:r.lv,x:px(k[0]),y:py(k[1])}:{lv:r.lv,x:bx/n,y:by/n}};let L;if(W.who==='person'){const free=W.things.filter(t=>t.st===0).map(t=>({...t,say:t.n}));L=W.carry.map(t=>({...mid(rooms.find(r=>r.id===t.home)),say:t.n+' to '+rooms.find(r=>r.id===t.home).n,go:1}));if(W.carry.length<3)L=L.concat(free)}else if(W.who==='cat')L=W.mice.filter(m=>!m.st).map(m=>({...m,say:'Mouse'}));else L=W.things.filter(t=>!t.st).map(t=>({...t,say:'Cheese'}));if(!L.length)return null;
  const D=q=>q.lv===W.lv?Math.hypot(q.x-W.x,q.y-W.y):300+Math.hypot(q.x-54,q.y-12);L.sort((a,b)=>D(a)-D(b));let q=L[0];const k0=L.find(z=>z.say===W.aimAt&&(W.who==='person'||Math.hypot(z.x-W.aimX,z.y-W.aimY)<3));if(k0&&D(k0)<D(q)+7)q=k0;W.aimAt=q.say;W.aimX=q.x;W.aimY=q.y;if(q.lv!==W.lv)return{...q,x:54.5,y:W.lv==='main'?13:10,stairs:true,d:Math.hypot(54.5-W.x,13-W.y)};return{...q,d:D(q)}};
 Object.assign(W,{lead,step8,WHO,THINGS,map,roomAt,flood,field,near,cx,cy,px,py,pz,bit,blocked,put,cf,under,clear});return W}});
