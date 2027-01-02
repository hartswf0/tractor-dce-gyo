const SCORE=require("./performance.json");
const THREE=require('three'),fs=require('fs');
const [W,H,start,n,rate]=process.argv.slice(2).map(Number);
let code=['draw','model','motion'].map(i=>fs.readFileSync('cinema/'+i+'.js','utf8')).join('\n');
let send=(s)=>{let a=Buffer.from(JSON.stringify(s)+'\n');fs.writeFileSync(1,a)};
let sendArray=a=>fs.writeFileSync(1,Buffer.from(a.buffer,a.byteOffset,a.byteLength));
function geom(g){
 let [pos,norm,uv,tri]=[g.attributes.position.array,g.attributes.normal.array,g.attributes.uv.array,g.index.array];
 return [pos,norm,uv,tri].map(a=>Array.from(a))
}
let init=String.raw`
 const info={shaders:[mat,shadowMat,waterMat,post].map(m=>[m.vertexShader,m.fragmentShader]),sun:sun.toArray(),shadowSize,
  geo:draws.map(([m,a])=>[geom(m.geometry),Array.from(m.instanceColor.array),a.length]),
  sea:geom(grid),shifts:tiles};
 send(info);
`;
code=code.replace(/const gl=new T.WebGLRenderer.*?;/,'const gl={setSize(){}};').replace(' compile();','compile();'+init)
.replace(/gl.autoClear=false;[^]*?gl.render\(screen,ortho\)/,`
 const u={};
 for(let [k,o] of Object.entries(uniforms))if(!o.value.isTexture)u[k]=typeof o.value=='number'?o.value:o.value.toArray();
 u.projectionMatrix=cam.projectionMatrix.toArray();u.viewMatrix=cam.matrixWorldInverse.toArray();u.sunProjection=sunCam.projectionMatrix.toArray();u.sunView=sunCam.matrixWorldInverse.toArray();
 send(u);for(let [m,a] of draws)sendArray(m.instanceMatrix.array)
`);
const w=eval('('+code+')')(null,true);w.size(W,H);
const views=process.env.VIEWS?JSON.parse(process.env.VIEWS):null;
for(let i=0;i<n;i++)w.frame(...(views?views[i]:[(start+i)/rate]));
