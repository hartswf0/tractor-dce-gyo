 const ink='17212d',pitch='182a35',red='bc2e19',orange='e86126',ochre='d89036',wood='8e492a',teak='69341f',dark='3e2422',gold='f9b631',pale='ffda78',bone='fff1c9',sand='eabe84',white='fff9e7',skin='ffc739',blue='18637a';
 const ship=node(world),keel=node(ship),deck=node(ship),rails=node(ship),mast=node(ship),crew=node(ship),oars=node(ship),rig=node(ship);
 const isle=node(world,6,0,-24),back=node(world),foam=node(world),singers=[],men=[];
 // Hull and wash boards. +X is the bow, +Z is starboard.
 for(let [y,w,d,c] of [[-.22,21,5,red],[.37,25,6,'8c261b'],[.96,27,7,pitch],[1.52,29,7,ink],[1.94,29,7,teak]]){
  let n=Math.floor(w/5);
  for(let i=0;i<n;i++)B(keel,c,w*((i+.5)/n-.5),y,0,w/n-.025,y===1.94?.29:.58,d)
 }
 for(let i=-13;i<=13;i++)plate(deck,i%2?wood:'a85e34',i,2.24,0,1,.34,7,false);
 for(let side of [-1,1]){
  let z=side*3.54;
  for(let x=-12;x<=12;x+=4){
   B(rails,pitch,x,2.2,z,3.97,.76,.48);
   B(rails,x%3===0?ochre:'b87439',x,2.69,z,3.97,.27,.66);
   B(rails,red,x,1.5,z,.36,.94,.12);
   C(rails,gold,x,1.58,z+side*.09,.145,.11,12).rotation.x=PI/2;
  }
  for(let i=-13;i<=13;i++){
   if(i%2===0)stud(rails,ochre,i,2.82,z);
   B(rails,ochre,i,.79,z,.96,.14,.12,.022);
  }
  for(let e of [-1,1]){
   let stem=node(rails,e*12,2.83,z-side*.18);
   for(let i=0;i<3;i++){
    B(stem,teak,e*i,.35+.53*i,0,2.04,.7,.59);
    B(stem,gold,e*i,.77+.53*i,0,2.05,.23,.65)
   }
  }
  // Painted apotropaic eye, with an outer gilt ring.
  let eye=node(rails,12.27,2.84,side*3.92);eye.rotation.y=side>0?0:PI;
  [ [1.17,ink],[1.04,gold],[.88,white],[.60,blue],[.41,ink] ].forEach(([r,c],i)=>{
   C(eye,c,i>=3?side*.155:0,0,i*.095,r,.14,32).rotation.x=PI/2;
  });
  ball(eye,white,side*.04,.16,.46,.13,.13,.045);
  B(eye,ink,-side*.13,1.2,.02,2.5,.22,.3).rotation.z=-side*.22;
 }
 for(let s of [-1,1]){
  for(let [x,y,w,d] of [[14,.73,2,4],[14.7,1.33,2,5],[14.72,1.93,2,6],[14.6,2.53,2,6],[14.5,3.13,2,6],[14.55,3.73,2,5],[14.83,4.33,2,3],[15.13,4.93,2,2]]){
   B(keel,y===1.33||y===4.93?red:pitch,s*x,y,0,w,.58,d)
  }
  for(let i=0;i<4;i++){
   B(rails,i%2?wood:teak,s*(14.84+.35*i),5.52+i*.56,0,1.38,.57,1.65);
  }
  let scroll=node(rails,s*15.3,7.56,0);scroll.rotation.y=s<0?PI:0;
  rim(scroll,gold,0,0,0,.79,.32,PI*1.58).rotation.z=-.4;
  C(scroll,ochre,-.11,-.18,0,.39,.89).rotation.x=PI/2;
  B(rails,red,s*15.45,6.99,0,1.38,.21,1.74);
  for(let i=0;i<3;i++)plate(deck,wood,s*(11+i),2.65,0,1,.5,6,true)
 }
 B(keel,ochre,16.12,.7,0,3.7,.67,1.85);B(keel,gold,18,.7,0,.85,.7,1.83);
 for(let i=-1;i<=1;i++)B(keel,ochre,17.29,.7,i*.81,2.76,.3,.27);
 for(let x of [-9,-4.65,4.65,9]){B(deck,teak,x,2.73,0,1.45,.66,6.5);B(deck,wood,x,3.13,0,1.62,.22,6.53)}
 // Mast, collars, brailed sail, lifts and stays
 for(let j=0;j<12;j++){
  C(mast,j%2?wood:'874428',0,2.94+j*1.1,0,.59-j*.012,1.1,22)
 }
 for(let y of [2.65,3.2,9.6,14.3,15.6])C(mast,y===15.6?gold:teak,0,y,0,y<4?.84:.555,.26);
 for(let j=0;j<3;j++)C(mast,gold,0,15.85+j*.21,0,.54-j*.13,.22);
 C(rig,teak,0,13.72,0,.26,18).rotation.x=PI/2;
 for(let i=-7;i<=7;i++){
  let a=node(rig,0,13.04-.04*cos(i*2),i);
  C(a,Math.abs(i)%4<2?bone:red,0,0,0,.61,.985,16).rotation.x=PI/2;
  if(i%2===0)rim(a,wood,0,0,.39,.64,.064);
 }
 for(let s of [-1,1]){
  line(rig,sand,[0,15.6,0],[0,13.73,s*8.85],.052);
  line(rig,sand,[0,14.25,0],[s*14.8,5.65,0],.074);
  for(let t of [-1,1])line(rig,teak,[0,13.8,0],[s*10.8,3,t*3.25],.054)
  C(rig,gold,0,13.72,s*8.89,.32,.33).rotation.x=PI/2
 }
 function person(p,x,y,z,type,i){
  const a=node(p,x,y,z),hero=type==='king',siren=type==='siren',sail=!hero&&!siren;
  const cloth=hero?red:siren?['ed6730',blue,red][i]:[bone,'f3d9b1',bone,'4a96a9'][i%4],hair=hero?'55231b':siren?['882f19','32202b','231929'][i]:[teak,'412222','6b7780',dark,'c3692b'][i%5];
  const body=node(a,0,sail?.088:1.33,0);
  if(!siren)for(let side of [-1,1]){
   let leg=node(a,side*.399,sail?.061:.71,sail?.57:0); if(sail)leg.rotation.x=-PI/2;
   B(leg,sail?sand:ink,0,0,0,.77,1.42,.88,.1);B(leg,teak,0,-.52,.14,.78,.41,1.13)
  }
  if(siren){
   C(a,cloth,0,1.01,0,.93,.95,14,.72);
   C(a,gold,0,.556,0,.94,.16,14,.94);
   for(let side of [-1,1]){
    C(a,ochre,side*.41,.31,0,.175,.61,12);
    for(let k=-1;k<=1;k++)B(a,gold,side*.41+.17*k,.08,.21,.156,.17,.7).rotation.y=k*.31;
   }
  }
  B(body,cloth,0,.82,0,1.69,1.67,1.03,.115);
  B(body,hero?ink:teak,0,.17,0,1.73,.32,1.08);
  B(body,gold,0,.17,.566,.47,.27,.052);
  if(hero){
   for(let j=0;j<5;j++) for(let side of [-1,1]){
    let y=.37+j*.256;
    B(body,ochre,side*.68,y,.526,.115,.122,.03,.009).rotation.z=PI/4;
   }
   B(body,ink,0,1.565,.54,.6,.182,.05).rotation.z=.05
  }
  B(body,hero?ochre:gold,0,1.044,.52,.213,1.787,.065,.03).rotation.z=.957;
  C(body,skin,0,1.62,0,.43,.39);
  let face=node(body,0,1.76,0),head=node(face,0,.72,0);
  C(head,skin,0,0,0,.828,1.22,48);C(head,skin,0,-.658,0,.69,.12,48,.828);
  C(head,hair,0,.58,-.033,.916,.32,32);
  C(head,hair,0,.805,-.033,.912,.16,32,.747);
  C(head,hair,0,.972,-.033,.424,.19,24);
  if(sail){
   C(head,i%2?red:'395674',0,.47,0,.938,.169,32);
   for(let s of [-1,1])ball(head,pale,.813*s,.06,.0,.115,.194,.13)
  }
  if(!sail){
   for(let k=-3;k<=3;k++){
    let ang=k*.47,sz=.37+.12*cos(k*3);
    ball(head,hair,.66*sin(ang),.69+.11*cos(k),.64*cos(ang),sz,.341,sz)
   }
   for(let s of [-1,1]){
    ball(head,hair,s*.729,.31,-.03,.27,.67,.62);
    if(siren){ball(head,hair,s*.78,-.51,-.36,.365,.93,.63);ball(head,gold,s*.8,-.38,.33,.155)}
   }
   if(siren){C(head,gold,0,.54,0,1.003,.165,48);B(head,pale,0,.559,1.008,.365,.368,.15).rotation.z=PI/4}
  }
  const eyes=[];
  for(let s of [-1,1]){
   const base=node(head);base.rotation.y=.384*s;
   const eye=node(base,0,.045,0);
   const pupil=ball(eye,ink,0,0,.819,.091,.132,.037);
   const glint=ball(eye,white,-.021,.042,.851,.032,.032,.012);
   const lid=ball(base,ink,0,.004,.819,.152,.018,.034);
   const brow=B(base,hair,0,.255,.844,.313,.062,.044,.019);brow.rotation.z=s*(siren?-.3:.22);
   if(siren){
    ball(eye,ink,s*.085,.046,.815,.062,.021,.028).rotation.z=s*.49;
    for(let q=0;q<3;q++)ball(base,'d7833b',(q-1)*.078+s*.073,-.15+.034*(q%2),.816,.026,.025,.021)
   }
   eyes.push({base,eye,lid,glint,brow,s});lid.scale.x=.0001;lid.scale.y=.0001
  }
  if(hero||sail&&i%3===0){
   C(head,hair,0,-.51,0,.856,.372,32);C(head,hair,0,-.776,0,.63,.183,32,.852);
   for(let s of [-1,1]){
    let j=node(head);j.rotation.y=.79*s;
    ball(j,hair,0,-.216,.805,.197,.351,.068).rotation.z=-s*.37;
    ball(head,hair,s*.18,-.258,.82,.227,.115,.073).rotation.z=s*-.29
   }
  }
  let mouth=ball(head,ink,0,-.385,siren?.836:.858,.215,siren?.19:.051,.038);
  let lip,tongue;
  if(siren){
   lip=ball(head,'8b3226',0,-.369,.821,.231,.206,.04);
   tongue=ball(head,'dc6852',0,-.445,.866,.087,.038,.012);
   const jewel=['158799','d94b23','138a82'][i];
   B(head,jewel,0,.559,1.092,.22,.22,.053,.012).rotation.z=PI/4;
   for(let s of [-1,1]){
    ball(head,jewel,.797*s,-.375,.45,.075,.079,.051);
    for(let q=0;q<3;q++){
     const pin=node(head);pin.rotation.y=s*(.36+.225*q);
     ball(pin,pale,0,.542,1.003,.046,.046,.034)
    }
   }
   for(let q=-2;q<3;q++){
    let charm=node(body,q*.259,1.503-.072*(2-Math.abs(q)),.53);
    ball(charm,gold,0,0,.031,.117,.109,.06);ball(charm,jewel,0,0,.08,.078,.074,.044)
   }
  }
  const teeth=hero?B(head,white,0,-.415,.892,.253,.065,.022,.008):null;
  let hands=[],grips=[];
  for(let s of [-1,1]){
   let shoulder=node(body,s*.984,1.32,0);
   C(shoulder,cloth,0,-.217,0,.298,.7,16,.359);
   ball(shoulder,cloth,0,.133,0,.348,.268,.35);
   C(shoulder,skin,0,-.83,0,.224,.68);
   C(shoulder,hero?gold:teak,0,-1,0,.263,.21);
   const hand=rim(shoulder,skin,0,-1.37,0,.224,.127,4.95);hand.rotation.z=-.86;hand.rotation.y=PI/2;
   hands.push(shoulder);grips.push(hand)
  }
  return {a,body,face,head,hands,mouth,grips,eyes,lip,tongue,teeth}
 }
 const bound=node(crew);bound.rotation.y=.635;
 const king=person(bound,0,2.41,1.1,'king',0);
 const bands=[];
 // A continuous lashing wraps the outer contour of the arms and the back of the mast.
 const knots=[[0,1.97],[.96,1.90],[1.43,1.68],[1.59,1.17],[1.43,.63],[.7,-.33],[.42,-.585],[0,-.691],[-.42,-.585],[-.7,-.33],[-1.43,.63],[-1.59,1.17],[-1.43,1.68],[-.96,1.90]];
 const path=new T.CatmullRomCurve3(knots.map(([x,z])=>new V(x,.039*x,z)),true);
 for(let j=0;j<4;j++){
  let g=shape('cord',()=>new T.TubeGeometry(path,58,.107,10,true));
  let band=part(bound,g,j%2?'fad286':'dfa85c',0,4.16+j*.259,0);bands.push(band)
 }
 const knot=node(bound,0,4.55,1.96);
 for(let i=-1;i<=1;i++)rim(knot,sand,.02,i*.144,0,.197,.094).rotation.set(1.57,.23,.18);
 const tail=node(knot);
 for(let j=0;j<3;j++){
  let q=node(tail,0,(j-1)*.076,0);line(q,'edc181',[0,0,0],[1.25,-.14,.17],.062);
 }
 let pullHand=node(tail,1.22,-.14,.17);
 rim(pullHand,skin,0,0,0,.254,.136,5.04).rotation.y=PI/2;
 C(pullHand,skin,.528,0,0,.22,.723,16).rotation.z=-PI/2;
 C(pullHand,teak,.45,0,0,.262,.22).rotation.z=-PI/2;
 C(pullHand,bone,2.128,0,0,.32,2.57).rotation.z=-PI/2;
 for(let side of [1,-1])for(let x of [-9,-4.65,4.65,9]){
  let m=person(crew,x,3.24,side*1.93,'crew',men.length);
  m.a.rotation.y=-PI/2;
  let g=node(oars,x-1,3.01,side*3.56);
  C(g,teak,0,0,side*2.42,.145,10.69,12).rotation.x=PI/2;
  B(g,'c07837',0,0,side*7.04,.38,.88,2.57,.128);
  B(g,pale,0,0,side*7.79,.41,.91,.241);
  B(g,red,0,0,side*7.48,.401,.891,.368);
  C(g,sand,0,0,0,.231,.51,16).rotation.x=PI/2;
  m.pivot=g;m.side=side;m.x=x;men.push(m);
 }
 // Rock ledges, cypress trees, poppies and the winged chorus.
 let stone=['925c45','ab6749','af7154','c68a66','d59668','e5b17f'],leaf=['285750','33705b','357457','47834f','80a249'];
 for(let i=-6;i<=6;i++)for(let j=-4;j<=4;j++){
  let r=Math.hypot(i/6.1,j/4.3);
  if(r>1+.145*rand())continue;
  let h=1+Math.floor(2*(1-r)+1.44*rand()+Math.max(0,-j));
  if(r<.68&&j>=0)h=3;
  for(let k=0;k<h;k++){
   let c=stone[Math.min(5,Math.floor(2*rand()+k*.87))];
   B(isle,c,i*2,k*1.6+.48,j*2,1.986,1.582,1.978,.09)
  }
  let top=h*1.6-.32, meadow=(r<.83&&h>=3);
  plate(isle,meadow?pick(leaf.slice(2)):pick(stone.slice(2)),i*2,top+.185,j*2,2,.389,2,rand()>.23)
  if(meadow){
   for(let f=0;f<2;f++){
    let fl=node(isle,i*2+rand()-.5,top+.37,j*2+rand()-.5);
    C(fl,leaf[0],0,.44,0,.068,.81,7);
    for(let s of [-1,1])ball(fl,pick(leaf),s*.17,.35,0,.233,.082,.124).rotation.z=s*.64;
    C(fl,pick([red,orange,white]),0,.76,0,.223,.27,9,.321);C(fl,gold,0,.938,0,.13,.135,10)
   }
  }
 }
 for(let [x,y,z,h]of [[-8,9,-4.2,8],[9.6,7,-3,10],[7.4,8,-5,6],[-10,6,-1,6]]){
  C(isle,teak,x,y-1.5,z,.38,8);for(let j=0;j<6;j++){
   let r=(1.41-.193*j)*h/9;
   C(isle,leaf[j<2?0:j<4?1:2],x,y+j*h/6,z,r,h/5.6,10,r*.57);
  }
 }
 for(let i=0;i<24;i++){
   let x=13.23*cos(i*TAU/24),z=9.41*sin(i*TAU/24);
   B(isle,pick(stone.slice(0,2)),x,.06,z,2.24,.85+rand(),2.36,.07)
 }
 for(let j=0;j<9;j++){
   let p=node(isle,(j-4)*2,5.29,5.21-.31*(j%3));p.rotation.y=j*2.67;p.rotation.z=.08;
   C(p,bone,0,0,0,.117,1.17,9).rotation.z=PI/2;
   for(let k of [-1,1])for(let l of [-1,1])ball(p,bone,k*.55,.02,l*.102,.145)
 }
 for(let i=0;i<3;i++){
  let s=person(isle,[-5.45,5.42,0][i],4.89,[3,3,5][i],'siren',i);
  s.wings=[];
  for(let sign of [-1,1]){
   let wing=node(s.body,sign*.59,1.36,-.62);
   for(let j=0;j<6;j++){
    const a=node(wing,sign*(.29+j*.46),.57+j*.315,0);a.rotation.z=sign*(.23-.224*j);
    let len=2.09-j*.148;
    B(a,white,0,-len/2,0,.628,len,.249,.114);ball(a,white,0,-len,.0,.304,.367,.124);
    B(a,i===1?blue:red,0,-.427,.15,.587,.795,.211,.08);
    B(a,gold,0,.075,.16,.662,.33,.25,.08);ball(a,pale,0,-.67,.243,.18,.177,.087);
   }
   s.wings.push(wing)
  }singers.push(s)
 }
 // Far promontories are terraced towards their summits.
 for(let [cx,cz,w,h] of [[-127,-52,46,11],[-68,-103,37,7],[0,-128,34,14],[55,-77,31,9],[107,-76,51,17],[134,-5,31,8]]){
  for(let i=-12;i<=12;i++){
   let d=h*(.38+.65*Math.cos(.16*i)+.14*Math.cos(.79*i)+rand()*.061);
   let x=cx+i*w/12;
   B(back,'425776',x,d*.5-2,cz,w/12+.21,d+4,10,0);
   if(i%3===1||rand()>.85) C(back,'385067',x,d+1,cz,.64,3+rand()*2,6,.14)
  }
 }
 let temple=node(back,51,8.92,-76);
 B(temple,'c59470',0,0,0,12,1,6,0);
 for(let i=-3;i<=3;i++)C(temple,'d29866',i*1.6,2.3,0,.465,4.4,8);
 for(let i=0;i<4;i++)B(temple,'8c6553',0,4.65+i*.46,0,12-i*3,.54,6,0);
 let spray=[];
 for(let i=0;i<122;i++){
  let obj=B(foam,pick([white,'bff4ea','85d9de']),0,0,0,.38,.38,.38);
  spray.push({obj,phase:rand(),j:rand(),k:rand()})
 }
 const route=node(world),gates=[[-42,-6],[1,8],[46,-8],[89,7]];
 let flags=[];
 for(let [px,pz]of gates){
  let g=node(route,px,0,pz);flags.push(g);
  for(let d of [-1,1]){
   let b=node(g,0,0,d*12.9);
   for(let j=0;j<3;j++)B(b,j===2?red:pitch,0,.46+j*1.12,0,3.5-j*.66,1.104,3.5-j*.66);
   C(b,teak,0,5.15,0,.173,4.4,10);ball(b,gold,0,7.49,0,.3);
   for(let k=0;k<3;k++)B(b,orange,.0,6.35,d*(k*.74+.42),.12,1.76-k*.51,.75);
  }
  let marker=node(g);
  rim(marker,gold,0,3.46,0,2.62,.263).rotation.y=PI/2;
  B(marker,pale,0,3.49,0,.55,2,2).rotation.x=PI/4;
 }
 compile();
