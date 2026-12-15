import * as T from 'three';
import mesh from './primitives.json';
const paint={0:0x252e36,1:0x1262cd,2:0x00975a,4:0xe32318,14:0xffbd09,15:0xfffdf8,19:0xe0c284};
let session;
function create(){
 const canvas=document.createElement('canvas');
 canvas.width=1100;canvas.height=550;
 canvas.className='brick-canvas';canvas.setAttribute('aria-hidden','true');
 const webgl=canvas.getContext('webgl2',{alpha:false,antialias:true,preserveDrawingBuffer:true});
 const engine=webgl?new T.WebGLRenderer({canvas,context:webgl,antialias:true,preserveDrawingBuffer:true}):null;
 const scene=new T.Scene(),parts=new T.Group();
 const cam=new T.OrthographicCamera(-125,125,62.5,-62.5,1,2400);
 const geometries={};
 for(const [id,[verts,idx]] of Object.entries(mesh)){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(verts.map(x=>x*.01),3));
    g.setIndex(idx);
    const f=g.toNonIndexed();f.computeVertexNormals();geometries[id]=f
 }
 const materials={};
 function material(c,dim){
    const key=c+'-'+dim;
    if(!materials[key]){
      const color=new T.Color(paint[c]);if(dim)color.lerp(new T.Color(0xe8ede3),.28);
      materials[key]=new T.MeshStandardMaterial({color,metalness:.036,roughness:.38,side:T.DoubleSide})
    }
    return materials[key]
 }
 const shadow=new T.DirectionalLight(0xfff6e6,2.18);
 shadow.position.set(-149,304,165);shadow.castShadow=true;
 shadow.shadow.mapSize.set(1024,1024);
 Object.assign(shadow.shadow.camera,{left:-184,right:184,top:184,bottom:-184,near:1,far:760});
 shadow.shadow.bias=-.00023;shadow.shadow.normalBias=.26;shadow.shadow.camera.updateProjectionMatrix();
 const cool=new T.DirectionalLight(0xe8faff,1.4);
 cool.position.set(90,112,-90);
 const ground=new T.Mesh(new T.PlaneGeometry(4000,4000),new T.MeshStandardMaterial({color:0xaccdc8,roughness:1}));
 ground.rotation.x=-Math.PI/2;ground.position.y=-8.4;ground.receiveShadow=true;
 scene.add(parts,shadow,cool,ground,new T.HemisphereLight(0xfffbfa,0xf4dec9,1.71));
 parts.rotation.x=Math.PI;
 if(engine){engine.shadowMap.enabled=true;engine.shadowMap.type=T.PCFSoftShadowMap}
 let az=.6,tilt=.45,target=12,width=265;
 // Rasterize the same triangles in software if the browser has no WebGL2.
 function cpu(){
    const c=canvas.getContext('2d'),W=canvas.width,H=canvas.height;
    c.fillStyle='#cee6df';c.fillRect(0,0,W,H);
    const img=c.getImageData(0,0,W,H),pixels=img.data,depth=new Float32Array(W*H).fill(Infinity);
    const a=new T.Vector3(),b=new T.Vector3(),d=new T.Vector3(),n=new T.Vector3(),L=new T.Vector3(-.43,.84,.6).normalize();
    for(const piece of parts.children){
      const g=piece.geometry.attributes,mat=piece.matrixWorld;
      const mvp=new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse).multiply(mat);
      const colour=piece.material.color.clone().convertLinearToSRGB();
      function at(pt,j){pt.fromBufferAttribute(g.position,j).applyMatrix4(mvp);pt.x=(pt.x+1)*W*.5;pt.y=(1-pt.y)*H*.5}
      for(let j=0;j<g.position.count;j+=3){
        at(a,j);at(b,j+1);at(d,j+2);
        const u=b.x-a.x,v=b.y-a.y,q=d.x-a.x,r=d.y-a.y,k=u*r-v*q;
        if(Math.abs(k)<.001)continue;
        n.fromBufferAttribute(g.normal,j).transformDirection(mat);if(k>0)n.multiplyScalar(-1);
        const f=255*(.62+.49*Math.max(0,n.dot(L)));
        const x0=Math.max(0,Math.floor(Math.min(a.x,b.x,d.x))),x1=Math.min(W-1,Math.ceil(Math.max(a.x,b.x,d.x)));
        const y0=Math.max(0,Math.floor(Math.min(a.y,b.y,d.y))),y1=Math.min(H-1,Math.ceil(Math.max(a.y,b.y,d.y)));
        for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
          const dx=x+.5-a.x,dy=y+.5-a.y,s=(dx*r-dy*q)/k,t=(dy*u-dx*v)/k;
          if(s<0||t<0||s+t>1)continue;
          const z=a.z+s*(b.z-a.z)+t*(d.z-a.z),p=y*W+x;
          if(z>=depth[p])continue;
          depth[p]=z;pixels[4*p]=f*colour.r;pixels[4*p+1]=f*colour.g;pixels[4*p+2]=f*colour.b;
        }
      }
    }
    c.putImageData(img,0,0)
 }
 function render(){
    const flat=Math.cos(tilt);
    cam.position.set(900*flat*Math.sin(az),target+900*Math.sin(tilt),900*flat*Math.cos(az));
    cam.lookAt(0,target,0);
    cam.updateMatrixWorld();scene.updateMatrixWorld(true);
    let extent=0;
    const p=new T.Vector3();
    for(const item of parts.children){
       const g=item.geometry;
       if(!g.boundingBox)g.computeBoundingBox();
       const {min,max}=g.boundingBox;
       for(const x of [min.x,max.x])for(const y of [min.y,max.y])for(const z of [min.z,max.z]){
          p.set(x,y,z).applyMatrix4(item.matrixWorld).applyMatrix4(cam.matrixWorldInverse);
          extent=Math.max(extent,2*Math.abs(p.x),4*Math.abs(p.y))
       }
    }
    width=Math.max(246,extent*1.08);
    Object.assign(cam,{left:-width/2,right:width/2,top:width/4,bottom:-width/4});cam.updateProjectionMatrix();
    if(engine)engine.render(scene,cam);else cpu()
 }
 function update(records,active){
    parts.clear();target=Math.max(7,Math.max(...records.map(r=>-r.y))*.42-3);
    for(const [i,p] of [{name:'3036',c:19,x:0,y:0,z:0,turn:0},...records].entries()){
       const m=new T.Mesh(geometries[p.name],material(p.c,i>0&&i-1!==active));
       m.userData.index=i-1;m.position.set(p.x,p.y,p.z);m.rotation.y=p.turn*Math.PI*.5;
       m.castShadow=m.receiveShadow=true;
       parts.add(m)
    }
    render()
 }
 function hit(x,y){
   const r=new T.Raycaster();r.setFromCamera(new T.Vector2(x,y),cam);
   return r.intersectObjects(parts.children,false)[0]?.object.userData.index??-1
 }
 function orbit(dx,dy){
   az+=dx;tilt=T.MathUtils.clamp(tilt+dy,.15,1.42);render()
 }
 function reset(){az=.6;tilt=.45;render()}
 return {canvas,update,hit,orbit,reset}
}
window.tractorView=()=>session||(session=create());
