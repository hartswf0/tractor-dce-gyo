/* Robot dogs play Bad Dog in the real rules. node tests/bad-dog.cjs [games] */
const B=require('../play/old-stuff/src/brain.js'),H=require('../play/old-stuff/house/data.cjs'),M=B.Map2(H);let n=0,bad=0;const ok=(c,m)=>{n++;if(!c){bad++;console.log('WRONG',m)}};
const {fx,fz}=M;/* every place and every thing can be reached */
{const F=M.field(M.people,fx(38),fz(-10)),G=M.field(M.dog,fx(34.6),fz(-10.2));for(const s of B.SPOT){const q=M.near(M.people,fx(s[1]),fz(s[2]));ok(F[M.cell(q.x,q.y)]>=0,'no way to '+s[0]);ok(Math.hypot(q.x-fx(s[1]),q.y-fz(s[2]))<80,s[0]+' '+s[1]+' is far from the floor: '+Math.hypot(q.x-fx(s[1]),q.y-fz(s[2])).toFixed(0))}for(const t of B.THINGS){const q=M.near(M.dog,fx(t[2]),fz(t[3]));ok(G[M.cell(q.x,q.y)]>=0,'no way to '+t[0]);ok(Math.hypot(q.x-fx(t[2]),q.y-fz(t[3]))<30,t[0]+' moved '+Math.hypot(q.x-fx(t[2]),q.y-fz(t[3])).toFixed(0))}}
const games=+process.argv[2]||12,seen={},ends={},days=[],secs=[],score=[];
/* skill 0: runs straight at things. 1: walks when watched, drops it when chased, barks at guards */
function play(seed,skill){const S=B.World(M,{seed});let F=null,ft=0,tgt=null,stuck=0,lx=0,ly=0;const D=S.dog,dt=1/30;let lastT=0;while(!S.over&&S.t<600){if(S.pickT){S.choose(0);continue}
  ft-=dt;if(ft<=0){ft=.3;let g;if(D.mouth.some(i=>!i.ball))g=S.BED;else if(D.mouth.length)g=S.ball&&S.ball.by||S.BED;else{const near=i=>{const w=skill?S.ppl.filter(p=>p.act!=='nap'&&Math.hypot(p.x-i.x,p.y-i.y)<120).length*260:0;return Math.hypot(i.x-D.x,i.y-D.y)+w};g=S.items.filter(i=>i.st==='out'&&S.t>i.noT).sort((a,b)=>near(a)-near(b))[0]||S.BED}F=M.field(M.dog,g.x,g.y,F);tgt=g}
  const q=M.next(M.dog,F,D.x,D.y,8)||tgt;let x=q.x-D.x,y=q.y-D.y,l=Math.hypot(x,y)||1,m=1;const ch=S.ppl.filter(p=>p.st==='chase'),nd=Math.min(...ch.map(p=>Math.hypot(p.x-D.x,p.y-D.y)),999);if(skill&&!ch.length&&S.ppl.some(p=>p.act==='nap'&&Math.hypot(p.x-D.x,p.y-D.y)<100))m=.5;if(skill&&nd<40&&D.mouth.length&&D.safe<=0&&S.t-lastT>2){S.tap();lastT=S.t}if(skill&&D.sit>0){m=0}
  S.step(dt,{x:x/l*m,y:y/l*m});for(const e of S.ev.splice(0)){seen[e.k]=(seen[e.k]||0)+1}for(const p of S.ppl){seen['st.'+p.st]=(seen['st.'+p.st]||0)+dt;if(!Number.isFinite(p.x+p.y+p.a)){ok(0,'lost a person '+p.st);return S}}if(!Number.isFinite(D.x+D.y)){ok(0,'lost the dog');return S}ok2(!M.walls.some(w=>D.x>w[0]+1&&D.x<w[0]+w[2]-1&&D.y>w[1]+1&&D.y<w[1]+w[3]-1),'dog in a wall '+seed)}
 return S}
let w1=0;const ok2=(c,m)=>{if(!c&&!w1++)ok(0,m)};
for(const sk of[0,1]){days.length=score.length=secs.length=0;for(const k in ends)delete ends[k];for(let i=0;i<games;i++){const S=play(i*7+1,sk);days.push(S.day);score.push(S.score);secs.push(S.t);const w=S.over?S.over.why:'600 s';ends[w]=(ends[w]||0)+1}const av=L=>(L.reduce((a,b)=>a+b,0)/L.length).toFixed(1);console.log(sk?'careful':'careless','days',days.join(' '),'score',av(score),'seconds',av(secs),JSON.stringify(ends))}
console.log(Object.entries(seen).map(([k,v])=>k+' '+(+v).toFixed(0)).join(', '));
for(const k of['spot','say','grab','home','missing','row','film','ball','caught','lost','rob','noise','pet'])if(k!=='pet')ok(seen[k],'never happened: '+k);
console.log('bad dog:',n,'checks,',bad,'wrong');process.exit(bad?1:0);
