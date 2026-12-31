/* The cast: seven people and two dogs. draw.js draws them; this is the short way to ask for one.
   CAST.draw(g, who, x, y, height, {view, ph, gait, face, ...})   x,y is where the feet stand.
   How they move comes from real footage and gait studies: see README.md */
(function(root,make){if(typeof module==='object')module.exports=make(require('./draw.js'));else root.CAST=make(root.DRAW)})(this,function(DRAW){
'use strict';
const TAU=Math.PI*2,isDog=DRAW.isDog,cv=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c};
const YAW={s:0,f:1.3,q:.8,b:-1.3,t:0};
/* the old way to say a pose: lean, two legs, two knees (minus is forward) */
const bent=p=>p.l1<-.9&&!(p.b>0)&&p.k1>.9?{...DRAW.POSE.sit,ls:.62,rs:.7,a1:p.b||0,a2:p.b||0}:{a1:p.b||0,a2:(p.b||0)*1.25,ll:-(p.l1||0),lk:Math.max(.02,p.k1||0),rl:-(p.l2||0),rk:Math.max(.02,p.k2||0),ls:p.b>.3?.7+p.b:(p.l1||0)*.5+.05,rs:p.b>.3?.5+p.b:(p.l2||0)*.5+.05,le:p.b>.3?.5:.5,re:p.b>.3?.7:.5,hp:-(p.b||0)*.5};
const face=(who,o)=>o.face||(isDog(who)?(o.wag>.8||o.gait==='run'?'happy':o.gait==='trot'?'pant':'calm'):o.run&&o.go?'grin':o.pose&&o.pose.b<-.1?'shock':'smile');
/* what they are doing, as bones */
const bones=(who,o,ph)=>{if(o.bones)return o.bones;if(isDog(who)){if(o.view==='t')return'zz';if(o.sit)return'sit';const g=o.gait==='run'&&(o.go||o.go===undefined)?'run':o.go?(o.gait==='trot'||o.gait==='run'?o.gait:'walk'):null;let q=g?DRAW.dgait(ph,g):o.view==='f'?{...DRAW.DR,...DRAW.DP.sit}:{...DRAW.DR};if(o.head)q={...q,hp:(q.hp||0)-o.head*-.8,K:[q.K[0],q.K[1]-o.head*22,q.K[2]]};return q}
 if(o.pose)return bent(o.pose);if(o.sit)return'sit';return o.go?DRAW.stride(ph,o.run?'run':'walk'):'st'};
/* finished drawings, kept so a crowd costs little. the oldest go first: a phone closes a page that keeps too many */
const kept=new Map(),free=c=>{held-=c.width*c.height*4;c.width=c.height=0},ROOM=64e6;let edge='#F9F3E6',held=0,rough=null;
function shot(who,px,o){const d=isDog(who),v=o.view||'s',run=o.go||o.gait==='run',ph=run?Math.round((((o.ph||0)%1)+1)%1*24)/24%1:0,live=(o.wag||0)>.05&&o.t!==undefined,tq=live?Math.round((o.t*20%TAU)/TAU*6)%6:0,f=face(who,o),P=o.pose?Object.values(o.pose).map(n=>Math.round(n*14)).join('_'):o.bones?JSON.stringify(o.bones):'',bl=o.t!==undefined&&(o.t+who.length*1.7)%3.9<.12?1:0,q6=Math.max(3,Math.round(px/6))*6,k=[who,v,q6,ph,o.go?1:0,o.gait||'',o.run?1:0,tq,bl,Math.round((o.head||0)*8),o.sit?1:0,o.edge===0?0:1,typeof f==='string'?f:JSON.stringify(f),P].join();let c=kept.get(k);if(c){kept.delete(k);kept.set(k,c);return c}
 const u=q6/100,R=Math.ceil(q6*(d?.95:.72))+8,H=Math.ceil(q6*(d?1.4:1.38)+16),foot=q6*.12+6,a=rough||(rough=cv(1,1));a.width=R*2;a.height=H;const g=a.getContext('2d');g.translate(R,H-foot);g.scale(u,u);DRAW.figure(g,who,bones(who,o,ph),{yaw:YAW[v],face:f,t:live?tq/6*TAU/20:0,wag:o.wag||0,blink:bl,thin:q6});
 const e=cv(a.width,a.height),x=e.getContext('2d');if(o.edge!==0){const r=Math.max(1.5,q6*(d?.028:.014));for(let i=0;i<14;i++)x.drawImage(a,Math.cos(i/14*TAU)*r,Math.sin(i/14*TAU)*r);x.globalCompositeOperation='source-in';x.fillStyle=edge;x.fillRect(0,0,e.width,e.height);x.globalCompositeOperation='source-over'}x.drawImage(a,0,0);e.ax=R;e.ay=H-foot;e.px=q6;held+=e.width*e.height*4;for(const[n,q]of kept){if(held<=ROOM)break;kept.delete(n);free(q)}kept.set(k,e);return e}
/* h: height of a person, or of a dog at the head, in the units of g. o.k: dots per unit */
function draw(g,who,x,y,h,o={}){const c=shot(who,Math.max(18,h*(o.k||2)),o),z=h/c.px;g.save();g.translate(x,y);if(o.r&&o.view!=='t')g.rotate(o.r);if(o.sx||o.sy)g.scale(o.sx||1,o.sy||1);if(o.flip)g.scale(-1,1);if(o.a!==undefined)g.globalAlpha*=o.a;g.drawImage(c,-c.ax*z,-c.ay*z,c.width*z,c.height*z);g.restore()}
/* head and shoulders as a sticker with a white edge. s: how tall, in dots */
function bust(who,f,s=150){const d=isDog(who),k=s/(d?52:40),w=Math.ceil((d?56:34)*k),a=cv(w,s),g=a.getContext('2d');g.translate(d?w*.36:w/2,s+(d?57:63)*k);g.scale(k,k);DRAW.figure(g,who,d?'st':'st',{yaw:d?.55:1.2,face:f,t:0});const r=5,c=cv(w+r*2+2,s+r+2),x=c.getContext('2d');for(let i=0;i<16;i++)x.drawImage(a,r+1+Math.cos(i/16*TAU)*r,r+1+Math.sin(i/16*TAU)*r);x.globalCompositeOperation='source-in';x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.globalCompositeOperation='source-over';x.drawImage(a,r+1,r+1);a.width=0;return c}
/* which side to show for a heading (0 = right, quarter turn = toward us), and whether to flip it */
const facing=(dx,dy,old)=>{const ax=Math.abs(dx),ay=Math.abs(dy);if(ax+ay<1e-4)return old||{view:'f'};if(ax>ay*.75)return{view:'s',flip:dx<0};return{view:dy>0?'f':'b'}};
return{draw,shot,bust,bent,facing,isDog,PEOPLE:['plaid','stripes','zip','hoodie','sneakers','cap','emerald'],DOGS:DRAW.DOGS,ready:true,set edge(c){edge=c;for(const q of kept.values())free(q);kept.clear()},get size(){return kept.size},get held(){return held}}});
