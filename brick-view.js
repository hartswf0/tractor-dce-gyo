/*! Tractor DC. LDraw 3036, 3001, 3003, 3004, 3005, 3010 and the primitives in those parts. James Jessiman and contributors, CC BY 4.0 https://creativecommons.org/licenses/by/4.0/. Indexed and quantized triangles. Sources and credits in hello-world-notes.md.
The MIT License

Copyright © 2010-2024 three.js authors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.
*/
(()=>{var Ao=0,Zr=1,To=2;var Ja=1,Rr=2,Je=3,pn=0,ve=1,De=2,dn=0,jn=1,Jr=2,$r=3,Kr=4,Ro=5,An=100,Co=101,Po=102,Io=103,Lo=104,Uo=200,Do=201,No=202,Fo=203,fs=204,ps=205,Oo=206,Bo=207,zo=208,ko=209,Vo=210,Ho=211,Go=212,Wo=213,Xo=214,ms=0,gs=1,_s=2,ii=3,xs=4,vs=5,ys=6,Ms=7,$a=0,qo=1,Yo=2,fn=0,Zo=1,Jo=2,$o=3,Ko=4,Qo=5,jo=6,t1=7;var Ka=300,si=301,ri=302,Ss=303,bs=304,P0=306,ws=1e3,Cn=1001,Es=1002,Te=1003,e1=1004;var Di=1005;var Ne=1006,O0=1007;var Pn=1008;var je=1009,Qa=1010,ja=1011,bi=1012,Cr=1013,In=1014,Ke=1015,Ii=1016,Pr=1017,Ir=1018,ai=1020,to=35902,eo=1021,no=1022,Fe=1023,io=1024,so=1025,ti=1026,oi=1027,ro=1028,Lr=1029,ao=1030,Ur=1031;var Dr=1033,n0=33776,i0=33777,s0=33778,r0=33779,As=35840,Ts=35841,Rs=35842,Cs=35843,Ps=36196,Is=37492,Ls=37496,Us=37808,Ds=37809,Ns=37810,Fs=37811,Os=37812,Bs=37813,zs=37814,ks=37815,Vs=37816,Hs=37817,Gs=37818,Ws=37819,Xs=37820,qs=37821,a0=36492,Ys=36494,Zs=36495,oo=36283,Js=36284,$s=36285,Ks=36286;var c0=2300,Qs=2301,B0=2302,Qr=2400,jr=2401,ta=2402;var n1=3200,i1=3201;var co=0,s1=1,hn="",ze="srgb",_n="srgb-linear",Nr="display-p3",I0="display-p3-linear",l0="linear",Kt="srgb",h0="rec709",u0="p3";var On=7680;var ea=519,r1=512,a1=513,o1=514,lo=515,c1=516,l1=517,h1=518,u1=519,na=35044;var ia="300 es",Qe=2e3,d0=2001,mn=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){if(this._listeners===void 0)return!1;let n=this._listeners;return n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){if(this._listeners===void 0)return;let s=this._listeners[t];if(s!==void 0){let r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){if(this._listeners===void 0)return;let n=this._listeners[t.type];if(n!==void 0){t.target=this;let s=n.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,t);t.target=null}}},he=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],sa=1234567,yi=Math.PI/180,wi=180/Math.PI;function di(){let i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(he[i&255]+he[i>>8&255]+he[i>>16&255]+he[i>>24&255]+"-"+he[t&255]+he[t>>8&255]+"-"+he[t>>16&15|64]+he[t>>24&255]+"-"+he[e&63|128]+he[e>>8&255]+"-"+he[e>>16&255]+he[e>>24&255]+he[n&255]+he[n>>8&255]+he[n>>16&255]+he[n>>24&255]).toLowerCase()}function pe(i,t,e){return Math.max(t,Math.min(e,i))}function Fr(i,t){return(i%t+t)%t}function d1(i,t,e,n,s){return n+(i-t)*(s-n)/(e-t)}function f1(i,t,e){return i!==t?(e-i)/(t-i):0}function Mi(i,t,e){return(1-e)*i+e*t}function p1(i,t,e,n){return Mi(i,t,1-Math.exp(-e*n))}function m1(i,t=1){return t-Math.abs(Fr(i,t*2)-t)}function g1(i,t,e){return i<=t?0:i>=e?1:(i=(i-t)/(e-t),i*i*(3-2*i))}function _1(i,t,e){return i<=t?0:i>=e?1:(i=(i-t)/(e-t),i*i*i*(i*(i*6-15)+10))}function x1(i,t){return i+Math.floor(Math.random()*(t-i+1))}function v1(i,t){return i+Math.random()*(t-i)}function y1(i){return i*(.5-Math.random())}function M1(i){i!==void 0&&(sa=i);let t=sa+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function S1(i){return i*yi}function b1(i){return i*wi}function w1(i){return(i&i-1)===0&&i!==0}function E1(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))}function A1(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function T1(i,t,e,n,s){let r=Math.cos,a=Math.sin,o=r(e/2),c=a(e/2),l=r((t+n)/2),h=a((t+n)/2),p=r((t-n)/2),f=a((t-n)/2),m=r((n-t)/2),x=a((n-t)/2);switch(s){case"XYX":i.set(o*h,c*p,c*f,o*l);break;case"YZY":i.set(c*f,o*h,c*p,o*l);break;case"ZXZ":i.set(c*p,c*f,o*h,o*l);break;case"XZX":i.set(o*h,c*x,c*m,o*l);break;case"YXY":i.set(c*m,o*h,c*x,o*l);break;case"ZYZ":i.set(c*x,c*m,o*h,o*l);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function Kn(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function de(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}var ho={DEG2RAD:yi,RAD2DEG:wi,generateUUID:di,clamp:pe,euclideanModulo:Fr,mapLinear:d1,inverseLerp:f1,lerp:Mi,damp:p1,pingpong:m1,smoothstep:g1,smootherstep:_1,randInt:x1,randFloat:v1,randFloatSpread:y1,seededRandom:M1,degToRad:S1,radToDeg:b1,isPowerOfTwo:w1,ceilPowerOfTwo:E1,floorPowerOfTwo:A1,setQuaternionFromProperEuler:T1,normalize:de,denormalize:Kn},Vt=class i{constructor(t=0,e=0){i.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6],this.y=s[1]*e+s[4]*n+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(pe(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),s=Math.sin(e),r=this.x-t.x,a=this.y-t.y;return this.x=r*n-a*s+t.x,this.y=r*s+a*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},It=class i{constructor(t,e,n,s,r,a,o,c,l){i.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,a,o,c,l)}set(t,e,n,s,r,a,o,c,l){let h=this.elements;return h[0]=t,h[1]=s,h[2]=o,h[3]=e,h[4]=r,h[5]=c,h[6]=n,h[7]=a,h[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,a=n[0],o=n[3],c=n[6],l=n[1],h=n[4],p=n[7],f=n[2],m=n[5],x=n[8],M=s[0],d=s[3],u=s[6],A=s[1],S=s[4],E=s[7],O=s[2],T=s[5],w=s[8];return r[0]=a*M+o*A+c*O,r[3]=a*d+o*S+c*T,r[6]=a*u+o*E+c*w,r[1]=l*M+h*A+p*O,r[4]=l*d+h*S+p*T,r[7]=l*u+h*E+p*w,r[2]=f*M+m*A+x*O,r[5]=f*d+m*S+x*T,r[8]=f*u+m*E+x*w,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],c=t[6],l=t[7],h=t[8];return e*a*h-e*o*l-n*r*h+n*o*c+s*r*l-s*a*c}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],c=t[6],l=t[7],h=t[8],p=h*a-o*l,f=o*c-h*r,m=l*r-a*c,x=e*p+n*f+s*m;if(x===0)return this.set(0,0,0,0,0,0,0,0,0);let M=1/x;return t[0]=p*M,t[1]=(s*l-h*n)*M,t[2]=(o*n-s*a)*M,t[3]=f*M,t[4]=(h*e-s*c)*M,t[5]=(s*r-o*e)*M,t[6]=m*M,t[7]=(n*c-l*e)*M,t[8]=(a*e-n*r)*M,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,s,r,a,o){let c=Math.cos(r),l=Math.sin(r);return this.set(n*c,n*l,-n*(c*a+l*o)+a+t,-s*l,s*c,-s*(-l*a+c*o)+o+e,0,0,1),this}scale(t,e){return this.premultiply(z0.makeScale(t,e)),this}rotate(t){return this.premultiply(z0.makeRotation(-t)),this}translate(t,e){return this.premultiply(z0.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<9;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}},z0=new It;function uo(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}function f0(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function R1(){let i=f0("canvas");return i.style.display="block",i}var ra={};function o0(i){i in ra||(ra[i]=!0,console.warn(i))}function C1(i,t,e){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(t,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}function P1(i){let t=i.elements;t[2]=.5*t[2]+.5*t[3],t[6]=.5*t[6]+.5*t[7],t[10]=.5*t[10]+.5*t[11],t[14]=.5*t[14]+.5*t[15]}function I1(i){let t=i.elements;t[11]===-1?(t[10]=-t[10]-1,t[14]=-t[14]):(t[10]=-t[10],t[14]=-t[14]+1)}var aa=new It().set(.8224621,.177538,0,.0331941,.9668058,0,.0170827,.0723974,.9105199),oa=new It().set(1.2249401,-.2249404,0,-.0420569,1.0420571,0,-.0196376,-.0786361,1.0982735),pi={[_n]:{transfer:l0,primaries:h0,luminanceCoefficients:[.2126,.7152,.0722],toReference:i=>i,fromReference:i=>i},[ze]:{transfer:Kt,primaries:h0,luminanceCoefficients:[.2126,.7152,.0722],toReference:i=>i.convertSRGBToLinear(),fromReference:i=>i.convertLinearToSRGB()},[I0]:{transfer:l0,primaries:u0,luminanceCoefficients:[.2289,.6917,.0793],toReference:i=>i.applyMatrix3(oa),fromReference:i=>i.applyMatrix3(aa)},[Nr]:{transfer:Kt,primaries:u0,luminanceCoefficients:[.2289,.6917,.0793],toReference:i=>i.convertSRGBToLinear().applyMatrix3(oa),fromReference:i=>i.applyMatrix3(aa).convertLinearToSRGB()}},L1=new Set([_n,I0]),qt={enabled:!0,_workingColorSpace:_n,get workingColorSpace(){return this._workingColorSpace},set workingColorSpace(i){if(!L1.has(i))throw new Error(`Unsupported working color space, "${i}".`);this._workingColorSpace=i},convert:function(i,t,e){if(this.enabled===!1||t===e||!t||!e)return i;let n=pi[t].toReference,s=pi[e].fromReference;return s(n(i))},fromWorkingColorSpace:function(i,t){return this.convert(i,this._workingColorSpace,t)},toWorkingColorSpace:function(i,t){return this.convert(i,t,this._workingColorSpace)},getPrimaries:function(i){return pi[i].primaries},getTransfer:function(i){return i===hn?l0:pi[i].transfer},getLuminanceCoefficients:function(i,t=this._workingColorSpace){return i.fromArray(pi[t].luminanceCoefficients)}};function ei(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function k0(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var Bn,js=class{static getDataURL(t){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let e;if(t instanceof HTMLCanvasElement)e=t;else{Bn===void 0&&(Bn=f0("canvas")),Bn.width=t.width,Bn.height=t.height;let n=Bn.getContext("2d");t instanceof ImageData?n.putImageData(t,0,0):n.drawImage(t,0,0,t.width,t.height),e=Bn}return e.width>2048||e.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",t),e.toDataURL("image/jpeg",.6)):e.toDataURL("image/png")}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=f0("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let s=n.getImageData(0,0,t.width,t.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=ei(r[a]/255)*255;return n.putImageData(s,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(ei(e[n]/255)*255):e[n]=ei(e[n]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},U1=0,p0=class{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:U1++}),this.uuid=di(),this.data=t,this.dataReady=!0,this.version=0}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(V0(s[a].image)):r.push(V0(s[a]))}else r=V0(s);n.url=r}return e||(t.images[this.uuid]=n),n}};function V0(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?js.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var D1=0,Ce=class i extends mn{constructor(t=i.DEFAULT_IMAGE,e=i.DEFAULT_MAPPING,n=Cn,s=Cn,r=Ne,a=Pn,o=Fe,c=je,l=i.DEFAULT_ANISOTROPY,h=hn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:D1++}),this.uuid=di(),this.name="",this.source=new p0(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=l,this.format=o,this.internalFormat=null,this.type=c,this.offset=new Vt(0,0),this.repeat=new Vt(1,1),this.center=new Vt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new It,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Ka)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case ws:t.x=t.x-Math.floor(t.x);break;case Cn:t.x=t.x<0?0:1;break;case Es:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case ws:t.y=t.y-Math.floor(t.y);break;case Cn:t.y=t.y<0?0:1;break;case Es:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};Ce.DEFAULT_IMAGE=null;Ce.DEFAULT_MAPPING=Ka;Ce.DEFAULT_ANISOTROPY=1;var ee=class i{constructor(t=0,e=0,n=0,s=1){i.prototype.isVector4=!0,this.x=t,this.y=e,this.z=n,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,s){return this.x=t,this.y=e,this.z=n,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=this.w,a=t.elements;return this.x=a[0]*e+a[4]*n+a[8]*s+a[12]*r,this.y=a[1]*e+a[5]*n+a[9]*s+a[13]*r,this.z=a[2]*e+a[6]*n+a[10]*s+a[14]*r,this.w=a[3]*e+a[7]*n+a[11]*s+a[15]*r,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,s,r,c=t.elements,l=c[0],h=c[4],p=c[8],f=c[1],m=c[5],x=c[9],M=c[2],d=c[6],u=c[10];if(Math.abs(h-f)<.01&&Math.abs(p-M)<.01&&Math.abs(x-d)<.01){if(Math.abs(h+f)<.1&&Math.abs(p+M)<.1&&Math.abs(x+d)<.1&&Math.abs(l+m+u-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let S=(l+1)/2,E=(m+1)/2,O=(u+1)/2,T=(h+f)/4,w=(p+M)/4,L=(x+d)/4;return S>E&&S>O?S<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(S),s=T/n,r=w/n):E>O?E<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(E),n=T/s,r=L/s):O<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(O),n=w/r,s=L/r),this.set(n,s,r,e),this}let A=Math.sqrt((d-x)*(d-x)+(p-M)*(p-M)+(f-h)*(f-h));return Math.abs(A)<.001&&(A=1),this.x=(d-x)/A,this.y=(p-M)/A,this.z=(f-h)/A,this.w=Math.acos((l+m+u-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this.w=Math.max(t.w,Math.min(e.w,this.w)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this.w=Math.max(t,Math.min(e,this.w)),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},tr=class extends mn{constructor(t=1,e=1,n={}){super(),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=1,this.scissor=new ee(0,0,t,e),this.scissorTest=!1,this.viewport=new ee(0,0,t,e);let s={width:t,height:e,depth:1};n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Ne,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},n);let r=new Ce(s,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace);r.flipY=!1,r.generateMipmaps=n.generateMipmaps,r.internalFormat=n.internalFormat,this.textures=[];let a=n.count;for(let o=0;o<a;o++)this.textures[o]=r.clone(),this.textures[o].isRenderTargetTexture=!0;this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.depthTexture=n.depthTexture,this.samples=n.samples}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=t,this.textures[s].image.height=e,this.textures[s].image.depth=n;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let n=0,s=t.textures.length;n<s;n++)this.textures[n]=t.textures[n].clone(),this.textures[n].isRenderTargetTexture=!0;let e=Object.assign({},t.texture.image);return this.texture.source=new p0(e),this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},tn=class extends tr{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}},m0=class extends Ce{constructor(t=null,e=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=Te,this.minFilter=Te,this.wrapR=Cn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var er=class extends Ce{constructor(t=null,e=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=Te,this.minFilter=Te,this.wrapR=Cn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var gn=class{constructor(t=0,e=0,n=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=s}static slerpFlat(t,e,n,s,r,a,o){let c=n[s+0],l=n[s+1],h=n[s+2],p=n[s+3],f=r[a+0],m=r[a+1],x=r[a+2],M=r[a+3];if(o===0){t[e+0]=c,t[e+1]=l,t[e+2]=h,t[e+3]=p;return}if(o===1){t[e+0]=f,t[e+1]=m,t[e+2]=x,t[e+3]=M;return}if(p!==M||c!==f||l!==m||h!==x){let d=1-o,u=c*f+l*m+h*x+p*M,A=u>=0?1:-1,S=1-u*u;if(S>Number.EPSILON){let O=Math.sqrt(S),T=Math.atan2(O,u*A);d=Math.sin(d*T)/O,o=Math.sin(o*T)/O}let E=o*A;if(c=c*d+f*E,l=l*d+m*E,h=h*d+x*E,p=p*d+M*E,d===1-o){let O=1/Math.sqrt(c*c+l*l+h*h+p*p);c*=O,l*=O,h*=O,p*=O}}t[e]=c,t[e+1]=l,t[e+2]=h,t[e+3]=p}static multiplyQuaternionsFlat(t,e,n,s,r,a){let o=n[s],c=n[s+1],l=n[s+2],h=n[s+3],p=r[a],f=r[a+1],m=r[a+2],x=r[a+3];return t[e]=o*x+h*p+c*m-l*f,t[e+1]=c*x+h*f+l*p-o*m,t[e+2]=l*x+h*m+o*f-c*p,t[e+3]=h*x-o*p-c*f-l*m,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,s){return this._x=t,this._y=e,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,s=t._y,r=t._z,a=t._order,o=Math.cos,c=Math.sin,l=o(n/2),h=o(s/2),p=o(r/2),f=c(n/2),m=c(s/2),x=c(r/2);switch(a){case"XYZ":this._x=f*h*p+l*m*x,this._y=l*m*p-f*h*x,this._z=l*h*x+f*m*p,this._w=l*h*p-f*m*x;break;case"YXZ":this._x=f*h*p+l*m*x,this._y=l*m*p-f*h*x,this._z=l*h*x-f*m*p,this._w=l*h*p+f*m*x;break;case"ZXY":this._x=f*h*p-l*m*x,this._y=l*m*p+f*h*x,this._z=l*h*x+f*m*p,this._w=l*h*p-f*m*x;break;case"ZYX":this._x=f*h*p-l*m*x,this._y=l*m*p+f*h*x,this._z=l*h*x-f*m*p,this._w=l*h*p+f*m*x;break;case"YZX":this._x=f*h*p+l*m*x,this._y=l*m*p+f*h*x,this._z=l*h*x-f*m*p,this._w=l*h*p-f*m*x;break;case"XZY":this._x=f*h*p-l*m*x,this._y=l*m*p-f*h*x,this._z=l*h*x+f*m*p,this._w=l*h*p+f*m*x;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,s=Math.sin(n);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],s=e[4],r=e[8],a=e[1],o=e[5],c=e[9],l=e[2],h=e[6],p=e[10],f=n+o+p;if(f>0){let m=.5/Math.sqrt(f+1);this._w=.25/m,this._x=(h-c)*m,this._y=(r-l)*m,this._z=(a-s)*m}else if(n>o&&n>p){let m=2*Math.sqrt(1+n-o-p);this._w=(h-c)/m,this._x=.25*m,this._y=(s+a)/m,this._z=(r+l)/m}else if(o>p){let m=2*Math.sqrt(1+o-n-p);this._w=(r-l)/m,this._x=(s+a)/m,this._y=.25*m,this._z=(c+h)/m}else{let m=2*Math.sqrt(1+p-n-o);this._w=(a-s)/m,this._x=(r+l)/m,this._y=(c+h)/m,this._z=.25*m}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<Number.EPSILON?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(pe(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let s=Math.min(1,e/n);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,s=t._y,r=t._z,a=t._w,o=e._x,c=e._y,l=e._z,h=e._w;return this._x=n*h+a*o+s*l-r*c,this._y=s*h+a*c+r*o-n*l,this._z=r*h+a*l+n*c-s*o,this._w=a*h-n*o-s*c-r*l,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);let n=this._x,s=this._y,r=this._z,a=this._w,o=a*t._w+n*t._x+s*t._y+r*t._z;if(o<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,o=-o):this.copy(t),o>=1)return this._w=a,this._x=n,this._y=s,this._z=r,this;let c=1-o*o;if(c<=Number.EPSILON){let m=1-e;return this._w=m*a+e*this._w,this._x=m*n+e*this._x,this._y=m*s+e*this._y,this._z=m*r+e*this._z,this.normalize(),this}let l=Math.sqrt(c),h=Math.atan2(l,o),p=Math.sin((1-e)*h)/l,f=Math.sin(e*h)/l;return this._w=a*p+this._w*f,this._x=n*p+this._x*f,this._y=s*p+this._y*f,this._z=r*p+this._z*f,this._onChangeCallback(),this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},N=class i{constructor(t=0,e=0,n=0){i.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(ca.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(ca.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*s,this.y=r[1]*e+r[4]*n+r[7]*s,this.z=r[2]*e+r[5]*n+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=t.elements,a=1/(r[3]*e+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*s+r[12])*a,this.y=(r[1]*e+r[5]*n+r[9]*s+r[13])*a,this.z=(r[2]*e+r[6]*n+r[10]*s+r[14])*a,this}applyQuaternion(t){let e=this.x,n=this.y,s=this.z,r=t.x,a=t.y,o=t.z,c=t.w,l=2*(a*s-o*n),h=2*(o*e-r*s),p=2*(r*n-a*e);return this.x=e+c*l+a*p-o*h,this.y=n+c*h+o*l-r*p,this.z=s+c*p+r*h-a*l,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*s,this.y=r[1]*e+r[5]*n+r[9]*s,this.z=r[2]*e+r[6]*n+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,s=t.y,r=t.z,a=e.x,o=e.y,c=e.z;return this.x=s*c-r*o,this.y=r*a-n*c,this.z=n*o-s*a,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return H0.copy(this).projectOnVector(t),this.sub(H0)}reflect(t){return this.sub(H0.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(pe(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,s=this.z-t.z;return e*e+n*n+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let s=Math.sin(e)*t;return this.x=s*Math.sin(n),this.y=Math.cos(e)*t,this.z=s*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},H0=new N,ca=new gn,Ln=class{constructor(t=new N(1/0,1/0,1/0),e=new N(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(Ie.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(Ie.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=Ie.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,Ie):Ie.fromBufferAttribute(r,a),Ie.applyMatrix4(t.matrixWorld),this.expandByPoint(Ie);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Ni.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Ni.copy(n.boundingBox)),Ni.applyMatrix4(t.matrixWorld),this.union(Ni)}let s=t.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,Ie),Ie.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(mi),Fi.subVectors(this.max,mi),zn.subVectors(t.a,mi),kn.subVectors(t.b,mi),Vn.subVectors(t.c,mi),sn.subVectors(kn,zn),rn.subVectors(Vn,kn),vn.subVectors(zn,Vn);let e=[0,-sn.z,sn.y,0,-rn.z,rn.y,0,-vn.z,vn.y,sn.z,0,-sn.x,rn.z,0,-rn.x,vn.z,0,-vn.x,-sn.y,sn.x,0,-rn.y,rn.x,0,-vn.y,vn.x,0];return!G0(e,zn,kn,Vn,Fi)||(e=[1,0,0,0,1,0,0,0,1],!G0(e,zn,kn,Vn,Fi))?!1:(Oi.crossVectors(sn,rn),e=[Oi.x,Oi.y,Oi.z],G0(e,zn,kn,Vn,Fi))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Ie).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Ie).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(We[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),We[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),We[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),We[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),We[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),We[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),We[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),We[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(We),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}},We=[new N,new N,new N,new N,new N,new N,new N,new N],Ie=new N,Ni=new Ln,zn=new N,kn=new N,Vn=new N,sn=new N,rn=new N,vn=new N,mi=new N,Fi=new N,Oi=new N,yn=new N;function G0(i,t,e,n,s){for(let r=0,a=i.length-3;r<=a;r+=3){yn.fromArray(i,r);let o=s.x*Math.abs(yn.x)+s.y*Math.abs(yn.y)+s.z*Math.abs(yn.z),c=t.dot(yn),l=e.dot(yn),h=n.dot(yn);if(Math.max(-Math.max(c,l,h),Math.min(c,l,h))>o)return!1}return!0}var N1=new Ln,gi=new N,W0=new N,Ei=class{constructor(t=new N,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):N1.setFromPoints(t).getCenter(n);let s=0;for(let r=0,a=t.length;r<a;r++)s=Math.max(s,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;gi.subVectors(t,this.center);let e=gi.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),s=(n-this.radius)*.5;this.center.addScaledVector(gi,s/n),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(W0.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(gi.copy(t.center).add(W0)),this.expandByPoint(gi.copy(t.center).sub(W0))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}},Xe=new N,X0=new N,Bi=new N,an=new N,q0=new N,zi=new N,Y0=new N,g0=class{constructor(t=new N,e=new N(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Xe)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=Xe.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Xe.copy(this.origin).addScaledVector(this.direction,e),Xe.distanceToSquared(t))}distanceSqToSegment(t,e,n,s){X0.copy(t).add(e).multiplyScalar(.5),Bi.copy(e).sub(t).normalize(),an.copy(this.origin).sub(X0);let r=t.distanceTo(e)*.5,a=-this.direction.dot(Bi),o=an.dot(this.direction),c=-an.dot(Bi),l=an.lengthSq(),h=Math.abs(1-a*a),p,f,m,x;if(h>0)if(p=a*c-o,f=a*o-c,x=r*h,p>=0)if(f>=-x)if(f<=x){let M=1/h;p*=M,f*=M,m=p*(p+a*f+2*o)+f*(a*p+f+2*c)+l}else f=r,p=Math.max(0,-(a*f+o)),m=-p*p+f*(f+2*c)+l;else f=-r,p=Math.max(0,-(a*f+o)),m=-p*p+f*(f+2*c)+l;else f<=-x?(p=Math.max(0,-(-a*r+o)),f=p>0?-r:Math.min(Math.max(-r,-c),r),m=-p*p+f*(f+2*c)+l):f<=x?(p=0,f=Math.min(Math.max(-r,-c),r),m=f*(f+2*c)+l):(p=Math.max(0,-(a*r+o)),f=p>0?r:Math.min(Math.max(-r,-c),r),m=-p*p+f*(f+2*c)+l);else f=a>0?-r:r,p=Math.max(0,-(a*f+o)),m=-p*p+f*(f+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,p),s&&s.copy(X0).addScaledVector(Bi,f),m}intersectSphere(t,e){Xe.subVectors(t.center,this.origin);let n=Xe.dot(this.direction),s=Xe.dot(Xe)-n*n,r=t.radius*t.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=n-a,c=n+a;return c<0?null:o<0?this.at(c,e):this.at(o,e)}intersectsSphere(t){return this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,s,r,a,o,c,l=1/this.direction.x,h=1/this.direction.y,p=1/this.direction.z,f=this.origin;return l>=0?(n=(t.min.x-f.x)*l,s=(t.max.x-f.x)*l):(n=(t.max.x-f.x)*l,s=(t.min.x-f.x)*l),h>=0?(r=(t.min.y-f.y)*h,a=(t.max.y-f.y)*h):(r=(t.max.y-f.y)*h,a=(t.min.y-f.y)*h),n>a||r>s||((r>n||isNaN(n))&&(n=r),(a<s||isNaN(s))&&(s=a),p>=0?(o=(t.min.z-f.z)*p,c=(t.max.z-f.z)*p):(o=(t.max.z-f.z)*p,c=(t.min.z-f.z)*p),n>c||o>s)||((o>n||n!==n)&&(n=o),(c<s||s!==s)&&(s=c),s<0)?null:this.at(n>=0?n:s,e)}intersectsBox(t){return this.intersectBox(t,Xe)!==null}intersectTriangle(t,e,n,s,r){q0.subVectors(e,t),zi.subVectors(n,t),Y0.crossVectors(q0,zi);let a=this.direction.dot(Y0),o;if(a>0){if(s)return null;o=1}else if(a<0)o=-1,a=-a;else return null;an.subVectors(this.origin,t);let c=o*this.direction.dot(zi.crossVectors(an,zi));if(c<0)return null;let l=o*this.direction.dot(q0.cross(an));if(l<0||c+l>a)return null;let h=-o*an.dot(Y0);return h<0?null:this.at(h/a,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},jt=class i{constructor(t,e,n,s,r,a,o,c,l,h,p,f,m,x,M,d){i.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,a,o,c,l,h,p,f,m,x,M,d)}set(t,e,n,s,r,a,o,c,l,h,p,f,m,x,M,d){let u=this.elements;return u[0]=t,u[4]=e,u[8]=n,u[12]=s,u[1]=r,u[5]=a,u[9]=o,u[13]=c,u[2]=l,u[6]=h,u[10]=p,u[14]=f,u[3]=m,u[7]=x,u[11]=M,u[15]=d,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){let e=this.elements,n=t.elements,s=1/Hn.setFromMatrixColumn(t,0).length(),r=1/Hn.setFromMatrixColumn(t,1).length(),a=1/Hn.setFromMatrixColumn(t,2).length();return e[0]=n[0]*s,e[1]=n[1]*s,e[2]=n[2]*s,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*a,e[9]=n[9]*a,e[10]=n[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,s=t.y,r=t.z,a=Math.cos(n),o=Math.sin(n),c=Math.cos(s),l=Math.sin(s),h=Math.cos(r),p=Math.sin(r);if(t.order==="XYZ"){let f=a*h,m=a*p,x=o*h,M=o*p;e[0]=c*h,e[4]=-c*p,e[8]=l,e[1]=m+x*l,e[5]=f-M*l,e[9]=-o*c,e[2]=M-f*l,e[6]=x+m*l,e[10]=a*c}else if(t.order==="YXZ"){let f=c*h,m=c*p,x=l*h,M=l*p;e[0]=f+M*o,e[4]=x*o-m,e[8]=a*l,e[1]=a*p,e[5]=a*h,e[9]=-o,e[2]=m*o-x,e[6]=M+f*o,e[10]=a*c}else if(t.order==="ZXY"){let f=c*h,m=c*p,x=l*h,M=l*p;e[0]=f-M*o,e[4]=-a*p,e[8]=x+m*o,e[1]=m+x*o,e[5]=a*h,e[9]=M-f*o,e[2]=-a*l,e[6]=o,e[10]=a*c}else if(t.order==="ZYX"){let f=a*h,m=a*p,x=o*h,M=o*p;e[0]=c*h,e[4]=x*l-m,e[8]=f*l+M,e[1]=c*p,e[5]=M*l+f,e[9]=m*l-x,e[2]=-l,e[6]=o*c,e[10]=a*c}else if(t.order==="YZX"){let f=a*c,m=a*l,x=o*c,M=o*l;e[0]=c*h,e[4]=M-f*p,e[8]=x*p+m,e[1]=p,e[5]=a*h,e[9]=-o*h,e[2]=-l*h,e[6]=m*p+x,e[10]=f-M*p}else if(t.order==="XZY"){let f=a*c,m=a*l,x=o*c,M=o*l;e[0]=c*h,e[4]=-p,e[8]=l*h,e[1]=f*p+M,e[5]=a*h,e[9]=m*p-x,e[2]=x*p-m,e[6]=o*h,e[10]=M*p+f}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(F1,t,O1)}lookAt(t,e,n){let s=this.elements;return Se.subVectors(t,e),Se.lengthSq()===0&&(Se.z=1),Se.normalize(),on.crossVectors(n,Se),on.lengthSq()===0&&(Math.abs(n.z)===1?Se.x+=1e-4:Se.z+=1e-4,Se.normalize(),on.crossVectors(n,Se)),on.normalize(),ki.crossVectors(Se,on),s[0]=on.x,s[4]=ki.x,s[8]=Se.x,s[1]=on.y,s[5]=ki.y,s[9]=Se.y,s[2]=on.z,s[6]=ki.z,s[10]=Se.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,a=n[0],o=n[4],c=n[8],l=n[12],h=n[1],p=n[5],f=n[9],m=n[13],x=n[2],M=n[6],d=n[10],u=n[14],A=n[3],S=n[7],E=n[11],O=n[15],T=s[0],w=s[4],L=s[8],Z=s[12],g=s[1],y=s[5],z=s[9],B=s[13],V=s[2],J=s[6],k=s[10],Q=s[14],H=s[3],rt=s[7],lt=s[11],pt=s[15];return r[0]=a*T+o*g+c*V+l*H,r[4]=a*w+o*y+c*J+l*rt,r[8]=a*L+o*z+c*k+l*lt,r[12]=a*Z+o*B+c*Q+l*pt,r[1]=h*T+p*g+f*V+m*H,r[5]=h*w+p*y+f*J+m*rt,r[9]=h*L+p*z+f*k+m*lt,r[13]=h*Z+p*B+f*Q+m*pt,r[2]=x*T+M*g+d*V+u*H,r[6]=x*w+M*y+d*J+u*rt,r[10]=x*L+M*z+d*k+u*lt,r[14]=x*Z+M*B+d*Q+u*pt,r[3]=A*T+S*g+E*V+O*H,r[7]=A*w+S*y+E*J+O*rt,r[11]=A*L+S*z+E*k+O*lt,r[15]=A*Z+S*B+E*Q+O*pt,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[12],a=t[1],o=t[5],c=t[9],l=t[13],h=t[2],p=t[6],f=t[10],m=t[14],x=t[3],M=t[7],d=t[11],u=t[15];return x*(+r*c*p-s*l*p-r*o*f+n*l*f+s*o*m-n*c*m)+M*(+e*c*m-e*l*f+r*a*f-s*a*m+s*l*h-r*c*h)+d*(+e*l*p-e*o*m-r*a*p+n*a*m+r*o*h-n*l*h)+u*(-s*o*h-e*c*p+e*o*f+s*a*p-n*a*f+n*c*h)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],c=t[6],l=t[7],h=t[8],p=t[9],f=t[10],m=t[11],x=t[12],M=t[13],d=t[14],u=t[15],A=p*d*l-M*f*l+M*c*m-o*d*m-p*c*u+o*f*u,S=x*f*l-h*d*l-x*c*m+a*d*m+h*c*u-a*f*u,E=h*M*l-x*p*l+x*o*m-a*M*m-h*o*u+a*p*u,O=x*p*c-h*M*c-x*o*f+a*M*f+h*o*d-a*p*d,T=e*A+n*S+s*E+r*O;if(T===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let w=1/T;return t[0]=A*w,t[1]=(M*f*r-p*d*r-M*s*m+n*d*m+p*s*u-n*f*u)*w,t[2]=(o*d*r-M*c*r+M*s*l-n*d*l-o*s*u+n*c*u)*w,t[3]=(p*c*r-o*f*r-p*s*l+n*f*l+o*s*m-n*c*m)*w,t[4]=S*w,t[5]=(h*d*r-x*f*r+x*s*m-e*d*m-h*s*u+e*f*u)*w,t[6]=(x*c*r-a*d*r-x*s*l+e*d*l+a*s*u-e*c*u)*w,t[7]=(a*f*r-h*c*r+h*s*l-e*f*l-a*s*m+e*c*m)*w,t[8]=E*w,t[9]=(x*p*r-h*M*r-x*n*m+e*M*m+h*n*u-e*p*u)*w,t[10]=(a*M*r-x*o*r+x*n*l-e*M*l-a*n*u+e*o*u)*w,t[11]=(h*o*r-a*p*r-h*n*l+e*p*l+a*n*m-e*o*m)*w,t[12]=O*w,t[13]=(h*M*s-x*p*s+x*n*f-e*M*f-h*n*d+e*p*d)*w,t[14]=(x*o*s-a*M*s-x*n*c+e*M*c+a*n*d-e*o*d)*w,t[15]=(a*p*s-h*o*s+h*n*c-e*p*c-a*n*f+e*o*f)*w,this}scale(t){let e=this.elements,n=t.x,s=t.y,r=t.z;return e[0]*=n,e[4]*=s,e[8]*=r,e[1]*=n,e[5]*=s,e[9]*=r,e[2]*=n,e[6]*=s,e[10]*=r,e[3]*=n,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,s))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),s=Math.sin(e),r=1-n,a=t.x,o=t.y,c=t.z,l=r*a,h=r*o;return this.set(l*a+n,l*o-s*c,l*c+s*o,0,l*o+s*c,h*o+n,h*c-s*a,0,l*c-s*o,h*c+s*a,r*c*c+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,s,r,a){return this.set(1,n,r,0,t,1,a,0,e,s,1,0,0,0,0,1),this}compose(t,e,n){let s=this.elements,r=e._x,a=e._y,o=e._z,c=e._w,l=r+r,h=a+a,p=o+o,f=r*l,m=r*h,x=r*p,M=a*h,d=a*p,u=o*p,A=c*l,S=c*h,E=c*p,O=n.x,T=n.y,w=n.z;return s[0]=(1-(M+u))*O,s[1]=(m+E)*O,s[2]=(x-S)*O,s[3]=0,s[4]=(m-E)*T,s[5]=(1-(f+u))*T,s[6]=(d+A)*T,s[7]=0,s[8]=(x+S)*w,s[9]=(d-A)*w,s[10]=(1-(f+M))*w,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,n){let s=this.elements,r=Hn.set(s[0],s[1],s[2]).length(),a=Hn.set(s[4],s[5],s[6]).length(),o=Hn.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),t.x=s[12],t.y=s[13],t.z=s[14],Le.copy(this);let l=1/r,h=1/a,p=1/o;return Le.elements[0]*=l,Le.elements[1]*=l,Le.elements[2]*=l,Le.elements[4]*=h,Le.elements[5]*=h,Le.elements[6]*=h,Le.elements[8]*=p,Le.elements[9]*=p,Le.elements[10]*=p,e.setFromRotationMatrix(Le),n.x=r,n.y=a,n.z=o,this}makePerspective(t,e,n,s,r,a,o=Qe){let c=this.elements,l=2*r/(e-t),h=2*r/(n-s),p=(e+t)/(e-t),f=(n+s)/(n-s),m,x;if(o===Qe)m=-(a+r)/(a-r),x=-2*a*r/(a-r);else if(o===d0)m=-a/(a-r),x=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=l,c[4]=0,c[8]=p,c[12]=0,c[1]=0,c[5]=h,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=m,c[14]=x,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,n,s,r,a,o=Qe){let c=this.elements,l=1/(e-t),h=1/(n-s),p=1/(a-r),f=(e+t)*l,m=(n+s)*h,x,M;if(o===Qe)x=(a+r)*p,M=-2*p;else if(o===d0)x=r*p,M=-1*p;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=2*l,c[4]=0,c[8]=0,c[12]=-f,c[1]=0,c[5]=2*h,c[9]=0,c[13]=-m,c[2]=0,c[6]=0,c[10]=M,c[14]=-x,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<16;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}},Hn=new N,Le=new jt,F1=new N(0,0,0),O1=new N(1,1,1),on=new N,ki=new N,Se=new N,la=new jt,ha=new gn,Ve=class i{constructor(t=0,e=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,s=this._order){return this._x=t,this._y=e,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let s=t.elements,r=s[0],a=s[4],o=s[8],c=s[1],l=s[5],h=s[9],p=s[2],f=s[6],m=s[10];switch(e){case"XYZ":this._y=Math.asin(pe(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,m),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(f,l),this._z=0);break;case"YXZ":this._x=Math.asin(-pe(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,m),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-p,r),this._z=0);break;case"ZXY":this._x=Math.asin(pe(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-p,m),this._z=Math.atan2(-a,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-pe(p,-1,1)),Math.abs(p)<.9999999?(this._x=Math.atan2(f,m),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-a,l));break;case"YZX":this._z=Math.asin(pe(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-h,l),this._y=Math.atan2(-p,r)):(this._x=0,this._y=Math.atan2(o,m));break;case"XZY":this._z=Math.asin(-pe(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(f,l),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,m),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return la.makeRotationFromQuaternion(t),this.setFromRotationMatrix(la,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return ha.setFromEuler(this),this.setFromQuaternion(ha,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Ve.DEFAULT_ORDER="XYZ";var Ai=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},B1=0,ua=new N,Gn=new gn,qe=new jt,Vi=new N,_i=new N,z1=new N,k1=new gn,da=new N(1,0,0),fa=new N(0,1,0),pa=new N(0,0,1),ma={type:"added"},V1={type:"removed"},Wn={type:"childadded",child:null},Z0={type:"childremoved",child:null},me=class i extends mn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:B1++}),this.uuid=di(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let t=new N,e=new Ve,n=new gn,s=new N(1,1,1);function r(){n.setFromEuler(e,!1)}function a(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new jt},normalMatrix:{value:new It}}),this.matrix=new jt,this.matrixWorld=new jt,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Ai,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Gn.setFromAxisAngle(t,e),this.quaternion.multiply(Gn),this}rotateOnWorldAxis(t,e){return Gn.setFromAxisAngle(t,e),this.quaternion.premultiply(Gn),this}rotateX(t){return this.rotateOnAxis(da,t)}rotateY(t){return this.rotateOnAxis(fa,t)}rotateZ(t){return this.rotateOnAxis(pa,t)}translateOnAxis(t,e){return ua.copy(t).applyQuaternion(this.quaternion),this.position.add(ua.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(da,t)}translateY(t){return this.translateOnAxis(fa,t)}translateZ(t){return this.translateOnAxis(pa,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(qe.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?Vi.copy(t):Vi.set(t,e,n);let s=this.parent;this.updateWorldMatrix(!0,!1),_i.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?qe.lookAt(_i,Vi,this.up):qe.lookAt(Vi,_i,this.up),this.quaternion.setFromRotationMatrix(qe),s&&(qe.extractRotation(s.matrixWorld),Gn.setFromRotationMatrix(qe),this.quaternion.premultiply(Gn.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(ma),Wn.child=t,this.dispatchEvent(Wn),Wn.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(V1),Z0.child=t,this.dispatchEvent(Z0),Z0.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),qe.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),qe.multiply(t.parent.matrixWorld)),t.applyMatrix4(qe),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(ma),Wn.child=t,this.dispatchEvent(Wn),Wn.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,s=this.children.length;n<s;n++){let a=this.children[n].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(_i,t,z1),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(_i,k1,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e){let n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.visibility=this._visibility,s.active=this._active,s.bounds=this._bounds.map(o=>({boxInitialized:o.boxInitialized,boxMin:o.box.min.toArray(),boxMax:o.box.max.toArray(),sphereInitialized:o.sphereInitialized,sphereRadius:o.sphere.radius,sphereCenter:o.sphere.center.toArray()})),s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.geometryCount=this._geometryCount,s.matricesTexture=this._matricesTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere={center:s.boundingSphere.center.toArray(),radius:s.boundingSphere.radius}),this.boundingBox!==null&&(s.boundingBox={min:s.boundingBox.min.toArray(),max:s.boundingBox.max.toArray()}));function r(o,c){return o[c.uuid]===void 0&&(o[c.uuid]=c.toJSON(t)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let c=o.shapes;if(Array.isArray(c))for(let l=0,h=c.length;l<h;l++){let p=c[l];r(t.shapes,p)}else r(t.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let c=0,l=this.material.length;c<l;c++)o.push(r(t.materials,this.material[c]));s.material=o}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let c=this.animations[o];s.animations.push(r(t.animations,c))}}if(e){let o=a(t.geometries),c=a(t.materials),l=a(t.textures),h=a(t.images),p=a(t.shapes),f=a(t.skeletons),m=a(t.animations),x=a(t.nodes);o.length>0&&(n.geometries=o),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),h.length>0&&(n.images=h),p.length>0&&(n.shapes=p),f.length>0&&(n.skeletons=f),m.length>0&&(n.animations=m),x.length>0&&(n.nodes=x)}return n.object=s,n;function a(o){let c=[];for(let l in o){let h=o[l];delete h.metadata,c.push(h)}return c}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let s=t.children[n];this.add(s.clone())}return this}};me.DEFAULT_UP=new N(0,1,0);me.DEFAULT_MATRIX_AUTO_UPDATE=!0;me.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Ue=new N,Ye=new N,J0=new N,Ze=new N,Xn=new N,qn=new N,ga=new N,$0=new N,K0=new N,Q0=new N,j0=new ee,ts=new ee,es=new ee,Tn=class i{constructor(t=new N,e=new N,n=new N){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,s){s.subVectors(n,e),Ue.subVectors(t,e),s.cross(Ue);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,n,s,r){Ue.subVectors(s,e),Ye.subVectors(n,e),J0.subVectors(t,e);let a=Ue.dot(Ue),o=Ue.dot(Ye),c=Ue.dot(J0),l=Ye.dot(Ye),h=Ye.dot(J0),p=a*l-o*o;if(p===0)return r.set(0,0,0),null;let f=1/p,m=(l*c-o*h)*f,x=(a*h-o*c)*f;return r.set(1-m-x,x,m)}static containsPoint(t,e,n,s){return this.getBarycoord(t,e,n,s,Ze)===null?!1:Ze.x>=0&&Ze.y>=0&&Ze.x+Ze.y<=1}static getInterpolation(t,e,n,s,r,a,o,c){return this.getBarycoord(t,e,n,s,Ze)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,Ze.x),c.addScaledVector(a,Ze.y),c.addScaledVector(o,Ze.z),c)}static getInterpolatedAttribute(t,e,n,s,r,a){return j0.setScalar(0),ts.setScalar(0),es.setScalar(0),j0.fromBufferAttribute(t,e),ts.fromBufferAttribute(t,n),es.fromBufferAttribute(t,s),a.setScalar(0),a.addScaledVector(j0,r.x),a.addScaledVector(ts,r.y),a.addScaledVector(es,r.z),a}static isFrontFacing(t,e,n,s){return Ue.subVectors(n,e),Ye.subVectors(t,e),Ue.cross(Ye).dot(s)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,s){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,n,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return Ue.subVectors(this.c,this.b),Ye.subVectors(this.a,this.b),Ue.cross(Ye).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return i.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return i.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,s,r){return i.getInterpolation(t,this.a,this.b,this.c,e,n,s,r)}containsPoint(t){return i.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return i.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,s=this.b,r=this.c,a,o;Xn.subVectors(s,n),qn.subVectors(r,n),$0.subVectors(t,n);let c=Xn.dot($0),l=qn.dot($0);if(c<=0&&l<=0)return e.copy(n);K0.subVectors(t,s);let h=Xn.dot(K0),p=qn.dot(K0);if(h>=0&&p<=h)return e.copy(s);let f=c*p-h*l;if(f<=0&&c>=0&&h<=0)return a=c/(c-h),e.copy(n).addScaledVector(Xn,a);Q0.subVectors(t,r);let m=Xn.dot(Q0),x=qn.dot(Q0);if(x>=0&&m<=x)return e.copy(r);let M=m*l-c*x;if(M<=0&&l>=0&&x<=0)return o=l/(l-x),e.copy(n).addScaledVector(qn,o);let d=h*x-m*p;if(d<=0&&p-h>=0&&m-x>=0)return ga.subVectors(r,s),o=(p-h)/(p-h+(m-x)),e.copy(s).addScaledVector(ga,o);let u=1/(d+M+f);return a=M*u,o=f*u,e.copy(n).addScaledVector(Xn,a).addScaledVector(qn,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},fo={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},cn={h:0,s:0,l:0},Hi={h:0,s:0,l:0};function ns(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}var Ut=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=ze){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,qt.toWorkingColorSpace(this,e),this}setRGB(t,e,n,s=qt.workingColorSpace){return this.r=t,this.g=e,this.b=n,qt.toWorkingColorSpace(this,s),this}setHSL(t,e,n,s=qt.workingColorSpace){if(t=Fr(t,1),e=pe(e,0,1),n=pe(n,0,1),e===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+e):n+e-n*e,a=2*n-r;this.r=ns(a,r,t+1/3),this.g=ns(a,r,t),this.b=ns(a,r,t-1/3)}return qt.toWorkingColorSpace(this,s),this}setStyle(t,e=ze){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(r,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=ze){let n=fo[t.toLowerCase()];return n!==void 0?this.setHex(n,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=ei(t.r),this.g=ei(t.g),this.b=ei(t.b),this}copyLinearToSRGB(t){return this.r=k0(t.r),this.g=k0(t.g),this.b=k0(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=ze){return qt.fromWorkingColorSpace(ue.copy(this),t),Math.round(pe(ue.r*255,0,255))*65536+Math.round(pe(ue.g*255,0,255))*256+Math.round(pe(ue.b*255,0,255))}getHexString(t=ze){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=qt.workingColorSpace){qt.fromWorkingColorSpace(ue.copy(this),e);let n=ue.r,s=ue.g,r=ue.b,a=Math.max(n,s,r),o=Math.min(n,s,r),c,l,h=(o+a)/2;if(o===a)c=0,l=0;else{let p=a-o;switch(l=h<=.5?p/(a+o):p/(2-a-o),a){case n:c=(s-r)/p+(s<r?6:0);break;case s:c=(r-n)/p+2;break;case r:c=(n-s)/p+4;break}c/=6}return t.h=c,t.s=l,t.l=h,t}getRGB(t,e=qt.workingColorSpace){return qt.fromWorkingColorSpace(ue.copy(this),e),t.r=ue.r,t.g=ue.g,t.b=ue.b,t}getStyle(t=ze){qt.fromWorkingColorSpace(ue.copy(this),t);let e=ue.r,n=ue.g,s=ue.b;return t!==ze?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(t,e,n){return this.getHSL(cn),this.setHSL(cn.h+t,cn.s+e,cn.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(cn),t.getHSL(Hi);let n=Mi(cn.h,Hi.h,e),s=Mi(cn.s,Hi.s,e),r=Mi(cn.l,Hi.l,e);return this.setHSL(n,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*s,this.g=r[1]*e+r[4]*n+r[7]*s,this.b=r[2]*e+r[5]*n+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},ue=new Ut;Ut.NAMES=fo;var H1=0,Un=class extends mn{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:H1++}),this.uuid=di(),this.name="",this.type="Material",this.blending=jn,this.side=pn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=fs,this.blendDst=ps,this.blendEquation=An,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ut(0,0,0),this.blendAlpha=0,this.depthFunc=ii,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=ea,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=On,this.stencilZFail=On,this.stencilZPass=On,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==jn&&(n.blending=this.blending),this.side!==pn&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==fs&&(n.blendSrc=this.blendSrc),this.blendDst!==ps&&(n.blendDst=this.blendDst),this.blendEquation!==An&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==ii&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==ea&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==On&&(n.stencilFail=this.stencilFail),this.stencilZFail!==On&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==On&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let a=[];for(let o in r){let c=r[o];delete c.metadata,a.push(c)}return a}if(e){let r=s(t.textures),a=s(t.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let s=e.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}},_0=class extends Un{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Ut(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ve,this.combine=$a,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}};var se=new N,Gi=new Vt,Re=class{constructor(t,e,n=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=na,this.updateRanges=[],this.gpuType=Ke,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[n+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)Gi.fromBufferAttribute(this,e),Gi.applyMatrix3(t),this.setXY(e,Gi.x,Gi.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)se.fromBufferAttribute(this,e),se.applyMatrix3(t),this.setXYZ(e,se.x,se.y,se.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)se.fromBufferAttribute(this,e),se.applyMatrix4(t),this.setXYZ(e,se.x,se.y,se.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)se.fromBufferAttribute(this,e),se.applyNormalMatrix(t),this.setXYZ(e,se.x,se.y,se.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)se.fromBufferAttribute(this,e),se.transformDirection(t),this.setXYZ(e,se.x,se.y,se.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=Kn(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=de(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=Kn(e,this.array)),e}setX(t,e){return this.normalized&&(e=de(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=Kn(e,this.array)),e}setY(t,e){return this.normalized&&(e=de(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=Kn(e,this.array)),e}setZ(t,e){return this.normalized&&(e=de(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=Kn(e,this.array)),e}setW(t,e){return this.normalized&&(e=de(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=de(e,this.array),n=de(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,s){return t*=this.itemSize,this.normalized&&(e=de(e,this.array),n=de(n,this.array),s=de(s,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t*=this.itemSize,this.normalized&&(e=de(e,this.array),n=de(n,this.array),s=de(s,this.array),r=de(r,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==na&&(t.usage=this.usage),t}};var x0=class extends Re{constructor(t,e,n){super(new Uint16Array(t),e,n)}};var v0=class extends Re{constructor(t,e,n){super(new Uint32Array(t),e,n)}};var Oe=class extends Re{constructor(t,e,n){super(new Float32Array(t),e,n)}},G1=0,Ae=new jt,is=new me,Yn=new N,be=new Ln,xi=new Ln,ce=new N,en=class i extends mn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:G1++}),this.uuid=di(),this.name="",this.type="BufferGeometry",this.index=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(uo(t)?v0:x0)(t,1):this.index=t,this}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new It().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return Ae.makeRotationFromQuaternion(t),this.applyMatrix4(Ae),this}rotateX(t){return Ae.makeRotationX(t),this.applyMatrix4(Ae),this}rotateY(t){return Ae.makeRotationY(t),this.applyMatrix4(Ae),this}rotateZ(t){return Ae.makeRotationZ(t),this.applyMatrix4(Ae),this}translate(t,e,n){return Ae.makeTranslation(t,e,n),this.applyMatrix4(Ae),this}scale(t,e,n){return Ae.makeScale(t,e,n),this.applyMatrix4(Ae),this}lookAt(t){return is.lookAt(t),is.updateMatrix(),this.applyMatrix4(is.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Yn).negate(),this.translate(Yn.x,Yn.y,Yn.z),this}setFromPoints(t){let e=[];for(let n=0,s=t.length;n<s;n++){let r=t[n];e.push(r.x,r.y,r.z||0)}return this.setAttribute("position",new Oe(e,3)),this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Ln);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new N(-1/0,-1/0,-1/0),new N(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,s=e.length;n<s;n++){let r=e[n];be.setFromBufferAttribute(r),this.morphTargetsRelative?(ce.addVectors(this.boundingBox.min,be.min),this.boundingBox.expandByPoint(ce),ce.addVectors(this.boundingBox.max,be.max),this.boundingBox.expandByPoint(ce)):(this.boundingBox.expandByPoint(be.min),this.boundingBox.expandByPoint(be.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Ei);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new N,1/0);return}if(t){let n=this.boundingSphere.center;if(be.setFromBufferAttribute(t),e)for(let r=0,a=e.length;r<a;r++){let o=e[r];xi.setFromBufferAttribute(o),this.morphTargetsRelative?(ce.addVectors(be.min,xi.min),be.expandByPoint(ce),ce.addVectors(be.max,xi.max),be.expandByPoint(ce)):(be.expandByPoint(xi.min),be.expandByPoint(xi.max))}be.getCenter(n);let s=0;for(let r=0,a=t.count;r<a;r++)ce.fromBufferAttribute(t,r),s=Math.max(s,n.distanceToSquared(ce));if(e)for(let r=0,a=e.length;r<a;r++){let o=e[r],c=this.morphTargetsRelative;for(let l=0,h=o.count;l<h;l++)ce.fromBufferAttribute(o,l),c&&(Yn.fromBufferAttribute(t,l),ce.add(Yn)),s=Math.max(s,n.distanceToSquared(ce))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.position,s=e.normal,r=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Re(new Float32Array(4*n.count),4));let a=this.getAttribute("tangent"),o=[],c=[];for(let L=0;L<n.count;L++)o[L]=new N,c[L]=new N;let l=new N,h=new N,p=new N,f=new Vt,m=new Vt,x=new Vt,M=new N,d=new N;function u(L,Z,g){l.fromBufferAttribute(n,L),h.fromBufferAttribute(n,Z),p.fromBufferAttribute(n,g),f.fromBufferAttribute(r,L),m.fromBufferAttribute(r,Z),x.fromBufferAttribute(r,g),h.sub(l),p.sub(l),m.sub(f),x.sub(f);let y=1/(m.x*x.y-x.x*m.y);isFinite(y)&&(M.copy(h).multiplyScalar(x.y).addScaledVector(p,-m.y).multiplyScalar(y),d.copy(p).multiplyScalar(m.x).addScaledVector(h,-x.x).multiplyScalar(y),o[L].add(M),o[Z].add(M),o[g].add(M),c[L].add(d),c[Z].add(d),c[g].add(d))}let A=this.groups;A.length===0&&(A=[{start:0,count:t.count}]);for(let L=0,Z=A.length;L<Z;++L){let g=A[L],y=g.start,z=g.count;for(let B=y,V=y+z;B<V;B+=3)u(t.getX(B+0),t.getX(B+1),t.getX(B+2))}let S=new N,E=new N,O=new N,T=new N;function w(L){O.fromBufferAttribute(s,L),T.copy(O);let Z=o[L];S.copy(Z),S.sub(O.multiplyScalar(O.dot(Z))).normalize(),E.crossVectors(T,Z);let y=E.dot(c[L])<0?-1:1;a.setXYZW(L,S.x,S.y,S.z,y)}for(let L=0,Z=A.length;L<Z;++L){let g=A[L],y=g.start,z=g.count;for(let B=y,V=y+z;B<V;B+=3)w(t.getX(B+0)),w(t.getX(B+1)),w(t.getX(B+2))}}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new Re(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let f=0,m=n.count;f<m;f++)n.setXYZ(f,0,0,0);let s=new N,r=new N,a=new N,o=new N,c=new N,l=new N,h=new N,p=new N;if(t)for(let f=0,m=t.count;f<m;f+=3){let x=t.getX(f+0),M=t.getX(f+1),d=t.getX(f+2);s.fromBufferAttribute(e,x),r.fromBufferAttribute(e,M),a.fromBufferAttribute(e,d),h.subVectors(a,r),p.subVectors(s,r),h.cross(p),o.fromBufferAttribute(n,x),c.fromBufferAttribute(n,M),l.fromBufferAttribute(n,d),o.add(h),c.add(h),l.add(h),n.setXYZ(x,o.x,o.y,o.z),n.setXYZ(M,c.x,c.y,c.z),n.setXYZ(d,l.x,l.y,l.z)}else for(let f=0,m=e.count;f<m;f+=3)s.fromBufferAttribute(e,f+0),r.fromBufferAttribute(e,f+1),a.fromBufferAttribute(e,f+2),h.subVectors(a,r),p.subVectors(s,r),h.cross(p),n.setXYZ(f+0,h.x,h.y,h.z),n.setXYZ(f+1,h.x,h.y,h.z),n.setXYZ(f+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)ce.fromBufferAttribute(t,e),ce.normalize(),t.setXYZ(e,ce.x,ce.y,ce.z)}toNonIndexed(){function t(o,c){let l=o.array,h=o.itemSize,p=o.normalized,f=new l.constructor(c.length*h),m=0,x=0;for(let M=0,d=c.length;M<d;M++){o.isInterleavedBufferAttribute?m=c[M]*o.data.stride+o.offset:m=c[M]*h;for(let u=0;u<h;u++)f[x++]=l[m++]}return new Re(f,h,p)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new i,n=this.index.array,s=this.attributes;for(let o in s){let c=s[o],l=t(c,n);e.setAttribute(o,l)}let r=this.morphAttributes;for(let o in r){let c=[],l=r[o];for(let h=0,p=l.length;h<p;h++){let f=l[h],m=t(f,n);c.push(m)}e.morphAttributes[o]=c}e.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,c=a.length;o<c;o++){let l=a[o];e.addGroup(l.start,l.count,l.materialIndex)}return e}toJSON(){let t={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){let c=this.parameters;for(let l in c)c[l]!==void 0&&(t[l]=c[l]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let c in n){let l=n[c];t.data.attributes[c]=l.toJSON(t.data)}let s={},r=!1;for(let c in this.morphAttributes){let l=this.morphAttributes[c],h=[];for(let p=0,f=l.length;p<f;p++){let m=l[p];h.push(m.toJSON(t.data))}h.length>0&&(s[c]=h,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(t.data.boundingSphere={center:o.center.toArray(),radius:o.radius}),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone(e));let s=t.attributes;for(let l in s){let h=s[l];this.setAttribute(l,h.clone(e))}let r=t.morphAttributes;for(let l in r){let h=[],p=r[l];for(let f=0,m=p.length;f<m;f++)h.push(p[f].clone(e));this.morphAttributes[l]=h}this.morphTargetsRelative=t.morphTargetsRelative;let a=t.groups;for(let l=0,h=a.length;l<h;l++){let p=a[l];this.addGroup(p.start,p.count,p.materialIndex)}let o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());let c=t.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},_a=new jt,Mn=new g0,Wi=new Ei,xa=new N,Xi=new N,qi=new N,Yi=new N,ss=new N,Zi=new N,va=new N,Ji=new N,xe=class extends me{constructor(t=new en,e=new _0){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(t,e){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;e.fromBufferAttribute(s,t);let o=this.morphTargetInfluences;if(r&&o){Zi.set(0,0,0);for(let c=0,l=r.length;c<l;c++){let h=o[c],p=r[c];h!==0&&(ss.fromBufferAttribute(p,t),a?Zi.addScaledVector(ss,h):Zi.addScaledVector(ss.sub(e),h))}e.add(Zi)}return e}raycast(t,e){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Wi.copy(n.boundingSphere),Wi.applyMatrix4(r),Mn.copy(t.ray).recast(t.near),!(Wi.containsPoint(Mn.origin)===!1&&(Mn.intersectSphere(Wi,xa)===null||Mn.origin.distanceToSquared(xa)>(t.far-t.near)**2))&&(_a.copy(r).invert(),Mn.copy(t.ray).applyMatrix4(_a),!(n.boundingBox!==null&&Mn.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,Mn)))}_computeIntersections(t,e,n){let s,r=this.geometry,a=this.material,o=r.index,c=r.attributes.position,l=r.attributes.uv,h=r.attributes.uv1,p=r.attributes.normal,f=r.groups,m=r.drawRange;if(o!==null)if(Array.isArray(a))for(let x=0,M=f.length;x<M;x++){let d=f[x],u=a[d.materialIndex],A=Math.max(d.start,m.start),S=Math.min(o.count,Math.min(d.start+d.count,m.start+m.count));for(let E=A,O=S;E<O;E+=3){let T=o.getX(E),w=o.getX(E+1),L=o.getX(E+2);s=$i(this,u,t,n,l,h,p,T,w,L),s&&(s.faceIndex=Math.floor(E/3),s.face.materialIndex=d.materialIndex,e.push(s))}}else{let x=Math.max(0,m.start),M=Math.min(o.count,m.start+m.count);for(let d=x,u=M;d<u;d+=3){let A=o.getX(d),S=o.getX(d+1),E=o.getX(d+2);s=$i(this,a,t,n,l,h,p,A,S,E),s&&(s.faceIndex=Math.floor(d/3),e.push(s))}}else if(c!==void 0)if(Array.isArray(a))for(let x=0,M=f.length;x<M;x++){let d=f[x],u=a[d.materialIndex],A=Math.max(d.start,m.start),S=Math.min(c.count,Math.min(d.start+d.count,m.start+m.count));for(let E=A,O=S;E<O;E+=3){let T=E,w=E+1,L=E+2;s=$i(this,u,t,n,l,h,p,T,w,L),s&&(s.faceIndex=Math.floor(E/3),s.face.materialIndex=d.materialIndex,e.push(s))}}else{let x=Math.max(0,m.start),M=Math.min(c.count,m.start+m.count);for(let d=x,u=M;d<u;d+=3){let A=d,S=d+1,E=d+2;s=$i(this,a,t,n,l,h,p,A,S,E),s&&(s.faceIndex=Math.floor(d/3),e.push(s))}}}};function W1(i,t,e,n,s,r,a,o){let c;if(t.side===ve?c=n.intersectTriangle(a,r,s,!0,o):c=n.intersectTriangle(s,r,a,t.side===pn,o),c===null)return null;Ji.copy(o),Ji.applyMatrix4(i.matrixWorld);let l=e.ray.origin.distanceTo(Ji);return l<e.near||l>e.far?null:{distance:l,point:Ji.clone(),object:i}}function $i(i,t,e,n,s,r,a,o,c,l){i.getVertexPosition(o,Xi),i.getVertexPosition(c,qi),i.getVertexPosition(l,Yi);let h=W1(i,t,e,n,Xi,qi,Yi,va);if(h){let p=new N;Tn.getBarycoord(va,Xi,qi,Yi,p),s&&(h.uv=Tn.getInterpolatedAttribute(s,o,c,l,p,new Vt)),r&&(h.uv1=Tn.getInterpolatedAttribute(r,o,c,l,p,new Vt)),a&&(h.normal=Tn.getInterpolatedAttribute(a,o,c,l,p,new N),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let f={a:o,b:c,c:l,normal:new N,materialIndex:0};Tn.getNormal(Xi,qi,Yi,f.normal),h.face=f,h.barycoord=p}return h}var Ti=class i extends en{constructor(t=1,e=1,n=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let c=[],l=[],h=[],p=[],f=0,m=0;x("z","y","x",-1,-1,n,e,t,a,r,0),x("z","y","x",1,-1,n,e,-t,a,r,1),x("x","z","y",1,1,t,n,e,s,a,2),x("x","z","y",1,-1,t,n,-e,s,a,3),x("x","y","z",1,-1,t,e,n,s,r,4),x("x","y","z",-1,-1,t,e,-n,s,r,5),this.setIndex(c),this.setAttribute("position",new Oe(l,3)),this.setAttribute("normal",new Oe(h,3)),this.setAttribute("uv",new Oe(p,2));function x(M,d,u,A,S,E,O,T,w,L,Z){let g=E/w,y=O/L,z=E/2,B=O/2,V=T/2,J=w+1,k=L+1,Q=0,H=0,rt=new N;for(let lt=0;lt<k;lt++){let pt=lt*y-B;for(let Dt=0;Dt<J;Dt++){let Rt=Dt*g-z;rt[M]=Rt*A,rt[d]=pt*S,rt[u]=V,l.push(rt.x,rt.y,rt.z),rt[M]=0,rt[d]=0,rt[u]=T>0?1:-1,h.push(rt.x,rt.y,rt.z),p.push(Dt/w),p.push(1-lt/L),Q+=1}}for(let lt=0;lt<L;lt++)for(let pt=0;pt<w;pt++){let Dt=f+pt+J*lt,Rt=f+pt+J*(lt+1),W=f+(pt+1)+J*(lt+1),K=f+(pt+1)+J*lt;c.push(Dt,Rt,K),c.push(Rt,W,K),H+=6}o.addGroup(m,H,Z),m+=H,f+=Q}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};function ci(i){let t={};for(let e in i){t[e]={};for(let n in i[e]){let s=i[e][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=s.clone():Array.isArray(s)?t[e][n]=s.slice():t[e][n]=s}}return t}function fe(i){let t={};for(let e=0;e<i.length;e++){let n=ci(i[e]);for(let s in n)t[s]=n[s]}return t}function X1(i){let t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function po(i){let t=i.getRenderTarget();return t===null?i.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:qt.workingColorSpace}var q1={clone:ci,merge:fe},Y1=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Z1=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,He=class extends Un{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Y1,this.fragmentShader=Z1,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=ci(t.uniforms),this.uniformsGroups=X1(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?e.uniforms[s]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[s]={type:"m4",value:a.toArray()}:e.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}},y0=class extends me{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new jt,this.projectionMatrix=new jt,this.projectionMatrixInverse=new jt,this.coordinateSystem=Qe}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},ln=new N,ya=new Vt,Ma=new Vt,we=class extends y0{constructor(t=50,e=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=wi*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(yi*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return wi*2*Math.atan(Math.tan(yi*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){ln.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(ln.x,ln.y).multiplyScalar(-t/ln.z),ln.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(ln.x,ln.y).multiplyScalar(-t/ln.z)}getViewSize(t,e){return this.getViewBounds(t,ya,Ma),e.subVectors(Ma,ya)}setViewOffset(t,e,n,s,r,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(yi*.5*this.fov)/this.zoom,n=2*e,s=this.aspect*n,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let c=a.fullWidth,l=a.fullHeight;r+=a.offsetX*s/c,e-=a.offsetY*n/l,s*=a.width/c,n*=a.height/l}let o=this.filmOffset;o!==0&&(r+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-n,t,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}},Zn=-90,Jn=1,nr=class extends me{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new we(Zn,Jn,t,e);s.layers=this.layers,this.add(s);let r=new we(Zn,Jn,t,e);r.layers=this.layers,this.add(r);let a=new we(Zn,Jn,t,e);a.layers=this.layers,this.add(a);let o=new we(Zn,Jn,t,e);o.layers=this.layers,this.add(o);let c=new we(Zn,Jn,t,e);c.layers=this.layers,this.add(c);let l=new we(Zn,Jn,t,e);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[n,s,r,a,o,c]=e;for(let l of e)this.remove(l);if(t===Qe)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(t===d0)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let l of e)this.add(l),l.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,c,l,h]=this.children,p=t.getRenderTarget(),f=t.getActiveCubeFace(),m=t.getActiveMipmapLevel(),x=t.xr.enabled;t.xr.enabled=!1;let M=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,t.setRenderTarget(n,0,s),t.render(e,r),t.setRenderTarget(n,1,s),t.render(e,a),t.setRenderTarget(n,2,s),t.render(e,o),t.setRenderTarget(n,3,s),t.render(e,c),t.setRenderTarget(n,4,s),t.render(e,l),n.texture.generateMipmaps=M,t.setRenderTarget(n,5,s),t.render(e,h),t.setRenderTarget(p,f,m),t.xr.enabled=x,n.texture.needsPMREMUpdate=!0}},M0=class extends Ce{constructor(t,e,n,s,r,a,o,c,l,h){t=t!==void 0?t:[],e=e!==void 0?e:si,super(t,e,n,s,r,a,o,c,l,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},ir=class extends tn{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let n={width:t,height:t,depth:1},s=[n,n,n,n,n,n];this.texture=new M0(s,e.mapping,e.wrapS,e.wrapT,e.magFilter,e.minFilter,e.format,e.type,e.anisotropy,e.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=e.generateMipmaps!==void 0?e.generateMipmaps:!1,this.texture.minFilter=e.minFilter!==void 0?e.minFilter:Ne}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new Ti(5,5,5),r=new He({name:"CubemapFromEquirect",uniforms:ci(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:ve,blending:dn});r.uniforms.tEquirect.value=e;let a=new xe(s,r),o=e.minFilter;return e.minFilter===Pn&&(e.minFilter=Ne),new nr(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e,n,s){let r=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,n,s);t.setRenderTarget(r)}},rs=new N,J1=new N,$1=new It,$e=class{constructor(t=new N(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,s){return this.normal.set(t,e,n),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let s=rs.subVectors(n,e).cross(J1.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){let n=t.delta(rs),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let r=-(t.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:e.copy(t.start).addScaledVector(n,r)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||$1.getNormalMatrix(t),s=this.coplanarPoint(rs).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}},Sn=new Ei,Ki=new N,Ri=class{constructor(t=new $e,e=new $e,n=new $e,s=new $e,r=new $e,a=new $e){this.planes=[t,e,n,s,r,a]}set(t,e,n,s,r,a){let o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(n),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(t){let e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=Qe){let n=this.planes,s=t.elements,r=s[0],a=s[1],o=s[2],c=s[3],l=s[4],h=s[5],p=s[6],f=s[7],m=s[8],x=s[9],M=s[10],d=s[11],u=s[12],A=s[13],S=s[14],E=s[15];if(n[0].setComponents(c-r,f-l,d-m,E-u).normalize(),n[1].setComponents(c+r,f+l,d+m,E+u).normalize(),n[2].setComponents(c+a,f+h,d+x,E+A).normalize(),n[3].setComponents(c-a,f-h,d-x,E-A).normalize(),n[4].setComponents(c-o,f-p,d-M,E-S).normalize(),e===Qe)n[5].setComponents(c+o,f+p,d+M,E+S).normalize();else if(e===d0)n[5].setComponents(o,p,M,S).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Sn.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Sn.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Sn)}intersectsSprite(t){return Sn.center.set(0,0,0),Sn.radius=.7071067811865476,Sn.applyMatrix4(t.matrixWorld),this.intersectsSphere(Sn)}intersectsSphere(t){let e=this.planes,n=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(t){let e=this.planes;for(let n=0;n<6;n++){let s=e[n];if(Ki.x=s.normal.x>0?t.max.x:t.min.x,Ki.y=s.normal.y>0?t.max.y:t.min.y,Ki.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(Ki)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};function mo(){let i=null,t=!1,e=null,n=null;function s(r,a){e(r,a),n=i.requestAnimationFrame(s)}return{start:function(){t!==!0&&e!==null&&(n=i.requestAnimationFrame(s),t=!0)},stop:function(){i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){i=r}}}function K1(i){let t=new WeakMap;function e(o,c){let l=o.array,h=o.usage,p=l.byteLength,f=i.createBuffer();i.bindBuffer(c,f),i.bufferData(c,l,h),o.onUploadCallback();let m;if(l instanceof Float32Array)m=i.FLOAT;else if(l instanceof Uint16Array)o.isFloat16BufferAttribute?m=i.HALF_FLOAT:m=i.UNSIGNED_SHORT;else if(l instanceof Int16Array)m=i.SHORT;else if(l instanceof Uint32Array)m=i.UNSIGNED_INT;else if(l instanceof Int32Array)m=i.INT;else if(l instanceof Int8Array)m=i.BYTE;else if(l instanceof Uint8Array)m=i.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)m=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:f,type:m,bytesPerElement:l.BYTES_PER_ELEMENT,version:o.version,size:p}}function n(o,c,l){let h=c.array,p=c.updateRanges;if(i.bindBuffer(l,o),p.length===0)i.bufferSubData(l,0,h);else{p.sort((m,x)=>m.start-x.start);let f=0;for(let m=1;m<p.length;m++){let x=p[f],M=p[m];M.start<=x.start+x.count+1?x.count=Math.max(x.count,M.start+M.count-x.start):(++f,p[f]=M)}p.length=f+1;for(let m=0,x=p.length;m<x;m++){let M=p[m];i.bufferSubData(l,M.start*h.BYTES_PER_ELEMENT,h,M.start,M.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(o){return o.isInterleavedBufferAttribute&&(o=o.data),t.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);let c=t.get(o);c&&(i.deleteBuffer(c.buffer),t.delete(o))}function a(o,c){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let h=t.get(o);(!h||h.version<o.version)&&t.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let l=t.get(o);if(l===void 0)t.set(o,e(o,c));else if(l.version<o.version){if(l.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(l.buffer,o,c),l.version=o.version}}return{get:s,remove:r,update:a}}var li=class i extends en{constructor(t=1,e=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:s};let r=t/2,a=e/2,o=Math.floor(n),c=Math.floor(s),l=o+1,h=c+1,p=t/o,f=e/c,m=[],x=[],M=[],d=[];for(let u=0;u<h;u++){let A=u*f-a;for(let S=0;S<l;S++){let E=S*p-r;x.push(E,-A,0),M.push(0,0,1),d.push(S/o),d.push(1-u/c)}}for(let u=0;u<c;u++)for(let A=0;A<o;A++){let S=A+l*u,E=A+l*(u+1),O=A+1+l*(u+1),T=A+1+l*u;m.push(S,E,T),m.push(E,O,T)}this.setIndex(m),this.setAttribute("position",new Oe(x,3)),this.setAttribute("normal",new Oe(M,3)),this.setAttribute("uv",new Oe(d,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.widthSegments,t.heightSegments)}},Q1=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,j1=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,t2=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,e2=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,n2=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,i2=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,s2=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,r2=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,a2=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,o2=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,c2=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,l2=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,h2=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,u2=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,d2=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,f2=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,p2=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,m2=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,g2=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,_2=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,x2=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,v2=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,y2=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,M2=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,S2=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,b2=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,w2=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,E2=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,A2=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,T2=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,R2="gl_FragColor = linearToOutputTexel( gl_FragColor );",C2=`
const mat3 LINEAR_SRGB_TO_LINEAR_DISPLAY_P3 = mat3(
	vec3( 0.8224621, 0.177538, 0.0 ),
	vec3( 0.0331941, 0.9668058, 0.0 ),
	vec3( 0.0170827, 0.0723974, 0.9105199 )
);
const mat3 LINEAR_DISPLAY_P3_TO_LINEAR_SRGB = mat3(
	vec3( 1.2249401, - 0.2249404, 0.0 ),
	vec3( - 0.0420569, 1.0420571, 0.0 ),
	vec3( - 0.0196376, - 0.0786361, 1.0982735 )
);
vec4 LinearSRGBToLinearDisplayP3( in vec4 value ) {
	return vec4( value.rgb * LINEAR_SRGB_TO_LINEAR_DISPLAY_P3, value.a );
}
vec4 LinearDisplayP3ToLinearSRGB( in vec4 value ) {
	return vec4( value.rgb * LINEAR_DISPLAY_P3_TO_LINEAR_SRGB, value.a );
}
vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,P2=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,I2=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,L2=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,U2=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,D2=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,N2=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,F2=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,O2=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,B2=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,z2=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,k2=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,V2=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,H2=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,G2=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,W2=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,X2=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,q2=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Y2=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Z2=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,J2=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,$2=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,K2=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,Q2=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,j2=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,t4=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,e4=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,n4=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,i4=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,s4=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = vec4( mix( pow( sampledDiffuseColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), sampledDiffuseColor.rgb * 0.0773993808, vec3( lessThanEqual( sampledDiffuseColor.rgb, vec3( 0.04045 ) ) ) ), sampledDiffuseColor.w );
	
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,r4=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,a4=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,o4=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,c4=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,l4=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,h4=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,u4=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,d4=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,f4=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,p4=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,m4=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,g4=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,_4=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,x4=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,v4=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,y4=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,M4=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,S4=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,b4=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,w4=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,E4=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,A4=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,T4=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,R4=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,C4=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,P4=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,I4=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,L4=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,U4=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,D4=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,N4=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,F4=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,O4=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,B4=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,z4=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,k4=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,V4=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,H4=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,G4=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,W4=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,X4=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,q4=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
		
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
		
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		
		#else
		
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,Y4=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Z4=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,J4=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,$4=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,K4=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Q4=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,j4=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,tc=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,ec=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,nc=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,ic=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,sc=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,rc=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,ac=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,oc=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,cc=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,lc=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,hc=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,uc=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,dc=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,fc=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,pc=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,mc=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,gc=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,_c=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,xc=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,vc=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,yc=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Mc=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,Sc=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,bc=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,wc=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Ec=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,Ac=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Tc=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Rc=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Cc=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Pc=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Pt={alphahash_fragment:Q1,alphahash_pars_fragment:j1,alphamap_fragment:t2,alphamap_pars_fragment:e2,alphatest_fragment:n2,alphatest_pars_fragment:i2,aomap_fragment:s2,aomap_pars_fragment:r2,batching_pars_vertex:a2,batching_vertex:o2,begin_vertex:c2,beginnormal_vertex:l2,bsdfs:h2,iridescence_fragment:u2,bumpmap_pars_fragment:d2,clipping_planes_fragment:f2,clipping_planes_pars_fragment:p2,clipping_planes_pars_vertex:m2,clipping_planes_vertex:g2,color_fragment:_2,color_pars_fragment:x2,color_pars_vertex:v2,color_vertex:y2,common:M2,cube_uv_reflection_fragment:S2,defaultnormal_vertex:b2,displacementmap_pars_vertex:w2,displacementmap_vertex:E2,emissivemap_fragment:A2,emissivemap_pars_fragment:T2,colorspace_fragment:R2,colorspace_pars_fragment:C2,envmap_fragment:P2,envmap_common_pars_fragment:I2,envmap_pars_fragment:L2,envmap_pars_vertex:U2,envmap_physical_pars_fragment:W2,envmap_vertex:D2,fog_vertex:N2,fog_pars_vertex:F2,fog_fragment:O2,fog_pars_fragment:B2,gradientmap_pars_fragment:z2,lightmap_pars_fragment:k2,lights_lambert_fragment:V2,lights_lambert_pars_fragment:H2,lights_pars_begin:G2,lights_toon_fragment:X2,lights_toon_pars_fragment:q2,lights_phong_fragment:Y2,lights_phong_pars_fragment:Z2,lights_physical_fragment:J2,lights_physical_pars_fragment:$2,lights_fragment_begin:K2,lights_fragment_maps:Q2,lights_fragment_end:j2,logdepthbuf_fragment:t4,logdepthbuf_pars_fragment:e4,logdepthbuf_pars_vertex:n4,logdepthbuf_vertex:i4,map_fragment:s4,map_pars_fragment:r4,map_particle_fragment:a4,map_particle_pars_fragment:o4,metalnessmap_fragment:c4,metalnessmap_pars_fragment:l4,morphinstance_vertex:h4,morphcolor_vertex:u4,morphnormal_vertex:d4,morphtarget_pars_vertex:f4,morphtarget_vertex:p4,normal_fragment_begin:m4,normal_fragment_maps:g4,normal_pars_fragment:_4,normal_pars_vertex:x4,normal_vertex:v4,normalmap_pars_fragment:y4,clearcoat_normal_fragment_begin:M4,clearcoat_normal_fragment_maps:S4,clearcoat_pars_fragment:b4,iridescence_pars_fragment:w4,opaque_fragment:E4,packing:A4,premultiplied_alpha_fragment:T4,project_vertex:R4,dithering_fragment:C4,dithering_pars_fragment:P4,roughnessmap_fragment:I4,roughnessmap_pars_fragment:L4,shadowmap_pars_fragment:U4,shadowmap_pars_vertex:D4,shadowmap_vertex:N4,shadowmask_pars_fragment:F4,skinbase_vertex:O4,skinning_pars_vertex:B4,skinning_vertex:z4,skinnormal_vertex:k4,specularmap_fragment:V4,specularmap_pars_fragment:H4,tonemapping_fragment:G4,tonemapping_pars_fragment:W4,transmission_fragment:X4,transmission_pars_fragment:q4,uv_pars_fragment:Y4,uv_pars_vertex:Z4,uv_vertex:J4,worldpos_vertex:$4,background_vert:K4,background_frag:Q4,backgroundCube_vert:j4,backgroundCube_frag:tc,cube_vert:ec,cube_frag:nc,depth_vert:ic,depth_frag:sc,distanceRGBA_vert:rc,distanceRGBA_frag:ac,equirect_vert:oc,equirect_frag:cc,linedashed_vert:lc,linedashed_frag:hc,meshbasic_vert:uc,meshbasic_frag:dc,meshlambert_vert:fc,meshlambert_frag:pc,meshmatcap_vert:mc,meshmatcap_frag:gc,meshnormal_vert:_c,meshnormal_frag:xc,meshphong_vert:vc,meshphong_frag:yc,meshphysical_vert:Mc,meshphysical_frag:Sc,meshtoon_vert:bc,meshtoon_frag:wc,points_vert:Ec,points_frag:Ac,shadow_vert:Tc,shadow_frag:Rc,sprite_vert:Cc,sprite_frag:Pc},et={common:{diffuse:{value:new Ut(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new It},alphaMap:{value:null},alphaMapTransform:{value:new It},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new It}},envmap:{envMap:{value:null},envMapRotation:{value:new It},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new It}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new It}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new It},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new It},normalScale:{value:new Vt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new It},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new It}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new It}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new It}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ut(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Ut(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new It},alphaTest:{value:0},uvTransform:{value:new It}},sprite:{diffuse:{value:new Ut(16777215)},opacity:{value:1},center:{value:new Vt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new It},alphaMap:{value:null},alphaMapTransform:{value:new It},alphaTest:{value:0}}},ke={basic:{uniforms:fe([et.common,et.specularmap,et.envmap,et.aomap,et.lightmap,et.fog]),vertexShader:Pt.meshbasic_vert,fragmentShader:Pt.meshbasic_frag},lambert:{uniforms:fe([et.common,et.specularmap,et.envmap,et.aomap,et.lightmap,et.emissivemap,et.bumpmap,et.normalmap,et.displacementmap,et.fog,et.lights,{emissive:{value:new Ut(0)}}]),vertexShader:Pt.meshlambert_vert,fragmentShader:Pt.meshlambert_frag},phong:{uniforms:fe([et.common,et.specularmap,et.envmap,et.aomap,et.lightmap,et.emissivemap,et.bumpmap,et.normalmap,et.displacementmap,et.fog,et.lights,{emissive:{value:new Ut(0)},specular:{value:new Ut(1118481)},shininess:{value:30}}]),vertexShader:Pt.meshphong_vert,fragmentShader:Pt.meshphong_frag},standard:{uniforms:fe([et.common,et.envmap,et.aomap,et.lightmap,et.emissivemap,et.bumpmap,et.normalmap,et.displacementmap,et.roughnessmap,et.metalnessmap,et.fog,et.lights,{emissive:{value:new Ut(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Pt.meshphysical_vert,fragmentShader:Pt.meshphysical_frag},toon:{uniforms:fe([et.common,et.aomap,et.lightmap,et.emissivemap,et.bumpmap,et.normalmap,et.displacementmap,et.gradientmap,et.fog,et.lights,{emissive:{value:new Ut(0)}}]),vertexShader:Pt.meshtoon_vert,fragmentShader:Pt.meshtoon_frag},matcap:{uniforms:fe([et.common,et.bumpmap,et.normalmap,et.displacementmap,et.fog,{matcap:{value:null}}]),vertexShader:Pt.meshmatcap_vert,fragmentShader:Pt.meshmatcap_frag},points:{uniforms:fe([et.points,et.fog]),vertexShader:Pt.points_vert,fragmentShader:Pt.points_frag},dashed:{uniforms:fe([et.common,et.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Pt.linedashed_vert,fragmentShader:Pt.linedashed_frag},depth:{uniforms:fe([et.common,et.displacementmap]),vertexShader:Pt.depth_vert,fragmentShader:Pt.depth_frag},normal:{uniforms:fe([et.common,et.bumpmap,et.normalmap,et.displacementmap,{opacity:{value:1}}]),vertexShader:Pt.meshnormal_vert,fragmentShader:Pt.meshnormal_frag},sprite:{uniforms:fe([et.sprite,et.fog]),vertexShader:Pt.sprite_vert,fragmentShader:Pt.sprite_frag},background:{uniforms:{uvTransform:{value:new It},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Pt.background_vert,fragmentShader:Pt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new It}},vertexShader:Pt.backgroundCube_vert,fragmentShader:Pt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Pt.cube_vert,fragmentShader:Pt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Pt.equirect_vert,fragmentShader:Pt.equirect_frag},distanceRGBA:{uniforms:fe([et.common,et.displacementmap,{referencePosition:{value:new N},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Pt.distanceRGBA_vert,fragmentShader:Pt.distanceRGBA_frag},shadow:{uniforms:fe([et.lights,et.fog,{color:{value:new Ut(0)},opacity:{value:1}}]),vertexShader:Pt.shadow_vert,fragmentShader:Pt.shadow_frag}};ke.physical={uniforms:fe([ke.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new It},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new It},clearcoatNormalScale:{value:new Vt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new It},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new It},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new It},sheen:{value:0},sheenColor:{value:new Ut(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new It},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new It},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new It},transmissionSamplerSize:{value:new Vt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new It},attenuationDistance:{value:0},attenuationColor:{value:new Ut(0)},specularColor:{value:new Ut(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new It},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new It},anisotropyVector:{value:new Vt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new It}}]),vertexShader:Pt.meshphysical_vert,fragmentShader:Pt.meshphysical_frag};var Qi={r:0,b:0,g:0},bn=new Ve,Ic=new jt;function Lc(i,t,e,n,s,r,a){let o=new Ut(0),c=r===!0?0:1,l,h,p=null,f=0,m=null;function x(A){let S=A.isScene===!0?A.background:null;return S&&S.isTexture&&(S=(A.backgroundBlurriness>0?e:t).get(S)),S}function M(A){let S=!1,E=x(A);E===null?u(o,c):E&&E.isColor&&(u(E,1),S=!0);let O=i.xr.getEnvironmentBlendMode();O==="additive"?n.buffers.color.setClear(0,0,0,1,a):O==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,a),(i.autoClear||S)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function d(A,S){let E=x(S);E&&(E.isCubeTexture||E.mapping===P0)?(h===void 0&&(h=new xe(new Ti(1,1,1),new He({name:"BackgroundCubeMaterial",uniforms:ci(ke.backgroundCube.uniforms),vertexShader:ke.backgroundCube.vertexShader,fragmentShader:ke.backgroundCube.fragmentShader,side:ve,depthTest:!1,depthWrite:!1,fog:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(O,T,w){this.matrixWorld.copyPosition(w.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(h)),bn.copy(S.backgroundRotation),bn.x*=-1,bn.y*=-1,bn.z*=-1,E.isCubeTexture&&E.isRenderTargetTexture===!1&&(bn.y*=-1,bn.z*=-1),h.material.uniforms.envMap.value=E,h.material.uniforms.flipEnvMap.value=E.isCubeTexture&&E.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=S.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=S.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(Ic.makeRotationFromEuler(bn)),h.material.toneMapped=qt.getTransfer(E.colorSpace)!==Kt,(p!==E||f!==E.version||m!==i.toneMapping)&&(h.material.needsUpdate=!0,p=E,f=E.version,m=i.toneMapping),h.layers.enableAll(),A.unshift(h,h.geometry,h.material,0,0,null)):E&&E.isTexture&&(l===void 0&&(l=new xe(new li(2,2),new He({name:"BackgroundMaterial",uniforms:ci(ke.background.uniforms),vertexShader:ke.background.vertexShader,fragmentShader:ke.background.fragmentShader,side:pn,depthTest:!1,depthWrite:!1,fog:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(l)),l.material.uniforms.t2D.value=E,l.material.uniforms.backgroundIntensity.value=S.backgroundIntensity,l.material.toneMapped=qt.getTransfer(E.colorSpace)!==Kt,E.matrixAutoUpdate===!0&&E.updateMatrix(),l.material.uniforms.uvTransform.value.copy(E.matrix),(p!==E||f!==E.version||m!==i.toneMapping)&&(l.material.needsUpdate=!0,p=E,f=E.version,m=i.toneMapping),l.layers.enableAll(),A.unshift(l,l.geometry,l.material,0,0,null))}function u(A,S){A.getRGB(Qi,po(i)),n.buffers.color.setClear(Qi.r,Qi.g,Qi.b,S,a)}return{getClearColor:function(){return o},setClearColor:function(A,S=1){o.set(A),c=S,u(o,c)},getClearAlpha:function(){return c},setClearAlpha:function(A){c=A,u(o,c)},render:M,addToRenderList:d}}function Uc(i,t){let e=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=f(null),r=s,a=!1;function o(g,y,z,B,V){let J=!1,k=p(B,z,y);r!==k&&(r=k,l(r.object)),J=m(g,B,z,V),J&&x(g,B,z,V),V!==null&&t.update(V,i.ELEMENT_ARRAY_BUFFER),(J||a)&&(a=!1,E(g,y,z,B),V!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,t.get(V).buffer))}function c(){return i.createVertexArray()}function l(g){return i.bindVertexArray(g)}function h(g){return i.deleteVertexArray(g)}function p(g,y,z){let B=z.wireframe===!0,V=n[g.id];V===void 0&&(V={},n[g.id]=V);let J=V[y.id];J===void 0&&(J={},V[y.id]=J);let k=J[B];return k===void 0&&(k=f(c()),J[B]=k),k}function f(g){let y=[],z=[],B=[];for(let V=0;V<e;V++)y[V]=0,z[V]=0,B[V]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:y,enabledAttributes:z,attributeDivisors:B,object:g,attributes:{},index:null}}function m(g,y,z,B){let V=r.attributes,J=y.attributes,k=0,Q=z.getAttributes();for(let H in Q)if(Q[H].location>=0){let lt=V[H],pt=J[H];if(pt===void 0&&(H==="instanceMatrix"&&g.instanceMatrix&&(pt=g.instanceMatrix),H==="instanceColor"&&g.instanceColor&&(pt=g.instanceColor)),lt===void 0||lt.attribute!==pt||pt&&lt.data!==pt.data)return!0;k++}return r.attributesNum!==k||r.index!==B}function x(g,y,z,B){let V={},J=y.attributes,k=0,Q=z.getAttributes();for(let H in Q)if(Q[H].location>=0){let lt=J[H];lt===void 0&&(H==="instanceMatrix"&&g.instanceMatrix&&(lt=g.instanceMatrix),H==="instanceColor"&&g.instanceColor&&(lt=g.instanceColor));let pt={};pt.attribute=lt,lt&&lt.data&&(pt.data=lt.data),V[H]=pt,k++}r.attributes=V,r.attributesNum=k,r.index=B}function M(){let g=r.newAttributes;for(let y=0,z=g.length;y<z;y++)g[y]=0}function d(g){u(g,0)}function u(g,y){let z=r.newAttributes,B=r.enabledAttributes,V=r.attributeDivisors;z[g]=1,B[g]===0&&(i.enableVertexAttribArray(g),B[g]=1),V[g]!==y&&(i.vertexAttribDivisor(g,y),V[g]=y)}function A(){let g=r.newAttributes,y=r.enabledAttributes;for(let z=0,B=y.length;z<B;z++)y[z]!==g[z]&&(i.disableVertexAttribArray(z),y[z]=0)}function S(g,y,z,B,V,J,k){k===!0?i.vertexAttribIPointer(g,y,z,V,J):i.vertexAttribPointer(g,y,z,B,V,J)}function E(g,y,z,B){M();let V=B.attributes,J=z.getAttributes(),k=y.defaultAttributeValues;for(let Q in J){let H=J[Q];if(H.location>=0){let rt=V[Q];if(rt===void 0&&(Q==="instanceMatrix"&&g.instanceMatrix&&(rt=g.instanceMatrix),Q==="instanceColor"&&g.instanceColor&&(rt=g.instanceColor)),rt!==void 0){let lt=rt.normalized,pt=rt.itemSize,Dt=t.get(rt);if(Dt===void 0)continue;let Rt=Dt.buffer,W=Dt.type,K=Dt.bytesPerElement,ut=W===i.INT||W===i.UNSIGNED_INT||rt.gpuType===Cr;if(rt.isInterleavedBufferAttribute){let at=rt.data,bt=at.stride,yt=rt.offset;if(at.isInstancedInterleavedBuffer){for(let Nt=0;Nt<H.locationSize;Nt++)u(H.location+Nt,at.meshPerAttribute);g.isInstancedMesh!==!0&&B._maxInstanceCount===void 0&&(B._maxInstanceCount=at.meshPerAttribute*at.count)}else for(let Nt=0;Nt<H.locationSize;Nt++)d(H.location+Nt);i.bindBuffer(i.ARRAY_BUFFER,Rt);for(let Nt=0;Nt<H.locationSize;Nt++)S(H.location+Nt,pt/H.locationSize,W,lt,bt*K,(yt+pt/H.locationSize*Nt)*K,ut)}else{if(rt.isInstancedBufferAttribute){for(let at=0;at<H.locationSize;at++)u(H.location+at,rt.meshPerAttribute);g.isInstancedMesh!==!0&&B._maxInstanceCount===void 0&&(B._maxInstanceCount=rt.meshPerAttribute*rt.count)}else for(let at=0;at<H.locationSize;at++)d(H.location+at);i.bindBuffer(i.ARRAY_BUFFER,Rt);for(let at=0;at<H.locationSize;at++)S(H.location+at,pt/H.locationSize,W,lt,pt*K,pt/H.locationSize*at*K,ut)}}else if(k!==void 0){let lt=k[Q];if(lt!==void 0)switch(lt.length){case 2:i.vertexAttrib2fv(H.location,lt);break;case 3:i.vertexAttrib3fv(H.location,lt);break;case 4:i.vertexAttrib4fv(H.location,lt);break;default:i.vertexAttrib1fv(H.location,lt)}}}}A()}function O(){L();for(let g in n){let y=n[g];for(let z in y){let B=y[z];for(let V in B)h(B[V].object),delete B[V];delete y[z]}delete n[g]}}function T(g){if(n[g.id]===void 0)return;let y=n[g.id];for(let z in y){let B=y[z];for(let V in B)h(B[V].object),delete B[V];delete y[z]}delete n[g.id]}function w(g){for(let y in n){let z=n[y];if(z[g.id]===void 0)continue;let B=z[g.id];for(let V in B)h(B[V].object),delete B[V];delete z[g.id]}}function L(){Z(),a=!0,r!==s&&(r=s,l(r.object))}function Z(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:L,resetDefaultState:Z,dispose:O,releaseStatesOfGeometry:T,releaseStatesOfProgram:w,initAttributes:M,enableAttribute:d,disableUnusedAttributes:A}}function Dc(i,t,e){let n;function s(l){n=l}function r(l,h){i.drawArrays(n,l,h),e.update(h,n,1)}function a(l,h,p){p!==0&&(i.drawArraysInstanced(n,l,h,p),e.update(h,n,p))}function o(l,h,p){if(p===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,h,0,p);let m=0;for(let x=0;x<p;x++)m+=h[x];e.update(m,n,1)}function c(l,h,p,f){if(p===0)return;let m=t.get("WEBGL_multi_draw");if(m===null)for(let x=0;x<l.length;x++)a(l[x],h[x],f[x]);else{m.multiDrawArraysInstancedWEBGL(n,l,0,h,0,f,0,p);let x=0;for(let M=0;M<p;M++)x+=h[M];for(let M=0;M<f.length;M++)e.update(x,n,f[M])}}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o,this.renderMultiDrawInstances=c}function Nc(i,t,e,n){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){let w=t.get("EXT_texture_filter_anisotropic");s=i.getParameter(w.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(w){return!(w!==Fe&&n.convert(w)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(w){let L=w===Ii&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(w!==je&&n.convert(w)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&w!==Ke&&!L)}function c(w){if(w==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";w="mediump"}return w==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=e.precision!==void 0?e.precision:"highp",h=c(l);h!==l&&(console.warn("THREE.WebGLRenderer:",l,"not supported, using",h,"instead."),l=h);let p=e.logarithmicDepthBuffer===!0,f=e.reverseDepthBuffer===!0&&t.has("EXT_clip_control");if(f===!0){let w=t.get("EXT_clip_control");w.clipControlEXT(w.LOWER_LEFT_EXT,w.ZERO_TO_ONE_EXT)}let m=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),x=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),M=i.getParameter(i.MAX_TEXTURE_SIZE),d=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),u=i.getParameter(i.MAX_VERTEX_ATTRIBS),A=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),S=i.getParameter(i.MAX_VARYING_VECTORS),E=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),O=x>0,T=i.getParameter(i.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:c,textureFormatReadable:a,textureTypeReadable:o,precision:l,logarithmicDepthBuffer:p,reverseDepthBuffer:f,maxTextures:m,maxVertexTextures:x,maxTextureSize:M,maxCubemapSize:d,maxAttributes:u,maxVertexUniforms:A,maxVaryings:S,maxFragmentUniforms:E,vertexTextures:O,maxSamples:T}}function Fc(i){let t=this,e=null,n=0,s=!1,r=!1,a=new $e,o=new It,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(p,f){let m=p.length!==0||f||n!==0||s;return s=f,n=p.length,m},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(p,f){e=h(p,f,0)},this.setState=function(p,f,m){let x=p.clippingPlanes,M=p.clipIntersection,d=p.clipShadows,u=i.get(p);if(!s||x===null||x.length===0||r&&!d)r?h(null):l();else{let A=r?0:n,S=A*4,E=u.clippingState||null;c.value=E,E=h(x,f,S,m);for(let O=0;O!==S;++O)E[O]=e[O];u.clippingState=E,this.numIntersection=M?this.numPlanes:0,this.numPlanes+=A}};function l(){c.value!==e&&(c.value=e,c.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(p,f,m,x){let M=p!==null?p.length:0,d=null;if(M!==0){if(d=c.value,x!==!0||d===null){let u=m+M*4,A=f.matrixWorldInverse;o.getNormalMatrix(A),(d===null||d.length<u)&&(d=new Float32Array(u));for(let S=0,E=m;S!==M;++S,E+=4)a.copy(p[S]).applyMatrix4(A,o),a.normal.toArray(d,E),d[E+3]=a.constant}c.value=d,c.needsUpdate=!0}return t.numPlanes=M,t.numIntersection=0,d}}function Oc(i){let t=new WeakMap;function e(a,o){return o===Ss?a.mapping=si:o===bs&&(a.mapping=ri),a}function n(a){if(a&&a.isTexture){let o=a.mapping;if(o===Ss||o===bs)if(t.has(a)){let c=t.get(a).texture;return e(c,a.mapping)}else{let c=a.image;if(c&&c.height>0){let l=new ir(c.height);return l.fromEquirectangularTexture(i,a),t.set(a,l),a.addEventListener("dispose",s),e(l.texture,a.mapping)}else return null}}return a}function s(a){let o=a.target;o.removeEventListener("dispose",s);let c=t.get(o);c!==void 0&&(t.delete(o),c.dispose())}function r(){t=new WeakMap}return{get:n,dispose:r}}var hi=class extends y0{constructor(t=-1,e=1,n=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-t,a=n+t,o=s+e,c=s-e;if(this.view!==null&&this.view.enabled){let l=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,a=r+l*this.view.width,o-=h*this.view.offsetY,c=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,c,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},Qn=4,Sa=[.125,.215,.35,.446,.526,.582],Rn=20,as=new hi,ba=new Ut,os=null,cs=0,ls=0,hs=!1,En=(1+Math.sqrt(5))/2,$n=1/En,wa=[new N(-En,$n,0),new N(En,$n,0),new N(-$n,0,En),new N($n,0,En),new N(0,En,-$n),new N(0,En,$n),new N(-1,1,-1),new N(1,1,-1),new N(-1,1,1),new N(1,1,1)],S0=class{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,n=.1,s=100){os=this._renderer.getRenderTarget(),cs=this._renderer.getActiveCubeFace(),ls=this._renderer.getActiveMipmapLevel(),hs=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);let r=this._allocateTargets();return r.depthBuffer=!0,this._sceneToCubeUV(t,n,s,r),e>0&&this._blur(r,0,0,e),this._applyPMREM(r),this._cleanup(r),r}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Ta(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Aa(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(os,cs,ls),this._renderer.xr.enabled=hs,t.scissorTest=!1,ji(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===si||t.mapping===ri?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),os=this._renderer.getRenderTarget(),cs=this._renderer.getActiveCubeFace(),ls=this._renderer.getActiveMipmapLevel(),hs=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=e||this._allocateTargets();return this._textureToCubeUV(t,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,n={magFilter:Ne,minFilter:Ne,generateMipmaps:!1,type:Ii,format:Fe,colorSpace:_n,depthBuffer:!1},s=Ea(t,e,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Ea(t,e,n);let{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=Bc(r)),this._blurMaterial=zc(r,t,e)}return s}_compileMaterial(t){let e=new xe(this._lodPlanes[0],t);this._renderer.compile(e,as)}_sceneToCubeUV(t,e,n,s){let o=new we(90,1,e,n),c=[1,-1,1,1,1,1],l=[1,1,1,-1,-1,-1],h=this._renderer,p=h.autoClear,f=h.toneMapping;h.getClearColor(ba),h.toneMapping=fn,h.autoClear=!1;let m=new _0({name:"PMREM.Background",side:ve,depthWrite:!1,depthTest:!1}),x=new xe(new Ti,m),M=!1,d=t.background;d?d.isColor&&(m.color.copy(d),t.background=null,M=!0):(m.color.copy(ba),M=!0);for(let u=0;u<6;u++){let A=u%3;A===0?(o.up.set(0,c[u],0),o.lookAt(l[u],0,0)):A===1?(o.up.set(0,0,c[u]),o.lookAt(0,l[u],0)):(o.up.set(0,c[u],0),o.lookAt(0,0,l[u]));let S=this._cubeSize;ji(s,A*S,u>2?S:0,S,S),h.setRenderTarget(s),M&&h.render(x,o),h.render(t,o)}x.geometry.dispose(),x.material.dispose(),h.toneMapping=f,h.autoClear=p,t.background=d}_textureToCubeUV(t,e){let n=this._renderer,s=t.mapping===si||t.mapping===ri;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=Ta()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Aa());let r=s?this._cubemapMaterial:this._equirectMaterial,a=new xe(this._lodPlanes[0],r),o=r.uniforms;o.envMap.value=t;let c=this._cubeSize;ji(e,0,0,3*c,2*c),n.setRenderTarget(e),n.render(a,as)}_applyPMREM(t){let e=this._renderer,n=e.autoClear;e.autoClear=!1;let s=this._lodPlanes.length;for(let r=1;r<s;r++){let a=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),o=wa[(s-r-1)%wa.length];this._blur(t,r-1,r,a,o)}e.autoClear=n}_blur(t,e,n,s,r){let a=this._pingPongRenderTarget;this._halfBlur(t,a,e,n,s,"latitudinal",r),this._halfBlur(a,t,n,n,s,"longitudinal",r)}_halfBlur(t,e,n,s,r,a,o){let c=this._renderer,l=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let h=3,p=new xe(this._lodPlanes[s],l),f=l.uniforms,m=this._sizeLods[n]-1,x=isFinite(r)?Math.PI/(2*m):2*Math.PI/(2*Rn-1),M=r/x,d=isFinite(r)?1+Math.floor(h*M):Rn;d>Rn&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${d} samples when the maximum is set to ${Rn}`);let u=[],A=0;for(let w=0;w<Rn;++w){let L=w/M,Z=Math.exp(-L*L/2);u.push(Z),w===0?A+=Z:w<d&&(A+=2*Z)}for(let w=0;w<u.length;w++)u[w]=u[w]/A;f.envMap.value=t.texture,f.samples.value=d,f.weights.value=u,f.latitudinal.value=a==="latitudinal",o&&(f.poleAxis.value=o);let{_lodMax:S}=this;f.dTheta.value=x,f.mipInt.value=S-n;let E=this._sizeLods[s],O=3*E*(s>S-Qn?s-S+Qn:0),T=4*(this._cubeSize-E);ji(e,O,T,3*E,2*E),c.setRenderTarget(e),c.render(p,as)}};function Bc(i){let t=[],e=[],n=[],s=i,r=i-Qn+1+Sa.length;for(let a=0;a<r;a++){let o=Math.pow(2,s);e.push(o);let c=1/o;a>i-Qn?c=Sa[a-i+Qn-1]:a===0&&(c=0),n.push(c);let l=1/(o-2),h=-l,p=1+l,f=[h,h,p,h,p,p,h,h,p,p,h,p],m=6,x=6,M=3,d=2,u=1,A=new Float32Array(M*x*m),S=new Float32Array(d*x*m),E=new Float32Array(u*x*m);for(let T=0;T<m;T++){let w=T%3*2/3-1,L=T>2?0:-1,Z=[w,L,0,w+2/3,L,0,w+2/3,L+1,0,w,L,0,w+2/3,L+1,0,w,L+1,0];A.set(Z,M*x*T),S.set(f,d*x*T);let g=[T,T,T,T,T,T];E.set(g,u*x*T)}let O=new en;O.setAttribute("position",new Re(A,M)),O.setAttribute("uv",new Re(S,d)),O.setAttribute("faceIndex",new Re(E,u)),t.push(O),s>Qn&&s--}return{lodPlanes:t,sizeLods:e,sigmas:n}}function Ea(i,t,e){let n=new tn(i,t,e);return n.texture.mapping=P0,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function ji(i,t,e,n,s){i.viewport.set(t,e,n,s),i.scissor.set(t,e,n,s)}function zc(i,t,e){let n=new Float32Array(Rn),s=new N(0,1,0);return new He({name:"SphericalGaussianBlur",defines:{n:Rn,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:Or(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:dn,depthTest:!1,depthWrite:!1})}function Aa(){return new He({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Or(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:dn,depthTest:!1,depthWrite:!1})}function Ta(){return new He({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Or(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:dn,depthTest:!1,depthWrite:!1})}function Or(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function kc(i){let t=new WeakMap,e=null;function n(o){if(o&&o.isTexture){let c=o.mapping,l=c===Ss||c===bs,h=c===si||c===ri;if(l||h){let p=t.get(o),f=p!==void 0?p.texture.pmremVersion:0;if(o.isRenderTargetTexture&&o.pmremVersion!==f)return e===null&&(e=new S0(i)),p=l?e.fromEquirectangular(o,p):e.fromCubemap(o,p),p.texture.pmremVersion=o.pmremVersion,t.set(o,p),p.texture;if(p!==void 0)return p.texture;{let m=o.image;return l&&m&&m.height>0||h&&m&&s(m)?(e===null&&(e=new S0(i)),p=l?e.fromEquirectangular(o):e.fromCubemap(o),p.texture.pmremVersion=o.pmremVersion,t.set(o,p),o.addEventListener("dispose",r),p.texture):null}}}return o}function s(o){let c=0,l=6;for(let h=0;h<l;h++)o[h]!==void 0&&c++;return c===l}function r(o){let c=o.target;c.removeEventListener("dispose",r);let l=t.get(c);l!==void 0&&(t.delete(c),l.dispose())}function a(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:n,dispose:a}}function Vc(i){let t={};function e(n){if(t[n]!==void 0)return t[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return t[n]=s,s}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){let s=e(n);return s===null&&o0("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function Hc(i,t,e,n){let s={},r=new WeakMap;function a(p){let f=p.target;f.index!==null&&t.remove(f.index);for(let x in f.attributes)t.remove(f.attributes[x]);for(let x in f.morphAttributes){let M=f.morphAttributes[x];for(let d=0,u=M.length;d<u;d++)t.remove(M[d])}f.removeEventListener("dispose",a),delete s[f.id];let m=r.get(f);m&&(t.remove(m),r.delete(f)),n.releaseStatesOfGeometry(f),f.isInstancedBufferGeometry===!0&&delete f._maxInstanceCount,e.memory.geometries--}function o(p,f){return s[f.id]===!0||(f.addEventListener("dispose",a),s[f.id]=!0,e.memory.geometries++),f}function c(p){let f=p.attributes;for(let x in f)t.update(f[x],i.ARRAY_BUFFER);let m=p.morphAttributes;for(let x in m){let M=m[x];for(let d=0,u=M.length;d<u;d++)t.update(M[d],i.ARRAY_BUFFER)}}function l(p){let f=[],m=p.index,x=p.attributes.position,M=0;if(m!==null){let A=m.array;M=m.version;for(let S=0,E=A.length;S<E;S+=3){let O=A[S+0],T=A[S+1],w=A[S+2];f.push(O,T,T,w,w,O)}}else if(x!==void 0){let A=x.array;M=x.version;for(let S=0,E=A.length/3-1;S<E;S+=3){let O=S+0,T=S+1,w=S+2;f.push(O,T,T,w,w,O)}}else return;let d=new(uo(f)?v0:x0)(f,1);d.version=M;let u=r.get(p);u&&t.remove(u),r.set(p,d)}function h(p){let f=r.get(p);if(f){let m=p.index;m!==null&&f.version<m.version&&l(p)}else l(p);return r.get(p)}return{get:o,update:c,getWireframeAttribute:h}}function Gc(i,t,e){let n;function s(f){n=f}let r,a;function o(f){r=f.type,a=f.bytesPerElement}function c(f,m){i.drawElements(n,m,r,f*a),e.update(m,n,1)}function l(f,m,x){x!==0&&(i.drawElementsInstanced(n,m,r,f*a,x),e.update(m,n,x))}function h(f,m,x){if(x===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,m,0,r,f,0,x);let d=0;for(let u=0;u<x;u++)d+=m[u];e.update(d,n,1)}function p(f,m,x,M){if(x===0)return;let d=t.get("WEBGL_multi_draw");if(d===null)for(let u=0;u<f.length;u++)l(f[u]/a,m[u],M[u]);else{d.multiDrawElementsInstancedWEBGL(n,m,0,r,f,0,M,0,x);let u=0;for(let A=0;A<x;A++)u+=m[A];for(let A=0;A<M.length;A++)e.update(u,n,M[A])}}this.setMode=s,this.setIndex=o,this.render=c,this.renderInstances=l,this.renderMultiDraw=h,this.renderMultiDrawInstances=p}function Wc(i){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(e.calls++,a){case i.TRIANGLES:e.triangles+=o*(r/3);break;case i.LINES:e.lines+=o*(r/2);break;case i.LINE_STRIP:e.lines+=o*(r-1);break;case i.LINE_LOOP:e.lines+=o*r;break;case i.POINTS:e.points+=o*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",a);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:n}}function Xc(i,t,e){let n=new WeakMap,s=new ee;function r(a,o,c){let l=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,p=h!==void 0?h.length:0,f=n.get(o);if(f===void 0||f.count!==p){let Z=function(){w.dispose(),n.delete(o),o.removeEventListener("dispose",Z)};f!==void 0&&f.texture.dispose();let m=o.morphAttributes.position!==void 0,x=o.morphAttributes.normal!==void 0,M=o.morphAttributes.color!==void 0,d=o.morphAttributes.position||[],u=o.morphAttributes.normal||[],A=o.morphAttributes.color||[],S=0;m===!0&&(S=1),x===!0&&(S=2),M===!0&&(S=3);let E=o.attributes.position.count*S,O=1;E>t.maxTextureSize&&(O=Math.ceil(E/t.maxTextureSize),E=t.maxTextureSize);let T=new Float32Array(E*O*4*p),w=new m0(T,E,O,p);w.type=Ke,w.needsUpdate=!0;let L=S*4;for(let g=0;g<p;g++){let y=d[g],z=u[g],B=A[g],V=E*O*4*g;for(let J=0;J<y.count;J++){let k=J*L;m===!0&&(s.fromBufferAttribute(y,J),T[V+k+0]=s.x,T[V+k+1]=s.y,T[V+k+2]=s.z,T[V+k+3]=0),x===!0&&(s.fromBufferAttribute(z,J),T[V+k+4]=s.x,T[V+k+5]=s.y,T[V+k+6]=s.z,T[V+k+7]=0),M===!0&&(s.fromBufferAttribute(B,J),T[V+k+8]=s.x,T[V+k+9]=s.y,T[V+k+10]=s.z,T[V+k+11]=B.itemSize===4?s.w:1)}}f={count:p,texture:w,size:new Vt(E,O)},n.set(o,f),o.addEventListener("dispose",Z)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)c.getUniforms().setValue(i,"morphTexture",a.morphTexture,e);else{let m=0;for(let M=0;M<l.length;M++)m+=l[M];let x=o.morphTargetsRelative?1:1-m;c.getUniforms().setValue(i,"morphTargetBaseInfluence",x),c.getUniforms().setValue(i,"morphTargetInfluences",l)}c.getUniforms().setValue(i,"morphTargetsTexture",f.texture,e),c.getUniforms().setValue(i,"morphTargetsTextureSize",f.size)}return{update:r}}function qc(i,t,e,n){let s=new WeakMap;function r(c){let l=n.render.frame,h=c.geometry,p=t.get(c,h);if(s.get(p)!==l&&(t.update(p),s.set(p,l)),c.isInstancedMesh&&(c.hasEventListener("dispose",o)===!1&&c.addEventListener("dispose",o),s.get(c)!==l&&(e.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,i.ARRAY_BUFFER),s.set(c,l))),c.isSkinnedMesh){let f=c.skeleton;s.get(f)!==l&&(f.update(),s.set(f,l))}return p}function a(){s=new WeakMap}function o(c){let l=c.target;l.removeEventListener("dispose",o),e.remove(l.instanceMatrix),l.instanceColor!==null&&e.remove(l.instanceColor)}return{update:r,dispose:a}}var b0=class extends Ce{constructor(t,e,n,s,r,a,o,c,l,h=ti){if(h!==ti&&h!==oi)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&h===ti&&(n=In),n===void 0&&h===oi&&(n=ai),super(null,s,r,a,o,c,h,n,l),this.isDepthTexture=!0,this.image={width:t,height:e},this.magFilter=o!==void 0?o:Te,this.minFilter=c!==void 0?c:Te,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}},go=new Ce,Ra=new b0(1,1),_o=new m0,xo=new er,vo=new M0,Ca=[],Pa=[],Ia=new Float32Array(16),La=new Float32Array(9),Ua=new Float32Array(4);function fi(i,t,e){let n=i[0];if(n<=0||n>0)return i;let s=t*e,r=Ca[s];if(r===void 0&&(r=new Float32Array(s),Ca[s]=r),t!==0){n.toArray(r,0);for(let a=1,o=0;a!==t;++a)o+=e,i[a].toArray(r,o)}return r}function re(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function ae(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function L0(i,t){let e=Pa[t];e===void 0&&(e=new Int32Array(t),Pa[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function Yc(i,t){let e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function Zc(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(re(e,t))return;i.uniform2fv(this.addr,t),ae(e,t)}}function Jc(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(re(e,t))return;i.uniform3fv(this.addr,t),ae(e,t)}}function $c(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(re(e,t))return;i.uniform4fv(this.addr,t),ae(e,t)}}function Kc(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(re(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),ae(e,t)}else{if(re(e,n))return;Ua.set(n),i.uniformMatrix2fv(this.addr,!1,Ua),ae(e,n)}}function Qc(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(re(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),ae(e,t)}else{if(re(e,n))return;La.set(n),i.uniformMatrix3fv(this.addr,!1,La),ae(e,n)}}function jc(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(re(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),ae(e,t)}else{if(re(e,n))return;Ia.set(n),i.uniformMatrix4fv(this.addr,!1,Ia),ae(e,n)}}function tl(i,t){let e=this.cache;e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function el(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(re(e,t))return;i.uniform2iv(this.addr,t),ae(e,t)}}function nl(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(re(e,t))return;i.uniform3iv(this.addr,t),ae(e,t)}}function il(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(re(e,t))return;i.uniform4iv(this.addr,t),ae(e,t)}}function sl(i,t){let e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function rl(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(re(e,t))return;i.uniform2uiv(this.addr,t),ae(e,t)}}function al(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(re(e,t))return;i.uniform3uiv(this.addr,t),ae(e,t)}}function ol(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(re(e,t))return;i.uniform4uiv(this.addr,t),ae(e,t)}}function cl(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?(Ra.compareFunction=lo,r=Ra):r=go,e.setTexture2D(t||r,s)}function ll(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture3D(t||xo,s)}function hl(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTextureCube(t||vo,s)}function ul(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture2DArray(t||_o,s)}function dl(i){switch(i){case 5126:return Yc;case 35664:return Zc;case 35665:return Jc;case 35666:return $c;case 35674:return Kc;case 35675:return Qc;case 35676:return jc;case 5124:case 35670:return tl;case 35667:case 35671:return el;case 35668:case 35672:return nl;case 35669:case 35673:return il;case 5125:return sl;case 36294:return rl;case 36295:return al;case 36296:return ol;case 35678:case 36198:case 36298:case 36306:case 35682:return cl;case 35679:case 36299:case 36307:return ll;case 35680:case 36300:case 36308:case 36293:return hl;case 36289:case 36303:case 36311:case 36292:return ul}}function fl(i,t){i.uniform1fv(this.addr,t)}function pl(i,t){let e=fi(t,this.size,2);i.uniform2fv(this.addr,e)}function ml(i,t){let e=fi(t,this.size,3);i.uniform3fv(this.addr,e)}function gl(i,t){let e=fi(t,this.size,4);i.uniform4fv(this.addr,e)}function _l(i,t){let e=fi(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function xl(i,t){let e=fi(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function vl(i,t){let e=fi(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function yl(i,t){i.uniform1iv(this.addr,t)}function Ml(i,t){i.uniform2iv(this.addr,t)}function Sl(i,t){i.uniform3iv(this.addr,t)}function bl(i,t){i.uniform4iv(this.addr,t)}function wl(i,t){i.uniform1uiv(this.addr,t)}function El(i,t){i.uniform2uiv(this.addr,t)}function Al(i,t){i.uniform3uiv(this.addr,t)}function Tl(i,t){i.uniform4uiv(this.addr,t)}function Rl(i,t,e){let n=this.cache,s=t.length,r=L0(e,s);re(n,r)||(i.uniform1iv(this.addr,r),ae(n,r));for(let a=0;a!==s;++a)e.setTexture2D(t[a]||go,r[a])}function Cl(i,t,e){let n=this.cache,s=t.length,r=L0(e,s);re(n,r)||(i.uniform1iv(this.addr,r),ae(n,r));for(let a=0;a!==s;++a)e.setTexture3D(t[a]||xo,r[a])}function Pl(i,t,e){let n=this.cache,s=t.length,r=L0(e,s);re(n,r)||(i.uniform1iv(this.addr,r),ae(n,r));for(let a=0;a!==s;++a)e.setTextureCube(t[a]||vo,r[a])}function Il(i,t,e){let n=this.cache,s=t.length,r=L0(e,s);re(n,r)||(i.uniform1iv(this.addr,r),ae(n,r));for(let a=0;a!==s;++a)e.setTexture2DArray(t[a]||_o,r[a])}function Ll(i){switch(i){case 5126:return fl;case 35664:return pl;case 35665:return ml;case 35666:return gl;case 35674:return _l;case 35675:return xl;case 35676:return vl;case 5124:case 35670:return yl;case 35667:case 35671:return Ml;case 35668:case 35672:return Sl;case 35669:case 35673:return bl;case 5125:return wl;case 36294:return El;case 36295:return Al;case 36296:return Tl;case 35678:case 36198:case 36298:case 36306:case 35682:return Rl;case 35679:case 36299:case 36307:return Cl;case 35680:case 36300:case 36308:case 36293:return Pl;case 36289:case 36303:case 36311:case 36292:return Il}}var sr=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=dl(e.type)}},rr=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=Ll(e.type)}},ar=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(t,e[o.id],n)}}},us=/(\w+)(\])?(\[|\.)?/g;function Da(i,t){i.seq.push(t),i.map[t.id]=t}function Ul(i,t,e){let n=i.name,s=n.length;for(us.lastIndex=0;;){let r=us.exec(n),a=us.lastIndex,o=r[1],c=r[2]==="]",l=r[3];if(c&&(o=o|0),l===void 0||l==="["&&a+2===s){Da(e,l===void 0?new sr(o,i,t):new rr(o,i,t));break}else{let p=e.map[o];p===void 0&&(p=new ar(o),Da(e,p)),e=p}}}var ni=class{constructor(t,e){this.seq=[],this.map={};let n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){let r=t.getActiveUniform(e,s),a=t.getUniformLocation(e,r.name);Ul(r,a,this)}}setValue(t,e,n,s){let r=this.map[e];r!==void 0&&r.setValue(t,n,s)}setOptional(t,e,n){let s=e[n];s!==void 0&&this.setValue(t,n,s)}static upload(t,e,n,s){for(let r=0,a=e.length;r!==a;++r){let o=e[r],c=n[o.id];c.needsUpdate!==!1&&o.setValue(t,c.value,s)}}static seqWithValue(t,e){let n=[];for(let s=0,r=t.length;s!==r;++s){let a=t[s];a.id in e&&n.push(a)}return n}};function Na(i,t,e){let n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}var Dl=37297,Nl=0;function Fl(i,t){let e=i.split(`
`),n=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let a=s;a<r;a++){let o=a+1;n.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return n.join(`
`)}function Ol(i){let t=qt.getPrimaries(qt.workingColorSpace),e=qt.getPrimaries(i),n;switch(t===e?n="":t===u0&&e===h0?n="LinearDisplayP3ToLinearSRGB":t===h0&&e===u0&&(n="LinearSRGBToLinearDisplayP3"),i){case _n:case I0:return[n,"LinearTransferOETF"];case ze:case Nr:return[n,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space:",i),[n,"LinearTransferOETF"]}}function Fa(i,t,e){let n=i.getShaderParameter(t,i.COMPILE_STATUS),s=i.getShaderInfoLog(t).trim();if(n&&s==="")return"";let r=/ERROR: 0:(\d+)/.exec(s);if(r){let a=parseInt(r[1]);return e.toUpperCase()+`

`+s+`

`+Fl(i.getShaderSource(t),a)}else return s}function Bl(i,t){let e=Ol(t);return`vec4 ${i}( vec4 value ) { return ${e[0]}( ${e[1]}( value ) ); }`}function zl(i,t){let e;switch(t){case Zo:e="Linear";break;case Jo:e="Reinhard";break;case $o:e="Cineon";break;case Ko:e="ACESFilmic";break;case jo:e="AgX";break;case t1:e="Neutral";break;case Qo:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var t0=new N;function kl(){qt.getLuminanceCoefficients(t0);let i=t0.x.toFixed(4),t=t0.y.toFixed(4),e=t0.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Vl(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(vi).join(`
`)}function Hl(i){let t=[];for(let e in i){let n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function Gl(i,t){let e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(t,s),a=r.name,o=1;r.type===i.FLOAT_MAT2&&(o=2),r.type===i.FLOAT_MAT3&&(o=3),r.type===i.FLOAT_MAT4&&(o=4),e[a]={type:r.type,location:i.getAttribLocation(t,a),locationSize:o}}return e}function vi(i){return i!==""}function Oa(i,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function Ba(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var Wl=/^[ \t]*#include +<([\w\d./]+)>/gm;function or(i){return i.replace(Wl,ql)}var Xl=new Map;function ql(i,t){let e=Pt[t];if(e===void 0){let n=Xl.get(t);if(n!==void 0)e=Pt[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,n);else throw new Error("Can not resolve #include <"+t+">")}return or(e)}var Yl=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function za(i){return i.replace(Yl,Zl)}function Zl(i,t,e,n){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function ka(i){let t=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?t+=`
#define HIGH_PRECISION`:i.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}function Jl(i){let t="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===Ja?t="SHADOWMAP_TYPE_PCF":i.shadowMapType===Rr?t="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===Je&&(t="SHADOWMAP_TYPE_VSM"),t}function $l(i){let t="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case si:case ri:t="ENVMAP_TYPE_CUBE";break;case P0:t="ENVMAP_TYPE_CUBE_UV";break}return t}function Kl(i){let t="ENVMAP_MODE_REFLECTION";if(i.envMap)switch(i.envMapMode){case ri:t="ENVMAP_MODE_REFRACTION";break}return t}function Ql(i){let t="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case $a:t="ENVMAP_BLENDING_MULTIPLY";break;case qo:t="ENVMAP_BLENDING_MIX";break;case Yo:t="ENVMAP_BLENDING_ADD";break}return t}function jl(i){let t=i.envMapCubeUVHeight;if(t===null)return null;let e=Math.log2(t)-2,n=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:n,maxMip:e}}function t3(i,t,e,n){let s=i.getContext(),r=e.defines,a=e.vertexShader,o=e.fragmentShader,c=Jl(e),l=$l(e),h=Kl(e),p=Ql(e),f=jl(e),m=Vl(e),x=Hl(r),M=s.createProgram(),d,u,A=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(d=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,x].filter(vi).join(`
`),d.length>0&&(d+=`
`),u=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,x].filter(vi).join(`
`),u.length>0&&(u+=`
`)):(d=[ka(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,x,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(vi).join(`
`),u=[ka(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,x,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+l:"",e.envMap?"#define "+h:"",e.envMap?"#define "+p:"",f?"#define CUBEUV_TEXEL_WIDTH "+f.texelWidth:"",f?"#define CUBEUV_TEXEL_HEIGHT "+f.texelHeight:"",f?"#define CUBEUV_MAX_MIP "+f.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==fn?"#define TONE_MAPPING":"",e.toneMapping!==fn?Pt.tonemapping_pars_fragment:"",e.toneMapping!==fn?zl("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Pt.colorspace_pars_fragment,Bl("linearToOutputTexel",e.outputColorSpace),kl(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(vi).join(`
`)),a=or(a),a=Oa(a,e),a=Ba(a,e),o=or(o),o=Oa(o,e),o=Ba(o,e),a=za(a),o=za(o),e.isRawShaderMaterial!==!0&&(A=`#version 300 es
`,d=[m,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+d,u=["#define varying in",e.glslVersion===ia?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===ia?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+u);let S=A+d+a,E=A+u+o,O=Na(s,s.VERTEX_SHADER,S),T=Na(s,s.FRAGMENT_SHADER,E);s.attachShader(M,O),s.attachShader(M,T),e.index0AttributeName!==void 0?s.bindAttribLocation(M,0,e.index0AttributeName):e.morphTargets===!0&&s.bindAttribLocation(M,0,"position"),s.linkProgram(M);function w(y){if(i.debug.checkShaderErrors){let z=s.getProgramInfoLog(M).trim(),B=s.getShaderInfoLog(O).trim(),V=s.getShaderInfoLog(T).trim(),J=!0,k=!0;if(s.getProgramParameter(M,s.LINK_STATUS)===!1)if(J=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,M,O,T);else{let Q=Fa(s,O,"vertex"),H=Fa(s,T,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(M,s.VALIDATE_STATUS)+`

Material Name: `+y.name+`
Material Type: `+y.type+`

Program Info Log: `+z+`
`+Q+`
`+H)}else z!==""?console.warn("THREE.WebGLProgram: Program Info Log:",z):(B===""||V==="")&&(k=!1);k&&(y.diagnostics={runnable:J,programLog:z,vertexShader:{log:B,prefix:d},fragmentShader:{log:V,prefix:u}})}s.deleteShader(O),s.deleteShader(T),L=new ni(s,M),Z=Gl(s,M)}let L;this.getUniforms=function(){return L===void 0&&w(this),L};let Z;this.getAttributes=function(){return Z===void 0&&w(this),Z};let g=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return g===!1&&(g=s.getProgramParameter(M,Dl)),g},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(M),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=Nl++,this.cacheKey=t,this.usedTimes=1,this.program=M,this.vertexShader=O,this.fragmentShader=T,this}var e3=0,cr=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){let e=t.vertexShader,n=t.fragmentShader,s=this._getShaderStage(e),r=this._getShaderStage(n),a=this._getShaderCacheForMaterial(t);return a.has(s)===!1&&(a.add(s),s.usedTimes++),a.has(r)===!1&&(a.add(r),r.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){let e=this.shaderCache,n=e.get(t);return n===void 0&&(n=new lr(t),e.set(t,n)),n}},lr=class{constructor(t){this.id=e3++,this.code=t,this.usedTimes=0}};function n3(i,t,e,n,s,r,a){let o=new Ai,c=new cr,l=new Set,h=[],p=s.logarithmicDepthBuffer,f=s.reverseDepthBuffer,m=s.vertexTextures,x=s.precision,M={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function d(g){return l.add(g),g===0?"uv":`uv${g}`}function u(g,y,z,B,V){let J=B.fog,k=V.geometry,Q=g.isMeshStandardMaterial?B.environment:null,H=(g.isMeshStandardMaterial?e:t).get(g.envMap||Q),rt=H&&H.mapping===P0?H.image.height:null,lt=M[g.type];g.precision!==null&&(x=s.getMaxPrecision(g.precision),x!==g.precision&&console.warn("THREE.WebGLProgram.getParameters:",g.precision,"not supported, using",x,"instead."));let pt=k.morphAttributes.position||k.morphAttributes.normal||k.morphAttributes.color,Dt=pt!==void 0?pt.length:0,Rt=0;k.morphAttributes.position!==void 0&&(Rt=1),k.morphAttributes.normal!==void 0&&(Rt=2),k.morphAttributes.color!==void 0&&(Rt=3);let W,K,ut,at;if(lt){let _e=ke[lt];W=_e.vertexShader,K=_e.fragmentShader}else W=g.vertexShader,K=g.fragmentShader,c.update(g),ut=c.getVertexShaderID(g),at=c.getFragmentShaderID(g);let bt=i.getRenderTarget(),yt=V.isInstancedMesh===!0,Nt=V.isBatchedMesh===!0,Gt=!!g.map,Ft=!!g.matcap,R=!!H,oe=!!g.aoMap,Lt=!!g.lightMap,Ot=!!g.bumpMap,Mt=!!g.normalMap,Yt=!!g.displacementMap,St=!!g.emissiveMap,b=!!g.metalnessMap,_=!!g.roughnessMap,U=g.anisotropy>0,q=g.clearcoat>0,$=g.dispersion>0,X=g.iridescence>0,_t=g.sheen>0,nt=g.transmission>0,ht=U&&!!g.anisotropyMap,kt=q&&!!g.clearcoatMap,j=q&&!!g.clearcoatNormalMap,dt=q&&!!g.clearcoatRoughnessMap,At=X&&!!g.iridescenceMap,Tt=X&&!!g.iridescenceThicknessMap,ft=_t&&!!g.sheenColorMap,Bt=_t&&!!g.sheenRoughnessMap,Ct=!!g.specularMap,Jt=!!g.specularColorMap,C=!!g.specularIntensityMap,ot=nt&&!!g.transmissionMap,G=nt&&!!g.thicknessMap,Y=!!g.gradientMap,it=!!g.alphaMap,ct=g.alphaTest>0,zt=!!g.alphaHash,ie=!!g.extensions,ge=fn;g.toneMapped&&(bt===null||bt.isXRRenderTarget===!0)&&(ge=i.toneMapping);let Ht={shaderID:lt,shaderType:g.type,shaderName:g.name,vertexShader:W,fragmentShader:K,defines:g.defines,customVertexShaderID:ut,customFragmentShaderID:at,isRawShaderMaterial:g.isRawShaderMaterial===!0,glslVersion:g.glslVersion,precision:x,batching:Nt,batchingColor:Nt&&V._colorsTexture!==null,instancing:yt,instancingColor:yt&&V.instanceColor!==null,instancingMorph:yt&&V.morphTexture!==null,supportsVertexTextures:m,outputColorSpace:bt===null?i.outputColorSpace:bt.isXRRenderTarget===!0?bt.texture.colorSpace:_n,alphaToCoverage:!!g.alphaToCoverage,map:Gt,matcap:Ft,envMap:R,envMapMode:R&&H.mapping,envMapCubeUVHeight:rt,aoMap:oe,lightMap:Lt,bumpMap:Ot,normalMap:Mt,displacementMap:m&&Yt,emissiveMap:St,normalMapObjectSpace:Mt&&g.normalMapType===s1,normalMapTangentSpace:Mt&&g.normalMapType===co,metalnessMap:b,roughnessMap:_,anisotropy:U,anisotropyMap:ht,clearcoat:q,clearcoatMap:kt,clearcoatNormalMap:j,clearcoatRoughnessMap:dt,dispersion:$,iridescence:X,iridescenceMap:At,iridescenceThicknessMap:Tt,sheen:_t,sheenColorMap:ft,sheenRoughnessMap:Bt,specularMap:Ct,specularColorMap:Jt,specularIntensityMap:C,transmission:nt,transmissionMap:ot,thicknessMap:G,gradientMap:Y,opaque:g.transparent===!1&&g.blending===jn&&g.alphaToCoverage===!1,alphaMap:it,alphaTest:ct,alphaHash:zt,combine:g.combine,mapUv:Gt&&d(g.map.channel),aoMapUv:oe&&d(g.aoMap.channel),lightMapUv:Lt&&d(g.lightMap.channel),bumpMapUv:Ot&&d(g.bumpMap.channel),normalMapUv:Mt&&d(g.normalMap.channel),displacementMapUv:Yt&&d(g.displacementMap.channel),emissiveMapUv:St&&d(g.emissiveMap.channel),metalnessMapUv:b&&d(g.metalnessMap.channel),roughnessMapUv:_&&d(g.roughnessMap.channel),anisotropyMapUv:ht&&d(g.anisotropyMap.channel),clearcoatMapUv:kt&&d(g.clearcoatMap.channel),clearcoatNormalMapUv:j&&d(g.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:dt&&d(g.clearcoatRoughnessMap.channel),iridescenceMapUv:At&&d(g.iridescenceMap.channel),iridescenceThicknessMapUv:Tt&&d(g.iridescenceThicknessMap.channel),sheenColorMapUv:ft&&d(g.sheenColorMap.channel),sheenRoughnessMapUv:Bt&&d(g.sheenRoughnessMap.channel),specularMapUv:Ct&&d(g.specularMap.channel),specularColorMapUv:Jt&&d(g.specularColorMap.channel),specularIntensityMapUv:C&&d(g.specularIntensityMap.channel),transmissionMapUv:ot&&d(g.transmissionMap.channel),thicknessMapUv:G&&d(g.thicknessMap.channel),alphaMapUv:it&&d(g.alphaMap.channel),vertexTangents:!!k.attributes.tangent&&(Mt||U),vertexColors:g.vertexColors,vertexAlphas:g.vertexColors===!0&&!!k.attributes.color&&k.attributes.color.itemSize===4,pointsUvs:V.isPoints===!0&&!!k.attributes.uv&&(Gt||it),fog:!!J,useFog:g.fog===!0,fogExp2:!!J&&J.isFogExp2,flatShading:g.flatShading===!0,sizeAttenuation:g.sizeAttenuation===!0,logarithmicDepthBuffer:p,reverseDepthBuffer:f,skinning:V.isSkinnedMesh===!0,morphTargets:k.morphAttributes.position!==void 0,morphNormals:k.morphAttributes.normal!==void 0,morphColors:k.morphAttributes.color!==void 0,morphTargetsCount:Dt,morphTextureStride:Rt,numDirLights:y.directional.length,numPointLights:y.point.length,numSpotLights:y.spot.length,numSpotLightMaps:y.spotLightMap.length,numRectAreaLights:y.rectArea.length,numHemiLights:y.hemi.length,numDirLightShadows:y.directionalShadowMap.length,numPointLightShadows:y.pointShadowMap.length,numSpotLightShadows:y.spotShadowMap.length,numSpotLightShadowsWithMaps:y.numSpotLightShadowsWithMaps,numLightProbes:y.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:g.dithering,shadowMapEnabled:i.shadowMap.enabled&&z.length>0,shadowMapType:i.shadowMap.type,toneMapping:ge,decodeVideoTexture:Gt&&g.map.isVideoTexture===!0&&qt.getTransfer(g.map.colorSpace)===Kt,premultipliedAlpha:g.premultipliedAlpha,doubleSided:g.side===De,flipSided:g.side===ve,useDepthPacking:g.depthPacking>=0,depthPacking:g.depthPacking||0,index0AttributeName:g.index0AttributeName,extensionClipCullDistance:ie&&g.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(ie&&g.extensions.multiDraw===!0||Nt)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:g.customProgramCacheKey()};return Ht.vertexUv1s=l.has(1),Ht.vertexUv2s=l.has(2),Ht.vertexUv3s=l.has(3),l.clear(),Ht}function A(g){let y=[];if(g.shaderID?y.push(g.shaderID):(y.push(g.customVertexShaderID),y.push(g.customFragmentShaderID)),g.defines!==void 0)for(let z in g.defines)y.push(z),y.push(g.defines[z]);return g.isRawShaderMaterial===!1&&(S(y,g),E(y,g),y.push(i.outputColorSpace)),y.push(g.customProgramCacheKey),y.join()}function S(g,y){g.push(y.precision),g.push(y.outputColorSpace),g.push(y.envMapMode),g.push(y.envMapCubeUVHeight),g.push(y.mapUv),g.push(y.alphaMapUv),g.push(y.lightMapUv),g.push(y.aoMapUv),g.push(y.bumpMapUv),g.push(y.normalMapUv),g.push(y.displacementMapUv),g.push(y.emissiveMapUv),g.push(y.metalnessMapUv),g.push(y.roughnessMapUv),g.push(y.anisotropyMapUv),g.push(y.clearcoatMapUv),g.push(y.clearcoatNormalMapUv),g.push(y.clearcoatRoughnessMapUv),g.push(y.iridescenceMapUv),g.push(y.iridescenceThicknessMapUv),g.push(y.sheenColorMapUv),g.push(y.sheenRoughnessMapUv),g.push(y.specularMapUv),g.push(y.specularColorMapUv),g.push(y.specularIntensityMapUv),g.push(y.transmissionMapUv),g.push(y.thicknessMapUv),g.push(y.combine),g.push(y.fogExp2),g.push(y.sizeAttenuation),g.push(y.morphTargetsCount),g.push(y.morphAttributeCount),g.push(y.numDirLights),g.push(y.numPointLights),g.push(y.numSpotLights),g.push(y.numSpotLightMaps),g.push(y.numHemiLights),g.push(y.numRectAreaLights),g.push(y.numDirLightShadows),g.push(y.numPointLightShadows),g.push(y.numSpotLightShadows),g.push(y.numSpotLightShadowsWithMaps),g.push(y.numLightProbes),g.push(y.shadowMapType),g.push(y.toneMapping),g.push(y.numClippingPlanes),g.push(y.numClipIntersection),g.push(y.depthPacking)}function E(g,y){o.disableAll(),y.supportsVertexTextures&&o.enable(0),y.instancing&&o.enable(1),y.instancingColor&&o.enable(2),y.instancingMorph&&o.enable(3),y.matcap&&o.enable(4),y.envMap&&o.enable(5),y.normalMapObjectSpace&&o.enable(6),y.normalMapTangentSpace&&o.enable(7),y.clearcoat&&o.enable(8),y.iridescence&&o.enable(9),y.alphaTest&&o.enable(10),y.vertexColors&&o.enable(11),y.vertexAlphas&&o.enable(12),y.vertexUv1s&&o.enable(13),y.vertexUv2s&&o.enable(14),y.vertexUv3s&&o.enable(15),y.vertexTangents&&o.enable(16),y.anisotropy&&o.enable(17),y.alphaHash&&o.enable(18),y.batching&&o.enable(19),y.dispersion&&o.enable(20),y.batchingColor&&o.enable(21),g.push(o.mask),o.disableAll(),y.fog&&o.enable(0),y.useFog&&o.enable(1),y.flatShading&&o.enable(2),y.logarithmicDepthBuffer&&o.enable(3),y.reverseDepthBuffer&&o.enable(4),y.skinning&&o.enable(5),y.morphTargets&&o.enable(6),y.morphNormals&&o.enable(7),y.morphColors&&o.enable(8),y.premultipliedAlpha&&o.enable(9),y.shadowMapEnabled&&o.enable(10),y.doubleSided&&o.enable(11),y.flipSided&&o.enable(12),y.useDepthPacking&&o.enable(13),y.dithering&&o.enable(14),y.transmission&&o.enable(15),y.sheen&&o.enable(16),y.opaque&&o.enable(17),y.pointsUvs&&o.enable(18),y.decodeVideoTexture&&o.enable(19),y.alphaToCoverage&&o.enable(20),g.push(o.mask)}function O(g){let y=M[g.type],z;if(y){let B=ke[y];z=q1.clone(B.uniforms)}else z=g.uniforms;return z}function T(g,y){let z;for(let B=0,V=h.length;B<V;B++){let J=h[B];if(J.cacheKey===y){z=J,++z.usedTimes;break}}return z===void 0&&(z=new t3(i,y,g,r),h.push(z)),z}function w(g){if(--g.usedTimes===0){let y=h.indexOf(g);h[y]=h[h.length-1],h.pop(),g.destroy()}}function L(g){c.remove(g)}function Z(){c.dispose()}return{getParameters:u,getProgramCacheKey:A,getUniforms:O,acquireProgram:T,releaseProgram:w,releaseShaderCache:L,programs:h,dispose:Z}}function i3(){let i=new WeakMap;function t(a){return i.has(a)}function e(a){let o=i.get(a);return o===void 0&&(o={},i.set(a,o)),o}function n(a){i.delete(a)}function s(a,o,c){i.get(a)[o]=c}function r(){i=new WeakMap}return{has:t,get:e,remove:n,update:s,dispose:r}}function s3(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.z!==t.z?i.z-t.z:i.id-t.id}function Va(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function Ha(){let i=[],t=0,e=[],n=[],s=[];function r(){t=0,e.length=0,n.length=0,s.length=0}function a(p,f,m,x,M,d){let u=i[t];return u===void 0?(u={id:p.id,object:p,geometry:f,material:m,groupOrder:x,renderOrder:p.renderOrder,z:M,group:d},i[t]=u):(u.id=p.id,u.object=p,u.geometry=f,u.material=m,u.groupOrder=x,u.renderOrder=p.renderOrder,u.z=M,u.group=d),t++,u}function o(p,f,m,x,M,d){let u=a(p,f,m,x,M,d);m.transmission>0?n.push(u):m.transparent===!0?s.push(u):e.push(u)}function c(p,f,m,x,M,d){let u=a(p,f,m,x,M,d);m.transmission>0?n.unshift(u):m.transparent===!0?s.unshift(u):e.unshift(u)}function l(p,f){e.length>1&&e.sort(p||s3),n.length>1&&n.sort(f||Va),s.length>1&&s.sort(f||Va)}function h(){for(let p=t,f=i.length;p<f;p++){let m=i[p];if(m.id===null)break;m.id=null,m.object=null,m.geometry=null,m.material=null,m.group=null}}return{opaque:e,transmissive:n,transparent:s,init:r,push:o,unshift:c,finish:h,sort:l}}function r3(){let i=new WeakMap;function t(n,s){let r=i.get(n),a;return r===void 0?(a=new Ha,i.set(n,[a])):s>=r.length?(a=new Ha,r.push(a)):a=r[s],a}function e(){i=new WeakMap}return{get:t,dispose:e}}function a3(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new N,color:new Ut};break;case"SpotLight":e={position:new N,direction:new N,color:new Ut,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new N,color:new Ut,distance:0,decay:0};break;case"HemisphereLight":e={direction:new N,skyColor:new Ut,groundColor:new Ut};break;case"RectAreaLight":e={color:new Ut,position:new N,halfWidth:new N,halfHeight:new N};break}return i[t.id]=e,e}}}function o3(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Vt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Vt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Vt,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}var c3=0;function l3(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function h3(i){let t=new a3,e=o3(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)n.probe.push(new N);let s=new N,r=new jt,a=new jt;function o(l){let h=0,p=0,f=0;for(let Z=0;Z<9;Z++)n.probe[Z].set(0,0,0);let m=0,x=0,M=0,d=0,u=0,A=0,S=0,E=0,O=0,T=0,w=0;l.sort(l3);for(let Z=0,g=l.length;Z<g;Z++){let y=l[Z],z=y.color,B=y.intensity,V=y.distance,J=y.shadow&&y.shadow.map?y.shadow.map.texture:null;if(y.isAmbientLight)h+=z.r*B,p+=z.g*B,f+=z.b*B;else if(y.isLightProbe){for(let k=0;k<9;k++)n.probe[k].addScaledVector(y.sh.coefficients[k],B);w++}else if(y.isDirectionalLight){let k=t.get(y);if(k.color.copy(y.color).multiplyScalar(y.intensity),y.castShadow){let Q=y.shadow,H=e.get(y);H.shadowIntensity=Q.intensity,H.shadowBias=Q.bias,H.shadowNormalBias=Q.normalBias,H.shadowRadius=Q.radius,H.shadowMapSize=Q.mapSize,n.directionalShadow[m]=H,n.directionalShadowMap[m]=J,n.directionalShadowMatrix[m]=y.shadow.matrix,A++}n.directional[m]=k,m++}else if(y.isSpotLight){let k=t.get(y);k.position.setFromMatrixPosition(y.matrixWorld),k.color.copy(z).multiplyScalar(B),k.distance=V,k.coneCos=Math.cos(y.angle),k.penumbraCos=Math.cos(y.angle*(1-y.penumbra)),k.decay=y.decay,n.spot[M]=k;let Q=y.shadow;if(y.map&&(n.spotLightMap[O]=y.map,O++,Q.updateMatrices(y),y.castShadow&&T++),n.spotLightMatrix[M]=Q.matrix,y.castShadow){let H=e.get(y);H.shadowIntensity=Q.intensity,H.shadowBias=Q.bias,H.shadowNormalBias=Q.normalBias,H.shadowRadius=Q.radius,H.shadowMapSize=Q.mapSize,n.spotShadow[M]=H,n.spotShadowMap[M]=J,E++}M++}else if(y.isRectAreaLight){let k=t.get(y);k.color.copy(z).multiplyScalar(B),k.halfWidth.set(y.width*.5,0,0),k.halfHeight.set(0,y.height*.5,0),n.rectArea[d]=k,d++}else if(y.isPointLight){let k=t.get(y);if(k.color.copy(y.color).multiplyScalar(y.intensity),k.distance=y.distance,k.decay=y.decay,y.castShadow){let Q=y.shadow,H=e.get(y);H.shadowIntensity=Q.intensity,H.shadowBias=Q.bias,H.shadowNormalBias=Q.normalBias,H.shadowRadius=Q.radius,H.shadowMapSize=Q.mapSize,H.shadowCameraNear=Q.camera.near,H.shadowCameraFar=Q.camera.far,n.pointShadow[x]=H,n.pointShadowMap[x]=J,n.pointShadowMatrix[x]=y.shadow.matrix,S++}n.point[x]=k,x++}else if(y.isHemisphereLight){let k=t.get(y);k.skyColor.copy(y.color).multiplyScalar(B),k.groundColor.copy(y.groundColor).multiplyScalar(B),n.hemi[u]=k,u++}}d>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=et.LTC_FLOAT_1,n.rectAreaLTC2=et.LTC_FLOAT_2):(n.rectAreaLTC1=et.LTC_HALF_1,n.rectAreaLTC2=et.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=p,n.ambient[2]=f;let L=n.hash;(L.directionalLength!==m||L.pointLength!==x||L.spotLength!==M||L.rectAreaLength!==d||L.hemiLength!==u||L.numDirectionalShadows!==A||L.numPointShadows!==S||L.numSpotShadows!==E||L.numSpotMaps!==O||L.numLightProbes!==w)&&(n.directional.length=m,n.spot.length=M,n.rectArea.length=d,n.point.length=x,n.hemi.length=u,n.directionalShadow.length=A,n.directionalShadowMap.length=A,n.pointShadow.length=S,n.pointShadowMap.length=S,n.spotShadow.length=E,n.spotShadowMap.length=E,n.directionalShadowMatrix.length=A,n.pointShadowMatrix.length=S,n.spotLightMatrix.length=E+O-T,n.spotLightMap.length=O,n.numSpotLightShadowsWithMaps=T,n.numLightProbes=w,L.directionalLength=m,L.pointLength=x,L.spotLength=M,L.rectAreaLength=d,L.hemiLength=u,L.numDirectionalShadows=A,L.numPointShadows=S,L.numSpotShadows=E,L.numSpotMaps=O,L.numLightProbes=w,n.version=c3++)}function c(l,h){let p=0,f=0,m=0,x=0,M=0,d=h.matrixWorldInverse;for(let u=0,A=l.length;u<A;u++){let S=l[u];if(S.isDirectionalLight){let E=n.directional[p];E.direction.setFromMatrixPosition(S.matrixWorld),s.setFromMatrixPosition(S.target.matrixWorld),E.direction.sub(s),E.direction.transformDirection(d),p++}else if(S.isSpotLight){let E=n.spot[m];E.position.setFromMatrixPosition(S.matrixWorld),E.position.applyMatrix4(d),E.direction.setFromMatrixPosition(S.matrixWorld),s.setFromMatrixPosition(S.target.matrixWorld),E.direction.sub(s),E.direction.transformDirection(d),m++}else if(S.isRectAreaLight){let E=n.rectArea[x];E.position.setFromMatrixPosition(S.matrixWorld),E.position.applyMatrix4(d),a.identity(),r.copy(S.matrixWorld),r.premultiply(d),a.extractRotation(r),E.halfWidth.set(S.width*.5,0,0),E.halfHeight.set(0,S.height*.5,0),E.halfWidth.applyMatrix4(a),E.halfHeight.applyMatrix4(a),x++}else if(S.isPointLight){let E=n.point[f];E.position.setFromMatrixPosition(S.matrixWorld),E.position.applyMatrix4(d),f++}else if(S.isHemisphereLight){let E=n.hemi[M];E.direction.setFromMatrixPosition(S.matrixWorld),E.direction.transformDirection(d),M++}}}return{setup:o,setupView:c,state:n}}function Ga(i){let t=new h3(i),e=[],n=[];function s(h){l.camera=h,e.length=0,n.length=0}function r(h){e.push(h)}function a(h){n.push(h)}function o(){t.setup(e)}function c(h){t.setupView(e,h)}let l={lightsArray:e,shadowsArray:n,camera:null,lights:t,transmissionRenderTarget:{}};return{init:s,state:l,setupLights:o,setupLightsView:c,pushLight:r,pushShadow:a}}function u3(i){let t=new WeakMap;function e(s,r=0){let a=t.get(s),o;return a===void 0?(o=new Ga(i),t.set(s,[o])):r>=a.length?(o=new Ga(i),a.push(o)):o=a[r],o}function n(){t=new WeakMap}return{get:e,dispose:n}}var hr=class extends Un{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=n1,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},ur=class extends Un{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}},d3=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,f3=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function p3(i,t,e){let n=new Ri,s=new Vt,r=new Vt,a=new ee,o=new hr({depthPacking:i1}),c=new ur,l={},h=e.maxTextureSize,p={[pn]:ve,[ve]:pn,[De]:De},f=new He({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Vt},radius:{value:4}},vertexShader:d3,fragmentShader:f3}),m=f.clone();m.defines.HORIZONTAL_PASS=1;let x=new en;x.setAttribute("position",new Re(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let M=new xe(x,f),d=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Ja;let u=this.type;this.render=function(T,w,L){if(d.enabled===!1||d.autoUpdate===!1&&d.needsUpdate===!1||T.length===0)return;let Z=i.getRenderTarget(),g=i.getActiveCubeFace(),y=i.getActiveMipmapLevel(),z=i.state;z.setBlending(dn),z.buffers.color.setClear(1,1,1,1),z.buffers.depth.setTest(!0),z.setScissorTest(!1);let B=u!==Je&&this.type===Je,V=u===Je&&this.type!==Je;for(let J=0,k=T.length;J<k;J++){let Q=T[J],H=Q.shadow;if(H===void 0){console.warn("THREE.WebGLShadowMap:",Q,"has no shadow.");continue}if(H.autoUpdate===!1&&H.needsUpdate===!1)continue;s.copy(H.mapSize);let rt=H.getFrameExtents();if(s.multiply(rt),r.copy(H.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/rt.x),s.x=r.x*rt.x,H.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/rt.y),s.y=r.y*rt.y,H.mapSize.y=r.y)),H.map===null||B===!0||V===!0){let pt=this.type!==Je?{minFilter:Te,magFilter:Te}:{};H.map!==null&&H.map.dispose(),H.map=new tn(s.x,s.y,pt),H.map.texture.name=Q.name+".shadowMap",H.camera.updateProjectionMatrix()}i.setRenderTarget(H.map),i.clear();let lt=H.getViewportCount();for(let pt=0;pt<lt;pt++){let Dt=H.getViewport(pt);a.set(r.x*Dt.x,r.y*Dt.y,r.x*Dt.z,r.y*Dt.w),z.viewport(a),H.updateMatrices(Q,pt),n=H.getFrustum(),E(w,L,H.camera,Q,this.type)}H.isPointLightShadow!==!0&&this.type===Je&&A(H,L),H.needsUpdate=!1}u=this.type,d.needsUpdate=!1,i.setRenderTarget(Z,g,y)};function A(T,w){let L=t.update(M);f.defines.VSM_SAMPLES!==T.blurSamples&&(f.defines.VSM_SAMPLES=T.blurSamples,m.defines.VSM_SAMPLES=T.blurSamples,f.needsUpdate=!0,m.needsUpdate=!0),T.mapPass===null&&(T.mapPass=new tn(s.x,s.y)),f.uniforms.shadow_pass.value=T.map.texture,f.uniforms.resolution.value=T.mapSize,f.uniforms.radius.value=T.radius,i.setRenderTarget(T.mapPass),i.clear(),i.renderBufferDirect(w,null,L,f,M,null),m.uniforms.shadow_pass.value=T.mapPass.texture,m.uniforms.resolution.value=T.mapSize,m.uniforms.radius.value=T.radius,i.setRenderTarget(T.map),i.clear(),i.renderBufferDirect(w,null,L,m,M,null)}function S(T,w,L,Z){let g=null,y=L.isPointLight===!0?T.customDistanceMaterial:T.customDepthMaterial;if(y!==void 0)g=y;else if(g=L.isPointLight===!0?c:o,i.localClippingEnabled&&w.clipShadows===!0&&Array.isArray(w.clippingPlanes)&&w.clippingPlanes.length!==0||w.displacementMap&&w.displacementScale!==0||w.alphaMap&&w.alphaTest>0||w.map&&w.alphaTest>0){let z=g.uuid,B=w.uuid,V=l[z];V===void 0&&(V={},l[z]=V);let J=V[B];J===void 0&&(J=g.clone(),V[B]=J,w.addEventListener("dispose",O)),g=J}if(g.visible=w.visible,g.wireframe=w.wireframe,Z===Je?g.side=w.shadowSide!==null?w.shadowSide:w.side:g.side=w.shadowSide!==null?w.shadowSide:p[w.side],g.alphaMap=w.alphaMap,g.alphaTest=w.alphaTest,g.map=w.map,g.clipShadows=w.clipShadows,g.clippingPlanes=w.clippingPlanes,g.clipIntersection=w.clipIntersection,g.displacementMap=w.displacementMap,g.displacementScale=w.displacementScale,g.displacementBias=w.displacementBias,g.wireframeLinewidth=w.wireframeLinewidth,g.linewidth=w.linewidth,L.isPointLight===!0&&g.isMeshDistanceMaterial===!0){let z=i.properties.get(g);z.light=L}return g}function E(T,w,L,Z,g){if(T.visible===!1)return;if(T.layers.test(w.layers)&&(T.isMesh||T.isLine||T.isPoints)&&(T.castShadow||T.receiveShadow&&g===Je)&&(!T.frustumCulled||n.intersectsObject(T))){T.modelViewMatrix.multiplyMatrices(L.matrixWorldInverse,T.matrixWorld);let B=t.update(T),V=T.material;if(Array.isArray(V)){let J=B.groups;for(let k=0,Q=J.length;k<Q;k++){let H=J[k],rt=V[H.materialIndex];if(rt&&rt.visible){let lt=S(T,rt,Z,g);T.onBeforeShadow(i,T,w,L,B,lt,H),i.renderBufferDirect(L,null,B,lt,T,H),T.onAfterShadow(i,T,w,L,B,lt,H)}}}else if(V.visible){let J=S(T,V,Z,g);T.onBeforeShadow(i,T,w,L,B,J,null),i.renderBufferDirect(L,null,B,J,T,null),T.onAfterShadow(i,T,w,L,B,J,null)}}let z=T.children;for(let B=0,V=z.length;B<V;B++)E(z[B],w,L,Z,g)}function O(T){T.target.removeEventListener("dispose",O);for(let L in l){let Z=l[L],g=T.target.uuid;g in Z&&(Z[g].dispose(),delete Z[g])}}}var m3={[ms]:gs,[_s]:ys,[xs]:Ms,[ii]:vs,[gs]:ms,[ys]:_s,[Ms]:xs,[vs]:ii};function g3(i){function t(){let C=!1,ot=new ee,G=null,Y=new ee(0,0,0,0);return{setMask:function(it){G!==it&&!C&&(i.colorMask(it,it,it,it),G=it)},setLocked:function(it){C=it},setClear:function(it,ct,zt,ie,ge){ge===!0&&(it*=ie,ct*=ie,zt*=ie),ot.set(it,ct,zt,ie),Y.equals(ot)===!1&&(i.clearColor(it,ct,zt,ie),Y.copy(ot))},reset:function(){C=!1,G=null,Y.set(-1,0,0,0)}}}function e(){let C=!1,ot=!1,G=null,Y=null,it=null;return{setReversed:function(ct){ot=ct},setTest:function(ct){ct?ut(i.DEPTH_TEST):at(i.DEPTH_TEST)},setMask:function(ct){G!==ct&&!C&&(i.depthMask(ct),G=ct)},setFunc:function(ct){if(ot&&(ct=m3[ct]),Y!==ct){switch(ct){case ms:i.depthFunc(i.NEVER);break;case gs:i.depthFunc(i.ALWAYS);break;case _s:i.depthFunc(i.LESS);break;case ii:i.depthFunc(i.LEQUAL);break;case xs:i.depthFunc(i.EQUAL);break;case vs:i.depthFunc(i.GEQUAL);break;case ys:i.depthFunc(i.GREATER);break;case Ms:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}Y=ct}},setLocked:function(ct){C=ct},setClear:function(ct){it!==ct&&(i.clearDepth(ct),it=ct)},reset:function(){C=!1,G=null,Y=null,it=null}}}function n(){let C=!1,ot=null,G=null,Y=null,it=null,ct=null,zt=null,ie=null,ge=null;return{setTest:function(Ht){C||(Ht?ut(i.STENCIL_TEST):at(i.STENCIL_TEST))},setMask:function(Ht){ot!==Ht&&!C&&(i.stencilMask(Ht),ot=Ht)},setFunc:function(Ht,_e,Ge){(G!==Ht||Y!==_e||it!==Ge)&&(i.stencilFunc(Ht,_e,Ge),G=Ht,Y=_e,it=Ge)},setOp:function(Ht,_e,Ge){(ct!==Ht||zt!==_e||ie!==Ge)&&(i.stencilOp(Ht,_e,Ge),ct=Ht,zt=_e,ie=Ge)},setLocked:function(Ht){C=Ht},setClear:function(Ht){ge!==Ht&&(i.clearStencil(Ht),ge=Ht)},reset:function(){C=!1,ot=null,G=null,Y=null,it=null,ct=null,zt=null,ie=null,ge=null}}}let s=new t,r=new e,a=new n,o=new WeakMap,c=new WeakMap,l={},h={},p=new WeakMap,f=[],m=null,x=!1,M=null,d=null,u=null,A=null,S=null,E=null,O=null,T=new Ut(0,0,0),w=0,L=!1,Z=null,g=null,y=null,z=null,B=null,V=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),J=!1,k=0,Q=i.getParameter(i.VERSION);Q.indexOf("WebGL")!==-1?(k=parseFloat(/^WebGL (\d)/.exec(Q)[1]),J=k>=1):Q.indexOf("OpenGL ES")!==-1&&(k=parseFloat(/^OpenGL ES (\d)/.exec(Q)[1]),J=k>=2);let H=null,rt={},lt=i.getParameter(i.SCISSOR_BOX),pt=i.getParameter(i.VIEWPORT),Dt=new ee().fromArray(lt),Rt=new ee().fromArray(pt);function W(C,ot,G,Y){let it=new Uint8Array(4),ct=i.createTexture();i.bindTexture(C,ct),i.texParameteri(C,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(C,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let zt=0;zt<G;zt++)C===i.TEXTURE_3D||C===i.TEXTURE_2D_ARRAY?i.texImage3D(ot,0,i.RGBA,1,1,Y,0,i.RGBA,i.UNSIGNED_BYTE,it):i.texImage2D(ot+zt,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,it);return ct}let K={};K[i.TEXTURE_2D]=W(i.TEXTURE_2D,i.TEXTURE_2D,1),K[i.TEXTURE_CUBE_MAP]=W(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),K[i.TEXTURE_2D_ARRAY]=W(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),K[i.TEXTURE_3D]=W(i.TEXTURE_3D,i.TEXTURE_3D,1,1),s.setClear(0,0,0,1),r.setClear(1),a.setClear(0),ut(i.DEPTH_TEST),r.setFunc(ii),Lt(!1),Ot(Zr),ut(i.CULL_FACE),R(dn);function ut(C){l[C]!==!0&&(i.enable(C),l[C]=!0)}function at(C){l[C]!==!1&&(i.disable(C),l[C]=!1)}function bt(C,ot){return h[C]!==ot?(i.bindFramebuffer(C,ot),h[C]=ot,C===i.DRAW_FRAMEBUFFER&&(h[i.FRAMEBUFFER]=ot),C===i.FRAMEBUFFER&&(h[i.DRAW_FRAMEBUFFER]=ot),!0):!1}function yt(C,ot){let G=f,Y=!1;if(C){G=p.get(ot),G===void 0&&(G=[],p.set(ot,G));let it=C.textures;if(G.length!==it.length||G[0]!==i.COLOR_ATTACHMENT0){for(let ct=0,zt=it.length;ct<zt;ct++)G[ct]=i.COLOR_ATTACHMENT0+ct;G.length=it.length,Y=!0}}else G[0]!==i.BACK&&(G[0]=i.BACK,Y=!0);Y&&i.drawBuffers(G)}function Nt(C){return m!==C?(i.useProgram(C),m=C,!0):!1}let Gt={[An]:i.FUNC_ADD,[Co]:i.FUNC_SUBTRACT,[Po]:i.FUNC_REVERSE_SUBTRACT};Gt[Io]=i.MIN,Gt[Lo]=i.MAX;let Ft={[Uo]:i.ZERO,[Do]:i.ONE,[No]:i.SRC_COLOR,[fs]:i.SRC_ALPHA,[Vo]:i.SRC_ALPHA_SATURATE,[zo]:i.DST_COLOR,[Oo]:i.DST_ALPHA,[Fo]:i.ONE_MINUS_SRC_COLOR,[ps]:i.ONE_MINUS_SRC_ALPHA,[ko]:i.ONE_MINUS_DST_COLOR,[Bo]:i.ONE_MINUS_DST_ALPHA,[Ho]:i.CONSTANT_COLOR,[Go]:i.ONE_MINUS_CONSTANT_COLOR,[Wo]:i.CONSTANT_ALPHA,[Xo]:i.ONE_MINUS_CONSTANT_ALPHA};function R(C,ot,G,Y,it,ct,zt,ie,ge,Ht){if(C===dn){x===!0&&(at(i.BLEND),x=!1);return}if(x===!1&&(ut(i.BLEND),x=!0),C!==Ro){if(C!==M||Ht!==L){if((d!==An||S!==An)&&(i.blendEquation(i.FUNC_ADD),d=An,S=An),Ht)switch(C){case jn:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Jr:i.blendFunc(i.ONE,i.ONE);break;case $r:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Kr:i.blendFuncSeparate(i.ZERO,i.SRC_COLOR,i.ZERO,i.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",C);break}else switch(C){case jn:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Jr:i.blendFunc(i.SRC_ALPHA,i.ONE);break;case $r:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Kr:i.blendFunc(i.ZERO,i.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",C);break}u=null,A=null,E=null,O=null,T.set(0,0,0),w=0,M=C,L=Ht}return}it=it||ot,ct=ct||G,zt=zt||Y,(ot!==d||it!==S)&&(i.blendEquationSeparate(Gt[ot],Gt[it]),d=ot,S=it),(G!==u||Y!==A||ct!==E||zt!==O)&&(i.blendFuncSeparate(Ft[G],Ft[Y],Ft[ct],Ft[zt]),u=G,A=Y,E=ct,O=zt),(ie.equals(T)===!1||ge!==w)&&(i.blendColor(ie.r,ie.g,ie.b,ge),T.copy(ie),w=ge),M=C,L=!1}function oe(C,ot){C.side===De?at(i.CULL_FACE):ut(i.CULL_FACE);let G=C.side===ve;ot&&(G=!G),Lt(G),C.blending===jn&&C.transparent===!1?R(dn):R(C.blending,C.blendEquation,C.blendSrc,C.blendDst,C.blendEquationAlpha,C.blendSrcAlpha,C.blendDstAlpha,C.blendColor,C.blendAlpha,C.premultipliedAlpha),r.setFunc(C.depthFunc),r.setTest(C.depthTest),r.setMask(C.depthWrite),s.setMask(C.colorWrite);let Y=C.stencilWrite;a.setTest(Y),Y&&(a.setMask(C.stencilWriteMask),a.setFunc(C.stencilFunc,C.stencilRef,C.stencilFuncMask),a.setOp(C.stencilFail,C.stencilZFail,C.stencilZPass)),Yt(C.polygonOffset,C.polygonOffsetFactor,C.polygonOffsetUnits),C.alphaToCoverage===!0?ut(i.SAMPLE_ALPHA_TO_COVERAGE):at(i.SAMPLE_ALPHA_TO_COVERAGE)}function Lt(C){Z!==C&&(C?i.frontFace(i.CW):i.frontFace(i.CCW),Z=C)}function Ot(C){C!==Ao?(ut(i.CULL_FACE),C!==g&&(C===Zr?i.cullFace(i.BACK):C===To?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):at(i.CULL_FACE),g=C}function Mt(C){C!==y&&(J&&i.lineWidth(C),y=C)}function Yt(C,ot,G){C?(ut(i.POLYGON_OFFSET_FILL),(z!==ot||B!==G)&&(i.polygonOffset(ot,G),z=ot,B=G)):at(i.POLYGON_OFFSET_FILL)}function St(C){C?ut(i.SCISSOR_TEST):at(i.SCISSOR_TEST)}function b(C){C===void 0&&(C=i.TEXTURE0+V-1),H!==C&&(i.activeTexture(C),H=C)}function _(C,ot,G){G===void 0&&(H===null?G=i.TEXTURE0+V-1:G=H);let Y=rt[G];Y===void 0&&(Y={type:void 0,texture:void 0},rt[G]=Y),(Y.type!==C||Y.texture!==ot)&&(H!==G&&(i.activeTexture(G),H=G),i.bindTexture(C,ot||K[C]),Y.type=C,Y.texture=ot)}function U(){let C=rt[H];C!==void 0&&C.type!==void 0&&(i.bindTexture(C.type,null),C.type=void 0,C.texture=void 0)}function q(){try{i.compressedTexImage2D.apply(i,arguments)}catch(C){console.error("THREE.WebGLState:",C)}}function $(){try{i.compressedTexImage3D.apply(i,arguments)}catch(C){console.error("THREE.WebGLState:",C)}}function X(){try{i.texSubImage2D.apply(i,arguments)}catch(C){console.error("THREE.WebGLState:",C)}}function _t(){try{i.texSubImage3D.apply(i,arguments)}catch(C){console.error("THREE.WebGLState:",C)}}function nt(){try{i.compressedTexSubImage2D.apply(i,arguments)}catch(C){console.error("THREE.WebGLState:",C)}}function ht(){try{i.compressedTexSubImage3D.apply(i,arguments)}catch(C){console.error("THREE.WebGLState:",C)}}function kt(){try{i.texStorage2D.apply(i,arguments)}catch(C){console.error("THREE.WebGLState:",C)}}function j(){try{i.texStorage3D.apply(i,arguments)}catch(C){console.error("THREE.WebGLState:",C)}}function dt(){try{i.texImage2D.apply(i,arguments)}catch(C){console.error("THREE.WebGLState:",C)}}function At(){try{i.texImage3D.apply(i,arguments)}catch(C){console.error("THREE.WebGLState:",C)}}function Tt(C){Dt.equals(C)===!1&&(i.scissor(C.x,C.y,C.z,C.w),Dt.copy(C))}function ft(C){Rt.equals(C)===!1&&(i.viewport(C.x,C.y,C.z,C.w),Rt.copy(C))}function Bt(C,ot){let G=c.get(ot);G===void 0&&(G=new WeakMap,c.set(ot,G));let Y=G.get(C);Y===void 0&&(Y=i.getUniformBlockIndex(ot,C.name),G.set(C,Y))}function Ct(C,ot){let Y=c.get(ot).get(C);o.get(ot)!==Y&&(i.uniformBlockBinding(ot,Y,C.__bindingPointIndex),o.set(ot,Y))}function Jt(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),l={},H=null,rt={},h={},p=new WeakMap,f=[],m=null,x=!1,M=null,d=null,u=null,A=null,S=null,E=null,O=null,T=new Ut(0,0,0),w=0,L=!1,Z=null,g=null,y=null,z=null,B=null,Dt.set(0,0,i.canvas.width,i.canvas.height),Rt.set(0,0,i.canvas.width,i.canvas.height),s.reset(),r.reset(),a.reset()}return{buffers:{color:s,depth:r,stencil:a},enable:ut,disable:at,bindFramebuffer:bt,drawBuffers:yt,useProgram:Nt,setBlending:R,setMaterial:oe,setFlipSided:Lt,setCullFace:Ot,setLineWidth:Mt,setPolygonOffset:Yt,setScissorTest:St,activeTexture:b,bindTexture:_,unbindTexture:U,compressedTexImage2D:q,compressedTexImage3D:$,texImage2D:dt,texImage3D:At,updateUBOMapping:Bt,uniformBlockBinding:Ct,texStorage2D:kt,texStorage3D:j,texSubImage2D:X,texSubImage3D:_t,compressedTexSubImage2D:nt,compressedTexSubImage3D:ht,scissor:Tt,viewport:ft,reset:Jt}}function Wa(i,t,e,n){let s=_3(n);switch(e){case eo:return i*t;case io:return i*t;case so:return i*t*2;case ro:return i*t/s.components*s.byteLength;case Lr:return i*t/s.components*s.byteLength;case ao:return i*t*2/s.components*s.byteLength;case Ur:return i*t*2/s.components*s.byteLength;case no:return i*t*3/s.components*s.byteLength;case Fe:return i*t*4/s.components*s.byteLength;case Dr:return i*t*4/s.components*s.byteLength;case n0:case i0:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case s0:case r0:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Ts:case Cs:return Math.max(i,16)*Math.max(t,8)/4;case As:case Rs:return Math.max(i,8)*Math.max(t,8)/2;case Ps:case Is:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case Ls:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Us:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Ds:return Math.floor((i+4)/5)*Math.floor((t+3)/4)*16;case Ns:return Math.floor((i+4)/5)*Math.floor((t+4)/5)*16;case Fs:return Math.floor((i+5)/6)*Math.floor((t+4)/5)*16;case Os:return Math.floor((i+5)/6)*Math.floor((t+5)/6)*16;case Bs:return Math.floor((i+7)/8)*Math.floor((t+4)/5)*16;case zs:return Math.floor((i+7)/8)*Math.floor((t+5)/6)*16;case ks:return Math.floor((i+7)/8)*Math.floor((t+7)/8)*16;case Vs:return Math.floor((i+9)/10)*Math.floor((t+4)/5)*16;case Hs:return Math.floor((i+9)/10)*Math.floor((t+5)/6)*16;case Gs:return Math.floor((i+9)/10)*Math.floor((t+7)/8)*16;case Ws:return Math.floor((i+9)/10)*Math.floor((t+9)/10)*16;case Xs:return Math.floor((i+11)/12)*Math.floor((t+9)/10)*16;case qs:return Math.floor((i+11)/12)*Math.floor((t+11)/12)*16;case a0:case Ys:case Zs:return Math.ceil(i/4)*Math.ceil(t/4)*16;case oo:case Js:return Math.ceil(i/4)*Math.ceil(t/4)*8;case $s:case Ks:return Math.ceil(i/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function _3(i){switch(i){case je:case Qa:return{byteLength:1,components:1};case bi:case ja:case Ii:return{byteLength:2,components:1};case Pr:case Ir:return{byteLength:2,components:4};case In:case Cr:case Ke:return{byteLength:4,components:1};case to:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}function x3(i,t,e,n,s,r,a){let o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new Vt,h=new WeakMap,p,f=new WeakMap,m=!1;try{m=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function x(b,_){return m?new OffscreenCanvas(b,_):f0("canvas")}function M(b,_,U){let q=1,$=St(b);if(($.width>U||$.height>U)&&(q=U/Math.max($.width,$.height)),q<1)if(typeof HTMLImageElement<"u"&&b instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&b instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&b instanceof ImageBitmap||typeof VideoFrame<"u"&&b instanceof VideoFrame){let X=Math.floor(q*$.width),_t=Math.floor(q*$.height);p===void 0&&(p=x(X,_t));let nt=_?x(X,_t):p;return nt.width=X,nt.height=_t,nt.getContext("2d").drawImage(b,0,0,X,_t),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+$.width+"x"+$.height+") to ("+X+"x"+_t+")."),nt}else return"data"in b&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+$.width+"x"+$.height+")."),b;return b}function d(b){return b.generateMipmaps&&b.minFilter!==Te&&b.minFilter!==Ne}function u(b){i.generateMipmap(b)}function A(b,_,U,q,$=!1){if(b!==null){if(i[b]!==void 0)return i[b];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+b+"'")}let X=_;if(_===i.RED&&(U===i.FLOAT&&(X=i.R32F),U===i.HALF_FLOAT&&(X=i.R16F),U===i.UNSIGNED_BYTE&&(X=i.R8)),_===i.RED_INTEGER&&(U===i.UNSIGNED_BYTE&&(X=i.R8UI),U===i.UNSIGNED_SHORT&&(X=i.R16UI),U===i.UNSIGNED_INT&&(X=i.R32UI),U===i.BYTE&&(X=i.R8I),U===i.SHORT&&(X=i.R16I),U===i.INT&&(X=i.R32I)),_===i.RG&&(U===i.FLOAT&&(X=i.RG32F),U===i.HALF_FLOAT&&(X=i.RG16F),U===i.UNSIGNED_BYTE&&(X=i.RG8)),_===i.RG_INTEGER&&(U===i.UNSIGNED_BYTE&&(X=i.RG8UI),U===i.UNSIGNED_SHORT&&(X=i.RG16UI),U===i.UNSIGNED_INT&&(X=i.RG32UI),U===i.BYTE&&(X=i.RG8I),U===i.SHORT&&(X=i.RG16I),U===i.INT&&(X=i.RG32I)),_===i.RGB_INTEGER&&(U===i.UNSIGNED_BYTE&&(X=i.RGB8UI),U===i.UNSIGNED_SHORT&&(X=i.RGB16UI),U===i.UNSIGNED_INT&&(X=i.RGB32UI),U===i.BYTE&&(X=i.RGB8I),U===i.SHORT&&(X=i.RGB16I),U===i.INT&&(X=i.RGB32I)),_===i.RGBA_INTEGER&&(U===i.UNSIGNED_BYTE&&(X=i.RGBA8UI),U===i.UNSIGNED_SHORT&&(X=i.RGBA16UI),U===i.UNSIGNED_INT&&(X=i.RGBA32UI),U===i.BYTE&&(X=i.RGBA8I),U===i.SHORT&&(X=i.RGBA16I),U===i.INT&&(X=i.RGBA32I)),_===i.RGB&&U===i.UNSIGNED_INT_5_9_9_9_REV&&(X=i.RGB9_E5),_===i.RGBA){let _t=$?l0:qt.getTransfer(q);U===i.FLOAT&&(X=i.RGBA32F),U===i.HALF_FLOAT&&(X=i.RGBA16F),U===i.UNSIGNED_BYTE&&(X=_t===Kt?i.SRGB8_ALPHA8:i.RGBA8),U===i.UNSIGNED_SHORT_4_4_4_4&&(X=i.RGBA4),U===i.UNSIGNED_SHORT_5_5_5_1&&(X=i.RGB5_A1)}return(X===i.R16F||X===i.R32F||X===i.RG16F||X===i.RG32F||X===i.RGBA16F||X===i.RGBA32F)&&t.get("EXT_color_buffer_float"),X}function S(b,_){let U;return b?_===null||_===In||_===ai?U=i.DEPTH24_STENCIL8:_===Ke?U=i.DEPTH32F_STENCIL8:_===bi&&(U=i.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):_===null||_===In||_===ai?U=i.DEPTH_COMPONENT24:_===Ke?U=i.DEPTH_COMPONENT32F:_===bi&&(U=i.DEPTH_COMPONENT16),U}function E(b,_){return d(b)===!0||b.isFramebufferTexture&&b.minFilter!==Te&&b.minFilter!==Ne?Math.log2(Math.max(_.width,_.height))+1:b.mipmaps!==void 0&&b.mipmaps.length>0?b.mipmaps.length:b.isCompressedTexture&&Array.isArray(b.image)?_.mipmaps.length:1}function O(b){let _=b.target;_.removeEventListener("dispose",O),w(_),_.isVideoTexture&&h.delete(_)}function T(b){let _=b.target;_.removeEventListener("dispose",T),Z(_)}function w(b){let _=n.get(b);if(_.__webglInit===void 0)return;let U=b.source,q=f.get(U);if(q){let $=q[_.__cacheKey];$.usedTimes--,$.usedTimes===0&&L(b),Object.keys(q).length===0&&f.delete(U)}n.remove(b)}function L(b){let _=n.get(b);i.deleteTexture(_.__webglTexture);let U=b.source,q=f.get(U);delete q[_.__cacheKey],a.memory.textures--}function Z(b){let _=n.get(b);if(b.depthTexture&&b.depthTexture.dispose(),b.isWebGLCubeRenderTarget)for(let q=0;q<6;q++){if(Array.isArray(_.__webglFramebuffer[q]))for(let $=0;$<_.__webglFramebuffer[q].length;$++)i.deleteFramebuffer(_.__webglFramebuffer[q][$]);else i.deleteFramebuffer(_.__webglFramebuffer[q]);_.__webglDepthbuffer&&i.deleteRenderbuffer(_.__webglDepthbuffer[q])}else{if(Array.isArray(_.__webglFramebuffer))for(let q=0;q<_.__webglFramebuffer.length;q++)i.deleteFramebuffer(_.__webglFramebuffer[q]);else i.deleteFramebuffer(_.__webglFramebuffer);if(_.__webglDepthbuffer&&i.deleteRenderbuffer(_.__webglDepthbuffer),_.__webglMultisampledFramebuffer&&i.deleteFramebuffer(_.__webglMultisampledFramebuffer),_.__webglColorRenderbuffer)for(let q=0;q<_.__webglColorRenderbuffer.length;q++)_.__webglColorRenderbuffer[q]&&i.deleteRenderbuffer(_.__webglColorRenderbuffer[q]);_.__webglDepthRenderbuffer&&i.deleteRenderbuffer(_.__webglDepthRenderbuffer)}let U=b.textures;for(let q=0,$=U.length;q<$;q++){let X=n.get(U[q]);X.__webglTexture&&(i.deleteTexture(X.__webglTexture),a.memory.textures--),n.remove(U[q])}n.remove(b)}let g=0;function y(){g=0}function z(){let b=g;return b>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+b+" texture units while this GPU supports only "+s.maxTextures),g+=1,b}function B(b){let _=[];return _.push(b.wrapS),_.push(b.wrapT),_.push(b.wrapR||0),_.push(b.magFilter),_.push(b.minFilter),_.push(b.anisotropy),_.push(b.internalFormat),_.push(b.format),_.push(b.type),_.push(b.generateMipmaps),_.push(b.premultiplyAlpha),_.push(b.flipY),_.push(b.unpackAlignment),_.push(b.colorSpace),_.join()}function V(b,_){let U=n.get(b);if(b.isVideoTexture&&Mt(b),b.isRenderTargetTexture===!1&&b.version>0&&U.__version!==b.version){let q=b.image;if(q===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(q.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{Rt(U,b,_);return}}e.bindTexture(i.TEXTURE_2D,U.__webglTexture,i.TEXTURE0+_)}function J(b,_){let U=n.get(b);if(b.version>0&&U.__version!==b.version){Rt(U,b,_);return}e.bindTexture(i.TEXTURE_2D_ARRAY,U.__webglTexture,i.TEXTURE0+_)}function k(b,_){let U=n.get(b);if(b.version>0&&U.__version!==b.version){Rt(U,b,_);return}e.bindTexture(i.TEXTURE_3D,U.__webglTexture,i.TEXTURE0+_)}function Q(b,_){let U=n.get(b);if(b.version>0&&U.__version!==b.version){W(U,b,_);return}e.bindTexture(i.TEXTURE_CUBE_MAP,U.__webglTexture,i.TEXTURE0+_)}let H={[ws]:i.REPEAT,[Cn]:i.CLAMP_TO_EDGE,[Es]:i.MIRRORED_REPEAT},rt={[Te]:i.NEAREST,[e1]:i.NEAREST_MIPMAP_NEAREST,[Di]:i.NEAREST_MIPMAP_LINEAR,[Ne]:i.LINEAR,[O0]:i.LINEAR_MIPMAP_NEAREST,[Pn]:i.LINEAR_MIPMAP_LINEAR},lt={[r1]:i.NEVER,[u1]:i.ALWAYS,[a1]:i.LESS,[lo]:i.LEQUAL,[o1]:i.EQUAL,[h1]:i.GEQUAL,[c1]:i.GREATER,[l1]:i.NOTEQUAL};function pt(b,_){if(_.type===Ke&&t.has("OES_texture_float_linear")===!1&&(_.magFilter===Ne||_.magFilter===O0||_.magFilter===Di||_.magFilter===Pn||_.minFilter===Ne||_.minFilter===O0||_.minFilter===Di||_.minFilter===Pn)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(b,i.TEXTURE_WRAP_S,H[_.wrapS]),i.texParameteri(b,i.TEXTURE_WRAP_T,H[_.wrapT]),(b===i.TEXTURE_3D||b===i.TEXTURE_2D_ARRAY)&&i.texParameteri(b,i.TEXTURE_WRAP_R,H[_.wrapR]),i.texParameteri(b,i.TEXTURE_MAG_FILTER,rt[_.magFilter]),i.texParameteri(b,i.TEXTURE_MIN_FILTER,rt[_.minFilter]),_.compareFunction&&(i.texParameteri(b,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(b,i.TEXTURE_COMPARE_FUNC,lt[_.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(_.magFilter===Te||_.minFilter!==Di&&_.minFilter!==Pn||_.type===Ke&&t.has("OES_texture_float_linear")===!1)return;if(_.anisotropy>1||n.get(_).__currentAnisotropy){let U=t.get("EXT_texture_filter_anisotropic");i.texParameterf(b,U.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(_.anisotropy,s.getMaxAnisotropy())),n.get(_).__currentAnisotropy=_.anisotropy}}}function Dt(b,_){let U=!1;b.__webglInit===void 0&&(b.__webglInit=!0,_.addEventListener("dispose",O));let q=_.source,$=f.get(q);$===void 0&&($={},f.set(q,$));let X=B(_);if(X!==b.__cacheKey){$[X]===void 0&&($[X]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,U=!0),$[X].usedTimes++;let _t=$[b.__cacheKey];_t!==void 0&&($[b.__cacheKey].usedTimes--,_t.usedTimes===0&&L(_)),b.__cacheKey=X,b.__webglTexture=$[X].texture}return U}function Rt(b,_,U){let q=i.TEXTURE_2D;(_.isDataArrayTexture||_.isCompressedArrayTexture)&&(q=i.TEXTURE_2D_ARRAY),_.isData3DTexture&&(q=i.TEXTURE_3D);let $=Dt(b,_),X=_.source;e.bindTexture(q,b.__webglTexture,i.TEXTURE0+U);let _t=n.get(X);if(X.version!==_t.__version||$===!0){e.activeTexture(i.TEXTURE0+U);let nt=qt.getPrimaries(qt.workingColorSpace),ht=_.colorSpace===hn?null:qt.getPrimaries(_.colorSpace),kt=_.colorSpace===hn||nt===ht?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,_.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,_.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,_.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,kt);let j=M(_.image,!1,s.maxTextureSize);j=Yt(_,j);let dt=r.convert(_.format,_.colorSpace),At=r.convert(_.type),Tt=A(_.internalFormat,dt,At,_.colorSpace,_.isVideoTexture);pt(q,_);let ft,Bt=_.mipmaps,Ct=_.isVideoTexture!==!0,Jt=_t.__version===void 0||$===!0,C=X.dataReady,ot=E(_,j);if(_.isDepthTexture)Tt=S(_.format===oi,_.type),Jt&&(Ct?e.texStorage2D(i.TEXTURE_2D,1,Tt,j.width,j.height):e.texImage2D(i.TEXTURE_2D,0,Tt,j.width,j.height,0,dt,At,null));else if(_.isDataTexture)if(Bt.length>0){Ct&&Jt&&e.texStorage2D(i.TEXTURE_2D,ot,Tt,Bt[0].width,Bt[0].height);for(let G=0,Y=Bt.length;G<Y;G++)ft=Bt[G],Ct?C&&e.texSubImage2D(i.TEXTURE_2D,G,0,0,ft.width,ft.height,dt,At,ft.data):e.texImage2D(i.TEXTURE_2D,G,Tt,ft.width,ft.height,0,dt,At,ft.data);_.generateMipmaps=!1}else Ct?(Jt&&e.texStorage2D(i.TEXTURE_2D,ot,Tt,j.width,j.height),C&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,j.width,j.height,dt,At,j.data)):e.texImage2D(i.TEXTURE_2D,0,Tt,j.width,j.height,0,dt,At,j.data);else if(_.isCompressedTexture)if(_.isCompressedArrayTexture){Ct&&Jt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,ot,Tt,Bt[0].width,Bt[0].height,j.depth);for(let G=0,Y=Bt.length;G<Y;G++)if(ft=Bt[G],_.format!==Fe)if(dt!==null)if(Ct){if(C)if(_.layerUpdates.size>0){let it=Wa(ft.width,ft.height,_.format,_.type);for(let ct of _.layerUpdates){let zt=ft.data.subarray(ct*it/ft.data.BYTES_PER_ELEMENT,(ct+1)*it/ft.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,G,0,0,ct,ft.width,ft.height,1,dt,zt,0,0)}_.clearLayerUpdates()}else e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,G,0,0,0,ft.width,ft.height,j.depth,dt,ft.data,0,0)}else e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,G,Tt,ft.width,ft.height,j.depth,0,ft.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Ct?C&&e.texSubImage3D(i.TEXTURE_2D_ARRAY,G,0,0,0,ft.width,ft.height,j.depth,dt,At,ft.data):e.texImage3D(i.TEXTURE_2D_ARRAY,G,Tt,ft.width,ft.height,j.depth,0,dt,At,ft.data)}else{Ct&&Jt&&e.texStorage2D(i.TEXTURE_2D,ot,Tt,Bt[0].width,Bt[0].height);for(let G=0,Y=Bt.length;G<Y;G++)ft=Bt[G],_.format!==Fe?dt!==null?Ct?C&&e.compressedTexSubImage2D(i.TEXTURE_2D,G,0,0,ft.width,ft.height,dt,ft.data):e.compressedTexImage2D(i.TEXTURE_2D,G,Tt,ft.width,ft.height,0,ft.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Ct?C&&e.texSubImage2D(i.TEXTURE_2D,G,0,0,ft.width,ft.height,dt,At,ft.data):e.texImage2D(i.TEXTURE_2D,G,Tt,ft.width,ft.height,0,dt,At,ft.data)}else if(_.isDataArrayTexture)if(Ct){if(Jt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,ot,Tt,j.width,j.height,j.depth),C)if(_.layerUpdates.size>0){let G=Wa(j.width,j.height,_.format,_.type);for(let Y of _.layerUpdates){let it=j.data.subarray(Y*G/j.data.BYTES_PER_ELEMENT,(Y+1)*G/j.data.BYTES_PER_ELEMENT);e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,Y,j.width,j.height,1,dt,At,it)}_.clearLayerUpdates()}else e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,j.width,j.height,j.depth,dt,At,j.data)}else e.texImage3D(i.TEXTURE_2D_ARRAY,0,Tt,j.width,j.height,j.depth,0,dt,At,j.data);else if(_.isData3DTexture)Ct?(Jt&&e.texStorage3D(i.TEXTURE_3D,ot,Tt,j.width,j.height,j.depth),C&&e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,j.width,j.height,j.depth,dt,At,j.data)):e.texImage3D(i.TEXTURE_3D,0,Tt,j.width,j.height,j.depth,0,dt,At,j.data);else if(_.isFramebufferTexture){if(Jt)if(Ct)e.texStorage2D(i.TEXTURE_2D,ot,Tt,j.width,j.height);else{let G=j.width,Y=j.height;for(let it=0;it<ot;it++)e.texImage2D(i.TEXTURE_2D,it,Tt,G,Y,0,dt,At,null),G>>=1,Y>>=1}}else if(Bt.length>0){if(Ct&&Jt){let G=St(Bt[0]);e.texStorage2D(i.TEXTURE_2D,ot,Tt,G.width,G.height)}for(let G=0,Y=Bt.length;G<Y;G++)ft=Bt[G],Ct?C&&e.texSubImage2D(i.TEXTURE_2D,G,0,0,dt,At,ft):e.texImage2D(i.TEXTURE_2D,G,Tt,dt,At,ft);_.generateMipmaps=!1}else if(Ct){if(Jt){let G=St(j);e.texStorage2D(i.TEXTURE_2D,ot,Tt,G.width,G.height)}C&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,dt,At,j)}else e.texImage2D(i.TEXTURE_2D,0,Tt,dt,At,j);d(_)&&u(q),_t.__version=X.version,_.onUpdate&&_.onUpdate(_)}b.__version=_.version}function W(b,_,U){if(_.image.length!==6)return;let q=Dt(b,_),$=_.source;e.bindTexture(i.TEXTURE_CUBE_MAP,b.__webglTexture,i.TEXTURE0+U);let X=n.get($);if($.version!==X.__version||q===!0){e.activeTexture(i.TEXTURE0+U);let _t=qt.getPrimaries(qt.workingColorSpace),nt=_.colorSpace===hn?null:qt.getPrimaries(_.colorSpace),ht=_.colorSpace===hn||_t===nt?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,_.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,_.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,_.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,ht);let kt=_.isCompressedTexture||_.image[0].isCompressedTexture,j=_.image[0]&&_.image[0].isDataTexture,dt=[];for(let Y=0;Y<6;Y++)!kt&&!j?dt[Y]=M(_.image[Y],!0,s.maxCubemapSize):dt[Y]=j?_.image[Y].image:_.image[Y],dt[Y]=Yt(_,dt[Y]);let At=dt[0],Tt=r.convert(_.format,_.colorSpace),ft=r.convert(_.type),Bt=A(_.internalFormat,Tt,ft,_.colorSpace),Ct=_.isVideoTexture!==!0,Jt=X.__version===void 0||q===!0,C=$.dataReady,ot=E(_,At);pt(i.TEXTURE_CUBE_MAP,_);let G;if(kt){Ct&&Jt&&e.texStorage2D(i.TEXTURE_CUBE_MAP,ot,Bt,At.width,At.height);for(let Y=0;Y<6;Y++){G=dt[Y].mipmaps;for(let it=0;it<G.length;it++){let ct=G[it];_.format!==Fe?Tt!==null?Ct?C&&e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Y,it,0,0,ct.width,ct.height,Tt,ct.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Y,it,Bt,ct.width,ct.height,0,ct.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Ct?C&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Y,it,0,0,ct.width,ct.height,Tt,ft,ct.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Y,it,Bt,ct.width,ct.height,0,Tt,ft,ct.data)}}}else{if(G=_.mipmaps,Ct&&Jt){G.length>0&&ot++;let Y=St(dt[0]);e.texStorage2D(i.TEXTURE_CUBE_MAP,ot,Bt,Y.width,Y.height)}for(let Y=0;Y<6;Y++)if(j){Ct?C&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Y,0,0,0,dt[Y].width,dt[Y].height,Tt,ft,dt[Y].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Y,0,Bt,dt[Y].width,dt[Y].height,0,Tt,ft,dt[Y].data);for(let it=0;it<G.length;it++){let zt=G[it].image[Y].image;Ct?C&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Y,it+1,0,0,zt.width,zt.height,Tt,ft,zt.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Y,it+1,Bt,zt.width,zt.height,0,Tt,ft,zt.data)}}else{Ct?C&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Y,0,0,0,Tt,ft,dt[Y]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Y,0,Bt,Tt,ft,dt[Y]);for(let it=0;it<G.length;it++){let ct=G[it];Ct?C&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Y,it+1,0,0,Tt,ft,ct.image[Y]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Y,it+1,Bt,Tt,ft,ct.image[Y])}}}d(_)&&u(i.TEXTURE_CUBE_MAP),X.__version=$.version,_.onUpdate&&_.onUpdate(_)}b.__version=_.version}function K(b,_,U,q,$,X){let _t=r.convert(U.format,U.colorSpace),nt=r.convert(U.type),ht=A(U.internalFormat,_t,nt,U.colorSpace);if(!n.get(_).__hasExternalTextures){let j=Math.max(1,_.width>>X),dt=Math.max(1,_.height>>X);$===i.TEXTURE_3D||$===i.TEXTURE_2D_ARRAY?e.texImage3D($,X,ht,j,dt,_.depth,0,_t,nt,null):e.texImage2D($,X,ht,j,dt,0,_t,nt,null)}e.bindFramebuffer(i.FRAMEBUFFER,b),Ot(_)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,q,$,n.get(U).__webglTexture,0,Lt(_)):($===i.TEXTURE_2D||$>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&$<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,q,$,n.get(U).__webglTexture,X),e.bindFramebuffer(i.FRAMEBUFFER,null)}function ut(b,_,U){if(i.bindRenderbuffer(i.RENDERBUFFER,b),_.depthBuffer){let q=_.depthTexture,$=q&&q.isDepthTexture?q.type:null,X=S(_.stencilBuffer,$),_t=_.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,nt=Lt(_);Ot(_)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,nt,X,_.width,_.height):U?i.renderbufferStorageMultisample(i.RENDERBUFFER,nt,X,_.width,_.height):i.renderbufferStorage(i.RENDERBUFFER,X,_.width,_.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,_t,i.RENDERBUFFER,b)}else{let q=_.textures;for(let $=0;$<q.length;$++){let X=q[$],_t=r.convert(X.format,X.colorSpace),nt=r.convert(X.type),ht=A(X.internalFormat,_t,nt,X.colorSpace),kt=Lt(_);U&&Ot(_)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,kt,ht,_.width,_.height):Ot(_)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,kt,ht,_.width,_.height):i.renderbufferStorage(i.RENDERBUFFER,ht,_.width,_.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function at(b,_){if(_&&_.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(i.FRAMEBUFFER,b),!(_.depthTexture&&_.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");(!n.get(_.depthTexture).__webglTexture||_.depthTexture.image.width!==_.width||_.depthTexture.image.height!==_.height)&&(_.depthTexture.image.width=_.width,_.depthTexture.image.height=_.height,_.depthTexture.needsUpdate=!0),V(_.depthTexture,0);let q=n.get(_.depthTexture).__webglTexture,$=Lt(_);if(_.depthTexture.format===ti)Ot(_)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,q,0,$):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,q,0);else if(_.depthTexture.format===oi)Ot(_)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,q,0,$):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,q,0);else throw new Error("Unknown depthTexture format")}function bt(b){let _=n.get(b),U=b.isWebGLCubeRenderTarget===!0;if(_.__boundDepthTexture!==b.depthTexture){let q=b.depthTexture;if(_.__depthDisposeCallback&&_.__depthDisposeCallback(),q){let $=()=>{delete _.__boundDepthTexture,delete _.__depthDisposeCallback,q.removeEventListener("dispose",$)};q.addEventListener("dispose",$),_.__depthDisposeCallback=$}_.__boundDepthTexture=q}if(b.depthTexture&&!_.__autoAllocateDepthBuffer){if(U)throw new Error("target.depthTexture not supported in Cube render targets");at(_.__webglFramebuffer,b)}else if(U){_.__webglDepthbuffer=[];for(let q=0;q<6;q++)if(e.bindFramebuffer(i.FRAMEBUFFER,_.__webglFramebuffer[q]),_.__webglDepthbuffer[q]===void 0)_.__webglDepthbuffer[q]=i.createRenderbuffer(),ut(_.__webglDepthbuffer[q],b,!1);else{let $=b.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,X=_.__webglDepthbuffer[q];i.bindRenderbuffer(i.RENDERBUFFER,X),i.framebufferRenderbuffer(i.FRAMEBUFFER,$,i.RENDERBUFFER,X)}}else if(e.bindFramebuffer(i.FRAMEBUFFER,_.__webglFramebuffer),_.__webglDepthbuffer===void 0)_.__webglDepthbuffer=i.createRenderbuffer(),ut(_.__webglDepthbuffer,b,!1);else{let q=b.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,$=_.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,$),i.framebufferRenderbuffer(i.FRAMEBUFFER,q,i.RENDERBUFFER,$)}e.bindFramebuffer(i.FRAMEBUFFER,null)}function yt(b,_,U){let q=n.get(b);_!==void 0&&K(q.__webglFramebuffer,b,b.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),U!==void 0&&bt(b)}function Nt(b){let _=b.texture,U=n.get(b),q=n.get(_);b.addEventListener("dispose",T);let $=b.textures,X=b.isWebGLCubeRenderTarget===!0,_t=$.length>1;if(_t||(q.__webglTexture===void 0&&(q.__webglTexture=i.createTexture()),q.__version=_.version,a.memory.textures++),X){U.__webglFramebuffer=[];for(let nt=0;nt<6;nt++)if(_.mipmaps&&_.mipmaps.length>0){U.__webglFramebuffer[nt]=[];for(let ht=0;ht<_.mipmaps.length;ht++)U.__webglFramebuffer[nt][ht]=i.createFramebuffer()}else U.__webglFramebuffer[nt]=i.createFramebuffer()}else{if(_.mipmaps&&_.mipmaps.length>0){U.__webglFramebuffer=[];for(let nt=0;nt<_.mipmaps.length;nt++)U.__webglFramebuffer[nt]=i.createFramebuffer()}else U.__webglFramebuffer=i.createFramebuffer();if(_t)for(let nt=0,ht=$.length;nt<ht;nt++){let kt=n.get($[nt]);kt.__webglTexture===void 0&&(kt.__webglTexture=i.createTexture(),a.memory.textures++)}if(b.samples>0&&Ot(b)===!1){U.__webglMultisampledFramebuffer=i.createFramebuffer(),U.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,U.__webglMultisampledFramebuffer);for(let nt=0;nt<$.length;nt++){let ht=$[nt];U.__webglColorRenderbuffer[nt]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,U.__webglColorRenderbuffer[nt]);let kt=r.convert(ht.format,ht.colorSpace),j=r.convert(ht.type),dt=A(ht.internalFormat,kt,j,ht.colorSpace,b.isXRRenderTarget===!0),At=Lt(b);i.renderbufferStorageMultisample(i.RENDERBUFFER,At,dt,b.width,b.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+nt,i.RENDERBUFFER,U.__webglColorRenderbuffer[nt])}i.bindRenderbuffer(i.RENDERBUFFER,null),b.depthBuffer&&(U.__webglDepthRenderbuffer=i.createRenderbuffer(),ut(U.__webglDepthRenderbuffer,b,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if(X){e.bindTexture(i.TEXTURE_CUBE_MAP,q.__webglTexture),pt(i.TEXTURE_CUBE_MAP,_);for(let nt=0;nt<6;nt++)if(_.mipmaps&&_.mipmaps.length>0)for(let ht=0;ht<_.mipmaps.length;ht++)K(U.__webglFramebuffer[nt][ht],b,_,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+nt,ht);else K(U.__webglFramebuffer[nt],b,_,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+nt,0);d(_)&&u(i.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(_t){for(let nt=0,ht=$.length;nt<ht;nt++){let kt=$[nt],j=n.get(kt);e.bindTexture(i.TEXTURE_2D,j.__webglTexture),pt(i.TEXTURE_2D,kt),K(U.__webglFramebuffer,b,kt,i.COLOR_ATTACHMENT0+nt,i.TEXTURE_2D,0),d(kt)&&u(i.TEXTURE_2D)}e.unbindTexture()}else{let nt=i.TEXTURE_2D;if((b.isWebGL3DRenderTarget||b.isWebGLArrayRenderTarget)&&(nt=b.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(nt,q.__webglTexture),pt(nt,_),_.mipmaps&&_.mipmaps.length>0)for(let ht=0;ht<_.mipmaps.length;ht++)K(U.__webglFramebuffer[ht],b,_,i.COLOR_ATTACHMENT0,nt,ht);else K(U.__webglFramebuffer,b,_,i.COLOR_ATTACHMENT0,nt,0);d(_)&&u(nt),e.unbindTexture()}b.depthBuffer&&bt(b)}function Gt(b){let _=b.textures;for(let U=0,q=_.length;U<q;U++){let $=_[U];if(d($)){let X=b.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:i.TEXTURE_2D,_t=n.get($).__webglTexture;e.bindTexture(X,_t),u(X),e.unbindTexture()}}}let Ft=[],R=[];function oe(b){if(b.samples>0){if(Ot(b)===!1){let _=b.textures,U=b.width,q=b.height,$=i.COLOR_BUFFER_BIT,X=b.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,_t=n.get(b),nt=_.length>1;if(nt)for(let ht=0;ht<_.length;ht++)e.bindFramebuffer(i.FRAMEBUFFER,_t.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ht,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,_t.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+ht,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,_t.__webglMultisampledFramebuffer),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,_t.__webglFramebuffer);for(let ht=0;ht<_.length;ht++){if(b.resolveDepthBuffer&&(b.depthBuffer&&($|=i.DEPTH_BUFFER_BIT),b.stencilBuffer&&b.resolveStencilBuffer&&($|=i.STENCIL_BUFFER_BIT)),nt){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,_t.__webglColorRenderbuffer[ht]);let kt=n.get(_[ht]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,kt,0)}i.blitFramebuffer(0,0,U,q,0,0,U,q,$,i.NEAREST),c===!0&&(Ft.length=0,R.length=0,Ft.push(i.COLOR_ATTACHMENT0+ht),b.depthBuffer&&b.resolveDepthBuffer===!1&&(Ft.push(X),R.push(X),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,R)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,Ft))}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),nt)for(let ht=0;ht<_.length;ht++){e.bindFramebuffer(i.FRAMEBUFFER,_t.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ht,i.RENDERBUFFER,_t.__webglColorRenderbuffer[ht]);let kt=n.get(_[ht]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,_t.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+ht,i.TEXTURE_2D,kt,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,_t.__webglMultisampledFramebuffer)}else if(b.depthBuffer&&b.resolveDepthBuffer===!1&&c){let _=b.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[_])}}}function Lt(b){return Math.min(s.maxSamples,b.samples)}function Ot(b){let _=n.get(b);return b.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&_.__useRenderToTexture!==!1}function Mt(b){let _=a.render.frame;h.get(b)!==_&&(h.set(b,_),b.update())}function Yt(b,_){let U=b.colorSpace,q=b.format,$=b.type;return b.isCompressedTexture===!0||b.isVideoTexture===!0||U!==_n&&U!==hn&&(qt.getTransfer(U)===Kt?(q!==Fe||$!==je)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",U)),_}function St(b){return typeof HTMLImageElement<"u"&&b instanceof HTMLImageElement?(l.width=b.naturalWidth||b.width,l.height=b.naturalHeight||b.height):typeof VideoFrame<"u"&&b instanceof VideoFrame?(l.width=b.displayWidth,l.height=b.displayHeight):(l.width=b.width,l.height=b.height),l}this.allocateTextureUnit=z,this.resetTextureUnits=y,this.setTexture2D=V,this.setTexture2DArray=J,this.setTexture3D=k,this.setTextureCube=Q,this.rebindTextures=yt,this.setupRenderTarget=Nt,this.updateRenderTargetMipmap=Gt,this.updateMultisampleRenderTarget=oe,this.setupDepthRenderbuffer=bt,this.setupFrameBufferTexture=K,this.useMultisampledRTT=Ot}function v3(i,t){function e(n,s=hn){let r,a=qt.getTransfer(s);if(n===je)return i.UNSIGNED_BYTE;if(n===Pr)return i.UNSIGNED_SHORT_4_4_4_4;if(n===Ir)return i.UNSIGNED_SHORT_5_5_5_1;if(n===to)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===Qa)return i.BYTE;if(n===ja)return i.SHORT;if(n===bi)return i.UNSIGNED_SHORT;if(n===Cr)return i.INT;if(n===In)return i.UNSIGNED_INT;if(n===Ke)return i.FLOAT;if(n===Ii)return i.HALF_FLOAT;if(n===eo)return i.ALPHA;if(n===no)return i.RGB;if(n===Fe)return i.RGBA;if(n===io)return i.LUMINANCE;if(n===so)return i.LUMINANCE_ALPHA;if(n===ti)return i.DEPTH_COMPONENT;if(n===oi)return i.DEPTH_STENCIL;if(n===ro)return i.RED;if(n===Lr)return i.RED_INTEGER;if(n===ao)return i.RG;if(n===Ur)return i.RG_INTEGER;if(n===Dr)return i.RGBA_INTEGER;if(n===n0||n===i0||n===s0||n===r0)if(a===Kt)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===n0)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===i0)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===s0)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===r0)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===n0)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===i0)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===s0)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===r0)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===As||n===Ts||n===Rs||n===Cs)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===As)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Ts)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Rs)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Cs)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Ps||n===Is||n===Ls)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===Ps||n===Is)return a===Kt?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Ls)return a===Kt?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===Us||n===Ds||n===Ns||n===Fs||n===Os||n===Bs||n===zs||n===ks||n===Vs||n===Hs||n===Gs||n===Ws||n===Xs||n===qs)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===Us)return a===Kt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Ds)return a===Kt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Ns)return a===Kt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Fs)return a===Kt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Os)return a===Kt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Bs)return a===Kt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===zs)return a===Kt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===ks)return a===Kt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Vs)return a===Kt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Hs)return a===Kt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Gs)return a===Kt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Ws)return a===Kt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Xs)return a===Kt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===qs)return a===Kt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===a0||n===Ys||n===Zs)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===a0)return a===Kt?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Ys)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Zs)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===oo||n===Js||n===$s||n===Ks)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===a0)return r.COMPRESSED_RED_RGTC1_EXT;if(n===Js)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===$s)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Ks)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===ai?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:e}}var dr=class extends we{constructor(t=[]){super(),this.isArrayCamera=!0,this.cameras=t}},un=class extends me{constructor(){super(),this.isGroup=!0,this.type="Group"}},y3={type:"move"},Si=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new un,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new un,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new N,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new N),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new un,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new N,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new N),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let s=null,r=null,a=null,o=this._targetRay,c=this._grip,l=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(l&&t.hand){a=!0;for(let M of t.hand.values()){let d=e.getJointPose(M,n),u=this._getHandJoint(l,M);d!==null&&(u.matrix.fromArray(d.transform.matrix),u.matrix.decompose(u.position,u.rotation,u.scale),u.matrixWorldNeedsUpdate=!0,u.jointRadius=d.radius),u.visible=d!==null}let h=l.joints["index-finger-tip"],p=l.joints["thumb-tip"],f=h.position.distanceTo(p.position),m=.02,x=.005;l.inputState.pinching&&f>m+x?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!l.inputState.pinching&&f<=m-x&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else c!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.rotation,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1));o!==null&&(s=e.getPose(t.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(y3)))}return o!==null&&(o.visible=s!==null),c!==null&&(c.visible=r!==null),l!==null&&(l.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let n=new un;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}},M3=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,S3=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,fr=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e,n){if(this.texture===null){let s=new Ce,r=t.properties.get(s);r.__webglTexture=e.texture,(e.depthNear!=n.depthNear||e.depthFar!=n.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=s}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,n=new He({vertexShader:M3,fragmentShader:S3,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new xe(new li(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},pr=class extends mn{constructor(t,e){super();let n=this,s=null,r=1,a=null,o="local-floor",c=1,l=null,h=null,p=null,f=null,m=null,x=null,M=new fr,d=e.getContextAttributes(),u=null,A=null,S=[],E=[],O=new Vt,T=null,w=new we;w.layers.enable(1),w.viewport=new ee;let L=new we;L.layers.enable(2),L.viewport=new ee;let Z=[w,L],g=new dr;g.layers.enable(1),g.layers.enable(2);let y=null,z=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(W){let K=S[W];return K===void 0&&(K=new Si,S[W]=K),K.getTargetRaySpace()},this.getControllerGrip=function(W){let K=S[W];return K===void 0&&(K=new Si,S[W]=K),K.getGripSpace()},this.getHand=function(W){let K=S[W];return K===void 0&&(K=new Si,S[W]=K),K.getHandSpace()};function B(W){let K=E.indexOf(W.inputSource);if(K===-1)return;let ut=S[K];ut!==void 0&&(ut.update(W.inputSource,W.frame,l||a),ut.dispatchEvent({type:W.type,data:W.inputSource}))}function V(){s.removeEventListener("select",B),s.removeEventListener("selectstart",B),s.removeEventListener("selectend",B),s.removeEventListener("squeeze",B),s.removeEventListener("squeezestart",B),s.removeEventListener("squeezeend",B),s.removeEventListener("end",V),s.removeEventListener("inputsourceschange",J);for(let W=0;W<S.length;W++){let K=E[W];K!==null&&(E[W]=null,S[W].disconnect(K))}y=null,z=null,M.reset(),t.setRenderTarget(u),m=null,f=null,p=null,s=null,A=null,Rt.stop(),n.isPresenting=!1,t.setPixelRatio(T),t.setSize(O.width,O.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(W){r=W,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(W){o=W,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||a},this.setReferenceSpace=function(W){l=W},this.getBaseLayer=function(){return f!==null?f:m},this.getBinding=function(){return p},this.getFrame=function(){return x},this.getSession=function(){return s},this.setSession=async function(W){if(s=W,s!==null){if(u=t.getRenderTarget(),s.addEventListener("select",B),s.addEventListener("selectstart",B),s.addEventListener("selectend",B),s.addEventListener("squeeze",B),s.addEventListener("squeezestart",B),s.addEventListener("squeezeend",B),s.addEventListener("end",V),s.addEventListener("inputsourceschange",J),d.xrCompatible!==!0&&await e.makeXRCompatible(),T=t.getPixelRatio(),t.getSize(O),s.renderState.layers===void 0){let K={antialias:d.antialias,alpha:!0,depth:d.depth,stencil:d.stencil,framebufferScaleFactor:r};m=new XRWebGLLayer(s,e,K),s.updateRenderState({baseLayer:m}),t.setPixelRatio(1),t.setSize(m.framebufferWidth,m.framebufferHeight,!1),A=new tn(m.framebufferWidth,m.framebufferHeight,{format:Fe,type:je,colorSpace:t.outputColorSpace,stencilBuffer:d.stencil})}else{let K=null,ut=null,at=null;d.depth&&(at=d.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,K=d.stencil?oi:ti,ut=d.stencil?ai:In);let bt={colorFormat:e.RGBA8,depthFormat:at,scaleFactor:r};p=new XRWebGLBinding(s,e),f=p.createProjectionLayer(bt),s.updateRenderState({layers:[f]}),t.setPixelRatio(1),t.setSize(f.textureWidth,f.textureHeight,!1),A=new tn(f.textureWidth,f.textureHeight,{format:Fe,type:je,depthTexture:new b0(f.textureWidth,f.textureHeight,ut,void 0,void 0,void 0,void 0,void 0,void 0,K),stencilBuffer:d.stencil,colorSpace:t.outputColorSpace,samples:d.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1})}A.isXRRenderTarget=!0,this.setFoveation(c),l=null,a=await s.requestReferenceSpace(o),Rt.setContext(s),Rt.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return M.getDepthTexture()};function J(W){for(let K=0;K<W.removed.length;K++){let ut=W.removed[K],at=E.indexOf(ut);at>=0&&(E[at]=null,S[at].disconnect(ut))}for(let K=0;K<W.added.length;K++){let ut=W.added[K],at=E.indexOf(ut);if(at===-1){for(let yt=0;yt<S.length;yt++)if(yt>=E.length){E.push(ut),at=yt;break}else if(E[yt]===null){E[yt]=ut,at=yt;break}if(at===-1)break}let bt=S[at];bt&&bt.connect(ut)}}let k=new N,Q=new N;function H(W,K,ut){k.setFromMatrixPosition(K.matrixWorld),Q.setFromMatrixPosition(ut.matrixWorld);let at=k.distanceTo(Q),bt=K.projectionMatrix.elements,yt=ut.projectionMatrix.elements,Nt=bt[14]/(bt[10]-1),Gt=bt[14]/(bt[10]+1),Ft=(bt[9]+1)/bt[5],R=(bt[9]-1)/bt[5],oe=(bt[8]-1)/bt[0],Lt=(yt[8]+1)/yt[0],Ot=Nt*oe,Mt=Nt*Lt,Yt=at/(-oe+Lt),St=Yt*-oe;if(K.matrixWorld.decompose(W.position,W.quaternion,W.scale),W.translateX(St),W.translateZ(Yt),W.matrixWorld.compose(W.position,W.quaternion,W.scale),W.matrixWorldInverse.copy(W.matrixWorld).invert(),bt[10]===-1)W.projectionMatrix.copy(K.projectionMatrix),W.projectionMatrixInverse.copy(K.projectionMatrixInverse);else{let b=Nt+Yt,_=Gt+Yt,U=Ot-St,q=Mt+(at-St),$=Ft*Gt/_*b,X=R*Gt/_*b;W.projectionMatrix.makePerspective(U,q,$,X,b,_),W.projectionMatrixInverse.copy(W.projectionMatrix).invert()}}function rt(W,K){K===null?W.matrixWorld.copy(W.matrix):W.matrixWorld.multiplyMatrices(K.matrixWorld,W.matrix),W.matrixWorldInverse.copy(W.matrixWorld).invert()}this.updateCamera=function(W){if(s===null)return;let K=W.near,ut=W.far;M.texture!==null&&(M.depthNear>0&&(K=M.depthNear),M.depthFar>0&&(ut=M.depthFar)),g.near=L.near=w.near=K,g.far=L.far=w.far=ut,(y!==g.near||z!==g.far)&&(s.updateRenderState({depthNear:g.near,depthFar:g.far}),y=g.near,z=g.far);let at=W.parent,bt=g.cameras;rt(g,at);for(let yt=0;yt<bt.length;yt++)rt(bt[yt],at);bt.length===2?H(g,w,L):g.projectionMatrix.copy(w.projectionMatrix),lt(W,g,at)};function lt(W,K,ut){ut===null?W.matrix.copy(K.matrixWorld):(W.matrix.copy(ut.matrixWorld),W.matrix.invert(),W.matrix.multiply(K.matrixWorld)),W.matrix.decompose(W.position,W.quaternion,W.scale),W.updateMatrixWorld(!0),W.projectionMatrix.copy(K.projectionMatrix),W.projectionMatrixInverse.copy(K.projectionMatrixInverse),W.isPerspectiveCamera&&(W.fov=wi*2*Math.atan(1/W.projectionMatrix.elements[5]),W.zoom=1)}this.getCamera=function(){return g},this.getFoveation=function(){if(!(f===null&&m===null))return c},this.setFoveation=function(W){c=W,f!==null&&(f.fixedFoveation=W),m!==null&&m.fixedFoveation!==void 0&&(m.fixedFoveation=W)},this.hasDepthSensing=function(){return M.texture!==null},this.getDepthSensingMesh=function(){return M.getMesh(g)};let pt=null;function Dt(W,K){if(h=K.getViewerPose(l||a),x=K,h!==null){let ut=h.views;m!==null&&(t.setRenderTargetFramebuffer(A,m.framebuffer),t.setRenderTarget(A));let at=!1;ut.length!==g.cameras.length&&(g.cameras.length=0,at=!0);for(let yt=0;yt<ut.length;yt++){let Nt=ut[yt],Gt=null;if(m!==null)Gt=m.getViewport(Nt);else{let R=p.getViewSubImage(f,Nt);Gt=R.viewport,yt===0&&(t.setRenderTargetTextures(A,R.colorTexture,f.ignoreDepthValues?void 0:R.depthStencilTexture),t.setRenderTarget(A))}let Ft=Z[yt];Ft===void 0&&(Ft=new we,Ft.layers.enable(yt),Ft.viewport=new ee,Z[yt]=Ft),Ft.matrix.fromArray(Nt.transform.matrix),Ft.matrix.decompose(Ft.position,Ft.quaternion,Ft.scale),Ft.projectionMatrix.fromArray(Nt.projectionMatrix),Ft.projectionMatrixInverse.copy(Ft.projectionMatrix).invert(),Ft.viewport.set(Gt.x,Gt.y,Gt.width,Gt.height),yt===0&&(g.matrix.copy(Ft.matrix),g.matrix.decompose(g.position,g.quaternion,g.scale)),at===!0&&g.cameras.push(Ft)}let bt=s.enabledFeatures;if(bt&&bt.includes("depth-sensing")){let yt=p.getDepthInformation(ut[0]);yt&&yt.isValid&&yt.texture&&M.init(t,yt,s.renderState)}}for(let ut=0;ut<S.length;ut++){let at=E[ut],bt=S[ut];at!==null&&bt!==void 0&&bt.update(at,K,l||a)}pt&&pt(W,K),K.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:K}),x=null}let Rt=new mo;Rt.setAnimationLoop(Dt),this.setAnimationLoop=function(W){pt=W},this.dispose=function(){}}},wn=new Ve,b3=new jt;function w3(i,t){function e(d,u){d.matrixAutoUpdate===!0&&d.updateMatrix(),u.value.copy(d.matrix)}function n(d,u){u.color.getRGB(d.fogColor.value,po(i)),u.isFog?(d.fogNear.value=u.near,d.fogFar.value=u.far):u.isFogExp2&&(d.fogDensity.value=u.density)}function s(d,u,A,S,E){u.isMeshBasicMaterial||u.isMeshLambertMaterial?r(d,u):u.isMeshToonMaterial?(r(d,u),p(d,u)):u.isMeshPhongMaterial?(r(d,u),h(d,u)):u.isMeshStandardMaterial?(r(d,u),f(d,u),u.isMeshPhysicalMaterial&&m(d,u,E)):u.isMeshMatcapMaterial?(r(d,u),x(d,u)):u.isMeshDepthMaterial?r(d,u):u.isMeshDistanceMaterial?(r(d,u),M(d,u)):u.isMeshNormalMaterial?r(d,u):u.isLineBasicMaterial?(a(d,u),u.isLineDashedMaterial&&o(d,u)):u.isPointsMaterial?c(d,u,A,S):u.isSpriteMaterial?l(d,u):u.isShadowMaterial?(d.color.value.copy(u.color),d.opacity.value=u.opacity):u.isShaderMaterial&&(u.uniformsNeedUpdate=!1)}function r(d,u){d.opacity.value=u.opacity,u.color&&d.diffuse.value.copy(u.color),u.emissive&&d.emissive.value.copy(u.emissive).multiplyScalar(u.emissiveIntensity),u.map&&(d.map.value=u.map,e(u.map,d.mapTransform)),u.alphaMap&&(d.alphaMap.value=u.alphaMap,e(u.alphaMap,d.alphaMapTransform)),u.bumpMap&&(d.bumpMap.value=u.bumpMap,e(u.bumpMap,d.bumpMapTransform),d.bumpScale.value=u.bumpScale,u.side===ve&&(d.bumpScale.value*=-1)),u.normalMap&&(d.normalMap.value=u.normalMap,e(u.normalMap,d.normalMapTransform),d.normalScale.value.copy(u.normalScale),u.side===ve&&d.normalScale.value.negate()),u.displacementMap&&(d.displacementMap.value=u.displacementMap,e(u.displacementMap,d.displacementMapTransform),d.displacementScale.value=u.displacementScale,d.displacementBias.value=u.displacementBias),u.emissiveMap&&(d.emissiveMap.value=u.emissiveMap,e(u.emissiveMap,d.emissiveMapTransform)),u.specularMap&&(d.specularMap.value=u.specularMap,e(u.specularMap,d.specularMapTransform)),u.alphaTest>0&&(d.alphaTest.value=u.alphaTest);let A=t.get(u),S=A.envMap,E=A.envMapRotation;S&&(d.envMap.value=S,wn.copy(E),wn.x*=-1,wn.y*=-1,wn.z*=-1,S.isCubeTexture&&S.isRenderTargetTexture===!1&&(wn.y*=-1,wn.z*=-1),d.envMapRotation.value.setFromMatrix4(b3.makeRotationFromEuler(wn)),d.flipEnvMap.value=S.isCubeTexture&&S.isRenderTargetTexture===!1?-1:1,d.reflectivity.value=u.reflectivity,d.ior.value=u.ior,d.refractionRatio.value=u.refractionRatio),u.lightMap&&(d.lightMap.value=u.lightMap,d.lightMapIntensity.value=u.lightMapIntensity,e(u.lightMap,d.lightMapTransform)),u.aoMap&&(d.aoMap.value=u.aoMap,d.aoMapIntensity.value=u.aoMapIntensity,e(u.aoMap,d.aoMapTransform))}function a(d,u){d.diffuse.value.copy(u.color),d.opacity.value=u.opacity,u.map&&(d.map.value=u.map,e(u.map,d.mapTransform))}function o(d,u){d.dashSize.value=u.dashSize,d.totalSize.value=u.dashSize+u.gapSize,d.scale.value=u.scale}function c(d,u,A,S){d.diffuse.value.copy(u.color),d.opacity.value=u.opacity,d.size.value=u.size*A,d.scale.value=S*.5,u.map&&(d.map.value=u.map,e(u.map,d.uvTransform)),u.alphaMap&&(d.alphaMap.value=u.alphaMap,e(u.alphaMap,d.alphaMapTransform)),u.alphaTest>0&&(d.alphaTest.value=u.alphaTest)}function l(d,u){d.diffuse.value.copy(u.color),d.opacity.value=u.opacity,d.rotation.value=u.rotation,u.map&&(d.map.value=u.map,e(u.map,d.mapTransform)),u.alphaMap&&(d.alphaMap.value=u.alphaMap,e(u.alphaMap,d.alphaMapTransform)),u.alphaTest>0&&(d.alphaTest.value=u.alphaTest)}function h(d,u){d.specular.value.copy(u.specular),d.shininess.value=Math.max(u.shininess,1e-4)}function p(d,u){u.gradientMap&&(d.gradientMap.value=u.gradientMap)}function f(d,u){d.metalness.value=u.metalness,u.metalnessMap&&(d.metalnessMap.value=u.metalnessMap,e(u.metalnessMap,d.metalnessMapTransform)),d.roughness.value=u.roughness,u.roughnessMap&&(d.roughnessMap.value=u.roughnessMap,e(u.roughnessMap,d.roughnessMapTransform)),u.envMap&&(d.envMapIntensity.value=u.envMapIntensity)}function m(d,u,A){d.ior.value=u.ior,u.sheen>0&&(d.sheenColor.value.copy(u.sheenColor).multiplyScalar(u.sheen),d.sheenRoughness.value=u.sheenRoughness,u.sheenColorMap&&(d.sheenColorMap.value=u.sheenColorMap,e(u.sheenColorMap,d.sheenColorMapTransform)),u.sheenRoughnessMap&&(d.sheenRoughnessMap.value=u.sheenRoughnessMap,e(u.sheenRoughnessMap,d.sheenRoughnessMapTransform))),u.clearcoat>0&&(d.clearcoat.value=u.clearcoat,d.clearcoatRoughness.value=u.clearcoatRoughness,u.clearcoatMap&&(d.clearcoatMap.value=u.clearcoatMap,e(u.clearcoatMap,d.clearcoatMapTransform)),u.clearcoatRoughnessMap&&(d.clearcoatRoughnessMap.value=u.clearcoatRoughnessMap,e(u.clearcoatRoughnessMap,d.clearcoatRoughnessMapTransform)),u.clearcoatNormalMap&&(d.clearcoatNormalMap.value=u.clearcoatNormalMap,e(u.clearcoatNormalMap,d.clearcoatNormalMapTransform),d.clearcoatNormalScale.value.copy(u.clearcoatNormalScale),u.side===ve&&d.clearcoatNormalScale.value.negate())),u.dispersion>0&&(d.dispersion.value=u.dispersion),u.iridescence>0&&(d.iridescence.value=u.iridescence,d.iridescenceIOR.value=u.iridescenceIOR,d.iridescenceThicknessMinimum.value=u.iridescenceThicknessRange[0],d.iridescenceThicknessMaximum.value=u.iridescenceThicknessRange[1],u.iridescenceMap&&(d.iridescenceMap.value=u.iridescenceMap,e(u.iridescenceMap,d.iridescenceMapTransform)),u.iridescenceThicknessMap&&(d.iridescenceThicknessMap.value=u.iridescenceThicknessMap,e(u.iridescenceThicknessMap,d.iridescenceThicknessMapTransform))),u.transmission>0&&(d.transmission.value=u.transmission,d.transmissionSamplerMap.value=A.texture,d.transmissionSamplerSize.value.set(A.width,A.height),u.transmissionMap&&(d.transmissionMap.value=u.transmissionMap,e(u.transmissionMap,d.transmissionMapTransform)),d.thickness.value=u.thickness,u.thicknessMap&&(d.thicknessMap.value=u.thicknessMap,e(u.thicknessMap,d.thicknessMapTransform)),d.attenuationDistance.value=u.attenuationDistance,d.attenuationColor.value.copy(u.attenuationColor)),u.anisotropy>0&&(d.anisotropyVector.value.set(u.anisotropy*Math.cos(u.anisotropyRotation),u.anisotropy*Math.sin(u.anisotropyRotation)),u.anisotropyMap&&(d.anisotropyMap.value=u.anisotropyMap,e(u.anisotropyMap,d.anisotropyMapTransform))),d.specularIntensity.value=u.specularIntensity,d.specularColor.value.copy(u.specularColor),u.specularColorMap&&(d.specularColorMap.value=u.specularColorMap,e(u.specularColorMap,d.specularColorMapTransform)),u.specularIntensityMap&&(d.specularIntensityMap.value=u.specularIntensityMap,e(u.specularIntensityMap,d.specularIntensityMapTransform))}function x(d,u){u.matcap&&(d.matcap.value=u.matcap)}function M(d,u){let A=t.get(u).light;d.referencePosition.value.setFromMatrixPosition(A.matrixWorld),d.nearDistance.value=A.shadow.camera.near,d.farDistance.value=A.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function E3(i,t,e,n){let s={},r={},a=[],o=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function c(A,S){let E=S.program;n.uniformBlockBinding(A,E)}function l(A,S){let E=s[A.id];E===void 0&&(x(A),E=h(A),s[A.id]=E,A.addEventListener("dispose",d));let O=S.program;n.updateUBOMapping(A,O);let T=t.render.frame;r[A.id]!==T&&(f(A),r[A.id]=T)}function h(A){let S=p();A.__bindingPointIndex=S;let E=i.createBuffer(),O=A.__size,T=A.usage;return i.bindBuffer(i.UNIFORM_BUFFER,E),i.bufferData(i.UNIFORM_BUFFER,O,T),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,S,E),E}function p(){for(let A=0;A<o;A++)if(a.indexOf(A)===-1)return a.push(A),A;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function f(A){let S=s[A.id],E=A.uniforms,O=A.__cache;i.bindBuffer(i.UNIFORM_BUFFER,S);for(let T=0,w=E.length;T<w;T++){let L=Array.isArray(E[T])?E[T]:[E[T]];for(let Z=0,g=L.length;Z<g;Z++){let y=L[Z];if(m(y,T,Z,O)===!0){let z=y.__offset,B=Array.isArray(y.value)?y.value:[y.value],V=0;for(let J=0;J<B.length;J++){let k=B[J],Q=M(k);typeof k=="number"||typeof k=="boolean"?(y.__data[0]=k,i.bufferSubData(i.UNIFORM_BUFFER,z+V,y.__data)):k.isMatrix3?(y.__data[0]=k.elements[0],y.__data[1]=k.elements[1],y.__data[2]=k.elements[2],y.__data[3]=0,y.__data[4]=k.elements[3],y.__data[5]=k.elements[4],y.__data[6]=k.elements[5],y.__data[7]=0,y.__data[8]=k.elements[6],y.__data[9]=k.elements[7],y.__data[10]=k.elements[8],y.__data[11]=0):(k.toArray(y.__data,V),V+=Q.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,z,y.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function m(A,S,E,O){let T=A.value,w=S+"_"+E;if(O[w]===void 0)return typeof T=="number"||typeof T=="boolean"?O[w]=T:O[w]=T.clone(),!0;{let L=O[w];if(typeof T=="number"||typeof T=="boolean"){if(L!==T)return O[w]=T,!0}else if(L.equals(T)===!1)return L.copy(T),!0}return!1}function x(A){let S=A.uniforms,E=0,O=16;for(let w=0,L=S.length;w<L;w++){let Z=Array.isArray(S[w])?S[w]:[S[w]];for(let g=0,y=Z.length;g<y;g++){let z=Z[g],B=Array.isArray(z.value)?z.value:[z.value];for(let V=0,J=B.length;V<J;V++){let k=B[V],Q=M(k),H=E%O,rt=H%Q.boundary,lt=H+rt;E+=rt,lt!==0&&O-lt<Q.storage&&(E+=O-lt),z.__data=new Float32Array(Q.storage/Float32Array.BYTES_PER_ELEMENT),z.__offset=E,E+=Q.storage}}}let T=E%O;return T>0&&(E+=O-T),A.__size=E,A.__cache={},this}function M(A){let S={boundary:0,storage:0};return typeof A=="number"||typeof A=="boolean"?(S.boundary=4,S.storage=4):A.isVector2?(S.boundary=8,S.storage=8):A.isVector3||A.isColor?(S.boundary=16,S.storage=12):A.isVector4?(S.boundary=16,S.storage=16):A.isMatrix3?(S.boundary=48,S.storage=48):A.isMatrix4?(S.boundary=64,S.storage=64):A.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",A),S}function d(A){let S=A.target;S.removeEventListener("dispose",d);let E=a.indexOf(S.__bindingPointIndex);a.splice(E,1),i.deleteBuffer(s[S.id]),delete s[S.id],delete r[S.id]}function u(){for(let A in s)i.deleteBuffer(s[A]);a=[],s={},r={}}return{bind:c,update:l,dispose:u}}var w0=class{constructor(t={}){let{canvas:e=R1(),context:n=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:p=!1}=t;this.isWebGLRenderer=!0;let f;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");f=n.getContextAttributes().alpha}else f=a;let m=new Uint32Array(4),x=new Int32Array(4),M=null,d=null,u=[],A=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=ze,this.toneMapping=fn,this.toneMappingExposure=1;let S=this,E=!1,O=0,T=0,w=null,L=-1,Z=null,g=new ee,y=new ee,z=null,B=new Ut(0),V=0,J=e.width,k=e.height,Q=1,H=null,rt=null,lt=new ee(0,0,J,k),pt=new ee(0,0,J,k),Dt=!1,Rt=new Ri,W=!1,K=!1,ut=new jt,at=new jt,bt=new N,yt=new ee,Nt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Gt=!1;function Ft(){return w===null?Q:1}let R=n;function oe(v,P){return e.getContext(v,P)}try{let v={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:h,failIfMajorPerformanceCaveat:p};if("setAttribute"in e&&e.setAttribute("data-engine","three.js r169"),e.addEventListener("webglcontextlost",Y,!1),e.addEventListener("webglcontextrestored",it,!1),e.addEventListener("webglcontextcreationerror",ct,!1),R===null){let P="webgl2";if(R=oe(P,v),R===null)throw oe(P)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(v){throw console.error("THREE.WebGLRenderer: "+v.message),v}let Lt,Ot,Mt,Yt,St,b,_,U,q,$,X,_t,nt,ht,kt,j,dt,At,Tt,ft,Bt,Ct,Jt,C;function ot(){Lt=new Vc(R),Lt.init(),Ct=new v3(R,Lt),Ot=new Nc(R,Lt,t,Ct),Mt=new g3(R),Ot.reverseDepthBuffer&&Mt.buffers.depth.setReversed(!0),Yt=new Wc(R),St=new i3,b=new x3(R,Lt,Mt,St,Ot,Ct,Yt),_=new Oc(S),U=new kc(S),q=new K1(R),Jt=new Uc(R,q),$=new Hc(R,q,Yt,Jt),X=new qc(R,$,q,Yt),Tt=new Xc(R,Ot,b),j=new Fc(St),_t=new n3(S,_,U,Lt,Ot,Jt,j),nt=new w3(S,St),ht=new r3,kt=new u3(Lt),At=new Lc(S,_,U,Mt,X,f,c),dt=new p3(S,X,Ot),C=new E3(R,Yt,Ot,Mt),ft=new Dc(R,Lt,Yt),Bt=new Gc(R,Lt,Yt),Yt.programs=_t.programs,S.capabilities=Ot,S.extensions=Lt,S.properties=St,S.renderLists=ht,S.shadowMap=dt,S.state=Mt,S.info=Yt}ot();let G=new pr(S,R);this.xr=G,this.getContext=function(){return R},this.getContextAttributes=function(){return R.getContextAttributes()},this.forceContextLoss=function(){let v=Lt.get("WEBGL_lose_context");v&&v.loseContext()},this.forceContextRestore=function(){let v=Lt.get("WEBGL_lose_context");v&&v.restoreContext()},this.getPixelRatio=function(){return Q},this.setPixelRatio=function(v){v!==void 0&&(Q=v,this.setSize(J,k,!1))},this.getSize=function(v){return v.set(J,k)},this.setSize=function(v,P,D=!0){if(G.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}J=v,k=P,e.width=Math.floor(v*Q),e.height=Math.floor(P*Q),D===!0&&(e.style.width=v+"px",e.style.height=P+"px"),this.setViewport(0,0,v,P)},this.getDrawingBufferSize=function(v){return v.set(J*Q,k*Q).floor()},this.setDrawingBufferSize=function(v,P,D){J=v,k=P,Q=D,e.width=Math.floor(v*D),e.height=Math.floor(P*D),this.setViewport(0,0,v,P)},this.getCurrentViewport=function(v){return v.copy(g)},this.getViewport=function(v){return v.copy(lt)},this.setViewport=function(v,P,D,F){v.isVector4?lt.set(v.x,v.y,v.z,v.w):lt.set(v,P,D,F),Mt.viewport(g.copy(lt).multiplyScalar(Q).round())},this.getScissor=function(v){return v.copy(pt)},this.setScissor=function(v,P,D,F){v.isVector4?pt.set(v.x,v.y,v.z,v.w):pt.set(v,P,D,F),Mt.scissor(y.copy(pt).multiplyScalar(Q).round())},this.getScissorTest=function(){return Dt},this.setScissorTest=function(v){Mt.setScissorTest(Dt=v)},this.setOpaqueSort=function(v){H=v},this.setTransparentSort=function(v){rt=v},this.getClearColor=function(v){return v.copy(At.getClearColor())},this.setClearColor=function(){At.setClearColor.apply(At,arguments)},this.getClearAlpha=function(){return At.getClearAlpha()},this.setClearAlpha=function(){At.setClearAlpha.apply(At,arguments)},this.clear=function(v=!0,P=!0,D=!0){let F=0;if(v){let I=!1;if(w!==null){let tt=w.texture.format;I=tt===Dr||tt===Ur||tt===Lr}if(I){let tt=w.texture.type,st=tt===je||tt===In||tt===bi||tt===ai||tt===Pr||tt===Ir,mt=At.getClearColor(),gt=At.getClearAlpha(),wt=mt.r,Et=mt.g,xt=mt.b;st?(m[0]=wt,m[1]=Et,m[2]=xt,m[3]=gt,R.clearBufferuiv(R.COLOR,0,m)):(x[0]=wt,x[1]=Et,x[2]=xt,x[3]=gt,R.clearBufferiv(R.COLOR,0,x))}else F|=R.COLOR_BUFFER_BIT}P&&(F|=R.DEPTH_BUFFER_BIT,R.clearDepth(this.capabilities.reverseDepthBuffer?0:1)),D&&(F|=R.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),R.clear(F)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",Y,!1),e.removeEventListener("webglcontextrestored",it,!1),e.removeEventListener("webglcontextcreationerror",ct,!1),ht.dispose(),kt.dispose(),St.dispose(),_.dispose(),U.dispose(),X.dispose(),Jt.dispose(),C.dispose(),_t.dispose(),G.dispose(),G.removeEventListener("sessionstart",kr),G.removeEventListener("sessionend",Vr),xn.stop()};function Y(v){v.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),E=!0}function it(){console.log("THREE.WebGLRenderer: Context Restored."),E=!1;let v=Yt.autoReset,P=dt.enabled,D=dt.autoUpdate,F=dt.needsUpdate,I=dt.type;ot(),Yt.autoReset=v,dt.enabled=P,dt.autoUpdate=D,dt.needsUpdate=F,dt.type=I}function ct(v){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",v.statusMessage)}function zt(v){let P=v.target;P.removeEventListener("dispose",zt),ie(P)}function ie(v){ge(v),St.remove(v)}function ge(v){let P=St.get(v).programs;P!==void 0&&(P.forEach(function(D){_t.releaseProgram(D)}),v.isShaderMaterial&&_t.releaseShaderCache(v))}this.renderBufferDirect=function(v,P,D,F,I,tt){P===null&&(P=Nt);let st=I.isMesh&&I.matrixWorld.determinant()<0,mt=So(v,P,D,F,I);Mt.setMaterial(F,st);let gt=D.index,wt=1;if(F.wireframe===!0){if(gt=$.getWireframeAttribute(D),gt===void 0)return;wt=2}let Et=D.drawRange,xt=D.attributes.position,Zt=Et.start*wt,$t=(Et.start+Et.count)*wt;tt!==null&&(Zt=Math.max(Zt,tt.start*wt),$t=Math.min($t,(tt.start+tt.count)*wt)),gt!==null?(Zt=Math.max(Zt,0),$t=Math.min($t,gt.count)):xt!=null&&(Zt=Math.max(Zt,0),$t=Math.min($t,xt.count));let te=$t-Zt;if(te<0||te===1/0)return;Jt.setup(I,F,mt,D,gt);let ye,Wt=ft;if(gt!==null&&(ye=q.get(gt),Wt=Bt,Wt.setIndex(ye)),I.isMesh)F.wireframe===!0?(Mt.setLineWidth(F.wireframeLinewidth*Ft()),Wt.setMode(R.LINES)):Wt.setMode(R.TRIANGLES);else if(I.isLine){let vt=F.linewidth;vt===void 0&&(vt=1),Mt.setLineWidth(vt*Ft()),I.isLineSegments?Wt.setMode(R.LINES):I.isLineLoop?Wt.setMode(R.LINE_LOOP):Wt.setMode(R.LINE_STRIP)}else I.isPoints?Wt.setMode(R.POINTS):I.isSprite&&Wt.setMode(R.TRIANGLES);if(I.isBatchedMesh)if(I._multiDrawInstances!==null)Wt.renderMultiDrawInstances(I._multiDrawStarts,I._multiDrawCounts,I._multiDrawCount,I._multiDrawInstances);else if(Lt.get("WEBGL_multi_draw"))Wt.renderMultiDraw(I._multiDrawStarts,I._multiDrawCounts,I._multiDrawCount);else{let vt=I._multiDrawStarts,le=I._multiDrawCounts,Xt=I._multiDrawCount,Pe=gt?q.get(gt).bytesPerElement:1,Fn=St.get(F).currentProgram.getUniforms();for(let Me=0;Me<Xt;Me++)Fn.setValue(R,"_gl_DrawID",Me),Wt.render(vt[Me]/Pe,le[Me])}else if(I.isInstancedMesh)Wt.renderInstances(Zt,te,I.count);else if(D.isInstancedBufferGeometry){let vt=D._maxInstanceCount!==void 0?D._maxInstanceCount:1/0,le=Math.min(D.instanceCount,vt);Wt.renderInstances(Zt,te,le)}else Wt.render(Zt,te)};function Ht(v,P,D){v.transparent===!0&&v.side===De&&v.forceSinglePass===!1?(v.side=ve,v.needsUpdate=!0,Ui(v,P,D),v.side=pn,v.needsUpdate=!0,Ui(v,P,D),v.side=De):Ui(v,P,D)}this.compile=function(v,P,D=null){D===null&&(D=v),d=kt.get(D),d.init(P),A.push(d),D.traverseVisible(function(I){I.isLight&&I.layers.test(P.layers)&&(d.pushLight(I),I.castShadow&&d.pushShadow(I))}),v!==D&&v.traverseVisible(function(I){I.isLight&&I.layers.test(P.layers)&&(d.pushLight(I),I.castShadow&&d.pushShadow(I))}),d.setupLights();let F=new Set;return v.traverse(function(I){if(!(I.isMesh||I.isPoints||I.isLine||I.isSprite))return;let tt=I.material;if(tt)if(Array.isArray(tt))for(let st=0;st<tt.length;st++){let mt=tt[st];Ht(mt,D,I),F.add(mt)}else Ht(tt,D,I),F.add(tt)}),A.pop(),d=null,F},this.compileAsync=function(v,P,D=null){let F=this.compile(v,P,D);return new Promise(I=>{function tt(){if(F.forEach(function(st){St.get(st).currentProgram.isReady()&&F.delete(st)}),F.size===0){I(v);return}setTimeout(tt,10)}Lt.get("KHR_parallel_shader_compile")!==null?tt():setTimeout(tt,10)})};let _e=null;function Ge(v){_e&&_e(v)}function kr(){xn.stop()}function Vr(){xn.start()}let xn=new mo;xn.setAnimationLoop(Ge),typeof self<"u"&&xn.setContext(self),this.setAnimationLoop=function(v){_e=v,G.setAnimationLoop(v),v===null?xn.stop():xn.start()},G.addEventListener("sessionstart",kr),G.addEventListener("sessionend",Vr),this.render=function(v,P){if(P!==void 0&&P.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(E===!0)return;if(v.matrixWorldAutoUpdate===!0&&v.updateMatrixWorld(),P.parent===null&&P.matrixWorldAutoUpdate===!0&&P.updateMatrixWorld(),G.enabled===!0&&G.isPresenting===!0&&(G.cameraAutoUpdate===!0&&G.updateCamera(P),P=G.getCamera()),v.isScene===!0&&v.onBeforeRender(S,v,P,w),d=kt.get(v,A.length),d.init(P),A.push(d),at.multiplyMatrices(P.projectionMatrix,P.matrixWorldInverse),Rt.setFromProjectionMatrix(at),K=this.localClippingEnabled,W=j.init(this.clippingPlanes,K),M=ht.get(v,u.length),M.init(),u.push(M),G.enabled===!0&&G.isPresenting===!0){let tt=S.xr.getDepthSensingMesh();tt!==null&&U0(tt,P,-1/0,S.sortObjects)}U0(v,P,0,S.sortObjects),M.finish(),S.sortObjects===!0&&M.sort(H,rt),Gt=G.enabled===!1||G.isPresenting===!1||G.hasDepthSensing()===!1,Gt&&At.addToRenderList(M,v),this.info.render.frame++,W===!0&&j.beginShadows();let D=d.state.shadowsArray;dt.render(D,v,P),W===!0&&j.endShadows(),this.info.autoReset===!0&&this.info.reset();let F=M.opaque,I=M.transmissive;if(d.setupLights(),P.isArrayCamera){let tt=P.cameras;if(I.length>0)for(let st=0,mt=tt.length;st<mt;st++){let gt=tt[st];Gr(F,I,v,gt)}Gt&&At.render(v);for(let st=0,mt=tt.length;st<mt;st++){let gt=tt[st];Hr(M,v,gt,gt.viewport)}}else I.length>0&&Gr(F,I,v,P),Gt&&At.render(v),Hr(M,v,P);w!==null&&(b.updateMultisampleRenderTarget(w),b.updateRenderTargetMipmap(w)),v.isScene===!0&&v.onAfterRender(S,v,P),Jt.resetDefaultState(),L=-1,Z=null,A.pop(),A.length>0?(d=A[A.length-1],W===!0&&j.setGlobalState(S.clippingPlanes,d.state.camera)):d=null,u.pop(),u.length>0?M=u[u.length-1]:M=null};function U0(v,P,D,F){if(v.visible===!1)return;if(v.layers.test(P.layers)){if(v.isGroup)D=v.renderOrder;else if(v.isLOD)v.autoUpdate===!0&&v.update(P);else if(v.isLight)d.pushLight(v),v.castShadow&&d.pushShadow(v);else if(v.isSprite){if(!v.frustumCulled||Rt.intersectsSprite(v)){F&&yt.setFromMatrixPosition(v.matrixWorld).applyMatrix4(at);let st=X.update(v),mt=v.material;mt.visible&&M.push(v,st,mt,D,yt.z,null)}}else if((v.isMesh||v.isLine||v.isPoints)&&(!v.frustumCulled||Rt.intersectsObject(v))){let st=X.update(v),mt=v.material;if(F&&(v.boundingSphere!==void 0?(v.boundingSphere===null&&v.computeBoundingSphere(),yt.copy(v.boundingSphere.center)):(st.boundingSphere===null&&st.computeBoundingSphere(),yt.copy(st.boundingSphere.center)),yt.applyMatrix4(v.matrixWorld).applyMatrix4(at)),Array.isArray(mt)){let gt=st.groups;for(let wt=0,Et=gt.length;wt<Et;wt++){let xt=gt[wt],Zt=mt[xt.materialIndex];Zt&&Zt.visible&&M.push(v,st,Zt,D,yt.z,xt)}}else mt.visible&&M.push(v,st,mt,D,yt.z,null)}}let tt=v.children;for(let st=0,mt=tt.length;st<mt;st++)U0(tt[st],P,D,F)}function Hr(v,P,D,F){let I=v.opaque,tt=v.transmissive,st=v.transparent;d.setupLightsView(D),W===!0&&j.setGlobalState(S.clippingPlanes,D),F&&Mt.viewport(g.copy(F)),I.length>0&&Li(I,P,D),tt.length>0&&Li(tt,P,D),st.length>0&&Li(st,P,D),Mt.buffers.depth.setTest(!0),Mt.buffers.depth.setMask(!0),Mt.buffers.color.setMask(!0),Mt.setPolygonOffset(!1)}function Gr(v,P,D,F){if((D.isScene===!0?D.overrideMaterial:null)!==null)return;d.state.transmissionRenderTarget[F.id]===void 0&&(d.state.transmissionRenderTarget[F.id]=new tn(1,1,{generateMipmaps:!0,type:Lt.has("EXT_color_buffer_half_float")||Lt.has("EXT_color_buffer_float")?Ii:je,minFilter:Pn,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:qt.workingColorSpace}));let tt=d.state.transmissionRenderTarget[F.id],st=F.viewport||g;tt.setSize(st.z,st.w);let mt=S.getRenderTarget();S.setRenderTarget(tt),S.getClearColor(B),V=S.getClearAlpha(),V<1&&S.setClearColor(16777215,.5),S.clear(),Gt&&At.render(D);let gt=S.toneMapping;S.toneMapping=fn;let wt=F.viewport;if(F.viewport!==void 0&&(F.viewport=void 0),d.setupLightsView(F),W===!0&&j.setGlobalState(S.clippingPlanes,F),Li(v,D,F),b.updateMultisampleRenderTarget(tt),b.updateRenderTargetMipmap(tt),Lt.has("WEBGL_multisampled_render_to_texture")===!1){let Et=!1;for(let xt=0,Zt=P.length;xt<Zt;xt++){let $t=P[xt],te=$t.object,ye=$t.geometry,Wt=$t.material,vt=$t.group;if(Wt.side===De&&te.layers.test(F.layers)){let le=Wt.side;Wt.side=ve,Wt.needsUpdate=!0,Wr(te,D,F,ye,Wt,vt),Wt.side=le,Wt.needsUpdate=!0,Et=!0}}Et===!0&&(b.updateMultisampleRenderTarget(tt),b.updateRenderTargetMipmap(tt))}S.setRenderTarget(mt),S.setClearColor(B,V),wt!==void 0&&(F.viewport=wt),S.toneMapping=gt}function Li(v,P,D){let F=P.isScene===!0?P.overrideMaterial:null;for(let I=0,tt=v.length;I<tt;I++){let st=v[I],mt=st.object,gt=st.geometry,wt=F===null?st.material:F,Et=st.group;mt.layers.test(D.layers)&&Wr(mt,P,D,gt,wt,Et)}}function Wr(v,P,D,F,I,tt){v.onBeforeRender(S,P,D,F,I,tt),v.modelViewMatrix.multiplyMatrices(D.matrixWorldInverse,v.matrixWorld),v.normalMatrix.getNormalMatrix(v.modelViewMatrix),I.onBeforeRender(S,P,D,F,v,tt),I.transparent===!0&&I.side===De&&I.forceSinglePass===!1?(I.side=ve,I.needsUpdate=!0,S.renderBufferDirect(D,P,F,I,v,tt),I.side=pn,I.needsUpdate=!0,S.renderBufferDirect(D,P,F,I,v,tt),I.side=De):S.renderBufferDirect(D,P,F,I,v,tt),v.onAfterRender(S,P,D,F,I,tt)}function Ui(v,P,D){P.isScene!==!0&&(P=Nt);let F=St.get(v),I=d.state.lights,tt=d.state.shadowsArray,st=I.state.version,mt=_t.getParameters(v,I.state,tt,P,D),gt=_t.getProgramCacheKey(mt),wt=F.programs;F.environment=v.isMeshStandardMaterial?P.environment:null,F.fog=P.fog,F.envMap=(v.isMeshStandardMaterial?U:_).get(v.envMap||F.environment),F.envMapRotation=F.environment!==null&&v.envMap===null?P.environmentRotation:v.envMapRotation,wt===void 0&&(v.addEventListener("dispose",zt),wt=new Map,F.programs=wt);let Et=wt.get(gt);if(Et!==void 0){if(F.currentProgram===Et&&F.lightsStateVersion===st)return qr(v,mt),Et}else mt.uniforms=_t.getUniforms(v),v.onBeforeCompile(mt,S),Et=_t.acquireProgram(mt,gt),wt.set(gt,Et),F.uniforms=mt.uniforms;let xt=F.uniforms;return(!v.isShaderMaterial&&!v.isRawShaderMaterial||v.clipping===!0)&&(xt.clippingPlanes=j.uniform),qr(v,mt),F.needsLights=wo(v),F.lightsStateVersion=st,F.needsLights&&(xt.ambientLightColor.value=I.state.ambient,xt.lightProbe.value=I.state.probe,xt.directionalLights.value=I.state.directional,xt.directionalLightShadows.value=I.state.directionalShadow,xt.spotLights.value=I.state.spot,xt.spotLightShadows.value=I.state.spotShadow,xt.rectAreaLights.value=I.state.rectArea,xt.ltc_1.value=I.state.rectAreaLTC1,xt.ltc_2.value=I.state.rectAreaLTC2,xt.pointLights.value=I.state.point,xt.pointLightShadows.value=I.state.pointShadow,xt.hemisphereLights.value=I.state.hemi,xt.directionalShadowMap.value=I.state.directionalShadowMap,xt.directionalShadowMatrix.value=I.state.directionalShadowMatrix,xt.spotShadowMap.value=I.state.spotShadowMap,xt.spotLightMatrix.value=I.state.spotLightMatrix,xt.spotLightMap.value=I.state.spotLightMap,xt.pointShadowMap.value=I.state.pointShadowMap,xt.pointShadowMatrix.value=I.state.pointShadowMatrix),F.currentProgram=Et,F.uniformsList=null,Et}function Xr(v){if(v.uniformsList===null){let P=v.currentProgram.getUniforms();v.uniformsList=ni.seqWithValue(P.seq,v.uniforms)}return v.uniformsList}function qr(v,P){let D=St.get(v);D.outputColorSpace=P.outputColorSpace,D.batching=P.batching,D.batchingColor=P.batchingColor,D.instancing=P.instancing,D.instancingColor=P.instancingColor,D.instancingMorph=P.instancingMorph,D.skinning=P.skinning,D.morphTargets=P.morphTargets,D.morphNormals=P.morphNormals,D.morphColors=P.morphColors,D.morphTargetsCount=P.morphTargetsCount,D.numClippingPlanes=P.numClippingPlanes,D.numIntersection=P.numClipIntersection,D.vertexAlphas=P.vertexAlphas,D.vertexTangents=P.vertexTangents,D.toneMapping=P.toneMapping}function So(v,P,D,F,I){P.isScene!==!0&&(P=Nt),b.resetTextureUnits();let tt=P.fog,st=F.isMeshStandardMaterial?P.environment:null,mt=w===null?S.outputColorSpace:w.isXRRenderTarget===!0?w.texture.colorSpace:_n,gt=(F.isMeshStandardMaterial?U:_).get(F.envMap||st),wt=F.vertexColors===!0&&!!D.attributes.color&&D.attributes.color.itemSize===4,Et=!!D.attributes.tangent&&(!!F.normalMap||F.anisotropy>0),xt=!!D.morphAttributes.position,Zt=!!D.morphAttributes.normal,$t=!!D.morphAttributes.color,te=fn;F.toneMapped&&(w===null||w.isXRRenderTarget===!0)&&(te=S.toneMapping);let ye=D.morphAttributes.position||D.morphAttributes.normal||D.morphAttributes.color,Wt=ye!==void 0?ye.length:0,vt=St.get(F),le=d.state.lights;if(W===!0&&(K===!0||v!==Z)){let Ee=v===Z&&F.id===L;j.setState(F,v,Ee)}let Xt=!1;F.version===vt.__version?(vt.needsLights&&vt.lightsStateVersion!==le.state.version||vt.outputColorSpace!==mt||I.isBatchedMesh&&vt.batching===!1||!I.isBatchedMesh&&vt.batching===!0||I.isBatchedMesh&&vt.batchingColor===!0&&I.colorTexture===null||I.isBatchedMesh&&vt.batchingColor===!1&&I.colorTexture!==null||I.isInstancedMesh&&vt.instancing===!1||!I.isInstancedMesh&&vt.instancing===!0||I.isSkinnedMesh&&vt.skinning===!1||!I.isSkinnedMesh&&vt.skinning===!0||I.isInstancedMesh&&vt.instancingColor===!0&&I.instanceColor===null||I.isInstancedMesh&&vt.instancingColor===!1&&I.instanceColor!==null||I.isInstancedMesh&&vt.instancingMorph===!0&&I.morphTexture===null||I.isInstancedMesh&&vt.instancingMorph===!1&&I.morphTexture!==null||vt.envMap!==gt||F.fog===!0&&vt.fog!==tt||vt.numClippingPlanes!==void 0&&(vt.numClippingPlanes!==j.numPlanes||vt.numIntersection!==j.numIntersection)||vt.vertexAlphas!==wt||vt.vertexTangents!==Et||vt.morphTargets!==xt||vt.morphNormals!==Zt||vt.morphColors!==$t||vt.toneMapping!==te||vt.morphTargetsCount!==Wt)&&(Xt=!0):(Xt=!0,vt.__version=F.version);let Pe=vt.currentProgram;Xt===!0&&(Pe=Ui(F,P,I));let Fn=!1,Me=!1,D0=!1,ne=Pe.getUniforms(),nn=vt.uniforms;if(Mt.useProgram(Pe.program)&&(Fn=!0,Me=!0,D0=!0),F.id!==L&&(L=F.id,Me=!0),Fn||Z!==v){Ot.reverseDepthBuffer?(ut.copy(v.projectionMatrix),P1(ut),I1(ut),ne.setValue(R,"projectionMatrix",ut)):ne.setValue(R,"projectionMatrix",v.projectionMatrix),ne.setValue(R,"viewMatrix",v.matrixWorldInverse);let Ee=ne.map.cameraPosition;Ee!==void 0&&Ee.setValue(R,bt.setFromMatrixPosition(v.matrixWorld)),Ot.logarithmicDepthBuffer&&ne.setValue(R,"logDepthBufFC",2/(Math.log(v.far+1)/Math.LN2)),(F.isMeshPhongMaterial||F.isMeshToonMaterial||F.isMeshLambertMaterial||F.isMeshBasicMaterial||F.isMeshStandardMaterial||F.isShaderMaterial)&&ne.setValue(R,"isOrthographic",v.isOrthographicCamera===!0),Z!==v&&(Z=v,Me=!0,D0=!0)}if(I.isSkinnedMesh){ne.setOptional(R,I,"bindMatrix"),ne.setOptional(R,I,"bindMatrixInverse");let Ee=I.skeleton;Ee&&(Ee.boneTexture===null&&Ee.computeBoneTexture(),ne.setValue(R,"boneTexture",Ee.boneTexture,b))}I.isBatchedMesh&&(ne.setOptional(R,I,"batchingTexture"),ne.setValue(R,"batchingTexture",I._matricesTexture,b),ne.setOptional(R,I,"batchingIdTexture"),ne.setValue(R,"batchingIdTexture",I._indirectTexture,b),ne.setOptional(R,I,"batchingColorTexture"),I._colorsTexture!==null&&ne.setValue(R,"batchingColorTexture",I._colorsTexture,b));let N0=D.morphAttributes;if((N0.position!==void 0||N0.normal!==void 0||N0.color!==void 0)&&Tt.update(I,D,Pe),(Me||vt.receiveShadow!==I.receiveShadow)&&(vt.receiveShadow=I.receiveShadow,ne.setValue(R,"receiveShadow",I.receiveShadow)),F.isMeshGouraudMaterial&&F.envMap!==null&&(nn.envMap.value=gt,nn.flipEnvMap.value=gt.isCubeTexture&&gt.isRenderTargetTexture===!1?-1:1),F.isMeshStandardMaterial&&F.envMap===null&&P.environment!==null&&(nn.envMapIntensity.value=P.environmentIntensity),Me&&(ne.setValue(R,"toneMappingExposure",S.toneMappingExposure),vt.needsLights&&bo(nn,D0),tt&&F.fog===!0&&nt.refreshFogUniforms(nn,tt),nt.refreshMaterialUniforms(nn,F,Q,k,d.state.transmissionRenderTarget[v.id]),ni.upload(R,Xr(vt),nn,b)),F.isShaderMaterial&&F.uniformsNeedUpdate===!0&&(ni.upload(R,Xr(vt),nn,b),F.uniformsNeedUpdate=!1),F.isSpriteMaterial&&ne.setValue(R,"center",I.center),ne.setValue(R,"modelViewMatrix",I.modelViewMatrix),ne.setValue(R,"normalMatrix",I.normalMatrix),ne.setValue(R,"modelMatrix",I.matrixWorld),F.isShaderMaterial||F.isRawShaderMaterial){let Ee=F.uniformsGroups;for(let F0=0,Eo=Ee.length;F0<Eo;F0++){let Yr=Ee[F0];C.update(Yr,Pe),C.bind(Yr,Pe)}}return Pe}function bo(v,P){v.ambientLightColor.needsUpdate=P,v.lightProbe.needsUpdate=P,v.directionalLights.needsUpdate=P,v.directionalLightShadows.needsUpdate=P,v.pointLights.needsUpdate=P,v.pointLightShadows.needsUpdate=P,v.spotLights.needsUpdate=P,v.spotLightShadows.needsUpdate=P,v.rectAreaLights.needsUpdate=P,v.hemisphereLights.needsUpdate=P}function wo(v){return v.isMeshLambertMaterial||v.isMeshToonMaterial||v.isMeshPhongMaterial||v.isMeshStandardMaterial||v.isShadowMaterial||v.isShaderMaterial&&v.lights===!0}this.getActiveCubeFace=function(){return O},this.getActiveMipmapLevel=function(){return T},this.getRenderTarget=function(){return w},this.setRenderTargetTextures=function(v,P,D){St.get(v.texture).__webglTexture=P,St.get(v.depthTexture).__webglTexture=D;let F=St.get(v);F.__hasExternalTextures=!0,F.__autoAllocateDepthBuffer=D===void 0,F.__autoAllocateDepthBuffer||Lt.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),F.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(v,P){let D=St.get(v);D.__webglFramebuffer=P,D.__useDefaultFramebuffer=P===void 0},this.setRenderTarget=function(v,P=0,D=0){w=v,O=P,T=D;let F=!0,I=null,tt=!1,st=!1;if(v){let gt=St.get(v);if(gt.__useDefaultFramebuffer!==void 0)Mt.bindFramebuffer(R.FRAMEBUFFER,null),F=!1;else if(gt.__webglFramebuffer===void 0)b.setupRenderTarget(v);else if(gt.__hasExternalTextures)b.rebindTextures(v,St.get(v.texture).__webglTexture,St.get(v.depthTexture).__webglTexture);else if(v.depthBuffer){let xt=v.depthTexture;if(gt.__boundDepthTexture!==xt){if(xt!==null&&St.has(xt)&&(v.width!==xt.image.width||v.height!==xt.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");b.setupDepthRenderbuffer(v)}}let wt=v.texture;(wt.isData3DTexture||wt.isDataArrayTexture||wt.isCompressedArrayTexture)&&(st=!0);let Et=St.get(v).__webglFramebuffer;v.isWebGLCubeRenderTarget?(Array.isArray(Et[P])?I=Et[P][D]:I=Et[P],tt=!0):v.samples>0&&b.useMultisampledRTT(v)===!1?I=St.get(v).__webglMultisampledFramebuffer:Array.isArray(Et)?I=Et[D]:I=Et,g.copy(v.viewport),y.copy(v.scissor),z=v.scissorTest}else g.copy(lt).multiplyScalar(Q).floor(),y.copy(pt).multiplyScalar(Q).floor(),z=Dt;if(Mt.bindFramebuffer(R.FRAMEBUFFER,I)&&F&&Mt.drawBuffers(v,I),Mt.viewport(g),Mt.scissor(y),Mt.setScissorTest(z),tt){let gt=St.get(v.texture);R.framebufferTexture2D(R.FRAMEBUFFER,R.COLOR_ATTACHMENT0,R.TEXTURE_CUBE_MAP_POSITIVE_X+P,gt.__webglTexture,D)}else if(st){let gt=St.get(v.texture),wt=P||0;R.framebufferTextureLayer(R.FRAMEBUFFER,R.COLOR_ATTACHMENT0,gt.__webglTexture,D||0,wt)}L=-1},this.readRenderTargetPixels=function(v,P,D,F,I,tt,st){if(!(v&&v.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let mt=St.get(v).__webglFramebuffer;if(v.isWebGLCubeRenderTarget&&st!==void 0&&(mt=mt[st]),mt){Mt.bindFramebuffer(R.FRAMEBUFFER,mt);try{let gt=v.texture,wt=gt.format,Et=gt.type;if(!Ot.textureFormatReadable(wt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!Ot.textureTypeReadable(Et)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}P>=0&&P<=v.width-F&&D>=0&&D<=v.height-I&&R.readPixels(P,D,F,I,Ct.convert(wt),Ct.convert(Et),tt)}finally{let gt=w!==null?St.get(w).__webglFramebuffer:null;Mt.bindFramebuffer(R.FRAMEBUFFER,gt)}}},this.readRenderTargetPixelsAsync=async function(v,P,D,F,I,tt,st){if(!(v&&v.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let mt=St.get(v).__webglFramebuffer;if(v.isWebGLCubeRenderTarget&&st!==void 0&&(mt=mt[st]),mt){let gt=v.texture,wt=gt.format,Et=gt.type;if(!Ot.textureFormatReadable(wt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!Ot.textureTypeReadable(Et))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(P>=0&&P<=v.width-F&&D>=0&&D<=v.height-I){Mt.bindFramebuffer(R.FRAMEBUFFER,mt);let xt=R.createBuffer();R.bindBuffer(R.PIXEL_PACK_BUFFER,xt),R.bufferData(R.PIXEL_PACK_BUFFER,tt.byteLength,R.STREAM_READ),R.readPixels(P,D,F,I,Ct.convert(wt),Ct.convert(Et),0);let Zt=w!==null?St.get(w).__webglFramebuffer:null;Mt.bindFramebuffer(R.FRAMEBUFFER,Zt);let $t=R.fenceSync(R.SYNC_GPU_COMMANDS_COMPLETE,0);return R.flush(),await C1(R,$t,4),R.bindBuffer(R.PIXEL_PACK_BUFFER,xt),R.getBufferSubData(R.PIXEL_PACK_BUFFER,0,tt),R.deleteBuffer(xt),R.deleteSync($t),tt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(v,P=null,D=0){v.isTexture!==!0&&(o0("WebGLRenderer: copyFramebufferToTexture function signature has changed."),P=arguments[0]||null,v=arguments[1]);let F=Math.pow(2,-D),I=Math.floor(v.image.width*F),tt=Math.floor(v.image.height*F),st=P!==null?P.x:0,mt=P!==null?P.y:0;b.setTexture2D(v,0),R.copyTexSubImage2D(R.TEXTURE_2D,D,0,0,st,mt,I,tt),Mt.unbindTexture()},this.copyTextureToTexture=function(v,P,D=null,F=null,I=0){v.isTexture!==!0&&(o0("WebGLRenderer: copyTextureToTexture function signature has changed."),F=arguments[0]||null,v=arguments[1],P=arguments[2],I=arguments[3]||0,D=null);let tt,st,mt,gt,wt,Et;D!==null?(tt=D.max.x-D.min.x,st=D.max.y-D.min.y,mt=D.min.x,gt=D.min.y):(tt=v.image.width,st=v.image.height,mt=0,gt=0),F!==null?(wt=F.x,Et=F.y):(wt=0,Et=0);let xt=Ct.convert(P.format),Zt=Ct.convert(P.type);b.setTexture2D(P,0),R.pixelStorei(R.UNPACK_FLIP_Y_WEBGL,P.flipY),R.pixelStorei(R.UNPACK_PREMULTIPLY_ALPHA_WEBGL,P.premultiplyAlpha),R.pixelStorei(R.UNPACK_ALIGNMENT,P.unpackAlignment);let $t=R.getParameter(R.UNPACK_ROW_LENGTH),te=R.getParameter(R.UNPACK_IMAGE_HEIGHT),ye=R.getParameter(R.UNPACK_SKIP_PIXELS),Wt=R.getParameter(R.UNPACK_SKIP_ROWS),vt=R.getParameter(R.UNPACK_SKIP_IMAGES),le=v.isCompressedTexture?v.mipmaps[I]:v.image;R.pixelStorei(R.UNPACK_ROW_LENGTH,le.width),R.pixelStorei(R.UNPACK_IMAGE_HEIGHT,le.height),R.pixelStorei(R.UNPACK_SKIP_PIXELS,mt),R.pixelStorei(R.UNPACK_SKIP_ROWS,gt),v.isDataTexture?R.texSubImage2D(R.TEXTURE_2D,I,wt,Et,tt,st,xt,Zt,le.data):v.isCompressedTexture?R.compressedTexSubImage2D(R.TEXTURE_2D,I,wt,Et,le.width,le.height,xt,le.data):R.texSubImage2D(R.TEXTURE_2D,I,wt,Et,tt,st,xt,Zt,le),R.pixelStorei(R.UNPACK_ROW_LENGTH,$t),R.pixelStorei(R.UNPACK_IMAGE_HEIGHT,te),R.pixelStorei(R.UNPACK_SKIP_PIXELS,ye),R.pixelStorei(R.UNPACK_SKIP_ROWS,Wt),R.pixelStorei(R.UNPACK_SKIP_IMAGES,vt),I===0&&P.generateMipmaps&&R.generateMipmap(R.TEXTURE_2D),Mt.unbindTexture()},this.copyTextureToTexture3D=function(v,P,D=null,F=null,I=0){v.isTexture!==!0&&(o0("WebGLRenderer: copyTextureToTexture3D function signature has changed."),D=arguments[0]||null,F=arguments[1]||null,v=arguments[2],P=arguments[3],I=arguments[4]||0);let tt,st,mt,gt,wt,Et,xt,Zt,$t,te=v.isCompressedTexture?v.mipmaps[I]:v.image;D!==null?(tt=D.max.x-D.min.x,st=D.max.y-D.min.y,mt=D.max.z-D.min.z,gt=D.min.x,wt=D.min.y,Et=D.min.z):(tt=te.width,st=te.height,mt=te.depth,gt=0,wt=0,Et=0),F!==null?(xt=F.x,Zt=F.y,$t=F.z):(xt=0,Zt=0,$t=0);let ye=Ct.convert(P.format),Wt=Ct.convert(P.type),vt;if(P.isData3DTexture)b.setTexture3D(P,0),vt=R.TEXTURE_3D;else if(P.isDataArrayTexture||P.isCompressedArrayTexture)b.setTexture2DArray(P,0),vt=R.TEXTURE_2D_ARRAY;else{console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: only supports THREE.DataTexture3D and THREE.DataTexture2DArray.");return}R.pixelStorei(R.UNPACK_FLIP_Y_WEBGL,P.flipY),R.pixelStorei(R.UNPACK_PREMULTIPLY_ALPHA_WEBGL,P.premultiplyAlpha),R.pixelStorei(R.UNPACK_ALIGNMENT,P.unpackAlignment);let le=R.getParameter(R.UNPACK_ROW_LENGTH),Xt=R.getParameter(R.UNPACK_IMAGE_HEIGHT),Pe=R.getParameter(R.UNPACK_SKIP_PIXELS),Fn=R.getParameter(R.UNPACK_SKIP_ROWS),Me=R.getParameter(R.UNPACK_SKIP_IMAGES);R.pixelStorei(R.UNPACK_ROW_LENGTH,te.width),R.pixelStorei(R.UNPACK_IMAGE_HEIGHT,te.height),R.pixelStorei(R.UNPACK_SKIP_PIXELS,gt),R.pixelStorei(R.UNPACK_SKIP_ROWS,wt),R.pixelStorei(R.UNPACK_SKIP_IMAGES,Et),v.isDataTexture||v.isData3DTexture?R.texSubImage3D(vt,I,xt,Zt,$t,tt,st,mt,ye,Wt,te.data):P.isCompressedArrayTexture?R.compressedTexSubImage3D(vt,I,xt,Zt,$t,tt,st,mt,ye,te.data):R.texSubImage3D(vt,I,xt,Zt,$t,tt,st,mt,ye,Wt,te),R.pixelStorei(R.UNPACK_ROW_LENGTH,le),R.pixelStorei(R.UNPACK_IMAGE_HEIGHT,Xt),R.pixelStorei(R.UNPACK_SKIP_PIXELS,Pe),R.pixelStorei(R.UNPACK_SKIP_ROWS,Fn),R.pixelStorei(R.UNPACK_SKIP_IMAGES,Me),I===0&&P.generateMipmaps&&R.generateMipmap(vt),Mt.unbindTexture()},this.initRenderTarget=function(v){St.get(v).__webglFramebuffer===void 0&&b.setupRenderTarget(v)},this.initTexture=function(v){v.isCubeTexture?b.setTextureCube(v,0):v.isData3DTexture?b.setTexture3D(v,0):v.isDataArrayTexture||v.isCompressedArrayTexture?b.setTexture2DArray(v,0):b.setTexture2D(v,0),Mt.unbindTexture()},this.resetState=function(){O=0,T=0,w=null,Mt.reset(),Jt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Qe}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=t===Nr?"display-p3":"srgb",e.unpackColorSpace=qt.workingColorSpace===I0?"display-p3":"srgb"}};var E0=class extends me{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Ve,this.environmentIntensity=1,this.environmentRotation=new Ve,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}};var Ci=class extends Un{constructor(t){super(),this.isMeshStandardMaterial=!0,this.defines={STANDARD:""},this.type="MeshStandardMaterial",this.color=new Ut(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ut(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=co,this.normalScale=new Vt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ve,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}};function e0(i,t,e){return!i||!e&&i.constructor===t?i:typeof t.BYTES_PER_ELEMENT=="number"?new t(i):Array.prototype.slice.call(i)}function A3(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}var ui=class{constructor(t,e,n,s){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,s=e[n],r=e[n-1];n:{t:{let a;e:{i:if(!(t<s)){for(let o=n+2;;){if(s===void 0){if(t<r)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=s,s=e[++n],t<s)break t}a=e.length;break e}if(!(t>=r)){let o=e[1];t<o&&(n=2,r=o);for(let c=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===c)break;if(s=r,r=e[--n-1],t>=r)break t}a=n,n=0;break e}break n}for(;n<a;){let o=n+a>>>1;t<e[o]?a=o:n=o+1}if(s=e[n],r=e[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,t,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=t*s;for(let a=0;a!==s;++a)e[a]=n[r+a];return e}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},mr=class extends ui{constructor(t,e,n,s){super(t,e,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Qr,endingEnd:Qr}}intervalChanged_(t,e,n){let s=this.parameterPositions,r=t-2,a=t+1,o=s[r],c=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case jr:r=t,o=2*e-n;break;case ta:r=s.length-2,o=e+s[r]-s[r+1];break;default:r=t,o=n}if(c===void 0)switch(this.getSettings_().endingEnd){case jr:a=t,c=2*n-e;break;case ta:a=1,c=n+s[1]-s[0];break;default:a=t-1,c=e}let l=(n-e)*.5,h=this.valueSize;this._weightPrev=l/(e-o),this._weightNext=l/(c-n),this._offsetPrev=r*h,this._offsetNext=a*h}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=t*o,l=c-o,h=this._offsetPrev,p=this._offsetNext,f=this._weightPrev,m=this._weightNext,x=(n-e)/(s-e),M=x*x,d=M*x,u=-f*d+2*f*M-f*x,A=(1+f)*d+(-1.5-2*f)*M+(-.5+f)*x+1,S=(-1-m)*d+(1.5+m)*M+.5*x,E=m*d-m*M;for(let O=0;O!==o;++O)r[O]=u*a[h+O]+A*a[l+O]+S*a[c+O]+E*a[p+O];return r}},gr=class extends ui{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=t*o,l=c-o,h=(n-e)/(s-e),p=1-h;for(let f=0;f!==o;++f)r[f]=a[l+f]*p+a[c+f]*h;return r}},_r=class extends ui{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t){return this.copySampleValue_(t-1)}},Be=class{constructor(t,e,n,s){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=e0(e,this.TimeBufferType),this.values=e0(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:e0(t.times,Array),values:e0(t.values,Array)};let s=t.getInterpolation();s!==t.DefaultInterpolation&&(n.interpolation=s)}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new _r(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new gr(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new mr(this.times,this.values,this.getValueSize(),t)}setInterpolation(t){let e;switch(t){case c0:e=this.InterpolantFactoryMethodDiscrete;break;case Qs:e=this.InterpolantFactoryMethodLinear;break;case B0:e=this.InterpolantFactoryMethodSmooth;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return c0;case this.InterpolantFactoryMethodLinear:return Qs;case this.InterpolantFactoryMethodSmooth:return B0}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]+=t}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]*=t}return this}trim(t,e){let n=this.times,s=n.length,r=0,a=s-1;for(;r!==s&&n[r]<t;)++r;for(;a!==-1&&n[a]>e;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,s=this.values,r=n.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),t=!1);let a=null;for(let o=0;o!==r;o++){let c=n[o];if(typeof c=="number"&&isNaN(c)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,o,c),t=!1;break}if(a!==null&&a>c){console.error("THREE.KeyframeTrack: Out of order keys.",this,o,c,a),t=!1;break}a=c}if(s!==void 0&&A3(s))for(let o=0,c=s.length;o!==c;++o){let l=s[o];if(isNaN(l)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,o,l),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===B0,r=t.length-1,a=1;for(let o=1;o<r;++o){let c=!1,l=t[o],h=t[o+1];if(l!==h&&(o!==1||l!==t[0]))if(s)c=!0;else{let p=o*n,f=p-n,m=p+n;for(let x=0;x!==n;++x){let M=e[p+x];if(M!==e[f+x]||M!==e[m+x]){c=!0;break}}}if(c){if(o!==a){t[a]=t[o];let p=o*n,f=a*n;for(let m=0;m!==n;++m)e[f+m]=e[p+m]}++a}}if(r>0){t[a]=t[r];for(let o=r*n,c=a*n,l=0;l!==n;++l)e[c+l]=e[o+l];++a}return a!==t.length?(this.times=t.slice(0,a),this.values=e.slice(0,a*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,s=new n(this.name,t,e);return s.createInterpolant=this.createInterpolant,s}};Be.prototype.TimeBufferType=Float32Array;Be.prototype.ValueBufferType=Float32Array;Be.prototype.DefaultInterpolation=Qs;var Dn=class extends Be{constructor(t,e,n){super(t,e,n)}};Dn.prototype.ValueTypeName="bool";Dn.prototype.ValueBufferType=Array;Dn.prototype.DefaultInterpolation=c0;Dn.prototype.InterpolantFactoryMethodLinear=void 0;Dn.prototype.InterpolantFactoryMethodSmooth=void 0;var xr=class extends Be{};xr.prototype.ValueTypeName="color";var vr=class extends Be{};vr.prototype.ValueTypeName="number";var yr=class extends ui{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=(n-e)/(s-e),l=t*o;for(let h=l+o;l!==h;l+=4)gn.slerpFlat(r,0,a,l-o,a,l,c);return r}},A0=class extends Be{InterpolantFactoryMethodLinear(t){return new yr(this.times,this.values,this.getValueSize(),t)}};A0.prototype.ValueTypeName="quaternion";A0.prototype.InterpolantFactoryMethodSmooth=void 0;var Nn=class extends Be{constructor(t,e,n){super(t,e,n)}};Nn.prototype.ValueTypeName="string";Nn.prototype.ValueBufferType=Array;Nn.prototype.DefaultInterpolation=c0;Nn.prototype.InterpolantFactoryMethodLinear=void 0;Nn.prototype.InterpolantFactoryMethodSmooth=void 0;var Mr=class extends Be{};Mr.prototype.ValueTypeName="vector";var Sr=class{constructor(t,e,n){let s=this,r=!1,a=0,o=0,c,l=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this.itemStart=function(h){o++,r===!1&&s.onStart!==void 0&&s.onStart(h,a,o),r=!0},this.itemEnd=function(h){a++,s.onProgress!==void 0&&s.onProgress(h,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return c?c(h):h},this.setURLModifier=function(h){return c=h,this},this.addHandler=function(h,p){return l.push(h,p),this},this.removeHandler=function(h){let p=l.indexOf(h);return p!==-1&&l.splice(p,2),this},this.getHandler=function(h){for(let p=0,f=l.length;p<f;p+=2){let m=l[p],x=l[p+1];if(m.global&&(m.lastIndex=0),m.test(h))return x}return null}}},T3=new Sr,br=class{constructor(t){this.manager=t!==void 0?t:T3,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(t,e){let n=this;return new Promise(function(s,r){n.load(t,s,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}};br.DEFAULT_MATERIAL_NAME="__DEFAULT";var T0=class extends me{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new Ut(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0&&(e.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(e.object.distance=this.distance),this.angle!==void 0&&(e.object.angle=this.angle),this.decay!==void 0&&(e.object.decay=this.decay),this.penumbra!==void 0&&(e.object.penumbra=this.penumbra),this.shadow!==void 0&&(e.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(e.object.target=this.target.uuid),e}},R0=class extends T0{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(me.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Ut(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}},ds=new jt,Xa=new N,qa=new N,wr=class{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Vt(512,512),this.map=null,this.mapPass=null,this.matrix=new jt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Ri,this._frameExtents=new Vt(1,1),this._viewportCount=1,this._viewports=[new ee(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera,n=this.matrix;Xa.setFromMatrixPosition(t.matrixWorld),e.position.copy(Xa),qa.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(qa),e.updateMatrixWorld(),ds.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(ds),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(ds)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return this.intensity!==1&&(t.intensity=this.intensity),this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}};var Er=class extends wr{constructor(){super(new hi(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Pi=class extends T0{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(me.DEFAULT_UP),this.updateMatrix(),this.target=new me,this.shadow=new Er}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}};var Br="\\[\\]\\.:\\/",R3=new RegExp("["+Br+"]","g"),zr="[^"+Br+"]",C3="[^"+Br.replace("\\.","")+"]",P3=/((?:WC+[\/:])*)/.source.replace("WC",zr),I3=/(WCOD+)?/.source.replace("WCOD",C3),L3=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",zr),U3=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",zr),D3=new RegExp("^"+P3+I3+L3+U3+"$"),N3=["material","materials","bones","map"],Ar=class{constructor(t,e,n){let s=n||Qt.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,s)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},Qt=class i{constructor(t,e,n){this.path=e,this.parsedPath=n||i.parseTrackName(e),this.node=i.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new i.Composite(t,e,n):new i(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(R3,"")}static parseTrackName(t){let e=D3.exec(t);if(e===null)throw new Error("PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);N3.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===e||o.uuid===e)return o;let c=n(o.children);if(c)return c}return null},s=n(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)t[e++]=n[s]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,s=e.propertyName,r=e.propertyIndex;if(t||(t=i.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let l=e.objectIndex;switch(n){case"materials":if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===l){l=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(l!==void 0){if(t[l]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[l]}}let a=t[s];if(a===void 0){let l=e.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+l+"."+s+" but it wasn't found.",t);return}let o=this.Versioning.None;this.targetObject=t,t.needsUpdate!==void 0?o=this.Versioning.NeedsUpdate:t.matrixWorldNeedsUpdate!==void 0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}c=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(c=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Qt.Composite=Ar;Qt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Qt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Qt.prototype.GetterByBindingType=[Qt.prototype._getValue_direct,Qt.prototype._getValue_array,Qt.prototype._getValue_arrayElement,Qt.prototype._getValue_toArray];Qt.prototype.SetterByBindingTypeAndVersioning=[[Qt.prototype._setValue_direct,Qt.prototype._setValue_direct_setNeedsUpdate,Qt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Qt.prototype._setValue_array,Qt.prototype._setValue_array_setNeedsUpdate,Qt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Qt.prototype._setValue_arrayElement,Qt.prototype._setValue_arrayElement_setNeedsUpdate,Qt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Qt.prototype._setValue_fromArray,Qt.prototype._setValue_fromArray_setNeedsUpdate,Qt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var k3=new Float32Array(1);var Ya=new jt,C0=class{constructor(t,e,n=0,s=1/0){this.ray=new g0(t,e),this.near=n,this.far=s,this.camera=null,this.layers=new Ai,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,(e.near+e.far)/(e.near-e.far)).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):console.error("THREE.Raycaster: Unsupported camera type: "+e.type)}setFromXRController(t){return Ya.identity().extractRotation(t.matrixWorld),this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Ya),this}intersectObject(t,e=!0,n=[]){return Tr(t,this,n,e),n.sort(Za),n}intersectObjects(t,e=!0,n=[]){for(let s=0,r=t.length;s<r;s++)Tr(t[s],this,n,e);return n.sort(Za),n}};function Za(i,t){return i.distance-t.distance}function Tr(i,t,e,n){let s=!0;if(i.layers.test(t.layers)&&i.raycast(t,e)===!1&&(s=!1),s===!0&&n===!0){let r=i.children;for(let a=0,o=r.length;a<o;a++)Tr(r[a],t,e,!0)}}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"169"}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="169");var yo={"3036":[[6600,400,4e3,6554,400,4230,6554,800,4230,6600,800,4e3,6424,400,4424,6424,800,4424,6230,400,4554,6230,800,4554,6e3,400,4600,6e3,800,4600,5770,400,4554,5770,800,4554,5576,400,4424,5576,800,4424,5446,400,4230,5446,800,4230,5400,400,4e3,5400,800,4e3,5446,400,3770,5446,800,3770,5576,400,3576,5576,800,3576,5770,400,3446,5770,800,3446,6e3,400,3400,6e3,800,3400,6230,400,3446,6230,800,3446,6424,400,3576,6424,800,3576,6554,400,3770,6554,800,3770,6800,400,4e3,6739,400,4306,6739,800,4306,6800,800,4e3,6566,400,4566,6566,800,4566,6306,400,4739,6306,800,4739,6e3,400,4800,6e3,800,4800,5694,400,4739,5694,800,4739,5434,400,4566,5434,800,4566,5261,400,4306,5261,800,4306,5200,400,4e3,5200,800,4e3,5261,400,3694,5261,800,3694,5434,400,3434,5434,800,3434,5694,400,3261,5694,800,3261,6e3,400,3200,6e3,800,3200,6306,400,3261,6306,800,3261,6566,400,3434,6566,800,3434,6739,400,3694,6739,800,3694,4600,400,4e3,4554,400,4230,4554,800,4230,4600,800,4e3,4424,400,4424,4424,800,4424,4230,400,4554,4230,800,4554,4e3,400,4600,4e3,800,4600,3770,400,4554,3770,800,4554,3576,400,4424,3576,800,4424,3446,400,4230,3446,800,4230,3400,400,4e3,3400,800,4e3,3446,400,3770,3446,800,3770,3576,400,3576,3576,800,3576,3770,400,3446,3770,800,3446,4e3,400,3400,4e3,800,3400,4230,400,3446,4230,800,3446,4424,400,3576,4424,800,3576,4554,400,3770,4554,800,3770,4800,400,4e3,4739,400,4306,4739,800,4306,4800,800,4e3,4566,400,4566,4566,800,4566,4306,400,4739,4306,800,4739,4e3,400,4800,4e3,800,4800,3694,400,4739,3694,800,4739,3434,400,4566,3434,800,4566,3261,400,4306,3261,800,4306,3200,400,4e3,3200,800,4e3,3261,400,3694,3261,800,3694,3434,400,3434,3434,800,3434,3694,400,3261,3694,800,3261,4e3,400,3200,4e3,800,3200,4306,400,3261,4306,800,3261,4566,400,3434,4566,800,3434,4739,400,3694,4739,800,3694,2600,400,4e3,2554,400,4230,2554,800,4230,2600,800,4e3,2424,400,4424,2424,800,4424,2230,400,4554,2230,800,4554,2e3,400,4600,2e3,800,4600,1770,400,4554,1770,800,4554,1576,400,4424,1576,800,4424,1446,400,4230,1446,800,4230,1400,400,4e3,1400,800,4e3,1446,400,3770,1446,800,3770,1576,400,3576,1576,800,3576,1770,400,3446,1770,800,3446,2e3,400,3400,2e3,800,3400,2230,400,3446,2230,800,3446,2424,400,3576,2424,800,3576,2554,400,3770,2554,800,3770,2800,400,4e3,2739,400,4306,2739,800,4306,2800,800,4e3,2566,400,4566,2566,800,4566,2306,400,4739,2306,800,4739,2e3,400,4800,2e3,800,4800,1694,400,4739,1694,800,4739,1434,400,4566,1434,800,4566,1261,400,4306,1261,800,4306,1200,400,4e3,1200,800,4e3,1261,400,3694,1261,800,3694,1434,400,3434,1434,800,3434,1694,400,3261,1694,800,3261,2e3,400,3200,2e3,800,3200,2306,400,3261,2306,800,3261,2566,400,3434,2566,800,3434,2739,400,3694,2739,800,3694,600,400,4e3,554,400,4230,554,800,4230,600,800,4e3,424,400,4424,424,800,4424,230,400,4554,230,800,4554,0,400,4600,0,800,4600,-230,400,4554,-230,800,4554,-424,400,4424,-424,800,4424,-554,400,4230,-554,800,4230,-600,400,4e3,-600,800,4e3,-554,400,3770,-554,800,3770,-424,400,3576,-424,800,3576,-230,400,3446,-230,800,3446,0,400,3400,0,800,3400,230,400,3446,230,800,3446,424,400,3576,424,800,3576,554,400,3770,554,800,3770,800,400,4e3,739,400,4306,739,800,4306,800,800,4e3,566,400,4566,566,800,4566,306,400,4739,306,800,4739,0,400,4800,0,800,4800,-306,400,4739,-306,800,4739,-566,400,4566,-566,800,4566,-739,400,4306,-739,800,4306,-800,400,4e3,-800,800,4e3,-739,400,3694,-739,800,3694,-566,400,3434,-566,800,3434,-306,400,3261,-306,800,3261,0,400,3200,0,800,3200,306,400,3261,306,800,3261,566,400,3434,566,800,3434,739,400,3694,739,800,3694,-1400,400,4e3,-1446,400,4230,-1446,800,4230,-1400,800,4e3,-1576,400,4424,-1576,800,4424,-1770,400,4554,-1770,800,4554,-2e3,400,4600,-2e3,800,4600,-2230,400,4554,-2230,800,4554,-2424,400,4424,-2424,800,4424,-2554,400,4230,-2554,800,4230,-2600,400,4e3,-2600,800,4e3,-2554,400,3770,-2554,800,3770,-2424,400,3576,-2424,800,3576,-2230,400,3446,-2230,800,3446,-2e3,400,3400,-2e3,800,3400,-1770,400,3446,-1770,800,3446,-1576,400,3576,-1576,800,3576,-1446,400,3770,-1446,800,3770,-1200,400,4e3,-1261,400,4306,-1261,800,4306,-1200,800,4e3,-1434,400,4566,-1434,800,4566,-1694,400,4739,-1694,800,4739,-2e3,400,4800,-2e3,800,4800,-2306,400,4739,-2306,800,4739,-2566,400,4566,-2566,800,4566,-2739,400,4306,-2739,800,4306,-2800,400,4e3,-2800,800,4e3,-2739,400,3694,-2739,800,3694,-2566,400,3434,-2566,800,3434,-2306,400,3261,-2306,800,3261,-2e3,400,3200,-2e3,800,3200,-1694,400,3261,-1694,800,3261,-1434,400,3434,-1434,800,3434,-1261,400,3694,-1261,800,3694,-3400,400,4e3,-3446,400,4230,-3446,800,4230,-3400,800,4e3,-3576,400,4424,-3576,800,4424,-3770,400,4554,-3770,800,4554,-4e3,400,4600,-4e3,800,4600,-4230,400,4554,-4230,800,4554,-4424,400,4424,-4424,800,4424,-4554,400,4230,-4554,800,4230,-4600,400,4e3,-4600,800,4e3,-4554,400,3770,-4554,800,3770,-4424,400,3576,-4424,800,3576,-4230,400,3446,-4230,800,3446,-4e3,400,3400,-4e3,800,3400,-3770,400,3446,-3770,800,3446,-3576,400,3576,-3576,800,3576,-3446,400,3770,-3446,800,3770,-3200,400,4e3,-3261,400,4306,-3261,800,4306,-3200,800,4e3,-3434,400,4566,-3434,800,4566,-3694,400,4739,-3694,800,4739,-4e3,400,4800,-4e3,800,4800,-4306,400,4739,-4306,800,4739,-4566,400,4566,-4566,800,4566,-4739,400,4306,-4739,800,4306,-4800,400,4e3,-4800,800,4e3,-4739,400,3694,-4739,800,3694,-4566,400,3434,-4566,800,3434,-4306,400,3261,-4306,800,3261,-4e3,400,3200,-4e3,800,3200,-3694,400,3261,-3694,800,3261,-3434,400,3434,-3434,800,3434,-3261,400,3694,-3261,800,3694,-5400,400,4e3,-5446,400,4230,-5446,800,4230,-5400,800,4e3,-5576,400,4424,-5576,800,4424,-5770,400,4554,-5770,800,4554,-6e3,400,4600,-6e3,800,4600,-6230,400,4554,-6230,800,4554,-6424,400,4424,-6424,800,4424,-6554,400,4230,-6554,800,4230,-6600,400,4e3,-6600,800,4e3,-6554,400,3770,-6554,800,3770,-6424,400,3576,-6424,800,3576,-6230,400,3446,-6230,800,3446,-6e3,400,3400,-6e3,800,3400,-5770,400,3446,-5770,800,3446,-5576,400,3576,-5576,800,3576,-5446,400,3770,-5446,800,3770,-5200,400,4e3,-5261,400,4306,-5261,800,4306,-5200,800,4e3,-5434,400,4566,-5434,800,4566,-5694,400,4739,-5694,800,4739,-6e3,400,4800,-6e3,800,4800,-6306,400,4739,-6306,800,4739,-6566,400,4566,-6566,800,4566,-6739,400,4306,-6739,800,4306,-6800,400,4e3,-6800,800,4e3,-6739,400,3694,-6739,800,3694,-6566,400,3434,-6566,800,3434,-6306,400,3261,-6306,800,3261,-6e3,400,3200,-6e3,800,3200,-5694,400,3261,-5694,800,3261,-5434,400,3434,-5434,800,3434,-5261,400,3694,-5261,800,3694,6600,400,2e3,6554,400,2230,6554,800,2230,6600,800,2e3,6424,400,2424,6424,800,2424,6230,400,2554,6230,800,2554,6e3,400,2600,6e3,800,2600,5770,400,2554,5770,800,2554,5576,400,2424,5576,800,2424,5446,400,2230,5446,800,2230,5400,400,2e3,5400,800,2e3,5446,400,1770,5446,800,1770,5576,400,1576,5576,800,1576,5770,400,1446,5770,800,1446,6e3,400,1400,6e3,800,1400,6230,400,1446,6230,800,1446,6424,400,1576,6424,800,1576,6554,400,1770,6554,800,1770,6800,400,2e3,6739,400,2306,6739,800,2306,6800,800,2e3,6566,400,2566,6566,800,2566,6306,400,2739,6306,800,2739,6e3,400,2800,6e3,800,2800,5694,400,2739,5694,800,2739,5434,400,2566,5434,800,2566,5261,400,2306,5261,800,2306,5200,400,2e3,5200,800,2e3,5261,400,1694,5261,800,1694,5434,400,1434,5434,800,1434,5694,400,1261,5694,800,1261,6e3,400,1200,6e3,800,1200,6306,400,1261,6306,800,1261,6566,400,1434,6566,800,1434,6739,400,1694,6739,800,1694,4600,400,2e3,4554,400,2230,4554,800,2230,4600,800,2e3,4424,400,2424,4424,800,2424,4230,400,2554,4230,800,2554,4e3,400,2600,4e3,800,2600,3770,400,2554,3770,800,2554,3576,400,2424,3576,800,2424,3446,400,2230,3446,800,2230,3400,400,2e3,3400,800,2e3,3446,400,1770,3446,800,1770,3576,400,1576,3576,800,1576,3770,400,1446,3770,800,1446,4e3,400,1400,4e3,800,1400,4230,400,1446,4230,800,1446,4424,400,1576,4424,800,1576,4554,400,1770,4554,800,1770,4800,400,2e3,4739,400,2306,4739,800,2306,4800,800,2e3,4566,400,2566,4566,800,2566,4306,400,2739,4306,800,2739,4e3,400,2800,4e3,800,2800,3694,400,2739,3694,800,2739,3434,400,2566,3434,800,2566,3261,400,2306,3261,800,2306,3200,400,2e3,3200,800,2e3,3261,400,1694,3261,800,1694,3434,400,1434,3434,800,1434,3694,400,1261,3694,800,1261,4e3,400,1200,4e3,800,1200,4306,400,1261,4306,800,1261,4566,400,1434,4566,800,1434,4739,400,1694,4739,800,1694,2600,400,2e3,2554,400,2230,2554,800,2230,2600,800,2e3,2424,400,2424,2424,800,2424,2230,400,2554,2230,800,2554,2e3,400,2600,2e3,800,2600,1770,400,2554,1770,800,2554,1576,400,2424,1576,800,2424,1446,400,2230,1446,800,2230,1400,400,2e3,1400,800,2e3,1446,400,1770,1446,800,1770,1576,400,1576,1576,800,1576,1770,400,1446,1770,800,1446,2e3,400,1400,2e3,800,1400,2230,400,1446,2230,800,1446,2424,400,1576,2424,800,1576,2554,400,1770,2554,800,1770,2800,400,2e3,2739,400,2306,2739,800,2306,2800,800,2e3,2566,400,2566,2566,800,2566,2306,400,2739,2306,800,2739,2e3,400,2800,2e3,800,2800,1694,400,2739,1694,800,2739,1434,400,2566,1434,800,2566,1261,400,2306,1261,800,2306,1200,400,2e3,1200,800,2e3,1261,400,1694,1261,800,1694,1434,400,1434,1434,800,1434,1694,400,1261,1694,800,1261,2e3,400,1200,2e3,800,1200,2306,400,1261,2306,800,1261,2566,400,1434,2566,800,1434,2739,400,1694,2739,800,1694,600,400,2e3,554,400,2230,554,800,2230,600,800,2e3,424,400,2424,424,800,2424,230,400,2554,230,800,2554,0,400,2600,0,800,2600,-230,400,2554,-230,800,2554,-424,400,2424,-424,800,2424,-554,400,2230,-554,800,2230,-600,400,2e3,-600,800,2e3,-554,400,1770,-554,800,1770,-424,400,1576,-424,800,1576,-230,400,1446,-230,800,1446,0,400,1400,0,800,1400,230,400,1446,230,800,1446,424,400,1576,424,800,1576,554,400,1770,554,800,1770,800,400,2e3,739,400,2306,739,800,2306,800,800,2e3,566,400,2566,566,800,2566,306,400,2739,306,800,2739,0,400,2800,0,800,2800,-306,400,2739,-306,800,2739,-566,400,2566,-566,800,2566,-739,400,2306,-739,800,2306,-800,400,2e3,-800,800,2e3,-739,400,1694,-739,800,1694,-566,400,1434,-566,800,1434,-306,400,1261,-306,800,1261,0,400,1200,0,800,1200,306,400,1261,306,800,1261,566,400,1434,566,800,1434,739,400,1694,739,800,1694,-1400,400,2e3,-1446,400,2230,-1446,800,2230,-1400,800,2e3,-1576,400,2424,-1576,800,2424,-1770,400,2554,-1770,800,2554,-2e3,400,2600,-2e3,800,2600,-2230,400,2554,-2230,800,2554,-2424,400,2424,-2424,800,2424,-2554,400,2230,-2554,800,2230,-2600,400,2e3,-2600,800,2e3,-2554,400,1770,-2554,800,1770,-2424,400,1576,-2424,800,1576,-2230,400,1446,-2230,800,1446,-2e3,400,1400,-2e3,800,1400,-1770,400,1446,-1770,800,1446,-1576,400,1576,-1576,800,1576,-1446,400,1770,-1446,800,1770,-1200,400,2e3,-1261,400,2306,-1261,800,2306,-1200,800,2e3,-1434,400,2566,-1434,800,2566,-1694,400,2739,-1694,800,2739,-2e3,400,2800,-2e3,800,2800,-2306,400,2739,-2306,800,2739,-2566,400,2566,-2566,800,2566,-2739,400,2306,-2739,800,2306,-2800,400,2e3,-2800,800,2e3,-2739,400,1694,-2739,800,1694,-2566,400,1434,-2566,800,1434,-2306,400,1261,-2306,800,1261,-2e3,400,1200,-2e3,800,1200,-1694,400,1261,-1694,800,1261,-1434,400,1434,-1434,800,1434,-1261,400,1694,-1261,800,1694,-3400,400,2e3,-3446,400,2230,-3446,800,2230,-3400,800,2e3,-3576,400,2424,-3576,800,2424,-3770,400,2554,-3770,800,2554,-4e3,400,2600,-4e3,800,2600,-4230,400,2554,-4230,800,2554,-4424,400,2424,-4424,800,2424,-4554,400,2230,-4554,800,2230,-4600,400,2e3,-4600,800,2e3,-4554,400,1770,-4554,800,1770,-4424,400,1576,-4424,800,1576,-4230,400,1446,-4230,800,1446,-4e3,400,1400,-4e3,800,1400,-3770,400,1446,-3770,800,1446,-3576,400,1576,-3576,800,1576,-3446,400,1770,-3446,800,1770,-3200,400,2e3,-3261,400,2306,-3261,800,2306,-3200,800,2e3,-3434,400,2566,-3434,800,2566,-3694,400,2739,-3694,800,2739,-4e3,400,2800,-4e3,800,2800,-4306,400,2739,-4306,800,2739,-4566,400,2566,-4566,800,2566,-4739,400,2306,-4739,800,2306,-4800,400,2e3,-4800,800,2e3,-4739,400,1694,-4739,800,1694,-4566,400,1434,-4566,800,1434,-4306,400,1261,-4306,800,1261,-4e3,400,1200,-4e3,800,1200,-3694,400,1261,-3694,800,1261,-3434,400,1434,-3434,800,1434,-3261,400,1694,-3261,800,1694,-5400,400,2e3,-5446,400,2230,-5446,800,2230,-5400,800,2e3,-5576,400,2424,-5576,800,2424,-5770,400,2554,-5770,800,2554,-6e3,400,2600,-6e3,800,2600,-6230,400,2554,-6230,800,2554,-6424,400,2424,-6424,800,2424,-6554,400,2230,-6554,800,2230,-6600,400,2e3,-6600,800,2e3,-6554,400,1770,-6554,800,1770,-6424,400,1576,-6424,800,1576,-6230,400,1446,-6230,800,1446,-6e3,400,1400,-6e3,800,1400,-5770,400,1446,-5770,800,1446,-5576,400,1576,-5576,800,1576,-5446,400,1770,-5446,800,1770,-5200,400,2e3,-5261,400,2306,-5261,800,2306,-5200,800,2e3,-5434,400,2566,-5434,800,2566,-5694,400,2739,-5694,800,2739,-6e3,400,2800,-6e3,800,2800,-6306,400,2739,-6306,800,2739,-6566,400,2566,-6566,800,2566,-6739,400,2306,-6739,800,2306,-6800,400,2e3,-6800,800,2e3,-6739,400,1694,-6739,800,1694,-6566,400,1434,-6566,800,1434,-6306,400,1261,-6306,800,1261,-6e3,400,1200,-6e3,800,1200,-5694,400,1261,-5694,800,1261,-5434,400,1434,-5434,800,1434,-5261,400,1694,-5261,800,1694,6600,400,0,6554,400,230,6554,800,230,6600,800,0,6424,400,424,6424,800,424,6230,400,554,6230,800,554,6e3,400,600,6e3,800,600,5770,400,554,5770,800,554,5576,400,424,5576,800,424,5446,400,230,5446,800,230,5400,400,0,5400,800,0,5446,400,-230,5446,800,-230,5576,400,-424,5576,800,-424,5770,400,-554,5770,800,-554,6e3,400,-600,6e3,800,-600,6230,400,-554,6230,800,-554,6424,400,-424,6424,800,-424,6554,400,-230,6554,800,-230,6800,400,0,6739,400,306,6739,800,306,6800,800,0,6566,400,566,6566,800,566,6306,400,739,6306,800,739,6e3,400,800,6e3,800,800,5694,400,739,5694,800,739,5434,400,566,5434,800,566,5261,400,306,5261,800,306,5200,400,0,5200,800,0,5261,400,-306,5261,800,-306,5434,400,-566,5434,800,-566,5694,400,-739,5694,800,-739,6e3,400,-800,6e3,800,-800,6306,400,-739,6306,800,-739,6566,400,-566,6566,800,-566,6739,400,-306,6739,800,-306,4600,400,0,4554,400,230,4554,800,230,4600,800,0,4424,400,424,4424,800,424,4230,400,554,4230,800,554,4e3,400,600,4e3,800,600,3770,400,554,3770,800,554,3576,400,424,3576,800,424,3446,400,230,3446,800,230,3400,400,0,3400,800,0,3446,400,-230,3446,800,-230,3576,400,-424,3576,800,-424,3770,400,-554,3770,800,-554,4e3,400,-600,4e3,800,-600,4230,400,-554,4230,800,-554,4424,400,-424,4424,800,-424,4554,400,-230,4554,800,-230,4800,400,0,4739,400,306,4739,800,306,4800,800,0,4566,400,566,4566,800,566,4306,400,739,4306,800,739,4e3,400,800,4e3,800,800,3694,400,739,3694,800,739,3434,400,566,3434,800,566,3261,400,306,3261,800,306,3200,400,0,3200,800,0,3261,400,-306,3261,800,-306,3434,400,-566,3434,800,-566,3694,400,-739,3694,800,-739,4e3,400,-800,4e3,800,-800,4306,400,-739,4306,800,-739,4566,400,-566,4566,800,-566,4739,400,-306,4739,800,-306,2600,400,0,2554,400,230,2554,800,230,2600,800,0,2424,400,424,2424,800,424,2230,400,554,2230,800,554,2e3,400,600,2e3,800,600,1770,400,554,1770,800,554,1576,400,424,1576,800,424,1446,400,230,1446,800,230,1400,400,0,1400,800,0,1446,400,-230,1446,800,-230,1576,400,-424,1576,800,-424,1770,400,-554,1770,800,-554,2e3,400,-600,2e3,800,-600,2230,400,-554,2230,800,-554,2424,400,-424,2424,800,-424,2554,400,-230,2554,800,-230,2800,400,0,2739,400,306,2739,800,306,2800,800,0,2566,400,566,2566,800,566,2306,400,739,2306,800,739,2e3,400,800,2e3,800,800,1694,400,739,1694,800,739,1434,400,566,1434,800,566,1261,400,306,1261,800,306,1200,400,0,1200,800,0,1261,400,-306,1261,800,-306,1434,400,-566,1434,800,-566,1694,400,-739,1694,800,-739,2e3,400,-800,2e3,800,-800,2306,400,-739,2306,800,-739,2566,400,-566,2566,800,-566,2739,400,-306,2739,800,-306,600,400,0,554,400,230,554,800,230,600,800,0,424,400,424,424,800,424,230,400,554,230,800,554,0,400,600,0,800,600,-230,400,554,-230,800,554,-424,400,424,-424,800,424,-554,400,230,-554,800,230,-600,400,0,-600,800,0,-554,400,-230,-554,800,-230,-424,400,-424,-424,800,-424,-230,400,-554,-230,800,-554,0,400,-600,0,800,-600,230,400,-554,230,800,-554,424,400,-424,424,800,-424,554,400,-230,554,800,-230,800,400,0,739,400,306,739,800,306,800,800,0,566,400,566,566,800,566,306,400,739,306,800,739,0,400,800,0,800,800,-306,400,739,-306,800,739,-566,400,566,-566,800,566,-739,400,306,-739,800,306,-800,400,0,-800,800,0,-739,400,-306,-739,800,-306,-566,400,-566,-566,800,-566,-306,400,-739,-306,800,-739,0,400,-800,0,800,-800,306,400,-739,306,800,-739,566,400,-566,566,800,-566,739,400,-306,739,800,-306,-1400,400,0,-1446,400,230,-1446,800,230,-1400,800,0,-1576,400,424,-1576,800,424,-1770,400,554,-1770,800,554,-2e3,400,600,-2e3,800,600,-2230,400,554,-2230,800,554,-2424,400,424,-2424,800,424,-2554,400,230,-2554,800,230,-2600,400,0,-2600,800,0,-2554,400,-230,-2554,800,-230,-2424,400,-424,-2424,800,-424,-2230,400,-554,-2230,800,-554,-2e3,400,-600,-2e3,800,-600,-1770,400,-554,-1770,800,-554,-1576,400,-424,-1576,800,-424,-1446,400,-230,-1446,800,-230,-1200,400,0,-1261,400,306,-1261,800,306,-1200,800,0,-1434,400,566,-1434,800,566,-1694,400,739,-1694,800,739,-2e3,400,800,-2e3,800,800,-2306,400,739,-2306,800,739,-2566,400,566,-2566,800,566,-2739,400,306,-2739,800,306,-2800,400,0,-2800,800,0,-2739,400,-306,-2739,800,-306,-2566,400,-566,-2566,800,-566,-2306,400,-739,-2306,800,-739,-2e3,400,-800,-2e3,800,-800,-1694,400,-739,-1694,800,-739,-1434,400,-566,-1434,800,-566,-1261,400,-306,-1261,800,-306,-3400,400,0,-3446,400,230,-3446,800,230,-3400,800,0,-3576,400,424,-3576,800,424,-3770,400,554,-3770,800,554,-4e3,400,600,-4e3,800,600,-4230,400,554,-4230,800,554,-4424,400,424,-4424,800,424,-4554,400,230,-4554,800,230,-4600,400,0,-4600,800,0,-4554,400,-230,-4554,800,-230,-4424,400,-424,-4424,800,-424,-4230,400,-554,-4230,800,-554,-4e3,400,-600,-4e3,800,-600,-3770,400,-554,-3770,800,-554,-3576,400,-424,-3576,800,-424,-3446,400,-230,-3446,800,-230,-3200,400,0,-3261,400,306,-3261,800,306,-3200,800,0,-3434,400,566,-3434,800,566,-3694,400,739,-3694,800,739,-4e3,400,800,-4e3,800,800,-4306,400,739,-4306,800,739,-4566,400,566,-4566,800,566,-4739,400,306,-4739,800,306,-4800,400,0,-4800,800,0,-4739,400,-306,-4739,800,-306,-4566,400,-566,-4566,800,-566,-4306,400,-739,-4306,800,-739,-4e3,400,-800,-4e3,800,-800,-3694,400,-739,-3694,800,-739,-3434,400,-566,-3434,800,-566,-3261,400,-306,-3261,800,-306,-5400,400,0,-5446,400,230,-5446,800,230,-5400,800,0,-5576,400,424,-5576,800,424,-5770,400,554,-5770,800,554,-6e3,400,600,-6e3,800,600,-6230,400,554,-6230,800,554,-6424,400,424,-6424,800,424,-6554,400,230,-6554,800,230,-6600,400,0,-6600,800,0,-6554,400,-230,-6554,800,-230,-6424,400,-424,-6424,800,-424,-6230,400,-554,-6230,800,-554,-6e3,400,-600,-6e3,800,-600,-5770,400,-554,-5770,800,-554,-5576,400,-424,-5576,800,-424,-5446,400,-230,-5446,800,-230,-5200,400,0,-5261,400,306,-5261,800,306,-5200,800,0,-5434,400,566,-5434,800,566,-5694,400,739,-5694,800,739,-6e3,400,800,-6e3,800,800,-6306,400,739,-6306,800,739,-6566,400,566,-6566,800,566,-6739,400,306,-6739,800,306,-6800,400,0,-6800,800,0,-6739,400,-306,-6739,800,-306,-6566,400,-566,-6566,800,-566,-6306,400,-739,-6306,800,-739,-6e3,400,-800,-6e3,800,-800,-5694,400,-739,-5694,800,-739,-5434,400,-566,-5434,800,-566,-5261,400,-306,-5261,800,-306,6600,400,-2e3,6554,400,-1770,6554,800,-1770,6600,800,-2e3,6424,400,-1576,6424,800,-1576,6230,400,-1446,6230,800,-1446,6e3,400,-1400,6e3,800,-1400,5770,400,-1446,5770,800,-1446,5576,400,-1576,5576,800,-1576,5446,400,-1770,5446,800,-1770,5400,400,-2e3,5400,800,-2e3,5446,400,-2230,5446,800,-2230,5576,400,-2424,5576,800,-2424,5770,400,-2554,5770,800,-2554,6e3,400,-2600,6e3,800,-2600,6230,400,-2554,6230,800,-2554,6424,400,-2424,6424,800,-2424,6554,400,-2230,6554,800,-2230,6800,400,-2e3,6739,400,-1694,6739,800,-1694,6800,800,-2e3,6566,400,-1434,6566,800,-1434,6306,400,-1261,6306,800,-1261,6e3,400,-1200,6e3,800,-1200,5694,400,-1261,5694,800,-1261,5434,400,-1434,5434,800,-1434,5261,400,-1694,5261,800,-1694,5200,400,-2e3,5200,800,-2e3,5261,400,-2306,5261,800,-2306,5434,400,-2566,5434,800,-2566,5694,400,-2739,5694,800,-2739,6e3,400,-2800,6e3,800,-2800,6306,400,-2739,6306,800,-2739,6566,400,-2566,6566,800,-2566,6739,400,-2306,6739,800,-2306,4600,400,-2e3,4554,400,-1770,4554,800,-1770,4600,800,-2e3,4424,400,-1576,4424,800,-1576,4230,400,-1446,4230,800,-1446,4e3,400,-1400,4e3,800,-1400,3770,400,-1446,3770,800,-1446,3576,400,-1576,3576,800,-1576,3446,400,-1770,3446,800,-1770,3400,400,-2e3,3400,800,-2e3,3446,400,-2230,3446,800,-2230,3576,400,-2424,3576,800,-2424,3770,400,-2554,3770,800,-2554,4e3,400,-2600,4e3,800,-2600,4230,400,-2554,4230,800,-2554,4424,400,-2424,4424,800,-2424,4554,400,-2230,4554,800,-2230,4800,400,-2e3,4739,400,-1694,4739,800,-1694,4800,800,-2e3,4566,400,-1434,4566,800,-1434,4306,400,-1261,4306,800,-1261,4e3,400,-1200,4e3,800,-1200,3694,400,-1261,3694,800,-1261,3434,400,-1434,3434,800,-1434,3261,400,-1694,3261,800,-1694,3200,400,-2e3,3200,800,-2e3,3261,400,-2306,3261,800,-2306,3434,400,-2566,3434,800,-2566,3694,400,-2739,3694,800,-2739,4e3,400,-2800,4e3,800,-2800,4306,400,-2739,4306,800,-2739,4566,400,-2566,4566,800,-2566,4739,400,-2306,4739,800,-2306,2600,400,-2e3,2554,400,-1770,2554,800,-1770,2600,800,-2e3,2424,400,-1576,2424,800,-1576,2230,400,-1446,2230,800,-1446,2e3,400,-1400,2e3,800,-1400,1770,400,-1446,1770,800,-1446,1576,400,-1576,1576,800,-1576,1446,400,-1770,1446,800,-1770,1400,400,-2e3,1400,800,-2e3,1446,400,-2230,1446,800,-2230,1576,400,-2424,1576,800,-2424,1770,400,-2554,1770,800,-2554,2e3,400,-2600,2e3,800,-2600,2230,400,-2554,2230,800,-2554,2424,400,-2424,2424,800,-2424,2554,400,-2230,2554,800,-2230,2800,400,-2e3,2739,400,-1694,2739,800,-1694,2800,800,-2e3,2566,400,-1434,2566,800,-1434,2306,400,-1261,2306,800,-1261,2e3,400,-1200,2e3,800,-1200,1694,400,-1261,1694,800,-1261,1434,400,-1434,1434,800,-1434,1261,400,-1694,1261,800,-1694,1200,400,-2e3,1200,800,-2e3,1261,400,-2306,1261,800,-2306,1434,400,-2566,1434,800,-2566,1694,400,-2739,1694,800,-2739,2e3,400,-2800,2e3,800,-2800,2306,400,-2739,2306,800,-2739,2566,400,-2566,2566,800,-2566,2739,400,-2306,2739,800,-2306,600,400,-2e3,554,400,-1770,554,800,-1770,600,800,-2e3,424,400,-1576,424,800,-1576,230,400,-1446,230,800,-1446,0,400,-1400,0,800,-1400,-230,400,-1446,-230,800,-1446,-424,400,-1576,-424,800,-1576,-554,400,-1770,-554,800,-1770,-600,400,-2e3,-600,800,-2e3,-554,400,-2230,-554,800,-2230,-424,400,-2424,-424,800,-2424,-230,400,-2554,-230,800,-2554,0,400,-2600,0,800,-2600,230,400,-2554,230,800,-2554,424,400,-2424,424,800,-2424,554,400,-2230,554,800,-2230,800,400,-2e3,739,400,-1694,739,800,-1694,800,800,-2e3,566,400,-1434,566,800,-1434,306,400,-1261,306,800,-1261,0,400,-1200,0,800,-1200,-306,400,-1261,-306,800,-1261,-566,400,-1434,-566,800,-1434,-739,400,-1694,-739,800,-1694,-800,400,-2e3,-800,800,-2e3,-739,400,-2306,-739,800,-2306,-566,400,-2566,-566,800,-2566,-306,400,-2739,-306,800,-2739,0,400,-2800,0,800,-2800,306,400,-2739,306,800,-2739,566,400,-2566,566,800,-2566,739,400,-2306,739,800,-2306,-1400,400,-2e3,-1446,400,-1770,-1446,800,-1770,-1400,800,-2e3,-1576,400,-1576,-1576,800,-1576,-1770,400,-1446,-1770,800,-1446,-2e3,400,-1400,-2e3,800,-1400,-2230,400,-1446,-2230,800,-1446,-2424,400,-1576,-2424,800,-1576,-2554,400,-1770,-2554,800,-1770,-2600,400,-2e3,-2600,800,-2e3,-2554,400,-2230,-2554,800,-2230,-2424,400,-2424,-2424,800,-2424,-2230,400,-2554,-2230,800,-2554,-2e3,400,-2600,-2e3,800,-2600,-1770,400,-2554,-1770,800,-2554,-1576,400,-2424,-1576,800,-2424,-1446,400,-2230,-1446,800,-2230,-1200,400,-2e3,-1261,400,-1694,-1261,800,-1694,-1200,800,-2e3,-1434,400,-1434,-1434,800,-1434,-1694,400,-1261,-1694,800,-1261,-2e3,400,-1200,-2e3,800,-1200,-2306,400,-1261,-2306,800,-1261,-2566,400,-1434,-2566,800,-1434,-2739,400,-1694,-2739,800,-1694,-2800,400,-2e3,-2800,800,-2e3,-2739,400,-2306,-2739,800,-2306,-2566,400,-2566,-2566,800,-2566,-2306,400,-2739,-2306,800,-2739,-2e3,400,-2800,-2e3,800,-2800,-1694,400,-2739,-1694,800,-2739,-1434,400,-2566,-1434,800,-2566,-1261,400,-2306,-1261,800,-2306,-3400,400,-2e3,-3446,400,-1770,-3446,800,-1770,-3400,800,-2e3,-3576,400,-1576,-3576,800,-1576,-3770,400,-1446,-3770,800,-1446,-4e3,400,-1400,-4e3,800,-1400,-4230,400,-1446,-4230,800,-1446,-4424,400,-1576,-4424,800,-1576,-4554,400,-1770,-4554,800,-1770,-4600,400,-2e3,-4600,800,-2e3,-4554,400,-2230,-4554,800,-2230,-4424,400,-2424,-4424,800,-2424,-4230,400,-2554,-4230,800,-2554,-4e3,400,-2600,-4e3,800,-2600,-3770,400,-2554,-3770,800,-2554,-3576,400,-2424,-3576,800,-2424,-3446,400,-2230,-3446,800,-2230,-3200,400,-2e3,-3261,400,-1694,-3261,800,-1694,-3200,800,-2e3,-3434,400,-1434,-3434,800,-1434,-3694,400,-1261,-3694,800,-1261,-4e3,400,-1200,-4e3,800,-1200,-4306,400,-1261,-4306,800,-1261,-4566,400,-1434,-4566,800,-1434,-4739,400,-1694,-4739,800,-1694,-4800,400,-2e3,-4800,800,-2e3,-4739,400,-2306,-4739,800,-2306,-4566,400,-2566,-4566,800,-2566,-4306,400,-2739,-4306,800,-2739,-4e3,400,-2800,-4e3,800,-2800,-3694,400,-2739,-3694,800,-2739,-3434,400,-2566,-3434,800,-2566,-3261,400,-2306,-3261,800,-2306,-5400,400,-2e3,-5446,400,-1770,-5446,800,-1770,-5400,800,-2e3,-5576,400,-1576,-5576,800,-1576,-5770,400,-1446,-5770,800,-1446,-6e3,400,-1400,-6e3,800,-1400,-6230,400,-1446,-6230,800,-1446,-6424,400,-1576,-6424,800,-1576,-6554,400,-1770,-6554,800,-1770,-6600,400,-2e3,-6600,800,-2e3,-6554,400,-2230,-6554,800,-2230,-6424,400,-2424,-6424,800,-2424,-6230,400,-2554,-6230,800,-2554,-6e3,400,-2600,-6e3,800,-2600,-5770,400,-2554,-5770,800,-2554,-5576,400,-2424,-5576,800,-2424,-5446,400,-2230,-5446,800,-2230,-5200,400,-2e3,-5261,400,-1694,-5261,800,-1694,-5200,800,-2e3,-5434,400,-1434,-5434,800,-1434,-5694,400,-1261,-5694,800,-1261,-6e3,400,-1200,-6e3,800,-1200,-6306,400,-1261,-6306,800,-1261,-6566,400,-1434,-6566,800,-1434,-6739,400,-1694,-6739,800,-1694,-6800,400,-2e3,-6800,800,-2e3,-6739,400,-2306,-6739,800,-2306,-6566,400,-2566,-6566,800,-2566,-6306,400,-2739,-6306,800,-2739,-6e3,400,-2800,-6e3,800,-2800,-5694,400,-2739,-5694,800,-2739,-5434,400,-2566,-5434,800,-2566,-5261,400,-2306,-5261,800,-2306,6600,400,-4e3,6554,400,-3770,6554,800,-3770,6600,800,-4e3,6424,400,-3576,6424,800,-3576,6230,400,-3446,6230,800,-3446,6e3,400,-3400,6e3,800,-3400,5770,400,-3446,5770,800,-3446,5576,400,-3576,5576,800,-3576,5446,400,-3770,5446,800,-3770,5400,400,-4e3,5400,800,-4e3,5446,400,-4230,5446,800,-4230,5576,400,-4424,5576,800,-4424,5770,400,-4554,5770,800,-4554,6e3,400,-4600,6e3,800,-4600,6230,400,-4554,6230,800,-4554,6424,400,-4424,6424,800,-4424,6554,400,-4230,6554,800,-4230,6800,400,-4e3,6739,400,-3694,6739,800,-3694,6800,800,-4e3,6566,400,-3434,6566,800,-3434,6306,400,-3261,6306,800,-3261,6e3,400,-3200,6e3,800,-3200,5694,400,-3261,5694,800,-3261,5434,400,-3434,5434,800,-3434,5261,400,-3694,5261,800,-3694,5200,400,-4e3,5200,800,-4e3,5261,400,-4306,5261,800,-4306,5434,400,-4566,5434,800,-4566,5694,400,-4739,5694,800,-4739,6e3,400,-4800,6e3,800,-4800,6306,400,-4739,6306,800,-4739,6566,400,-4566,6566,800,-4566,6739,400,-4306,6739,800,-4306,4600,400,-4e3,4554,400,-3770,4554,800,-3770,4600,800,-4e3,4424,400,-3576,4424,800,-3576,4230,400,-3446,4230,800,-3446,4e3,400,-3400,4e3,800,-3400,3770,400,-3446,3770,800,-3446,3576,400,-3576,3576,800,-3576,3446,400,-3770,3446,800,-3770,3400,400,-4e3,3400,800,-4e3,3446,400,-4230,3446,800,-4230,3576,400,-4424,3576,800,-4424,3770,400,-4554,3770,800,-4554,4e3,400,-4600,4e3,800,-4600,4230,400,-4554,4230,800,-4554,4424,400,-4424,4424,800,-4424,4554,400,-4230,4554,800,-4230,4800,400,-4e3,4739,400,-3694,4739,800,-3694,4800,800,-4e3,4566,400,-3434,4566,800,-3434,4306,400,-3261,4306,800,-3261,4e3,400,-3200,4e3,800,-3200,3694,400,-3261,3694,800,-3261,3434,400,-3434,3434,800,-3434,3261,400,-3694,3261,800,-3694,3200,400,-4e3,3200,800,-4e3,3261,400,-4306,3261,800,-4306,3434,400,-4566,3434,800,-4566,3694,400,-4739,3694,800,-4739,4e3,400,-4800,4e3,800,-4800,4306,400,-4739,4306,800,-4739,4566,400,-4566,4566,800,-4566,4739,400,-4306,4739,800,-4306,2600,400,-4e3,2554,400,-3770,2554,800,-3770,2600,800,-4e3,2424,400,-3576,2424,800,-3576,2230,400,-3446,2230,800,-3446,2e3,400,-3400,2e3,800,-3400,1770,400,-3446,1770,800,-3446,1576,400,-3576,1576,800,-3576,1446,400,-3770,1446,800,-3770,1400,400,-4e3,1400,800,-4e3,1446,400,-4230,1446,800,-4230,1576,400,-4424,1576,800,-4424,1770,400,-4554,1770,800,-4554,2e3,400,-4600,2e3,800,-4600,2230,400,-4554,2230,800,-4554,2424,400,-4424,2424,800,-4424,2554,400,-4230,2554,800,-4230,2800,400,-4e3,2739,400,-3694,2739,800,-3694,2800,800,-4e3,2566,400,-3434,2566,800,-3434,2306,400,-3261,2306,800,-3261,2e3,400,-3200,2e3,800,-3200,1694,400,-3261,1694,800,-3261,1434,400,-3434,1434,800,-3434,1261,400,-3694,1261,800,-3694,1200,400,-4e3,1200,800,-4e3,1261,400,-4306,1261,800,-4306,1434,400,-4566,1434,800,-4566,1694,400,-4739,1694,800,-4739,2e3,400,-4800,2e3,800,-4800,2306,400,-4739,2306,800,-4739,2566,400,-4566,2566,800,-4566,2739,400,-4306,2739,800,-4306,600,400,-4e3,554,400,-3770,554,800,-3770,600,800,-4e3,424,400,-3576,424,800,-3576,230,400,-3446,230,800,-3446,0,400,-3400,0,800,-3400,-230,400,-3446,-230,800,-3446,-424,400,-3576,-424,800,-3576,-554,400,-3770,-554,800,-3770,-600,400,-4e3,-600,800,-4e3,-554,400,-4230,-554,800,-4230,-424,400,-4424,-424,800,-4424,-230,400,-4554,-230,800,-4554,0,400,-4600,0,800,-4600,230,400,-4554,230,800,-4554,424,400,-4424,424,800,-4424,554,400,-4230,554,800,-4230,800,400,-4e3,739,400,-3694,739,800,-3694,800,800,-4e3,566,400,-3434,566,800,-3434,306,400,-3261,306,800,-3261,0,400,-3200,0,800,-3200,-306,400,-3261,-306,800,-3261,-566,400,-3434,-566,800,-3434,-739,400,-3694,-739,800,-3694,-800,400,-4e3,-800,800,-4e3,-739,400,-4306,-739,800,-4306,-566,400,-4566,-566,800,-4566,-306,400,-4739,-306,800,-4739,0,400,-4800,0,800,-4800,306,400,-4739,306,800,-4739,566,400,-4566,566,800,-4566,739,400,-4306,739,800,-4306,-1400,400,-4e3,-1446,400,-3770,-1446,800,-3770,-1400,800,-4e3,-1576,400,-3576,-1576,800,-3576,-1770,400,-3446,-1770,800,-3446,-2e3,400,-3400,-2e3,800,-3400,-2230,400,-3446,-2230,800,-3446,-2424,400,-3576,-2424,800,-3576,-2554,400,-3770,-2554,800,-3770,-2600,400,-4e3,-2600,800,-4e3,-2554,400,-4230,-2554,800,-4230,-2424,400,-4424,-2424,800,-4424,-2230,400,-4554,-2230,800,-4554,-2e3,400,-4600,-2e3,800,-4600,-1770,400,-4554,-1770,800,-4554,-1576,400,-4424,-1576,800,-4424,-1446,400,-4230,-1446,800,-4230,-1200,400,-4e3,-1261,400,-3694,-1261,800,-3694,-1200,800,-4e3,-1434,400,-3434,-1434,800,-3434,-1694,400,-3261,-1694,800,-3261,-2e3,400,-3200,-2e3,800,-3200,-2306,400,-3261,-2306,800,-3261,-2566,400,-3434,-2566,800,-3434,-2739,400,-3694,-2739,800,-3694,-2800,400,-4e3,-2800,800,-4e3,-2739,400,-4306,-2739,800,-4306,-2566,400,-4566,-2566,800,-4566,-2306,400,-4739,-2306,800,-4739,-2e3,400,-4800,-2e3,800,-4800,-1694,400,-4739,-1694,800,-4739,-1434,400,-4566,-1434,800,-4566,-1261,400,-4306,-1261,800,-4306,-3400,400,-4e3,-3446,400,-3770,-3446,800,-3770,-3400,800,-4e3,-3576,400,-3576,-3576,800,-3576,-3770,400,-3446,-3770,800,-3446,-4e3,400,-3400,-4e3,800,-3400,-4230,400,-3446,-4230,800,-3446,-4424,400,-3576,-4424,800,-3576,-4554,400,-3770,-4554,800,-3770,-4600,400,-4e3,-4600,800,-4e3,-4554,400,-4230,-4554,800,-4230,-4424,400,-4424,-4424,800,-4424,-4230,400,-4554,-4230,800,-4554,-4e3,400,-4600,-4e3,800,-4600,-3770,400,-4554,-3770,800,-4554,-3576,400,-4424,-3576,800,-4424,-3446,400,-4230,-3446,800,-4230,-3200,400,-4e3,-3261,400,-3694,-3261,800,-3694,-3200,800,-4e3,-3434,400,-3434,-3434,800,-3434,-3694,400,-3261,-3694,800,-3261,-4e3,400,-3200,-4e3,800,-3200,-4306,400,-3261,-4306,800,-3261,-4566,400,-3434,-4566,800,-3434,-4739,400,-3694,-4739,800,-3694,-4800,400,-4e3,-4800,800,-4e3,-4739,400,-4306,-4739,800,-4306,-4566,400,-4566,-4566,800,-4566,-4306,400,-4739,-4306,800,-4739,-4e3,400,-4800,-4e3,800,-4800,-3694,400,-4739,-3694,800,-4739,-3434,400,-4566,-3434,800,-4566,-3261,400,-4306,-3261,800,-4306,-5400,400,-4e3,-5446,400,-3770,-5446,800,-3770,-5400,800,-4e3,-5576,400,-3576,-5576,800,-3576,-5770,400,-3446,-5770,800,-3446,-6e3,400,-3400,-6e3,800,-3400,-6230,400,-3446,-6230,800,-3446,-6424,400,-3576,-6424,800,-3576,-6554,400,-3770,-6554,800,-3770,-6600,400,-4e3,-6600,800,-4e3,-6554,400,-4230,-6554,800,-4230,-6424,400,-4424,-6424,800,-4424,-6230,400,-4554,-6230,800,-4554,-6e3,400,-4600,-6e3,800,-4600,-5770,400,-4554,-5770,800,-4554,-5576,400,-4424,-5576,800,-4424,-5446,400,-4230,-5446,800,-4230,-5200,400,-4e3,-5261,400,-3694,-5261,800,-3694,-5200,800,-4e3,-5434,400,-3434,-5434,800,-3434,-5694,400,-3261,-5694,800,-3261,-6e3,400,-3200,-6e3,800,-3200,-6306,400,-3261,-6306,800,-3261,-6566,400,-3434,-6566,800,-3434,-6739,400,-3694,-6739,800,-3694,-6800,400,-4e3,-6800,800,-4e3,-6739,400,-4306,-6739,800,-4306,-6566,400,-4566,-6566,800,-4566,-6306,400,-4739,-6306,800,-4739,-6e3,400,-4800,-6e3,800,-4800,-5694,400,-4739,-5694,800,-4739,-5434,400,-4566,-5434,800,-4566,-5261,400,-4306,-5261,800,-4306,-7600,400,5600,7600,400,5600,7600,400,-5600,-7600,400,-5600,-7600,800,5600,7600,800,5600,-7600,800,-5600,7600,800,-5600,-8e3,800,-6e3,8e3,800,-6e3,8e3,800,6e3,-8e3,800,6e3,-8e3,0,6e3,8e3,0,6e3,8e3,0,-6e3,-8e3,0,-6e3,7600,-400,5e3,7554,-400,5230,7554,0,5230,7600,0,5e3,7424,-400,5424,7424,0,5424,7230,-400,5554,7230,0,5554,7e3,-400,5600,7e3,0,5600,6770,-400,5554,6770,0,5554,6576,-400,5424,6576,0,5424,6446,-400,5230,6446,0,5230,6400,-400,5e3,6400,0,5e3,6446,-400,4770,6446,0,4770,6576,-400,4576,6576,0,4576,6770,-400,4446,6770,0,4446,7e3,-400,4400,7e3,0,4400,7230,-400,4446,7230,0,4446,7424,-400,4576,7424,0,4576,7554,-400,4770,7554,0,4770,7e3,-400,5e3,5600,-400,5e3,5554,-400,5230,5554,0,5230,5600,0,5e3,5424,-400,5424,5424,0,5424,5230,-400,5554,5230,0,5554,5e3,-400,5600,5e3,0,5600,4770,-400,5554,4770,0,5554,4576,-400,5424,4576,0,5424,4446,-400,5230,4446,0,5230,4400,-400,5e3,4400,0,5e3,4446,-400,4770,4446,0,4770,4576,-400,4576,4576,0,4576,4770,-400,4446,4770,0,4446,5e3,-400,4400,5e3,0,4400,5230,-400,4446,5230,0,4446,5424,-400,4576,5424,0,4576,5554,-400,4770,5554,0,4770,5e3,-400,5e3,3600,-400,5e3,3554,-400,5230,3554,0,5230,3600,0,5e3,3424,-400,5424,3424,0,5424,3230,-400,5554,3230,0,5554,3e3,-400,5600,3e3,0,5600,2770,-400,5554,2770,0,5554,2576,-400,5424,2576,0,5424,2446,-400,5230,2446,0,5230,2400,-400,5e3,2400,0,5e3,2446,-400,4770,2446,0,4770,2576,-400,4576,2576,0,4576,2770,-400,4446,2770,0,4446,3e3,-400,4400,3e3,0,4400,3230,-400,4446,3230,0,4446,3424,-400,4576,3424,0,4576,3554,-400,4770,3554,0,4770,3e3,-400,5e3,1600,-400,5e3,1554,-400,5230,1554,0,5230,1600,0,5e3,1424,-400,5424,1424,0,5424,1230,-400,5554,1230,0,5554,1e3,-400,5600,1e3,0,5600,770,-400,5554,770,0,5554,576,-400,5424,576,0,5424,446,-400,5230,446,0,5230,400,-400,5e3,400,0,5e3,446,-400,4770,446,0,4770,576,-400,4576,576,0,4576,770,-400,4446,770,0,4446,1e3,-400,4400,1e3,0,4400,1230,-400,4446,1230,0,4446,1424,-400,4576,1424,0,4576,1554,-400,4770,1554,0,4770,1e3,-400,5e3,-400,-400,5e3,-446,-400,5230,-446,0,5230,-400,0,5e3,-576,-400,5424,-576,0,5424,-770,-400,5554,-770,0,5554,-1e3,-400,5600,-1e3,0,5600,-1230,-400,5554,-1230,0,5554,-1424,-400,5424,-1424,0,5424,-1554,-400,5230,-1554,0,5230,-1600,-400,5e3,-1600,0,5e3,-1554,-400,4770,-1554,0,4770,-1424,-400,4576,-1424,0,4576,-1230,-400,4446,-1230,0,4446,-1e3,-400,4400,-1e3,0,4400,-770,-400,4446,-770,0,4446,-576,-400,4576,-576,0,4576,-446,-400,4770,-446,0,4770,-1e3,-400,5e3,-2400,-400,5e3,-2446,-400,5230,-2446,0,5230,-2400,0,5e3,-2576,-400,5424,-2576,0,5424,-2770,-400,5554,-2770,0,5554,-3e3,-400,5600,-3e3,0,5600,-3230,-400,5554,-3230,0,5554,-3424,-400,5424,-3424,0,5424,-3554,-400,5230,-3554,0,5230,-3600,-400,5e3,-3600,0,5e3,-3554,-400,4770,-3554,0,4770,-3424,-400,4576,-3424,0,4576,-3230,-400,4446,-3230,0,4446,-3e3,-400,4400,-3e3,0,4400,-2770,-400,4446,-2770,0,4446,-2576,-400,4576,-2576,0,4576,-2446,-400,4770,-2446,0,4770,-3e3,-400,5e3,-4400,-400,5e3,-4446,-400,5230,-4446,0,5230,-4400,0,5e3,-4576,-400,5424,-4576,0,5424,-4770,-400,5554,-4770,0,5554,-5e3,-400,5600,-5e3,0,5600,-5230,-400,5554,-5230,0,5554,-5424,-400,5424,-5424,0,5424,-5554,-400,5230,-5554,0,5230,-5600,-400,5e3,-5600,0,5e3,-5554,-400,4770,-5554,0,4770,-5424,-400,4576,-5424,0,4576,-5230,-400,4446,-5230,0,4446,-5e3,-400,4400,-5e3,0,4400,-4770,-400,4446,-4770,0,4446,-4576,-400,4576,-4576,0,4576,-4446,-400,4770,-4446,0,4770,-5e3,-400,5e3,-6400,-400,5e3,-6446,-400,5230,-6446,0,5230,-6400,0,5e3,-6576,-400,5424,-6576,0,5424,-6770,-400,5554,-6770,0,5554,-7e3,-400,5600,-7e3,0,5600,-7230,-400,5554,-7230,0,5554,-7424,-400,5424,-7424,0,5424,-7554,-400,5230,-7554,0,5230,-7600,-400,5e3,-7600,0,5e3,-7554,-400,4770,-7554,0,4770,-7424,-400,4576,-7424,0,4576,-7230,-400,4446,-7230,0,4446,-7e3,-400,4400,-7e3,0,4400,-6770,-400,4446,-6770,0,4446,-6576,-400,4576,-6576,0,4576,-6446,-400,4770,-6446,0,4770,-7e3,-400,5e3,7600,-400,3e3,7554,-400,3230,7554,0,3230,7600,0,3e3,7424,-400,3424,7424,0,3424,7230,-400,3554,7230,0,3554,7e3,-400,3600,7e3,0,3600,6770,-400,3554,6770,0,3554,6576,-400,3424,6576,0,3424,6446,-400,3230,6446,0,3230,6400,-400,3e3,6400,0,3e3,6446,-400,2770,6446,0,2770,6576,-400,2576,6576,0,2576,6770,-400,2446,6770,0,2446,7e3,-400,2400,7e3,0,2400,7230,-400,2446,7230,0,2446,7424,-400,2576,7424,0,2576,7554,-400,2770,7554,0,2770,7e3,-400,3e3,5600,-400,3e3,5554,-400,3230,5554,0,3230,5600,0,3e3,5424,-400,3424,5424,0,3424,5230,-400,3554,5230,0,3554,5e3,-400,3600,5e3,0,3600,4770,-400,3554,4770,0,3554,4576,-400,3424,4576,0,3424,4446,-400,3230,4446,0,3230,4400,-400,3e3,4400,0,3e3,4446,-400,2770,4446,0,2770,4576,-400,2576,4576,0,2576,4770,-400,2446,4770,0,2446,5e3,-400,2400,5e3,0,2400,5230,-400,2446,5230,0,2446,5424,-400,2576,5424,0,2576,5554,-400,2770,5554,0,2770,5e3,-400,3e3,3600,-400,3e3,3554,-400,3230,3554,0,3230,3600,0,3e3,3424,-400,3424,3424,0,3424,3230,-400,3554,3230,0,3554,3e3,-400,3600,3e3,0,3600,2770,-400,3554,2770,0,3554,2576,-400,3424,2576,0,3424,2446,-400,3230,2446,0,3230,2400,-400,3e3,2400,0,3e3,2446,-400,2770,2446,0,2770,2576,-400,2576,2576,0,2576,2770,-400,2446,2770,0,2446,3e3,-400,2400,3e3,0,2400,3230,-400,2446,3230,0,2446,3424,-400,2576,3424,0,2576,3554,-400,2770,3554,0,2770,3e3,-400,3e3,1600,-400,3e3,1554,-400,3230,1554,0,3230,1600,0,3e3,1424,-400,3424,1424,0,3424,1230,-400,3554,1230,0,3554,1e3,-400,3600,1e3,0,3600,770,-400,3554,770,0,3554,576,-400,3424,576,0,3424,446,-400,3230,446,0,3230,400,-400,3e3,400,0,3e3,446,-400,2770,446,0,2770,576,-400,2576,576,0,2576,770,-400,2446,770,0,2446,1e3,-400,2400,1e3,0,2400,1230,-400,2446,1230,0,2446,1424,-400,2576,1424,0,2576,1554,-400,2770,1554,0,2770,1e3,-400,3e3,-400,-400,3e3,-446,-400,3230,-446,0,3230,-400,0,3e3,-576,-400,3424,-576,0,3424,-770,-400,3554,-770,0,3554,-1e3,-400,3600,-1e3,0,3600,-1230,-400,3554,-1230,0,3554,-1424,-400,3424,-1424,0,3424,-1554,-400,3230,-1554,0,3230,-1600,-400,3e3,-1600,0,3e3,-1554,-400,2770,-1554,0,2770,-1424,-400,2576,-1424,0,2576,-1230,-400,2446,-1230,0,2446,-1e3,-400,2400,-1e3,0,2400,-770,-400,2446,-770,0,2446,-576,-400,2576,-576,0,2576,-446,-400,2770,-446,0,2770,-1e3,-400,3e3,-2400,-400,3e3,-2446,-400,3230,-2446,0,3230,-2400,0,3e3,-2576,-400,3424,-2576,0,3424,-2770,-400,3554,-2770,0,3554,-3e3,-400,3600,-3e3,0,3600,-3230,-400,3554,-3230,0,3554,-3424,-400,3424,-3424,0,3424,-3554,-400,3230,-3554,0,3230,-3600,-400,3e3,-3600,0,3e3,-3554,-400,2770,-3554,0,2770,-3424,-400,2576,-3424,0,2576,-3230,-400,2446,-3230,0,2446,-3e3,-400,2400,-3e3,0,2400,-2770,-400,2446,-2770,0,2446,-2576,-400,2576,-2576,0,2576,-2446,-400,2770,-2446,0,2770,-3e3,-400,3e3,-4400,-400,3e3,-4446,-400,3230,-4446,0,3230,-4400,0,3e3,-4576,-400,3424,-4576,0,3424,-4770,-400,3554,-4770,0,3554,-5e3,-400,3600,-5e3,0,3600,-5230,-400,3554,-5230,0,3554,-5424,-400,3424,-5424,0,3424,-5554,-400,3230,-5554,0,3230,-5600,-400,3e3,-5600,0,3e3,-5554,-400,2770,-5554,0,2770,-5424,-400,2576,-5424,0,2576,-5230,-400,2446,-5230,0,2446,-5e3,-400,2400,-5e3,0,2400,-4770,-400,2446,-4770,0,2446,-4576,-400,2576,-4576,0,2576,-4446,-400,2770,-4446,0,2770,-5e3,-400,3e3,-6400,-400,3e3,-6446,-400,3230,-6446,0,3230,-6400,0,3e3,-6576,-400,3424,-6576,0,3424,-6770,-400,3554,-6770,0,3554,-7e3,-400,3600,-7e3,0,3600,-7230,-400,3554,-7230,0,3554,-7424,-400,3424,-7424,0,3424,-7554,-400,3230,-7554,0,3230,-7600,-400,3e3,-7600,0,3e3,-7554,-400,2770,-7554,0,2770,-7424,-400,2576,-7424,0,2576,-7230,-400,2446,-7230,0,2446,-7e3,-400,2400,-7e3,0,2400,-6770,-400,2446,-6770,0,2446,-6576,-400,2576,-6576,0,2576,-6446,-400,2770,-6446,0,2770,-7e3,-400,3e3,7600,-400,1e3,7554,-400,1230,7554,0,1230,7600,0,1e3,7424,-400,1424,7424,0,1424,7230,-400,1554,7230,0,1554,7e3,-400,1600,7e3,0,1600,6770,-400,1554,6770,0,1554,6576,-400,1424,6576,0,1424,6446,-400,1230,6446,0,1230,6400,-400,1e3,6400,0,1e3,6446,-400,770,6446,0,770,6576,-400,576,6576,0,576,6770,-400,446,6770,0,446,7e3,-400,400,7e3,0,400,7230,-400,446,7230,0,446,7424,-400,576,7424,0,576,7554,-400,770,7554,0,770,7e3,-400,1e3,5600,-400,1e3,5554,-400,1230,5554,0,1230,5600,0,1e3,5424,-400,1424,5424,0,1424,5230,-400,1554,5230,0,1554,5e3,-400,1600,5e3,0,1600,4770,-400,1554,4770,0,1554,4576,-400,1424,4576,0,1424,4446,-400,1230,4446,0,1230,4400,-400,1e3,4400,0,1e3,4446,-400,770,4446,0,770,4576,-400,576,4576,0,576,4770,-400,446,4770,0,446,5e3,-400,400,5e3,0,400,5230,-400,446,5230,0,446,5424,-400,576,5424,0,576,5554,-400,770,5554,0,770,5e3,-400,1e3,3600,-400,1e3,3554,-400,1230,3554,0,1230,3600,0,1e3,3424,-400,1424,3424,0,1424,3230,-400,1554,3230,0,1554,3e3,-400,1600,3e3,0,1600,2770,-400,1554,2770,0,1554,2576,-400,1424,2576,0,1424,2446,-400,1230,2446,0,1230,2400,-400,1e3,2400,0,1e3,2446,-400,770,2446,0,770,2576,-400,576,2576,0,576,2770,-400,446,2770,0,446,3e3,-400,400,3e3,0,400,3230,-400,446,3230,0,446,3424,-400,576,3424,0,576,3554,-400,770,3554,0,770,3e3,-400,1e3,1600,-400,1e3,1554,-400,1230,1554,0,1230,1600,0,1e3,1424,-400,1424,1424,0,1424,1230,-400,1554,1230,0,1554,1e3,-400,1600,1e3,0,1600,770,-400,1554,770,0,1554,576,-400,1424,576,0,1424,446,-400,1230,446,0,1230,400,-400,1e3,400,0,1e3,446,-400,770,446,0,770,576,-400,576,576,0,576,770,-400,446,770,0,446,1e3,-400,400,1e3,0,400,1230,-400,446,1230,0,446,1424,-400,576,1424,0,576,1554,-400,770,1554,0,770,1e3,-400,1e3,-400,-400,1e3,-446,-400,1230,-446,0,1230,-400,0,1e3,-576,-400,1424,-576,0,1424,-770,-400,1554,-770,0,1554,-1e3,-400,1600,-1e3,0,1600,-1230,-400,1554,-1230,0,1554,-1424,-400,1424,-1424,0,1424,-1554,-400,1230,-1554,0,1230,-1600,-400,1e3,-1600,0,1e3,-1554,-400,770,-1554,0,770,-1424,-400,576,-1424,0,576,-1230,-400,446,-1230,0,446,-1e3,-400,400,-1e3,0,400,-770,-400,446,-770,0,446,-576,-400,576,-576,0,576,-446,-400,770,-446,0,770,-1e3,-400,1e3,-2400,-400,1e3,-2446,-400,1230,-2446,0,1230,-2400,0,1e3,-2576,-400,1424,-2576,0,1424,-2770,-400,1554,-2770,0,1554,-3e3,-400,1600,-3e3,0,1600,-3230,-400,1554,-3230,0,1554,-3424,-400,1424,-3424,0,1424,-3554,-400,1230,-3554,0,1230,-3600,-400,1e3,-3600,0,1e3,-3554,-400,770,-3554,0,770,-3424,-400,576,-3424,0,576,-3230,-400,446,-3230,0,446,-3e3,-400,400,-3e3,0,400,-2770,-400,446,-2770,0,446,-2576,-400,576,-2576,0,576,-2446,-400,770,-2446,0,770,-3e3,-400,1e3,-4400,-400,1e3,-4446,-400,1230,-4446,0,1230,-4400,0,1e3,-4576,-400,1424,-4576,0,1424,-4770,-400,1554,-4770,0,1554,-5e3,-400,1600,-5e3,0,1600,-5230,-400,1554,-5230,0,1554,-5424,-400,1424,-5424,0,1424,-5554,-400,1230,-5554,0,1230,-5600,-400,1e3,-5600,0,1e3,-5554,-400,770,-5554,0,770,-5424,-400,576,-5424,0,576,-5230,-400,446,-5230,0,446,-5e3,-400,400,-5e3,0,400,-4770,-400,446,-4770,0,446,-4576,-400,576,-4576,0,576,-4446,-400,770,-4446,0,770,-5e3,-400,1e3,-6400,-400,1e3,-6446,-400,1230,-6446,0,1230,-6400,0,1e3,-6576,-400,1424,-6576,0,1424,-6770,-400,1554,-6770,0,1554,-7e3,-400,1600,-7e3,0,1600,-7230,-400,1554,-7230,0,1554,-7424,-400,1424,-7424,0,1424,-7554,-400,1230,-7554,0,1230,-7600,-400,1e3,-7600,0,1e3,-7554,-400,770,-7554,0,770,-7424,-400,576,-7424,0,576,-7230,-400,446,-7230,0,446,-7e3,-400,400,-7e3,0,400,-6770,-400,446,-6770,0,446,-6576,-400,576,-6576,0,576,-6446,-400,770,-6446,0,770,-7e3,-400,1e3,7600,-400,-1e3,7554,-400,-770,7554,0,-770,7600,0,-1e3,7424,-400,-576,7424,0,-576,7230,-400,-446,7230,0,-446,7e3,-400,-400,7e3,0,-400,6770,-400,-446,6770,0,-446,6576,-400,-576,6576,0,-576,6446,-400,-770,6446,0,-770,6400,-400,-1e3,6400,0,-1e3,6446,-400,-1230,6446,0,-1230,6576,-400,-1424,6576,0,-1424,6770,-400,-1554,6770,0,-1554,7e3,-400,-1600,7e3,0,-1600,7230,-400,-1554,7230,0,-1554,7424,-400,-1424,7424,0,-1424,7554,-400,-1230,7554,0,-1230,7e3,-400,-1e3,5600,-400,-1e3,5554,-400,-770,5554,0,-770,5600,0,-1e3,5424,-400,-576,5424,0,-576,5230,-400,-446,5230,0,-446,5e3,-400,-400,5e3,0,-400,4770,-400,-446,4770,0,-446,4576,-400,-576,4576,0,-576,4446,-400,-770,4446,0,-770,4400,-400,-1e3,4400,0,-1e3,4446,-400,-1230,4446,0,-1230,4576,-400,-1424,4576,0,-1424,4770,-400,-1554,4770,0,-1554,5e3,-400,-1600,5e3,0,-1600,5230,-400,-1554,5230,0,-1554,5424,-400,-1424,5424,0,-1424,5554,-400,-1230,5554,0,-1230,5e3,-400,-1e3,3600,-400,-1e3,3554,-400,-770,3554,0,-770,3600,0,-1e3,3424,-400,-576,3424,0,-576,3230,-400,-446,3230,0,-446,3e3,-400,-400,3e3,0,-400,2770,-400,-446,2770,0,-446,2576,-400,-576,2576,0,-576,2446,-400,-770,2446,0,-770,2400,-400,-1e3,2400,0,-1e3,2446,-400,-1230,2446,0,-1230,2576,-400,-1424,2576,0,-1424,2770,-400,-1554,2770,0,-1554,3e3,-400,-1600,3e3,0,-1600,3230,-400,-1554,3230,0,-1554,3424,-400,-1424,3424,0,-1424,3554,-400,-1230,3554,0,-1230,3e3,-400,-1e3,1600,-400,-1e3,1554,-400,-770,1554,0,-770,1600,0,-1e3,1424,-400,-576,1424,0,-576,1230,-400,-446,1230,0,-446,1e3,-400,-400,1e3,0,-400,770,-400,-446,770,0,-446,576,-400,-576,576,0,-576,446,-400,-770,446,0,-770,400,-400,-1e3,400,0,-1e3,446,-400,-1230,446,0,-1230,576,-400,-1424,576,0,-1424,770,-400,-1554,770,0,-1554,1e3,-400,-1600,1e3,0,-1600,1230,-400,-1554,1230,0,-1554,1424,-400,-1424,1424,0,-1424,1554,-400,-1230,1554,0,-1230,1e3,-400,-1e3,-400,-400,-1e3,-446,-400,-770,-446,0,-770,-400,0,-1e3,-576,-400,-576,-576,0,-576,-770,-400,-446,-770,0,-446,-1e3,-400,-400,-1e3,0,-400,-1230,-400,-446,-1230,0,-446,-1424,-400,-576,-1424,0,-576,-1554,-400,-770,-1554,0,-770,-1600,-400,-1e3,-1600,0,-1e3,-1554,-400,-1230,-1554,0,-1230,-1424,-400,-1424,-1424,0,-1424,-1230,-400,-1554,-1230,0,-1554,-1e3,-400,-1600,-1e3,0,-1600,-770,-400,-1554,-770,0,-1554,-576,-400,-1424,-576,0,-1424,-446,-400,-1230,-446,0,-1230,-1e3,-400,-1e3,-2400,-400,-1e3,-2446,-400,-770,-2446,0,-770,-2400,0,-1e3,-2576,-400,-576,-2576,0,-576,-2770,-400,-446,-2770,0,-446,-3e3,-400,-400,-3e3,0,-400,-3230,-400,-446,-3230,0,-446,-3424,-400,-576,-3424,0,-576,-3554,-400,-770,-3554,0,-770,-3600,-400,-1e3,-3600,0,-1e3,-3554,-400,-1230,-3554,0,-1230,-3424,-400,-1424,-3424,0,-1424,-3230,-400,-1554,-3230,0,-1554,-3e3,-400,-1600,-3e3,0,-1600,-2770,-400,-1554,-2770,0,-1554,-2576,-400,-1424,-2576,0,-1424,-2446,-400,-1230,-2446,0,-1230,-3e3,-400,-1e3,-4400,-400,-1e3,-4446,-400,-770,-4446,0,-770,-4400,0,-1e3,-4576,-400,-576,-4576,0,-576,-4770,-400,-446,-4770,0,-446,-5e3,-400,-400,-5e3,0,-400,-5230,-400,-446,-5230,0,-446,-5424,-400,-576,-5424,0,-576,-5554,-400,-770,-5554,0,-770,-5600,-400,-1e3,-5600,0,-1e3,-5554,-400,-1230,-5554,0,-1230,-5424,-400,-1424,-5424,0,-1424,-5230,-400,-1554,-5230,0,-1554,-5e3,-400,-1600,-5e3,0,-1600,-4770,-400,-1554,-4770,0,-1554,-4576,-400,-1424,-4576,0,-1424,-4446,-400,-1230,-4446,0,-1230,-5e3,-400,-1e3,-6400,-400,-1e3,-6446,-400,-770,-6446,0,-770,-6400,0,-1e3,-6576,-400,-576,-6576,0,-576,-6770,-400,-446,-6770,0,-446,-7e3,-400,-400,-7e3,0,-400,-7230,-400,-446,-7230,0,-446,-7424,-400,-576,-7424,0,-576,-7554,-400,-770,-7554,0,-770,-7600,-400,-1e3,-7600,0,-1e3,-7554,-400,-1230,-7554,0,-1230,-7424,-400,-1424,-7424,0,-1424,-7230,-400,-1554,-7230,0,-1554,-7e3,-400,-1600,-7e3,0,-1600,-6770,-400,-1554,-6770,0,-1554,-6576,-400,-1424,-6576,0,-1424,-6446,-400,-1230,-6446,0,-1230,-7e3,-400,-1e3,7600,-400,-3e3,7554,-400,-2770,7554,0,-2770,7600,0,-3e3,7424,-400,-2576,7424,0,-2576,7230,-400,-2446,7230,0,-2446,7e3,-400,-2400,7e3,0,-2400,6770,-400,-2446,6770,0,-2446,6576,-400,-2576,6576,0,-2576,6446,-400,-2770,6446,0,-2770,6400,-400,-3e3,6400,0,-3e3,6446,-400,-3230,6446,0,-3230,6576,-400,-3424,6576,0,-3424,6770,-400,-3554,6770,0,-3554,7e3,-400,-3600,7e3,0,-3600,7230,-400,-3554,7230,0,-3554,7424,-400,-3424,7424,0,-3424,7554,-400,-3230,7554,0,-3230,7e3,-400,-3e3,5600,-400,-3e3,5554,-400,-2770,5554,0,-2770,5600,0,-3e3,5424,-400,-2576,5424,0,-2576,5230,-400,-2446,5230,0,-2446,5e3,-400,-2400,5e3,0,-2400,4770,-400,-2446,4770,0,-2446,4576,-400,-2576,4576,0,-2576,4446,-400,-2770,4446,0,-2770,4400,-400,-3e3,4400,0,-3e3,4446,-400,-3230,4446,0,-3230,4576,-400,-3424,4576,0,-3424,4770,-400,-3554,4770,0,-3554,5e3,-400,-3600,5e3,0,-3600,5230,-400,-3554,5230,0,-3554,5424,-400,-3424,5424,0,-3424,5554,-400,-3230,5554,0,-3230,5e3,-400,-3e3,3600,-400,-3e3,3554,-400,-2770,3554,0,-2770,3600,0,-3e3,3424,-400,-2576,3424,0,-2576,3230,-400,-2446,3230,0,-2446,3e3,-400,-2400,3e3,0,-2400,2770,-400,-2446,2770,0,-2446,2576,-400,-2576,2576,0,-2576,2446,-400,-2770,2446,0,-2770,2400,-400,-3e3,2400,0,-3e3,2446,-400,-3230,2446,0,-3230,2576,-400,-3424,2576,0,-3424,2770,-400,-3554,2770,0,-3554,3e3,-400,-3600,3e3,0,-3600,3230,-400,-3554,3230,0,-3554,3424,-400,-3424,3424,0,-3424,3554,-400,-3230,3554,0,-3230,3e3,-400,-3e3,1600,-400,-3e3,1554,-400,-2770,1554,0,-2770,1600,0,-3e3,1424,-400,-2576,1424,0,-2576,1230,-400,-2446,1230,0,-2446,1e3,-400,-2400,1e3,0,-2400,770,-400,-2446,770,0,-2446,576,-400,-2576,576,0,-2576,446,-400,-2770,446,0,-2770,400,-400,-3e3,400,0,-3e3,446,-400,-3230,446,0,-3230,576,-400,-3424,576,0,-3424,770,-400,-3554,770,0,-3554,1e3,-400,-3600,1e3,0,-3600,1230,-400,-3554,1230,0,-3554,1424,-400,-3424,1424,0,-3424,1554,-400,-3230,1554,0,-3230,1e3,-400,-3e3,-400,-400,-3e3,-446,-400,-2770,-446,0,-2770,-400,0,-3e3,-576,-400,-2576,-576,0,-2576,-770,-400,-2446,-770,0,-2446,-1e3,-400,-2400,-1e3,0,-2400,-1230,-400,-2446,-1230,0,-2446,-1424,-400,-2576,-1424,0,-2576,-1554,-400,-2770,-1554,0,-2770,-1600,-400,-3e3,-1600,0,-3e3,-1554,-400,-3230,-1554,0,-3230,-1424,-400,-3424,-1424,0,-3424,-1230,-400,-3554,-1230,0,-3554,-1e3,-400,-3600,-1e3,0,-3600,-770,-400,-3554,-770,0,-3554,-576,-400,-3424,-576,0,-3424,-446,-400,-3230,-446,0,-3230,-1e3,-400,-3e3,-2400,-400,-3e3,-2446,-400,-2770,-2446,0,-2770,-2400,0,-3e3,-2576,-400,-2576,-2576,0,-2576,-2770,-400,-2446,-2770,0,-2446,-3e3,-400,-2400,-3e3,0,-2400,-3230,-400,-2446,-3230,0,-2446,-3424,-400,-2576,-3424,0,-2576,-3554,-400,-2770,-3554,0,-2770,-3600,-400,-3e3,-3600,0,-3e3,-3554,-400,-3230,-3554,0,-3230,-3424,-400,-3424,-3424,0,-3424,-3230,-400,-3554,-3230,0,-3554,-3e3,-400,-3600,-3e3,0,-3600,-2770,-400,-3554,-2770,0,-3554,-2576,-400,-3424,-2576,0,-3424,-2446,-400,-3230,-2446,0,-3230,-3e3,-400,-3e3,-4400,-400,-3e3,-4446,-400,-2770,-4446,0,-2770,-4400,0,-3e3,-4576,-400,-2576,-4576,0,-2576,-4770,-400,-2446,-4770,0,-2446,-5e3,-400,-2400,-5e3,0,-2400,-5230,-400,-2446,-5230,0,-2446,-5424,-400,-2576,-5424,0,-2576,-5554,-400,-2770,-5554,0,-2770,-5600,-400,-3e3,-5600,0,-3e3,-5554,-400,-3230,-5554,0,-3230,-5424,-400,-3424,-5424,0,-3424,-5230,-400,-3554,-5230,0,-3554,-5e3,-400,-3600,-5e3,0,-3600,-4770,-400,-3554,-4770,0,-3554,-4576,-400,-3424,-4576,0,-3424,-4446,-400,-3230,-4446,0,-3230,-5e3,-400,-3e3,-6400,-400,-3e3,-6446,-400,-2770,-6446,0,-2770,-6400,0,-3e3,-6576,-400,-2576,-6576,0,-2576,-6770,-400,-2446,-6770,0,-2446,-7e3,-400,-2400,-7e3,0,-2400,-7230,-400,-2446,-7230,0,-2446,-7424,-400,-2576,-7424,0,-2576,-7554,-400,-2770,-7554,0,-2770,-7600,-400,-3e3,-7600,0,-3e3,-7554,-400,-3230,-7554,0,-3230,-7424,-400,-3424,-7424,0,-3424,-7230,-400,-3554,-7230,0,-3554,-7e3,-400,-3600,-7e3,0,-3600,-6770,-400,-3554,-6770,0,-3554,-6576,-400,-3424,-6576,0,-3424,-6446,-400,-3230,-6446,0,-3230,-7e3,-400,-3e3,7600,-400,-5e3,7554,-400,-4770,7554,0,-4770,7600,0,-5e3,7424,-400,-4576,7424,0,-4576,7230,-400,-4446,7230,0,-4446,7e3,-400,-4400,7e3,0,-4400,6770,-400,-4446,6770,0,-4446,6576,-400,-4576,6576,0,-4576,6446,-400,-4770,6446,0,-4770,6400,-400,-5e3,6400,0,-5e3,6446,-400,-5230,6446,0,-5230,6576,-400,-5424,6576,0,-5424,6770,-400,-5554,6770,0,-5554,7e3,-400,-5600,7e3,0,-5600,7230,-400,-5554,7230,0,-5554,7424,-400,-5424,7424,0,-5424,7554,-400,-5230,7554,0,-5230,7e3,-400,-5e3,5600,-400,-5e3,5554,-400,-4770,5554,0,-4770,5600,0,-5e3,5424,-400,-4576,5424,0,-4576,5230,-400,-4446,5230,0,-4446,5e3,-400,-4400,5e3,0,-4400,4770,-400,-4446,4770,0,-4446,4576,-400,-4576,4576,0,-4576,4446,-400,-4770,4446,0,-4770,4400,-400,-5e3,4400,0,-5e3,4446,-400,-5230,4446,0,-5230,4576,-400,-5424,4576,0,-5424,4770,-400,-5554,4770,0,-5554,5e3,-400,-5600,5e3,0,-5600,5230,-400,-5554,5230,0,-5554,5424,-400,-5424,5424,0,-5424,5554,-400,-5230,5554,0,-5230,5e3,-400,-5e3,3600,-400,-5e3,3554,-400,-4770,3554,0,-4770,3600,0,-5e3,3424,-400,-4576,3424,0,-4576,3230,-400,-4446,3230,0,-4446,3e3,-400,-4400,3e3,0,-4400,2770,-400,-4446,2770,0,-4446,2576,-400,-4576,2576,0,-4576,2446,-400,-4770,2446,0,-4770,2400,-400,-5e3,2400,0,-5e3,2446,-400,-5230,2446,0,-5230,2576,-400,-5424,2576,0,-5424,2770,-400,-5554,2770,0,-5554,3e3,-400,-5600,3e3,0,-5600,3230,-400,-5554,3230,0,-5554,3424,-400,-5424,3424,0,-5424,3554,-400,-5230,3554,0,-5230,3e3,-400,-5e3,1600,-400,-5e3,1554,-400,-4770,1554,0,-4770,1600,0,-5e3,1424,-400,-4576,1424,0,-4576,1230,-400,-4446,1230,0,-4446,1e3,-400,-4400,1e3,0,-4400,770,-400,-4446,770,0,-4446,576,-400,-4576,576,0,-4576,446,-400,-4770,446,0,-4770,400,-400,-5e3,400,0,-5e3,446,-400,-5230,446,0,-5230,576,-400,-5424,576,0,-5424,770,-400,-5554,770,0,-5554,1e3,-400,-5600,1e3,0,-5600,1230,-400,-5554,1230,0,-5554,1424,-400,-5424,1424,0,-5424,1554,-400,-5230,1554,0,-5230,1e3,-400,-5e3,-400,-400,-5e3,-446,-400,-4770,-446,0,-4770,-400,0,-5e3,-576,-400,-4576,-576,0,-4576,-770,-400,-4446,-770,0,-4446,-1e3,-400,-4400,-1e3,0,-4400,-1230,-400,-4446,-1230,0,-4446,-1424,-400,-4576,-1424,0,-4576,-1554,-400,-4770,-1554,0,-4770,-1600,-400,-5e3,-1600,0,-5e3,-1554,-400,-5230,-1554,0,-5230,-1424,-400,-5424,-1424,0,-5424,-1230,-400,-5554,-1230,0,-5554,-1e3,-400,-5600,-1e3,0,-5600,-770,-400,-5554,-770,0,-5554,-576,-400,-5424,-576,0,-5424,-446,-400,-5230,-446,0,-5230,-1e3,-400,-5e3,-2400,-400,-5e3,-2446,-400,-4770,-2446,0,-4770,-2400,0,-5e3,-2576,-400,-4576,-2576,0,-4576,-2770,-400,-4446,-2770,0,-4446,-3e3,-400,-4400,-3e3,0,-4400,-3230,-400,-4446,-3230,0,-4446,-3424,-400,-4576,-3424,0,-4576,-3554,-400,-4770,-3554,0,-4770,-3600,-400,-5e3,-3600,0,-5e3,-3554,-400,-5230,-3554,0,-5230,-3424,-400,-5424,-3424,0,-5424,-3230,-400,-5554,-3230,0,-5554,-3e3,-400,-5600,-3e3,0,-5600,-2770,-400,-5554,-2770,0,-5554,-2576,-400,-5424,-2576,0,-5424,-2446,-400,-5230,-2446,0,-5230,-3e3,-400,-5e3,-4400,-400,-5e3,-4446,-400,-4770,-4446,0,-4770,-4400,0,-5e3,-4576,-400,-4576,-4576,0,-4576,-4770,-400,-4446,-4770,0,-4446,-5e3,-400,-4400,-5e3,0,-4400,-5230,-400,-4446,-5230,0,-4446,-5424,-400,-4576,-5424,0,-4576,-5554,-400,-4770,-5554,0,-4770,-5600,-400,-5e3,-5600,0,-5e3,-5554,-400,-5230,-5554,0,-5230,-5424,-400,-5424,-5424,0,-5424,-5230,-400,-5554,-5230,0,-5554,-5e3,-400,-5600,-5e3,0,-5600,-4770,-400,-5554,-4770,0,-5554,-4576,-400,-5424,-4576,0,-5424,-4446,-400,-5230,-4446,0,-5230,-5e3,-400,-5e3,-6400,-400,-5e3,-6446,-400,-4770,-6446,0,-4770,-6400,0,-5e3,-6576,-400,-4576,-6576,0,-4576,-6770,-400,-4446,-6770,0,-4446,-7e3,-400,-4400,-7e3,0,-4400,-7230,-400,-4446,-7230,0,-4446,-7424,-400,-4576,-7424,0,-4576,-7554,-400,-4770,-7554,0,-4770,-7600,-400,-5e3,-7600,0,-5e3,-7554,-400,-5230,-7554,0,-5230,-7424,-400,-5424,-7424,0,-5424,-7230,-400,-5554,-7230,0,-5554,-7e3,-400,-5600,-7e3,0,-5600,-6770,-400,-5554,-6770,0,-5554,-6576,-400,-5424,-6576,0,-5424,-6446,-400,-5230,-6446,0,-5230,-7e3,-400,-5e3],[0,1,2,0,2,3,1,4,5,1,5,2,4,6,7,4,7,5,6,8,9,6,9,7,8,10,11,8,11,9,10,12,13,10,13,11,12,14,15,12,15,13,14,16,17,14,17,15,16,18,19,16,19,17,18,20,21,18,21,19,20,22,23,20,23,21,22,24,25,22,25,23,24,26,27,24,27,25,26,28,29,26,29,27,28,30,31,28,31,29,30,0,3,30,3,31,32,33,34,32,34,35,33,36,37,33,37,34,36,38,39,36,39,37,38,40,41,38,41,39,40,42,43,40,43,41,42,44,45,42,45,43,44,46,47,44,47,45,46,48,49,46,49,47,48,50,51,48,51,49,50,52,53,50,53,51,52,54,55,52,55,53,54,56,57,54,57,55,56,58,59,56,59,57,58,60,61,58,61,59,60,62,63,60,63,61,62,32,35,62,35,63,43,11,9,43,9,41,45,13,11,45,11,43,47,15,13,47,13,45,49,17,15,49,15,47,51,19,17,51,17,49,53,21,19,53,19,51,55,23,21,55,21,53,57,25,23,57,23,55,59,27,25,59,25,57,61,29,27,61,27,59,63,31,29,63,29,61,35,3,31,35,31,63,34,2,3,34,3,35,37,5,2,37,2,34,39,7,5,39,5,37,41,9,7,41,7,39,64,65,66,64,66,67,65,68,69,65,69,66,68,70,71,68,71,69,70,72,73,70,73,71,72,74,75,72,75,73,74,76,77,74,77,75,76,78,79,76,79,77,78,80,81,78,81,79,80,82,83,80,83,81,82,84,85,82,85,83,84,86,87,84,87,85,86,88,89,86,89,87,88,90,91,88,91,89,90,92,93,90,93,91,92,94,95,92,95,93,94,64,67,94,67,95,96,97,98,96,98,99,97,100,101,97,101,98,100,102,103,100,103,101,102,104,105,102,105,103,104,106,107,104,107,105,106,108,109,106,109,107,108,110,111,108,111,109,110,112,113,110,113,111,112,114,115,112,115,113,114,116,117,114,117,115,116,118,119,116,119,117,118,120,121,118,121,119,120,122,123,120,123,121,122,124,125,122,125,123,124,126,127,124,127,125,126,96,99,126,99,127,107,75,73,107,73,105,109,77,75,109,75,107,111,79,77,111,77,109,113,81,79,113,79,111,115,83,81,115,81,113,117,85,83,117,83,115,119,87,85,119,85,117,121,89,87,121,87,119,123,91,89,123,89,121,125,93,91,125,91,123,127,95,93,127,93,125,99,67,95,99,95,127,98,66,67,98,67,99,101,69,66,101,66,98,103,71,69,103,69,101,105,73,71,105,71,103,128,129,130,128,130,131,129,132,133,129,133,130,132,134,135,132,135,133,134,136,137,134,137,135,136,138,139,136,139,137,138,140,141,138,141,139,140,142,143,140,143,141,142,144,145,142,145,143,144,146,147,144,147,145,146,148,149,146,149,147,148,150,151,148,151,149,150,152,153,150,153,151,152,154,155,152,155,153,154,156,157,154,157,155,156,158,159,156,159,157,158,128,131,158,131,159,160,161,162,160,162,163,161,164,165,161,165,162,164,166,167,164,167,165,166,168,169,166,169,167,168,170,171,168,171,169,170,172,173,170,173,171,172,174,175,172,175,173,174,176,177,174,177,175,176,178,179,176,179,177,178,180,181,178,181,179,180,182,183,180,183,181,182,184,185,182,185,183,184,186,187,184,187,185,186,188,189,186,189,187,188,190,191,188,191,189,190,160,163,190,163,191,171,139,137,171,137,169,173,141,139,173,139,171,175,143,141,175,141,173,177,145,143,177,143,175,179,147,145,179,145,177,181,149,147,181,147,179,183,151,149,183,149,181,185,153,151,185,151,183,187,155,153,187,153,185,189,157,155,189,155,187,191,159,157,191,157,189,163,131,159,163,159,191,162,130,131,162,131,163,165,133,130,165,130,162,167,135,133,167,133,165,169,137,135,169,135,167,192,193,194,192,194,195,193,196,197,193,197,194,196,198,199,196,199,197,198,200,201,198,201,199,200,202,203,200,203,201,202,204,205,202,205,203,204,206,207,204,207,205,206,208,209,206,209,207,208,210,211,208,211,209,210,212,213,210,213,211,212,214,215,212,215,213,214,216,217,214,217,215,216,218,219,216,219,217,218,220,221,218,221,219,220,222,223,220,223,221,222,192,195,222,195,223,224,225,226,224,226,227,225,228,229,225,229,226,228,230,231,228,231,229,230,232,233,230,233,231,232,234,235,232,235,233,234,236,237,234,237,235,236,238,239,236,239,237,238,240,241,238,241,239,240,242,243,240,243,241,242,244,245,242,245,243,244,246,247,244,247,245,246,248,249,246,249,247,248,250,251,248,251,249,250,252,253,250,253,251,252,254,255,252,255,253,254,224,227,254,227,255,235,203,201,235,201,233,237,205,203,237,203,235,239,207,205,239,205,237,241,209,207,241,207,239,243,211,209,243,209,241,245,213,211,245,211,243,247,215,213,247,213,245,249,217,215,249,215,247,251,219,217,251,217,249,253,221,219,253,219,251,255,223,221,255,221,253,227,195,223,227,223,255,226,194,195,226,195,227,229,197,194,229,194,226,231,199,197,231,197,229,233,201,199,233,199,231,256,257,258,256,258,259,257,260,261,257,261,258,260,262,263,260,263,261,262,264,265,262,265,263,264,266,267,264,267,265,266,268,269,266,269,267,268,270,271,268,271,269,270,272,273,270,273,271,272,274,275,272,275,273,274,276,277,274,277,275,276,278,279,276,279,277,278,280,281,278,281,279,280,282,283,280,283,281,282,284,285,282,285,283,284,286,287,284,287,285,286,256,259,286,259,287,288,289,290,288,290,291,289,292,293,289,293,290,292,294,295,292,295,293,294,296,297,294,297,295,296,298,299,296,299,297,298,300,301,298,301,299,300,302,303,300,303,301,302,304,305,302,305,303,304,306,307,304,307,305,306,308,309,306,309,307,308,310,311,308,311,309,310,312,313,310,313,311,312,314,315,312,315,313,314,316,317,314,317,315,316,318,319,316,319,317,318,288,291,318,291,319,299,267,265,299,265,297,301,269,267,301,267,299,303,271,269,303,269,301,305,273,271,305,271,303,307,275,273,307,273,305,309,277,275,309,275,307,311,279,277,311,277,309,313,281,279,313,279,311,315,283,281,315,281,313,317,285,283,317,283,315,319,287,285,319,285,317,291,259,287,291,287,319,290,258,259,290,259,291,293,261,258,293,258,290,295,263,261,295,261,293,297,265,263,297,263,295,320,321,322,320,322,323,321,324,325,321,325,322,324,326,327,324,327,325,326,328,329,326,329,327,328,330,331,328,331,329,330,332,333,330,333,331,332,334,335,332,335,333,334,336,337,334,337,335,336,338,339,336,339,337,338,340,341,338,341,339,340,342,343,340,343,341,342,344,345,342,345,343,344,346,347,344,347,345,346,348,349,346,349,347,348,350,351,348,351,349,350,320,323,350,323,351,352,353,354,352,354,355,353,356,357,353,357,354,356,358,359,356,359,357,358,360,361,358,361,359,360,362,363,360,363,361,362,364,365,362,365,363,364,366,367,364,367,365,366,368,369,366,369,367,368,370,371,368,371,369,370,372,373,370,373,371,372,374,375,372,375,373,374,376,377,374,377,375,376,378,379,376,379,377,378,380,381,378,381,379,380,382,383,380,383,381,382,352,355,382,355,383,363,331,329,363,329,361,365,333,331,365,331,363,367,335,333,367,333,365,369,337,335,369,335,367,371,339,337,371,337,369,373,341,339,373,339,371,375,343,341,375,341,373,377,345,343,377,343,375,379,347,345,379,345,377,381,349,347,381,347,379,383,351,349,383,349,381,355,323,351,355,351,383,354,322,323,354,323,355,357,325,322,357,322,354,359,327,325,359,325,357,361,329,327,361,327,359,384,385,386,384,386,387,385,388,389,385,389,386,388,390,391,388,391,389,390,392,393,390,393,391,392,394,395,392,395,393,394,396,397,394,397,395,396,398,399,396,399,397,398,400,401,398,401,399,400,402,403,400,403,401,402,404,405,402,405,403,404,406,407,404,407,405,406,408,409,406,409,407,408,410,411,408,411,409,410,412,413,410,413,411,412,414,415,412,415,413,414,384,387,414,387,415,416,417,418,416,418,419,417,420,421,417,421,418,420,422,423,420,423,421,422,424,425,422,425,423,424,426,427,424,427,425,426,428,429,426,429,427,428,430,431,428,431,429,430,432,433,430,433,431,432,434,435,432,435,433,434,436,437,434,437,435,436,438,439,436,439,437,438,440,441,438,441,439,440,442,443,440,443,441,442,444,445,442,445,443,444,446,447,444,447,445,446,416,419,446,419,447,427,395,393,427,393,425,429,397,395,429,395,427,431,399,397,431,397,429,433,401,399,433,399,431,435,403,401,435,401,433,437,405,403,437,403,435,439,407,405,439,405,437,441,409,407,441,407,439,443,411,409,443,409,441,445,413,411,445,411,443,447,415,413,447,413,445,419,387,415,419,415,447,418,386,387,418,387,419,421,389,386,421,386,418,423,391,389,423,389,421,425,393,391,425,391,423,448,449,450,448,450,451,449,452,453,449,453,450,452,454,455,452,455,453,454,456,457,454,457,455,456,458,459,456,459,457,458,460,461,458,461,459,460,462,463,460,463,461,462,464,465,462,465,463,464,466,467,464,467,465,466,468,469,466,469,467,468,470,471,468,471,469,470,472,473,470,473,471,472,474,475,472,475,473,474,476,477,474,477,475,476,478,479,476,479,477,478,448,451,478,451,479,480,481,482,480,482,483,481,484,485,481,485,482,484,486,487,484,487,485,486,488,489,486,489,487,488,490,491,488,491,489,490,492,493,490,493,491,492,494,495,492,495,493,494,496,497,494,497,495,496,498,499,496,499,497,498,500,501,498,501,499,500,502,503,500,503,501,502,504,505,502,505,503,504,506,507,504,507,505,506,508,509,506,509,507,508,510,511,508,511,509,510,480,483,510,483,511,491,459,457,491,457,489,493,461,459,493,459,491,495,463,461,495,461,493,497,465,463,497,463,495,499,467,465,499,465,497,501,469,467,501,467,499,503,471,469,503,469,501,505,473,471,505,471,503,507,475,473,507,473,505,509,477,475,509,475,507,511,479,477,511,477,509,483,451,479,483,479,511,482,450,451,482,451,483,485,453,450,485,450,482,487,455,453,487,453,485,489,457,455,489,455,487,512,513,514,512,514,515,513,516,517,513,517,514,516,518,519,516,519,517,518,520,521,518,521,519,520,522,523,520,523,521,522,524,525,522,525,523,524,526,527,524,527,525,526,528,529,526,529,527,528,530,531,528,531,529,530,532,533,530,533,531,532,534,535,532,535,533,534,536,537,534,537,535,536,538,539,536,539,537,538,540,541,538,541,539,540,542,543,540,543,541,542,512,515,542,515,543,544,545,546,544,546,547,545,548,549,545,549,546,548,550,551,548,551,549,550,552,553,550,553,551,552,554,555,552,555,553,554,556,557,554,557,555,556,558,559,556,559,557,558,560,561,558,561,559,560,562,563,560,563,561,562,564,565,562,565,563,564,566,567,564,567,565,566,568,569,566,569,567,568,570,571,568,571,569,570,572,573,570,573,571,572,574,575,572,575,573,574,544,547,574,547,575,555,523,521,555,521,553,557,525,523,557,523,555,559,527,525,559,525,557,561,529,527,561,527,559,563,531,529,563,529,561,565,533,531,565,531,563,567,535,533,567,533,565,569,537,535,569,535,567,571,539,537,571,537,569,573,541,539,573,539,571,575,543,541,575,541,573,547,515,543,547,543,575,546,514,515,546,515,547,549,517,514,549,514,546,551,519,517,551,517,549,553,521,519,553,519,551,576,577,578,576,578,579,577,580,581,577,581,578,580,582,583,580,583,581,582,584,585,582,585,583,584,586,587,584,587,585,586,588,589,586,589,587,588,590,591,588,591,589,590,592,593,590,593,591,592,594,595,592,595,593,594,596,597,594,597,595,596,598,599,596,599,597,598,600,601,598,601,599,600,602,603,600,603,601,602,604,605,602,605,603,604,606,607,604,607,605,606,576,579,606,579,607,608,609,610,608,610,611,609,612,613,609,613,610,612,614,615,612,615,613,614,616,617,614,617,615,616,618,619,616,619,617,618,620,621,618,621,619,620,622,623,620,623,621,622,624,625,622,625,623,624,626,627,624,627,625,626,628,629,626,629,627,628,630,631,628,631,629,630,632,633,630,633,631,632,634,635,632,635,633,634,636,637,634,637,635,636,638,639,636,639,637,638,608,611,638,611,639,619,587,585,619,585,617,621,589,587,621,587,619,623,591,589,623,589,621,625,593,591,625,591,623,627,595,593,627,593,625,629,597,595,629,595,627,631,599,597,631,597,629,633,601,599,633,599,631,635,603,601,635,601,633,637,605,603,637,603,635,639,607,605,639,605,637,611,579,607,611,607,639,610,578,579,610,579,611,613,581,578,613,578,610,615,583,581,615,581,613,617,585,583,617,583,615,640,641,642,640,642,643,641,644,645,641,645,642,644,646,647,644,647,645,646,648,649,646,649,647,648,650,651,648,651,649,650,652,653,650,653,651,652,654,655,652,655,653,654,656,657,654,657,655,656,658,659,656,659,657,658,660,661,658,661,659,660,662,663,660,663,661,662,664,665,662,665,663,664,666,667,664,667,665,666,668,669,666,669,667,668,670,671,668,671,669,670,640,643,670,643,671,672,673,674,672,674,675,673,676,677,673,677,674,676,678,679,676,679,677,678,680,681,678,681,679,680,682,683,680,683,681,682,684,685,682,685,683,684,686,687,684,687,685,686,688,689,686,689,687,688,690,691,688,691,689,690,692,693,690,693,691,692,694,695,692,695,693,694,696,697,694,697,695,696,698,699,696,699,697,698,700,701,698,701,699,700,702,703,700,703,701,702,672,675,702,675,703,683,651,649,683,649,681,685,653,651,685,651,683,687,655,653,687,653,685,689,657,655,689,655,687,691,659,657,691,657,689,693,661,659,693,659,691,695,663,661,695,661,693,697,665,663,697,663,695,699,667,665,699,665,697,701,669,667,701,667,699,703,671,669,703,669,701,675,643,671,675,671,703,674,642,643,674,643,675,677,645,642,677,642,674,679,647,645,679,645,677,681,649,647,681,647,679,704,705,706,704,706,707,705,708,709,705,709,706,708,710,711,708,711,709,710,712,713,710,713,711,712,714,715,712,715,713,714,716,717,714,717,715,716,718,719,716,719,717,718,720,721,718,721,719,720,722,723,720,723,721,722,724,725,722,725,723,724,726,727,724,727,725,726,728,729,726,729,727,728,730,731,728,731,729,730,732,733,730,733,731,732,734,735,732,735,733,734,704,707,734,707,735,736,737,738,736,738,739,737,740,741,737,741,738,740,742,743,740,743,741,742,744,745,742,745,743,744,746,747,744,747,745,746,748,749,746,749,747,748,750,751,748,751,749,750,752,753,750,753,751,752,754,755,752,755,753,754,756,757,754,757,755,756,758,759,756,759,757,758,760,761,758,761,759,760,762,763,760,763,761,762,764,765,762,765,763,764,766,767,764,767,765,766,736,739,766,739,767,747,715,713,747,713,745,749,717,715,749,715,747,751,719,717,751,717,749,753,721,719,753,719,751,755,723,721,755,721,753,757,725,723,757,723,755,759,727,725,759,725,757,761,729,727,761,727,759,763,731,729,763,729,761,765,733,731,765,731,763,767,735,733,767,733,765,739,707,735,739,735,767,738,706,707,738,707,739,741,709,706,741,706,738,743,711,709,743,709,741,745,713,711,745,711,743,768,769,770,768,770,771,769,772,773,769,773,770,772,774,775,772,775,773,774,776,777,774,777,775,776,778,779,776,779,777,778,780,781,778,781,779,780,782,783,780,783,781,782,784,785,782,785,783,784,786,787,784,787,785,786,788,789,786,789,787,788,790,791,788,791,789,790,792,793,790,793,791,792,794,795,792,795,793,794,796,797,794,797,795,796,798,799,796,799,797,798,768,771,798,771,799,800,801,802,800,802,803,801,804,805,801,805,802,804,806,807,804,807,805,806,808,809,806,809,807,808,810,811,808,811,809,810,812,813,810,813,811,812,814,815,812,815,813,814,816,817,814,817,815,816,818,819,816,819,817,818,820,821,818,821,819,820,822,823,820,823,821,822,824,825,822,825,823,824,826,827,824,827,825,826,828,829,826,829,827,828,830,831,828,831,829,830,800,803,830,803,831,811,779,777,811,777,809,813,781,779,813,779,811,815,783,781,815,781,813,817,785,783,817,783,815,819,787,785,819,785,817,821,789,787,821,787,819,823,791,789,823,789,821,825,793,791,825,791,823,827,795,793,827,793,825,829,797,795,829,795,827,831,799,797,831,797,829,803,771,799,803,799,831,802,770,771,802,771,803,805,773,770,805,770,802,807,775,773,807,773,805,809,777,775,809,775,807,832,833,834,832,834,835,833,836,837,833,837,834,836,838,839,836,839,837,838,840,841,838,841,839,840,842,843,840,843,841,842,844,845,842,845,843,844,846,847,844,847,845,846,848,849,846,849,847,848,850,851,848,851,849,850,852,853,850,853,851,852,854,855,852,855,853,854,856,857,854,857,855,856,858,859,856,859,857,858,860,861,858,861,859,860,862,863,860,863,861,862,832,835,862,835,863,864,865,866,864,866,867,865,868,869,865,869,866,868,870,871,868,871,869,870,872,873,870,873,871,872,874,875,872,875,873,874,876,877,874,877,875,876,878,879,876,879,877,878,880,881,878,881,879,880,882,883,880,883,881,882,884,885,882,885,883,884,886,887,884,887,885,886,888,889,886,889,887,888,890,891,888,891,889,890,892,893,890,893,891,892,894,895,892,895,893,894,864,867,894,867,895,875,843,841,875,841,873,877,845,843,877,843,875,879,847,845,879,845,877,881,849,847,881,847,879,883,851,849,883,849,881,885,853,851,885,851,883,887,855,853,887,853,885,889,857,855,889,855,887,891,859,857,891,857,889,893,861,859,893,859,891,895,863,861,895,861,893,867,835,863,867,863,895,866,834,835,866,835,867,869,837,834,869,834,866,871,839,837,871,837,869,873,841,839,873,839,871,896,897,898,896,898,899,897,900,901,897,901,898,900,902,903,900,903,901,902,904,905,902,905,903,904,906,907,904,907,905,906,908,909,906,909,907,908,910,911,908,911,909,910,912,913,910,913,911,912,914,915,912,915,913,914,916,917,914,917,915,916,918,919,916,919,917,918,920,921,918,921,919,920,922,923,920,923,921,922,924,925,922,925,923,924,926,927,924,927,925,926,896,899,926,899,927,928,929,930,928,930,931,929,932,933,929,933,930,932,934,935,932,935,933,934,936,937,934,937,935,936,938,939,936,939,937,938,940,941,938,941,939,940,942,943,940,943,941,942,944,945,942,945,943,944,946,947,944,947,945,946,948,949,946,949,947,948,950,951,948,951,949,950,952,953,950,953,951,952,954,955,952,955,953,954,956,957,954,957,955,956,958,959,956,959,957,958,928,931,958,931,959,939,907,905,939,905,937,941,909,907,941,907,939,943,911,909,943,909,941,945,913,911,945,911,943,947,915,913,947,913,945,949,917,915,949,915,947,951,919,917,951,917,949,953,921,919,953,919,951,955,923,921,955,921,953,957,925,923,957,923,955,959,927,925,959,925,957,931,899,927,931,927,959,930,898,899,930,899,931,933,901,898,933,898,930,935,903,901,935,901,933,937,905,903,937,903,935,960,961,962,960,962,963,961,964,965,961,965,962,964,966,967,964,967,965,966,968,969,966,969,967,968,970,971,968,971,969,970,972,973,970,973,971,972,974,975,972,975,973,974,976,977,974,977,975,976,978,979,976,979,977,978,980,981,978,981,979,980,982,983,980,983,981,982,984,985,982,985,983,984,986,987,984,987,985,986,988,989,986,989,987,988,990,991,988,991,989,990,960,963,990,963,991,992,993,994,992,994,995,993,996,997,993,997,994,996,998,999,996,999,997,998,1e3,1001,998,1001,999,1e3,1002,1003,1e3,1003,1001,1002,1004,1005,1002,1005,1003,1004,1006,1007,1004,1007,1005,1006,1008,1009,1006,1009,1007,1008,1010,1011,1008,1011,1009,1010,1012,1013,1010,1013,1011,1012,1014,1015,1012,1015,1013,1014,1016,1017,1014,1017,1015,1016,1018,1019,1016,1019,1017,1018,1020,1021,1018,1021,1019,1020,1022,1023,1020,1023,1021,1022,992,995,1022,995,1023,1003,971,969,1003,969,1001,1005,973,971,1005,971,1003,1007,975,973,1007,973,1005,1009,977,975,1009,975,1007,1011,979,977,1011,977,1009,1013,981,979,1013,979,1011,1015,983,981,1015,981,1013,1017,985,983,1017,983,1015,1019,987,985,1019,985,1017,1021,989,987,1021,987,1019,1023,991,989,1023,989,1021,995,963,991,995,991,1023,994,962,963,994,963,995,997,965,962,997,962,994,999,967,965,999,965,997,1001,969,967,1001,967,999,1024,1025,1026,1024,1026,1027,1025,1028,1029,1025,1029,1026,1028,1030,1031,1028,1031,1029,1030,1032,1033,1030,1033,1031,1032,1034,1035,1032,1035,1033,1034,1036,1037,1034,1037,1035,1036,1038,1039,1036,1039,1037,1038,1040,1041,1038,1041,1039,1040,1042,1043,1040,1043,1041,1042,1044,1045,1042,1045,1043,1044,1046,1047,1044,1047,1045,1046,1048,1049,1046,1049,1047,1048,1050,1051,1048,1051,1049,1050,1052,1053,1050,1053,1051,1052,1054,1055,1052,1055,1053,1054,1024,1027,1054,1027,1055,1056,1057,1058,1056,1058,1059,1057,1060,1061,1057,1061,1058,1060,1062,1063,1060,1063,1061,1062,1064,1065,1062,1065,1063,1064,1066,1067,1064,1067,1065,1066,1068,1069,1066,1069,1067,1068,1070,1071,1068,1071,1069,1070,1072,1073,1070,1073,1071,1072,1074,1075,1072,1075,1073,1074,1076,1077,1074,1077,1075,1076,1078,1079,1076,1079,1077,1078,1080,1081,1078,1081,1079,1080,1082,1083,1080,1083,1081,1082,1084,1085,1082,1085,1083,1084,1086,1087,1084,1087,1085,1086,1056,1059,1086,1059,1087,1067,1035,1033,1067,1033,1065,1069,1037,1035,1069,1035,1067,1071,1039,1037,1071,1037,1069,1073,1041,1039,1073,1039,1071,1075,1043,1041,1075,1041,1073,1077,1045,1043,1077,1043,1075,1079,1047,1045,1079,1045,1077,1081,1049,1047,1081,1047,1079,1083,1051,1049,1083,1049,1081,1085,1053,1051,1085,1051,1083,1087,1055,1053,1087,1053,1085,1059,1027,1055,1059,1055,1087,1058,1026,1027,1058,1027,1059,1061,1029,1026,1061,1026,1058,1063,1031,1029,1063,1029,1061,1065,1033,1031,1065,1031,1063,1088,1089,1090,1088,1090,1091,1089,1092,1093,1089,1093,1090,1092,1094,1095,1092,1095,1093,1094,1096,1097,1094,1097,1095,1096,1098,1099,1096,1099,1097,1098,1100,1101,1098,1101,1099,1100,1102,1103,1100,1103,1101,1102,1104,1105,1102,1105,1103,1104,1106,1107,1104,1107,1105,1106,1108,1109,1106,1109,1107,1108,1110,1111,1108,1111,1109,1110,1112,1113,1110,1113,1111,1112,1114,1115,1112,1115,1113,1114,1116,1117,1114,1117,1115,1116,1118,1119,1116,1119,1117,1118,1088,1091,1118,1091,1119,1120,1121,1122,1120,1122,1123,1121,1124,1125,1121,1125,1122,1124,1126,1127,1124,1127,1125,1126,1128,1129,1126,1129,1127,1128,1130,1131,1128,1131,1129,1130,1132,1133,1130,1133,1131,1132,1134,1135,1132,1135,1133,1134,1136,1137,1134,1137,1135,1136,1138,1139,1136,1139,1137,1138,1140,1141,1138,1141,1139,1140,1142,1143,1140,1143,1141,1142,1144,1145,1142,1145,1143,1144,1146,1147,1144,1147,1145,1146,1148,1149,1146,1149,1147,1148,1150,1151,1148,1151,1149,1150,1120,1123,1150,1123,1151,1131,1099,1097,1131,1097,1129,1133,1101,1099,1133,1099,1131,1135,1103,1101,1135,1101,1133,1137,1105,1103,1137,1103,1135,1139,1107,1105,1139,1105,1137,1141,1109,1107,1141,1107,1139,1143,1111,1109,1143,1109,1141,1145,1113,1111,1145,1111,1143,1147,1115,1113,1147,1113,1145,1149,1117,1115,1149,1115,1147,1151,1119,1117,1151,1117,1149,1123,1091,1119,1123,1119,1151,1122,1090,1091,1122,1091,1123,1125,1093,1090,1125,1090,1122,1127,1095,1093,1127,1093,1125,1129,1097,1095,1129,1095,1127,1152,1153,1154,1152,1154,1155,1153,1156,1157,1153,1157,1154,1156,1158,1159,1156,1159,1157,1158,1160,1161,1158,1161,1159,1160,1162,1163,1160,1163,1161,1162,1164,1165,1162,1165,1163,1164,1166,1167,1164,1167,1165,1166,1168,1169,1166,1169,1167,1168,1170,1171,1168,1171,1169,1170,1172,1173,1170,1173,1171,1172,1174,1175,1172,1175,1173,1174,1176,1177,1174,1177,1175,1176,1178,1179,1176,1179,1177,1178,1180,1181,1178,1181,1179,1180,1182,1183,1180,1183,1181,1182,1152,1155,1182,1155,1183,1184,1185,1186,1184,1186,1187,1185,1188,1189,1185,1189,1186,1188,1190,1191,1188,1191,1189,1190,1192,1193,1190,1193,1191,1192,1194,1195,1192,1195,1193,1194,1196,1197,1194,1197,1195,1196,1198,1199,1196,1199,1197,1198,1200,1201,1198,1201,1199,1200,1202,1203,1200,1203,1201,1202,1204,1205,1202,1205,1203,1204,1206,1207,1204,1207,1205,1206,1208,1209,1206,1209,1207,1208,1210,1211,1208,1211,1209,1210,1212,1213,1210,1213,1211,1212,1214,1215,1212,1215,1213,1214,1184,1187,1214,1187,1215,1195,1163,1161,1195,1161,1193,1197,1165,1163,1197,1163,1195,1199,1167,1165,1199,1165,1197,1201,1169,1167,1201,1167,1199,1203,1171,1169,1203,1169,1201,1205,1173,1171,1205,1171,1203,1207,1175,1173,1207,1173,1205,1209,1177,1175,1209,1175,1207,1211,1179,1177,1211,1177,1209,1213,1181,1179,1213,1179,1211,1215,1183,1181,1215,1181,1213,1187,1155,1183,1187,1183,1215,1186,1154,1155,1186,1155,1187,1189,1157,1154,1189,1154,1186,1191,1159,1157,1191,1157,1189,1193,1161,1159,1193,1159,1191,1216,1217,1218,1216,1218,1219,1217,1220,1221,1217,1221,1218,1220,1222,1223,1220,1223,1221,1222,1224,1225,1222,1225,1223,1224,1226,1227,1224,1227,1225,1226,1228,1229,1226,1229,1227,1228,1230,1231,1228,1231,1229,1230,1232,1233,1230,1233,1231,1232,1234,1235,1232,1235,1233,1234,1236,1237,1234,1237,1235,1236,1238,1239,1236,1239,1237,1238,1240,1241,1238,1241,1239,1240,1242,1243,1240,1243,1241,1242,1244,1245,1242,1245,1243,1244,1246,1247,1244,1247,1245,1246,1216,1219,1246,1219,1247,1248,1249,1250,1248,1250,1251,1249,1252,1253,1249,1253,1250,1252,1254,1255,1252,1255,1253,1254,1256,1257,1254,1257,1255,1256,1258,1259,1256,1259,1257,1258,1260,1261,1258,1261,1259,1260,1262,1263,1260,1263,1261,1262,1264,1265,1262,1265,1263,1264,1266,1267,1264,1267,1265,1266,1268,1269,1266,1269,1267,1268,1270,1271,1268,1271,1269,1270,1272,1273,1270,1273,1271,1272,1274,1275,1272,1275,1273,1274,1276,1277,1274,1277,1275,1276,1278,1279,1276,1279,1277,1278,1248,1251,1278,1251,1279,1259,1227,1225,1259,1225,1257,1261,1229,1227,1261,1227,1259,1263,1231,1229,1263,1229,1261,1265,1233,1231,1265,1231,1263,1267,1235,1233,1267,1233,1265,1269,1237,1235,1269,1235,1267,1271,1239,1237,1271,1237,1269,1273,1241,1239,1273,1239,1271,1275,1243,1241,1275,1241,1273,1277,1245,1243,1277,1243,1275,1279,1247,1245,1279,1245,1277,1251,1219,1247,1251,1247,1279,1250,1218,1219,1250,1219,1251,1253,1221,1218,1253,1218,1250,1255,1223,1221,1255,1221,1253,1257,1225,1223,1257,1223,1255,1280,1281,1282,1280,1282,1283,1281,1284,1285,1281,1285,1282,1284,1286,1287,1284,1287,1285,1286,1288,1289,1286,1289,1287,1288,1290,1291,1288,1291,1289,1290,1292,1293,1290,1293,1291,1292,1294,1295,1292,1295,1293,1294,1296,1297,1294,1297,1295,1296,1298,1299,1296,1299,1297,1298,1300,1301,1298,1301,1299,1300,1302,1303,1300,1303,1301,1302,1304,1305,1302,1305,1303,1304,1306,1307,1304,1307,1305,1306,1308,1309,1306,1309,1307,1308,1310,1311,1308,1311,1309,1310,1280,1283,1310,1283,1311,1312,1313,1314,1312,1314,1315,1313,1316,1317,1313,1317,1314,1316,1318,1319,1316,1319,1317,1318,1320,1321,1318,1321,1319,1320,1322,1323,1320,1323,1321,1322,1324,1325,1322,1325,1323,1324,1326,1327,1324,1327,1325,1326,1328,1329,1326,1329,1327,1328,1330,1331,1328,1331,1329,1330,1332,1333,1330,1333,1331,1332,1334,1335,1332,1335,1333,1334,1336,1337,1334,1337,1335,1336,1338,1339,1336,1339,1337,1338,1340,1341,1338,1341,1339,1340,1342,1343,1340,1343,1341,1342,1312,1315,1342,1315,1343,1323,1291,1289,1323,1289,1321,1325,1293,1291,1325,1291,1323,1327,1295,1293,1327,1293,1325,1329,1297,1295,1329,1295,1327,1331,1299,1297,1331,1297,1329,1333,1301,1299,1333,1299,1331,1335,1303,1301,1335,1301,1333,1337,1305,1303,1337,1303,1335,1339,1307,1305,1339,1305,1337,1341,1309,1307,1341,1307,1339,1343,1311,1309,1343,1309,1341,1315,1283,1311,1315,1311,1343,1314,1282,1283,1314,1283,1315,1317,1285,1282,1317,1282,1314,1319,1287,1285,1319,1285,1317,1321,1289,1287,1321,1287,1319,1344,1345,1346,1344,1346,1347,1345,1348,1349,1345,1349,1346,1348,1350,1351,1348,1351,1349,1350,1352,1353,1350,1353,1351,1352,1354,1355,1352,1355,1353,1354,1356,1357,1354,1357,1355,1356,1358,1359,1356,1359,1357,1358,1360,1361,1358,1361,1359,1360,1362,1363,1360,1363,1361,1362,1364,1365,1362,1365,1363,1364,1366,1367,1364,1367,1365,1366,1368,1369,1366,1369,1367,1368,1370,1371,1368,1371,1369,1370,1372,1373,1370,1373,1371,1372,1374,1375,1372,1375,1373,1374,1344,1347,1374,1347,1375,1376,1377,1378,1376,1378,1379,1377,1380,1381,1377,1381,1378,1380,1382,1383,1380,1383,1381,1382,1384,1385,1382,1385,1383,1384,1386,1387,1384,1387,1385,1386,1388,1389,1386,1389,1387,1388,1390,1391,1388,1391,1389,1390,1392,1393,1390,1393,1391,1392,1394,1395,1392,1395,1393,1394,1396,1397,1394,1397,1395,1396,1398,1399,1396,1399,1397,1398,1400,1401,1398,1401,1399,1400,1402,1403,1400,1403,1401,1402,1404,1405,1402,1405,1403,1404,1406,1407,1404,1407,1405,1406,1376,1379,1406,1379,1407,1387,1355,1353,1387,1353,1385,1389,1357,1355,1389,1355,1387,1391,1359,1357,1391,1357,1389,1393,1361,1359,1393,1359,1391,1395,1363,1361,1395,1361,1393,1397,1365,1363,1397,1363,1395,1399,1367,1365,1399,1365,1397,1401,1369,1367,1401,1367,1399,1403,1371,1369,1403,1369,1401,1405,1373,1371,1405,1371,1403,1407,1375,1373,1407,1373,1405,1379,1347,1375,1379,1375,1407,1378,1346,1347,1378,1347,1379,1381,1349,1346,1381,1346,1378,1383,1351,1349,1383,1349,1381,1385,1353,1351,1385,1351,1383,1408,1409,1410,1408,1410,1411,1409,1412,1413,1409,1413,1410,1412,1414,1415,1412,1415,1413,1414,1416,1417,1414,1417,1415,1416,1418,1419,1416,1419,1417,1418,1420,1421,1418,1421,1419,1420,1422,1423,1420,1423,1421,1422,1424,1425,1422,1425,1423,1424,1426,1427,1424,1427,1425,1426,1428,1429,1426,1429,1427,1428,1430,1431,1428,1431,1429,1430,1432,1433,1430,1433,1431,1432,1434,1435,1432,1435,1433,1434,1436,1437,1434,1437,1435,1436,1438,1439,1436,1439,1437,1438,1408,1411,1438,1411,1439,1440,1441,1442,1440,1442,1443,1441,1444,1445,1441,1445,1442,1444,1446,1447,1444,1447,1445,1446,1448,1449,1446,1449,1447,1448,1450,1451,1448,1451,1449,1450,1452,1453,1450,1453,1451,1452,1454,1455,1452,1455,1453,1454,1456,1457,1454,1457,1455,1456,1458,1459,1456,1459,1457,1458,1460,1461,1458,1461,1459,1460,1462,1463,1460,1463,1461,1462,1464,1465,1462,1465,1463,1464,1466,1467,1464,1467,1465,1466,1468,1469,1466,1469,1467,1468,1470,1471,1468,1471,1469,1470,1440,1443,1470,1443,1471,1451,1419,1417,1451,1417,1449,1453,1421,1419,1453,1419,1451,1455,1423,1421,1455,1421,1453,1457,1425,1423,1457,1423,1455,1459,1427,1425,1459,1425,1457,1461,1429,1427,1461,1427,1459,1463,1431,1429,1463,1429,1461,1465,1433,1431,1465,1431,1463,1467,1435,1433,1467,1433,1465,1469,1437,1435,1469,1435,1467,1471,1439,1437,1471,1437,1469,1443,1411,1439,1443,1439,1471,1442,1410,1411,1442,1411,1443,1445,1413,1410,1445,1410,1442,1447,1415,1413,1447,1413,1445,1449,1417,1415,1449,1415,1447,1472,1473,1474,1472,1474,1475,1473,1476,1477,1473,1477,1474,1476,1478,1479,1476,1479,1477,1478,1480,1481,1478,1481,1479,1480,1482,1483,1480,1483,1481,1482,1484,1485,1482,1485,1483,1484,1486,1487,1484,1487,1485,1486,1488,1489,1486,1489,1487,1488,1490,1491,1488,1491,1489,1490,1492,1493,1490,1493,1491,1492,1494,1495,1492,1495,1493,1494,1496,1497,1494,1497,1495,1496,1498,1499,1496,1499,1497,1498,1500,1501,1498,1501,1499,1500,1502,1503,1500,1503,1501,1502,1472,1475,1502,1475,1503,1504,1505,1506,1504,1506,1507,1505,1508,1509,1505,1509,1506,1508,1510,1511,1508,1511,1509,1510,1512,1513,1510,1513,1511,1512,1514,1515,1512,1515,1513,1514,1516,1517,1514,1517,1515,1516,1518,1519,1516,1519,1517,1518,1520,1521,1518,1521,1519,1520,1522,1523,1520,1523,1521,1522,1524,1525,1522,1525,1523,1524,1526,1527,1524,1527,1525,1526,1528,1529,1526,1529,1527,1528,1530,1531,1528,1531,1529,1530,1532,1533,1530,1533,1531,1532,1534,1535,1532,1535,1533,1534,1504,1507,1534,1507,1535,1515,1483,1481,1515,1481,1513,1517,1485,1483,1517,1483,1515,1519,1487,1485,1519,1485,1517,1521,1489,1487,1521,1487,1519,1523,1491,1489,1523,1489,1521,1525,1493,1491,1525,1491,1523,1527,1495,1493,1527,1493,1525,1529,1497,1495,1529,1495,1527,1531,1499,1497,1531,1497,1529,1533,1501,1499,1533,1499,1531,1535,1503,1501,1535,1501,1533,1507,1475,1503,1507,1503,1535,1506,1474,1475,1506,1475,1507,1509,1477,1474,1509,1474,1506,1511,1479,1477,1511,1477,1509,1513,1481,1479,1513,1479,1511,1536,1537,1538,1536,1538,1539,1537,1540,1541,1537,1541,1538,1540,1542,1543,1540,1543,1541,1542,1544,1545,1542,1545,1543,1544,1546,1547,1544,1547,1545,1546,1548,1549,1546,1549,1547,1548,1550,1551,1548,1551,1549,1550,1552,1553,1550,1553,1551,1552,1554,1555,1552,1555,1553,1554,1556,1557,1554,1557,1555,1556,1558,1559,1556,1559,1557,1558,1560,1561,1558,1561,1559,1560,1562,1563,1560,1563,1561,1562,1564,1565,1562,1565,1563,1564,1566,1567,1564,1567,1565,1566,1536,1539,1566,1539,1567,1568,1569,1570,1568,1570,1571,1569,1572,1573,1569,1573,1570,1572,1574,1575,1572,1575,1573,1574,1576,1577,1574,1577,1575,1576,1578,1579,1576,1579,1577,1578,1580,1581,1578,1581,1579,1580,1582,1583,1580,1583,1581,1582,1584,1585,1582,1585,1583,1584,1586,1587,1584,1587,1585,1586,1588,1589,1586,1589,1587,1588,1590,1591,1588,1591,1589,1590,1592,1593,1590,1593,1591,1592,1594,1595,1592,1595,1593,1594,1596,1597,1594,1597,1595,1596,1598,1599,1596,1599,1597,1598,1568,1571,1598,1571,1599,1579,1547,1545,1579,1545,1577,1581,1549,1547,1581,1547,1579,1583,1551,1549,1583,1549,1581,1585,1553,1551,1585,1551,1583,1587,1555,1553,1587,1553,1585,1589,1557,1555,1589,1555,1587,1591,1559,1557,1591,1557,1589,1593,1561,1559,1593,1559,1591,1595,1563,1561,1595,1561,1593,1597,1565,1563,1597,1563,1595,1599,1567,1565,1599,1565,1597,1571,1539,1567,1571,1567,1599,1570,1538,1539,1570,1539,1571,1573,1541,1538,1573,1538,1570,1575,1543,1541,1575,1541,1573,1577,1545,1543,1577,1543,1575,1600,1601,1602,1600,1602,1603,1601,1604,1605,1601,1605,1602,1604,1606,1607,1604,1607,1605,1606,1608,1609,1606,1609,1607,1608,1610,1611,1608,1611,1609,1610,1612,1613,1610,1613,1611,1612,1614,1615,1612,1615,1613,1614,1616,1617,1614,1617,1615,1616,1618,1619,1616,1619,1617,1618,1620,1621,1618,1621,1619,1620,1622,1623,1620,1623,1621,1622,1624,1625,1622,1625,1623,1624,1626,1627,1624,1627,1625,1626,1628,1629,1626,1629,1627,1628,1630,1631,1628,1631,1629,1630,1600,1603,1630,1603,1631,1632,1633,1634,1632,1634,1635,1633,1636,1637,1633,1637,1634,1636,1638,1639,1636,1639,1637,1638,1640,1641,1638,1641,1639,1640,1642,1643,1640,1643,1641,1642,1644,1645,1642,1645,1643,1644,1646,1647,1644,1647,1645,1646,1648,1649,1646,1649,1647,1648,1650,1651,1648,1651,1649,1650,1652,1653,1650,1653,1651,1652,1654,1655,1652,1655,1653,1654,1656,1657,1654,1657,1655,1656,1658,1659,1656,1659,1657,1658,1660,1661,1658,1661,1659,1660,1662,1663,1660,1663,1661,1662,1632,1635,1662,1635,1663,1643,1611,1609,1643,1609,1641,1645,1613,1611,1645,1611,1643,1647,1615,1613,1647,1613,1645,1649,1617,1615,1649,1615,1647,1651,1619,1617,1651,1617,1649,1653,1621,1619,1653,1619,1651,1655,1623,1621,1655,1621,1653,1657,1625,1623,1657,1623,1655,1659,1627,1625,1659,1625,1657,1661,1629,1627,1661,1627,1659,1663,1631,1629,1663,1629,1661,1635,1603,1631,1635,1631,1663,1634,1602,1603,1634,1603,1635,1637,1605,1602,1637,1602,1634,1639,1607,1605,1639,1605,1637,1641,1609,1607,1641,1607,1639,1664,1665,1666,1664,1666,1667,1665,1668,1669,1665,1669,1666,1668,1670,1671,1668,1671,1669,1670,1672,1673,1670,1673,1671,1672,1674,1675,1672,1675,1673,1674,1676,1677,1674,1677,1675,1676,1678,1679,1676,1679,1677,1678,1680,1681,1678,1681,1679,1680,1682,1683,1680,1683,1681,1682,1684,1685,1682,1685,1683,1684,1686,1687,1684,1687,1685,1686,1688,1689,1686,1689,1687,1688,1690,1691,1688,1691,1689,1690,1692,1693,1690,1693,1691,1692,1694,1695,1692,1695,1693,1694,1664,1667,1694,1667,1695,1696,1697,1698,1696,1698,1699,1697,1700,1701,1697,1701,1698,1700,1702,1703,1700,1703,1701,1702,1704,1705,1702,1705,1703,1704,1706,1707,1704,1707,1705,1706,1708,1709,1706,1709,1707,1708,1710,1711,1708,1711,1709,1710,1712,1713,1710,1713,1711,1712,1714,1715,1712,1715,1713,1714,1716,1717,1714,1717,1715,1716,1718,1719,1716,1719,1717,1718,1720,1721,1718,1721,1719,1720,1722,1723,1720,1723,1721,1722,1724,1725,1722,1725,1723,1724,1726,1727,1724,1727,1725,1726,1696,1699,1726,1699,1727,1707,1675,1673,1707,1673,1705,1709,1677,1675,1709,1675,1707,1711,1679,1677,1711,1677,1709,1713,1681,1679,1713,1679,1711,1715,1683,1681,1715,1681,1713,1717,1685,1683,1717,1683,1715,1719,1687,1685,1719,1685,1717,1721,1689,1687,1721,1687,1719,1723,1691,1689,1723,1689,1721,1725,1693,1691,1725,1691,1723,1727,1695,1693,1727,1693,1725,1699,1667,1695,1699,1695,1727,1698,1666,1667,1698,1667,1699,1701,1669,1666,1701,1666,1698,1703,1671,1669,1703,1669,1701,1705,1673,1671,1705,1671,1703,1728,1729,1730,1728,1730,1731,1729,1732,1733,1729,1733,1730,1732,1734,1735,1732,1735,1733,1734,1736,1737,1734,1737,1735,1736,1738,1739,1736,1739,1737,1738,1740,1741,1738,1741,1739,1740,1742,1743,1740,1743,1741,1742,1744,1745,1742,1745,1743,1744,1746,1747,1744,1747,1745,1746,1748,1749,1746,1749,1747,1748,1750,1751,1748,1751,1749,1750,1752,1753,1750,1753,1751,1752,1754,1755,1752,1755,1753,1754,1756,1757,1754,1757,1755,1756,1758,1759,1756,1759,1757,1758,1728,1731,1758,1731,1759,1760,1761,1762,1760,1762,1763,1761,1764,1765,1761,1765,1762,1764,1766,1767,1764,1767,1765,1766,1768,1769,1766,1769,1767,1768,1770,1771,1768,1771,1769,1770,1772,1773,1770,1773,1771,1772,1774,1775,1772,1775,1773,1774,1776,1777,1774,1777,1775,1776,1778,1779,1776,1779,1777,1778,1780,1781,1778,1781,1779,1780,1782,1783,1780,1783,1781,1782,1784,1785,1782,1785,1783,1784,1786,1787,1784,1787,1785,1786,1788,1789,1786,1789,1787,1788,1790,1791,1788,1791,1789,1790,1760,1763,1790,1763,1791,1771,1739,1737,1771,1737,1769,1773,1741,1739,1773,1739,1771,1775,1743,1741,1775,1741,1773,1777,1745,1743,1777,1743,1775,1779,1747,1745,1779,1745,1777,1781,1749,1747,1781,1747,1779,1783,1751,1749,1783,1749,1781,1785,1753,1751,1785,1751,1783,1787,1755,1753,1787,1753,1785,1789,1757,1755,1789,1755,1787,1791,1759,1757,1791,1757,1789,1763,1731,1759,1763,1759,1791,1762,1730,1731,1762,1731,1763,1765,1733,1730,1765,1730,1762,1767,1735,1733,1767,1733,1765,1769,1737,1735,1769,1735,1767,1792,1793,1794,1792,1794,1795,1793,1796,1797,1793,1797,1794,1796,1798,1799,1796,1799,1797,1798,1800,1801,1798,1801,1799,1800,1802,1803,1800,1803,1801,1802,1804,1805,1802,1805,1803,1804,1806,1807,1804,1807,1805,1806,1808,1809,1806,1809,1807,1808,1810,1811,1808,1811,1809,1810,1812,1813,1810,1813,1811,1812,1814,1815,1812,1815,1813,1814,1816,1817,1814,1817,1815,1816,1818,1819,1816,1819,1817,1818,1820,1821,1818,1821,1819,1820,1822,1823,1820,1823,1821,1822,1792,1795,1822,1795,1823,1824,1825,1826,1824,1826,1827,1825,1828,1829,1825,1829,1826,1828,1830,1831,1828,1831,1829,1830,1832,1833,1830,1833,1831,1832,1834,1835,1832,1835,1833,1834,1836,1837,1834,1837,1835,1836,1838,1839,1836,1839,1837,1838,1840,1841,1838,1841,1839,1840,1842,1843,1840,1843,1841,1842,1844,1845,1842,1845,1843,1844,1846,1847,1844,1847,1845,1846,1848,1849,1846,1849,1847,1848,1850,1851,1848,1851,1849,1850,1852,1853,1850,1853,1851,1852,1854,1855,1852,1855,1853,1854,1824,1827,1854,1827,1855,1835,1803,1801,1835,1801,1833,1837,1805,1803,1837,1803,1835,1839,1807,1805,1839,1805,1837,1841,1809,1807,1841,1807,1839,1843,1811,1809,1843,1809,1841,1845,1813,1811,1845,1811,1843,1847,1815,1813,1847,1813,1845,1849,1817,1815,1849,1815,1847,1851,1819,1817,1851,1817,1849,1853,1821,1819,1853,1819,1851,1855,1823,1821,1855,1821,1853,1827,1795,1823,1827,1823,1855,1826,1794,1795,1826,1795,1827,1829,1797,1794,1829,1794,1826,1831,1799,1797,1831,1797,1829,1833,1801,1799,1833,1799,1831,1856,1857,1858,1856,1858,1859,1857,1860,1861,1857,1861,1858,1860,1862,1863,1860,1863,1861,1862,1864,1865,1862,1865,1863,1864,1866,1867,1864,1867,1865,1866,1868,1869,1866,1869,1867,1868,1870,1871,1868,1871,1869,1870,1872,1873,1870,1873,1871,1872,1874,1875,1872,1875,1873,1874,1876,1877,1874,1877,1875,1876,1878,1879,1876,1879,1877,1878,1880,1881,1878,1881,1879,1880,1882,1883,1880,1883,1881,1882,1884,1885,1882,1885,1883,1884,1886,1887,1884,1887,1885,1886,1856,1859,1886,1859,1887,1888,1889,1890,1888,1890,1891,1889,1892,1893,1889,1893,1890,1892,1894,1895,1892,1895,1893,1894,1896,1897,1894,1897,1895,1896,1898,1899,1896,1899,1897,1898,1900,1901,1898,1901,1899,1900,1902,1903,1900,1903,1901,1902,1904,1905,1902,1905,1903,1904,1906,1907,1904,1907,1905,1906,1908,1909,1906,1909,1907,1908,1910,1911,1908,1911,1909,1910,1912,1913,1910,1913,1911,1912,1914,1915,1912,1915,1913,1914,1916,1917,1914,1917,1915,1916,1918,1919,1916,1919,1917,1918,1888,1891,1918,1891,1919,1899,1867,1865,1899,1865,1897,1901,1869,1867,1901,1867,1899,1903,1871,1869,1903,1869,1901,1905,1873,1871,1905,1871,1903,1907,1875,1873,1907,1873,1905,1909,1877,1875,1909,1875,1907,1911,1879,1877,1911,1877,1909,1913,1881,1879,1913,1879,1911,1915,1883,1881,1915,1881,1913,1917,1885,1883,1917,1883,1915,1919,1887,1885,1919,1885,1917,1891,1859,1887,1891,1887,1919,1890,1858,1859,1890,1859,1891,1893,1861,1858,1893,1858,1890,1895,1863,1861,1895,1861,1893,1897,1865,1863,1897,1863,1895,1920,1921,1922,1920,1922,1923,1921,1924,1925,1921,1925,1922,1924,1926,1927,1924,1927,1925,1926,1928,1929,1926,1929,1927,1928,1930,1931,1928,1931,1929,1930,1932,1933,1930,1933,1931,1932,1934,1935,1932,1935,1933,1934,1936,1937,1934,1937,1935,1936,1938,1939,1936,1939,1937,1938,1940,1941,1938,1941,1939,1940,1942,1943,1940,1943,1941,1942,1944,1945,1942,1945,1943,1944,1946,1947,1944,1947,1945,1946,1948,1949,1946,1949,1947,1948,1950,1951,1948,1951,1949,1950,1920,1923,1950,1923,1951,1952,1953,1954,1952,1954,1955,1953,1956,1957,1953,1957,1954,1956,1958,1959,1956,1959,1957,1958,1960,1961,1958,1961,1959,1960,1962,1963,1960,1963,1961,1962,1964,1965,1962,1965,1963,1964,1966,1967,1964,1967,1965,1966,1968,1969,1966,1969,1967,1968,1970,1971,1968,1971,1969,1970,1972,1973,1970,1973,1971,1972,1974,1975,1972,1975,1973,1974,1976,1977,1974,1977,1975,1976,1978,1979,1976,1979,1977,1978,1980,1981,1978,1981,1979,1980,1982,1983,1980,1983,1981,1982,1952,1955,1982,1955,1983,1963,1931,1929,1963,1929,1961,1965,1933,1931,1965,1931,1963,1967,1935,1933,1967,1933,1965,1969,1937,1935,1969,1935,1967,1971,1939,1937,1971,1937,1969,1973,1941,1939,1973,1939,1971,1975,1943,1941,1975,1941,1973,1977,1945,1943,1977,1943,1975,1979,1947,1945,1979,1945,1977,1981,1949,1947,1981,1947,1979,1983,1951,1949,1983,1949,1981,1955,1923,1951,1955,1951,1983,1954,1922,1923,1954,1923,1955,1957,1925,1922,1957,1922,1954,1959,1927,1925,1959,1925,1957,1961,1929,1927,1961,1927,1959,1984,1985,1986,1984,1986,1987,1985,1988,1989,1985,1989,1986,1988,1990,1991,1988,1991,1989,1990,1992,1993,1990,1993,1991,1992,1994,1995,1992,1995,1993,1994,1996,1997,1994,1997,1995,1996,1998,1999,1996,1999,1997,1998,2e3,2001,1998,2001,1999,2e3,2002,2003,2e3,2003,2001,2002,2004,2005,2002,2005,2003,2004,2006,2007,2004,2007,2005,2006,2008,2009,2006,2009,2007,2008,2010,2011,2008,2011,2009,2010,2012,2013,2010,2013,2011,2012,2014,2015,2012,2015,2013,2014,1984,1987,2014,1987,2015,2016,2017,2018,2016,2018,2019,2017,2020,2021,2017,2021,2018,2020,2022,2023,2020,2023,2021,2022,2024,2025,2022,2025,2023,2024,2026,2027,2024,2027,2025,2026,2028,2029,2026,2029,2027,2028,2030,2031,2028,2031,2029,2030,2032,2033,2030,2033,2031,2032,2034,2035,2032,2035,2033,2034,2036,2037,2034,2037,2035,2036,2038,2039,2036,2039,2037,2038,2040,2041,2038,2041,2039,2040,2042,2043,2040,2043,2041,2042,2044,2045,2042,2045,2043,2044,2046,2047,2044,2047,2045,2046,2016,2019,2046,2019,2047,2027,1995,1993,2027,1993,2025,2029,1997,1995,2029,1995,2027,2031,1999,1997,2031,1997,2029,2033,2001,1999,2033,1999,2031,2035,2003,2001,2035,2001,2033,2037,2005,2003,2037,2003,2035,2039,2007,2005,2039,2005,2037,2041,2009,2007,2041,2007,2039,2043,2011,2009,2043,2009,2041,2045,2013,2011,2045,2011,2043,2047,2015,2013,2047,2013,2045,2019,1987,2015,2019,2015,2047,2018,1986,1987,2018,1987,2019,2021,1989,1986,2021,1986,2018,2023,1991,1989,2023,1989,2021,2025,1993,1991,2025,1991,2023,2048,2049,2050,2048,2050,2051,2049,2052,2053,2049,2053,2050,2052,2054,2055,2052,2055,2053,2054,2056,2057,2054,2057,2055,2056,2058,2059,2056,2059,2057,2058,2060,2061,2058,2061,2059,2060,2062,2063,2060,2063,2061,2062,2064,2065,2062,2065,2063,2064,2066,2067,2064,2067,2065,2066,2068,2069,2066,2069,2067,2068,2070,2071,2068,2071,2069,2070,2072,2073,2070,2073,2071,2072,2074,2075,2072,2075,2073,2074,2076,2077,2074,2077,2075,2076,2078,2079,2076,2079,2077,2078,2048,2051,2078,2051,2079,2080,2081,2082,2080,2082,2083,2081,2084,2085,2081,2085,2082,2084,2086,2087,2084,2087,2085,2086,2088,2089,2086,2089,2087,2088,2090,2091,2088,2091,2089,2090,2092,2093,2090,2093,2091,2092,2094,2095,2092,2095,2093,2094,2096,2097,2094,2097,2095,2096,2098,2099,2096,2099,2097,2098,2100,2101,2098,2101,2099,2100,2102,2103,2100,2103,2101,2102,2104,2105,2102,2105,2103,2104,2106,2107,2104,2107,2105,2106,2108,2109,2106,2109,2107,2108,2110,2111,2108,2111,2109,2110,2080,2083,2110,2083,2111,2091,2059,2057,2091,2057,2089,2093,2061,2059,2093,2059,2091,2095,2063,2061,2095,2061,2093,2097,2065,2063,2097,2063,2095,2099,2067,2065,2099,2065,2097,2101,2069,2067,2101,2067,2099,2103,2071,2069,2103,2069,2101,2105,2073,2071,2105,2071,2103,2107,2075,2073,2107,2073,2105,2109,2077,2075,2109,2075,2107,2111,2079,2077,2111,2077,2109,2083,2051,2079,2083,2079,2111,2082,2050,2051,2082,2051,2083,2085,2053,2050,2085,2050,2082,2087,2055,2053,2087,2053,2085,2089,2057,2055,2089,2055,2087,2112,2113,2114,2112,2114,2115,2113,2116,2117,2113,2117,2114,2116,2118,2119,2116,2119,2117,2118,2120,2121,2118,2121,2119,2120,2122,2123,2120,2123,2121,2122,2124,2125,2122,2125,2123,2124,2126,2127,2124,2127,2125,2126,2128,2129,2126,2129,2127,2128,2130,2131,2128,2131,2129,2130,2132,2133,2130,2133,2131,2132,2134,2135,2132,2135,2133,2134,2136,2137,2134,2137,2135,2136,2138,2139,2136,2139,2137,2138,2140,2141,2138,2141,2139,2140,2142,2143,2140,2143,2141,2142,2112,2115,2142,2115,2143,2144,2145,2146,2144,2146,2147,2145,2148,2149,2145,2149,2146,2148,2150,2151,2148,2151,2149,2150,2152,2153,2150,2153,2151,2152,2154,2155,2152,2155,2153,2154,2156,2157,2154,2157,2155,2156,2158,2159,2156,2159,2157,2158,2160,2161,2158,2161,2159,2160,2162,2163,2160,2163,2161,2162,2164,2165,2162,2165,2163,2164,2166,2167,2164,2167,2165,2166,2168,2169,2166,2169,2167,2168,2170,2171,2168,2171,2169,2170,2172,2173,2170,2173,2171,2172,2174,2175,2172,2175,2173,2174,2144,2147,2174,2147,2175,2155,2123,2121,2155,2121,2153,2157,2125,2123,2157,2123,2155,2159,2127,2125,2159,2125,2157,2161,2129,2127,2161,2127,2159,2163,2131,2129,2163,2129,2161,2165,2133,2131,2165,2131,2163,2167,2135,2133,2167,2133,2165,2169,2137,2135,2169,2135,2167,2171,2139,2137,2171,2137,2169,2173,2141,2139,2173,2139,2171,2175,2143,2141,2175,2141,2173,2147,2115,2143,2147,2143,2175,2146,2114,2115,2146,2115,2147,2149,2117,2114,2149,2114,2146,2151,2119,2117,2151,2117,2149,2153,2121,2119,2153,2119,2151,2176,2177,2178,2176,2178,2179,2177,2180,2181,2177,2181,2178,2180,2182,2183,2180,2183,2181,2182,2184,2185,2182,2185,2183,2184,2186,2187,2184,2187,2185,2186,2188,2189,2186,2189,2187,2188,2190,2191,2188,2191,2189,2190,2192,2193,2190,2193,2191,2192,2194,2195,2192,2195,2193,2194,2196,2197,2194,2197,2195,2196,2198,2199,2196,2199,2197,2198,2200,2201,2198,2201,2199,2200,2202,2203,2200,2203,2201,2202,2204,2205,2202,2205,2203,2204,2206,2207,2204,2207,2205,2206,2176,2179,2206,2179,2207,2208,2209,2210,2208,2210,2211,2209,2212,2213,2209,2213,2210,2212,2214,2215,2212,2215,2213,2214,2216,2217,2214,2217,2215,2216,2218,2219,2216,2219,2217,2218,2220,2221,2218,2221,2219,2220,2222,2223,2220,2223,2221,2222,2224,2225,2222,2225,2223,2224,2226,2227,2224,2227,2225,2226,2228,2229,2226,2229,2227,2228,2230,2231,2228,2231,2229,2230,2232,2233,2230,2233,2231,2232,2234,2235,2232,2235,2233,2234,2236,2237,2234,2237,2235,2236,2238,2239,2236,2239,2237,2238,2208,2211,2238,2211,2239,2219,2187,2185,2219,2185,2217,2221,2189,2187,2221,2187,2219,2223,2191,2189,2223,2189,2221,2225,2193,2191,2225,2191,2223,2227,2195,2193,2227,2193,2225,2229,2197,2195,2229,2195,2227,2231,2199,2197,2231,2197,2229,2233,2201,2199,2233,2199,2231,2235,2203,2201,2235,2201,2233,2237,2205,2203,2237,2203,2235,2239,2207,2205,2239,2205,2237,2211,2179,2207,2211,2207,2239,2210,2178,2179,2210,2179,2211,2213,2181,2178,2213,2178,2210,2215,2183,2181,2215,2181,2213,2217,2185,2183,2217,2183,2215,2240,2241,2242,2240,2242,2243,2240,2244,2245,2240,2245,2241,2243,2246,2244,2243,2244,2240,2242,2247,2246,2242,2246,2243,2241,2245,2247,2241,2247,2242,2248,2246,2247,2248,2247,2249,2249,2247,2245,2249,2245,2250,2248,2251,2244,2248,2244,2246,2251,2250,2245,2251,2245,2244,2252,2253,2254,2252,2254,2255,2252,2251,2250,2252,2250,2253,2255,2248,2251,2255,2251,2252,2254,2249,2248,2254,2248,2255,2253,2250,2249,2253,2249,2254,2256,2257,2258,2256,2258,2259,2257,2260,2261,2257,2261,2258,2260,2262,2263,2260,2263,2261,2262,2264,2265,2262,2265,2263,2264,2266,2267,2264,2267,2265,2266,2268,2269,2266,2269,2267,2268,2270,2271,2268,2271,2269,2270,2272,2273,2270,2273,2271,2272,2274,2275,2272,2275,2273,2274,2276,2277,2274,2277,2275,2276,2278,2279,2276,2279,2277,2278,2280,2281,2278,2281,2279,2280,2282,2283,2280,2283,2281,2282,2284,2285,2282,2285,2283,2284,2286,2287,2284,2287,2285,2286,2256,2259,2286,2259,2287,2288,2256,2257,2288,2257,2260,2288,2260,2262,2288,2262,2264,2288,2264,2266,2288,2266,2268,2288,2268,2270,2288,2270,2272,2288,2272,2274,2288,2274,2276,2288,2276,2278,2288,2278,2280,2288,2280,2282,2288,2282,2284,2288,2284,2286,2288,2286,2256,2289,2290,2291,2289,2291,2292,2290,2293,2294,2290,2294,2291,2293,2295,2296,2293,2296,2294,2295,2297,2298,2295,2298,2296,2297,2299,2300,2297,2300,2298,2299,2301,2302,2299,2302,2300,2301,2303,2304,2301,2304,2302,2303,2305,2306,2303,2306,2304,2305,2307,2308,2305,2308,2306,2307,2309,2310,2307,2310,2308,2309,2311,2312,2309,2312,2310,2311,2313,2314,2311,2314,2312,2313,2315,2316,2313,2316,2314,2315,2317,2318,2315,2318,2316,2317,2319,2320,2317,2320,2318,2319,2289,2292,2319,2292,2320,2321,2289,2290,2321,2290,2293,2321,2293,2295,2321,2295,2297,2321,2297,2299,2321,2299,2301,2321,2301,2303,2321,2303,2305,2321,2305,2307,2321,2307,2309,2321,2309,2311,2321,2311,2313,2321,2313,2315,2321,2315,2317,2321,2317,2319,2321,2319,2289,2322,2323,2324,2322,2324,2325,2323,2326,2327,2323,2327,2324,2326,2328,2329,2326,2329,2327,2328,2330,2331,2328,2331,2329,2330,2332,2333,2330,2333,2331,2332,2334,2335,2332,2335,2333,2334,2336,2337,2334,2337,2335,2336,2338,2339,2336,2339,2337,2338,2340,2341,2338,2341,2339,2340,2342,2343,2340,2343,2341,2342,2344,2345,2342,2345,2343,2344,2346,2347,2344,2347,2345,2346,2348,2349,2346,2349,2347,2348,2350,2351,2348,2351,2349,2350,2352,2353,2350,2353,2351,2352,2322,2325,2352,2325,2353,2354,2322,2323,2354,2323,2326,2354,2326,2328,2354,2328,2330,2354,2330,2332,2354,2332,2334,2354,2334,2336,2354,2336,2338,2354,2338,2340,2354,2340,2342,2354,2342,2344,2354,2344,2346,2354,2346,2348,2354,2348,2350,2354,2350,2352,2354,2352,2322,2355,2356,2357,2355,2357,2358,2356,2359,2360,2356,2360,2357,2359,2361,2362,2359,2362,2360,2361,2363,2364,2361,2364,2362,2363,2365,2366,2363,2366,2364,2365,2367,2368,2365,2368,2366,2367,2369,2370,2367,2370,2368,2369,2371,2372,2369,2372,2370,2371,2373,2374,2371,2374,2372,2373,2375,2376,2373,2376,2374,2375,2377,2378,2375,2378,2376,2377,2379,2380,2377,2380,2378,2379,2381,2382,2379,2382,2380,2381,2383,2384,2381,2384,2382,2383,2385,2386,2383,2386,2384,2385,2355,2358,2385,2358,2386,2387,2355,2356,2387,2356,2359,2387,2359,2361,2387,2361,2363,2387,2363,2365,2387,2365,2367,2387,2367,2369,2387,2369,2371,2387,2371,2373,2387,2373,2375,2387,2375,2377,2387,2377,2379,2387,2379,2381,2387,2381,2383,2387,2383,2385,2387,2385,2355,2388,2389,2390,2388,2390,2391,2389,2392,2393,2389,2393,2390,2392,2394,2395,2392,2395,2393,2394,2396,2397,2394,2397,2395,2396,2398,2399,2396,2399,2397,2398,2400,2401,2398,2401,2399,2400,2402,2403,2400,2403,2401,2402,2404,2405,2402,2405,2403,2404,2406,2407,2404,2407,2405,2406,2408,2409,2406,2409,2407,2408,2410,2411,2408,2411,2409,2410,2412,2413,2410,2413,2411,2412,2414,2415,2412,2415,2413,2414,2416,2417,2414,2417,2415,2416,2418,2419,2416,2419,2417,2418,2388,2391,2418,2391,2419,2420,2388,2389,2420,2389,2392,2420,2392,2394,2420,2394,2396,2420,2396,2398,2420,2398,2400,2420,2400,2402,2420,2402,2404,2420,2404,2406,2420,2406,2408,2420,2408,2410,2420,2410,2412,2420,2412,2414,2420,2414,2416,2420,2416,2418,2420,2418,2388,2421,2422,2423,2421,2423,2424,2422,2425,2426,2422,2426,2423,2425,2427,2428,2425,2428,2426,2427,2429,2430,2427,2430,2428,2429,2431,2432,2429,2432,2430,2431,2433,2434,2431,2434,2432,2433,2435,2436,2433,2436,2434,2435,2437,2438,2435,2438,2436,2437,2439,2440,2437,2440,2438,2439,2441,2442,2439,2442,2440,2441,2443,2444,2441,2444,2442,2443,2445,2446,2443,2446,2444,2445,2447,2448,2445,2448,2446,2447,2449,2450,2447,2450,2448,2449,2451,2452,2449,2452,2450,2451,2421,2424,2451,2424,2452,2453,2421,2422,2453,2422,2425,2453,2425,2427,2453,2427,2429,2453,2429,2431,2453,2431,2433,2453,2433,2435,2453,2435,2437,2453,2437,2439,2453,2439,2441,2453,2441,2443,2453,2443,2445,2453,2445,2447,2453,2447,2449,2453,2449,2451,2453,2451,2421,2454,2455,2456,2454,2456,2457,2455,2458,2459,2455,2459,2456,2458,2460,2461,2458,2461,2459,2460,2462,2463,2460,2463,2461,2462,2464,2465,2462,2465,2463,2464,2466,2467,2464,2467,2465,2466,2468,2469,2466,2469,2467,2468,2470,2471,2468,2471,2469,2470,2472,2473,2470,2473,2471,2472,2474,2475,2472,2475,2473,2474,2476,2477,2474,2477,2475,2476,2478,2479,2476,2479,2477,2478,2480,2481,2478,2481,2479,2480,2482,2483,2480,2483,2481,2482,2484,2485,2482,2485,2483,2484,2454,2457,2484,2457,2485,2486,2454,2455,2486,2455,2458,2486,2458,2460,2486,2460,2462,2486,2462,2464,2486,2464,2466,2486,2466,2468,2486,2468,2470,2486,2470,2472,2486,2472,2474,2486,2474,2476,2486,2476,2478,2486,2478,2480,2486,2480,2482,2486,2482,2484,2486,2484,2454,2487,2488,2489,2487,2489,2490,2488,2491,2492,2488,2492,2489,2491,2493,2494,2491,2494,2492,2493,2495,2496,2493,2496,2494,2495,2497,2498,2495,2498,2496,2497,2499,2500,2497,2500,2498,2499,2501,2502,2499,2502,2500,2501,2503,2504,2501,2504,2502,2503,2505,2506,2503,2506,2504,2505,2507,2508,2505,2508,2506,2507,2509,2510,2507,2510,2508,2509,2511,2512,2509,2512,2510,2511,2513,2514,2511,2514,2512,2513,2515,2516,2513,2516,2514,2515,2517,2518,2515,2518,2516,2517,2487,2490,2517,2490,2518,2519,2487,2488,2519,2488,2491,2519,2491,2493,2519,2493,2495,2519,2495,2497,2519,2497,2499,2519,2499,2501,2519,2501,2503,2519,2503,2505,2519,2505,2507,2519,2507,2509,2519,2509,2511,2519,2511,2513,2519,2513,2515,2519,2515,2517,2519,2517,2487,2520,2521,2522,2520,2522,2523,2521,2524,2525,2521,2525,2522,2524,2526,2527,2524,2527,2525,2526,2528,2529,2526,2529,2527,2528,2530,2531,2528,2531,2529,2530,2532,2533,2530,2533,2531,2532,2534,2535,2532,2535,2533,2534,2536,2537,2534,2537,2535,2536,2538,2539,2536,2539,2537,2538,2540,2541,2538,2541,2539,2540,2542,2543,2540,2543,2541,2542,2544,2545,2542,2545,2543,2544,2546,2547,2544,2547,2545,2546,2548,2549,2546,2549,2547,2548,2550,2551,2548,2551,2549,2550,2520,2523,2550,2523,2551,2552,2520,2521,2552,2521,2524,2552,2524,2526,2552,2526,2528,2552,2528,2530,2552,2530,2532,2552,2532,2534,2552,2534,2536,2552,2536,2538,2552,2538,2540,2552,2540,2542,2552,2542,2544,2552,2544,2546,2552,2546,2548,2552,2548,2550,2552,2550,2520,2553,2554,2555,2553,2555,2556,2554,2557,2558,2554,2558,2555,2557,2559,2560,2557,2560,2558,2559,2561,2562,2559,2562,2560,2561,2563,2564,2561,2564,2562,2563,2565,2566,2563,2566,2564,2565,2567,2568,2565,2568,2566,2567,2569,2570,2567,2570,2568,2569,2571,2572,2569,2572,2570,2571,2573,2574,2571,2574,2572,2573,2575,2576,2573,2576,2574,2575,2577,2578,2575,2578,2576,2577,2579,2580,2577,2580,2578,2579,2581,2582,2579,2582,2580,2581,2583,2584,2581,2584,2582,2583,2553,2556,2583,2556,2584,2585,2553,2554,2585,2554,2557,2585,2557,2559,2585,2559,2561,2585,2561,2563,2585,2563,2565,2585,2565,2567,2585,2567,2569,2585,2569,2571,2585,2571,2573,2585,2573,2575,2585,2575,2577,2585,2577,2579,2585,2579,2581,2585,2581,2583,2585,2583,2553,2586,2587,2588,2586,2588,2589,2587,2590,2591,2587,2591,2588,2590,2592,2593,2590,2593,2591,2592,2594,2595,2592,2595,2593,2594,2596,2597,2594,2597,2595,2596,2598,2599,2596,2599,2597,2598,2600,2601,2598,2601,2599,2600,2602,2603,2600,2603,2601,2602,2604,2605,2602,2605,2603,2604,2606,2607,2604,2607,2605,2606,2608,2609,2606,2609,2607,2608,2610,2611,2608,2611,2609,2610,2612,2613,2610,2613,2611,2612,2614,2615,2612,2615,2613,2614,2616,2617,2614,2617,2615,2616,2586,2589,2616,2589,2617,2618,2586,2587,2618,2587,2590,2618,2590,2592,2618,2592,2594,2618,2594,2596,2618,2596,2598,2618,2598,2600,2618,2600,2602,2618,2602,2604,2618,2604,2606,2618,2606,2608,2618,2608,2610,2618,2610,2612,2618,2612,2614,2618,2614,2616,2618,2616,2586,2619,2620,2621,2619,2621,2622,2620,2623,2624,2620,2624,2621,2623,2625,2626,2623,2626,2624,2625,2627,2628,2625,2628,2626,2627,2629,2630,2627,2630,2628,2629,2631,2632,2629,2632,2630,2631,2633,2634,2631,2634,2632,2633,2635,2636,2633,2636,2634,2635,2637,2638,2635,2638,2636,2637,2639,2640,2637,2640,2638,2639,2641,2642,2639,2642,2640,2641,2643,2644,2641,2644,2642,2643,2645,2646,2643,2646,2644,2645,2647,2648,2645,2648,2646,2647,2649,2650,2647,2650,2648,2649,2619,2622,2649,2622,2650,2651,2619,2620,2651,2620,2623,2651,2623,2625,2651,2625,2627,2651,2627,2629,2651,2629,2631,2651,2631,2633,2651,2633,2635,2651,2635,2637,2651,2637,2639,2651,2639,2641,2651,2641,2643,2651,2643,2645,2651,2645,2647,2651,2647,2649,2651,2649,2619,2652,2653,2654,2652,2654,2655,2653,2656,2657,2653,2657,2654,2656,2658,2659,2656,2659,2657,2658,2660,2661,2658,2661,2659,2660,2662,2663,2660,2663,2661,2662,2664,2665,2662,2665,2663,2664,2666,2667,2664,2667,2665,2666,2668,2669,2666,2669,2667,2668,2670,2671,2668,2671,2669,2670,2672,2673,2670,2673,2671,2672,2674,2675,2672,2675,2673,2674,2676,2677,2674,2677,2675,2676,2678,2679,2676,2679,2677,2678,2680,2681,2678,2681,2679,2680,2682,2683,2680,2683,2681,2682,2652,2655,2682,2655,2683,2684,2652,2653,2684,2653,2656,2684,2656,2658,2684,2658,2660,2684,2660,2662,2684,2662,2664,2684,2664,2666,2684,2666,2668,2684,2668,2670,2684,2670,2672,2684,2672,2674,2684,2674,2676,2684,2676,2678,2684,2678,2680,2684,2680,2682,2684,2682,2652,2685,2686,2687,2685,2687,2688,2686,2689,2690,2686,2690,2687,2689,2691,2692,2689,2692,2690,2691,2693,2694,2691,2694,2692,2693,2695,2696,2693,2696,2694,2695,2697,2698,2695,2698,2696,2697,2699,2700,2697,2700,2698,2699,2701,2702,2699,2702,2700,2701,2703,2704,2701,2704,2702,2703,2705,2706,2703,2706,2704,2705,2707,2708,2705,2708,2706,2707,2709,2710,2707,2710,2708,2709,2711,2712,2709,2712,2710,2711,2713,2714,2711,2714,2712,2713,2715,2716,2713,2716,2714,2715,2685,2688,2715,2688,2716,2717,2685,2686,2717,2686,2689,2717,2689,2691,2717,2691,2693,2717,2693,2695,2717,2695,2697,2717,2697,2699,2717,2699,2701,2717,2701,2703,2717,2703,2705,2717,2705,2707,2717,2707,2709,2717,2709,2711,2717,2711,2713,2717,2713,2715,2717,2715,2685,2718,2719,2720,2718,2720,2721,2719,2722,2723,2719,2723,2720,2722,2724,2725,2722,2725,2723,2724,2726,2727,2724,2727,2725,2726,2728,2729,2726,2729,2727,2728,2730,2731,2728,2731,2729,2730,2732,2733,2730,2733,2731,2732,2734,2735,2732,2735,2733,2734,2736,2737,2734,2737,2735,2736,2738,2739,2736,2739,2737,2738,2740,2741,2738,2741,2739,2740,2742,2743,2740,2743,2741,2742,2744,2745,2742,2745,2743,2744,2746,2747,2744,2747,2745,2746,2748,2749,2746,2749,2747,2748,2718,2721,2748,2721,2749,2750,2718,2719,2750,2719,2722,2750,2722,2724,2750,2724,2726,2750,2726,2728,2750,2728,2730,2750,2730,2732,2750,2732,2734,2750,2734,2736,2750,2736,2738,2750,2738,2740,2750,2740,2742,2750,2742,2744,2750,2744,2746,2750,2746,2748,2750,2748,2718,2751,2752,2753,2751,2753,2754,2752,2755,2756,2752,2756,2753,2755,2757,2758,2755,2758,2756,2757,2759,2760,2757,2760,2758,2759,2761,2762,2759,2762,2760,2761,2763,2764,2761,2764,2762,2763,2765,2766,2763,2766,2764,2765,2767,2768,2765,2768,2766,2767,2769,2770,2767,2770,2768,2769,2771,2772,2769,2772,2770,2771,2773,2774,2771,2774,2772,2773,2775,2776,2773,2776,2774,2775,2777,2778,2775,2778,2776,2777,2779,2780,2777,2780,2778,2779,2781,2782,2779,2782,2780,2781,2751,2754,2781,2754,2782,2783,2751,2752,2783,2752,2755,2783,2755,2757,2783,2757,2759,2783,2759,2761,2783,2761,2763,2783,2763,2765,2783,2765,2767,2783,2767,2769,2783,2769,2771,2783,2771,2773,2783,2773,2775,2783,2775,2777,2783,2777,2779,2783,2779,2781,2783,2781,2751,2784,2785,2786,2784,2786,2787,2785,2788,2789,2785,2789,2786,2788,2790,2791,2788,2791,2789,2790,2792,2793,2790,2793,2791,2792,2794,2795,2792,2795,2793,2794,2796,2797,2794,2797,2795,2796,2798,2799,2796,2799,2797,2798,2800,2801,2798,2801,2799,2800,2802,2803,2800,2803,2801,2802,2804,2805,2802,2805,2803,2804,2806,2807,2804,2807,2805,2806,2808,2809,2806,2809,2807,2808,2810,2811,2808,2811,2809,2810,2812,2813,2810,2813,2811,2812,2814,2815,2812,2815,2813,2814,2784,2787,2814,2787,2815,2816,2784,2785,2816,2785,2788,2816,2788,2790,2816,2790,2792,2816,2792,2794,2816,2794,2796,2816,2796,2798,2816,2798,2800,2816,2800,2802,2816,2802,2804,2816,2804,2806,2816,2806,2808,2816,2808,2810,2816,2810,2812,2816,2812,2814,2816,2814,2784,2817,2818,2819,2817,2819,2820,2818,2821,2822,2818,2822,2819,2821,2823,2824,2821,2824,2822,2823,2825,2826,2823,2826,2824,2825,2827,2828,2825,2828,2826,2827,2829,2830,2827,2830,2828,2829,2831,2832,2829,2832,2830,2831,2833,2834,2831,2834,2832,2833,2835,2836,2833,2836,2834,2835,2837,2838,2835,2838,2836,2837,2839,2840,2837,2840,2838,2839,2841,2842,2839,2842,2840,2841,2843,2844,2841,2844,2842,2843,2845,2846,2843,2846,2844,2845,2847,2848,2845,2848,2846,2847,2817,2820,2847,2820,2848,2849,2817,2818,2849,2818,2821,2849,2821,2823,2849,2823,2825,2849,2825,2827,2849,2827,2829,2849,2829,2831,2849,2831,2833,2849,2833,2835,2849,2835,2837,2849,2837,2839,2849,2839,2841,2849,2841,2843,2849,2843,2845,2849,2845,2847,2849,2847,2817,2850,2851,2852,2850,2852,2853,2851,2854,2855,2851,2855,2852,2854,2856,2857,2854,2857,2855,2856,2858,2859,2856,2859,2857,2858,2860,2861,2858,2861,2859,2860,2862,2863,2860,2863,2861,2862,2864,2865,2862,2865,2863,2864,2866,2867,2864,2867,2865,2866,2868,2869,2866,2869,2867,2868,2870,2871,2868,2871,2869,2870,2872,2873,2870,2873,2871,2872,2874,2875,2872,2875,2873,2874,2876,2877,2874,2877,2875,2876,2878,2879,2876,2879,2877,2878,2880,2881,2878,2881,2879,2880,2850,2853,2880,2853,2881,2882,2850,2851,2882,2851,2854,2882,2854,2856,2882,2856,2858,2882,2858,2860,2882,2860,2862,2882,2862,2864,2882,2864,2866,2882,2866,2868,2882,2868,2870,2882,2870,2872,2882,2872,2874,2882,2874,2876,2882,2876,2878,2882,2878,2880,2882,2880,2850,2883,2884,2885,2883,2885,2886,2884,2887,2888,2884,2888,2885,2887,2889,2890,2887,2890,2888,2889,2891,2892,2889,2892,2890,2891,2893,2894,2891,2894,2892,2893,2895,2896,2893,2896,2894,2895,2897,2898,2895,2898,2896,2897,2899,2900,2897,2900,2898,2899,2901,2902,2899,2902,2900,2901,2903,2904,2901,2904,2902,2903,2905,2906,2903,2906,2904,2905,2907,2908,2905,2908,2906,2907,2909,2910,2907,2910,2908,2909,2911,2912,2909,2912,2910,2911,2913,2914,2911,2914,2912,2913,2883,2886,2913,2886,2914,2915,2883,2884,2915,2884,2887,2915,2887,2889,2915,2889,2891,2915,2891,2893,2915,2893,2895,2915,2895,2897,2915,2897,2899,2915,2899,2901,2915,2901,2903,2915,2903,2905,2915,2905,2907,2915,2907,2909,2915,2909,2911,2915,2911,2913,2915,2913,2883,2916,2917,2918,2916,2918,2919,2917,2920,2921,2917,2921,2918,2920,2922,2923,2920,2923,2921,2922,2924,2925,2922,2925,2923,2924,2926,2927,2924,2927,2925,2926,2928,2929,2926,2929,2927,2928,2930,2931,2928,2931,2929,2930,2932,2933,2930,2933,2931,2932,2934,2935,2932,2935,2933,2934,2936,2937,2934,2937,2935,2936,2938,2939,2936,2939,2937,2938,2940,2941,2938,2941,2939,2940,2942,2943,2940,2943,2941,2942,2944,2945,2942,2945,2943,2944,2946,2947,2944,2947,2945,2946,2916,2919,2946,2919,2947,2948,2916,2917,2948,2917,2920,2948,2920,2922,2948,2922,2924,2948,2924,2926,2948,2926,2928,2948,2928,2930,2948,2930,2932,2948,2932,2934,2948,2934,2936,2948,2936,2938,2948,2938,2940,2948,2940,2942,2948,2942,2944,2948,2944,2946,2948,2946,2916,2949,2950,2951,2949,2951,2952,2950,2953,2954,2950,2954,2951,2953,2955,2956,2953,2956,2954,2955,2957,2958,2955,2958,2956,2957,2959,2960,2957,2960,2958,2959,2961,2962,2959,2962,2960,2961,2963,2964,2961,2964,2962,2963,2965,2966,2963,2966,2964,2965,2967,2968,2965,2968,2966,2967,2969,2970,2967,2970,2968,2969,2971,2972,2969,2972,2970,2971,2973,2974,2971,2974,2972,2973,2975,2976,2973,2976,2974,2975,2977,2978,2975,2978,2976,2977,2979,2980,2977,2980,2978,2979,2949,2952,2979,2952,2980,2981,2949,2950,2981,2950,2953,2981,2953,2955,2981,2955,2957,2981,2957,2959,2981,2959,2961,2981,2961,2963,2981,2963,2965,2981,2965,2967,2981,2967,2969,2981,2969,2971,2981,2971,2973,2981,2973,2975,2981,2975,2977,2981,2977,2979,2981,2979,2949,2982,2983,2984,2982,2984,2985,2983,2986,2987,2983,2987,2984,2986,2988,2989,2986,2989,2987,2988,2990,2991,2988,2991,2989,2990,2992,2993,2990,2993,2991,2992,2994,2995,2992,2995,2993,2994,2996,2997,2994,2997,2995,2996,2998,2999,2996,2999,2997,2998,3e3,3001,2998,3001,2999,3e3,3002,3003,3e3,3003,3001,3002,3004,3005,3002,3005,3003,3004,3006,3007,3004,3007,3005,3006,3008,3009,3006,3009,3007,3008,3010,3011,3008,3011,3009,3010,3012,3013,3010,3013,3011,3012,2982,2985,3012,2985,3013,3014,2982,2983,3014,2983,2986,3014,2986,2988,3014,2988,2990,3014,2990,2992,3014,2992,2994,3014,2994,2996,3014,2996,2998,3014,2998,3e3,3014,3e3,3002,3014,3002,3004,3014,3004,3006,3014,3006,3008,3014,3008,3010,3014,3010,3012,3014,3012,2982,3015,3016,3017,3015,3017,3018,3016,3019,3020,3016,3020,3017,3019,3021,3022,3019,3022,3020,3021,3023,3024,3021,3024,3022,3023,3025,3026,3023,3026,3024,3025,3027,3028,3025,3028,3026,3027,3029,3030,3027,3030,3028,3029,3031,3032,3029,3032,3030,3031,3033,3034,3031,3034,3032,3033,3035,3036,3033,3036,3034,3035,3037,3038,3035,3038,3036,3037,3039,3040,3037,3040,3038,3039,3041,3042,3039,3042,3040,3041,3043,3044,3041,3044,3042,3043,3045,3046,3043,3046,3044,3045,3015,3018,3045,3018,3046,3047,3015,3016,3047,3016,3019,3047,3019,3021,3047,3021,3023,3047,3023,3025,3047,3025,3027,3047,3027,3029,3047,3029,3031,3047,3031,3033,3047,3033,3035,3047,3035,3037,3047,3037,3039,3047,3039,3041,3047,3041,3043,3047,3043,3045,3047,3045,3015,3048,3049,3050,3048,3050,3051,3049,3052,3053,3049,3053,3050,3052,3054,3055,3052,3055,3053,3054,3056,3057,3054,3057,3055,3056,3058,3059,3056,3059,3057,3058,3060,3061,3058,3061,3059,3060,3062,3063,3060,3063,3061,3062,3064,3065,3062,3065,3063,3064,3066,3067,3064,3067,3065,3066,3068,3069,3066,3069,3067,3068,3070,3071,3068,3071,3069,3070,3072,3073,3070,3073,3071,3072,3074,3075,3072,3075,3073,3074,3076,3077,3074,3077,3075,3076,3078,3079,3076,3079,3077,3078,3048,3051,3078,3051,3079,3080,3048,3049,3080,3049,3052,3080,3052,3054,3080,3054,3056,3080,3056,3058,3080,3058,3060,3080,3060,3062,3080,3062,3064,3080,3064,3066,3080,3066,3068,3080,3068,3070,3080,3070,3072,3080,3072,3074,3080,3074,3076,3080,3076,3078,3080,3078,3048,3081,3082,3083,3081,3083,3084,3082,3085,3086,3082,3086,3083,3085,3087,3088,3085,3088,3086,3087,3089,3090,3087,3090,3088,3089,3091,3092,3089,3092,3090,3091,3093,3094,3091,3094,3092,3093,3095,3096,3093,3096,3094,3095,3097,3098,3095,3098,3096,3097,3099,3100,3097,3100,3098,3099,3101,3102,3099,3102,3100,3101,3103,3104,3101,3104,3102,3103,3105,3106,3103,3106,3104,3105,3107,3108,3105,3108,3106,3107,3109,3110,3107,3110,3108,3109,3111,3112,3109,3112,3110,3111,3081,3084,3111,3084,3112,3113,3081,3082,3113,3082,3085,3113,3085,3087,3113,3087,3089,3113,3089,3091,3113,3091,3093,3113,3093,3095,3113,3095,3097,3113,3097,3099,3113,3099,3101,3113,3101,3103,3113,3103,3105,3113,3105,3107,3113,3107,3109,3113,3109,3111,3113,3111,3081,3114,3115,3116,3114,3116,3117,3115,3118,3119,3115,3119,3116,3118,3120,3121,3118,3121,3119,3120,3122,3123,3120,3123,3121,3122,3124,3125,3122,3125,3123,3124,3126,3127,3124,3127,3125,3126,3128,3129,3126,3129,3127,3128,3130,3131,3128,3131,3129,3130,3132,3133,3130,3133,3131,3132,3134,3135,3132,3135,3133,3134,3136,3137,3134,3137,3135,3136,3138,3139,3136,3139,3137,3138,3140,3141,3138,3141,3139,3140,3142,3143,3140,3143,3141,3142,3144,3145,3142,3145,3143,3144,3114,3117,3144,3117,3145,3146,3114,3115,3146,3115,3118,3146,3118,3120,3146,3120,3122,3146,3122,3124,3146,3124,3126,3146,3126,3128,3146,3128,3130,3146,3130,3132,3146,3132,3134,3146,3134,3136,3146,3136,3138,3146,3138,3140,3146,3140,3142,3146,3142,3144,3146,3144,3114,3147,3148,3149,3147,3149,3150,3148,3151,3152,3148,3152,3149,3151,3153,3154,3151,3154,3152,3153,3155,3156,3153,3156,3154,3155,3157,3158,3155,3158,3156,3157,3159,3160,3157,3160,3158,3159,3161,3162,3159,3162,3160,3161,3163,3164,3161,3164,3162,3163,3165,3166,3163,3166,3164,3165,3167,3168,3165,3168,3166,3167,3169,3170,3167,3170,3168,3169,3171,3172,3169,3172,3170,3171,3173,3174,3171,3174,3172,3173,3175,3176,3173,3176,3174,3175,3177,3178,3175,3178,3176,3177,3147,3150,3177,3150,3178,3179,3147,3148,3179,3148,3151,3179,3151,3153,3179,3153,3155,3179,3155,3157,3179,3157,3159,3179,3159,3161,3179,3161,3163,3179,3163,3165,3179,3165,3167,3179,3167,3169,3179,3169,3171,3179,3171,3173,3179,3173,3175,3179,3175,3177,3179,3177,3147,3180,3181,3182,3180,3182,3183,3181,3184,3185,3181,3185,3182,3184,3186,3187,3184,3187,3185,3186,3188,3189,3186,3189,3187,3188,3190,3191,3188,3191,3189,3190,3192,3193,3190,3193,3191,3192,3194,3195,3192,3195,3193,3194,3196,3197,3194,3197,3195,3196,3198,3199,3196,3199,3197,3198,3200,3201,3198,3201,3199,3200,3202,3203,3200,3203,3201,3202,3204,3205,3202,3205,3203,3204,3206,3207,3204,3207,3205,3206,3208,3209,3206,3209,3207,3208,3210,3211,3208,3211,3209,3210,3180,3183,3210,3183,3211,3212,3180,3181,3212,3181,3184,3212,3184,3186,3212,3186,3188,3212,3188,3190,3212,3190,3192,3212,3192,3194,3212,3194,3196,3212,3196,3198,3212,3198,3200,3212,3200,3202,3212,3202,3204,3212,3204,3206,3212,3206,3208,3212,3208,3210,3212,3210,3180,3213,3214,3215,3213,3215,3216,3214,3217,3218,3214,3218,3215,3217,3219,3220,3217,3220,3218,3219,3221,3222,3219,3222,3220,3221,3223,3224,3221,3224,3222,3223,3225,3226,3223,3226,3224,3225,3227,3228,3225,3228,3226,3227,3229,3230,3227,3230,3228,3229,3231,3232,3229,3232,3230,3231,3233,3234,3231,3234,3232,3233,3235,3236,3233,3236,3234,3235,3237,3238,3235,3238,3236,3237,3239,3240,3237,3240,3238,3239,3241,3242,3239,3242,3240,3241,3243,3244,3241,3244,3242,3243,3213,3216,3243,3216,3244,3245,3213,3214,3245,3214,3217,3245,3217,3219,3245,3219,3221,3245,3221,3223,3245,3223,3225,3245,3225,3227,3245,3227,3229,3245,3229,3231,3245,3231,3233,3245,3233,3235,3245,3235,3237,3245,3237,3239,3245,3239,3241,3245,3241,3243,3245,3243,3213,3246,3247,3248,3246,3248,3249,3247,3250,3251,3247,3251,3248,3250,3252,3253,3250,3253,3251,3252,3254,3255,3252,3255,3253,3254,3256,3257,3254,3257,3255,3256,3258,3259,3256,3259,3257,3258,3260,3261,3258,3261,3259,3260,3262,3263,3260,3263,3261,3262,3264,3265,3262,3265,3263,3264,3266,3267,3264,3267,3265,3266,3268,3269,3266,3269,3267,3268,3270,3271,3268,3271,3269,3270,3272,3273,3270,3273,3271,3272,3274,3275,3272,3275,3273,3274,3276,3277,3274,3277,3275,3276,3246,3249,3276,3249,3277,3278,3246,3247,3278,3247,3250,3278,3250,3252,3278,3252,3254,3278,3254,3256,3278,3256,3258,3278,3258,3260,3278,3260,3262,3278,3262,3264,3278,3264,3266,3278,3266,3268,3278,3268,3270,3278,3270,3272,3278,3272,3274,3278,3274,3276,3278,3276,3246,3279,3280,3281,3279,3281,3282,3280,3283,3284,3280,3284,3281,3283,3285,3286,3283,3286,3284,3285,3287,3288,3285,3288,3286,3287,3289,3290,3287,3290,3288,3289,3291,3292,3289,3292,3290,3291,3293,3294,3291,3294,3292,3293,3295,3296,3293,3296,3294,3295,3297,3298,3295,3298,3296,3297,3299,3300,3297,3300,3298,3299,3301,3302,3299,3302,3300,3301,3303,3304,3301,3304,3302,3303,3305,3306,3303,3306,3304,3305,3307,3308,3305,3308,3306,3307,3309,3310,3307,3310,3308,3309,3279,3282,3309,3282,3310,3311,3279,3280,3311,3280,3283,3311,3283,3285,3311,3285,3287,3311,3287,3289,3311,3289,3291,3311,3291,3293,3311,3293,3295,3311,3295,3297,3311,3297,3299,3311,3299,3301,3311,3301,3303,3311,3303,3305,3311,3305,3307,3311,3307,3309,3311,3309,3279,3312,3313,3314,3312,3314,3315,3313,3316,3317,3313,3317,3314,3316,3318,3319,3316,3319,3317,3318,3320,3321,3318,3321,3319,3320,3322,3323,3320,3323,3321,3322,3324,3325,3322,3325,3323,3324,3326,3327,3324,3327,3325,3326,3328,3329,3326,3329,3327,3328,3330,3331,3328,3331,3329,3330,3332,3333,3330,3333,3331,3332,3334,3335,3332,3335,3333,3334,3336,3337,3334,3337,3335,3336,3338,3339,3336,3339,3337,3338,3340,3341,3338,3341,3339,3340,3342,3343,3340,3343,3341,3342,3312,3315,3342,3315,3343,3344,3312,3313,3344,3313,3316,3344,3316,3318,3344,3318,3320,3344,3320,3322,3344,3322,3324,3344,3324,3326,3344,3326,3328,3344,3328,3330,3344,3330,3332,3344,3332,3334,3344,3334,3336,3344,3336,3338,3344,3338,3340,3344,3340,3342,3344,3342,3312,3345,3346,3347,3345,3347,3348,3346,3349,3350,3346,3350,3347,3349,3351,3352,3349,3352,3350,3351,3353,3354,3351,3354,3352,3353,3355,3356,3353,3356,3354,3355,3357,3358,3355,3358,3356,3357,3359,3360,3357,3360,3358,3359,3361,3362,3359,3362,3360,3361,3363,3364,3361,3364,3362,3363,3365,3366,3363,3366,3364,3365,3367,3368,3365,3368,3366,3367,3369,3370,3367,3370,3368,3369,3371,3372,3369,3372,3370,3371,3373,3374,3371,3374,3372,3373,3375,3376,3373,3376,3374,3375,3345,3348,3375,3348,3376,3377,3345,3346,3377,3346,3349,3377,3349,3351,3377,3351,3353,3377,3353,3355,3377,3355,3357,3377,3357,3359,3377,3359,3361,3377,3361,3363,3377,3363,3365,3377,3365,3367,3377,3367,3369,3377,3369,3371,3377,3371,3373,3377,3373,3375,3377,3375,3345,3378,3379,3380,3378,3380,3381,3379,3382,3383,3379,3383,3380,3382,3384,3385,3382,3385,3383,3384,3386,3387,3384,3387,3385,3386,3388,3389,3386,3389,3387,3388,3390,3391,3388,3391,3389,3390,3392,3393,3390,3393,3391,3392,3394,3395,3392,3395,3393,3394,3396,3397,3394,3397,3395,3396,3398,3399,3396,3399,3397,3398,3400,3401,3398,3401,3399,3400,3402,3403,3400,3403,3401,3402,3404,3405,3402,3405,3403,3404,3406,3407,3404,3407,3405,3406,3408,3409,3406,3409,3407,3408,3378,3381,3408,3381,3409,3410,3378,3379,3410,3379,3382,3410,3382,3384,3410,3384,3386,3410,3386,3388,3410,3388,3390,3410,3390,3392,3410,3392,3394,3410,3394,3396,3410,3396,3398,3410,3398,3400,3410,3400,3402,3410,3402,3404,3410,3404,3406,3410,3406,3408,3410,3408,3378,3411,3412,3413,3411,3413,3414,3412,3415,3416,3412,3416,3413,3415,3417,3418,3415,3418,3416,3417,3419,3420,3417,3420,3418,3419,3421,3422,3419,3422,3420,3421,3423,3424,3421,3424,3422,3423,3425,3426,3423,3426,3424,3425,3427,3428,3425,3428,3426,3427,3429,3430,3427,3430,3428,3429,3431,3432,3429,3432,3430,3431,3433,3434,3431,3434,3432,3433,3435,3436,3433,3436,3434,3435,3437,3438,3435,3438,3436,3437,3439,3440,3437,3440,3438,3439,3441,3442,3439,3442,3440,3441,3411,3414,3441,3414,3442,3443,3411,3412,3443,3412,3415,3443,3415,3417,3443,3417,3419,3443,3419,3421,3443,3421,3423,3443,3423,3425,3443,3425,3427,3443,3427,3429,3443,3429,3431,3443,3431,3433,3443,3433,3435,3443,3435,3437,3443,3437,3439,3443,3439,3441,3443,3441,3411,3444,3445,3446,3444,3446,3447,3445,3448,3449,3445,3449,3446,3448,3450,3451,3448,3451,3449,3450,3452,3453,3450,3453,3451,3452,3454,3455,3452,3455,3453,3454,3456,3457,3454,3457,3455,3456,3458,3459,3456,3459,3457,3458,3460,3461,3458,3461,3459,3460,3462,3463,3460,3463,3461,3462,3464,3465,3462,3465,3463,3464,3466,3467,3464,3467,3465,3466,3468,3469,3466,3469,3467,3468,3470,3471,3468,3471,3469,3470,3472,3473,3470,3473,3471,3472,3474,3475,3472,3475,3473,3474,3444,3447,3474,3447,3475,3476,3444,3445,3476,3445,3448,3476,3448,3450,3476,3450,3452,3476,3452,3454,3476,3454,3456,3476,3456,3458,3476,3458,3460,3476,3460,3462,3476,3462,3464,3476,3464,3466,3476,3466,3468,3476,3468,3470,3476,3470,3472,3476,3472,3474,3476,3474,3444,3477,3478,3479,3477,3479,3480,3478,3481,3482,3478,3482,3479,3481,3483,3484,3481,3484,3482,3483,3485,3486,3483,3486,3484,3485,3487,3488,3485,3488,3486,3487,3489,3490,3487,3490,3488,3489,3491,3492,3489,3492,3490,3491,3493,3494,3491,3494,3492,3493,3495,3496,3493,3496,3494,3495,3497,3498,3495,3498,3496,3497,3499,3500,3497,3500,3498,3499,3501,3502,3499,3502,3500,3501,3503,3504,3501,3504,3502,3503,3505,3506,3503,3506,3504,3505,3507,3508,3505,3508,3506,3507,3477,3480,3507,3480,3508,3509,3477,3478,3509,3478,3481,3509,3481,3483,3509,3483,3485,3509,3485,3487,3509,3487,3489,3509,3489,3491,3509,3491,3493,3509,3493,3495,3509,3495,3497,3509,3497,3499,3509,3499,3501,3509,3501,3503,3509,3503,3505,3509,3505,3507,3509,3507,3477,3510,3511,3512,3510,3512,3513,3511,3514,3515,3511,3515,3512,3514,3516,3517,3514,3517,3515,3516,3518,3519,3516,3519,3517,3518,3520,3521,3518,3521,3519,3520,3522,3523,3520,3523,3521,3522,3524,3525,3522,3525,3523,3524,3526,3527,3524,3527,3525,3526,3528,3529,3526,3529,3527,3528,3530,3531,3528,3531,3529,3530,3532,3533,3530,3533,3531,3532,3534,3535,3532,3535,3533,3534,3536,3537,3534,3537,3535,3536,3538,3539,3536,3539,3537,3538,3540,3541,3538,3541,3539,3540,3510,3513,3540,3513,3541,3542,3510,3511,3542,3511,3514,3542,3514,3516,3542,3516,3518,3542,3518,3520,3542,3520,3522,3542,3522,3524,3542,3524,3526,3542,3526,3528,3542,3528,3530,3542,3530,3532,3542,3532,3534,3542,3534,3536,3542,3536,3538,3542,3538,3540,3542,3540,3510,3543,3544,3545,3543,3545,3546,3544,3547,3548,3544,3548,3545,3547,3549,3550,3547,3550,3548,3549,3551,3552,3549,3552,3550,3551,3553,3554,3551,3554,3552,3553,3555,3556,3553,3556,3554,3555,3557,3558,3555,3558,3556,3557,3559,3560,3557,3560,3558,3559,3561,3562,3559,3562,3560,3561,3563,3564,3561,3564,3562,3563,3565,3566,3563,3566,3564,3565,3567,3568,3565,3568,3566,3567,3569,3570,3567,3570,3568,3569,3571,3572,3569,3572,3570,3571,3573,3574,3571,3574,3572,3573,3543,3546,3573,3546,3574,3575,3543,3544,3575,3544,3547,3575,3547,3549,3575,3549,3551,3575,3551,3553,3575,3553,3555,3575,3555,3557,3575,3557,3559,3575,3559,3561,3575,3561,3563,3575,3563,3565,3575,3565,3567,3575,3567,3569,3575,3569,3571,3575,3571,3573,3575,3573,3543,3576,3577,3578,3576,3578,3579,3577,3580,3581,3577,3581,3578,3580,3582,3583,3580,3583,3581,3582,3584,3585,3582,3585,3583,3584,3586,3587,3584,3587,3585,3586,3588,3589,3586,3589,3587,3588,3590,3591,3588,3591,3589,3590,3592,3593,3590,3593,3591,3592,3594,3595,3592,3595,3593,3594,3596,3597,3594,3597,3595,3596,3598,3599,3596,3599,3597,3598,3600,3601,3598,3601,3599,3600,3602,3603,3600,3603,3601,3602,3604,3605,3602,3605,3603,3604,3606,3607,3604,3607,3605,3606,3576,3579,3606,3579,3607,3608,3576,3577,3608,3577,3580,3608,3580,3582,3608,3582,3584,3608,3584,3586,3608,3586,3588,3608,3588,3590,3608,3590,3592,3608,3592,3594,3608,3594,3596,3608,3596,3598,3608,3598,3600,3608,3600,3602,3608,3602,3604,3608,3604,3606,3608,3606,3576,3609,3610,3611,3609,3611,3612,3610,3613,3614,3610,3614,3611,3613,3615,3616,3613,3616,3614,3615,3617,3618,3615,3618,3616,3617,3619,3620,3617,3620,3618,3619,3621,3622,3619,3622,3620,3621,3623,3624,3621,3624,3622,3623,3625,3626,3623,3626,3624,3625,3627,3628,3625,3628,3626,3627,3629,3630,3627,3630,3628,3629,3631,3632,3629,3632,3630,3631,3633,3634,3631,3634,3632,3633,3635,3636,3633,3636,3634,3635,3637,3638,3635,3638,3636,3637,3639,3640,3637,3640,3638,3639,3609,3612,3639,3612,3640,3641,3609,3610,3641,3610,3613,3641,3613,3615,3641,3615,3617,3641,3617,3619,3641,3619,3621,3641,3621,3623,3641,3623,3625,3641,3625,3627,3641,3627,3629,3641,3629,3631,3641,3631,3633,3641,3633,3635,3641,3635,3637,3641,3637,3639,3641,3639,3609,3642,3643,3644,3642,3644,3645,3643,3646,3647,3643,3647,3644,3646,3648,3649,3646,3649,3647,3648,3650,3651,3648,3651,3649,3650,3652,3653,3650,3653,3651,3652,3654,3655,3652,3655,3653,3654,3656,3657,3654,3657,3655,3656,3658,3659,3656,3659,3657,3658,3660,3661,3658,3661,3659,3660,3662,3663,3660,3663,3661,3662,3664,3665,3662,3665,3663,3664,3666,3667,3664,3667,3665,3666,3668,3669,3666,3669,3667,3668,3670,3671,3668,3671,3669,3670,3672,3673,3670,3673,3671,3672,3642,3645,3672,3645,3673,3674,3642,3643,3674,3643,3646,3674,3646,3648,3674,3648,3650,3674,3650,3652,3674,3652,3654,3674,3654,3656,3674,3656,3658,3674,3658,3660,3674,3660,3662,3674,3662,3664,3674,3664,3666,3674,3666,3668,3674,3668,3670,3674,3670,3672,3674,3672,3642,3675,3676,3677,3675,3677,3678,3676,3679,3680,3676,3680,3677,3679,3681,3682,3679,3682,3680,3681,3683,3684,3681,3684,3682,3683,3685,3686,3683,3686,3684,3685,3687,3688,3685,3688,3686,3687,3689,3690,3687,3690,3688,3689,3691,3692,3689,3692,3690,3691,3693,3694,3691,3694,3692,3693,3695,3696,3693,3696,3694,3695,3697,3698,3695,3698,3696,3697,3699,3700,3697,3700,3698,3699,3701,3702,3699,3702,3700,3701,3703,3704,3701,3704,3702,3703,3705,3706,3703,3706,3704,3705,3675,3678,3705,3678,3706,3707,3675,3676,3707,3676,3679,3707,3679,3681,3707,3681,3683,3707,3683,3685,3707,3685,3687,3707,3687,3689,3707,3689,3691,3707,3691,3693,3707,3693,3695,3707,3695,3697,3707,3697,3699,3707,3699,3701,3707,3701,3703,3707,3703,3705,3707,3705,3675,3708,3709,3710,3708,3710,3711,3709,3712,3713,3709,3713,3710,3712,3714,3715,3712,3715,3713,3714,3716,3717,3714,3717,3715,3716,3718,3719,3716,3719,3717,3718,3720,3721,3718,3721,3719,3720,3722,3723,3720,3723,3721,3722,3724,3725,3722,3725,3723,3724,3726,3727,3724,3727,3725,3726,3728,3729,3726,3729,3727,3728,3730,3731,3728,3731,3729,3730,3732,3733,3730,3733,3731,3732,3734,3735,3732,3735,3733,3734,3736,3737,3734,3737,3735,3736,3738,3739,3736,3739,3737,3738,3708,3711,3738,3711,3739,3740,3708,3709,3740,3709,3712,3740,3712,3714,3740,3714,3716,3740,3716,3718,3740,3718,3720,3740,3720,3722,3740,3722,3724,3740,3724,3726,3740,3726,3728,3740,3728,3730,3740,3730,3732,3740,3732,3734,3740,3734,3736,3740,3736,3738,3740,3738,3708,3741,3742,3743,3741,3743,3744,3742,3745,3746,3742,3746,3743,3745,3747,3748,3745,3748,3746,3747,3749,3750,3747,3750,3748,3749,3751,3752,3749,3752,3750,3751,3753,3754,3751,3754,3752,3753,3755,3756,3753,3756,3754,3755,3757,3758,3755,3758,3756,3757,3759,3760,3757,3760,3758,3759,3761,3762,3759,3762,3760,3761,3763,3764,3761,3764,3762,3763,3765,3766,3763,3766,3764,3765,3767,3768,3765,3768,3766,3767,3769,3770,3767,3770,3768,3769,3771,3772,3769,3772,3770,3771,3741,3744,3771,3744,3772,3773,3741,3742,3773,3742,3745,3773,3745,3747,3773,3747,3749,3773,3749,3751,3773,3751,3753,3773,3753,3755,3773,3755,3757,3773,3757,3759,3773,3759,3761,3773,3761,3763,3773,3763,3765,3773,3765,3767,3773,3767,3769,3773,3769,3771,3773,3771,3741,3774,3775,3776,3774,3776,3777,3775,3778,3779,3775,3779,3776,3778,3780,3781,3778,3781,3779,3780,3782,3783,3780,3783,3781,3782,3784,3785,3782,3785,3783,3784,3786,3787,3784,3787,3785,3786,3788,3789,3786,3789,3787,3788,3790,3791,3788,3791,3789,3790,3792,3793,3790,3793,3791,3792,3794,3795,3792,3795,3793,3794,3796,3797,3794,3797,3795,3796,3798,3799,3796,3799,3797,3798,3800,3801,3798,3801,3799,3800,3802,3803,3800,3803,3801,3802,3804,3805,3802,3805,3803,3804,3774,3777,3804,3777,3805,3806,3774,3775,3806,3775,3778,3806,3778,3780,3806,3780,3782,3806,3782,3784,3806,3784,3786,3806,3786,3788,3806,3788,3790,3806,3790,3792,3806,3792,3794,3806,3794,3796,3806,3796,3798,3806,3798,3800,3806,3800,3802,3806,3802,3804,3806,3804,3774,3807,3808,3809,3807,3809,3810,3808,3811,3812,3808,3812,3809,3811,3813,3814,3811,3814,3812,3813,3815,3816,3813,3816,3814,3815,3817,3818,3815,3818,3816,3817,3819,3820,3817,3820,3818,3819,3821,3822,3819,3822,3820,3821,3823,3824,3821,3824,3822,3823,3825,3826,3823,3826,3824,3825,3827,3828,3825,3828,3826,3827,3829,3830,3827,3830,3828,3829,3831,3832,3829,3832,3830,3831,3833,3834,3831,3834,3832,3833,3835,3836,3833,3836,3834,3835,3837,3838,3835,3838,3836,3837,3807,3810,3837,3810,3838,3839,3807,3808,3839,3808,3811,3839,3811,3813,3839,3813,3815,3839,3815,3817,3839,3817,3819,3839,3819,3821,3839,3821,3823,3839,3823,3825,3839,3825,3827,3839,3827,3829,3839,3829,3831,3839,3831,3833,3839,3833,3835,3839,3835,3837,3839,3837,3807]],"3001":[[2600,400,0,2554,400,230,2554,2400,230,2600,2400,0,2424,400,424,2424,2400,424,2230,400,554,2230,2400,554,2e3,400,600,2e3,2400,600,1770,400,554,1770,2400,554,1576,400,424,1576,2400,424,1446,400,230,1446,2400,230,1400,400,0,1400,2400,0,1446,400,-230,1446,2400,-230,1576,400,-424,1576,2400,-424,1770,400,-554,1770,2400,-554,2e3,400,-600,2e3,2400,-600,2230,400,-554,2230,2400,-554,2424,400,-424,2424,2400,-424,2554,400,-230,2554,2400,-230,2800,400,0,2739,400,306,2739,2400,306,2800,2400,0,2566,400,566,2566,2400,566,2306,400,739,2306,2400,739,2e3,400,800,2e3,2400,800,1694,400,739,1694,2400,739,1434,400,566,1434,2400,566,1261,400,306,1261,2400,306,1200,400,0,1200,2400,0,1261,400,-306,1261,2400,-306,1434,400,-566,1434,2400,-566,1694,400,-739,1694,2400,-739,2e3,400,-800,2e3,2400,-800,2306,400,-739,2306,2400,-739,2566,400,-566,2566,2400,-566,2739,400,-306,2739,2400,-306,600,400,0,554,400,230,554,2400,230,600,2400,0,424,400,424,424,2400,424,230,400,554,230,2400,554,0,400,600,0,2400,600,-230,400,554,-230,2400,554,-424,400,424,-424,2400,424,-554,400,230,-554,2400,230,-600,400,0,-600,2400,0,-554,400,-230,-554,2400,-230,-424,400,-424,-424,2400,-424,-230,400,-554,-230,2400,-554,0,400,-600,0,2400,-600,230,400,-554,230,2400,-554,424,400,-424,424,2400,-424,554,400,-230,554,2400,-230,800,400,0,739,400,306,739,2400,306,800,2400,0,566,400,566,566,2400,566,306,400,739,306,2400,739,0,400,800,0,2400,800,-306,400,739,-306,2400,739,-566,400,566,-566,2400,566,-739,400,306,-739,2400,306,-800,400,0,-800,2400,0,-739,400,-306,-739,2400,-306,-566,400,-566,-566,2400,-566,-306,400,-739,-306,2400,-739,0,400,-800,0,2400,-800,306,400,-739,306,2400,-739,566,400,-566,566,2400,-566,739,400,-306,739,2400,-306,-1400,400,0,-1446,400,230,-1446,2400,230,-1400,2400,0,-1576,400,424,-1576,2400,424,-1770,400,554,-1770,2400,554,-2e3,400,600,-2e3,2400,600,-2230,400,554,-2230,2400,554,-2424,400,424,-2424,2400,424,-2554,400,230,-2554,2400,230,-2600,400,0,-2600,2400,0,-2554,400,-230,-2554,2400,-230,-2424,400,-424,-2424,2400,-424,-2230,400,-554,-2230,2400,-554,-2e3,400,-600,-2e3,2400,-600,-1770,400,-554,-1770,2400,-554,-1576,400,-424,-1576,2400,-424,-1446,400,-230,-1446,2400,-230,-1200,400,0,-1261,400,306,-1261,2400,306,-1200,2400,0,-1434,400,566,-1434,2400,566,-1694,400,739,-1694,2400,739,-2e3,400,800,-2e3,2400,800,-2306,400,739,-2306,2400,739,-2566,400,566,-2566,2400,566,-2739,400,306,-2739,2400,306,-2800,400,0,-2800,2400,0,-2739,400,-306,-2739,2400,-306,-2566,400,-566,-2566,2400,-566,-2306,400,-739,-2306,2400,-739,-2e3,400,-800,-2e3,2400,-800,-1694,400,-739,-1694,2400,-739,-1434,400,-566,-1434,2400,-566,-1261,400,-306,-1261,2400,-306,-3600,400,1600,3600,400,1600,3600,400,-1600,-3600,400,-1600,-3600,2400,1600,3600,2400,1600,-3600,2400,-1600,3600,2400,-1600,4e3,2400,2e3,-4e3,2400,2e3,-4e3,2400,-2e3,4e3,2400,-2e3,-4e3,0,2e3,4e3,0,2e3,4e3,0,-2e3,-4e3,0,-2e3,3600,-400,1e3,3554,-400,1230,3554,0,1230,3600,0,1e3,3424,-400,1424,3424,0,1424,3230,-400,1554,3230,0,1554,3e3,-400,1600,3e3,0,1600,2770,-400,1554,2770,0,1554,2576,-400,1424,2576,0,1424,2446,-400,1230,2446,0,1230,2400,-400,1e3,2400,0,1e3,2446,-400,770,2446,0,770,2576,-400,576,2576,0,576,2770,-400,446,2770,0,446,3e3,-400,400,3e3,0,400,3230,-400,446,3230,0,446,3424,-400,576,3424,0,576,3554,-400,770,3554,0,770,3e3,-400,1e3,1600,-400,1e3,1554,-400,1230,1554,0,1230,1600,0,1e3,1424,-400,1424,1424,0,1424,1230,-400,1554,1230,0,1554,1e3,-400,1600,1e3,0,1600,770,-400,1554,770,0,1554,576,-400,1424,576,0,1424,446,-400,1230,446,0,1230,400,-400,1e3,400,0,1e3,446,-400,770,446,0,770,576,-400,576,576,0,576,770,-400,446,770,0,446,1e3,-400,400,1e3,0,400,1230,-400,446,1230,0,446,1424,-400,576,1424,0,576,1554,-400,770,1554,0,770,1e3,-400,1e3,-400,-400,1e3,-446,-400,1230,-446,0,1230,-400,0,1e3,-576,-400,1424,-576,0,1424,-770,-400,1554,-770,0,1554,-1e3,-400,1600,-1e3,0,1600,-1230,-400,1554,-1230,0,1554,-1424,-400,1424,-1424,0,1424,-1554,-400,1230,-1554,0,1230,-1600,-400,1e3,-1600,0,1e3,-1554,-400,770,-1554,0,770,-1424,-400,576,-1424,0,576,-1230,-400,446,-1230,0,446,-1e3,-400,400,-1e3,0,400,-770,-400,446,-770,0,446,-576,-400,576,-576,0,576,-446,-400,770,-446,0,770,-1e3,-400,1e3,-2400,-400,1e3,-2446,-400,1230,-2446,0,1230,-2400,0,1e3,-2576,-400,1424,-2576,0,1424,-2770,-400,1554,-2770,0,1554,-3e3,-400,1600,-3e3,0,1600,-3230,-400,1554,-3230,0,1554,-3424,-400,1424,-3424,0,1424,-3554,-400,1230,-3554,0,1230,-3600,-400,1e3,-3600,0,1e3,-3554,-400,770,-3554,0,770,-3424,-400,576,-3424,0,576,-3230,-400,446,-3230,0,446,-3e3,-400,400,-3e3,0,400,-2770,-400,446,-2770,0,446,-2576,-400,576,-2576,0,576,-2446,-400,770,-2446,0,770,-3e3,-400,1e3,3600,-400,-1e3,3554,-400,-770,3554,0,-770,3600,0,-1e3,3424,-400,-576,3424,0,-576,3230,-400,-446,3230,0,-446,3e3,-400,-400,3e3,0,-400,2770,-400,-446,2770,0,-446,2576,-400,-576,2576,0,-576,2446,-400,-770,2446,0,-770,2400,-400,-1e3,2400,0,-1e3,2446,-400,-1230,2446,0,-1230,2576,-400,-1424,2576,0,-1424,2770,-400,-1554,2770,0,-1554,3e3,-400,-1600,3e3,0,-1600,3230,-400,-1554,3230,0,-1554,3424,-400,-1424,3424,0,-1424,3554,-400,-1230,3554,0,-1230,3e3,-400,-1e3,1600,-400,-1e3,1554,-400,-770,1554,0,-770,1600,0,-1e3,1424,-400,-576,1424,0,-576,1230,-400,-446,1230,0,-446,1e3,-400,-400,1e3,0,-400,770,-400,-446,770,0,-446,576,-400,-576,576,0,-576,446,-400,-770,446,0,-770,400,-400,-1e3,400,0,-1e3,446,-400,-1230,446,0,-1230,576,-400,-1424,576,0,-1424,770,-400,-1554,770,0,-1554,1e3,-400,-1600,1e3,0,-1600,1230,-400,-1554,1230,0,-1554,1424,-400,-1424,1424,0,-1424,1554,-400,-1230,1554,0,-1230,1e3,-400,-1e3,-400,-400,-1e3,-446,-400,-770,-446,0,-770,-400,0,-1e3,-576,-400,-576,-576,0,-576,-770,-400,-446,-770,0,-446,-1e3,-400,-400,-1e3,0,-400,-1230,-400,-446,-1230,0,-446,-1424,-400,-576,-1424,0,-576,-1554,-400,-770,-1554,0,-770,-1600,-400,-1e3,-1600,0,-1e3,-1554,-400,-1230,-1554,0,-1230,-1424,-400,-1424,-1424,0,-1424,-1230,-400,-1554,-1230,0,-1554,-1e3,-400,-1600,-1e3,0,-1600,-770,-400,-1554,-770,0,-1554,-576,-400,-1424,-576,0,-1424,-446,-400,-1230,-446,0,-1230,-1e3,-400,-1e3,-2400,-400,-1e3,-2446,-400,-770,-2446,0,-770,-2400,0,-1e3,-2576,-400,-576,-2576,0,-576,-2770,-400,-446,-2770,0,-446,-3e3,-400,-400,-3e3,0,-400,-3230,-400,-446,-3230,0,-446,-3424,-400,-576,-3424,0,-576,-3554,-400,-770,-3554,0,-770,-3600,-400,-1e3,-3600,0,-1e3,-3554,-400,-1230,-3554,0,-1230,-3424,-400,-1424,-3424,0,-1424,-3230,-400,-1554,-3230,0,-1554,-3e3,-400,-1600,-3e3,0,-1600,-2770,-400,-1554,-2770,0,-1554,-2576,-400,-1424,-2576,0,-1424,-2446,-400,-1230,-2446,0,-1230,-3e3,-400,-1e3],[0,1,2,0,2,3,1,4,5,1,5,2,4,6,7,4,7,5,6,8,9,6,9,7,8,10,11,8,11,9,10,12,13,10,13,11,12,14,15,12,15,13,14,16,17,14,17,15,16,18,19,16,19,17,18,20,21,18,21,19,20,22,23,20,23,21,22,24,25,22,25,23,24,26,27,24,27,25,26,28,29,26,29,27,28,30,31,28,31,29,30,0,3,30,3,31,32,33,34,32,34,35,33,36,37,33,37,34,36,38,39,36,39,37,38,40,41,38,41,39,40,42,43,40,43,41,42,44,45,42,45,43,44,46,47,44,47,45,46,48,49,46,49,47,48,50,51,48,51,49,50,52,53,50,53,51,52,54,55,52,55,53,54,56,57,54,57,55,56,58,59,56,59,57,58,60,61,58,61,59,60,62,63,60,63,61,62,32,35,62,35,63,43,11,9,43,9,41,45,13,11,45,11,43,47,15,13,47,13,45,49,17,15,49,15,47,51,19,17,51,17,49,53,21,19,53,19,51,55,23,21,55,21,53,57,25,23,57,23,55,59,27,25,59,25,57,61,29,27,61,27,59,63,31,29,63,29,61,35,3,31,35,31,63,34,2,3,34,3,35,37,5,2,37,2,34,39,7,5,39,5,37,41,9,7,41,7,39,64,65,66,64,66,67,65,68,69,65,69,66,68,70,71,68,71,69,70,72,73,70,73,71,72,74,75,72,75,73,74,76,77,74,77,75,76,78,79,76,79,77,78,80,81,78,81,79,80,82,83,80,83,81,82,84,85,82,85,83,84,86,87,84,87,85,86,88,89,86,89,87,88,90,91,88,91,89,90,92,93,90,93,91,92,94,95,92,95,93,94,64,67,94,67,95,96,97,98,96,98,99,97,100,101,97,101,98,100,102,103,100,103,101,102,104,105,102,105,103,104,106,107,104,107,105,106,108,109,106,109,107,108,110,111,108,111,109,110,112,113,110,113,111,112,114,115,112,115,113,114,116,117,114,117,115,116,118,119,116,119,117,118,120,121,118,121,119,120,122,123,120,123,121,122,124,125,122,125,123,124,126,127,124,127,125,126,96,99,126,99,127,107,75,73,107,73,105,109,77,75,109,75,107,111,79,77,111,77,109,113,81,79,113,79,111,115,83,81,115,81,113,117,85,83,117,83,115,119,87,85,119,85,117,121,89,87,121,87,119,123,91,89,123,89,121,125,93,91,125,91,123,127,95,93,127,93,125,99,67,95,99,95,127,98,66,67,98,67,99,101,69,66,101,66,98,103,71,69,103,69,101,105,73,71,105,71,103,128,129,130,128,130,131,129,132,133,129,133,130,132,134,135,132,135,133,134,136,137,134,137,135,136,138,139,136,139,137,138,140,141,138,141,139,140,142,143,140,143,141,142,144,145,142,145,143,144,146,147,144,147,145,146,148,149,146,149,147,148,150,151,148,151,149,150,152,153,150,153,151,152,154,155,152,155,153,154,156,157,154,157,155,156,158,159,156,159,157,158,128,131,158,131,159,160,161,162,160,162,163,161,164,165,161,165,162,164,166,167,164,167,165,166,168,169,166,169,167,168,170,171,168,171,169,170,172,173,170,173,171,172,174,175,172,175,173,174,176,177,174,177,175,176,178,179,176,179,177,178,180,181,178,181,179,180,182,183,180,183,181,182,184,185,182,185,183,184,186,187,184,187,185,186,188,189,186,189,187,188,190,191,188,191,189,190,160,163,190,163,191,171,139,137,171,137,169,173,141,139,173,139,171,175,143,141,175,141,173,177,145,143,177,143,175,179,147,145,179,145,177,181,149,147,181,147,179,183,151,149,183,149,181,185,153,151,185,151,183,187,155,153,187,153,185,189,157,155,189,155,187,191,159,157,191,157,189,163,131,159,163,159,191,162,130,131,162,131,163,165,133,130,165,130,162,167,135,133,167,133,165,169,137,135,169,135,167,192,193,194,192,194,195,192,196,197,192,197,193,195,198,196,195,196,192,194,199,198,194,198,195,193,197,199,193,199,194,200,197,196,200,196,201,201,196,198,201,198,202,202,198,199,202,199,203,203,199,197,203,197,200,204,205,206,204,206,207,205,200,203,205,203,206,207,202,201,207,201,204,208,209,210,208,210,211,209,212,213,209,213,210,212,214,215,212,215,213,214,216,217,214,217,215,216,218,219,216,219,217,218,220,221,218,221,219,220,222,223,220,223,221,222,224,225,222,225,223,224,226,227,224,227,225,226,228,229,226,229,227,228,230,231,228,231,229,230,232,233,230,233,231,232,234,235,232,235,233,234,236,237,234,237,235,236,238,239,236,239,237,238,208,211,238,211,239,240,208,209,240,209,212,240,212,214,240,214,216,240,216,218,240,218,220,240,220,222,240,222,224,240,224,226,240,226,228,240,228,230,240,230,232,240,232,234,240,234,236,240,236,238,240,238,208,241,242,243,241,243,244,242,245,246,242,246,243,245,247,248,245,248,246,247,249,250,247,250,248,249,251,252,249,252,250,251,253,254,251,254,252,253,255,256,253,256,254,255,257,258,255,258,256,257,259,260,257,260,258,259,261,262,259,262,260,261,263,264,261,264,262,263,265,266,263,266,264,265,267,268,265,268,266,267,269,270,267,270,268,269,271,272,269,272,270,271,241,244,271,244,272,273,241,242,273,242,245,273,245,247,273,247,249,273,249,251,273,251,253,273,253,255,273,255,257,273,257,259,273,259,261,273,261,263,273,263,265,273,265,267,273,267,269,273,269,271,273,271,241,274,275,276,274,276,277,275,278,279,275,279,276,278,280,281,278,281,279,280,282,283,280,283,281,282,284,285,282,285,283,284,286,287,284,287,285,286,288,289,286,289,287,288,290,291,288,291,289,290,292,293,290,293,291,292,294,295,292,295,293,294,296,297,294,297,295,296,298,299,296,299,297,298,300,301,298,301,299,300,302,303,300,303,301,302,304,305,302,305,303,304,274,277,304,277,305,306,274,275,306,275,278,306,278,280,306,280,282,306,282,284,306,284,286,306,286,288,306,288,290,306,290,292,306,292,294,306,294,296,306,296,298,306,298,300,306,300,302,306,302,304,306,304,274,307,308,309,307,309,310,308,311,312,308,312,309,311,313,314,311,314,312,313,315,316,313,316,314,315,317,318,315,318,316,317,319,320,317,320,318,319,321,322,319,322,320,321,323,324,321,324,322,323,325,326,323,326,324,325,327,328,325,328,326,327,329,330,327,330,328,329,331,332,329,332,330,331,333,334,331,334,332,333,335,336,333,336,334,335,337,338,335,338,336,337,307,310,337,310,338,339,307,308,339,308,311,339,311,313,339,313,315,339,315,317,339,317,319,339,319,321,339,321,323,339,323,325,339,325,327,339,327,329,339,329,331,339,331,333,339,333,335,339,335,337,339,337,307,340,341,342,340,342,343,341,344,345,341,345,342,344,346,347,344,347,345,346,348,349,346,349,347,348,350,351,348,351,349,350,352,353,350,353,351,352,354,355,352,355,353,354,356,357,354,357,355,356,358,359,356,359,357,358,360,361,358,361,359,360,362,363,360,363,361,362,364,365,362,365,363,364,366,367,364,367,365,366,368,369,366,369,367,368,370,371,368,371,369,370,340,343,370,343,371,372,340,341,372,341,344,372,344,346,372,346,348,372,348,350,372,350,352,372,352,354,372,354,356,372,356,358,372,358,360,372,360,362,372,362,364,372,364,366,372,366,368,372,368,370,372,370,340,373,374,375,373,375,376,374,377,378,374,378,375,377,379,380,377,380,378,379,381,382,379,382,380,381,383,384,381,384,382,383,385,386,383,386,384,385,387,388,385,388,386,387,389,390,387,390,388,389,391,392,389,392,390,391,393,394,391,394,392,393,395,396,393,396,394,395,397,398,395,398,396,397,399,400,397,400,398,399,401,402,399,402,400,401,403,404,401,404,402,403,373,376,403,376,404,405,373,374,405,374,377,405,377,379,405,379,381,405,381,383,405,383,385,405,385,387,405,387,389,405,389,391,405,391,393,405,393,395,405,395,397,405,397,399,405,399,401,405,401,403,405,403,373,406,407,408,406,408,409,407,410,411,407,411,408,410,412,413,410,413,411,412,414,415,412,415,413,414,416,417,414,417,415,416,418,419,416,419,417,418,420,421,418,421,419,420,422,423,420,423,421,422,424,425,422,425,423,424,426,427,424,427,425,426,428,429,426,429,427,428,430,431,428,431,429,430,432,433,430,433,431,432,434,435,432,435,433,434,436,437,434,437,435,436,406,409,436,409,437,438,406,407,438,407,410,438,410,412,438,412,414,438,414,416,438,416,418,438,418,420,438,420,422,438,422,424,438,424,426,438,426,428,438,428,430,438,430,432,438,432,434,438,434,436,438,436,406,439,440,441,439,441,442,440,443,444,440,444,441,443,445,446,443,446,444,445,447,448,445,448,446,447,449,450,447,450,448,449,451,452,449,452,450,451,453,454,451,454,452,453,455,456,453,456,454,455,457,458,455,458,456,457,459,460,457,460,458,459,461,462,459,462,460,461,463,464,461,464,462,463,465,466,463,466,464,465,467,468,465,468,466,467,469,470,467,470,468,469,439,442,469,442,470,471,439,440,471,440,443,471,443,445,471,445,447,471,447,449,471,449,451,471,451,453,471,453,455,471,455,457,471,457,459,471,459,461,471,461,463,471,463,465,471,465,467,471,467,469,471,469,439,207,202,203,207,203,206,205,200,201,205,201,204]],"3003":[[600,400,0,554,400,230,554,2400,230,600,2400,0,424,400,424,424,2400,424,230,400,554,230,2400,554,0,400,600,0,2400,600,-230,400,554,-230,2400,554,-424,400,424,-424,2400,424,-554,400,230,-554,2400,230,-600,400,0,-600,2400,0,-554,400,-230,-554,2400,-230,-424,400,-424,-424,2400,-424,-230,400,-554,-230,2400,-554,0,400,-600,0,2400,-600,230,400,-554,230,2400,-554,424,400,-424,424,2400,-424,554,400,-230,554,2400,-230,800,400,0,739,400,306,739,2400,306,800,2400,0,566,400,566,566,2400,566,306,400,739,306,2400,739,0,400,800,0,2400,800,-306,400,739,-306,2400,739,-566,400,566,-566,2400,566,-739,400,306,-739,2400,306,-800,400,0,-800,2400,0,-739,400,-306,-739,2400,-306,-566,400,-566,-566,2400,-566,-306,400,-739,-306,2400,-739,0,400,-800,0,2400,-800,306,400,-739,306,2400,-739,566,400,-566,566,2400,-566,739,400,-306,739,2400,-306,-1600,400,1600,1600,400,1600,1600,400,-1600,-1600,400,-1600,-1600,2400,1600,1600,2400,1600,-1600,2400,-1600,1600,2400,-1600,2e3,2400,2e3,-2e3,2400,2e3,-2e3,2400,-2e3,2e3,2400,-2e3,-2e3,0,2e3,2e3,0,2e3,2e3,0,-2e3,-2e3,0,-2e3,-400,-400,-1e3,-446,-400,-770,-446,0,-770,-400,0,-1e3,-576,-400,-576,-576,0,-576,-770,-400,-446,-770,0,-446,-1e3,-400,-400,-1e3,0,-400,-1230,-400,-446,-1230,0,-446,-1424,-400,-576,-1424,0,-576,-1554,-400,-770,-1554,0,-770,-1600,-400,-1e3,-1600,0,-1e3,-1554,-400,-1230,-1554,0,-1230,-1424,-400,-1424,-1424,0,-1424,-1230,-400,-1554,-1230,0,-1554,-1e3,-400,-1600,-1e3,0,-1600,-770,-400,-1554,-770,0,-1554,-576,-400,-1424,-576,0,-1424,-446,-400,-1230,-446,0,-1230,-1e3,-400,-1e3,1600,-400,-1e3,1554,-400,-770,1554,0,-770,1600,0,-1e3,1424,-400,-576,1424,0,-576,1230,-400,-446,1230,0,-446,1e3,-400,-400,1e3,0,-400,770,-400,-446,770,0,-446,576,-400,-576,576,0,-576,446,-400,-770,446,0,-770,400,-400,-1e3,400,0,-1e3,446,-400,-1230,446,0,-1230,576,-400,-1424,576,0,-1424,770,-400,-1554,770,0,-1554,1e3,-400,-1600,1e3,0,-1600,1230,-400,-1554,1230,0,-1554,1424,-400,-1424,1424,0,-1424,1554,-400,-1230,1554,0,-1230,1e3,-400,-1e3,-400,-400,1e3,-446,-400,1230,-446,0,1230,-400,0,1e3,-576,-400,1424,-576,0,1424,-770,-400,1554,-770,0,1554,-1e3,-400,1600,-1e3,0,1600,-1230,-400,1554,-1230,0,1554,-1424,-400,1424,-1424,0,1424,-1554,-400,1230,-1554,0,1230,-1600,-400,1e3,-1600,0,1e3,-1554,-400,770,-1554,0,770,-1424,-400,576,-1424,0,576,-1230,-400,446,-1230,0,446,-1e3,-400,400,-1e3,0,400,-770,-400,446,-770,0,446,-576,-400,576,-576,0,576,-446,-400,770,-446,0,770,-1e3,-400,1e3,1600,-400,1e3,1554,-400,1230,1554,0,1230,1600,0,1e3,1424,-400,1424,1424,0,1424,1230,-400,1554,1230,0,1554,1e3,-400,1600,1e3,0,1600,770,-400,1554,770,0,1554,576,-400,1424,576,0,1424,446,-400,1230,446,0,1230,400,-400,1e3,400,0,1e3,446,-400,770,446,0,770,576,-400,576,576,0,576,770,-400,446,770,0,446,1e3,-400,400,1e3,0,400,1230,-400,446,1230,0,446,1424,-400,576,1424,0,576,1554,-400,770,1554,0,770,1e3,-400,1e3],[0,1,2,0,2,3,1,4,5,1,5,2,4,6,7,4,7,5,6,8,9,6,9,7,8,10,11,8,11,9,10,12,13,10,13,11,12,14,15,12,15,13,14,16,17,14,17,15,16,18,19,16,19,17,18,20,21,18,21,19,20,22,23,20,23,21,22,24,25,22,25,23,24,26,27,24,27,25,26,28,29,26,29,27,28,30,31,28,31,29,30,0,3,30,3,31,32,33,34,32,34,35,33,36,37,33,37,34,36,38,39,36,39,37,38,40,41,38,41,39,40,42,43,40,43,41,42,44,45,42,45,43,44,46,47,44,47,45,46,48,49,46,49,47,48,50,51,48,51,49,50,52,53,50,53,51,52,54,55,52,55,53,54,56,57,54,57,55,56,58,59,56,59,57,58,60,61,58,61,59,60,62,63,60,63,61,62,32,35,62,35,63,43,11,9,43,9,41,45,13,11,45,11,43,47,15,13,47,13,45,49,17,15,49,15,47,51,19,17,51,17,49,53,21,19,53,19,51,55,23,21,55,21,53,57,25,23,57,23,55,59,27,25,59,25,57,61,29,27,61,27,59,63,31,29,63,29,61,35,3,31,35,31,63,34,2,3,34,3,35,37,5,2,37,2,34,39,7,5,39,5,37,41,9,7,41,7,39,64,65,66,64,66,67,64,68,69,64,69,65,67,70,68,67,68,64,66,71,70,66,70,67,65,69,71,65,71,66,72,69,68,72,68,73,73,68,70,73,70,74,74,70,71,74,71,75,75,71,69,75,69,72,76,77,78,76,78,79,77,72,75,77,75,78,79,74,73,79,73,76,80,81,82,80,82,83,81,84,85,81,85,82,84,86,87,84,87,85,86,88,89,86,89,87,88,90,91,88,91,89,90,92,93,90,93,91,92,94,95,92,95,93,94,96,97,94,97,95,96,98,99,96,99,97,98,100,101,98,101,99,100,102,103,100,103,101,102,104,105,102,105,103,104,106,107,104,107,105,106,108,109,106,109,107,108,110,111,108,111,109,110,80,83,110,83,111,112,80,81,112,81,84,112,84,86,112,86,88,112,88,90,112,90,92,112,92,94,112,94,96,112,96,98,112,98,100,112,100,102,112,102,104,112,104,106,112,106,108,112,108,110,112,110,80,113,114,115,113,115,116,114,117,118,114,118,115,117,119,120,117,120,118,119,121,122,119,122,120,121,123,124,121,124,122,123,125,126,123,126,124,125,127,128,125,128,126,127,129,130,127,130,128,129,131,132,129,132,130,131,133,134,131,134,132,133,135,136,133,136,134,135,137,138,135,138,136,137,139,140,137,140,138,139,141,142,139,142,140,141,143,144,141,144,142,143,113,116,143,116,144,145,113,114,145,114,117,145,117,119,145,119,121,145,121,123,145,123,125,145,125,127,145,127,129,145,129,131,145,131,133,145,133,135,145,135,137,145,137,139,145,139,141,145,141,143,145,143,113,146,147,148,146,148,149,147,150,151,147,151,148,150,152,153,150,153,151,152,154,155,152,155,153,154,156,157,154,157,155,156,158,159,156,159,157,158,160,161,158,161,159,160,162,163,160,163,161,162,164,165,162,165,163,164,166,167,164,167,165,166,168,169,166,169,167,168,170,171,168,171,169,170,172,173,170,173,171,172,174,175,172,175,173,174,176,177,174,177,175,176,146,149,176,149,177,178,146,147,178,147,150,178,150,152,178,152,154,178,154,156,178,156,158,178,158,160,178,160,162,178,162,164,178,164,166,178,166,168,178,168,170,178,170,172,178,172,174,178,174,176,178,176,146,179,180,181,179,181,182,180,183,184,180,184,181,183,185,186,183,186,184,185,187,188,185,188,186,187,189,190,187,190,188,189,191,192,189,192,190,191,193,194,191,194,192,193,195,196,193,196,194,195,197,198,195,198,196,197,199,200,197,200,198,199,201,202,199,202,200,201,203,204,201,204,202,203,205,206,203,206,204,205,207,208,205,208,206,207,209,210,207,210,208,209,179,182,209,182,210,211,179,180,211,180,183,211,183,185,211,185,187,211,187,189,211,189,191,211,191,193,211,193,195,211,195,197,211,197,199,211,199,201,211,201,203,211,203,205,211,205,207,211,207,209,211,209,179,72,73,76,72,76,77,74,75,78,74,78,79]],"3004":[[0,2400,0,400,2400,0,370,2400,153,283,2400,283,153,2400,370,0,2400,400,-153,2400,370,-283,2400,283,-370,2400,153,-400,2400,0,-370,2400,-153,-283,2400,-283,-153,2400,-370,0,2400,-400,153,2400,-370,283,2400,-283,370,2400,-153,400,400,0,370,400,153,283,400,283,153,400,370,0,400,400,-153,400,370,-283,400,283,-370,400,153,-400,400,0,-370,400,-153,-283,400,-283,-153,400,-370,0,400,-400,153,400,-370,283,400,-283,370,400,-153,-1600,400,600,1600,400,600,1600,400,-600,-1600,400,-600,-1600,2400,600,1600,2400,600,-1600,2400,-600,1600,2400,-600,2e3,2400,1e3,-2e3,2400,1e3,-2e3,2400,-1e3,2e3,2400,-1e3,2e3,0,1e3,2e3,0,-1e3,-2e3,0,-1e3,-2e3,0,1e3,1600,-400,0,1554,-400,230,1554,0,230,1600,0,0,1424,-400,424,1424,0,424,1230,-400,554,1230,0,554,1e3,-400,600,1e3,0,600,770,-400,554,770,0,554,576,-400,424,576,0,424,446,-400,230,446,0,230,400,-400,0,400,0,0,446,-400,-230,446,0,-230,576,-400,-424,576,0,-424,770,-400,-554,770,0,-554,1e3,-400,-600,1e3,0,-600,1230,-400,-554,1230,0,-554,1424,-400,-424,1424,0,-424,1554,-400,-230,1554,0,-230,1e3,-400,0,-400,-400,0,-446,-400,230,-446,0,230,-400,0,0,-576,-400,424,-576,0,424,-770,-400,554,-770,0,554,-1e3,-400,600,-1e3,0,600,-1230,-400,554,-1230,0,554,-1424,-400,424,-1424,0,424,-1554,-400,230,-1554,0,230,-1600,-400,0,-1600,0,0,-1554,-400,-230,-1554,0,-230,-1424,-400,-424,-1424,0,-424,-1230,-400,-554,-1230,0,-554,-1e3,-400,-600,-1e3,0,-600,-770,-400,-554,-770,0,-554,-576,-400,-424,-576,0,-424,-446,-400,-230,-446,0,-230,-1e3,-400,0],[0,1,2,0,2,3,0,3,4,0,4,5,0,5,6,0,6,7,0,7,8,0,8,9,0,9,10,0,10,11,0,11,12,0,12,13,0,13,14,0,14,15,0,15,16,0,16,1,17,18,2,17,2,1,18,19,3,18,3,2,19,20,4,19,4,3,20,21,5,20,5,4,21,22,6,21,6,5,22,23,7,22,7,6,23,24,8,23,8,7,24,25,9,24,9,8,25,26,10,25,10,9,26,27,11,26,11,10,27,28,12,27,12,11,28,29,13,28,13,12,29,30,14,29,14,13,30,31,15,30,15,14,31,32,16,31,16,15,32,17,1,32,1,16,33,34,35,33,35,36,33,37,38,33,38,34,36,39,37,36,37,33,35,40,39,35,39,36,34,38,40,34,40,35,41,38,37,41,37,42,42,37,39,42,39,43,43,39,40,43,40,44,44,40,38,44,38,41,45,46,47,45,47,48,45,48,42,45,42,41,48,47,43,48,43,42,46,45,41,46,41,44,49,50,51,49,51,52,50,53,54,50,54,51,53,55,56,53,56,54,55,57,58,55,58,56,57,59,60,57,60,58,59,61,62,59,62,60,61,63,64,61,64,62,63,65,66,63,66,64,65,67,68,65,68,66,67,69,70,67,70,68,69,71,72,69,72,70,71,73,74,71,74,72,73,75,76,73,76,74,75,77,78,75,78,76,77,79,80,77,80,78,79,49,52,79,52,80,81,49,50,81,50,53,81,53,55,81,55,57,81,57,59,81,59,61,81,61,63,81,63,65,81,65,67,81,67,69,81,69,71,81,71,73,81,73,75,81,75,77,81,77,79,81,79,49,82,83,84,82,84,85,83,86,87,83,87,84,86,88,89,86,89,87,88,90,91,88,91,89,90,92,93,90,93,91,92,94,95,92,95,93,94,96,97,94,97,95,96,98,99,96,99,97,98,100,101,98,101,99,100,102,103,100,103,101,102,104,105,102,105,103,104,106,107,104,107,105,106,108,109,106,109,107,108,110,111,108,111,109,110,112,113,110,113,111,112,82,85,112,85,113,114,82,83,114,83,86,114,86,88,114,88,90,114,90,92,114,92,94,114,94,96,114,96,98,114,98,100,114,100,102,114,102,104,114,104,106,114,106,108,114,108,110,114,110,112,114,112,82,43,44,46,43,46,47]],"3005":[[0,-400,-600,230,-400,-554,230,0,-554,0,0,-600,424,-400,-424,424,0,-424,554,-400,-230,554,0,-230,600,-400,0,600,0,0,554,-400,230,554,0,230,424,-400,424,424,0,424,230,-400,554,230,0,554,0,-400,600,0,0,600,-230,-400,554,-230,0,554,-424,-400,424,-424,0,424,-554,-400,230,-554,0,230,-600,-400,0,-600,0,0,-554,-400,-230,-554,0,-230,-424,-400,-424,-424,0,-424,-230,-400,-554,-230,0,-554,0,-400,0,-1e3,0,1e3,-1e3,0,-1e3,1e3,0,-1e3,1e3,0,1e3,1e3,2400,1e3,-1e3,2400,1e3,1e3,2400,-1e3,-1e3,2400,-1e3,600,400,600,-600,400,600,-600,400,-600,600,400,-600,600,2400,600,-600,2400,600,600,2400,-600,-600,2400,-600],[0,1,2,0,2,3,1,4,5,1,5,2,4,6,7,4,7,5,6,8,9,6,9,7,8,10,11,8,11,9,10,12,13,10,13,11,12,14,15,12,15,13,14,16,17,14,17,15,16,18,19,16,19,17,18,20,21,18,21,19,20,22,23,20,23,21,22,24,25,22,25,23,24,26,27,24,27,25,26,28,29,26,29,27,28,30,31,28,31,29,30,0,3,30,3,31,32,0,1,32,1,4,32,4,6,32,6,8,32,8,10,32,10,12,32,12,14,32,14,16,32,16,18,32,18,20,32,20,22,32,22,24,32,24,26,32,26,28,32,28,30,32,30,0,33,34,35,33,35,36,33,36,37,33,37,38,36,35,39,36,39,37,34,33,38,34,38,40,41,42,43,41,43,44,41,45,46,41,46,42,44,47,45,44,45,41,43,48,47,43,47,44,42,46,48,42,48,43,48,47,39,48,39,40,39,47,45,39,45,37,45,46,38,45,38,37,38,46,48,38,48,40,40,39,35,40,35,34]],"3010":[[-2400,-400,0,-2446,-400,230,-2446,0,230,-2400,0,0,-2576,-400,424,-2576,0,424,-2770,-400,554,-2770,0,554,-3e3,-400,600,-3e3,0,600,-3230,-400,554,-3230,0,554,-3424,-400,424,-3424,0,424,-3554,-400,230,-3554,0,230,-3600,-400,0,-3600,0,0,-3554,-400,-230,-3554,0,-230,-3424,-400,-424,-3424,0,-424,-3230,-400,-554,-3230,0,-554,-3e3,-400,-600,-3e3,0,-600,-2770,-400,-554,-2770,0,-554,-2576,-400,-424,-2576,0,-424,-2446,-400,-230,-2446,0,-230,-3e3,-400,0,-400,-400,0,-446,-400,230,-446,0,230,-400,0,0,-576,-400,424,-576,0,424,-770,-400,554,-770,0,554,-1e3,-400,600,-1e3,0,600,-1230,-400,554,-1230,0,554,-1424,-400,424,-1424,0,424,-1554,-400,230,-1554,0,230,-1600,-400,0,-1600,0,0,-1554,-400,-230,-1554,0,-230,-1424,-400,-424,-1424,0,-424,-1230,-400,-554,-1230,0,-554,-1e3,-400,-600,-1e3,0,-600,-770,-400,-554,-770,0,-554,-576,-400,-424,-576,0,-424,-446,-400,-230,-446,0,-230,-1e3,-400,0,1600,-400,0,1554,-400,230,1554,0,230,1600,0,0,1424,-400,424,1424,0,424,1230,-400,554,1230,0,554,1e3,-400,600,1e3,0,600,770,-400,554,770,0,554,576,-400,424,576,0,424,446,-400,230,446,0,230,400,-400,0,400,0,0,446,-400,-230,446,0,-230,576,-400,-424,576,0,-424,770,-400,-554,770,0,-554,1e3,-400,-600,1e3,0,-600,1230,-400,-554,1230,0,-554,1424,-400,-424,1424,0,-424,1554,-400,-230,1554,0,-230,1e3,-400,0,3600,-400,0,3554,-400,230,3554,0,230,3600,0,0,3424,-400,424,3424,0,424,3230,-400,554,3230,0,554,3e3,-400,600,3e3,0,600,2770,-400,554,2770,0,554,2576,-400,424,2576,0,424,2446,-400,230,2446,0,230,2400,-400,0,2400,0,0,2446,-400,-230,2446,0,-230,2576,-400,-424,2576,0,-424,2770,-400,-554,2770,0,-554,3e3,-400,-600,3e3,0,-600,3230,-400,-554,3230,0,-554,3424,-400,-424,3424,0,-424,3554,-400,-230,3554,0,-230,3e3,-400,0,-2e3,2400,0,-1600,2400,0,-1630,2400,153,-1717,2400,283,-1847,2400,370,-2e3,2400,400,-2153,2400,370,-2283,2400,283,-2370,2400,153,-2400,2400,0,-2370,2400,-153,-2283,2400,-283,-2153,2400,-370,-2e3,2400,-400,-1847,2400,-370,-1717,2400,-283,-1630,2400,-153,-1600,400,0,-1630,400,153,-1717,400,283,-1847,400,370,-2e3,400,400,-2153,400,370,-2283,400,283,-2370,400,153,-2400,400,0,-2370,400,-153,-2283,400,-283,-2153,400,-370,-2e3,400,-400,-1847,400,-370,-1717,400,-283,-1630,400,-153,0,2400,0,400,2400,0,370,2400,153,283,2400,283,153,2400,370,0,2400,400,-153,2400,370,-283,2400,283,-370,2400,153,-400,2400,0,-370,2400,-153,-283,2400,-283,-153,2400,-370,0,2400,-400,153,2400,-370,283,2400,-283,370,2400,-153,400,400,0,370,400,153,283,400,283,153,400,370,0,400,400,-153,400,370,-283,400,283,-370,400,153,-400,400,0,-370,400,-153,-283,400,-283,-153,400,-370,0,400,-400,153,400,-370,283,400,-283,370,400,-153,2e3,2400,0,2400,2400,0,2370,2400,153,2283,2400,283,2153,2400,370,2e3,2400,400,1847,2400,370,1717,2400,283,1630,2400,153,1600,2400,0,1630,2400,-153,1717,2400,-283,1847,2400,-370,2e3,2400,-400,2153,2400,-370,2283,2400,-283,2370,2400,-153,2400,400,0,2370,400,153,2283,400,283,2153,400,370,2e3,400,400,1847,400,370,1717,400,283,1630,400,153,1600,400,0,1630,400,-153,1717,400,-283,1847,400,-370,2e3,400,-400,2153,400,-370,2283,400,-283,2370,400,-153,-4e3,0,1e3,-4e3,0,-1e3,4e3,0,-1e3,4e3,0,1e3,4e3,2400,1e3,-4e3,2400,1e3,4e3,2400,-1e3,-4e3,2400,-1e3,3600,400,600,-3600,400,600,-3600,400,-600,3600,400,-600,3600,2400,600,-3600,2400,600,3600,2400,-600,-3600,2400,-600],[0,1,2,0,2,3,1,4,5,1,5,2,4,6,7,4,7,5,6,8,9,6,9,7,8,10,11,8,11,9,10,12,13,10,13,11,12,14,15,12,15,13,14,16,17,14,17,15,16,18,19,16,19,17,18,20,21,18,21,19,20,22,23,20,23,21,22,24,25,22,25,23,24,26,27,24,27,25,26,28,29,26,29,27,28,30,31,28,31,29,30,0,3,30,3,31,32,0,1,32,1,4,32,4,6,32,6,8,32,8,10,32,10,12,32,12,14,32,14,16,32,16,18,32,18,20,32,20,22,32,22,24,32,24,26,32,26,28,32,28,30,32,30,0,33,34,35,33,35,36,34,37,38,34,38,35,37,39,40,37,40,38,39,41,42,39,42,40,41,43,44,41,44,42,43,45,46,43,46,44,45,47,48,45,48,46,47,49,50,47,50,48,49,51,52,49,52,50,51,53,54,51,54,52,53,55,56,53,56,54,55,57,58,55,58,56,57,59,60,57,60,58,59,61,62,59,62,60,61,63,64,61,64,62,63,33,36,63,36,64,65,33,34,65,34,37,65,37,39,65,39,41,65,41,43,65,43,45,65,45,47,65,47,49,65,49,51,65,51,53,65,53,55,65,55,57,65,57,59,65,59,61,65,61,63,65,63,33,66,67,68,66,68,69,67,70,71,67,71,68,70,72,73,70,73,71,72,74,75,72,75,73,74,76,77,74,77,75,76,78,79,76,79,77,78,80,81,78,81,79,80,82,83,80,83,81,82,84,85,82,85,83,84,86,87,84,87,85,86,88,89,86,89,87,88,90,91,88,91,89,90,92,93,90,93,91,92,94,95,92,95,93,94,96,97,94,97,95,96,66,69,96,69,97,98,66,67,98,67,70,98,70,72,98,72,74,98,74,76,98,76,78,98,78,80,98,80,82,98,82,84,98,84,86,98,86,88,98,88,90,98,90,92,98,92,94,98,94,96,98,96,66,99,100,101,99,101,102,100,103,104,100,104,101,103,105,106,103,106,104,105,107,108,105,108,106,107,109,110,107,110,108,109,111,112,109,112,110,111,113,114,111,114,112,113,115,116,113,116,114,115,117,118,115,118,116,117,119,120,117,120,118,119,121,122,119,122,120,121,123,124,121,124,122,123,125,126,123,126,124,125,127,128,125,128,126,127,129,130,127,130,128,129,99,102,129,102,130,131,99,100,131,100,103,131,103,105,131,105,107,131,107,109,131,109,111,131,111,113,131,113,115,131,115,117,131,117,119,131,119,121,131,121,123,131,123,125,131,125,127,131,127,129,131,129,99,132,133,134,132,134,135,132,135,136,132,136,137,132,137,138,132,138,139,132,139,140,132,140,141,132,141,142,132,142,143,132,143,144,132,144,145,132,145,146,132,146,147,132,147,148,132,148,133,149,150,134,149,134,133,150,151,135,150,135,134,151,152,136,151,136,135,152,153,137,152,137,136,153,154,138,153,138,137,154,155,139,154,139,138,155,156,140,155,140,139,156,157,141,156,141,140,157,158,142,157,142,141,158,159,143,158,143,142,159,160,144,159,144,143,160,161,145,160,145,144,161,162,146,161,146,145,162,163,147,162,147,146,163,164,148,163,148,147,164,149,133,164,133,148,165,166,167,165,167,168,165,168,169,165,169,170,165,170,171,165,171,172,165,172,173,165,173,174,165,174,175,165,175,176,165,176,177,165,177,178,165,178,179,165,179,180,165,180,181,165,181,166,182,183,167,182,167,166,183,184,168,183,168,167,184,185,169,184,169,168,185,186,170,185,170,169,186,187,171,186,171,170,187,188,172,187,172,171,188,189,173,188,173,172,189,190,174,189,174,173,190,191,175,190,175,174,191,192,176,191,176,175,192,193,177,192,177,176,193,194,178,193,178,177,194,195,179,194,179,178,195,196,180,195,180,179,196,197,181,196,181,180,197,182,166,197,166,181,198,199,200,198,200,201,198,201,202,198,202,203,198,203,204,198,204,205,198,205,206,198,206,207,198,207,208,198,208,209,198,209,210,198,210,211,198,211,212,198,212,213,198,213,214,198,214,199,215,216,200,215,200,199,216,217,201,216,201,200,217,218,202,217,202,201,218,219,203,218,203,202,219,220,204,219,204,203,220,221,205,220,205,204,221,222,206,221,206,205,222,223,207,222,207,206,223,224,208,223,208,207,224,225,209,224,209,208,225,226,210,225,210,209,226,227,211,226,211,210,227,228,212,227,212,211,228,229,213,228,213,212,229,230,214,229,214,213,230,215,199,230,199,214,231,232,233,231,233,234,231,234,235,231,235,236,234,233,237,234,237,235,232,231,236,232,236,238,239,240,241,239,241,242,239,243,244,239,244,240,242,245,243,242,243,239,241,246,245,241,245,242,240,244,246,240,246,241,246,245,237,246,237,238,237,245,243,237,243,235,235,243,244,235,244,236,236,244,246,236,246,238,238,237,233,238,233,232]]};var B3={0:2436662,1:1204941,2:38746,4:14885656,14:16760073,15:16776696,19:14729860},Mo;function z3(){let i=document.createElement("canvas");i.width=1100,i.height=550,i.className="brick-canvas",i.setAttribute("aria-hidden","true");let t=i.getContext("webgl2",{alpha:!1,antialias:!0,preserveDrawingBuffer:!0}),e=t?new w0({canvas:i,context:t,antialias:!0,preserveDrawingBuffer:!0}):null,n=new E0,s=new un,r=new hi(-125,125,62.5,-62.5,1,2400),a={};for(let[T,[w,L]]of Object.entries(yo)){let Z=new en;Z.setAttribute("position",new Oe(w.map(y=>y*.01),3)),Z.setIndex(L);let g=Z.toNonIndexed();g.computeVertexNormals(),a[T]=g}let o={};function c(T,w){let L=T+"-"+w;if(!o[L]){let Z=new Ut(B3[T]);w&&Z.lerp(new Ut(15265251),.28),o[L]=new Ci({color:Z,metalness:.036,roughness:.38,side:De})}return o[L]}let l=new Pi(16774886,2.18);l.position.set(-149,304,165),l.castShadow=!0,l.shadow.mapSize.set(1024,1024),Object.assign(l.shadow.camera,{left:-184,right:184,top:184,bottom:-184,near:1,far:760}),l.shadow.bias=-23e-5,l.shadow.normalBias=.26,l.shadow.camera.updateProjectionMatrix();let h=new Pi(15268607,1.4);h.position.set(90,112,-90);let p=new xe(new li(4e3,4e3),new Ci({color:11324872,roughness:1}));p.rotation.x=-Math.PI/2,p.position.y=-8.4,p.receiveShadow=!0,n.add(s,l,h,p,new R0(16776186,16047817,1.71)),s.rotation.x=Math.PI,e&&(e.shadowMap.enabled=!0,e.shadowMap.type=Rr);let f=.6,m=.45,x=12,M=265;function d(){let T=i.getContext("2d"),w=i.width,L=i.height;T.fillStyle="#cee6df",T.fillRect(0,0,w,L);let Z=T.getImageData(0,0,w,L),g=Z.data,y=new Float32Array(w*L).fill(1/0),z=new N,B=new N,V=new N,J=new N,k=new N(-.43,.84,.6).normalize();for(let Q of s.children){let Dt=function(Rt,W){Rt.fromBufferAttribute(H.position,W).applyMatrix4(lt),Rt.x=(Rt.x+1)*w*.5,Rt.y=(1-Rt.y)*L*.5},H=Q.geometry.attributes,rt=Q.matrixWorld,lt=new jt().multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse).multiply(rt),pt=Q.material.color.clone().convertLinearToSRGB();for(let Rt=0;Rt<H.position.count;Rt+=3){Dt(z,Rt),Dt(B,Rt+1),Dt(V,Rt+2);let W=B.x-z.x,K=B.y-z.y,ut=V.x-z.x,at=V.y-z.y,bt=W*at-K*ut;if(Math.abs(bt)<.001)continue;J.fromBufferAttribute(H.normal,Rt).transformDirection(rt),bt>0&&J.multiplyScalar(-1);let yt=255*(.62+.49*Math.max(0,J.dot(k))),Nt=Math.max(0,Math.floor(Math.min(z.x,B.x,V.x))),Gt=Math.min(w-1,Math.ceil(Math.max(z.x,B.x,V.x))),Ft=Math.max(0,Math.floor(Math.min(z.y,B.y,V.y))),R=Math.min(L-1,Math.ceil(Math.max(z.y,B.y,V.y)));for(let oe=Ft;oe<=R;oe++)for(let Lt=Nt;Lt<=Gt;Lt++){let Ot=Lt+.5-z.x,Mt=oe+.5-z.y,Yt=(Ot*at-Mt*ut)/bt,St=(Mt*W-Ot*K)/bt;if(Yt<0||St<0||Yt+St>1)continue;let b=z.z+Yt*(B.z-z.z)+St*(V.z-z.z),_=oe*w+Lt;b>=y[_]||(y[_]=b,g[4*_]=yt*pt.r,g[4*_+1]=yt*pt.g,g[4*_+2]=yt*pt.b)}}}T.putImageData(Z,0,0)}function u(){let T=Math.cos(m);r.position.set(900*T*Math.sin(f),x+900*Math.sin(m),900*T*Math.cos(f)),r.lookAt(0,x,0),r.updateMatrixWorld(),n.updateMatrixWorld(!0);let w=0,L=new N;for(let Z of s.children){let g=Z.geometry;g.boundingBox||g.computeBoundingBox();let{min:y,max:z}=g.boundingBox;for(let B of[y.x,z.x])for(let V of[y.y,z.y])for(let J of[y.z,z.z])L.set(B,V,J).applyMatrix4(Z.matrixWorld).applyMatrix4(r.matrixWorldInverse),w=Math.max(w,2*Math.abs(L.x),4*Math.abs(L.y))}M=Math.max(246,w*1.08),Object.assign(r,{left:-M/2,right:M/2,top:M/4,bottom:-M/4}),r.updateProjectionMatrix(),e?e.render(n,r):d()}function A(T,w){s.clear(),x=Math.max(7,Math.max(...T.map(L=>-L.y))*.42-3);for(let[L,Z]of[{name:"3036",c:19,x:0,y:0,z:0,turn:0},...T].entries()){let g=new xe(a[Z.name],c(Z.c,L>0&&L-1!==w));g.userData.index=L-1,g.position.set(Z.x,Z.y,Z.z),g.rotation.y=Z.turn*Math.PI*.5,g.castShadow=g.receiveShadow=!0,s.add(g)}u()}function S(T,w){let L=new C0;return L.setFromCamera(new Vt(T,w),r),L.intersectObjects(s.children,!1)[0]?.object.userData.index??-1}function E(T,w){f+=T,m=ho.clamp(m+w,.15,1.42),u()}function O(){f=.6,m=.45,u()}return{canvas:i,update:A,hit:S,orbit:E,reset:O}}window.tractorView=()=>Mo||(Mo=z3());})();
/*! Bundled license information:

three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2024 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
