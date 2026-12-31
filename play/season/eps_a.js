/* ---------- season one ---------- every word and every joke here was written for this house */
const EPS=window.EPS=[];const LR=Math.PI;
const SPARK=(g,w,h)=>{g.translate(w/2,h/2);g.scale(w/100,w/100);g.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,r=i%2?11:46;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.closePath();g.fillStyle='#FFF3B0';g.fill();g.lineWidth=4;g.strokeStyle='#F4CB1B';g.stroke()};
const sparkle=(S,x,y,z,n=5,R=1.6)=>{for(let i=0;i<n;i++){const a=i*2.4,q=S.item(SPARK,x+Math.cos(a)*R,y+.6+(i%3)*.75,z+Math.sin(a)*R*.4,.6,{w:96,h:96,mid:1,tick:(o,t)=>{const k=Math.abs(Math.sin(t*3.3+i*1.7));o.m.scale.setScalar(.12+.62*k*k)}});}};
/* ===== 1 ===== */
EPS.push({n:1,t:'The Good Spot',s:'Nine of us. One couch. One corner.',gag:12,c:['#F4CB1B','#E2477F'],eye:'gold',*run(S,SH){
 S.at('in');S.music('warm');
 S.put('cap',36.4,-15,1.9);S.hold('cap','sandwich',27,{h:'l'});
 S.cut([34.6,4.7,-5.4,44.4,2.9,-12.4,52],[36.6,4.4,-7,45,2.7,-12.6,46],4.2,{e:u=>u});yield .7;
 S.go('cap',[[38.6,-12.6],[41.6,-11]],{sp:2.6,gait:'sneak',quiet:1,end:1.9});S.act('cap',{f:'sly'});yield 2.2;
 S.on('cap',3.3,{a:-.5});S.act('cap',{f:'side',lx0:-1});yield .45;S.act('cap',{lx0:1});yield .45;
 yield*S.say('cap','Nobody’s home.',{f:'grin'});
 sparkle(S,45.6,2.2,-12.6);S.cut([41,4.6,-10,45.9,2.5,-12.9,40],[42.2,4.1,-10.8,45.9,2.5,-12.9,38],1.8);S.fx('tada');yield 1.7;for(const i of[...SH.items])S.drop(i);
 S.seat('cap',2,{f:'yum'});S.hold('cap','sandwich',27,{h:'l'});S.fx('couch');S.on('cap',3.5,{a:.35});S.act('cap',{sq:.7});yield .5;
 yield*S.say('cap','Ohhh. That is good.',{f:'yum',say:'{s=.86}Ohhh. That is good.'});yield .3;
 /* she was already there */S.put('plaid',42,-9.6,'cap',{f:'calm',p:'hips'});S.on(['cap','plaid'],5.2,{a:0,head:.36});S.fx('sting');S.act('cap',{look:'plaid',f:'worry'});yield .7;
 S.on('plaid',3.1,{a:-.35});yield*S.say('plaid','You’re in my spot.',{f:'calm',still:1});
 S.on('cap',3.1,{a:.3});yield*S.say('cap','I don’t see your name on it.',{f:'smile'});
 S.on('plaid',3.1,{a:-.35});yield*S.say('plaid','Lift the cushion.',{f:'sly',still:1});
 S.fx('zip');yield*S.insert(1.7,(g,u)=>{g.rotate(-.05);S.sheet(g,[['THIS SPOT IS',62],['PLAID’S',150,'#C8322B'],['since always',58]],{w:700,h:480,seed:6})},{bg:'#7FA08E',gr:'rgba(30,60,50,.2)'});
 S.on('cap',2.6,{a:.3});yield*S.say('cap','…This ink is wet.',{f:'side'});
 /* the news travels */S.music('go',{v:.75});
 S.put('zip',39.2,-13.4,'cap');S.hold('zip','shoe',1);S.hold('zip',null);S.act('plaid',{look:'zip'});S.act('cap',{look:'zip'});S.on('zip',3.2,{a:.4});yield*S.say('zip','I built that spot!',{f:'proud',p:'point'});
 S.on(['zip','plaid'],4.6,{a:.1});yield*S.say('plaid','You bought that spot.',{look:'zip',f:'calm',gap:0});yield*S.say('zip','I carried it in!',{f:'effort',p:'big'});
 S.put('sneakers',38.4,-10.2,'cap');S.hold('sneakers','phone',15,{h:'r'});S.on('sneakers',3,{a:-.3});yield*S.say('sneakers','Nobody move. I need the spot. It’s the only place my face works.',{f:'talk',p:'phone'});
 S.put('stripes',38.6,-8.4,'cap');S.on('stripes',3.2,{a:.3});yield*S.say('stripes','There is a schedule!',{f:'shock',p:'big'});
 S.fx('paper');yield*S.insert(2,(g)=>S.sheet(g,[['WHO GETS THE SPOT',46],['Monday   Stripes',44],['Tuesday   Stripes',44],['Wednesday   Stripes',44],['Thursday   me',44,'#C8322B']],{w:640,h:470,seed:3}),{bg:'#3C5A78',gr:'rgba(10,20,40,.2)'});
 /* everybody at once, and one who is not */S.put('hoodie',40.2,-6.9,'cap');S.put('emerald',42.4,-6.4,'cap');S.put('plaid',42.6,-8.6,'cap');S.put('zip',39,-12.6,'cap');S.put('sneakers',37.6,-10.8,'cap');S.put('stripes',38.6,-8.8,'cap');S.put('cap',42.4,-11.6,-1.4,{f:'cross',p:'st'});
 for(const w of['hoodie','emerald','plaid','zip','sneakers','stripes'])S.act(w,{look:'cap',f:'cross'});S.act('hoodie',{f:'worry'});
 S.put('gold',35.4,-15.4,1.8,{f:'calm'});S.put('cream',34,-15.6,1.8);
 S.cut([33.6,5.6,-5.2,43,3.1,-11.6,58]);
 S.sayN('zip','I have the receipt!',{f:'shock',p:'point',v:.7});S.sayN('sneakers','You had it Tuesday!',{f:'shock',p:'big',v:.7});yield .5;S.sayN('stripes','Laminated! It is laminated!',{f:'shock',p:'scared',v:.7,cap:'(everybody, at once)'});S.sayN('emerald','I have a condition, darling.',{f:'cross',p:'hips',v:.7,cap:'(everybody, at once)'});yield .4;S.sayN('hoodie','I just want to sit down.',{f:'worry',p:'shrug',v:.7,cap:'(everybody, at once)'});S.sayN('cap','I was here first!',{f:'shock',p:'folded',v:.7,cap:'(everybody, at once)'});
 S.go('gold',[[37.4,-14.6],[40.6,-12.9]],{sp:3.4,end:'plaid'});S.go('cream',[[36.4,-14.8],[39.6,-13.4]],{sp:3});yield 1.7;
 S.sayN('zip','Twelve steps! I carried it down twelve steps!',{f:'effort',p:'big',v:.5,cap:'(everybody, at once)'});S.sayN('stripes','Thursday is me!',{f:'shock',p:'point',v:.5,cap:'(everybody, at once)'});
 S.music(null);S.on('gold',3,{a:.2});yield .8;
 S.cut([39.2,3.6,-8.6,45.3,2.2,-12.9,42]);S.leap('gold',45.7,1.95,-12.7,1.6,.45,()=>{S.fx('couch');S.act('gold',{to:-2.2})});yield .9;
 /* round, and round, and down */for(let i=0;i<7;i++){S.act('gold',{to:-2.2+i*Math.PI*.6});S.fx('step');yield .17}S.act('gold',{p:'zz',to:-1.9,f:'sleepy'});S.fx('couch');S.act('gold',{sq:.7});yield .5;
 S.leap('cream',44.4,1.95,-14.2,1.4,.45,()=>{S.fx('couch');S.act('cream',{p:'zz',to:2.6,f:'sleepy'})});yield 1;
 S.cap&&0;SH.cap='';for(const w of['hoodie','emerald','plaid','zip','sneakers','stripes','cap'])S.act(w,{look:'gold',f:'calm',p:'st'});S.act('cap',{to:'gold'});
 S.cut([47.3,4.7,-14.6,40,3.4,-9.2,66],[47,4.6,-14.2,40,3.4,-9.2,62],2.6,{e:u=>u});yield 1.7;
 yield*S.say('hoodie','Well. We can’t move Gold.',{f:'calm',still:1});yield*S.say('plaid','No.',{gap:.05});yield*S.say('stripes','That’s the law.',{f:'calm',p:'salute'});yield .2;
 /* so */S.music('warm');const R=[['cap',42.6,-10.9],['plaid',41.2,-11.9],['zip',39.7,-12.6],['hoodie',42.9,-9.3],['emerald',41.4,-9.9],['sneakers',39.6,-10.8],['stripes',38,-11.7]];for(const[w,x,z]of R){S.put(w,x,z,-1.75,{f:'calm',sit:'low',look:null})}
 S.seat('gold',2,{p:'zz',f:'sleepy'});cast_(SH,'gold',{x:45.7,z:-12.7,y:0});S.seat('cream',3,{p:'zz',f:'sleepy'});
 SH.tv=TVF.cook;S.cut([33.2,4.4,-6.2,43,1.9,-12,50],[35.2,4,-7.6,44,1.9,-12.2,42],7,{e:u=>u});yield 1.3;
 yield*S.say('hoodie','We have a whole couch.',{f:'side',still:1});yield*S.say('plaid','Shh.',{still:1,say:'Shhh!'});yield 1.1;
 S.cut([42,3.9,-10.8,45.2,2.5,-13.2,36]);yield .7;S.act('cream',{f:'calm'});yield .3;yield*S.say('cream','Every time.',{f:'side',say:'{s=.85}Every. Time.'});S.act('cream',{f:'sleepy'});S.fx('snore');yield .9;
}});
/* what is on */
const TVF={cook:(g,W,H,t)=>{const q=Math.floor(t*6);g.fillStyle='#F2A65A';g.fillRect(0,0,W,H);g.fillStyle='#7A4A2B';g.fillRect(0,200,W,96);g.fillStyle='#fff';g.beginPath();g.arc(170,120,44,0,7);g.fill();g.fillRect(132,30,76,60);g.fillStyle='#F2C49B';g.beginPath();g.arc(170,120,36,0,7);g.fill();g.fillStyle='#22202A';g.fillRect(154,112,7,9);g.fillRect(180,112,7,9);g.fillStyle='#A8322B';g.fillRect(158,136,24,q%2?12:4);g.fillStyle='#fff';g.fillRect(120,160,100,70);g.save();g.translate(330,180+(q%2)*4);KIT.item(g,'chicken',0,0,130);g.restore()},
 storm:(g,W,H,t)=>{const q=Math.floor(t*6);g.fillStyle='#2B4C7E';g.fillRect(0,0,W,H);g.fillStyle='#4E9A4B';g.fillRect(200,50,240,190);g.fillStyle='#fff';for(let i=0;i<5;i++){g.beginPath();g.arc(240+i*36,110+(i%2)*14,26,0,7);g.fill()}g.strokeStyle='#A9D3E8';g.lineWidth=5;for(let i=0;i<6;i++){g.beginPath();g.moveTo(240+i*30,150+(q*9+i*13)%50);g.lineTo(232+i*30,172+(q*9+i*13)%50);g.stroke()}g.fillStyle='#F2C49B';g.beginPath();g.arc(100,120,36,0,7);g.fill();g.fillStyle='#22202A';g.fillRect(62,70,76,26);g.fillRect(84,112,7,9);g.fillRect(110,112,7,9);g.fillRect(88,134,24,q%2?12:4);g.fillStyle='#C8322B';g.fillRect(56,160,88,136)},
 spooky:(g,W,H,t)=>{g.fillStyle='#1B1430';g.fillRect(0,0,W,H);g.fillStyle='#E9E2C0';g.beginPath();g.arc(370,70,40,0,7);g.fill();g.fillStyle='#0C0818';g.fillRect(120,110,170,186);g.beginPath();g.moveTo(100,112);g.lineTo(205,30);g.lineTo(310,112);g.fill();g.fillStyle=Math.floor(t*3)%3?'#F4CB1B':'#5a4a10';g.fillRect(150,150,34,40);g.fillRect(226,150,34,40)},
 shop:(g,W,H,t)=>{const q=Math.floor(t*6);g.fillStyle=q%2?'#E2477F':'#D63A72';g.fillRect(0,0,W,H);KIT.burst(g,150,130,120,'#F4CB1B',13,q*.1);KIT.item(g,'chicken',150,130,150);g.fillStyle='#fff';g.font='900 64px Bowlby,sans-serif';g.textAlign='center';g.fillText('$9.99',350,130);g.font='900 34px Bowlby,sans-serif';g.fillText('WHOLE',350,190);g.fillText('CHICKEN',350,228)},
 snow:(g,W,H,t)=>{for(let y=0;y<H;y+=8)for(let x=0;x<W;x+=8){const v=Math.random()*255|0;g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(x,y,8,8)}},off:(g,W,H)=>{g.fillStyle='#0E0D14';g.fillRect(0,0,W,H)}};
const cast_=(SH,w,o)=>Object.assign(SH.API.cast[w],o);
