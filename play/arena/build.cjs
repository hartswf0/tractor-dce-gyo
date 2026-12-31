/* node build.cjs   one file, no network */
const fs=require('fs'),d=__dirname,r=f=>fs.readFileSync(d+'/'+f,'utf8').replace(/<\/script/gi,'<\\/script'),wrap=s=>'<script>'+s+'</script>';
const L=[wrap(r('../../odyssey-production/native/vendor/three.min.js')),wrap('/* Rapier, Apache-2.0, see vendor/RAPIER-LICENSE.txt */\nconst RAPIER=(()=>{const exports={},module={exports};\n'+r('vendor/rapier.js')+'\nreturn module.exports})();'),wrap(['heads','noggin','draw'].map(k=>r('../cast/'+k+'.js')).join('')+r('../cast/cast.js')),...['house.js','paint.js','arena.js','games.js','app.js'].map(f=>wrap(r(f)))];
fs.writeFileSync(d+'/index.html',fs.readFileSync(d+'/page.html','utf8').replace('<!--SCRIPTS-->',()=>L.join('\n')));console.log((fs.statSync(d+'/index.html').size/1e6).toFixed(2)+' MB');
