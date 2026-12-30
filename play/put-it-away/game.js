/* Put it away: the rules, with no drawing in them. Same seed and same slides give the same game. */
(function(root){
'use strict';
const W=8,H=10;
const rnd=s=>{s.r=(s.r+0x6D2B79F5)|0;let t=Math.imul(s.r^s.r>>>15,1|s.r);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const clamp01=v=>Math.max(0,Math.min(1,v)),level=s=>Math.floor(s.layers/10);
/* each day of the week is its own small festival. Sunday first. The rules stay, the mix changes */
const DAYS=[{n:'Slow Sunday',s:'Free slides come sooner',meter:5},{n:'Moving Monday',s:'Big things',big:.5},{n:'Garden Tuesday',s:'Plants everywhere',plant:.6},{n:'Cat Wednesday',s:'More cats',cat:.2},{n:'Tiny Thursday',s:'Small things',small:1},{n:'Gift Friday',s:'More gifts',gold:.22},{n:'Party Saturday',s:'Gifts, cats and plants',gold:.15,cat:.12,plant:.4}];
const fest=s=>s.f===undefined?{}:DAYS[s.f];
/* a new layer: a few things and always a gap */
function layer(s){const F=fest(s),L=Math.min(8,level(s)),big=F.small?Math.min(.3,L/8-.45):Math.min(1.2,L/8+(F.big||0)),g=rnd(s)<.62-.5*clamp01(big)?3:2;let left=W-g,ws=[];
 const p=[.3-.14*big,.4-.06*big,.2+.09*big,.1+.11*big];while(left>0){let q=rnd(s),w=1;while(w<4&&(q-=p[w-1])>0)w++;w=Math.min(w,left);ws.push(w);left-=w}
 const all=[...ws,...Array(g).fill(0)];for(let i=all.length-1;i>0;i--){const j=Math.floor(rnd(s)*(i+1));[all[i],all[j]]=[all[j],all[i]]}
 const out=[];let x=0;for(const w of all){if(!w){x++;continue}const q=rnd(s);let t='';const pg=F.gold||.07,pc=F.cat||(L?.07:0);if(w===1&&q<(F.plant||.16))t='plant';if(w===2){if(q<pg)t='gold';else if(q<pg+pc)t='cat'}out.push({id:s.n++,x,y:0,w,t,a:0,c:Math.floor(rnd(s)*1e6)});x+=w}return out}
const free=(s,x,w,y,not)=>x>=0&&x+w<=W&&!s.p.some(q=>q.id!==not&&q.y===y&&x<q.x+q.w&&x+w>q.x);
function settle(s){let moved=0;for(const q of s.p.sort((a,b)=>a.y-b.y||a.x-b.x))while(q.y>0&&free(s,q.x,q.w,q.y-1,q.id)){q.y--;moved=1}return moved}
const full=s=>{const c=Array(H+2).fill(0);for(const q of s.p)c[q.y]+=q.w;return c.map((v,y)=>v===W?y:-1).filter(y=>y>=0)};
const at=s=>Object.fromEntries(s.p.map(q=>[q.id,[q.x,q.y]]));
function make(seed,first,f){const s={f,r:seed|0,n:1,p:[],next:[],score:0,layers:0,turn:0,streak:0,rest:0,meter:0,free:0,hands:2,best:0,big:0,over:false};
 if(first){const a=(x,y,w,t='')=>s.p.push({id:s.n++,x,y,w,t,a:0,c:s.n*7});a(0,0,3);a(3,0,3);a(1,1,2);a(0,1,1,'plant')}
 else{for(let i=0;i<3;i++){for(const q of s.p)q.y++;s.p.push(...layer(s))}settle(s);for(let y;(y=full(s)[0])!==undefined;){s.p.splice(s.p.findIndex(q=>q.y===y),1);settle(s)}}
 s.next=layer(s);return s}
function range(s,id){const q=s.p.find(q=>q.id===id);if(!q||q.t==='cat')return q?[q.x,q.x]:null;let a=q.x,b=q.x;while(free(s,a-1,q.w,q.y,id))a--;while(free(s,b+1,q.w,q.y,id))b++;return[a,b]}
const cp=s=>JSON.parse(JSON.stringify(s));
function peek(s,id,x){const t=cp(s),q=t.p.find(q=>q.id===id);q.x=x;settle(t);return{y:q.y,rows:full(t)}}
/* put away every full layer, let things drop, and go round again */
function sweep(s,out,c){for(let rows;(rows=full(s)).length;){c.chain++;const hit=new Set(rows);for(const q of s.p)if(q.t==='gold'&&rows.includes(q.y)){hit.add(q.y-1);hit.add(q.y+1)}
  const gone=s.p.filter(q=>hit.has(q.y));if(!c.any){c.any=1;s.streak++;s.rest=2}const n=rows.length,m=(c.chain+s.streak-1)*(s.free>0||c.wasFree?2:1);let pts=100*n*n*m,extra=[];
  for(const q of gone){if(q.t==='plant'){const v=[50,150,300,600,1000][stage(q)];pts+=v;extra.push(['plant',v,q.x,q.y])}if(q.t==='cat'){pts+=400;extra.push(['cat',400,q.x,q.y])}if(q.t==='gold')extra.push(['gold',0,q.x,q.y])}
  const l0=level(s);s.p=s.p.filter(q=>!hit.has(q.y));s.layers+=n;c.n+=n;s.score+=pts;s.big=Math.max(s.big,pts);s.best=Math.max(s.best,c.chain);if(!c.wasFree&&s.free===0)s.meter+=n;
  out.push({k:'clear',rows,blast:hit.size>n,gone:gone.map(q=>q.id),pts,m,chain:c.chain,streak:s.streak,extra,score:s.score});
  if(level(s)>l0){s.hands=Math.min(3,s.hands+1);out.push({k:'level',level:level(s)})}
  if(settle(s))out.push({k:'fall',at:at(s)})}}
const stage=q=>Math.min(4,Math.floor(q.a/4));
function rise(s,out){for(const q of s.p)q.y++;const add=s.next;s.p.push(...add);s.next=layer(s);out.push({k:'rise',at:at(s),add:add.map(q=>q.id)});if(settle(s))out.push({k:'fall',at:at(s)})}
function finish(s,out,c,bring){
 if(bring){rise(s,out);sweep(s,out,c)}
 if(!s.p.length){s.score+=2000;out.push({k:'empty',pts:2000,score:s.score});rise(s,out);rise(s,out);sweep(s,out,c)}
 for(const q of s.p)if(q.t==='plant'){const b=stage(q);q.a++;if(stage(q)>b)out.push({k:'grow',id:q.id,stage:stage(q)})}
 if(c.chain>=3&&s.hands<3){s.hands++;out.push({k:'hand'})}
 if(!c.any&&s.streak){if(s.rest>0)s.rest--;else{s.streak=0;out.push({k:'cold'})}}
 if(s.meter>=(fest(s).meter||8)&&!s.free){s.meter=0;s.free=5;out.push({k:'free'})}
 if(s.p.some(q=>q.y>=H)){s.over=true;out.push({k:'over'})}
 return out}
/* one slide */
function slide(s,id,x){const r=range(s,id),q=s.p.find(q=>q.id===id);if(s.over||!r||x<r[0]||x>r[1]||x===q.x)return null;const out=[],c={chain:0,any:0,n:0,wasFree:s.free>0};q.x=x;s.turn++;out.push({k:'slide',id,x});if(settle(s))out.push({k:'fall',at:at(s)});sweep(s,out,c);let bring=true;if(s.free>0){s.free--;bring=false}return finish(s,out,c,bring)}
/* lift one thing right out. Nothing new comes in */
function lift(s,id){if(s.over||s.hands<1||!s.p.some(q=>q.id===id))return null;const c={chain:0,any:0,n:0,wasFree:s.free>0},out=[{k:'lift',id}];s.hands--;s.p=s.p.filter(q=>q.id!==id);if(settle(s))out.push({k:'fall',at:at(s)});sweep(s,out,c);c.any=c.any||1;return finish(s,out,c,false)}
/* ask for the next layer early */
function pull(s){if(s.over)return null;const out=[],c={chain:0,any:0,n:0,wasFree:s.free>0};s.turn++;s.score+=20;return finish(s,out,c,true)}
function moves(s){const L=[];for(const q of s.p){const r=range(s,q.id);for(let x=r[0];x<=r[1];x++)if(x!==q.x)L.push([q.id,x])}return L}
function hint(s){let b=null,n=0;for(const[id,x]of moves(s)){const k=peek(s,id,x).rows.length;if(k>n){n=k;b=[id,x]}}return b}
const top=s=>s.p.reduce((m,q)=>Math.max(m,q.y+1),0);
/* is this really a game of ours? A broken save must not break the room */
function valid(s){try{const int=Number.isInteger;if(!s||s.over||!int(s.r)||!int(s.n)||![s.score,s.layers,s.turn,s.streak,s.rest,s.meter,s.free,s.hands,s.best,s.big].every(v=>int(v)&&v>=0)||s.hands>3||s.free>5||s.f!==undefined&&!DAYS[s.f])return false;const ids=new Set(),one=(q,g)=>int(q.id)&&q.id<s.n&&!ids.has(q.id)&&ids.add(q.id)&&int(q.x)&&int(q.y)&&int(q.w)&&q.w>0&&q.w<5&&q.x>=0&&q.x+q.w<=W&&q.y>=0&&q.y<H&&int(q.a)&&int(q.c)&&['','plant','cat','gold'].includes(q.t)&&Array.from({length:q.w},(_,i)=>q.x+i+','+q.y).every(k=>!g.has(k)&&g.add(k));const a=new Set(),b=new Set();return s.p.every(q=>one(q,a))&&s.next.every(q=>one(q,b))&&!full(s).length}catch{return false}}
const API={DAYS,valid,fest,W,H,make,layer,range,peek,slide,lift,pull,moves,hint,top,stage,level,free,full,cp};
if(typeof module!=='undefined')module.exports=API;else root.GAME=API;
})(typeof self!=='undefined'?self:this);
