 const mod=x=>x-Math.floor(x);
 const {phrases,samples,cuts}=SCORE;
 function at(t){return samples[clamp(Math.round(t*96),0,samples.length-1)]}
 function frame(t,mode='film',opts={}){
  const shop=false,play=false;
  const [voice,pitch,color,air,phase,swell]=at(t);
  const count=Math.max(0,phrases.findLastIndex(([a])=>t>=a-.24)),lead=[0,1,2][count%3];
  const f=Math.round(t*24),shot=clamp(cuts.findLastIndex(n=>n<=f),0,cuts.length-2);
  const u=clamp((t*24-cuts[shot])/(cuts[shot+1]-cuts[shot]));
  const p=u*.64+.36*smooth(0,1,u);
  // Keep the motion of the ship continuous through every cut.
  const x=(t-57)*.835-.013*Math.max(0,32-t)**2+.025*Math.max(0,t-65)**2,z=0,turn=0;
  const pull=TAU*phase,roll=(.018+.021*swell)*sin(t*1.72)+.007*cos(pull);
  const tug=smooth(64.66,66.49,t);
  const tension=smooth(14,50,t)*(1-smooth(64.52,68.1,t))*(.62+.38*swell);
  const working=shot===19;
  uniforms.voice.value.set(swell,voice,color);
  for(const [q,slot] of [[count,'ripple'],[count-1,'echo']]){
   let a=phrases[Math.max(q,0)][0],age=t-a;
   let amp=q<0?0:smooth(0,.31,age)*(1-smooth(4,9.5,age))*(.43+.67*at(a+clamp(age,0,.9))[5]);
   uniforms[slot].value.set(5+7.87*age,amp,0)
  }
  function act(actor,amount,blink,expression,gaze){
   for(let e of actor.eyes){
    const {s,base,eye,lid,brow}=e;
    base.rotation.y=.384*s+gaze*.082;
    const close=smooth(.26,.69,blink);
    eye.scale.y=.003+.997*(1-close);eye.scale.x=1-.44*close;eye.position.y=.045-.041*close;
    eye.position.z=-.085*smooth(.56,.77,blink);
    lid.scale.x=.001+.151*close;lid.scale.y=.001+.022*close;
    lid.rotation.z=s*.079;
    brow.position.y=.245+.084*amount-.042*blink;
    brow.rotation.z=s*expression;
   }
  }
  const shut=(mid,w=.137)=>1-smooth(.024,w,Math.abs(t-mid));
  route.position.y=play?0:-600;
  flags.forEach((m,i)=>{
   const r=m.children[2];
   r.position.y=.39*sin(t*2.63+i);
   r.scale.setScalar(play?1-smooth(-1,2,x+16-gates[i][0]):1)
  });

  for(let i=0;i<4;i++)bands[i].scale.x=.995-.086*tug+.01*sin(5*t+i)*tension;
  knot.scale.x=1.-tug*.16;
  knot.position.z=1.96-.084*tug;
  bands.forEach((b,i)=>{b.scale.z=1-.043*tug;b.position.y=4.16+i*.259+(.05-i*.03)*tug});

  pullHand.scale.setScalar(working?1:0);
  pullHand.position.x=.76+tug*1.59;
  pullHand.position.y=-.12-.21*tug;
  tail.rotation.z=working?.17-.35*tug:-1.22;
  for(let j=0;j<3;j++)tail.children[j].scale.x=working?.62+tug*1.33:.77-.29*tug;


  ship.position.set(x,shop?0:(.076+.088*swell)*sin(2.2*t)+.04*cos(pull),z);
  ship.rotation.set(roll,-turn,shop?0:.014*sin(t*1.67),'YXZ');
  for(let j=0;j<7;j++){
   let g=[keel,deck,rails,mast,rig,crew,oars][j];
   let e=shop?opts.spread:0;
   g.position.y=[-6,-2,1,7,10,4,0][j]*e;
   g.position.z=[0,0,0,-4,-4,3,7][j]*e;
  }
  let listen=smooth(14,35,t)*(1-smooth(68,78,t));
  king.face.rotation.order='YXZ';king.face.rotation.y=-.27+.124*sin(t*.94)+listen*(1.56+.19*sin(t*1.32))+.145*voice;
  king.face.rotation.z=.105*listen*sin(1.34*t)+.097*swell-.09*tug;
  act(king,tension+.12*swell,clamp(shut(9.1)+shut(18.5)+shut(34.2)+shut(47.6)+shut(58.993)+shut(64.12)+shut(79.84)+shut(90.15)),.04+.31*tension-.05*tug,.72*listen);
  king.face.rotation.x=-.07-tension*(.33+.11*sin(t*2.18))+.178*tug+.09*sin(t*1.3);
  const demand=smooth(57.96,60.14,t)*(1-smooth(64.8,66.17,t));
  king.body.position.z=.146*demand;king.body.position.x=.141*demand;king.face.rotation.y+=.32*demand;
  king.face.rotation.x-=.135*demand;
  king.face.rotation.z-=demand*.093;
  king.body.rotation.x=-.055*demand+.072*tug;
  king.body.rotation.z=.065*tension*sin(t*3.36);
  king.mouth.scale.y=.056+.077*tension+.034*voice*tension+.036*demand-.036*tug;
  king.teeth.scale.y=1-.996*tug;king.teeth.position.z=.892-.068*tug;
  for(let i=0;i<2;i++)king.hands[i].rotation.set(-.088-.138*tension+.12*tug,.0,(i?1:-1)*(.04+.06*tension-.047*tug));
  men.forEach((m,i)=>{
   let a=pull+.085*(i%4),s=m.side;
   m.a.position.y=(working&&i===2)?-60:3.24;if(working&&i===2){for(let arm of m.hands)arm.scale.y=1;return}
   m.pivot.rotation.set(s*(.317+.176*sin(a)),s*((.234+.085*swell)*cos(a)),0,'YXZ');
   m.body.rotation.x=.19+(.194+.108*swell)*cos(a);m.face.rotation.x=-.13+.092*cos(a);
   act(m,.21*swell,shut(phrases[count][0]+.3+i*.27),.18+.088*swell,.1);
   m.face.rotation.y=.07*sin(a*.5)+.19*s*tension;
   // Project each hand onto its own point along the moving handle.
   for(let j=0;j<2;j++){
    const arm=m.hands[j],pt=new V(0,0,-s*1.63+(j?1:-1)*.761);
    pt.applyQuaternion(m.pivot.quaternion).add(m.pivot.position).sub(m.a.position).applyAxisAngle(new V(0,1,0),PI/2)
      .sub(m.body.position).applyAxisAngle(new V(1,0,0),-m.body.rotation.x).sub(arm.position);
    arm.scale.y=pt.length()/1.37;
    arm.quaternion.setFromUnitVectors(new V(0,-1,0),pt.normalize());
    m.grips[j].rotation.y=0;
   }
  });
  const flight=smooth(46.6,52.68,t),retreat=smooth(67.24,76.75,t);
  const flying=flight-retreat;
  singers.forEach((s,i)=>{
   const amt=i===2?flying:0;
   const own=lead===i,delayed=at(t+.04-(own?0:.15+i*.058));
   const [loud,high,bright,inhale]=delayed;
   const answer=(i===2?.13:.08)+.31*smooth(24,59,t)*(1-smooth(68,85,t));
   const v=loud*(own?1:answer),lift=high*v,breath=inhale*(own?1:.21);
   const gesture=(.34*at(t-.123)[0]+.36*v+.30*at(t+.123)[0])*(own?1:answer);
   const bx=[-5.45,5.42,0][i],bz=[3,3,5][i];
   const leap=i===2?smooth(46,46.86,t)*(1-smooth(46.86,48.4,t)):0;
   const y=4.89+amt*(2.02+.75*swell+.34*sin(2.83*t))+3.85*sin(PI*amt);
   s.a.position.set(bx+2.28*sin(PI*amt)+amt*(x-2.18+.69*sin(t*1.1)),y,bz+amt*(13.25+.67*sin(t*1.53)-4.08*smooth(67.37,69.27,t)));
   const glance=Math.atan2(x-6-bx,25);
   s.a.rotation.y=clamp(glance,-.74,.74)*(1-amt)-amt*.46;
   s.face.rotation.y=.098*sin(.92*t+i)+.122*glance*(1-amt)-amt*.18;
   s.face.rotation.x=.154+.065*sin(.83*t+i)+amt*.18-.21*v-.34*lift+.15*breath;
   s.face.rotation.z=.092*sin(t*.85+2*i)+.114*(i===1?1:-1)*v;
   s.body.rotation.x=leap*.29+amt*.23-.067*lift+.047*breath;
   s.body.rotation.z=.04*sin(t*.91+2*i)+.036*lift;
   // Narrow rounded lips on humming, opening through the bright upper partials.
   const open=clamp(.54*v+.41*lift+.18*v*bright+.26*breath);
   const w=.19-.079*v+.068*lift+.022*bright*v;
   const h=.016+.194*open;
   s.mouth.scale.set(w,h,.033);s.mouth.position.y=-.321-.049*open;
   s.lip.scale.set(w+.027,h+.029,.037);s.lip.position.y=s.mouth.position.y;
   s.tongue.scale.set(.093*open,.039*open,.011);s.tongue.position.y=s.mouth.position.y-h*.56;
   const close=clamp(shut(phrases[count][0]+1.56+i*.117,.28)+shut(phrases[count][1]+ .3+i*.18,.163)+smooth(.52,.95,lift)*.99+shut(phrases[count][0]+6.84+i*.29,.267));
   act(s,lift*.92+breath,close,-.087-.313*v+.121*breath,.45*glance-.38*amt);
   for(let k=0;k<2;k++){
    let sign=k?1:-1;
    s.hands[k].rotation.set(-.43-.51*gesture-.29*sin(t*.84+i)-.32*amt,0,sign*(.36+.86*gesture+.344*lift+.225*cos(i*2.16+t*1.3+k)+.55*amt));
    s.wings[k].rotation.set(0,sign*(.61+.23*sin(2.8*t+i)+.159*v),sign*(-.26+.472*gesture+.173*cos(t*1.48+i*2.16)+amt*.64*sin(5.82*t)+leap*.64*cos((t-46.52)*4.8)))
   }
  });
  for(let i=0;i<spray.length;i++){
   let {obj,phase:p,j,k}=spray[i],s=i%2?1:-1;
   let age=mod(t*.81+p),u=13-age*31,v=s*(2.11+Math.sqrt(age)*5.4+1.54*j),h=sin(age*PI)*.27;
   if(i<80){
    let m=men[i%8],a=phase+.085*(i%4)/TAU;
    age=mod(a-.136-p*.177);u=m.x+.31-age*5+k;v=m.side*(10.12+j*2.78);
    h=sin(age*PI*1.88)*(.28+j*(.63+.63*swell))-.1;
   }
   obj.position.set(x+u*cos(turn)-v*sin(turn),h,z+u*sin(turn)+v*cos(turn));
   obj.rotation.set(age*3,k+age,age*7);obj.scale.setScalar((.44+.78*k)*sin(age*PI));
  }
  for(let g of [foam,isle,back])g.position.y=shop?-600:0;
  let eye,look,fov=34,blur=1.23;
  function camAt(a,b,c,d,lens,bokeh=1.21){
   eye=a.map((x,i)=>mix(x,b[i],p));look=c.map((x,i)=>mix(x,d[i],p));fov=lens;blur=bokeh
  }
  function singer(i,angle,travel,d0,d1,dy,dy1,off=.025,lens=26){
   let s=singers[i],pt=s.head.getWorldPosition(new V());
   const dir=s.a.rotation.y+angle+travel*p,r=mix(d0,d1,p);
   const y=mix(dy,dy1,p);
   const center=pt.clone().add(new V(sin(dir)*.53,0,cos(dir)*.53));
   look=center.add(new V(cos(dir)*off,-.15+.08*sin(t*.65),-sin(dir)*off)).toArray();
   eye=pt.clone().add(new V(r*sin(dir),y,r*cos(dir))).toArray(); fov=lens;blur=1.69;
  }
  switch(shot){
  case 0:singer(0,.34,-.44,5.66,7.37,-.33,.44,.45,29);break;
  case 1:camAt([x+32,9,39],[x+27,10,39],[x+1,5,-1],[x,5,-1],33);break;
  case 2:singer(1,.81,-.14,7.86,6.28,.48,-.42,-.06);break;
  case 3:camAt([x+10,1.34,15],[x+4,1.84,15],[x+1,2.79,6.5],[x-2,2.67,6.5],36);break;
  case 4:singer(2,.19,.31,5.4,12.36,.54,.1,.42,28);break;
  case 5:camAt([x+6.42,7.4,10.9],[x+5.13,6.31,8.35],[x+.74,5.74,1],[x+.79,6.04,.96],25);break;
  case 6:camAt([x-13,39,48],[x-14,46,39],[x+11,3,-8],[x+10,3,-10],46,.74);break;
  case 7:camAt([-11,10.1,3],[-4,8.9,-1],[3.6,7.23,-19],[5.05,7.44,-19],31);break;
  case 8:camAt([x+17,4.2,12],[x+14,2.8,10],[x+12,3.3,3.4],[x+12,2.82,3.9],24);break;
  case 9:singer(1,.91,-.45,10.2,7.16,-1.42,-.37,.57,31);break;
  case 10:camAt([x-.72,6.36,8.12],[x+1.6,5.48,8.9],[x+4.57,5.2,1.68],[x+4.51,5.35,1.61],24);break;
  case 11:camAt([x-8,61,6],[x-2,62,6],[x+6,1,-9],[x+5,1,-9],46,.6);break;
  case 12:camAt([x+9,10,-7.8],[x+7.2,8.57,-5.9],[x+.76,6.03,.88],[x+.7,6.01,.96],23);break;
  case 13:{
   const c=singers[2].head.getWorldPosition(new V());
   camAt([1,9.8,-4],[3.7,10.6,-2.1],[5.21,c.y-1.05,c.z],[c.x,c.y-1.07,c.z],38);break
  }
  case 14:camAt([x+22,11.8,14],[x+19,14.42,12],[x+3,8.5,-7],[x+2.7,7.1,-7],40);break;
  case 15:singer(2,.18,-.19,5.8,5.35,-1.47,-1.2,-.47,31);break;
  case 16:singer(1,-.63,.79,5.42,9.25,.17,1.28,.24,29);break;
  case 17:camAt([x+7.3,8.48,-3.55],[x+6.15,8.58,-2.67],[x+.75,6.16,.87],[x+.72,6.15,.89],24);break;
  case 18:singer(2,.39,-.51,6.11,4.73,-1.32,-.94,.21,30);break;
  case 19:camAt([x+3.88,5.28,7.23],[x+3.23,5.22,7.23],[x+1.46,4.45,1.24],[x+1.67,4.42,1.24],22);break;
  case 20:camAt([x-16,9.7,14.5],[x-11.35,7.21,15.7],[x-.51,3.14,3.51],[x-2,3,3.15],34);break;
  case 21:camAt([x+29,6.5,-4],[x+26,7.18,-2],[x+1.8,7.7,-4.4],[x-.4,8.4,-6.1],41);break;
  case 22:singer(0,-.63,.55,8.25,5.41,-.44,.17,-.34,28);break;
  case 23:camAt([x-13,2.13,15],[x-8,1.18,15],[x+1,2.17,6],[x,2.33,6],32);break;
  case 24:camAt([19,11,-1],[14,9.21,-.66],[6,7.65,-19],[7,7.2,-19],32);break;
  case 25:camAt([x+5.1,7.34,9.31],[x+5.3,6.89,10],[x+.76,5.98,.97],[x+.73,5.87,.97],25);break;
  case 26:singer(2,-.08,-.48,5.34,9.63,-.31,1.07,-.41,29);break;
  case 27:camAt([x-4,53,10],[x+3,48,8],[x-2,2,-1.8],[x-1,2,-2],45,.63);break;
  case 28:camAt([x+13,12,46],[x-22,23,75],[x-7,5.37,-6],[x-19,4.92,-9],36,.94);break;
  }
  closeSet=[0,2,4,5,8,9,10,12,15,16,17,18,19,22,25,26].includes(shot)?new V(...look):null;
  if(opts.view){eye=opts.view[0];look=opts.view[1];fov=opts.view[2]}
  let aspect=cam.aspect;
  cam.position.set(...eye);let aim=new V(...look);cam.lookAt(aim);
  cam.fov=360/PI*Math.atan(Math.tan(fov*PI/360)*Math.pow(Math.max(1,1.65/aspect),shop?1:play?.44:mode==='home'?.78:.59));
  paint(t,aim.distanceTo(cam.position),blur,shop)
 }
 return {frame,size,gl,cam,ship,gates}
}
