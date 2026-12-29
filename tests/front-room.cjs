/* node tests/front-room.cjs — the saved plans obey the rules, every level can be finished, and the compass arithmetic matches known charts. */
const assert=require('node:assert/strict'),F=require('../play/front-room/core.js'),P=require('../play/front-room/plans.js');
const un=a=>({kit:a[0],p:Object.fromEntries(Object.entries(a[1]).map(([k,v])=>[k,{x:v[0],y:v[1],r:v[2]}]))}),o=F.options();let n=0;const ok=(v,m)=>{assert.ok(v,m);n++};
for(const id in F.TODAY.p)ok(F.fits(F.TODAY,id,F.TODAY.p[id]),'today '+id);
const seen=new Set();
for(const w of F.SWARMS){const r=P.runs[w.id],best=un([r.A,r.B][r.win]);for(const k of['A','B','broken'])for(const id in un(r[k]).p)ok(F.legal(un(r[k]),id,un(r[k]).p[id]),`${w.id} ${k} ${id}`);
  const j=F.judge(best,w,o);ok(!j.bad.length,`${w.id} breaks ${j.bad}`);ok(j.score>F.judge(F.TODAY,w,o).score,w.id+' beats today');ok(F.judge(un(r.broken),w,o).score<j.score);ok(w.kits[r.win]===best.kit);seen.add(JSON.stringify(best));
  /* its own plan should suit it at least as well as any other school's plan built around a table it was offered */
  const rank=F.SWARMS.filter(v=>{const q=P.runs[v.id];return v!==w&&w.kits.includes(un([q.A,q.B][q.win]).kit)&&F.judge(un([q.A,q.B][q.win]),w,o).score>j.score+.5}).map(v=>v.id);ok(rank.length===0,`${w.id} is beaten at its own game by ${rank}`)}
ok(seen.size===12,'twelve different plans');
for(const L of F.LEVELS)if(L.goals.length){const m=F.measure(un(P.levels[L.id]),o);ok(L.goals.every(g=>F.G[g][1](m)),'level '+L.id);ok(!L.goals.every(g=>F.G[g][1](F.measure(F.TODAY,o))),'level '+L.id+' is not already done')}
const c=F.natal(8,180);ok(c.water.S===8&&c.mountain.S===8,'period 8 facing south has both 8s in front');
ok(F.fly(F.yearStar(2024)).W===5&&F.fly(F.yearStar(2025)).NE===5&&F.fly(F.yearStar(2026)).S===5,'Five Yellow: west 2024, northeast 2025, south 2026');
ok(F.taiSui(2026)===180&&F.solarYear(new Date(2027,1,3))===2026&&F.solarYear(new Date(2027,1,4))===2027);
console.log({passed:n});
