/* The race itself: numbers only, no drawing. Runs in Node with robot players (tests/couch.cjs) and in the page.
   One runner on a line through the house. Step aside, jump, slide. The rest of the family runs too. */
(function(root,make){if(typeof module==='object')module.exports=make();else root.RACE=make()})(this,function(){
'use strict';
const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
/* x,y,z; a fourth number means straight on from here, over the doorstep */
const C=[37.6,0,-11.2],WAYS=[
 {id:'front',n:'The front door',par:16,need:0,way:[[50.8,-1.27,21,1],[50.8,0,-5],[58,0,-6],[58.5,0,-18],[58.7,0,-43],[52,0,-48.5,1],[46.5,0,-48.5],[33.3,-.2,-33,1],[33.3,0,-28],[34.8,0,-24],[34.5,0,-20],C]},
 {id:'down',n:'Up from downstairs',par:12.5,need:2,way:[[50.4,-8.6,1.5],[47,-8.6,-8],[46,-8.6,-22],[54.5,-8.6,-25],[60,-8.6,-24],[60,-8.6,-10],[54.5,-8.6,-6],[54.5,0,-18],[43,0,-20],[34.8,0,-25],[34.8,0,-23.5],C]},
 {id:'yard',n:'Round the back',par:12,need:4,way:[[31,-1.27,-57],[12,-1.27,-52],[7.6,-1.2,-34,1],[7.6,-1,-28],[12,-1,-24.7],[20,-1,-24],[24.8,0,-24],[31,0,-26],[34.8,0,-24.5],[35.5,0,-22.8],[43,0,-20],[50,0,-18],[50.3,0,-7.5],[44,0,-8],C]},
 {id:'dark',n:'Lights out',par:12.5,need:7,dark:1,way:[[68,0,-50],[59.5,0,-47],[58.7,0,-30],[58.5,0,-18],[59,0,-9],[52,0,-5.5],[50.5,0,-16.8],[43,0,-20],[34.8,0,-25],[34.8,0,-23.5],C]}];
const BURST=[[34.9,0,-23.4,1],[36.4,0,-19.5,1],[36.7,0,-13.2]];
/* what each of them is like as a runner, and as a rival */
const WHO={cap:{n:'Cap',v:1.05,jump:1,slide:1,trip:.2,say:['Game on!','Too slow!']},zip:{n:'Zip',v:.95,jump:.95,slide:1.35,trip:.06,say:['My knees!','Save me a seat!']},plaid:{n:'Plaid',v:1,jump:1,slide:1,trip:.1,say:['Shoes off!','Coming through, sweetheart!']},stripes:{n:'Stripes',v:1.01,jump:1.05,slide:1,trip:.05,say:['I have a system.','As planned!']},sneakers:{n:'Sneakers',v:1.03,jump:1.15,slide:.95,trip:.17,say:['Wait, my phone!','Shotgun!']},hoodie:{n:'Hoodie',v:.97,jump:1,slide:1.1,trip:.12,stop:1,say:['Snack!','Is there dip?']},emerald:{n:'Emerald',v:1.02,jump:1.05,slide:1.05,trip:.08,say:['I know a short cut.','Excuse me!']},gold:{n:'Honey',v:1.08,jump:1.2,slide:1,trip:.14,dog:1,say:['woof!']},cream:{n:'Edgar',v:1,jump:1.1,slide:1.1,trip:.1,dog:1,say:['yip!']}};
const LOW={out:['pot','boxw','statue','stool'],in:['stool','hamper','boxw','dogbed','toybask','suitcase']},SIDE={out:['adiron','grass','bins','statue'],in:['office','snakep','ficus','windsor','boxes']};
return function(A,F){const lines=WAYS.map(w=>null),line=i=>lines[i]||(lines[i]=F(WAYS[i].way)),X={WAYS,WHO,ev:[]};let burst=null;X.line=line;
 const say=(k,o)=>X.ev.push({k,...o});
 X.start=(ch,who,seed,level)=>{const L=line(ch),r=rng(seed*7919+13),W=WAYS[ch],R={ch,W,L,who,me:WHO[who],r,level,t:0,s:1.5,v:7,lane:0,off:0,y:0,vy:0,air:false,slide:0,tum:0,zoom:.12,combo:0,hits:0,corn:[],obs:[],riv:[],on:L,done:false,best:0,pass:0,safe:0};if(!burst)burst=F(BURST);R.burst=burst;
  /* where the wall can be run through: where the way passes the point it starts from */let bi=0,bd=9;L.P.forEach((p,i)=>{const d=Math.hypot(p[0]-34.9,p[2]+23.4);if(d<bd){bd=d;bi=i}});R.bs=bi/2;R.end=L.len-.5;
  const bend=s=>{const a=L.at(cl(s-3,0,L.len)),b=L.at(cl(s+3,0,L.len));return Math.acos(cl(a.dx*b.dx+a.dz*b.dz,-1,1))},rise=s=>Math.abs(L.at(cl(s+3,0,L.len)).y-L.at(cl(s-3,0,L.len)).y);
  /* things in the way: further apart at first, closer as the pictures fill up */let s=ch===0?16:9,last='',dog=who!=='cream';const gap=cl(11.5-level*.3,8.2,11.5);while(s<R.bs-7){const p=L.at(s),b=bend(s),st=rise(s);if(b>.95||st>.9||p.w<.3){s+=.5;continue}const out=/OUT|DECK/.test(p.room),q=r();let k=b>.6||p.w<.6?(q<.5?'low':'high'):p.w>1.5?(q<.52?'side':q<.8?'low':'high'):p.w>.95?(q<.34?'side':q<.68?'low':'high'):(q<.52?'low':'high');if(k===last&&r()<.65)k=k==='low'?'high':'low';last=k;
    if(k==='side'){const free=Math.floor(r()*3)-1,L3=[-1,0,1].filter(l=>l!==free);const two=p.w>1.5;for(const l of(two?L3:[free>0?-1:1]))R.obs.push({k,s:s+(two&&l===L3[1]?.6:0),lane:l,w:p.w,t:SIDE[out?'out':'in'][Math.floor(r()*(out?4:5))],free:two?free:(free>0?1:-1)});for(let i=-2;i<3;i++)R.corn.push({s:s+i*1.3,lane:two?free:(free>0?1:-1),y:1.2})}
    else if(k==='low'){const cr=dog&&!out&&r()<.4;R.obs.push({k,s,lane:null,w:p.w,t:cr?'cream':LOW[out?'out':'in'][Math.floor(r()*(out?4:6))]});if(cr)dog=false;for(let i=-3;i<4;i++)R.corn.push({s:s+i*1.15,lane:9,y:1.3+3*(1-(i/3.4)**2)})}
    else{R.obs.push({k,s,lane:null,w:p.w,t:p.w>1.15&&r()<.6?'fort':'wash'});for(let i=-2;i<3;i++)R.corn.push({s:s+i*1.3,lane:9,y:.8})}
    s+=gap*(.88+r()*.3)}
  /* a trail to the wall */for(let i=0;i<6;i++)R.corn.push({s:R.bs-6+i*1.2,lane:-1,y:1.4});
  /* who else is running: they come in from side doors as you pass */const pool=Object.keys(WHO).filter(w=>w!==who&&!(w==='cream'&&R.obs.some(o=>o.t==='cream'))),n=Math.min(pool.length,4+Math.min(3,Math.floor(level/3)));for(let i=pool.length;i-->1;){const j=Math.floor(r()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}
  pool.slice(0,n).forEach((w,i)=>{const at=i<2?0:R.bs*(.16+.2*(i-1)+r()*.06);R.riv.push({who:w,me:WHO[w],s:i<2?3.2+i*2.1:at+7.5,from:i<2?0:at,on:i<2,v:6,off:i%2?.8:-.8,want:i%2?.8:-.8,y:0,vy:0,air:false,slide:0,tum:0,goal:W.par*(.9+.05*i+r()*.05)*(1.04-Math.min(.12,level*.008)),said:0,done:0,next:0})});R.sleep=pool.slice(n);
  R.ob=R.obs.map(o=>o.s);X.R=R;X.ev=[];return R};
 X.input=k=>{const R=X.R;if(!R||R.done)return;if(k==='left'||k==='right'){const d=k==='left'?-1:1;if(R.tum>.35)return;if(R.lane===d&&!R.b){R.lean=d;return}R.lane=cl(R.lane+d,-1,1);say('step',{d});/* shove whoever is there */for(const v of R.riv)if(v.on&&!v.done&&v.tum<=0&&Math.abs(v.s-R.s)<1.9&&Math.sign(v.off-R.off)===d&&Math.abs(v.off-R.off)<1.7){v.tum=1;v.v=2;v.want=cl(v.off+d*.6,-1,1);R.zoom=cl(R.zoom+.14,0,1);R.shoves=(R.shoves||0)+1;say('shove',{v})}}
  else if(k==='up'){if(R.tum>.5)return;if(!R.air){R.vy=18.6*Math.sqrt(R.me.jump);R.air=true;R.slide=0;say('jump',{})}else R.wantJ=.14}
  else if(k==='down'){if(R.tum>.5)return;if(R.air){R.vy=-24;R.wantS=.3}else{R.slide=.66*R.me.slide;say('slide',{})}}};
 const bump=(R,o)=>{if(R.safe>0)return;R.tum=1;R.safe=.95;R.v=Math.min(R.v,3.1);R.zoom=Math.max(0,R.zoom-.38);R.combo=0;R.hits++;o.hit=true;say('bump',{o})};
 X.step=dt=>{const R=X.R;if(!R||R.done)return;R.t+=dt;const L=R.on,p=L.at(R.s);R.safe-=dt;if(R.wantJ>0){R.wantJ-=dt}
  if(R.tum>0)R.tum=Math.max(0,R.tum-dt*1.5);const full=R.zoom>=.78,top=(8.4+6.2*R.zoom)*R.me.v*(R.slide>0?1.1:1)*(R.b?1.35:1);R.v+=(top-R.v)*Math.min(1,dt*(R.tum>.3?.8:3));R.zoom=cl(R.zoom-dt*.028,0,1);if(full!==R.full){R.full=full;say(full?'tilt':'untilt',{})}
  const s0=R.s;R.s+=R.v*dt;R.off+=(R.lane-R.off)*Math.min(1,dt*13);
  /* up and down */if(R.air){R.vy-=(R.vy<-20?0:54)*dt;R.y+=R.vy*dt;if(R.y<=0){R.y=0;R.air=false;say('land',{v:-R.vy});if(R.wantS>0){R.slide=.6*R.me.slide;say('slide',{})}else if(R.wantJ>0)X.input('up')}}R.wantS=Math.max(0,(R.wantS||0)-dt);if(R.slide>0)R.slide-=dt;
  if(!R.b){
   for(const o of R.obs){if(o.gone)continue;const d=o.s-R.s;if(d<-1.2){o.gone=true;if(!o.hit){if(o.k!=='side'||o.lane===o.first||true){if(!o.pair){R.combo++;R.pass++;R.zoom=cl(R.zoom+(o.k==='side'?.045:.085),0,1);say('clean',{o,n:R.combo})}}}continue}if(d>.75||o.hit)continue;const hit=o.k==='low'?R.y<.95:o.k==='high'?R.slide<=0&&R.y<9:Math.abs((o.lane-R.off)*Math.max(.8,p.w))<1.02&&R.y<3.6;if(hit)bump(R,o)}
   for(const c of R.corn){if(c.got)continue;const d=c.s-R.s;if(d<-1)c.got=1;else if(d<.7&&(c.lane===9||Math.abs(c.lane-R.off)<.55)&&Math.abs(c.y-(R.y+(R.slide>0?.8:1.4)))<1.5){c.got=2;R.best++;R.zoom=cl(R.zoom+.017,0,1);R.run=(R.t-(R.lastC||-9)<.5?R.run||0:0)+1;R.lastC=R.t;say('corn',{n:R.run,c})}}
   /* the wall */if(s0<R.bs&&R.s>=R.bs){if(R.lane===-1&&R.zoom>=.72){R.b=true;R.on=R.burst;R.s=.3;R.lane=0;R.off=0;R.zoom=1;R.saved=L.len-R.bs;say('dash',{})}else if(R.lane===-1&&!R.splat){R.splat=true;R.tum=1;R.safe=1;R.v=1;R.zoom=0;R.hits++;R.lane=0;say('splat',{})}}}
  else if(!R.broke&&R.s>5.6){R.broke=true;say('through',{})}
  if(R.s>=(R.b?R.burst.len-.6:R.end)){R.done=true;R.time=R.t;R.place=1+R.riv.filter(v=>v.done).length;R.ok=R.t<=(R.par||R.W.par);say('couch',{})}
  /* the others */const my=R.b?R.bs+R.s:R.s;for(const v of R.riv){if(v.done)continue;if(!v.on){if(my>=v.from){v.on=true;v.s=my+6.5;v.v=R.v*.9;say('join',{v})}else continue}
   if(v.tum>0)v.tum=Math.max(0,v.tum-dt*1.2);if(v.stop>0){v.stop-=dt;v.v*=1-Math.min(1,dt*8)}else{/* on course for their own time, but never far from you */const left=R.end-v.s,need=left/Math.max(.8,v.goal-R.t),d=v.s-my;let sp=cl(need,7.2,13.4);if(d>9)sp=Math.min(sp,R.v*.86);if(d<-7)sp=Math.max(sp,R.v*1.05);/* nobody runs right in front of the camera */if(d<-.4&&d>-7.5)sp=d>-3&&v.tum<=0&&v.v>R.v?R.v+2.6:Math.min(sp,R.v-3.2);v.v+=(sp*(v.tum>.2?.35:1)-v.v)*Math.min(1,dt*3.4)}
   v.s+=v.v*dt;const w=L.at(cl(v.s,0,L.len));if(v.air){v.vy-=54*dt;v.y+=v.vy*dt;if(v.y<=0){v.y=0;v.air=false}}if(v.slide>0)v.slide-=dt;
   for(const o of R.obs){const d=o.s-v.s;if(d<0||d>1.6||v.seen===o)continue;if(o.k==='side'){v.want=o.free;if(Math.abs(o.lane-v.off)>.5)continue}v.seen=o;if(o.gone&&o.hit)continue;if(R.r()<v.me.trip&&v.tum<=0){v.tum=1;v.v=2.5;say('trip',{v})}else if(o.k==='low'){v.vy=17;v.air=true}else if(o.k==='high')v.slide=.6}
   if(Math.abs(v.s-my)<2.4&&Math.abs(v.want-R.lane)<.6)v.want=R.lane<=0?1:-1;v.off+=(v.want-v.off)*Math.min(1,dt*5);
   if(v.me.stop&&!v.ate&&/KITCHEN|DINING|BLAUN/.test(w.room)&&v.s>my+2){v.ate=true;v.stop=1.1;say('snack',{v})}
   if(v.s>=R.end){v.done=R.t;say('sat',{v})}}};
 return X}});
