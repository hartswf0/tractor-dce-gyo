/* node build.cjs   makes index.html. The small films stay beside it in ref/ */
const fs=require('fs'),d=__dirname,r=f=>fs.readFileSync(d+'/'+f,'utf8'),o='../old-stuff/src/';
fs.writeFileSync(process.env.OUT||d+'/index.html',r('page.html').replace('{{fonts}}',()=>r(o+'fonts.css')).replace('{{dog}}',process.env.DOG||'../bad-dog/index.html').replace('{{hub}}',process.env.HUB||'../index.html').replace('{{code}}',()=>'window.CASTD={u:"data:image/webp;base64,'+fs.readFileSync(d+'/cast.webp').toString('base64')+'",m:'+r('cast.json')+'};'+r('cast.js')+r(o+'items.js')+r(o+'kit.js')+r(o+'bites.js')));
