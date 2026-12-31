/* node build.cjs   one file, no network */
const fs=require('fs'),d=__dirname,r=f=>fs.readFileSync(d+'/'+f,'utf8').replace(/<\/script/gi,'<\\/script'),wrap=s=>'<script>'+s+'</script>';
/* the drawn look, the flat light, the ink and the dust are the ones from ../couch, cut out of its files so there is only one of each */
const cut=(f,a,b)=>{const s=r('../couch/'+f),i=s.indexOf(a),j=b?s.indexOf(b,i):s.length;if(i<0||j<0)throw Error('the couch look changed: '+a);return s.slice(i,j)},kit=r('app.js').split('/* ---------- the page around it ---------- */');if(kit.length!==2)throw Error('app.js: where does the page start?');
const y=cut('yard.js','/* ---- dust, drawn'),DUST=y.split('\n').slice(0,3).join('\n');
const B='const o=new T.Sprite(q.m);o.center.set(.5,0);';if(kit[0].split(B).length!==2)throw Error('app.js: where are the bubbles?');
const app=kit[0].replace(B,'INK.shine(q.m);'+B)+cut('look.js','/* ---------- the drawn look','/* dark spots under furniture */').replace('const size=()=>','const inkSize=()=>')+'const LAND={tex:c=>{const t=new T.CanvasTexture(c);t.premultiplyAlpha=true;return t}};\n'+DUST+'\n'+r('ink.js')+'\n/* ---------- the page around it ---------- */'+kit[1];
const L=[wrap(r('../../odyssey-production/native/vendor/three.min.js')),wrap('/* Rapier, Apache-2.0, see vendor/RAPIER-LICENSE.txt */\nconst RAPIER=(()=>{const exports={},module={exports};\n'+r('vendor/rapier.js')+'\nreturn module.exports})();'),wrap(['heads','noggin','draw'].map(k=>r('../cast/'+k+'.js')).join('')+r('../cast/cast.js')),...['house.js','paint.js','arena.js','games.js'].map(f=>wrap(r(f))),wrap(app)];
new Function(app);/* a slip of the pen stops here, not on somebody's phone */
fs.writeFileSync(d+'/index.html',fs.readFileSync(d+'/page.html','utf8').replace('<!--SCRIPTS-->',()=>L.join('\n')));console.log((fs.statSync(d+'/index.html').size/1e6).toFixed(2)+' MB');
