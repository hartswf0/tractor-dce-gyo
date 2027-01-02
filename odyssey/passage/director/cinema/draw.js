// A small stage renderer. All dimensions are in stud pitches.
function theatre(canvas,high){
 const T=THREE,V=T.Vector3, PI=Math.PI, TAU=2*PI, sin=Math.sin,cos=Math.cos,clamp=(x,l=0,h=1)=>Math.max(l,Math.min(h,x)),mix=(a,b,t)=>a+(b-a)*t;
 function smooth(a,b,x){let t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
 let seed=781;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296, pick=a=>a[Math.floor(rand()*a.length)];
 const gl=new T.WebGLRenderer({canvas,alpha:false,antialias:false,preserveDrawingBuffer:!!high,powerPreference:'high-performance'});
 const objects=new T.Scene(),sea=new T.Scene(),screen=new T.Scene(),cam=new T.PerspectiveCamera(36,1,.4,420),ortho=new T.OrthographicCamera(-1,1,1,-1,0,1);
 const shadowSize=high?2048:1024, sunCam=new T.OrthographicCamera(-36,36,36,-36,1,200);
 function target(w,h){let r=new T.WebGLRenderTarget(w,h,{depthTexture:new T.DepthTexture(w,h)});return r}
 const shadow=target(shadowSize,shadowSize),rt=target(2,2);
 const sun=new V(-.72,.72,-.68).normalize();
 let closeSet=null;const uniforms={voice:{value:new V()},ripple:{value:new V()},echo:{value:new V()},sm:{value:shadow.depthTexture},lp:{value:new T.Matrix4()},sun:{value:sun},tick:{value:0},hull:{value:new V()},pov:{value:new V()},frame:{value:rt.texture},depth:{value:rt.depthTexture},proj:{value:new T.Matrix4()},inv:{value:new T.Vector2()},focus:{value:50},blur:{value:1},studio:{value:0}};
 const light=`
 uniform sampler2D sm;
 uniform vec3 sun,pov,hull;
 uniform mat4 lp;
 uniform float tick,studio;
 varying vec3 P,N,C;
 float lit(vec3 n){
  vec3 d=(lp*vec4(P+.041*n,1.)).xyz*.5+.5;
  if(max(abs(d.x-.5),abs(d.y-.5))>.499)return 1.;
  float z=d.z-.00016, vis=0.;
  vec2 st=d.xy*${shadowSize}.-.5;
  vec2 fr=fract(st);
  vec2 origin=floor(st);
  for(int j=0;j<9;j++){
   vec2 ij=vec2(float(j%3),float(j/3))-1.;
   vec2 dist=abs(ij-fr);
   vec2 w=max(vec2(0.),1.-dist*.56);
   vis+=w.x*w.y*step(z,texture2D(sm,(origin+ij+.5)/${shadowSize}.).r);
  }
  vec2 wsum=vec2(1.44)+max(vec2(.0),.44-.56*fr);
  return mix(vis/(wsum.x*wsum.y),1.,smoothstep(.43,.5,max(abs(d.x-.5),abs(d.y-.5))));
 }
 vec3 fog(vec3 c){
  float d=length(pov-P);
  float h=max(0.,d-20.);
  vec3 haze=mix(vec3(.96,.707,.525),vec3(1.,.85,.65),pow(max(0.,dot(normalize(P-pov),normalize(vec3(sun.x,.01,sun.z)))),6.));
  return mix(c,haze,1.-exp(-(.000046*h*h+.00083*h)*(1.-studio)));
 }`;
 const mat=new T.ShaderMaterial({uniforms,vertexShader:`
 varying vec3 P,N,C;
 void main(){
  P=(instanceMatrix*vec4(position,1.)).xyz;
  mat3 m=mat3(instanceMatrix);
  N=normalize(m*(normal/vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]))));
  C=instanceColor;
  gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }`,fragmentShader:light+`
 void main(){
  vec3 n=normalize(N),v=normalize(pov-P),r=reflect(-v,n);
  float ao=lit(n),l=max(0.,dot(n,sun)),rim=pow(1.-clamp(dot(n,v),0.,1.),4.);
  float key=max(0.,dot(n,normalize(vec3(.7,.85,.55))));
  float hi=dot(r,sun);
  vec3 diffuse=vec3(.712,.705,.782)+n.y*vec3(.16,.18,.21)+vec3(.252,.207,.125)*key+.107*max(dot(n,v),0.)*(1.-smoothstep(3.,15.,length(pov-P)))+
     vec3(.59,.375,.094)*l*ao;
  vec3 c=C*diffuse*(.8+.2*ao);
  float skylight=smoothstep(.22,.38,r.y)*(.065+.12*rim);
  c+=skylight*vec3(.82,.92,1.)+vec3(.056,.094,.123)*max(0.,-n.y);
  c+=vec3(1.,.82,.50)*ao*(.22*pow(max(0.,hi),12.)+1.3*pow(max(0.,hi),100.)+.31*rim*smoothstep(-.1,.4,l));
  c+=vec3(.96,.96,1.)*.4*pow(max(0.,dot(r,normalize(vec3(.63,.9,.55)))),68.);
  c+=rim*vec3(.135,.16,.185);
  c*=mix(.73,1.,smoothstep(-.3,1.6,P.y)+studio*(1.-smoothstep(-.3,1.6,P.y)));
  gl_FragColor=vec4(fog(c),1.);
 }`});
 const shadowMat=new T.ShaderMaterial({vertexShader:'void main(){gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}',fragmentShader:'void main(){gl_FragColor=vec4(1.);}'});
 // Each tile translates as a unit. Broad swells pass beneath the mosaic.
 const waterMat=new T.ShaderMaterial({uniforms,vertexShader:`
 uniform float tick; uniform vec3 hull,voice,ripple,echo;
 // The front travels outward from the ledge. A second crest trails it.
 float crest(float r,vec3 note){
  float k=r-note.x;
  return note.y*(exp(-.17*k*k)-.53*exp(-.086*(k+4.5)*(k+4.5))+.5*exp(-.24*(k+9.)*(k+9.)));
 }
 varying vec3 P,C,N;varying vec2 uvx;
 attribute vec3 shift;
 void main(){
  vec2 xy=shift.xy+floor(hull.xz/vec2(1.6,1.2))*vec2(1.6,1.2);
  float t=tick;
  float a=xy.x*.266+xy.y*.306+t*1.75,b=xy.x*.15-xy.y*.52-t*1.29,d=xy.x*.61+xy.y*.34-t*2.03;
  float f=sin(xy.x*1.45+xy.y*2.2);
  float h=.19*sin(a)+.101*sin(b)+.054*sin(d)+.041*f;
  vec2 local=xy-hull.xz;
  float q=abs(local.y);
  float wake=abs(q-(2.9-.31*(local.x-9.)));
  float foam=(1.-smoothstep(.1,2.,wake))*smoothstep(-31.,4.,local.x)*(1.-smoothstep(9.,14.,local.x));
  float shoal=length((xy-vec2(6.,-24.))*vec2(.65,1.));
  float surf=(1.-smoothstep(.75,2.9,abs(shoal-8.+.65*sin(a))));
  float rr=length(xy-vec2(6.,-20.))+.39*f;
  float ring=crest(rr,ripple)+crest(rr,echo);
  h+=.23*foam+.13*surf+.53*ring+voice.x*(.127*sin(a)+.085*sin(b)+.088*sin(rr*.76-tick*3.9));
  foam+=.8*max(ring,0.)+.26*voice.y*surf;
  P=vec3(xy.x,h,xy.y)+position;
  N=normal+vec3(-.08*cos(a)-.047*cos(d),0.,-.094*cos(a)+.08*cos(b));
  C=vec3(f,foam+surf,h+.22*voice.z*ring);
  uvx=uv;
  gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }`,fragmentShader:light+`
 varying vec2 uvx;
 void main(){
  vec3 n=normalize(N),v=normalize(pov-P),r=reflect(-v,n);
  float shine=max(dot(r,normalize(vec3(sun.x,.24,sun.z))),0.);
  vec2 a=abs(P.xz-hull.xz);float shade=(1.-smoothstep(2.4,6.,a.y))*(1.-smoothstep(8.,16.,a.x));
  float sh=lit(n);
  float shallow=1.-smoothstep(5.,16.,length((P.xz-vec2(6.,-24.))*vec2(.6,1.)));
  vec3 w=mix(vec3(.021,.18,.306),vec3(.035,.544,.591),clamp(.51+C.x*.14+C.z*.98,0.,1.));
  w=mix(w,vec3(.08,.765,.735),shallow*.63);
  w=mix(w,vec3(.83,.95,.94),smoothstep(.32,.8,C.y+.33*C.x)*.98);
  w*=mix(.61,1.,max(n.y,0.));
  w*=1.-.45*shade;
  w*=.59+.41*sh;
  vec2 cell=min(uvx,1.-uvx);
  float edge=1.-smoothstep(.006,.028,min(cell.x,cell.y));
  float close=1.-smoothstep(17.,65.,length(P-pov));
  w+=vec3(.06,.13,.12)*edge*close*(.35+.65*sh);
  float spec=pow(shine,29.)*.62+pow(shine,118.);
  float fres=pow(1.-max(0.,dot(n,v)),3.);
  w+=vec3(.50,.65,.79)*.49*fres*sh+vec3(1.,.765,.414)*spec*sh;
  vec3 farSea=vec3(.35,.53,.60)+vec3(.65,.265,.05)*smoothstep(.87,.998,dot(normalize(vec2(sun.x,sun.z)),normalize(-v.xz)));
  float local=max(1.-smoothstep(11.,21.,length(a*vec2(.7,1.))),shallow);
  float d=length(P-pov);
  w=mix(w,farSea,smoothstep(56.,116.,d)*(1.-local));
  vec2 b=P.xz-vec2(6.,-24.);
  float surf=length(b*vec2(.71,1.));
  float loss=1.-smoothstep(7.5,10.45,surf);
  w*=1.-loss*.50;
  w+=vec3(.45,.54,.42)*(1.-smoothstep(.4,2.,abs(surf-9.5+.53*C.x)))*(.61+.39*sin(tick*2.25+b.x));
  w=mix(w,vec3(.27,.51,.57)+.88*vec3(.12,.077,.0)*sin(P.z*1.75+tick*.71),smoothstep(83.,122.,d)*(1.-local));
  vec3 faded=fog(w);
  vec3 atSea=mix(vec3(.547,.643,.66),vec3(.88,.732,.57),smoothstep(.93,1.,dot(normalize(sun.xz),normalize(-v.xz))));
  faded=mix(faded,atSea,smoothstep(102.,135.,d)*(1.-local));
  gl_FragColor=vec4(faded,1.);
 }`});
 let grid=new T.InstancedBufferGeometry();grid.copy(new T.BoxGeometry(1.603,.86,1.203).translate(0,-.43,0));
 let tiles=[];let reach=high?1.42:1.02;for(let i=-Math.floor(65*reach);i<=65*reach;i++)for(let j=-Math.floor(76*reach);j<=76*reach;j++)tiles.push(i*1.6,j*1.2,1);
 grid.setAttribute('shift',new T.InstancedBufferAttribute(new Float32Array(tiles),3));grid.instanceCount=tiles.length/3;
 let waves=new T.Mesh(grid,waterMat);waves.frustumCulled=false;sea.add(waves);
 const post=new T.ShaderMaterial({uniforms,vertexShader:`
 varying vec2 q; void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`
 uniform sampler2D frame,depth;uniform mat4 proj;uniform vec3 sun;
 uniform vec2 inv;uniform float focus,blur,studio;
 varying vec2 q;
 float dist(vec2 uv){return 168./(420.-texture2D(depth,uv).x*419.6);}
 vec3 sky(vec3 d){
  vec3 e=normalize(vec3(-.565,.116,-.84));
  float distSun=length(d-e);
  float g=exp(-3.5*distSun);
  vec3 air=mix(vec3(1.,.717,.49),vec3(.26,.57,.755),smoothstep(.02,.36,d.y));
  air=mix(air,vec3(.038,.29,.54),smoothstep(.34,.91,d.y));
  air+=g*vec3(.47,.244,.07)+vec3(.8,.6,.48)*(1.-smoothstep(.057,.059,distSun));
  float sunward=smoothstep(.87,.998,dot(normalize(sun.xz),normalize(d.xz)));
  vec3 horizon=mix(vec3(.35,.53,.60)+vec3(.65,.265,.05)*sunward,mix(vec3(.96,.707,.525),vec3(1.,.85,.65),sunward),.41);
  vec3 deep=mix(vec3(.547,.643,.66),vec3(.88,.732,.57),smoothstep(.93,1.,dot(normalize(sun.xz),normalize(d.xz))));
  air=mix(deep,air,smoothstep(-.033,.002,d.y));
  float cloud=sin(94.*d.y+1.35*sin(d.x*8.))+sin(d.y*184.+d.x*5.+.7*cos(d.z*21.))+sin(314.*d.y+2.2*cos(d.x*7.));
  air+=smoothstep(1.3,2.9,cloud)*vec3(.115,.089,.037)*smoothstep(.03,.26,d.y);
  return mix(air,vec3(.075,.143,.174)+vec3(.14,.151,.146)*exp(-3.*length(q-.5)),studio);
 }
 void main(){
  vec3 d=normalize((proj*vec4(q*2.-1.,1.,1.)).xyz);
  float z=dist(q);
  vec3 c=texture2D(frame,q).rgb;
  if(z>400.){c=sky(d);}
  else {
   float radius=min(5.,abs(1.-focus/z)*blur*3.65);
   float occ=0.,ws=1.;
   vec3 avg=c;
   vec2 dir=vec2(1.,0.);
   const int Q=${high?16:7};
   for(int i=0;i<Q;i++){
    dir=mat2(-.737,.675,-.675,-.737)*dir;float f=sqrt((float(i)+.5)/float(Q));
    vec2 dv=dir*f*inv/inv.y;
    float dz=z-dist(q+dv*clamp(.38/z,.002,.032));
    occ+=smoothstep(.035,.20,dz)*(1.-smoothstep(.25,1.18,dz));
    if(radius>.43){
     vec2 u=q+dv*radius*.00192;
     float k=dist(u);
     float wt=(smoothstep(-.2,.03,k/z-1.)+.12)*step(k,390.);
     avg+=texture2D(frame,u).rgb*wt;ws+=wt;
    }
   }
   c=mix(c,avg/ws,smoothstep(.42,1.,radius));
   c*=1.-.61*occ/float(Q)*(1.-smoothstep(40.,95.,z));
  }
  c=clamp((c-.37)*1.087+.36,0.,1.);
  c*=1.-.28*dot(q-.5,q-.5);
  gl_FragColor=vec4(c,1.);
 }`});
 screen.add(new T.Mesh(new T.PlaneGeometry(2,2),post));
 const node=(parent,x=0,y=0,z=0)=>{let g=new T.Group();g.position.set(x,y,z);if(parent)parent.add(g);return g};
 const world=node(),batches=new Map(),geos=new Map();
 function box(w,h,d,b){
  if(!b)return new T.BoxGeometry(w,h,d);
  let g=new T.BoxGeometry(w,h,d,3,3,3),p=g.attributes.position,n=g.attributes.normal;
  const r=Math.min(b,w*.38,h*.38,d*.38);
  for(let i=0;i<p.count;i++){
   let v=new V().fromBufferAttribute(p,i),m=new V(w/2-r,h/2-r,d/2-r);
   let k=v.clone().clamp(m.clone().negate(),m),normal=v.sub(k).normalize();
   v.copy(k).addScaledVector(normal,r);
   p.setXYZ(i,v.x,v.y,v.z);n.setXYZ(i,normal.x,normal.y,normal.z)
  }
  return g;
 }
 function shape(key,maker){if(!geos.has(key))geos.set(key,maker());return geos.get(key)}
 function part(p,g,c,x,y,z){
  let a=node(p,x,y,z);if(!batches.has(g))batches.set(g,[]);
  batches.get(g).push([a,parseInt(c,16)]);return a
 }
 function B(p,c,x,y,z,w,h,d,b=.055){
  return part(p,shape([w,h,d,b].join(','),()=>box(w,h,d,b)),c,x,y,z)
 }
 function C(p,c,x,y,z,r,h,s=18,r2=r){
  let g=shape(['c',r,h,s,r2].join(),()=>new T.CylinderGeometry(r2,r,h,s));return part(p,g,c,x,y,z)
 }
 function ball(p,c,x,y,z,w,h=w,d=w){
  let a=part(p,shape('ball',()=>new T.SphereGeometry(1,24,16)),c,x,y,z);a.scale.set(w,h,d);return a
 }
 function rim(p,c,x,y,z,r,t,arc=TAU){
  let a=part(p,shape('o'+[r,t,arc].join(),()=>new T.TorusGeometry(r,t,8,28,arc)),c,x,y,z);return a
 }
 function line(p,c,a,b,r,seg=10){
  let v=new V(...a),u=new V(...b),m=u.clone().add(v).multiplyScalar(.5),q=C(p,c,...m.toArray(),r,1,seg);
  q.scale.y=v.distanceTo(u);q.quaternion.setFromUnitVectors(new V(0,1,0),u.sub(v).normalize());return q
 }
 function stud(p,c,x,y,z){C(p,c,x,y+.085,z,.304,.17,12);C(p,c,x,y+.182,z,.304,.035,12,.273)}
 function plate(p,c,x,y,z,w,h,d,dots=true){
  B(p,c,x,y,z,w-.024,h-.018,d-.024);
  if(dots)for(let i=.5;i<w;i++)for(let j=.5;j<d;j++)stud(p,c,x+i-w/2,y+h/2,z+j-d/2);
 }
 let draws=[];
 function compile(){
  for(let [geo,entries]of batches){
   let m=new T.InstancedMesh(geo,mat,entries.length);m.frustumCulled=false;
   m.instanceMatrix.setUsage(T.DynamicDrawUsage);
   for(let i=0;i<entries.length;i++){
    let h=entries[i][1];m.setColorAt(i,new T.Color((h>>16)/255,((h>>8)&255)/255,(h&255)/255))
   }
   objects.add(m);draws.push([m,entries])
  }
 }
 function paint(time,focus,blur,studio=false){
  uniforms.pov.value.copy(cam.position);uniforms.tick.value=time;uniforms.hull.value.copy(ship.position);
  uniforms.studio.value=+studio;uniforms.focus.value=focus;uniforms.blur.value=blur;
  cam.updateProjectionMatrix();cam.updateMatrixWorld();
  uniforms.proj.value.copy(cam.matrixWorld).setPosition(0,0,0).multiply(cam.projectionMatrixInverse);
  let ctr=ship.position.clone();ctr.y=3;if(!studio)ctr.z-=8;
  // Stabilize shadows on tiny face details. Anchor to the shooting set.
  ctr.x=Math.round(ctr.x*8)/8;
  if(cam.position.z<-9 && Math.abs(cam.position.x-6)<25)ctr.x=6;
  const r=closeSet?9:36;
  if(closeSet)ctr.copy(closeSet);
  sunCam.left=sunCam.bottom=-r;sunCam.right=sunCam.top=r;sunCam.updateProjectionMatrix();
  sunCam.position.copy(ctr).addScaledVector(sun,100);sunCam.lookAt(ctr);sunCam.updateMatrixWorld();
  uniforms.lp.value.multiplyMatrices(sunCam.projectionMatrix,sunCam.matrixWorldInverse);
  world.updateMatrixWorld(true);
  for(let [m,a]of draws){
   for(let i=0;i<a.length;i++)m.setMatrixAt(i,a[i][0].matrixWorld);
   m.instanceMatrix.needsUpdate=true
  }
  gl.autoClear=false;gl.setRenderTarget(shadow);gl.clear();objects.overrideMaterial=shadowMat;gl.render(objects,sunCam);objects.overrideMaterial=null;
  gl.setRenderTarget(rt);gl.clear();gl.render(objects,cam);if(!studio)gl.render(sea,cam);
  gl.setRenderTarget(null);gl.render(screen,ortho)
 }
 function size(w,h){
  gl.setSize(w,h,false);rt.setSize(w,h);cam.aspect=w/h;
  uniforms.inv.value.set(1/w,1/h)
 }
