/* node build.cjs   one file, no network */
const fs=require('fs'),d=__dirname,F=['../../odyssey-production/native/vendor/three.min.js','house.js','world.js','app.js'];
fs.writeFileSync(d+'/index.html',fs.readFileSync(d+'/page.html','utf8').replace('<!--SCRIPTS-->',()=>F.map(f=>'<script>'+fs.readFileSync(d+'/'+f,'utf8').replace(/<\/script/gi,'<\\/script')+'</script>').join('\n')));console.log((fs.statSync(d+'/index.html').size/1e6).toFixed(2)+' MB');
