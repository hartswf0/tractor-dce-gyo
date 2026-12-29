/* node bundle.cjs <folder of swarm results>  ->  swarm.js */
const fs=require('fs'),d=process.argv[2],o={};for(const f of fs.readdirSync(d)){const j=JSON.parse(fs.readFileSync(d+'/'+f));o[j.run]=j}
fs.writeFileSync('swarm.js','const LIGHTMAP='+fs.readFileSync('light.json','utf8')+';\nconst SWARM='+JSON.stringify(o)+';\n');console.log((fs.statSync('swarm.js').size/1e3|0)+' KB');
