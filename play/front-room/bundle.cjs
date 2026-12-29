/* node bundle.cjs [runs folder]  puts the swarms and the light map in one small file for the page */
/* the best one, then the good ones that differ most from those already picked */
const spread=(d,T)=>{const at=t=>{const M=R.D[d].make(t.g),p=M[0].p,w=(M.find(m=>m.p[R.D[d].work])||M[0]).p[R.D[d].work];return[...p.arm.slice(0,2),...w.slice(0,2)]},o=[T[0]],rest=T.slice(1).filter(t=>t.f>T[0].f-.3);while(o.length<6&&rest.length){let b=0,m=-1;rest.forEach((t,i)=>{const a=at(t),k=Math.min(...o.map(q=>Math.hypot(...at(q).map((v,j)=>v-a[j]))));if(k>m){m=k;b=i}});if(m<1.5)break;o.push(rest.splice(b,1)[0])}return o};
const fs=require('fs'),R=require('./rooms.js'),dir=process.argv[2]||__dirname+'/runs',o={};
for(const d of Object.keys(R.D)){const J=[1,2,3,9].map(s=>JSON.parse(fs.readFileSync(`${dir}/${d}-${s}.json`))),fin=J[3];
 const first=J.slice(0,3).sort((a,b)=>b.tops.length-a.tops.length)[0],off=first.rounds;let st=[...first.story,...fin.story.filter(s=>s.round>0).map(s=>({...s,round:s.round+off}))],hi=-1e9;st=st.filter(s=>s.f>hi?(hi=s.f,1):0);
 /* about a dozen steps, evenly spread from the first try to the last */
 const N=14,k=[...new Set([...Array(N)].map((_,i)=>Math.round(i*(st.length-1)/(N-1))))];const g=fin.tops[0];st=k.map(i=>st[i]);st[st.length-1]={...g,round:off+fin.rounds};
 o[d]={tried:J.reduce((a,j)=>a+j.tried,0),fits:J.reduce((a,j)=>a+j.fits,0),rounds:off*3+fin.rounds,story:st.map(({round,f,say,g})=>({round,f,say,g})),tops:spread(d,fin.tops).map(({f,g})=>({f,g}))}}
fs.writeFileSync(__dirname+'/swarm.js','const LIGHTMAP='+fs.readFileSync(__dirname+'/light.json','utf8').trim()+';\nconst SWARM='+JSON.stringify(o)+';\n');for(const d in o)console.log(d,o[d].tried,o[d].fits,o[d].tops.length,o[d].story.map(s=>s.f.toFixed(2)).join(' '));
