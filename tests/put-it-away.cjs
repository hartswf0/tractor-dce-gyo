/* node tests/put-it-away.cjs   rules, then how long players of different skill last */
const G=require('../play/put-it-away/game.js');let n=0,bad=0;const ok=(c,m)=>{n++;if(!c){bad++;if(bad<9)console.log('  NO  '+m)}};
const sane=(s,t)=>{const g={};for(const q of s.p){ok(q.x>=0&&q.x+q.w<=G.W&&q.y>=0,t+' inside');for(let i=0;i<q.w;i++){const k=q.x+i+','+q.y;ok(!g[k],t+' overlap');g[k]=1}}for(const q of s.p)ok(q.y===0||!G.free(s,q.x,q.w,q.y-1,q.id),t+' floating');ok(G.full(s).length===0,t+' full layer left');ok(s.next.reduce((a,q)=>a+q.w,0)<G.W,t+' next has a gap')};
let R=7;const r=()=>(R=R*16807%2147483647)/2147483647;
const bots={random:s=>{const L=G.moves(s);return L[Math.floor(r()*L.length)]},
 casual:s=>{const h=r()<.75&&G.hint(s);if(h)return h;const L=G.moves(s);let b,v=1e9;for(let i=0;i<4;i++){const m=L[Math.floor(r()*L.length)];if(!m)return;const y=G.peek(s,m[0],m[1]).y;if(y<v){v=y;b=m}}return b},
 careful:s=>{let b,v=-1e9;for(const m of G.moves(s)){const t=G.cp(s);G.slide(t,...m);const e=(t.over?-1e4:0)+(t.layers-s.layers)*9-G.top(t)*3-t.p.reduce((a,q)=>a+q.y*q.w,0)*.25+r();if(e>v){v=e;b=m}}return b}};
for(const[k,N,cap]of[['random',60,400],['casual',60,600],['careful',12,400]]){const T=[],S=[],L=[];let maxChain=0,fr=0;for(let i=0;i<N;i++){const s=G.make(1000+i);sane(s,k);while(!s.over&&s.turn<cap){const m=bots[k](s);const o=m?G.slide(s,...m):G.pull(s);ok(o,k+' move taken');if(!s.over)sane(s,k);maxChain=Math.max(maxChain,s.best);fr+=o.some(e=>e.k==='free')}T.push(s.turn);S.push(s.score);L.push(s.layers)}const m=a=>a.sort((x,y)=>x-y)[a.length>>1];console.log(k.padEnd(8),'slides',m(T),'range',T[0]+'-'+T[T.length-1],'layers',m(L),'score',m(S),'best chain',maxChain,'free/run',(fr/N).toFixed(1))}
const a=G.make(5),b=G.make(5);for(let i=0;i<30&&!a.over;i++){const m=bots.random(a);if(!m)break;G.slide(a,...m);G.slide(b,...m)}ok(JSON.stringify(a)===JSON.stringify(b),'same seed, same game');
const f=G.make(1,true),h=G.hint(f);ok(h&&G.slide(f,...h).some(e=>e.k==='clear'),'the first slide clears a layer');
const l=G.make(9),c=l.p.length;G.lift(l,l.p[0].id);ok(l.hands===1&&l.p.length<c,'a hand lifts one out');
console.log(`${n} checks, ${bad} wrong`);module.exports={n,bad};if(require.main===module&&bad)process.exit(1);
