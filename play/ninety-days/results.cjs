/* node results.cjs   runs every mix of the seven changes and writes results.js. Four workers, well under a minute each */
const{Worker,isMainThread,parentPort,workerData:W}=require('worker_threads'),S=require('./sediment.js');
const fixOf=m=>Object.fromEntries(S.FIX.filter((f,i)=>m>>i&1).map(f=>[f.id,1])),r3=v=>Math.round(v*1000)/1000,pack=o=>[o.top30,o.top,o.room,o.area,o.ready,o.open,o.wide,o.kept].map(r3);
/* one top cannot both tilt and fold */
const ok=m=>!((m>>3&1)&&(m>>6&1));
if(!isMainThread){const O={};for(const j of W){O[j.k]=pack(S.measure(j.c,j.n))}parentPort.postMessage(O)}
else{const J=[];/* fri: 0 the fixes get cleared most Fridays, 1 then the table too, 2 nobody does */
 const FRI=[{},{friday:1},{habit:0}];for(const stray of[0,50])for(const move of[0,1])for(const fri of[0,1,2])for(let m=0;m<128;m++)if(ok(m))J.push({k:`${stray}|${move}|${fri}|${m}`,c:{fix:fixOf(m),stray,move,...FRI[fri]},n:stray?12:24});
 /* made-up households: how lazy, how many work days, how much homeless stuff, how often things get emptied */
 const H=[];for(const lazy of[2,4,8])for(const jobs of[2,4,6])for(const stray of[0,10])for(const habit of[0,.4,.8])H.push({lazy,jobs,stray,habit});const M=[...Array(128).keys()].filter(m=>ok(m)&&m.toString(2).replace(/0/g,'').length<4);H.forEach((h,i)=>M.forEach(m=>J.push({k:`h${i}|${m}`,c:{fix:fixOf(m),move:1,...h},n:8})));
 /* how much homeless stuff a week until it breaks */
 for(const m of[0,2,2|16,1|2|4])for(const stray of[0,5,10,15,20,30,40,50])J.push({k:`b${stray}|${m}`,c:{fix:fixOf(m),stray,move:1},n:16});
 /* does the shelf only win because it is big? */
 for(const size of[.33,.5,.75])for(const m of[2,2|16])J.push({k:`s${size}|${m}`,c:{fix:fixOf(m),move:1,size},n:24});
 const t0=Date.now(),N=4,parts=[...Array(N)].map((_,i)=>J.filter((_,j)=>j%N===i));Promise.all(parts.map(w=>new Promise((y,n)=>new Worker(__filename,{workerData:w}).on('message',y).on('error',n)))).then(R=>{const O=Object.assign({},...R),out={note:'top30, top90, loose, area, ready, open, wide, kept',mix:{},house:H,try:{},push:{},size:{}};for(const j of J)(j.k[0]==='h'?out.try:j.k[0]==='b'?out.push:j.k[0]==='s'?out.size:out.mix)[j.k]=O[j.k];require('fs').writeFileSync(__dirname+'/results.js','const RESULTS='+JSON.stringify(out)+';if(typeof module!=="undefined")module.exports=RESULTS;\n');console.log(J.length+' tests, '+((Date.now()-t0)/1e3).toFixed(0)+' s')})}
