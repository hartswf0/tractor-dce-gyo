// Birds-eye renderer for software WebGL and small screens.
// These frames come from the same articulated model at 20 phases of its stroke.
function chartRenderer(canvas,imgs,route){
 const ctx=canvas.getContext('2d'),PI=Math.PI;
 let sprites=imgs.map(src=>{let pic=new Image();pic.src=src;return pic});
 const {floor,cos,sin}=Math;
 const tone=Array.from({length:100},(_,i)=>'rgb('+(7+.31*i)+','+(42+1.29*i)+','+(63+1.16*i)+')');
 function draw(g){
  const w=canvas.width,h=canvas.height,c=ctx;
  const scale=Math.min(h/80,w/54),width=w/scale,height=h/scale;
  const boatY=height-23,center=width/2-g.z*.176,t=g.elapsed;
  c.setTransform(scale,0,0,scale,0,0);
  let y0=boatY+g.x;
  const fill=(x,y,l,d,a)=>{c.fillStyle=a;c.fillRect(x,y,l,d)};
  fill(0,0,width,height,'#0b4251');
  for(let j=floor(-y0/2.4);j<(height-y0)/2.4;j++){
   let y=j*2.4+y0;
   for(let k=floor(-center/3);k<(width-center)/3;k++){
    let x=k*3+center;
    let q=44+sin(k*.47+t+j*.84)*8+12*cos(j*1.17-t*1.54+k*.77)+sin(k*9.59+j*5.322)*6;
    let wake=boatY-y;
    let rr=Math.hypot(x-center+24,y-y0+6);
    q+=g.swell*(7*sin(rr*.81-t*5.7)+3.6*cos(k*.38+j*.8-t*3.3));
    if(wake<-4)q+=Math.max(0,19-1.23*Math.abs(x-center-g.z))*(.7+.3*sin(t*5));
    q+=Math.max(0,27-Math.abs(x-center+22)-Math.abs(y-y0+6));
    fill(x,y,3.07,2.47,tone[Math.max(0,Math.min(99,floor(q)))]);fill(x,y,3,.079,'#c8eeed38');
    if(q>57)fill(x+.12,y+.12,2.69,.159,'rgba(219,252,244,'+Math.min(.52,(q-57)*.02)+')');
    if(q<37)fill(x+2.83,y,.14,2.32,'#00162525')
   }
  }
  function disk(x,y,r,a){c.fillStyle=a;c.beginPath();c.arc(x,y,r,0,PI*2);c.fill()}
  let island=center-24,iy=y0-6;
  disk(island,iy,12.3,'#b8edd733');disk(island,iy,11.1,'#f1ffff65');disk(island,iy,10,'#06313cbb');
  c.drawImage(sprites[20],island-35,iy-35,70,70);
  for(let i=0;i<5;i++){
   let r=11+((t*.96+i*.2)%1)*23;c.strokeStyle='rgba(225,249,215,'+(34-r)*(.004+g.swell*.019)+')';c.lineWidth=.185;
   c.beginPath();c.arc(island,iy,r,-1.16,1.16);c.stroke()
  }
  for(let [i,[x,z]]of route.entries()){
   let u=center+z,v=y0-x;
   c.fillStyle='#10212844';c.fillRect(u-13,v-.23,26,.46);
   for(let k of [-1,1]){
    let b=u+k*12.9;disk(b,v+.46,1.99,'#0829379e');disk(b,v,1.81,'#122129');
    disk(b,v,1.41,'#e34b1c');disk(b,v,1.07,'#fff4da');disk(b,v,.72,'#e14e18');
    disk(b-.17,v-.25,.27,'#ffe59d')
   }
   if(g.step<=i){
    let r=3.26+.19*sin(t*4);disk(u,v,r+.4,'#0c2839b0');disk(u,v,r,'#ffc444');disk(u,v,r-.6,'#165369');
    c.save();c.translate(u,v);c.rotate(.785);fill(-.97,-.97,1.94,1.94,'#ffdf87');c.restore()
   }
  }
  c.save();c.translate(center+g.z,boatY);c.rotate(g.turn);
  for(let k of [-1,1]){
   for(let i=0;i<44;i++){
    let age=(i*.477+t*.59)%1;
    let x=(2+age*11)*k+sin(i*4.36),y=-12+age*38;
    fill(x,y,.72,1.05,'rgba(221,252,252,'+(.6-age*.53)+')')
   }
   for(let i=0;i<4;i++){
    let q=(g.phase+.92+i*.017)%1;
    for(let j=0;j<5;j++)fill(k*(9.52+.975*sin(j))+q*1.11,(i-1.5)*4.45+q*6+cos(j*2.55),.61,.58,'rgba(205,255,246,'+Math.max(0,1-q*1.49)+')')
   }
  }
  c.shadowColor='#061c29be';c.shadowOffsetX=scale*1.48;c.shadowOffsetY=scale*1.3;c.shadowBlur=scale*.47;
  c.drawImage(sprites[Math.floor(g.phase*20)%20],-35,-35,70,70);
  c.restore();
  if(g.impact>0)fill(0,0,width,height,'rgba(251,76,32,'+g.impact*.215+')');
  if(g.flash>0)fill(0,0,width,height,'rgba(255,223,128,'+g.flash*.42+')');
 }
 return {draw,resize(w,h){canvas.width=w;canvas.height=h}}
}
