/* node play/front-room/solve.cjs : runs all twelve schools and checks that every level can be finished. Writes plans.js.
   Each job runs in its own process, one per core. */
const F=require('./core.js'),fs=require('fs'),path=require('path'),os=require('os'),{execFile}=require('child_process');
const o=F.options(),pack=s=>[s.kit,Object.fromEntries(Object.entries(s.p).filter(e=>e[1]).map(([k,v])=>[k,[v.x,v.y,v.r]]))];
function school(id){const sw=F.SWARMS.find(s=>s.id===id);let best=null;for(let k=1;k<=2;k++){const r=F.run(sw,o,k,14000,3);const q=F.judge([r.A.s,r.B.s][r.win],sw,o);const v=q.score-q.bad.length*100;if(!best||v>best.v)best={v,r}}
  const r=best.r;return{broken:pack(r.broken),A:pack(r.A.s),B:pack(r.B.s),win:r.win,evals:[r.A.evals,r.B.evals],trace:[r.A,r.B].map(z=>z.trace.map(t=>[t[0],...pack(t[1])]))}}
function level(id){const L=F.LEVELS.find(l=>l.id===id),full=id==='maker';const grade=s=>{const m=F.measure(s,o),n=L.goals.filter(g=>F.G[g][1](m)).length;return{raw:n/L.goals.length+.03*m.walls+.02*m.fronts-.05*m.lost+.02*m.sides/4+.01*m.light+.01*m.plants}};
  for(const kit of full?['paper','sewing','knee']:[L.kit||'board'])for(let k=1;k<=6;k++){const ids=F.idsFor(kit),z=F.search(F.SWARMS[0],kit,o,k,1,full?ids.filter(i=>i!=='octo'&&i!=='darkB'):ids,grade);if(!z)continue;z.step(20000);const m=F.measure(z.best,o);if(L.goals.every(g=>F.G[g][1](m)))return pack(z.best)}
  return null}
const [,,kind,id]=process.argv;
if(kind){process.stdout.write(JSON.stringify(kind==='school'?school(id):level(id)))}
else{const jobs=[...F.SWARMS.map(s=>['school',s.id]),...F.LEVELS.filter(l=>l.goals.length).map(l=>['level',l.id])],out={runs:{},levels:{}};let bad=0,live=0;
  const next=()=>{while(live<Math.max(1,os.cpus().length)&&jobs.length){const j=jobs.shift();live++;execFile(process.execPath,[__filename,...j],{maxBuffer:1e8},(e,t)=>{live--;if(e)throw e;const r=JSON.parse(t);if(j[0]==='school')out.runs[j[1]]=r;else if(r)out.levels[j[1]]=r;else{bad++;console.log('level',j[1],'NOT SOLVED')}jobs.length||live?next():done()})}};
  const done=()=>{const s={runs:{},levels:{}};for(const w of F.SWARMS)s.runs[w.id]=out.runs[w.id];for(const l of F.LEVELS)if(out.levels[l.id])s.levels[l.id]=out.levels[l.id];
    fs.writeFileSync(path.join(__dirname,'plans.js'),'/* made by solve.cjs */\n(function(r,d){if(typeof module!=="undefined")module.exports=d;else r.PLANS=d})(typeof self!=="undefined"?self:this,'+JSON.stringify(s)+');\n');
    for(const w of F.SWARMS)console.log(w.id,w.n,'->',w.kits[s.runs[w.id].win]);console.log('levels solved',Object.keys(s.levels).join(' '));process.exitCode=bad?1:0};next()}
