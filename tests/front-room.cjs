/* node tests/front-room.cjs */
const assert=require('assert/strict'),fs=require('fs'),vm=require('vm'),R=require('../play/front-room/plans.js');
const box={};vm.runInNewContext(fs.readFileSync(__dirname+'/../play/front-room/swarm.js','utf8')+';this.S=SWARM;this.L=LIGHTMAP',box);let n=0;const ok=(v,m)=>{n++;assert.ok(v,m)};
/* every build is made of the same three cases, each used once */
for(const[k,b]of Object.entries(R.BUILDS))ok(b.u.flatMap(u=>u.c.map(c=>c[0])).sort().join('')==='ABC',k+' uses exactly the three cases');
/* today, as filmed: 18 in at the tightest */
const t=R.report(R.state(R.PLANS[0]));ok(Math.round(t.through.wide*12)===18&&t.doors.every(d=>d.ok),'today');
const full=e=>({build:e.b,p:{...e.p,darkR:R.HOME.darkR,darkL:R.HOME.darkL}}),runs=Object.values(box.S);ok(runs.length===16,'four plans and twelve schools');
for(const W of runs)for(const e of[W.best,...(W.all||[]),...Object.values(W.picks||{})]){const s=full(e),r=R.report(s),m=W.run+' '+JSON.stringify(e);
  ok(r.doors.every(d=>d.ok),'doors swing '+m);ok(r.closet.ok,'closet '+m);ok(r.through&&Math.abs(Math.round(r.through.wide*12)-e.i)<=1&&e.i>=19,'path '+m);ok(r.toTable&&r.toDesk,'table and desk reached '+m);
  ok(Object.keys(R.P).every(k=>s.p[k]||k==='bench'||k==='money'),'nothing lost '+m);for(const id in s.p)ok(!R.clash(s,id,s.p[id],.1),id+' clear '+m)}
/* light falls off from the street window */
const L=box.L,at=(k,x,y)=>L[k][Math.floor((y-L.Y0)/L.C)*L.NX+Math.floor((x-L.X0)/L.C)];for(const k of['dec','mar','jun'])ok(at(k,65.6,3.9)>4*at(k,65.6,12.6),k);
console.log(n+' checks passed');
