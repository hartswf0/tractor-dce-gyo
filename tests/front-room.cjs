/* node tests/front-room.cjs */
const assert=require('assert/strict'),fs=require('fs'),vm=require('vm'),dir=__dirname+'/../play/front-room/',R=require(dir+'rooms.js'),box={};vm.runInNewContext(fs.readFileSync(dir+'swarm.js','utf8')+';this.S=SWARM;this.L=LIGHTMAP',box);let n=0;const ok=(v,m)=>{n++;assert.ok(v,m)};
const CASES={c1:1,c2:1,c3:1,stack:2,row:3,long:2,trestle:0,sill:2,coffee:2,bed:3,big:2,doorTable:2},DOOR=['long','trestle','sill','coffee','bed','big','doorTable','doorUp'];
/* today, as filmed: 18 in at the tightest */
const t=R.grade('today',[{n:'Today',p:R.TODAY}],box.L,[],1);ok(Math.round(t.thru*12)===18,'today');
ok(Object.keys(box.S).join()===Object.keys(R.D).join(),'a swarm for every room');
for(const d in box.S){const S=box.S[d];ok(S.tops.length>=3&&S.story.length>8,d+' has choices and a story');ok(S.story[0].f<0&&S.story.every((s,i)=>!i||s.round>=S.story[i-1].round),d+' starts badly and runs forward');
 for(const g of S.tops){const M=R.D[d].make(JSON.parse(JSON.stringify(g.g)));for(const m of M)for(const k in m.p)if(!m.p[k])delete m.p[k];const r=R.grade(d,M,box.L,[],1),w=d+' '+JSON.stringify(g.g);
  ok(r.bad<.08,'legal '+r.bad+' '+JSON.stringify(R.gripes(r))+w);ok(r.thru*12>=22,'way through '+r.thru*12+w);ok(r.day.every(q=>q.q),'every stop in the day can be reached '+w);
  for(const m of M){const c=Object.keys(m.p).reduce((a,k)=>a+(CASES[k]||0),0);ok(c===3,`${m.n} uses the three cases, not ${c} ${w}`);ok(DOOR.filter(k=>m.p[k]).length===1,m.n+' uses the one door once '+w);ok(m.p.arm&&m.p.oak&&m.p.dark&&(m.p.desk||m.p.big),m.n+' keeps the desk and all three chairs '+w)}
  for(const m of r.modes)for(const k in m.up)ok(m.up[k][0]>=(m.up[k][1]?2.3:1.8),'room to get up from '+k+' '+w)}}
console.log(n+' checks passed');
