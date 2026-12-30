/* small sounds made on the spot */
const SND=(()=>{let c,out,on=true;const st=[0,2,4,7,9],hz=n=>262*Math.pow(2,(st[((n%5)+5)%5]+12*Math.floor(n/5))/12);
const wake=()=>{if(!c){const A=self.AudioContext||self.webkitAudioContext;if(!A)return;c=new A();out=c.createDynamicsCompressor();const g=c.createGain();g.gain.value=.5;out.connect(g);g.connect(c.destination)}if(c.state==='suspended')c.resume()};
const tone=(f,t,d,v,type='triangle',to)=>{if(!on||!c)return;const o=c.createOscillator(),g=c.createGain(),a=c.currentTime+t;o.type=type;o.frequency.setValueAtTime(f,a);if(to)o.frequency.exponentialRampToValueAtTime(to,a+d);g.gain.setValueAtTime(.0001,a);g.gain.exponentialRampToValueAtTime(v,a+.008);g.gain.exponentialRampToValueAtTime(.0001,a+d);o.connect(g);g.connect(out);o.start(a);o.stop(a+d+.02)};
let nb;const noise=(t,d,v,f,q=1)=>{if(!on||!c)return;if(!nb){nb=c.createBuffer(1,c.sampleRate*.5,c.sampleRate);const b=nb.getChannelData(0);for(let i=0;i<b.length;i++)b[i]=Math.random()*2-1}const s=c.createBufferSource(),b=c.createBiquadFilter(),g=c.createGain(),a=c.currentTime+t;s.buffer=nb;b.type='bandpass';b.frequency.value=f;b.Q.value=q;g.gain.setValueAtTime(v,a);g.gain.exponentialRampToValueAtTime(.0001,a+d);s.connect(b);b.connect(g);g.connect(out);s.start(a);s.stop(a+d)};
let bt=0;return{wake,set(v){on=v},get on(){return on},
 pick(){tone(520,0,.07,.2,'sine',760)},tick(x){tone(hz(x+3),0,.05,.13,'square')},thud(n){tone(150,0,.12,.5,'sine',60);noise(0,.06,.25,500);if(n>3)tone(90,.02,.18,.4,'sine',45)},
 rise(){tone(120,0,.14,.18,'sine',190)},no(){tone(190,0,.09,.2,'square',140);tone(140,.09,.12,.2,'square',110)},
 clear(m,n){const b=Math.min(14,m*2);for(let i=0;i<5+n;i++)tone(hz(b+i),i*.045,.28,.24);noise(.02,.22,.2,3200,.7);tone(hz(b-5),0,.35,.3,'sine')},
 meow(){tone(480,0,.16,.14,'sawtooth',860);tone(860,.15,.26,.13,'sawtooth',420)},boom(){tone(200,0,.5,.7,'sine',35);noise(0,.4,.6,300,.5)},
 grow(){[8,10,12].forEach((n,i)=>tone(hz(n),i*.06,.2,.12,'sine'))},free(){for(let i=0;i<10;i++)tone(hz(4+i),i*.05,.3,.2,'square')},level(){[5,7,9,10,12].forEach((n,i)=>tone(hz(n),i*.09,.4,.25))},
 over(){[9,7,5,2,0].forEach((n,i)=>tone(hz(n)/2,i*.13,.35,.3));noise(.1,.5,.5,250,.4)},beat(){tone(70,0,.12,.4,'sine',45);tone(65,.16,.12,.3,'sine',42)},cloth(){noise(0,.32,.22,1500,.6);noise(.12,.3,.16,2600,.6)},lift(){tone(400,0,.25,.25,'sine',1400)},
 groove(){const n=[0,0,3,0,2,0,4,3][bt%8];tone(hz(n)/2,0,.16,.22,'square');if(bt%2)noise(0,.04,.14,7000,.6);bt++}}})();
