const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./conservatory-CW3mjvQi.js","./props-B6cxXMth.js","./estuary-CsqO7mGq.js","./archive-BI-PV4Ul.js","./starlight-B4Pf-pyd.js","./jasmine-D090Cfna.js","./sleighbell-C7i4_5iE.js","./simple-DuMhGl8a.js"])))=>i.map(i=>d[i]);
(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n).catch(()=>{})}})();var e=[`none`,`bridge`,`arch`,`house`,`roof`,`cutaway`,`glass`,`pillars`,`walls`,`dark`,`reveal`,`decoy`],u=(e,t,n,r)=>e===1?t:e===2?n:r,rr=1.25,oi=.16;function i(e,t,n){let r=[],i=e.phrases.map(e=>e.beat).filter(t=>t<e.finishBeat);i.push(e.finishBeat);let a=t.corners.map(e=>e.beat),o=e=>a.every(t=>Math.abs(t-e)>.12);for(let t=0;t+1<i.length;t++){let a=i[t],s=i[t+1]-a;if(a<e.startBeat+4||i[t+1]>=e.finishBeat-1e-6||s<n+6)continue;let c=Math.round(a+7/16*s),l=[.25,.1,.4,.6,-.15].find(e=>o(c+e)&&o(c+e+n));if(l===void 0)continue;let u=c+l;u<a+4||u+n>i[t+1]-.5||r.push({a:u,b:u+n})}return r}function a(e,t,n,r){let i={minX:1/0,maxX:-1/0,minZ:1/0,maxZ:-1/0};for(let[a,o]of e.outlineBetween(t,n,r))i.minX=Math.min(i.minX,a),i.maxX=Math.max(i.maxX,a),i.minZ=Math.min(i.minZ,o),i.maxZ=Math.max(i.maxZ,o);return i}function o(e,t,n,r=rr){let i=(e,t,i,a)=>{t-e>.05&&a-i>.05&&n.push({minX:e,maxX:t,minZ:i,maxZ:a,y0:0,y1:r,kind:`solid`,role:`wall`})},a=(e,n,r,a)=>{let o=n-oi/2,s=n+oi/2,c=(t,n)=>e?i(t,n,o,s):i(o,s,t,n),l=[];for(let n of t){let t=e?n.minZ:n.minX,r=e?n.maxZ:n.maxX;s<=t-.2||o>=r+.2||l.push(e?[n.minX-.2,n.maxX+.2]:[n.minZ-.2,n.maxZ+.2])}l.sort((e,t)=>e[0]-t[0]);let u=r;for(let[e,t]of l)if(e>u&&c(u,Math.min(e,a)),(u=Math.max(u,t))>=a)break;u<a&&c(u,a)},o=oi/2;a(!1,e.minX+o,e.minZ,e.maxZ),a(!1,e.maxX-o,e.minZ,e.maxZ),a(!0,e.minZ+o,e.minX,e.maxX),a(!0,e.maxZ-o,e.minX,e.maxX),n.push({...e,y0:r-.18,y1:r,kind:`solid`,role:`roof`})}function s(e){return Math.abs(e.x1-e.x0)+Math.abs(e.z1-e.z0)}function c(e,t,n=1){return e.filter((e,r)=>r>=n&&(r-n)%t===0)}function l(e,t,n,r,l){let d={id:e,strength:t,boxes:[],studs:[],lamps:[],posts:[],sight:null,reveal:null,cues:[],clear:[],covered:0,count:0},f=r.tempo,p=f.beatToSec(n.startBeat+6),m=f.beatToSec(n.finishBeat-6),h=e=>e>p&&e<m,g=r.segments.filter(e=>h(e.t0)&&h(e.t1)),_=r.corners.filter(e=>h(e.t)),v=e=>Math.max(r.segments[e.index].halfWidth,r.segments[Math.min(r.segments.length-1,e.index+1)].halfWidth);switch(e){case`bridge`:{let e=u(t,1.2,1.6,2),n=g.filter(e=>s(e)>=2+2*(e.halfWidth+1.1));for(let i of c(n,u(t,4,3,2),0)){let t=(i.x0+i.x1)/2,n=(i.z0+i.z1)/2,a=i.halfWidth+.45,s=i.axis===0?{minX:t-e/2,maxX:t+e/2,minZ:n-a,maxZ:n+a}:{minX:t-a,maxX:t+a,minZ:n-e/2,maxZ:n+e/2};o(s,r.rects,d.boxes),d.clear.push(s),d.count++}break}case`arch`:{let e=c(_,u(t,5,3,2),2);for(let t of e){let e=r.segments[t.index],n=r.segments[t.index+1];if(!n)continue;let i=v(t)+.5;if(s(e)<i+e.halfWidth+.5||s(n)<i+n.halfWidth+.5)continue;let a={minX:t.x-i,maxX:t.x+i,minZ:t.z-i,maxZ:t.z+i};o(a,r.rects,d.boxes),d.studs.push({x:t.x,z:t.z,y:rr}),d.clear.push(a),d.covered++,d.count++}break}case`house`:case`roof`:case`cutaway`:case`glass`:{let s=u(t,1.5,2.5,4);for(let t of i(n,r,s)){let n=f.beatToSec(t.a),i=f.beatToSec(t.b),s=a(r,n,i,.45),c=r.corners.filter(e=>e.t>n&&e.t<i);if(e===`house`){o(s,r.rects,d.boxes);for(let e of c)d.studs.push({x:e.x,z:e.z,y:rr})}else{let t=e===`cutaway`?2.8:2.05;d.boxes.push({...s,y0:t-.15,y1:t,kind:e===`roof`?`solid`:e===`cutaway`?`cutaway`:`glass`,role:`roof`});for(let[e,n]of[[s.minX,s.minZ],[s.maxX,s.minZ],[s.maxX,s.maxZ],[s.minX,s.maxZ]]){let r=e+Math.sign((s.minX+s.maxX)/2-e)*.2,i=n+Math.sign((s.minZ+s.maxZ)/2-n)*.2;l.distToPath(r,i)>.4&&d.posts.push({x:r,z:i,h:t-.15})}if(e===`roof`)for(let e of c)d.studs.push({x:e.x,z:e.z,y:t})}d.clear.push(s),d.covered+=c.length,d.count++}break}case`pillars`:{let e=g.filter(e=>s(e)>=(r.segments[e.index-1]?.halfWidth??e.halfWidth)+e.halfWidth*2+2.6);for(let n of c(e,u(t,3,2,1),0)){let e=r.segments[n.index-1],i=r.segments[n.index+1],a=n.halfWidth+.3+.12,o=(e?.halfWidth??n.halfWidth)+.3+.3+a,c=s(n),f=Math.max(o,c*.55);if(f>c-(i?.halfWidth??n.halfWidth)-.5)continue;let p=n.axis===0?n.x0+f:n.x0,m=n.axis===0?n.z0:n.z0+f,h=p-a,g=m-a;l.distToPath(h,g)<.38||(d.boxes.push({minX:h-.3,maxX:h+.3,minZ:g-.3,maxZ:g+.3,y0:-.4,y1:u(t,2.6,3,3.4),kind:`solid`,role:`pillar`}),d.clear.push({minX:h-.3-.3,maxX:h+.3+.3,minZ:g-.3-.3,maxZ:g+.3+.3}),d.count++)}break}case`walls`:{let e=u(t,.5,.7,.9);for(let t of g){let n=r.segments[t.index-1],i=r.segments[t.index+1],a=(n?.halfWidth??t.halfWidth)+.15,o=(i?.halfWidth??t.halfWidth)+.15,s=t.halfWidth+.14;if(t.axis===0){let n=t.x0+a,r=t.x1-o;if(r-n<.6)continue;for(let i of[-1,1])d.boxes.push({minX:n,maxX:r,minZ:t.z0+i*s-.07,maxZ:t.z0+i*s+.07,y0:-.3,y1:e,kind:`solid`,role:`wall`})}else{let n=t.z0+a,r=t.z1-o;if(r-n<.6)continue;for(let i of[-1,1])d.boxes.push({minX:t.x0+i*s-.07,maxX:t.x0+i*s+.07,minZ:n,maxZ:r,y0:-.3,y1:e,kind:`solid`,role:`wall`})}d.count++}break}case`dark`:d.sight=u(t,12,9,6.5);for(let e of r.corners)d.lamps.push({x:e.x,z:e.z});d.count=1;break;case`reveal`:d.reveal=u(t,9,6.5,4.5),d.count=1;break;case`decoy`:for(let e of c(_,u(t,6,4,2),2))d.cues.push({beat:e.beat,type:`decoy`,value:6}),d.count++}return d}var t=[`fixed`,`sections`,`swing`,`cut`,`turn`,`low`,`high`,`zoom`,`orbit`,`drift`,`ahead`,`pulse`],d=(e,t,n,r)=>e===1?t:e===2?n:r;function f(e,t,n,r){let i=function(e){return e.phrases.map(e=>e.beat).filter(t=>t<e.finishBeat-2)}(n),a=[],o={},s=-n.countInBeats-4,c=e=>r.tempo.beatToSec(e+1)-r.tempo.beatToSec(e),l=(e,t=()=>({}))=>{a.push({beat:s,yaw:0}),i.slice(1).forEach((n,r)=>a.push({beat:n,yaw:r%2?e:-e,...t(r)})),o.anchor=!0};switch(e){case`sections`:{let e=d(t,.6,1,1.5),n=[-2,-5,-3,-6],r=[1,1.05,1,1.08],o=[0,-6,6,-4];a.push({beat:s,pitch:n[0]*e,dist:1,yaw:0}),i.slice(1).forEach((t,i)=>a.push({beat:t,pitch:n[(i+1)%4]*e,dist:1+(r[(i+1)%4]-1)*e,yaw:o[(i+1)%4]*e}));break}case`swing`:l(d(t,18,28,40));break;case`cut`:l(d(t,18,28,40),e=>({dist:e%2?1:.9})),o.cut=!0;break;case`turn`:l(d(t,50,65,80)),o.ease=.6;break;case`low`:a.push({beat:s,pitch:d(t,-9,-13,-17),dist:d(t,.86,.78,.7)});break;case`high`:a.push({beat:s,pitch:d(t,18,28,40),dist:d(t,1.08,1.14,1.2)});break;case`zoom`:{let e=d(t,1.22,1.34,1.46),o=d(t,.84,.74,.66),c=[];for(let e=0;e<i.length;e++){let t=i[e+1]??n.finishBeat;c.push(i[e],(i[e]+t)/2)}let l=c.map((e,t)=>r.corners.filter(r=>r.beat>=e&&r.beat<(c[t+1]??n.finishBeat)).length/Math.max(1,(c[t+1]??n.finishBeat)-e)),u=[...l].sort((e,t)=>e-t)[l.length>>1]??0;a.push({beat:s,dist:1}),c.slice(1).forEach((t,n)=>a.push({beat:t,dist:l[n+1]>u?e:o}));break}case`orbit`:o.anchor=!0,o.orbit={deg:d(t,14,22,32),periodSec:16*c(i[1]??0)};break;case`drift`:o.drift={units:d(t,2.5,3.5,5),periodSec:8*c(i[1]??0)};break;case`ahead`:a.push({beat:s,ahead:d(t,3,5,7),dist:d(t,1.1,1.18,1.26)});break;case`pulse`:o.pulse={amount:d(t,.015,.03,.05),beatAt:e=>r.tempo.secToBeat(e)}}return{id:e,strength:t,keys:a,style:o}}var p=1e3,m=1001,h=1002,g=1003,_=1004,v=1005,y=1006,b=1007,x=1008,S=1009,C=1010,w=1011,T=1012,E=1013,D=1014,O=1015,k=1016,A=1017,j=1018,ee=1020,M=35902,N=1021,te=1022,P=1023,ne=1024,re=1025,ie=1026,F=1027,I=1028,ae=1029,oe=1030,se=1031,ce=1033,le=33776,ue=33777,de=33778,fe=33779,pe=35840,me=35841,L=35842,he=35843,ge=36196,_e=37492,R=37496,ve=37808,z=37809,B=37810,ye=37811,be=37812,xe=37813,Se=37814,Ce=37815,we=37816,Te=37817,Ee=37818,et=37819,tt=37820,nt=37821,rt=36492,it=36494,at=36495,ot=36283,st=36284,ct=36285,lt=36286,ut=2300,dt=2301,ft=2302,pt=2400,mt=2401,ht=2402,gt=3200,_t=3201,vt=`srgb`,yt=`srgb-linear`,bt=`linear`,xt=`srgb`,St=7680,Ct=35044,wt=35048,Tt=2e3,Et=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){if(this._listeners===void 0)return!1;let n=this._listeners;return n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){if(this._listeners===void 0)return;let n=this._listeners[e];if(n!==void 0){let e=n.indexOf(t);e!==-1&&n.splice(e,1)}}dispatchEvent(e){if(this._listeners===void 0)return;let t=this._listeners[e.type];if(t!==void 0){e.target=this;let n=t.slice(0);for(let t=0,r=n.length;t<r;t++)n[t].call(this,e);e.target=null}}},en=`00.01.02.03.04.05.06.07.08.09.0a.0b.0c.0d.0e.0f.10.11.12.13.14.15.16.17.18.19.1a.1b.1c.1d.1e.1f.20.21.22.23.24.25.26.27.28.29.2a.2b.2c.2d.2e.2f.30.31.32.33.34.35.36.37.38.39.3a.3b.3c.3d.3e.3f.40.41.42.43.44.45.46.47.48.49.4a.4b.4c.4d.4e.4f.50.51.52.53.54.55.56.57.58.59.5a.5b.5c.5d.5e.5f.60.61.62.63.64.65.66.67.68.69.6a.6b.6c.6d.6e.6f.70.71.72.73.74.75.76.77.78.79.7a.7b.7c.7d.7e.7f.80.81.82.83.84.85.86.87.88.89.8a.8b.8c.8d.8e.8f.90.91.92.93.94.95.96.97.98.99.9a.9b.9c.9d.9e.9f.a0.a1.a2.a3.a4.a5.a6.a7.a8.a9.aa.ab.ac.ad.ae.af.b0.b1.b2.b3.b4.b5.b6.b7.b8.b9.ba.bb.bc.bd.be.bf.c0.c1.c2.c3.c4.c5.c6.c7.c8.c9.ca.cb.cc.cd.ce.cf.d0.d1.d2.d3.d4.d5.d6.d7.d8.d9.da.db.dc.dd.de.df.e0.e1.e2.e3.e4.e5.e6.e7.e8.e9.ea.eb.ec.ed.ee.ef.f0.f1.f2.f3.f4.f5.f6.f7.f8.f9.fa.fb.fc.fd.fe.ff`.split(`.`),tn=1234567,nn=Math.PI/180,rn=180/Math.PI;function an(){let e=Math.random()*0xffffffff|0,t=Math.random()*0xffffffff|0,n=Math.random()*0xffffffff|0,r=Math.random()*0xffffffff|0;return(en[e&255]+en[e>>8&255]+en[e>>16&255]+en[e>>24&255]+`-`+en[t&255]+en[t>>8&255]+`-`+en[t>>16&15|64]+en[t>>24&255]+`-`+en[n&63|128]+en[n>>8&255]+`-`+en[n>>16&255]+en[n>>24&255]+en[r&255]+en[r>>8&255]+en[r>>16&255]+en[r>>24&255]).toLowerCase()}function V(e,t,n){return Math.max(t,Math.min(n,e))}function on(e,t){return(e%t+t)%t}function sn(e,t,n){return(1-n)*e+n*t}function cn(e,t){switch(t.constructor){case Float32Array:return e;case Uint32Array:return e/0xffffffff;case Uint16Array:return e/65535;case Uint8Array:return e/255;case Int32Array:return Math.max(e/0x7fffffff,-1);case Int16Array:return Math.max(e/32767,-1);case Int8Array:return Math.max(e/127,-1);default:throw Error(`Invalid component type.`)}}function H(e,t){switch(t.constructor){case Float32Array:return e;case Uint32Array:return Math.round(e*0xffffffff);case Uint16Array:return Math.round(e*65535);case Uint8Array:return Math.round(e*255);case Int32Array:return Math.round(e*0x7fffffff);case Int16Array:return Math.round(e*32767);case Int8Array:return Math.round(e*127);default:throw Error(`Invalid component type.`)}}var ln={DEG2RAD:nn,RAD2DEG:rn,generateUUID:an,clamp:V,euclideanModulo:on,mapLinear:function(e,t,n,r,i){return r+(e-t)*(i-r)/(n-t)},inverseLerp:function(e,t,n){return e===t?0:(n-e)/(t-e)},lerp:sn,damp:function(e,t,n,r){return sn(e,t,1-Math.exp(-n*r))},pingpong:function(e,t=1){return t-Math.abs(on(e,t*2)-t)},smoothstep:function(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t))*e*(3-2*e)},smootherstep:function(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t))*e*e*(e*(e*6-15)+10)},randInt:function(e,t){return e+Math.floor(Math.random()*(t-e+1))},randFloat:function(e,t){return e+Math.random()*(t-e)},randFloatSpread:function(e){return e*(.5-Math.random())},seededRandom:function(e){e!==void 0&&(tn=e);let t=tn+=0x6d2b79f5;return t=Math.imul(t^t>>>15,t|1),(((t^=t+Math.imul(t^t>>>7,t|61))^t>>>14)>>>0)/4294967296},degToRad:function(e){return e*nn},radToDeg:function(e){return e*rn},isPowerOfTwo:function(e){return!(e&e-1)&&e!==0},ceilPowerOfTwo:function(e){return 2**Math.ceil(Math.log(e)/Math.LN2)},floorPowerOfTwo:function(e){return 2**Math.floor(Math.log(e)/Math.LN2)},setQuaternionFromProperEuler:function(e,t,n,r,i){let a=Math.cos,o=Math.sin,s=a(n/2),c=o(n/2),l=a((t+r)/2),u=o((t+r)/2),d=a((t-r)/2),f=o((t-r)/2),p=a((r-t)/2),m=o((r-t)/2);switch(i){case`XYX`:e.set(s*u,c*d,c*f,s*l);break;case`YZY`:e.set(c*f,s*u,c*d,s*l);break;case`ZXZ`:e.set(c*d,c*f,s*u,s*l);break;case`XZX`:e.set(s*u,c*m,c*p,s*l);break;case`YXY`:e.set(c*p,s*u,c*m,s*l);break;case`ZYZ`:e.set(c*m,c*p,s*u,s*l);break;default:console.warn(`THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: `+i)}},normalize:H,denormalize:cn},U=class e{constructor(t=0,n=0){e.prototype.isVector2=!0,this.x=t,this.y=n}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw Error(`index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw Error(`index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6],this.y=r[1]*t+r[4]*n+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=V(this.x,e.x,t.x),this.y=V(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=V(this.x,e,t),this.y=V(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(V(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(V(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),r=Math.sin(t),i=this.x-e.x,a=this.y-e.y;return this.x=i*n-a*r+e.x,this.y=i*r+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},W=class e{constructor(t,n,r,i,a,o,s,c,l){e.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,n,r,i,a,o,s,c,l)}set(e,t,n,r,i,a,o,s,c){let l=this.elements;return l[0]=e,l[1]=r,l[2]=o,l[3]=t,l[4]=i,l[5]=s,l[6]=n,l[7]=a,l[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[3],s=n[6],c=n[1],l=n[4],u=n[7],d=n[2],f=n[5],p=n[8],m=r[0],h=r[3],g=r[6],_=r[1],v=r[4],y=r[7],b=r[2],x=r[5],S=r[8];return i[0]=a*m+o*_+s*b,i[3]=a*h+o*v+s*x,i[6]=a*g+o*y+s*S,i[1]=c*m+l*_+u*b,i[4]=c*h+l*v+u*x,i[7]=c*g+l*y+u*S,i[2]=d*m+f*_+p*b,i[5]=d*h+f*v+p*x,i[8]=d*g+f*y+p*S,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8];return t*a*l-t*o*c-n*i*l+n*o*s+r*i*c-r*a*s}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=l*a-o*c,d=o*s-l*i,f=c*i-a*s,p=t*u+n*d+r*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/p;return e[0]=u*m,e[1]=(r*c-l*n)*m,e[2]=(o*n-r*a)*m,e[3]=d*m,e[4]=(l*t-r*s)*m,e[5]=(r*i-o*t)*m,e[6]=f*m,e[7]=(n*s-c*t)*m,e[8]=(a*t-n*i)*m,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,r,i,a,o){let s=Math.cos(i),c=Math.sin(i);return this.set(n*s,n*c,-n*(s*a+c*o)+a+e,-r*c,r*s,-r*(-c*a+s*o)+o+t,0,0,1),this}scale(e,t){return this.premultiply(un.makeScale(e,t)),this}rotate(e){return this.premultiply(un.makeRotation(-e)),this}translate(e,t){return this.premultiply(un.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<9;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},un=new W;function dn(e){for(let t=e.length-1;t>=0;--t)if(e[t]>=65535)return!0;return!1}function fn(e){return document.createElementNS(`http://www.w3.org/1999/xhtml`,e)}var pn={};function mn(e){e in pn||(pn[e]=!0,console.warn(e))}var hn=new W().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),gn=new W().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715),G=function(){let e={enabled:!0,workingColorSpace:yt,spaces:{},convert:function(e,t,n){return this.enabled===!1||t===n||!t||!n||(this.spaces[t].transfer===`srgb`&&(e.r=_n(e.r),e.g=_n(e.g),e.b=_n(e.b)),this.spaces[t].primaries!==this.spaces[n].primaries&&(e.applyMatrix3(this.spaces[t].toXYZ),e.applyMatrix3(this.spaces[n].fromXYZ)),this.spaces[n].transfer===`srgb`&&(e.r=vn(e.r),e.g=vn(e.g),e.b=vn(e.b))),e},fromWorkingColorSpace:function(e,t){return this.convert(e,this.workingColorSpace,t)},toWorkingColorSpace:function(e,t){return this.convert(e,t,this.workingColorSpace)},getPrimaries:function(e){return this.spaces[e].primaries},getTransfer:function(e){return e===``?bt:this.spaces[e].transfer},getLuminanceCoefficients:function(e,t=this.workingColorSpace){return e.fromArray(this.spaces[t].luminanceCoefficients)},define:function(e){Object.assign(this.spaces,e)},_getMatrix:function(e,t,n){return e.copy(this.spaces[t].toXYZ).multiply(this.spaces[n].fromXYZ)},_getDrawingBufferColorSpace:function(e){return this.spaces[e].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(e=this.workingColorSpace){return this.spaces[e].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],n=[.2126,.7152,.0722],r=[.3127,.329];return e.define({[yt]:{primaries:t,whitePoint:r,transfer:bt,toXYZ:hn,fromXYZ:gn,luminanceCoefficients:n,workingColorSpaceConfig:{unpackColorSpace:vt},outputColorSpaceConfig:{drawingBufferColorSpace:vt}},[vt]:{primaries:t,whitePoint:r,transfer:xt,toXYZ:hn,fromXYZ:gn,luminanceCoefficients:n,outputColorSpaceConfig:{drawingBufferColorSpace:vt}}}),e}();function _n(e){return e<.04045?e*.0773993808:(e*.9478672986+.0521327014)**2.4}function vn(e){return e<.0031308?e*12.92:1.055*e**.41666-.055}var yn,bn=class{static getDataURL(e){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>`u`)return e.src;let t;if(e instanceof HTMLCanvasElement)t=e;else{yn===void 0&&(yn=fn(`canvas`)),yn.width=e.width,yn.height=e.height;let n=yn.getContext(`2d`);e instanceof ImageData?n.putImageData(e,0,0):n.drawImage(e,0,0,e.width,e.height),t=yn}return t.width>2048||t.height>2048?(console.warn(`THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons`,e),t.toDataURL(`image/jpeg`,.6)):t.toDataURL(`image/png`)}static sRGBToLinear(e){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap){let t=fn(`canvas`);t.width=e.width,t.height=e.height;let n=t.getContext(`2d`);n.drawImage(e,0,0,e.width,e.height);let r=n.getImageData(0,0,e.width,e.height),i=r.data;for(let e=0;e<i.length;e++)i[e]=_n(i[e]/255)*255;return n.putImageData(r,0,0),t}if(e.data){let t=e.data.slice(0);for(let e=0;e<t.length;e++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[e]=Math.floor(_n(t[e]/255)*255):t[e]=_n(t[e]);return{data:t,width:e.width,height:e.height}}return console.warn(`THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied.`),e}},xn=0,Sn=class{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:xn++}),this.uuid=an(),this.data=e,this.dataReady=!0,this.version=0}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:``},r=this.data;if(r!==null){let e;if(Array.isArray(r)){e=[];for(let t=0,n=r.length;t<n;t++)r[t].isDataTexture?e.push(Cn(r[t].image)):e.push(Cn(r[t]))}else e=Cn(r);n.url=e}return t||(e.images[this.uuid]=n),n}};function Cn(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap?bn.getDataURL(e):e.data?{data:Array.from(e.data),width:e.width,height:e.height,type:e.data.constructor.name}:(console.warn(`THREE.Texture: Unable to serialize Texture.`),{})}var wn=0,Tn=class e extends Et{constructor(t=e.DEFAULT_IMAGE,n=e.DEFAULT_MAPPING,r=m,i=m,a=y,o=x,s=P,c=S,l=e.DEFAULT_ANISOTROPY,u=``){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:wn++}),this.uuid=an(),this.name=``,this.source=new Sn(t),this.mipmaps=[],this.mapping=n,this.channel=0,this.wrapS=r,this.wrapT=i,this.magFilter=a,this.minFilter=o,this.anisotropy=l,this.format=s,this.internalFormat=null,this.type=c,this.offset=new U(0,0),this.repeat=new U(1,1),this.center=new U(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new W,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.6,type:`Texture`,generator:`Texture.toJSON`},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:`dispose`})}transformUv(e){if(this.mapping!==300)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case p:e.x-=Math.floor(e.x);break;case m:e.x=e.x<0?0:1;break;case h:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x-=Math.floor(e.x)}if(e.y<0||e.y>1)switch(this.wrapT){case p:e.y-=Math.floor(e.y);break;case m:e.y=e.y<0?0:1;break;case h:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y-=Math.floor(e.y)}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};Tn.DEFAULT_IMAGE=null,Tn.DEFAULT_MAPPING=300,Tn.DEFAULT_ANISOTROPY=1;var En=class e{constructor(t=0,n=0,r=0,i=1){e.prototype.isVector4=!0,this.x=t,this.y=n,this.z=r,this.w=i}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,r){return this.x=e,this.y=t,this.z=n,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw Error(`index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw Error(`index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w===void 0?1:e.w,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*r+a[12]*i,this.y=a[1]*t+a[5]*n+a[9]*r+a[13]*i,this.z=a[2]*t+a[6]*n+a[10]*r+a[14]*i,this.w=a[3]*t+a[7]*n+a[11]*r+a[15]*i,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,r,i,a=e.elements,o=a[0],s=a[4],c=a[8],l=a[1],u=a[5],d=a[9],f=a[2],p=a[6],m=a[10];if(Math.abs(s-l)<.01&&Math.abs(c-f)<.01&&Math.abs(d-p)<.01){if(Math.abs(s+l)<.1&&Math.abs(c+f)<.1&&Math.abs(d+p)<.1&&Math.abs(o+u+m-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let e=(o+1)/2,a=(u+1)/2,h=(m+1)/2,g=(s+l)/4,_=(c+f)/4,v=(d+p)/4;return e>a&&e>h?e<.01?(n=0,i=r=.707106781):(n=Math.sqrt(e),r=g/n,i=_/n):a>h?a<.01?(n=.707106781,r=0,i=.707106781):(r=Math.sqrt(a),n=g/r,i=v/r):h<.01?(r=n=.707106781,i=0):(i=Math.sqrt(h),n=_/i,r=v/i),this.set(n,r,i,t),this}let h=Math.sqrt((p-d)*(p-d)+(c-f)*(c-f)+(l-s)*(l-s));return Math.abs(h)<.001&&(h=1),this.x=(p-d)/h,this.y=(c-f)/h,this.z=(l-s)/h,this.w=Math.acos((o+u+m-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=V(this.x,e.x,t.x),this.y=V(this.y,e.y,t.y),this.z=V(this.z,e.z,t.z),this.w=V(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=V(this.x,e,t),this.y=V(this.y,e,t),this.z=V(this.z,e,t),this.w=V(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(V(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},er=class extends Et{constructor(e=1,t=1,n={}){super(),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=1,this.scissor=new En(0,0,e,t),this.scissorTest=!1,this.viewport=new En(0,0,e,t);let r={width:e,height:t,depth:1};n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:y,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},n);let i=new Tn(r,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace);i.flipY=!1,i.generateMipmaps=n.generateMipmaps,i.internalFormat=n.internalFormat,this.textures=[];let a=n.count;for(let e=0;e<a;e++)this.textures[e]=i.clone(),this.textures[e].isRenderTargetTexture=!0;this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.depthTexture=n.depthTexture,this.samples=n.samples}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,i=this.textures.length;r<i;r++)this.textures[r].image.width=e,this.textures[r].image.height=t,this.textures[r].image.depth=n;this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++)this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0;let t=Object.assign({},e.texture.image);return this.texture.source=new Sn(t),this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:`dispose`})}},tr=class extends er{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},nr=class extends Tn{constructor(e=null,t=1,n=1,r=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=g,this.minFilter=g,this.wrapR=m,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}},n=class extends Tn{constructor(e=null,t=1,n=1,r=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=g,this.minFilter=g,this.wrapR=m,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},ir=class{constructor(e=0,t=0,n=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=r}static slerpFlat(e,t,n,r,i,a,o){let s=n[r+0],c=n[r+1],l=n[r+2],u=n[r+3],d=i[a+0],f=i[a+1],p=i[a+2],m=i[a+3];if(o===0)e[t+0]=s,e[t+1]=c,e[t+2]=l,e[t+3]=u;else if(o===1)e[t+0]=d,e[t+1]=f,e[t+2]=p,e[t+3]=m;else{if(u!==m||s!==d||c!==f||l!==p){let e=1-o,t=s*d+c*f+l*p+u*m,n=t>=0?1:-1,r=1-t*t;if(r>2**-52){let i=Math.sqrt(r),a=Math.atan2(i,t*n);e=Math.sin(e*a)/i,o=Math.sin(o*a)/i}let i=o*n;if(s=s*e+d*i,c=c*e+f*i,l=l*e+p*i,u=u*e+m*i,e===1-o){let e=1/Math.sqrt(s*s+c*c+l*l+u*u);s*=e,c*=e,l*=e,u*=e}}e[t]=s,e[t+1]=c,e[t+2]=l,e[t+3]=u}}static multiplyQuaternionsFlat(e,t,n,r,i,a){let o=n[r],s=n[r+1],c=n[r+2],l=n[r+3],u=i[a],d=i[a+1],f=i[a+2],p=i[a+3];return e[t]=o*p+l*u+s*f-c*d,e[t+1]=s*p+l*d+c*u-o*f,e[t+2]=c*p+l*f+o*d-s*u,e[t+3]=l*p-o*u-s*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,r){return this._x=e,this._y=t,this._z=n,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,r=e._y,i=e._z,a=e._order,o=Math.cos,s=Math.sin,c=o(n/2),l=o(r/2),u=o(i/2),d=s(n/2),f=s(r/2),p=s(i/2);switch(a){case`XYZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`YXZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`ZXY`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`ZYX`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`YZX`:this._x=d*l*u+c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u-d*f*p;break;case`XZY`:this._x=d*l*u-c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u+d*f*p;break;default:console.warn(`THREE.Quaternion: .setFromEuler() encountered an unknown order: `+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,r=Math.sin(n);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],r=t[4],i=t[8],a=t[1],o=t[5],s=t[9],c=t[2],l=t[6],u=t[10],d=n+o+u;if(d>0){let e=.5/Math.sqrt(d+1);this._w=.25/e,this._x=(l-s)*e,this._y=(i-c)*e,this._z=(a-r)*e}else if(n>o&&n>u){let e=2*Math.sqrt(1+n-o-u);this._w=(l-s)/e,this._x=.25*e,this._y=(r+a)/e,this._z=(i+c)/e}else if(o>u){let e=2*Math.sqrt(1+o-n-u);this._w=(i-c)/e,this._x=(r+a)/e,this._y=.25*e,this._z=(s+l)/e}else{let e=2*Math.sqrt(1+u-n-o);this._w=(a-r)/e,this._x=(i+c)/e,this._y=(s+l)/e,this._z=.25*e}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<2**-52?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0):(this._x=0,this._y=-e.z,this._z=e.y)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x),this._w=n,this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(V(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let r=Math.min(1,t/n);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x*=e,this._y*=e,this._z*=e,this._w*=e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=t._x,s=t._y,c=t._z,l=t._w;return this._x=n*l+a*o+r*c-i*s,this._y=r*l+a*s+i*o-n*c,this._z=i*l+a*c+n*s-r*o,this._w=a*l-n*o-r*s-i*c,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);let n=this._x,r=this._y,i=this._z,a=this._w,o=a*e._w+n*e._x+r*e._y+i*e._z;if(o<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,o=-o):this.copy(e),o>=1)return this._w=a,this._x=n,this._y=r,this._z=i,this;let s=1-o*o;if(s<=2**-52){let e=1-t;return this._w=e*a+t*this._w,this._x=e*n+t*this._x,this._y=e*r+t*this._y,this._z=e*i+t*this._z,this.normalize(),this}let c=Math.sqrt(s),l=Math.atan2(c,o),u=Math.sin((1-t)*l)/c,d=Math.sin(t*l)/c;return this._w=a*u+this._w*d,this._x=n*u+this._x*d,this._y=r*u+this._y*d,this._z=i*u+this._z*d,this._onChangeCallback(),this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),r=Math.sqrt(1-n),i=Math.sqrt(n);return this.set(r*Math.sin(e),r*Math.cos(e),i*Math.sin(t),i*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},K=class e{constructor(t=0,n=0,r=0){e.prototype.isVector3=!0,this.x=t,this.y=n,this.z=r}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw Error(`index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw Error(`index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(or.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(or.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6]*r,this.y=i[1]*t+i[4]*n+i[7]*r,this.z=i[2]*t+i[5]*n+i[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=e.elements,a=1/(i[3]*t+i[7]*n+i[11]*r+i[15]);return this.x=(i[0]*t+i[4]*n+i[8]*r+i[12])*a,this.y=(i[1]*t+i[5]*n+i[9]*r+i[13])*a,this.z=(i[2]*t+i[6]*n+i[10]*r+i[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,r=this.z,i=e.x,a=e.y,o=e.z,s=e.w,c=2*(a*r-o*n),l=2*(o*t-i*r),u=2*(i*n-a*t);return this.x=t+s*c+a*u-o*l,this.y=n+s*l+o*c-i*u,this.z=r+s*u+i*l-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[4]*n+i[8]*r,this.y=i[1]*t+i[5]*n+i[9]*r,this.z=i[2]*t+i[6]*n+i[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=V(this.x,e.x,t.x),this.y=V(this.y,e.y,t.y),this.z=V(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=V(this.x,e,t),this.y=V(this.y,e,t),this.z=V(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(V(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,r=e.y,i=e.z,a=t.x,o=t.y,s=t.z;return this.x=r*s-i*o,this.y=i*a-n*s,this.z=n*o-r*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return ar.copy(this).projectOnVector(e),this.sub(ar)}reflect(e){return this.sub(ar.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(V(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,r=this.z-e.z;return t*t+n*n+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let r=Math.sin(t)*e;return this.x=r*Math.sin(n),this.y=Math.cos(t)*e,this.z=r*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},ar=new K,or=new ir,sr=class{constructor(e=new K(1/0,1/0,1/0),t=new K(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(lr.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(lr.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=lr.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute(`position`);if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let t=0,n=r.count;t<n;t++)e.isMesh===!0?e.getVertexPosition(t,lr):lr.fromBufferAttribute(r,t),lr.applyMatrix4(e.matrixWorld),this.expandByPoint(lr);else e.boundingBox===void 0?(n.boundingBox===null&&n.computeBoundingBox(),ur.copy(n.boundingBox)):(e.boundingBox===null&&e.computeBoundingBox(),ur.copy(e.boundingBox)),ur.applyMatrix4(e.matrixWorld),this.union(ur)}let r=e.children;for(let e=0,n=r.length;e<n;e++)this.expandByObject(r[e],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,lr),lr.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(_r),vr.subVectors(this.max,_r),dr.subVectors(e.a,_r),fr.subVectors(e.b,_r),pr.subVectors(e.c,_r),mr.subVectors(fr,dr),hr.subVectors(pr,fr),gr.subVectors(dr,pr);let t=[0,-mr.z,mr.y,0,-hr.z,hr.y,0,-gr.z,gr.y,mr.z,0,-mr.x,hr.z,0,-hr.x,gr.z,0,-gr.x,-mr.y,mr.x,0,-hr.y,hr.x,0,-gr.y,gr.x,0];return!xr(t,dr,fr,pr,vr)||(t=[1,0,0,0,1,0,0,0,1],!xr(t,dr,fr,pr,vr))?!1:(yr.crossVectors(mr,hr),t=[yr.x,yr.y,yr.z],xr(t,dr,fr,pr,vr))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,lr).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(lr).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()||(cr[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),cr[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),cr[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),cr[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),cr[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),cr[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),cr[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),cr[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(cr)),this}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}},cr=[new K,new K,new K,new K,new K,new K,new K,new K],lr=new K,ur=new sr,dr=new K,fr=new K,pr=new K,mr=new K,hr=new K,gr=new K,_r=new K,vr=new K,yr=new K,br=new K;function xr(e,t,n,r,i){for(let a=0,o=e.length-3;a<=o;a+=3){br.fromArray(e,a);let o=i.x*Math.abs(br.x)+i.y*Math.abs(br.y)+i.z*Math.abs(br.z),s=t.dot(br),c=n.dot(br),l=r.dot(br);if(Math.max(-Math.max(s,c,l),Math.min(s,c,l))>o)return!1}return!0}var Sr=new sr,Cr=new K,wr=new K,Tr=class{constructor(e=new K,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t===void 0?Sr.setFromPoints(e).getCenter(n):n.copy(t);let r=0;for(let t=0,i=e.length;t<i;t++)r=Math.max(r,n.distanceToSquared(e[t]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?e.makeEmpty():(e.set(this.center,this.center),e.expandByScalar(this.radius)),e}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius*=e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Cr.subVectors(e,this.center);let t=Cr.lengthSq();if(t>this.radius*this.radius){let e=Math.sqrt(t),n=(e-this.radius)*.5;this.center.addScaledVector(Cr,n/e),this.radius+=n}return this}union(e){return e.isEmpty()||(this.isEmpty()?this.copy(e):this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(wr.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Cr.copy(e.center).add(wr)),this.expandByPoint(Cr.copy(e.center).sub(wr)))),this}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}},Er=new K,ei=new K,ti=new K,ni=new K,ri=new K,ii=new K,ai=new K,r=class{constructor(e=new K,t=new K(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Er)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=Er.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Er.copy(this.origin).addScaledVector(this.direction,t),Er.distanceToSquared(e))}distanceSqToSegment(e,t,n,r){ei.copy(e).add(t).multiplyScalar(.5),ti.copy(t).sub(e).normalize(),ni.copy(this.origin).sub(ei);let i=e.distanceTo(t)*.5,a=-this.direction.dot(ti),o=ni.dot(this.direction),s=-ni.dot(ti),c=ni.lengthSq(),l=Math.abs(1-a*a),u,d,f,p;if(l>0){if(u=a*s-o,d=a*o-s,p=i*l,u>=0){if(d>=-p){if(d<=p){let e=1/l;u*=e,d*=e,f=u*(u+a*d+2*o)+d*(a*u+d+2*s)+c}else d=i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d=-i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d<=-p?(u=Math.max(0,-(-a*i+o)),d=u>0?-i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c):d<=p?(u=0,d=Math.min(Math.max(-i,-s),i),f=d*(d+2*s)+c):(u=Math.max(0,-(a*i+o)),d=u>0?i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c)}else d=a>0?-i:i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),r&&r.copy(ei).addScaledVector(ti,d),f}intersectSphere(e,t){Er.subVectors(e.center,this.origin);let n=Er.dot(this.direction),r=Er.dot(Er)-n*n,i=e.radius*e.radius;if(r>i)return null;let a=Math.sqrt(i-r),o=n-a,s=n+a;return s<0?null:o<0?this.at(s,t):this.at(o,t)}intersectsSphere(e){return this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,r,i,a,o,s,c=1/this.direction.x,l=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,r=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,r=(e.min.x-d.x)*c),l>=0?(i=(e.min.y-d.y)*l,a=(e.max.y-d.y)*l):(i=(e.max.y-d.y)*l,a=(e.min.y-d.y)*l),n>a||i>r||((i>n||isNaN(n))&&(n=i),(a<r||isNaN(r))&&(r=a),u>=0?(o=(e.min.z-d.z)*u,s=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,s=(e.min.z-d.z)*u),n>s||o>r)||((o>n||n!==n)&&(n=o),(s<r||r!==r)&&(r=s),r<0)?null:this.at(n>=0?n:r,t)}intersectsBox(e){return this.intersectBox(e,Er)!==null}intersectTriangle(e,t,n,r,i){ri.subVectors(t,e),ii.subVectors(n,e),ai.crossVectors(ri,ii);let a=this.direction.dot(ai),o;if(a>0){if(r)return null;o=1}else if(a<0)o=-1,a=-a;else return null;ni.subVectors(this.origin,e);let s=o*this.direction.dot(ii.crossVectors(ni,ii));if(s<0)return null;let c=o*this.direction.dot(ri.cross(ni));if(c<0||s+c>a)return null;let l=-o*ni.dot(ai);return l<0?null:this.at(l/a,i)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},q=class e{constructor(t,n,r,i,a,o,s,c,l,u,d,f,p,m,h,g){e.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,n,r,i,a,o,s,c,l,u,d,f,p,m,h,g)}set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=r,g[1]=i,g[5]=a,g[9]=o,g[13]=s,g[2]=c,g[6]=l,g[10]=u,g[14]=d,g[3]=f,g[7]=p,g[11]=m,g[15]=h,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new e().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){let t=this.elements,n=e.elements,r=1/si.setFromMatrixColumn(e,0).length(),i=1/si.setFromMatrixColumn(e,1).length(),a=1/si.setFromMatrixColumn(e,2).length();return t[0]=n[0]*r,t[1]=n[1]*r,t[2]=n[2]*r,t[3]=0,t[4]=n[4]*i,t[5]=n[5]*i,t[6]=n[6]*i,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,r=e.y,i=e.z,a=Math.cos(n),o=Math.sin(n),s=Math.cos(r),c=Math.sin(r),l=Math.cos(i),u=Math.sin(i);if(e.order===`XYZ`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=-s*u,t[8]=c,t[1]=n+r*c,t[5]=e-i*c,t[9]=-o*s,t[2]=i-e*c,t[6]=r+n*c,t[10]=a*s}else if(e.order===`YXZ`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e+i*o,t[4]=r*o-n,t[8]=a*c,t[1]=a*u,t[5]=a*l,t[9]=-o,t[2]=n*o-r,t[6]=i+e*o,t[10]=a*s}else if(e.order===`ZXY`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e-i*o,t[4]=-a*u,t[8]=r+n*o,t[1]=n+r*o,t[5]=a*l,t[9]=i-e*o,t[2]=-a*c,t[6]=o,t[10]=a*s}else if(e.order===`ZYX`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=r*c-n,t[8]=e*c+i,t[1]=s*u,t[5]=i*c+e,t[9]=n*c-r,t[2]=-c,t[6]=o*s,t[10]=a*s}else if(e.order===`YZX`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=i-e*u,t[8]=r*u+n,t[1]=u,t[5]=a*l,t[9]=-o*l,t[2]=-c*l,t[6]=n*u+r,t[10]=e-i*u}else if(e.order===`XZY`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=-u,t[8]=c*l,t[1]=e*u+i,t[5]=a*l,t[9]=n*u-r,t[2]=r*u-n,t[6]=o*l,t[10]=i*u+e}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(li,e,ui)}lookAt(e,t,n){let r=this.elements;return pi.subVectors(e,t),pi.lengthSq()===0&&(pi.z=1),pi.normalize(),di.crossVectors(n,pi),di.lengthSq()===0&&(Math.abs(n.z)===1?pi.x+=1e-4:pi.z+=1e-4,pi.normalize(),di.crossVectors(n,pi)),di.normalize(),fi.crossVectors(pi,di),r[0]=di.x,r[4]=fi.x,r[8]=pi.x,r[1]=di.y,r[5]=fi.y,r[9]=pi.y,r[2]=di.z,r[6]=fi.z,r[10]=pi.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[4],s=n[8],c=n[12],l=n[1],u=n[5],d=n[9],f=n[13],p=n[2],m=n[6],h=n[10],g=n[14],_=n[3],v=n[7],y=n[11],b=n[15],x=r[0],S=r[4],C=r[8],w=r[12],T=r[1],E=r[5],D=r[9],O=r[13],k=r[2],A=r[6],j=r[10],ee=r[14],M=r[3],N=r[7],te=r[11],P=r[15];return i[0]=a*x+o*T+s*k+c*M,i[4]=a*S+o*E+s*A+c*N,i[8]=a*C+o*D+s*j+c*te,i[12]=a*w+o*O+s*ee+c*P,i[1]=l*x+u*T+d*k+f*M,i[5]=l*S+u*E+d*A+f*N,i[9]=l*C+u*D+d*j+f*te,i[13]=l*w+u*O+d*ee+f*P,i[2]=p*x+m*T+h*k+g*M,i[6]=p*S+m*E+h*A+g*N,i[10]=p*C+m*D+h*j+g*te,i[14]=p*w+m*O+h*ee+g*P,i[3]=_*x+v*T+y*k+b*M,i[7]=_*S+v*E+y*A+b*N,i[11]=_*C+v*D+y*j+b*te,i[15]=_*w+v*O+y*ee+b*P,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[12],a=e[1],o=e[5],s=e[9],c=e[13],l=e[2],u=e[6],d=e[10],f=e[14],p=e[3],m=e[7],h=e[11],g=e[15];return p*(+i*s*u-r*c*u-i*o*d+n*c*d+r*o*f-n*s*f)+m*(+t*s*f-t*c*d+i*a*d-r*a*f+r*c*l-i*s*l)+h*(+t*c*u-t*o*f-i*a*u+n*a*f+i*o*l-n*c*l)+g*(-r*o*l-t*s*u+t*o*d+r*a*u-n*a*d+n*s*l)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=e[9],d=e[10],f=e[11],p=e[12],m=e[13],h=e[14],g=e[15],_=u*h*c-m*d*c+m*s*f-o*h*f-u*s*g+o*d*g,v=p*d*c-l*h*c-p*s*f+a*h*f+l*s*g-a*d*g,y=l*m*c-p*u*c+p*o*f-a*m*f-l*o*g+a*u*g,b=p*u*s-l*m*s-p*o*d+a*m*d+l*o*h-a*u*h,x=t*_+n*v+r*y+i*b;if(x===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let S=1/x;return e[0]=_*S,e[1]=(m*d*i-u*h*i-m*r*f+n*h*f+u*r*g-n*d*g)*S,e[2]=(o*h*i-m*s*i+m*r*c-n*h*c-o*r*g+n*s*g)*S,e[3]=(u*s*i-o*d*i-u*r*c+n*d*c+o*r*f-n*s*f)*S,e[4]=v*S,e[5]=(l*h*i-p*d*i+p*r*f-t*h*f-l*r*g+t*d*g)*S,e[6]=(p*s*i-a*h*i-p*r*c+t*h*c+a*r*g-t*s*g)*S,e[7]=(a*d*i-l*s*i+l*r*c-t*d*c-a*r*f+t*s*f)*S,e[8]=y*S,e[9]=(p*u*i-l*m*i-p*n*f+t*m*f+l*n*g-t*u*g)*S,e[10]=(a*m*i-p*o*i+p*n*c-t*m*c-a*n*g+t*o*g)*S,e[11]=(l*o*i-a*u*i-l*n*c+t*u*c+a*n*f-t*o*f)*S,e[12]=b*S,e[13]=(l*m*r-p*u*r+p*n*d-t*m*d-l*n*h+t*u*h)*S,e[14]=(p*o*r-a*m*r-p*n*s+t*m*s+a*n*h-t*o*h)*S,e[15]=(a*u*r-l*o*r+l*n*s-t*u*s-a*n*d+t*o*d)*S,this}scale(e){let t=this.elements,n=e.x,r=e.y,i=e.z;return t[0]*=n,t[4]*=r,t[8]*=i,t[1]*=n,t[5]*=r,t[9]*=i,t[2]*=n,t[6]*=r,t[10]*=i,t[3]*=n,t[7]*=r,t[11]*=i,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,r))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),r=Math.sin(t),i=1-n,a=e.x,o=e.y,s=e.z,c=i*a,l=i*o;return this.set(c*a+n,c*o-r*s,c*s+r*o,0,c*o+r*s,l*o+n,l*s-r*a,0,c*s-r*o,l*s+r*a,i*s*s+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,r,i,a){return this.set(1,n,i,0,e,1,a,0,t,r,1,0,0,0,0,1),this}compose(e,t,n){let r=this.elements,i=t._x,a=t._y,o=t._z,s=t._w,c=i+i,l=a+a,u=o+o,d=i*c,f=i*l,p=i*u,m=a*l,h=a*u,g=o*u,_=s*c,v=s*l,y=s*u,b=n.x,x=n.y,S=n.z;return r[0]=(1-(m+g))*b,r[1]=(f+y)*b,r[2]=(p-v)*b,r[3]=0,r[4]=(f-y)*x,r[5]=(1-(d+g))*x,r[6]=(h+_)*x,r[7]=0,r[8]=(p+v)*S,r[9]=(h-_)*S,r[10]=(1-(d+m))*S,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,n){let r=this.elements,i=si.set(r[0],r[1],r[2]).length(),a=si.set(r[4],r[5],r[6]).length(),o=si.set(r[8],r[9],r[10]).length();this.determinant()<0&&(i=-i),e.x=r[12],e.y=r[13],e.z=r[14],ci.copy(this);let s=1/i,c=1/a,l=1/o;return ci.elements[0]*=s,ci.elements[1]*=s,ci.elements[2]*=s,ci.elements[4]*=c,ci.elements[5]*=c,ci.elements[6]*=c,ci.elements[8]*=l,ci.elements[9]*=l,ci.elements[10]*=l,t.setFromRotationMatrix(ci),n.x=i,n.y=a,n.z=o,this}makePerspective(e,t,n,r,i,a,o=Tt){let s=this.elements,c=2*i/(t-e),l=2*i/(n-r),u=(t+e)/(t-e),d=(n+r)/(n-r),f,p;if(o===2e3)f=-(a+i)/(a-i),p=-2*a*i/(a-i);else if(o===2001)f=-a/(a-i),p=-a*i/(a-i);else throw Error(`THREE.Matrix4.makePerspective(): Invalid coordinate system: `+o);return s[0]=c,s[4]=0,s[8]=u,s[12]=0,s[1]=0,s[5]=l,s[9]=d,s[13]=0,s[2]=0,s[6]=0,s[10]=f,s[14]=p,s[3]=0,s[7]=0,s[11]=-1,s[15]=0,this}makeOrthographic(e,t,n,r,i,a,o=Tt){let s=this.elements,c=1/(t-e),l=1/(n-r),u=1/(a-i),d=(t+e)*c,f=(n+r)*l,p,m;if(o===2e3)p=(a+i)*u,m=-2*u;else if(o===2001)p=i*u,m=-1*u;else throw Error(`THREE.Matrix4.makeOrthographic(): Invalid coordinate system: `+o);return s[0]=2*c,s[4]=0,s[8]=0,s[12]=-d,s[1]=0,s[5]=2*l,s[9]=0,s[13]=-f,s[2]=0,s[6]=0,s[10]=m,s[14]=-p,s[3]=0,s[7]=0,s[11]=0,s[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<16;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},si=new K,ci=new q,li=new K(0,0,0),ui=new K(1,1,1),di=new K,fi=new K,pi=new K,mi=new q,hi=new ir,gi=class e{constructor(t=0,n=0,r=0,i=e.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=n,this._z=r,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,r=this._order){return this._x=e,this._y=t,this._z=n,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let r=e.elements,i=r[0],a=r[4],o=r[8],s=r[1],c=r[5],l=r[9],u=r[2],d=r[6],f=r[10];switch(t){case`XYZ`:this._y=Math.asin(V(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-l,f),this._z=Math.atan2(-a,i)):(this._x=Math.atan2(d,c),this._z=0);break;case`YXZ`:this._x=Math.asin(-V(l,-1,1)),Math.abs(l)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(s,c)):(this._y=Math.atan2(-u,i),this._z=0);break;case`ZXY`:this._x=Math.asin(V(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(s,i));break;case`ZYX`:this._y=Math.asin(-V(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(s,i)):(this._x=0,this._z=Math.atan2(-a,c));break;case`YZX`:this._z=Math.asin(V(s,-1,1)),Math.abs(s)<.9999999?(this._x=Math.atan2(-l,c),this._y=Math.atan2(-u,i)):(this._x=0,this._y=Math.atan2(o,f));break;case`XZY`:this._z=Math.asin(-V(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,i)):(this._x=Math.atan2(-l,f),this._y=0);break;default:console.warn(`THREE.Euler: .setFromRotationMatrix() encountered an unknown order: `+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return mi.makeRotationFromQuaternion(e),this.setFromRotationMatrix(mi,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return hi.setFromEuler(this),this.setFromQuaternion(hi,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};gi.DEFAULT_ORDER=`XYZ`;var _i=class{constructor(){this.mask=1}set(e){this.mask=1<<e>>>0}enable(e){this.mask|=1<<e}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e}disable(e){this.mask&=~(1<<e)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return!!(this.mask&1<<e)}},vi=0,yi=new K,bi=new ir,xi=new q,Si=new K,Ci=new K,wi=new K,Ti=new ir,Ei=new K(1,0,0),ea=new K(0,1,0),ta=new K(0,0,1),na={type:`added`},ra={type:`removed`},ia={type:`childadded`,child:null},aa={type:`childremoved`,child:null},oa=class e extends Et{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:vi++}),this.uuid=an(),this.name=``,this.type=`Object3D`,this.parent=null,this.children=[],this.up=e.DEFAULT_UP.clone();let t=new K,n=new gi,r=new ir,i=new K(1,1,1);n._onChange(function(){r.setFromEuler(n,!1)}),r._onChange(function(){n.setFromQuaternion(r,void 0,!1)}),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:n},quaternion:{configurable:!0,enumerable:!0,value:r},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new q},normalMatrix:{value:new W}}),this.matrix=new q,this.matrixWorld=new q,this.matrixAutoUpdate=e.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=e.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new _i,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return bi.setFromAxisAngle(e,t),this.quaternion.multiply(bi),this}rotateOnWorldAxis(e,t){return bi.setFromAxisAngle(e,t),this.quaternion.premultiply(bi),this}rotateX(e){return this.rotateOnAxis(Ei,e)}rotateY(e){return this.rotateOnAxis(ea,e)}rotateZ(e){return this.rotateOnAxis(ta,e)}translateOnAxis(e,t){return yi.copy(e).applyQuaternion(this.quaternion),this.position.add(yi.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Ei,e)}translateY(e){return this.translateOnAxis(ea,e)}translateZ(e){return this.translateOnAxis(ta,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(xi.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?Si.copy(e):Si.set(e,t,n);let r=this.parent;this.updateWorldMatrix(!0,!1),Ci.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?xi.lookAt(Ci,Si,this.up):xi.lookAt(Si,Ci,this.up),this.quaternion.setFromRotationMatrix(xi),r&&(xi.extractRotation(r.matrixWorld),bi.setFromRotationMatrix(xi),this.quaternion.premultiply(bi.invert()))}add(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return e===this?console.error(`THREE.Object3D.add: object can't be added as a child of itself.`,e):e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(na),ia.child=e,this.dispatchEvent(ia),ia.child=null):console.error(`THREE.Object3D.add: object not an instance of THREE.Object3D.`,e),this}remove(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.remove(arguments[e]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(ra),aa.child=e,this.dispatchEvent(aa),aa.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),xi.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),xi.multiply(e.parent.matrixWorld)),e.applyMatrix4(xi),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(na),ia.child=e,this.dispatchEvent(ia),ia.child=null,this}getObjectById(e){return this.getObjectByProperty(`id`,e)}getObjectByName(e){return this.getObjectByProperty(`name`,e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,r=this.children.length;n<r;n++){let r=this.children[n].getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let r=this.children;for(let i=0,a=r.length;i<a;i++)r[i].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ci,e,wi),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ci,Ti,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t){let n=this.parent;if(e===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){let e=this.children;for(let t=0,n=e.length;t<n;t++)e[t].updateWorldMatrix(!1,!0)}}toJSON(e){let t=e===void 0||typeof e==`string`,n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:`Object`,generator:`Object3D.toJSON`});let r={};r.uuid=this.uuid,r.type=this.type,this.name!==``&&(r.name=this.name),this.castShadow===!0&&(r.castShadow=!0),this.receiveShadow===!0&&(r.receiveShadow=!0),this.visible===!1&&(r.visible=!1),this.frustumCulled===!1&&(r.frustumCulled=!1),this.renderOrder!==0&&(r.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(r.matrixAutoUpdate=!1),this.isInstancedMesh&&(r.type=`InstancedMesh`,r.count=this.count,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(r.type=`BatchedMesh`,r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.visibility=this._visibility,r.active=this._active,r.bounds=this._bounds.map(e=>({boxInitialized:e.boxInitialized,boxMin:e.box.min.toArray(),boxMax:e.box.max.toArray(),sphereInitialized:e.sphereInitialized,sphereRadius:e.sphere.radius,sphereCenter:e.sphere.center.toArray()})),r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.geometryCount=this._geometryCount,r.matricesTexture=this._matricesTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere={center:r.boundingSphere.center.toArray(),radius:r.boundingSphere.radius}),this.boundingBox!==null&&(r.boundingBox={min:r.boundingBox.min.toArray(),max:r.boundingBox.max.toArray()}));function i(t,n){return t[n.uuid]===void 0&&(t[n.uuid]=n.toJSON(e)),n.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=i(e.geometries,this.geometry);let t=this.geometry.parameters;if(t!==void 0&&t.shapes!==void 0){let n=t.shapes;if(Array.isArray(n))for(let t=0,r=n.length;t<r;t++){let r=n[t];i(e.shapes,r)}else i(e.shapes,n)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(i(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0){if(Array.isArray(this.material)){let t=[];for(let n=0,r=this.material.length;n<r;n++)t.push(i(e.materials,this.material[n]));r.material=t}else r.material=i(e.materials,this.material)}if(this.children.length>0){r.children=[];for(let t=0;t<this.children.length;t++)r.children.push(this.children[t].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let t=0;t<this.animations.length;t++){let n=this.animations[t];r.animations.push(i(e.animations,n))}}if(t){let t=a(e.geometries),r=a(e.materials),i=a(e.textures),o=a(e.images),s=a(e.shapes),c=a(e.skeletons),l=a(e.animations),u=a(e.nodes);t.length>0&&(n.geometries=t),r.length>0&&(n.materials=r),i.length>0&&(n.textures=i),o.length>0&&(n.images=o),s.length>0&&(n.shapes=s),c.length>0&&(n.skeletons=c),l.length>0&&(n.animations=l),u.length>0&&(n.nodes=u)}return n.object=r,n;function a(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let t=0;t<e.children.length;t++){let n=e.children[t];this.add(n.clone())}return this}};oa.DEFAULT_UP=new K(0,1,0),oa.DEFAULT_MATRIX_AUTO_UPDATE=!0,oa.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var sa=new K,ca=new K,la=new K,ua=new K,da=new K,fa=new K,pa=new K,ma=new K,ha=new K,ga=new K,_a=new En,va=new En,ya=new En,ba=class e{constructor(e=new K,t=new K,n=new K){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,r){r.subVectors(n,t),sa.subVectors(e,t),r.cross(sa);let i=r.lengthSq();return i>0?r.multiplyScalar(1/Math.sqrt(i)):r.set(0,0,0)}static getBarycoord(e,t,n,r,i){sa.subVectors(r,t),ca.subVectors(n,t),la.subVectors(e,t);let a=sa.dot(sa),o=sa.dot(ca),s=sa.dot(la),c=ca.dot(ca),l=ca.dot(la),u=a*c-o*o;if(u===0)return i.set(0,0,0),null;let d=1/u,f=(c*s-o*l)*d,p=(a*l-o*s)*d;return i.set(1-f-p,p,f)}static containsPoint(e,t,n,r){return this.getBarycoord(e,t,n,r,ua)!==null&&ua.x>=0&&ua.y>=0&&ua.x+ua.y<=1}static getInterpolation(e,t,n,r,i,a,o,s){return this.getBarycoord(e,t,n,r,ua)===null?(s.x=0,s.y=0,`z`in s&&(s.z=0),`w`in s&&(s.w=0),null):(s.setScalar(0),s.addScaledVector(i,ua.x),s.addScaledVector(a,ua.y),s.addScaledVector(o,ua.z),s)}static getInterpolatedAttribute(e,t,n,r,i,a){return _a.setScalar(0),va.setScalar(0),ya.setScalar(0),_a.fromBufferAttribute(e,t),va.fromBufferAttribute(e,n),ya.fromBufferAttribute(e,r),a.setScalar(0),a.addScaledVector(_a,i.x),a.addScaledVector(va,i.y),a.addScaledVector(ya,i.z),a}static isFrontFacing(e,t,n,r){return sa.subVectors(n,t),ca.subVectors(e,t),sa.cross(ca).dot(r)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,r){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,n,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return sa.subVectors(this.c,this.b),ca.subVectors(this.a,this.b),sa.cross(ca).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return e.getNormal(this.a,this.b,this.c,t)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,n){return e.getBarycoord(t,this.a,this.b,this.c,n)}getInterpolation(t,n,r,i,a){return e.getInterpolation(t,this.a,this.b,this.c,n,r,i,a)}containsPoint(t){return e.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return e.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,r=this.b,i=this.c,a,o;da.subVectors(r,n),fa.subVectors(i,n),ma.subVectors(e,n);let s=da.dot(ma),c=fa.dot(ma);if(s<=0&&c<=0)return t.copy(n);ha.subVectors(e,r);let l=da.dot(ha),u=fa.dot(ha);if(l>=0&&u<=l)return t.copy(r);let d=s*u-l*c;if(d<=0&&s>=0&&l<=0)return a=s/(s-l),t.copy(n).addScaledVector(da,a);ga.subVectors(e,i);let f=da.dot(ga),p=fa.dot(ga);if(p>=0&&f<=p)return t.copy(i);let m=f*c-s*p;if(m<=0&&c>=0&&p<=0)return o=c/(c-p),t.copy(n).addScaledVector(fa,o);let h=l*p-f*u;if(h<=0&&u-l>=0&&f-p>=0)return pa.subVectors(i,r),o=(u-l)/(u-l+(f-p)),t.copy(r).addScaledVector(pa,o);let g=1/(h+m+d);return a=m*g,o=d*g,t.copy(n).addScaledVector(da,a).addScaledVector(fa,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},xa={aliceblue:0xf0f8ff,antiquewhite:0xfaebd7,aqua:65535,aquamarine:8388564,azure:0xf0ffff,beige:0xf5f5dc,bisque:0xffe4c4,black:0,blanchedalmond:0xffebcd,blue:255,blueviolet:9055202,brown:0xa52a2a,burlywood:0xdeb887,cadetblue:6266528,chartreuse:8388352,chocolate:0xd2691e,coral:0xff7f50,cornflowerblue:6591981,cornsilk:0xfff8dc,crimson:0xdc143c,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:0xb8860b,darkgray:0xa9a9a9,darkgreen:25600,darkgrey:0xa9a9a9,darkkhaki:0xbdb76b,darkmagenta:9109643,darkolivegreen:5597999,darkorange:0xff8c00,darkorchid:0x9932cc,darkred:9109504,darksalmon:0xe9967a,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:0xff1493,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:0xb22222,floralwhite:0xfffaf0,forestgreen:2263842,fuchsia:0xff00ff,gainsboro:0xdcdcdc,ghostwhite:0xf8f8ff,gold:0xffd700,goldenrod:0xdaa520,gray:8421504,green:32768,greenyellow:0xadff2f,grey:8421504,honeydew:0xf0fff0,hotpink:0xff69b4,indianred:0xcd5c5c,indigo:4915330,ivory:0xfffff0,khaki:0xf0e68c,lavender:0xe6e6fa,lavenderblush:0xfff0f5,lawngreen:8190976,lemonchiffon:0xfffacd,lightblue:0xadd8e6,lightcoral:0xf08080,lightcyan:0xe0ffff,lightgoldenrodyellow:0xfafad2,lightgray:0xd3d3d3,lightgreen:9498256,lightgrey:0xd3d3d3,lightpink:0xffb6c1,lightsalmon:0xffa07a,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:0xb0c4de,lightyellow:0xffffe0,lime:65280,limegreen:3329330,linen:0xfaf0e6,magenta:0xff00ff,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:0xba55d3,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:0xc71585,midnightblue:1644912,mintcream:0xf5fffa,mistyrose:0xffe4e1,moccasin:0xffe4b5,navajowhite:0xffdead,navy:128,oldlace:0xfdf5e6,olive:8421376,olivedrab:7048739,orange:0xffa500,orangered:0xff4500,orchid:0xda70d6,palegoldenrod:0xeee8aa,palegreen:0x98fb98,paleturquoise:0xafeeee,palevioletred:0xdb7093,papayawhip:0xffefd5,peachpuff:0xffdab9,peru:0xcd853f,pink:0xffc0cb,plum:0xdda0dd,powderblue:0xb0e0e6,purple:8388736,rebeccapurple:6697881,red:0xff0000,rosybrown:0xbc8f8f,royalblue:4286945,saddlebrown:9127187,salmon:0xfa8072,sandybrown:0xf4a460,seagreen:3050327,seashell:0xfff5ee,sienna:0xa0522d,silver:0xc0c0c0,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:0xfffafa,springgreen:65407,steelblue:4620980,tan:0xd2b48c,teal:32896,thistle:0xd8bfd8,tomato:0xff6347,turquoise:4251856,violet:0xee82ee,wheat:0xf5deb3,white:0xffffff,whitesmoke:0xf5f5f5,yellow:0xffff00,yellowgreen:0x9acd32},Sa={h:0,s:0,l:0},Ca={h:0,s:0,l:0};function wa(e,t,n){return n<0&&(n+=1),n>1&&--n,n<1/6?e+(t-e)*6*n:n<.5?t:n<2/3?e+(t-e)*6*(2/3-n):e}var J=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){return t===void 0&&n===void 0?e&&e.isColor?this.copy(e):typeof e==`number`?this.setHex(e):typeof e==`string`&&this.setStyle(e):this.setRGB(e,t,n),this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=vt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,G.toWorkingColorSpace(this,t),this}setRGB(e,t,n,r=G.workingColorSpace){return this.r=e,this.g=t,this.b=n,G.toWorkingColorSpace(this,r),this}setHSL(e,t,n,r=G.workingColorSpace){if(e=on(e,1),t=V(t,0,1),n=V(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,i=2*n-r;this.r=wa(i,r,e+1/3),this.g=wa(i,r,e),this.b=wa(i,r,e-1/3)}return G.toWorkingColorSpace(this,r),this}setStyle(e,t=vt){function n(t){t!==void 0&&parseFloat(t)<1&&console.warn(`THREE.Color: Alpha component of `+e+` will be ignored.`)}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let i,a=r[1],o=r[2];switch(a){case`rgb`:case`rgba`:if(i=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(255,parseInt(i[1],10))/255,Math.min(255,parseInt(i[2],10))/255,Math.min(255,parseInt(i[3],10))/255,t);if(i=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(100,parseInt(i[1],10))/100,Math.min(100,parseInt(i[2],10))/100,Math.min(100,parseInt(i[3],10))/100,t);break;case`hsl`:case`hsla`:if(i=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(i[4]),this.setHSL(parseFloat(i[1])/360,parseFloat(i[2])/100,parseFloat(i[3])/100,t);break;default:console.warn(`THREE.Color: Unknown color model `+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){let n=r[1],i=n.length;if(i===3)return this.setRGB(parseInt(n.charAt(0),16)/15,parseInt(n.charAt(1),16)/15,parseInt(n.charAt(2),16)/15,t);if(i===6)return this.setHex(parseInt(n,16),t);console.warn(`THREE.Color: Invalid hex color `+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=vt){let n=xa[e.toLowerCase()];return n===void 0?console.warn(`THREE.Color: Unknown color `+e):this.setHex(n,t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=_n(e.r),this.g=_n(e.g),this.b=_n(e.b),this}copyLinearToSRGB(e){return this.r=vn(e.r),this.g=vn(e.g),this.b=vn(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=vt){return G.fromWorkingColorSpace(Ta.copy(this),e),Math.round(V(Ta.r*255,0,255))*65536+Math.round(V(Ta.g*255,0,255))*256+Math.round(V(Ta.b*255,0,255))}getHexString(e=vt){return(`000000`+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=G.workingColorSpace){G.fromWorkingColorSpace(Ta.copy(this),t);let n=Ta.r,r=Ta.g,i=Ta.b,a=Math.max(n,r,i),o=Math.min(n,r,i),s,c,l=(o+a)/2;if(o===a)c=s=0;else{let e=a-o;switch(c=l<=.5?e/(a+o):e/(2-a-o),a){case n:s=(r-i)/e+(r<i?6:0);break;case r:s=(i-n)/e+2;break;case i:s=(n-r)/e+4}s/=6}return e.h=s,e.s=c,e.l=l,e}getRGB(e,t=G.workingColorSpace){return G.fromWorkingColorSpace(Ta.copy(this),t),e.r=Ta.r,e.g=Ta.g,e.b=Ta.b,e}getStyle(e=vt){G.fromWorkingColorSpace(Ta.copy(this),e);let t=Ta.r,n=Ta.g,r=Ta.b;return e===`srgb`?`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(r*255)})`:`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`}offsetHSL(e,t,n){return this.getHSL(Sa),this.setHSL(Sa.h+e,Sa.s+t,Sa.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(Sa),e.getHSL(Ca);let n=sn(Sa.h,Ca.h,t),r=sn(Sa.s,Ca.s,t),i=sn(Sa.l,Ca.l,t);return this.setHSL(n,r,i),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,r=this.b,i=e.elements;return this.r=i[0]*t+i[3]*n+i[6]*r,this.g=i[1]*t+i[4]*n+i[7]*r,this.b=i[2]*t+i[5]*n+i[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Ta=new J;J.NAMES=xa;var Ea=0,eo=class extends Et{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Ea++}),this.uuid=an(),this.name=``,this.type=`Material`,this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new J(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=St,this.stencilZFail=St,this.stencilZPass=St,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`):r&&r.isColor?r.set(n):r&&r.isVector3&&n&&n.isVector3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;t&&(e={textures:{},images:{}});let n={metadata:{version:4.6,type:`Material`,generator:`Material.toJSON`}};n.uuid=this.uuid,n.type=this.type,this.name!==``&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==1&&(n.blending=this.blending),this.side!==0&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==204&&(n.blendSrc=this.blendSrc),this.blendDst!==205&&(n.blendDst=this.blendDst),this.blendEquation!==100&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==3&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==519&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==7680&&(n.stencilFail=this.stencilFail),this.stencilZFail!==7680&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==7680&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==`round`&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==`round`&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function r(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}if(t){let t=r(e.textures),i=r(e.images);t.length>0&&(n.textures=t),i.length>0&&(n.images=i)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let e=t.length;n=Array(e);for(let r=0;r!==e;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:`dispose`})}set needsUpdate(e){e===!0&&this.version++}onBuild(){console.warn(`Material: onBuild() has been removed.`)}},to=class extends eo{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type=`MeshBasicMaterial`,this.color=new J(0xffffff),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new gi,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},no=new K,ro=new U,io=class{constructor(e,t,n=!1){if(Array.isArray(e))throw TypeError(`THREE.BufferAttribute: array should be a Typed Array.`);this.isBufferAttribute=!0,this.name=``,this.array=e,this.itemSize=t,this.count=e===void 0?0:e.length/t,this.normalized=n,this.usage=Ct,this.updateRanges=[],this.gpuType=O,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let r=0,i=this.itemSize;r<i;r++)this.array[e+r]=t.array[n+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)ro.fromBufferAttribute(this,t),ro.applyMatrix3(e),this.setXY(t,ro.x,ro.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)no.fromBufferAttribute(this,t),no.applyMatrix3(e),this.setXYZ(t,no.x,no.y,no.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)no.fromBufferAttribute(this,t),no.applyMatrix4(e),this.setXYZ(t,no.x,no.y,no.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)no.fromBufferAttribute(this,t),no.applyNormalMatrix(e),this.setXYZ(t,no.x,no.y,no.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)no.fromBufferAttribute(this,t),no.transformDirection(e),this.setXYZ(t,no.x,no.y,no.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=cn(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=H(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=cn(t,this.array)),t}setX(e,t){return this.normalized&&(t=H(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=cn(t,this.array)),t}setY(e,t){return this.normalized&&(t=H(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=cn(t,this.array)),t}setZ(e,t){return this.normalized&&(t=H(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=cn(t,this.array)),t}setW(e,t){return this.normalized&&(t=H(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=H(t,this.array),n=H(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,r){return e*=this.itemSize,this.normalized&&(t=H(t,this.array),n=H(n,this.array),r=H(r,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e*=this.itemSize,this.normalized&&(t=H(t,this.array),n=H(n,this.array),r=H(r,this.array),i=H(i,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this.array[e+3]=i,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==``&&(e.name=this.name),this.usage!==35044&&(e.usage=this.usage),e}},ao=class extends io{constructor(e,t,n){super(new Uint16Array(e),t,n)}},oo=class extends io{constructor(e,t,n){super(new Uint32Array(e),t,n)}},Y=class extends io{constructor(e,t,n){super(new Float32Array(e),t,n)}},so=0,co=new q,lo=new oa,uo=new K,fo=new sr,po=new sr,mo=new K,ho=class e extends Et{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:so++}),this.uuid=an(),this.name=``,this.type=`BufferGeometry`,this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return this.index=Array.isArray(e)?new(dn(e)?oo:ao)(e,1):e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let t=new W().getNormalMatrix(e);n.applyNormalMatrix(t),n.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return co.makeRotationFromQuaternion(e),this.applyMatrix4(co),this}rotateX(e){return co.makeRotationX(e),this.applyMatrix4(co),this}rotateY(e){return co.makeRotationY(e),this.applyMatrix4(co),this}rotateZ(e){return co.makeRotationZ(e),this.applyMatrix4(co),this}translate(e,t,n){return co.makeTranslation(e,t,n),this.applyMatrix4(co),this}scale(e,t,n){return co.makeScale(e,t,n),this.applyMatrix4(co),this}lookAt(e){return lo.lookAt(e),lo.updateMatrix(),this.applyMatrix4(lo.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(uo).negate(),this.translate(uo.x,uo.y,uo.z),this}setFromPoints(e){let t=this.getAttribute(`position`);if(t===void 0){let t=[];for(let n=0,r=e.length;n<r;n++){let r=e[n];t.push(r.x,r.y,r.z||0)}this.setAttribute(`position`,new Y(t,3))}else{let n=Math.min(e.length,t.count);for(let r=0;r<n;r++){let n=e[r];t.setXYZ(r,n.x,n.y,n.z||0)}e.length>t.count&&console.warn(`THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry.`),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new sr);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)console.error(`THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.`,this),this.boundingBox.set(new K(-1/0,-1/0,-1/0),new K(1/0,1/0,1/0));else{if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];fo.setFromBufferAttribute(n),this.morphTargetsRelative?(mo.addVectors(this.boundingBox.min,fo.min),this.boundingBox.expandByPoint(mo),mo.addVectors(this.boundingBox.max,fo.max),this.boundingBox.expandByPoint(mo)):(this.boundingBox.expandByPoint(fo.min),this.boundingBox.expandByPoint(fo.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error(`THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.`,this)}}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Tr);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)console.error(`THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.`,this),this.boundingSphere.set(new K,1/0);else if(e){let n=this.boundingSphere.center;if(fo.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];po.setFromBufferAttribute(n),this.morphTargetsRelative?(mo.addVectors(fo.min,po.min),fo.expandByPoint(mo),mo.addVectors(fo.max,po.max),fo.expandByPoint(mo)):(fo.expandByPoint(po.min),fo.expandByPoint(po.max))}fo.getCenter(n);let r=0;for(let t=0,i=e.count;t<i;t++)mo.fromBufferAttribute(e,t),r=Math.max(r,n.distanceToSquared(mo));if(t)for(let i=0,a=t.length;i<a;i++){let a=t[i],o=this.morphTargetsRelative;for(let t=0,i=a.count;t<i;t++)mo.fromBufferAttribute(a,t),o&&(uo.fromBufferAttribute(e,t),mo.add(uo)),r=Math.max(r,n.distanceToSquared(mo))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&console.error(`THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.`,this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error(`THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)`);return}let n=t.position,r=t.normal,i=t.uv;this.hasAttribute(`tangent`)===!1&&this.setAttribute(`tangent`,new io(new Float32Array(4*n.count),4));let a=this.getAttribute(`tangent`),o=[],s=[];for(let e=0;e<n.count;e++)o[e]=new K,s[e]=new K;let c=new K,l=new K,u=new K,d=new U,f=new U,p=new U,m=new K,h=new K;function g(e,t,r){c.fromBufferAttribute(n,e),l.fromBufferAttribute(n,t),u.fromBufferAttribute(n,r),d.fromBufferAttribute(i,e),f.fromBufferAttribute(i,t),p.fromBufferAttribute(i,r),l.sub(c),u.sub(c),f.sub(d),p.sub(d);let a=1/(f.x*p.y-p.x*f.y);isFinite(a)&&(m.copy(l).multiplyScalar(p.y).addScaledVector(u,-f.y).multiplyScalar(a),h.copy(u).multiplyScalar(f.x).addScaledVector(l,-p.x).multiplyScalar(a),o[e].add(m),o[t].add(m),o[r].add(m),s[e].add(h),s[t].add(h),s[r].add(h))}let _=this.groups;_.length===0&&(_=[{start:0,count:e.count}]);for(let t=0,n=_.length;t<n;++t){let n=_[t],r=n.start,i=n.count;for(let t=r,n=r+i;t<n;t+=3)g(e.getX(t+0),e.getX(t+1),e.getX(t+2))}let v=new K,y=new K,b=new K,x=new K;function S(e){b.fromBufferAttribute(r,e),x.copy(b);let t=o[e];v.copy(t),v.sub(b.multiplyScalar(b.dot(t))).normalize(),y.crossVectors(x,t);let n=y.dot(s[e])<0?-1:1;a.setXYZW(e,v.x,v.y,v.z,n)}for(let t=0,n=_.length;t<n;++t){let n=_[t],r=n.start,i=n.count;for(let t=r,n=r+i;t<n;t+=3)S(e.getX(t+0)),S(e.getX(t+1)),S(e.getX(t+2))}}computeVertexNormals(){let e=this.index,t=this.getAttribute(`position`);if(t!==void 0){let n=this.getAttribute(`normal`);if(n===void 0)n=new io(new Float32Array(t.count*3),3),this.setAttribute(`normal`,n);else for(let e=0,t=n.count;e<t;e++)n.setXYZ(e,0,0,0);let r=new K,i=new K,a=new K,o=new K,s=new K,c=new K,l=new K,u=new K;if(e)for(let d=0,f=e.count;d<f;d+=3){let f=e.getX(d+0),p=e.getX(d+1),m=e.getX(d+2);r.fromBufferAttribute(t,f),i.fromBufferAttribute(t,p),a.fromBufferAttribute(t,m),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),o.fromBufferAttribute(n,f),s.fromBufferAttribute(n,p),c.fromBufferAttribute(n,m),o.add(l),s.add(l),c.add(l),n.setXYZ(f,o.x,o.y,o.z),n.setXYZ(p,s.x,s.y,s.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let e=0,o=t.count;e<o;e+=3)r.fromBufferAttribute(t,e+0),i.fromBufferAttribute(t,e+1),a.fromBufferAttribute(t,e+2),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),n.setXYZ(e+0,l.x,l.y,l.z),n.setXYZ(e+1,l.x,l.y,l.z),n.setXYZ(e+2,l.x,l.y,l.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)mo.fromBufferAttribute(e,t),mo.normalize(),e.setXYZ(t,mo.x,mo.y,mo.z)}toNonIndexed(){function t(e,t){let n=e.array,r=e.itemSize,i=e.normalized,a=new n.constructor(t.length*r),o=0,s=0;for(let i=0,c=t.length;i<c;i++){o=e.isInterleavedBufferAttribute?t[i]*e.data.stride+e.offset:t[i]*r;for(let e=0;e<r;e++)a[s++]=n[o++]}return new io(a,r,i)}if(this.index===null)return console.warn(`THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed.`),this;let n=new e,r=this.index.array,i=this.attributes;for(let e in i){let a=t(i[e],r);n.setAttribute(e,a)}let a=this.morphAttributes;for(let e in a){let i=[],o=a[e];for(let e=0,n=o.length;e<n;e++){let n=t(o[e],r);i.push(n)}n.morphAttributes[e]=i}n.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let e=0,t=o.length;e<t;e++){let t=o[e];n.addGroup(t.start,t.count,t.materialIndex)}return n}toJSON(){let e={metadata:{version:4.6,type:`BufferGeometry`,generator:`BufferGeometry.toJSON`}};if(e.uuid=this.uuid,e.type=this.type,this.name!==``&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){let t=this.parameters;for(let n in t)t[n]!==void 0&&(e[n]=t[n]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let t in n){let r=n[t];e.data.attributes[t]=r.toJSON(e.data)}let r={},i=!1;for(let t in this.morphAttributes){let n=this.morphAttributes[t],a=[];for(let t=0,r=n.length;t<r;t++){let r=n[t];a.push(r.toJSON(e.data))}a.length>0&&(r[t]=a,i=!0)}i&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere={center:o.center.toArray(),radius:o.radius}),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone(t));let r=e.attributes;for(let e in r){let n=r[e];this.setAttribute(e,n.clone(t))}let i=e.morphAttributes;for(let e in i){let n=[],r=i[e];for(let e=0,i=r.length;e<i;e++)n.push(r[e].clone(t));this.morphAttributes[e]=n}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let e=0,t=a.length;e<t;e++){let t=a[e];this.addGroup(t.start,t.count,t.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let s=e.boundingSphere;return s!==null&&(this.boundingSphere=s.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:`dispose`})}},go=new q,_o=new r,vo=new Tr,yo=new K,bo=new K,xo=new K,So=new K,Co=new K,wo=new K,To=new K,Eo=new K,es=class extends oa{constructor(e=new ho,t=new to){super(),this.isMesh=!0,this.type=`Mesh`,this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}getVertexPosition(e,t){let n=this.geometry,r=n.attributes.position,i=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(r,e);let o=this.morphTargetInfluences;if(i&&o){wo.set(0,0,0);for(let n=0,r=i.length;n<r;n++){let r=o[n],s=i[n];r!==0&&(Co.fromBufferAttribute(s,e),a?wo.addScaledVector(Co,r):wo.addScaledVector(Co.sub(t),r))}t.add(wo)}return t}raycast(e,t){let n=this.geometry,r=this.material,i=this.matrixWorld;r!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),vo.copy(n.boundingSphere),vo.applyMatrix4(i),_o.copy(e.ray).recast(e.near),vo.containsPoint(_o.origin)===!1&&(_o.intersectSphere(vo,yo)===null||_o.origin.distanceToSquared(yo)>(e.far-e.near)**2)||(go.copy(i).invert(),_o.copy(e.ray).applyMatrix4(go),(n.boundingBox===null||_o.intersectsBox(n.boundingBox)!==!1)&&this._computeIntersections(e,t,_o)))}_computeIntersections(e,t,n){let r,i=this.geometry,a=this.material,o=i.index,s=i.attributes.position,c=i.attributes.uv,l=i.attributes.uv1,u=i.attributes.normal,d=i.groups,f=i.drawRange;if(o!==null){if(Array.isArray(a))for(let i=0,s=d.length;i<s;i++){let s=d[i],p=a[s.materialIndex],m=Math.max(s.start,f.start),h=Math.min(o.count,Math.min(s.start+s.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=o.getX(i),d=o.getX(i+1),f=o.getX(i+2);(r=ts(this,p,e,n,c,l,u,a,d,f))&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=s.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),s=Math.min(o.count,f.start+f.count);for(let d=i,f=s;d<f;d+=3){let i=o.getX(d),s=o.getX(d+1),f=o.getX(d+2);(r=ts(this,a,e,n,c,l,u,i,s,f))&&(r.faceIndex=Math.floor(d/3),t.push(r))}}}else if(s!==void 0){if(Array.isArray(a))for(let i=0,o=d.length;i<o;i++){let o=d[i],p=a[o.materialIndex],m=Math.max(o.start,f.start),h=Math.min(s.count,Math.min(o.start+o.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=i,s=i+1,d=i+2;(r=ts(this,p,e,n,c,l,u,a,s,d))&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=o.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),o=Math.min(s.count,f.start+f.count);for(let s=i,d=o;s<d;s+=3){let i=s,o=s+1,d=s+2;(r=ts(this,a,e,n,c,l,u,i,o,d))&&(r.faceIndex=Math.floor(s/3),t.push(r))}}}}};function ts(e,t,n,r,i,a,o,s,c,l){e.getVertexPosition(s,bo),e.getVertexPosition(c,xo),e.getVertexPosition(l,So);let u=function(e,t,n,r,i,a,o,s){if((t.side===1?r.intersectTriangle(o,a,i,!0,s):r.intersectTriangle(i,a,o,t.side===0,s))===null)return null;Eo.copy(s),Eo.applyMatrix4(e.matrixWorld);let c=n.ray.origin.distanceTo(Eo);return c<n.near||c>n.far?null:{distance:c,point:Eo.clone(),object:e}}(e,t,n,r,bo,xo,So,To);if(u){let e=new K;ba.getBarycoord(To,bo,xo,So,e),i&&(u.uv=ba.getInterpolatedAttribute(i,s,c,l,e,new U)),a&&(u.uv1=ba.getInterpolatedAttribute(a,s,c,l,e,new U)),o&&(u.normal=ba.getInterpolatedAttribute(o,s,c,l,e,new K),u.normal.dot(r.direction)>0&&u.normal.multiplyScalar(-1));let t={a:s,b:c,c:l,normal:new K,materialIndex:0};ba.getNormal(bo,xo,So,t.normal),u.face=t,u.barycoord=e}return u}var ns=class e extends ho{constructor(e=1,t=1,n=1,r=1,i=1,a=1){super(),this.type=`BoxGeometry`,this.parameters={width:e,height:t,depth:n,widthSegments:r,heightSegments:i,depthSegments:a};let o=this;r=Math.floor(r),i=Math.floor(i),a=Math.floor(a);let s=[],c=[],l=[],u=[],d=0,f=0;p(`z`,`y`,`x`,-1,-1,n,t,e,a,i,0),p(`z`,`y`,`x`,1,-1,n,t,-e,a,i,1),p(`x`,`z`,`y`,1,1,e,n,t,r,a,2),p(`x`,`z`,`y`,1,-1,e,n,-t,r,a,3),p(`x`,`y`,`z`,1,-1,e,t,n,r,i,4),p(`x`,`y`,`z`,-1,-1,e,t,-n,r,i,5),this.setIndex(s),this.setAttribute(`position`,new Y(c,3)),this.setAttribute(`normal`,new Y(l,3)),this.setAttribute(`uv`,new Y(u,2));function p(e,t,n,r,i,a,p,m,h,g,_){let v=a/h,y=p/g,b=a/2,x=p/2,S=m/2,C=h+1,w=g+1,T=0,E=0,D=new K;for(let a=0;a<w;a++){let o=a*y-x;for(let s=0;s<C;s++)D[e]=(s*v-b)*r,D[t]=o*i,D[n]=S,c.push(D.x,D.y,D.z),D[e]=0,D[t]=0,D[n]=m>0?1:-1,l.push(D.x,D.y,D.z),u.push(s/h),u.push(1-a/g),T+=1}for(let e=0;e<g;e++)for(let t=0;t<h;t++){let n=d+t+C*e,r=d+t+C*(e+1),i=d+(t+1)+C*(e+1),a=d+(t+1)+C*e;s.push(n,r,a),s.push(r,i,a),E+=6}o.addGroup(f,E,_),f+=E,d+=T}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};function rs(e){let t={};for(let n in e){t[n]={};for(let r in e[n]){let i=e[n][r];i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)?i.isRenderTargetTexture?(console.warn(`UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms().`),t[n][r]=null):t[n][r]=i.clone():Array.isArray(i)?t[n][r]=i.slice():t[n][r]=i}}return t}function is(e){let t={};for(let n=0;n<e.length;n++){let r=rs(e[n]);for(let e in r)t[e]=r[e]}return t}function as(e){let t=e.getRenderTarget();return t===null?e.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:G.workingColorSpace}var os={clone:rs,merge:is},ss=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,cs=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,ls=class extends eo{constructor(e){super(),this.isShaderMaterial=!0,this.type=`ShaderMaterial`,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=ss,this.fragmentShader=cs,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=rs(e.uniforms),this.uniformsGroups=function(e){let t=[];for(let n=0;n<e.length;n++)t.push(e[n].clone());return t}(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let n in this.uniforms){let r=this.uniforms[n].value;r&&r.isTexture?t.uniforms[n]={type:`t`,value:r.toJSON(e).uuid}:r&&r.isColor?t.uniforms[n]={type:`c`,value:r.getHex()}:r&&r.isVector2?t.uniforms[n]={type:`v2`,value:r.toArray()}:r&&r.isVector3?t.uniforms[n]={type:`v3`,value:r.toArray()}:r&&r.isVector4?t.uniforms[n]={type:`v4`,value:r.toArray()}:r&&r.isMatrix3?t.uniforms[n]={type:`m3`,value:r.toArray()}:r&&r.isMatrix4?t.uniforms[n]={type:`m4`,value:r.toArray()}:t.uniforms[n]={value:r}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let e in this.extensions)this.extensions[e]===!0&&(n[e]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}},us=class extends oa{constructor(){super(),this.isCamera=!0,this.type=`Camera`,this.matrixWorldInverse=new q,this.projectionMatrix=new q,this.projectionMatrixInverse=new q,this.coordinateSystem=Tt}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},ds=new K,fs=new U,ps=new U,ms=class extends us{constructor(e=50,t=1,n=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type=`PerspectiveCamera`,this.fov=e,this.zoom=1,this.near=n,this.far=r,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=rn*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(nn*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return rn*2*Math.atan(Math.tan(nn*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){ds.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(ds.x,ds.y).multiplyScalar(-e/ds.z),ds.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(ds.x,ds.y).multiplyScalar(-e/ds.z)}getViewSize(e,t){return this.getViewBounds(e,fs,ps),t.subVectors(ps,fs)}setViewOffset(e,t,n,r,i,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(nn*.5*this.fov)/this.zoom,n=2*t,r=this.aspect*n,i=-.5*r,a=this.view;if(this.view!==null&&this.view.enabled){let e=a.fullWidth,o=a.fullHeight;i+=a.offsetX*r/e,t-=a.offsetY*n/o,r*=a.width/e,n*=a.height/o}let o=this.filmOffset;o!==0&&(i+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(i,i+r,t,t-n,e,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},hs=-90,gs=1,_s=class extends oa{constructor(e,t,n){super(),this.type=`CubeCamera`,this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let r=new ms(hs,gs,e,t);r.layers=this.layers,this.add(r);let i=new ms(hs,gs,e,t);i.layers=this.layers,this.add(i);let a=new ms(hs,gs,e,t);a.layers=this.layers,this.add(a);let o=new ms(hs,gs,e,t);o.layers=this.layers,this.add(o);let s=new ms(hs,gs,e,t);s.layers=this.layers,this.add(s);let c=new ms(hs,gs,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,r,i,a,o,s]=t;for(let e of t)this.remove(e);if(e===2e3)n.up.set(0,1,0),n.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),i.up.set(0,0,-1),i.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),s.up.set(0,1,0),s.lookAt(0,0,-1);else if(e===2001)n.up.set(0,-1,0),n.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),i.up.set(0,0,1),i.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),s.up.set(0,-1,0),s.lookAt(0,0,-1);else throw Error(`THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: `+e);for(let e of t)this.add(e),e.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[i,a,o,s,c,l]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let m=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,e.setRenderTarget(n,0,r),e.render(t,i),e.setRenderTarget(n,1,r),e.render(t,a),e.setRenderTarget(n,2,r),e.render(t,o),e.setRenderTarget(n,3,r),e.render(t,s),e.setRenderTarget(n,4,r),e.render(t,c),n.texture.generateMipmaps=m,e.setRenderTarget(n,5,r),e.render(t,l),e.setRenderTarget(u,d,f),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},vs=class extends Tn{constructor(e,t,n,r,i,a,o,s,c,l){e=e===void 0?[]:e,t=t===void 0?301:t,super(e,t,n,r,i,a,o,s,c,l),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},ys=class extends tr{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new vs(r,t.mapping,t.wrapS,t.wrapT,t.magFilter,t.minFilter,t.format,t.type,t.anisotropy,t.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=t.generateMipmaps!==void 0&&t.generateMipmaps,this.texture.minFilter=t.minFilter===void 0?y:t.minFilter}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},r=new ns(5,5,5),i=new ls({name:`CubemapFromEquirect`,uniforms:rs(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});i.uniforms.tEquirect.value=t;let a=new es(r,i),o=t.minFilter;return t.minFilter===1008&&(t.minFilter=y),new _s(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t,n,r){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}},bs=class e{constructor(e,t=1,n=1e3){this.isFog=!0,this.name=``,this.color=new J(e),this.near=t,this.far=n}clone(){return new e(this.color,this.near,this.far)}toJSON(){return{type:`Fog`,name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}},xs=class extends oa{constructor(){super(),this.isScene=!0,this.type=`Scene`,this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new gi,this.environmentIntensity=1,this.environmentRotation=new gi,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}},Ss=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e===void 0?0:e.length/t,this.usage=Ct,this.updateRanges=[],this.version=0,this.uuid=an()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let r=0,i=this.stride;r<i;r++)this.array[e+r]=t.array[n+r];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=an()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);let t=new this.array.constructor(e.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(t,this.stride);return n.setUsage(this.usage),n}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){return e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=an()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}},Cs=new K,ws=class e{constructor(e,t,n,r=!1){this.isInterleavedBufferAttribute=!0,this.name=``,this.data=e,this.itemSize=t,this.offset=n,this.normalized=r}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)Cs.fromBufferAttribute(this,t),Cs.applyMatrix4(e),this.setXYZ(t,Cs.x,Cs.y,Cs.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Cs.fromBufferAttribute(this,t),Cs.applyNormalMatrix(e),this.setXYZ(t,Cs.x,Cs.y,Cs.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Cs.fromBufferAttribute(this,t),Cs.transformDirection(e),this.setXYZ(t,Cs.x,Cs.y,Cs.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=cn(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=H(n,this.array)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=H(t,this.array)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=H(t,this.array)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=H(t,this.array)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=H(t,this.array)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=cn(t,this.array)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=cn(t,this.array)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=cn(t,this.array)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=cn(t,this.array)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=H(t,this.array),n=H(n,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=H(t,this.array),n=H(n,this.array),r=H(r,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e=e*this.data.stride+this.offset,this.normalized&&(t=H(t,this.array),n=H(n,this.array),r=H(r,this.array),i=H(i,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=r,this.data.array[e+3]=i,this}clone(t){if(t===void 0){console.log(`THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.`);let e=[];for(let t=0;t<this.count;t++){let n=t*this.data.stride+this.offset;for(let t=0;t<this.itemSize;t++)e.push(this.data.array[n+t])}return new io(new this.array.constructor(e),this.itemSize,this.normalized)}return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new e(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){console.log(`THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.`);let e=[];for(let t=0;t<this.count;t++){let n=t*this.data.stride+this.offset;for(let t=0;t<this.itemSize;t++)e.push(this.data.array[n+t])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}},Ts=class extends eo{constructor(e){super(),this.isSpriteMaterial=!0,this.type=`SpriteMaterial`,this.color=new J(0xffffff),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Es,ec=new K,tc=new K,nc=new K,rc=new U,ic=new U,ac=new q,oc=new K,sc=new K,cc=new K,lc=new U,uc=new U,dc=new U,fc=class extends oa{constructor(e=new Ts){if(super(),this.isSprite=!0,this.type=`Sprite`,Es===void 0){Es=new ho;let e=new Ss(new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),5);Es.setIndex([0,1,2,0,2,3]),Es.setAttribute(`position`,new ws(e,3,0,!1)),Es.setAttribute(`uv`,new ws(e,2,3,!1))}this.geometry=Es,this.material=e,this.center=new U(.5,.5)}raycast(e,t){e.camera===null&&console.error(`THREE.Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.`),tc.setFromMatrixScale(this.matrixWorld),ac.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),nc.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&tc.multiplyScalar(-nc.z);let n=this.material.rotation,r,i;n!==0&&(i=Math.cos(n),r=Math.sin(n));let a=this.center;pc(oc.set(-.5,-.5,0),nc,a,tc,r,i),pc(sc.set(.5,-.5,0),nc,a,tc,r,i),pc(cc.set(.5,.5,0),nc,a,tc,r,i),lc.set(0,0),uc.set(1,0),dc.set(1,1);let o=e.ray.intersectTriangle(oc,sc,cc,!1,ec);if(o===null&&(pc(sc.set(-.5,.5,0),nc,a,tc,r,i),uc.set(0,1),(o=e.ray.intersectTriangle(oc,cc,sc,!1,ec))===null))return;let s=e.ray.origin.distanceTo(ec);s<e.near||s>e.far||t.push({distance:s,point:ec.clone(),uv:ba.getInterpolation(ec,oc,sc,cc,lc,uc,dc,new U),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this}};function pc(e,t,n,r,i,a){rc.subVectors(e,n).addScalar(.5).multiply(r),i===void 0?ic.copy(rc):(ic.x=a*rc.x-i*rc.y,ic.y=i*rc.x+a*rc.y),e.copy(t),e.x+=ic.x,e.y+=ic.y,e.applyMatrix4(ac)}var mc=class extends Tn{constructor(e=null,t=1,n=1,r,i,a,o,s,c=g,l=g,u,d){super(null,a,o,s,c,l,r,i,u,d),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},hc=class extends io{constructor(e,t,n,r=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=r}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},gc=new q,_c=new q,vc=[],yc=new sr,bc=new q,xc=new es,Sc=new Tr,Cc=class extends es{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new hc(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let e=0;e<n;e++)this.setMatrixAt(e,bc)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new sr),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,gc),yc.copy(e.boundingBox).applyMatrix4(gc),this.boundingBox.union(yc)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new Tr),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,gc),Sc.copy(e.boundingSphere).applyMatrix4(gc),this.boundingSphere.union(Sc)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),e.morphTexture!==null&&(this.morphTexture=e.morphTexture.clone()),e.instanceColor!==null&&(this.instanceColor=e.instanceColor.clone()),this.count=e.count,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}getColorAt(e,t){t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,r=this.morphTexture.source.data.data,i=e*(n.length+1)+1;for(let e=0;e<n.length;e++)n[e]=r[i+e]}raycast(e,t){let n=this.matrixWorld,r=this.count;if(xc.geometry=this.geometry,xc.material=this.material,xc.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Sc.copy(this.boundingSphere),Sc.applyMatrix4(n),e.ray.intersectsSphere(Sc)!==!1))for(let i=0;i<r;i++){this.getMatrixAt(i,gc),_c.multiplyMatrices(n,gc),xc.matrixWorld=_c,xc.raycast(e,vc);for(let e=0,n=vc.length;e<n;e++){let n=vc[e];n.instanceId=i,n.object=this,t.push(n)}vc.length=0}}setColorAt(e,t){this.instanceColor===null&&(this.instanceColor=new hc(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3)}setMatrixAt(e,t){t.toArray(this.instanceMatrix.array,e*16)}setMorphAt(e,t){let n=t.morphTargetInfluences,r=n.length+1;this.morphTexture===null&&(this.morphTexture=new mc(new Float32Array(r*this.count),r,this.count,I,O));let i=this.morphTexture.source.data.data,a=0;for(let e=0;e<n.length;e++)a+=n[e];let o=this.geometry.morphTargetsRelative?1:1-a,s=r*e;i[s]=o,i.set(n,s+1)}updateMorphTargets(){}dispose(){return this.dispatchEvent({type:`dispose`}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this}},wc=new K,Tc=new K,Ec=new W,el=class{constructor(e=new K(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,r){return this.normal.set(e,t,n),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let r=wc.subVectors(n,t).cross(Tc.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){let n=e.delta(wc),r=this.normal.dot(n);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let i=-(e.start.dot(this.normal)+this.constant)/r;return i<0||i>1?null:t.copy(e.start).addScaledVector(n,i)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||Ec.getNormalMatrix(e),r=this.coplanarPoint(wc).applyMatrix4(e),i=this.normal.applyMatrix3(n).normalize();return this.constant=-r.dot(i),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}},tl=new Tr,nl=new K,rl=class{constructor(e=new el,t=new el,n=new el,r=new el,i=new el,a=new el){this.planes=[e,t,n,r,i,a]}set(e,t,n,r,i,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(r),o[4].copy(i),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=Tt){let n=this.planes,r=e.elements,i=r[0],a=r[1],o=r[2],s=r[3],c=r[4],l=r[5],u=r[6],d=r[7],f=r[8],p=r[9],m=r[10],h=r[11],g=r[12],_=r[13],v=r[14],y=r[15];if(n[0].setComponents(s-i,d-c,h-f,y-g).normalize(),n[1].setComponents(s+i,d+c,h+f,y+g).normalize(),n[2].setComponents(s+a,d+l,h+p,y+_).normalize(),n[3].setComponents(s-a,d-l,h-p,y-_).normalize(),n[4].setComponents(s-o,d-u,h-m,y-v).normalize(),t===2e3)n[5].setComponents(s+o,d+u,h+m,y+v).normalize();else if(t===2001)n[5].setComponents(o,u,m,v).normalize();else throw Error(`THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: `+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),tl.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),tl.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(tl)}intersectsSprite(e){return tl.center.set(0,0,0),tl.radius=.7071067811865476,tl.applyMatrix4(e.matrixWorld),this.intersectsSphere(tl)}intersectsSphere(e){let t=this.planes,n=e.center,r=-e.radius;for(let e=0;e<6;e++)if(t[e].distanceToPoint(n)<r)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let r=t[n];if(nl.x=r.normal.x>0?e.max.x:e.min.x,nl.y=r.normal.y>0?e.max.y:e.min.y,nl.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(nl)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},il=class extends eo{constructor(e){super(),this.isPointsMaterial=!0,this.type=`PointsMaterial`,this.color=new J(0xffffff),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},al=new q,ol=new r,sl=new Tr,cl=new K,ll=class extends oa{constructor(e=new ho,t=new il){super(),this.isPoints=!0,this.type=`Points`,this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}raycast(e,t){let n=this.geometry,r=this.matrixWorld,i=e.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),sl.copy(n.boundingSphere),sl.applyMatrix4(r),sl.radius+=i,e.ray.intersectsSphere(sl)===!1)return;al.copy(r).invert(),ol.copy(e.ray).applyMatrix4(al);let o=i/((this.scale.x+this.scale.y+this.scale.z)/3),s=o*o,c=n.index,l=n.attributes.position;if(c!==null){let n=Math.max(0,a.start),i=Math.min(c.count,a.start+a.count);for(let a=n,o=i;a<o;a++){let n=c.getX(a);cl.fromBufferAttribute(l,n),ul(cl,n,s,r,e,t,this)}}else{let n=Math.max(0,a.start),i=Math.min(l.count,a.start+a.count);for(let a=n,o=i;a<o;a++)cl.fromBufferAttribute(l,a),ul(cl,a,s,r,e,t,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}};function ul(e,t,n,r,i,a,o){let s=ol.distanceSqToPoint(e);if(s<n){let n=new K;ol.closestPointToPoint(e,n),n.applyMatrix4(r);let c=i.ray.origin.distanceTo(n);if(c<i.near||c>i.far)return;a.push({distance:c,distanceToRay:Math.sqrt(s),point:n,index:t,face:null,faceIndex:null,barycoord:null,object:o})}}var dl=class extends oa{constructor(){super(),this.isGroup=!0,this.type=`Group`}},fl=class extends Tn{constructor(e,t,n,r,i,a,o,s,c){super(e,t,n,r,i,a,o,s,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},pl=class extends Tn{constructor(e,t,n,r,i,a,o,s,c,l=ie){if(l!==1026&&l!==1027)throw Error(`DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat`);n===void 0&&l===1026&&(n=D),n===void 0&&l===1027&&(n=ee),super(null,r,i,a,o,s,l,n,c),this.isDepthTexture=!0,this.image={width:e,height:t},this.magFilter=o===void 0?g:o,this.minFilter=s===void 0?g:s,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}},ml=class{constructor(){this.type=`Curve`,this.arcLengthDivisions=200}getPoint(){return console.warn(`THREE.Curve: .getPoint() not implemented.`),null}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,r=this.getPoint(0),i=0;t.push(0);for(let a=1;a<=e;a++)n=this.getPoint(a/e),i+=n.distanceTo(r),t.push(i),r=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t){let n=this.getLengths(),r=0,i=n.length,a;a=t||e*n[i-1];let o=0,s=i-1,c;for(;o<=s;)if(r=Math.floor(o+(s-o)/2),(c=n[r]-a)<0)o=r+1;else if(c>0)s=r-1;else{s=r;break}if(r=s,n[r]===a)return r/(i-1);let l=n[r],u=n[r+1]-l,d=(a-l)/u;return(r+d)/(i-1)}getTangent(e,t){let n=e-1e-4,r=e+1e-4;n<0&&(n=0),r>1&&(r=1);let i=this.getPoint(n),a=this.getPoint(r),o=t||(i.isVector2?new U:new K);return o.copy(a).sub(i).normalize(),o}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t){let n=new K,r=[],i=[],a=[],o=new K,s=new q;for(let t=0;t<=e;t++){let n=t/e;r[t]=this.getTangentAt(n,new K)}i[0]=new K,a[0]=new K;let c=Number.MAX_VALUE,l=Math.abs(r[0].x),u=Math.abs(r[0].y),d=Math.abs(r[0].z);l<=c&&(c=l,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),d<=c&&n.set(0,0,1),o.crossVectors(r[0],n).normalize(),i[0].crossVectors(r[0],o),a[0].crossVectors(r[0],i[0]);for(let t=1;t<=e;t++){if(i[t]=i[t-1].clone(),a[t]=a[t-1].clone(),o.crossVectors(r[t-1],r[t]),o.length()>2**-52){o.normalize();let e=Math.acos(V(r[t-1].dot(r[t]),-1,1));i[t].applyMatrix4(s.makeRotationAxis(o,e))}a[t].crossVectors(r[t],i[t])}if(t===!0){let t=Math.acos(V(i[0].dot(i[e]),-1,1));t/=e,r[0].dot(o.crossVectors(i[0],i[e]))>0&&(t=-t);for(let n=1;n<=e;n++)i[n].applyMatrix4(s.makeRotationAxis(r[n],t*n)),a[n].crossVectors(r[n],i[n])}return{tangents:r,normals:i,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}toJSON(){let e={metadata:{version:4.6,type:`Curve`,generator:`Curve.toJSON`}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}},hl=class extends ml{constructor(e=0,t=0,n=1,r=1,i=0,a=Math.PI*2,o=!1,s=0){super(),this.isEllipseCurve=!0,this.type=`EllipseCurve`,this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=r,this.aStartAngle=i,this.aEndAngle=a,this.aClockwise=o,this.aRotation=s}getPoint(e,t=new U){let n=Math.PI*2,r=this.aEndAngle-this.aStartAngle,i=Math.abs(r)<2**-52;for(;r<0;)r+=n;for(;r>n;)r-=n;r<2**-52&&(r=i?0:n),this.aClockwise===!0&&!i&&(r===n?r=-n:r-=n);let a=this.aStartAngle+e*r,o=this.aX+this.xRadius*Math.cos(a),s=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){let e=Math.cos(this.aRotation),t=Math.sin(this.aRotation),n=o-this.aX,r=s-this.aY;o=n*e-r*t+this.aX,s=n*t+r*e+this.aY}return t.set(o,s)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},gl=class extends hl{constructor(e,t,n,r,i,a){super(e,t,n,n,r,i,a),this.isArcCurve=!0,this.type=`ArcCurve`}};function _l(){let e=0,t=0,n=0,r=0;function i(i,a,o,s){e=i,t=o,n=-3*i+3*a-2*o-s,r=2*i-2*a+o+s}return{initCatmullRom:function(e,t,n,r,a){i(t,n,a*(n-e),a*(r-t))},initNonuniformCatmullRom:function(e,t,n,r,a,o,s){let c=(t-e)/a-(n-e)/(a+o)+(n-t)/o,l=(n-t)/o-(r-t)/(o+s)+(r-n)/s;c*=o,l*=o,i(t,n,c,l)},calc:function(i){let a=i*i,o=a*i;return e+t*i+n*a+r*o}}}var vl=new K,yl=new _l,bl=new _l,xl=new _l,Sl=class extends ml{constructor(e=[],t=!1,n=`centripetal`,r=.5){super(),this.isCatmullRomCurve3=!0,this.type=`CatmullRomCurve3`,this.points=e,this.closed=t,this.curveType=n,this.tension=r}getPoint(e,t=new K){let n=this.points,r=n.length,i=(r-+!this.closed)*e,a=Math.floor(i),o=i-a,s,c;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/r)+1)*r:o===0&&a===r-1&&(a=r-2,o=1),this.closed||a>0?s=n[(a-1)%r]:(vl.subVectors(n[0],n[1]).add(n[0]),s=vl);let l=n[a%r],u=n[(a+1)%r];if(this.closed||a+2<r?c=n[(a+2)%r]:(vl.subVectors(n[r-1],n[r-2]).add(n[r-1]),c=vl),this.curveType===`centripetal`||this.curveType===`chordal`){let e=this.curveType===`chordal`?.5:.25,t=s.distanceToSquared(l)**+e,n=l.distanceToSquared(u)**+e,r=u.distanceToSquared(c)**+e;n<1e-4&&(n=1),t<1e-4&&(t=n),r<1e-4&&(r=n),yl.initNonuniformCatmullRom(s.x,l.x,u.x,c.x,t,n,r),bl.initNonuniformCatmullRom(s.y,l.y,u.y,c.y,t,n,r),xl.initNonuniformCatmullRom(s.z,l.z,u.z,c.z,t,n,r)}else this.curveType===`catmullrom`&&(yl.initCatmullRom(s.x,l.x,u.x,c.x,this.tension),bl.initCatmullRom(s.y,l.y,u.y,c.y,this.tension),xl.initCatmullRom(s.z,l.z,u.z,c.z,this.tension));return t.set(yl.calc(o),bl.calc(o),xl.calc(o)),t}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(n.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let n=this.points[t];e.points.push(n.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(new K().fromArray(n))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function Cl(e,t,n,r,i){let a=(r-t)*.5,o=(i-n)*.5,s=e*e,c=e*s;return(2*n-2*r+a+o)*c+(-3*n+3*r-2*a-o)*s+a*e+n}function wl(e,t,n,r){return function(e,t){let n=1-e;return n*n*t}(e,t)+2*(1-e)*e*n+e*e*r}function Tl(e,t,n,r,i){return function(e,t){let n=1-e;return n*n*n*t}(e,t)+function(e,t){let n=1-e;return 3*n*n*e*t}(e,n)+3*(1-e)*e*e*r+e*e*e*i}var El=class extends ml{constructor(e=new U,t=new U,n=new U,r=new U){super(),this.isCubicBezierCurve=!0,this.type=`CubicBezierCurve`,this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new U){let n=this.v0,r=this.v1,i=this.v2,a=this.v3;return t.set(Tl(e,n.x,r.x,i.x,a.x),Tl(e,n.y,r.y,i.y,a.y)),t}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},eu=class extends ml{constructor(e=new K,t=new K,n=new K,r=new K){super(),this.isCubicBezierCurve3=!0,this.type=`CubicBezierCurve3`,this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new K){let n=this.v0,r=this.v1,i=this.v2,a=this.v3;return t.set(Tl(e,n.x,r.x,i.x,a.x),Tl(e,n.y,r.y,i.y,a.y),Tl(e,n.z,r.z,i.z,a.z)),t}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},tu=class extends ml{constructor(e=new U,t=new U){super(),this.isLineCurve=!0,this.type=`LineCurve`,this.v1=e,this.v2=t}getPoint(e,t=new U){return e===1?t.copy(this.v2):(t.copy(this.v2).sub(this.v1),t.multiplyScalar(e).add(this.v1)),t}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new U){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},nu=class extends ml{constructor(e=new K,t=new K){super(),this.isLineCurve3=!0,this.type=`LineCurve3`,this.v1=e,this.v2=t}getPoint(e,t=new K){return e===1?t.copy(this.v2):(t.copy(this.v2).sub(this.v1),t.multiplyScalar(e).add(this.v1)),t}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new K){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},ru=class extends ml{constructor(e=new U,t=new U,n=new U){super(),this.isQuadraticBezierCurve=!0,this.type=`QuadraticBezierCurve`,this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new U){let n=this.v0,r=this.v1,i=this.v2;return t.set(wl(e,n.x,r.x,i.x),wl(e,n.y,r.y,i.y)),t}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},iu=class extends ml{constructor(e=new K,t=new K,n=new K){super(),this.isQuadraticBezierCurve3=!0,this.type=`QuadraticBezierCurve3`,this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new K){let n=this.v0,r=this.v1,i=this.v2;return t.set(wl(e,n.x,r.x,i.x),wl(e,n.y,r.y,i.y),wl(e,n.z,r.z,i.z)),t}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},au=class extends ml{constructor(e=[]){super(),this.isSplineCurve=!0,this.type=`SplineCurve`,this.points=e}getPoint(e,t=new U){let n=this.points,r=(n.length-1)*e,i=Math.floor(r),a=r-i,o=n[i===0?i:i-1],s=n[i],c=n[i>n.length-2?n.length-1:i+1],l=n[i>n.length-3?n.length-1:i+2];return t.set(Cl(a,o.x,s.x,c.x,l.x),Cl(a,o.y,s.y,c.y,l.y)),t}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(n.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let n=this.points[t];e.points.push(n.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(new U().fromArray(n))}return this}},ou=Object.freeze({__proto__:null,ArcCurve:gl,CatmullRomCurve3:Sl,CubicBezierCurve:El,CubicBezierCurve3:eu,EllipseCurve:hl,LineCurve:tu,LineCurve3:nu,QuadraticBezierCurve:ru,QuadraticBezierCurve3:iu,SplineCurve:au}),su=class extends ml{constructor(){super(),this.type=`CurvePath`,this.curves=[],this.autoClose=!1}add(e){this.curves.push(e)}closePath(){let e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){let n=e.isVector2===!0?`LineCurve`:`LineCurve3`;this.curves.push(new ou[n](t,e))}return this}getPoint(e,t){let n=e*this.getLength(),r=this.getCurveLengths(),i=0;for(;i<r.length;){if(r[i]>=n){let e=r[i]-n,a=this.curves[i],o=a.getLength(),s=o===0?0:1-e/o;return a.getPointAt(s,t)}i++}return null}getLength(){let e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let e=[],t=0;for(let n=0,r=this.curves.length;n<r;n++)t+=this.curves[n].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){let t=[],n;for(let r=0,i=this.curves;r<i.length;r++){let a=i[r],o=a.isEllipseCurve?e*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?e*a.points.length:e,s=a.getPoints(o);for(let e=0;e<s.length;e++){let r=s[e];n&&n.equals(r)||(t.push(r),n=r)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let n=e.curves[t];this.curves.push(n.clone())}return this.autoClose=e.autoClose,this}toJSON(){let e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,n=this.curves.length;t<n;t++){let n=this.curves[t];e.curves.push(n.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let n=e.curves[t];this.curves.push(new ou[n.type]().fromJSON(n))}return this}},cu=class extends su{constructor(e){super(),this.type=`Path`,this.currentPoint=new U,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,n=e.length;t<n;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){let n=new tu(this.currentPoint.clone(),new U(e,t));return this.curves.push(n),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,n,r){let i=new ru(this.currentPoint.clone(),new U(e,t),new U(n,r));return this.curves.push(i),this.currentPoint.set(n,r),this}bezierCurveTo(e,t,n,r,i,a){let o=new El(this.currentPoint.clone(),new U(e,t),new U(n,r),new U(i,a));return this.curves.push(o),this.currentPoint.set(i,a),this}splineThru(e){let t=new au([this.currentPoint.clone()].concat(e));return this.curves.push(t),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,n,r,i,a){let o=this.currentPoint.x,s=this.currentPoint.y;return this.absarc(e+o,t+s,n,r,i,a),this}absarc(e,t,n,r,i,a){return this.absellipse(e,t,n,n,r,i,a),this}ellipse(e,t,n,r,i,a,o,s){let c=this.currentPoint.x,l=this.currentPoint.y;return this.absellipse(e+c,t+l,n,r,i,a,o,s),this}absellipse(e,t,n,r,i,a,o,s){let c=new hl(e,t,n,r,i,a,o,s);if(this.curves.length>0){let e=c.getPoint(0);e.equals(this.currentPoint)||this.lineTo(e.x,e.y)}this.curves.push(c);let l=c.getPoint(1);return this.currentPoint.copy(l),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){let e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}},lu=class e extends ho{constructor(e=[new U(0,-.5),new U(.5,0),new U(0,.5)],t=12,n=0,r=Math.PI*2){super(),this.type=`LatheGeometry`,this.parameters={points:e,segments:t,phiStart:n,phiLength:r},t=Math.floor(t),r=V(r,0,Math.PI*2);let i=[],a=[],o=[],s=[],c=[],l=1/t,u=new K,d=new U,f=new K,p=new K,m=new K,h=0,g=0;for(let t=0;t<=e.length-1;t++)switch(t){case 0:h=e[t+1].x-e[t].x,g=e[t+1].y-e[t].y,f.x=+g,f.y=-h,f.z=g*0,m.copy(f),f.normalize(),s.push(f.x,f.y,f.z);break;case e.length-1:s.push(m.x,m.y,m.z);break;default:h=e[t+1].x-e[t].x,g=e[t+1].y-e[t].y,f.x=+g,f.y=-h,f.z=g*0,p.copy(f),f.x+=m.x,f.y+=m.y,f.z+=m.z,f.normalize(),s.push(f.x,f.y,f.z),m.copy(p)}for(let i=0;i<=t;i++){let f=n+i*l*r,p=Math.sin(f),m=Math.cos(f);for(let n=0;n<=e.length-1;n++){u.x=e[n].x*p,u.y=e[n].y,u.z=e[n].x*m,a.push(u.x,u.y,u.z),d.x=i/t,d.y=n/(e.length-1),o.push(d.x,d.y);let r=s[3*n+0]*p,l=s[3*n+1],f=s[3*n+0]*m;c.push(r,l,f)}}for(let n=0;n<t;n++)for(let t=0;t<e.length-1;t++){let r=t+n*e.length,a=r+e.length,o=r+e.length+1,s=r+1;i.push(r,a,s),i.push(o,s,a)}this.setIndex(i),this.setAttribute(`position`,new Y(a,3)),this.setAttribute(`uv`,new Y(o,2)),this.setAttribute(`normal`,new Y(c,3))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.points,t.segments,t.phiStart,t.phiLength)}},uu=class e extends ho{constructor(e=1,t=32,n=0,r=Math.PI*2){super(),this.type=`CircleGeometry`,this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:r},t=Math.max(3,t);let i=[],a=[],o=[],s=[],c=new K,l=new U;a.push(0,0,0),o.push(0,0,1),s.push(.5,.5);for(let i=0,u=3;i<=t;i++,u+=3){let d=n+i/t*r;c.x=e*Math.cos(d),c.y=e*Math.sin(d),a.push(c.x,c.y,c.z),o.push(0,0,1),l.x=(a[u]/e+1)/2,l.y=(a[u+1]/e+1)/2,s.push(l.x,l.y)}for(let e=1;e<=t;e++)i.push(e,e+1,0);this.setIndex(i),this.setAttribute(`position`,new Y(a,3)),this.setAttribute(`normal`,new Y(o,3)),this.setAttribute(`uv`,new Y(s,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.segments,t.thetaStart,t.thetaLength)}},du=class e extends ho{constructor(e=1,t=1,n=1,r=32,i=1,a=!1,o=0,s=Math.PI*2){super(),this.type=`CylinderGeometry`,this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:r,heightSegments:i,openEnded:a,thetaStart:o,thetaLength:s};let c=this;r=Math.floor(r),i=Math.floor(i);let l=[],u=[],d=[],f=[],p=0,m=[],h=n/2,g=0;(function(){let a=new K,_=new K,v=0,y=(t-e)/n;for(let c=0;c<=i;c++){let l=[],g=c/i,v=g*(t-e)+e;for(let e=0;e<=r;e++){let t=e/r,i=t*s+o,c=Math.sin(i),m=Math.cos(i);_.x=v*c,_.y=-g*n+h,_.z=v*m,u.push(_.x,_.y,_.z),a.set(c,y,m).normalize(),d.push(a.x,a.y,a.z),f.push(t,1-g),l.push(p++)}m.push(l)}for(let n=0;n<r;n++)for(let r=0;r<i;r++){let a=m[r][n],o=m[r+1][n],s=m[r+1][n+1],c=m[r][n+1];(e>0||r!==0)&&(l.push(a,o,c),v+=3),(t>0||r!==i-1)&&(l.push(o,s,c),v+=3)}c.addGroup(g,v,0),g+=v})(),a===!1&&(e>0&&_(!0),t>0&&_(!1)),this.setIndex(l),this.setAttribute(`position`,new Y(u,3)),this.setAttribute(`normal`,new Y(d,3)),this.setAttribute(`uv`,new Y(f,2));function _(n){let i=p,a=new U,m=new K,_=0,v=n===!0?e:t,y=n===!0?1:-1;for(let e=1;e<=r;e++)u.push(0,h*y,0),d.push(0,y,0),f.push(.5,.5),p++;let b=p;for(let e=0;e<=r;e++){let t=e/r*s+o,n=Math.cos(t),i=Math.sin(t);m.x=v*i,m.y=h*y,m.z=v*n,u.push(m.x,m.y,m.z),d.push(0,y,0),a.x=n*.5+.5,a.y=i*.5*y+.5,f.push(a.x,a.y),p++}for(let e=0;e<r;e++){let t=i+e,r=b+e;n===!0?l.push(r,r+1,t):l.push(r+1,r,t),_+=3}c.addGroup(g,_,n===!0?1:2),g+=_}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},fu=class e extends du{constructor(e=1,t=1,n=32,r=1,i=!1,a=0,o=Math.PI*2){super(0,e,t,n,r,i,a,o),this.type=`ConeGeometry`,this.parameters={radius:e,height:t,radialSegments:n,heightSegments:r,openEnded:i,thetaStart:a,thetaLength:o}}static fromJSON(t){return new e(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},pu=class e extends ho{constructor(e=[],t=[],n=1,r=0){super(),this.type=`PolyhedronGeometry`,this.parameters={vertices:e,indices:t,radius:n,detail:r};let i=[],a=[];(function(e){let n=new K,r=new K,i=new K;for(let a=0;a<t.length;a+=3)c(t[a+0],n),c(t[a+1],r),c(t[a+2],i),o(n,r,i,e)})(r),function(e){let t=new K;for(let n=0;n<i.length;n+=3)t.x=i[n+0],t.y=i[n+1],t.z=i[n+2],t.normalize().multiplyScalar(e),i[n+0]=t.x,i[n+1]=t.y,i[n+2]=t.z}(n),function(){let e=new K;for(let t=0;t<i.length;t+=3){e.x=i[t+0],e.y=i[t+1],e.z=i[t+2];let n=u(e)/2/Math.PI+.5,r=d(e)/Math.PI+.5;a.push(n,1-r)}(function(){let e=new K,t=new K,n=new K,r=new K,o=new U,s=new U,c=new U;for(let d=0,f=0;d<i.length;d+=9,f+=6){e.set(i[d+0],i[d+1],i[d+2]),t.set(i[d+3],i[d+4],i[d+5]),n.set(i[d+6],i[d+7],i[d+8]),o.set(a[f+0],a[f+1]),s.set(a[f+2],a[f+3]),c.set(a[f+4],a[f+5]),r.copy(e).add(t).add(n).divideScalar(3);let p=u(r);l(o,f+0,e,p),l(s,f+2,t,p),l(c,f+4,n,p)}})(),function(){for(let e=0;e<a.length;e+=6){let t=a[e+0],n=a[e+2],r=a[e+4];Math.max(t,n,r)>.9&&Math.min(t,n,r)<.1&&(t<.2&&(a[e+0]+=1),n<.2&&(a[e+2]+=1),r<.2&&(a[e+4]+=1))}}()}(),this.setAttribute(`position`,new Y(i,3)),this.setAttribute(`normal`,new Y(i.slice(),3)),this.setAttribute(`uv`,new Y(a,2)),r===0?this.computeVertexNormals():this.normalizeNormals();function o(e,t,n,r){let i=r+1,a=[];for(let r=0;r<=i;r++){a[r]=[];let o=e.clone().lerp(n,r/i),s=t.clone().lerp(n,r/i),c=i-r;for(let e=0;e<=c;e++)e===0&&r===i?a[r][e]=o:a[r][e]=o.clone().lerp(s,e/c)}for(let e=0;e<i;e++)for(let t=0;t<2*(i-e)-1;t++){let n=Math.floor(t/2);t%2==0?(s(a[e][n+1]),s(a[e+1][n]),s(a[e][n])):(s(a[e][n+1]),s(a[e+1][n+1]),s(a[e+1][n]))}}function s(e){i.push(e.x,e.y,e.z)}function c(t,n){let r=t*3;n.x=e[r+0],n.y=e[r+1],n.z=e[r+2]}function l(e,t,n,r){r<0&&e.x===1&&(a[t]=e.x-1),n.x===0&&n.z===0&&(a[t]=r/2/Math.PI+.5)}function u(e){return Math.atan2(e.z,-e.x)}function d(e){return Math.atan2(-e.y,Math.sqrt(e.x*e.x+e.z*e.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.vertices,t.indices,t.radius,t.details)}},mu=class e extends pu{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,r=1/n,i=[-1,-1,-1,-1,-1,1,-1,1,-1,-1,1,1,1,-1,-1,1,-1,1,1,1,-1,1,1,1,0,-r,-n,0,-r,n,0,r,-n,0,r,n,-r,-n,0,-r,n,0,r,-n,0,r,n,0,-n,0,-r,n,0,-r,-n,0,r,n,0,r];super(i,[3,11,7,3,7,15,3,15,13,7,19,17,7,17,6,7,6,15,17,4,8,17,8,10,17,10,6,8,0,16,8,16,2,8,2,10,0,12,1,0,1,18,0,18,16,6,10,2,6,2,13,6,13,15,2,16,18,2,18,3,2,3,13,18,1,9,18,9,11,18,11,3,4,14,12,4,12,0,4,0,8,11,9,5,11,5,19,11,19,7,19,5,14,19,14,4,19,4,17,1,12,14,1,14,5,1,5,9],e,t),this.type=`DodecahedronGeometry`,this.parameters={radius:e,detail:t}}static fromJSON(t){return new e(t.radius,t.detail)}},hu=class extends cu{constructor(e){super(e),this.uuid=an(),this.type=`Shape`,this.holes=[]}getPointsHoles(e){let t=[];for(let n=0,r=this.holes.length;n<r;n++)t[n]=this.holes[n].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let n=e.holes[t];this.holes.push(n.clone())}return this}toJSON(){let e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,n=this.holes.length;t<n;t++){let n=this.holes[t];e.holes.push(n.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let n=e.holes[t];this.holes.push(new cu().fromJSON(n))}return this}},gu={triangulate:function(e,t,n=2){let r=t&&t.length,i=r?t[0]*n:e.length,a=_u(e,0,i,n,!0),o=[],s,c,l,u,d,f,p;if(!a||a.next===a.prev)return o;if(r&&(a=function(e,t,n,r){let i=[],a,o,s,c,l;for(a=0,o=t.length;a<o;a++)s=t[a]*r,c=a<o-1?t[a+1]*r:e.length,(l=_u(e,s,c,r,!1))===l.next&&(l.steiner=!0),i.push(td(l));for(i.sort(wu),a=0;a<i.length;a++)n=Tu(i[a],n);return n}(e,t,a,n)),e.length>80*n){s=l=e[0],c=u=e[1];for(let t=n;t<i;t+=n)d=e[t],f=e[t+1],d<s&&(s=d),f<c&&(c=f),d>l&&(l=d),f>u&&(u=f);p=Math.max(l-s,u-c),p=p===0?0:32767/p}return yu(a,o,n,s,c,p,0),o}};function _u(e,t,n,r,i){let a,o;if(i===function(e,t,n,r){let i=0;for(let a=t,o=n-r;a<n;a+=r)i+=(e[o]-e[a])*(e[a+1]+e[o+1]),o=a;return i}(e,t,n,r)>0)for(a=t;a<n;a+=r)o=dd(a,e[a],e[a+1],o);else for(a=n-r;a>=t;a-=r)o=dd(a,e[a],e[a+1],o);return o&&ad(o,o.next)&&(fd(o),o=o.next),o}function vu(e,t){if(!e)return e;t||(t=e);let n=e,r;do if(r=!1,!n.steiner&&(ad(n,n.next)||id(n.prev,n,n.next)===0)){if(fd(n),(n=t=n.prev)===n.next)break;r=!0}else n=n.next;while(r||n!==t);return t}function yu(e,t,n,r,i,a,o){if(!e)return;!o&&a&&function(e,t,n,r){let i=e;do i.z===0&&(i.z=ed(i.x,i.y,t,n,r)),i.prevZ=i.prev,i.nextZ=i.next,i=i.next;while(i!==e);i.prevZ.nextZ=null,i.prevZ=null,function(e){let t,n,r,i,a,o,s,c,l=1;do{for(n=e,a=e=null,o=0;n;){for(o++,r=n,t=s=0;t<l&&(s++,r=r.nextZ);t++);for(c=l;s>0||c>0&&r;)s!==0&&(c===0||!r||n.z<=r.z)?(i=n,n=n.nextZ,s--):(i=r,r=r.nextZ,c--),a?a.nextZ=i:e=i,i.prevZ=a,a=i;n=r}a.nextZ=null,l*=2}while(o>1);return e}(i)}(e,r,i,a);let s=e,c,l;for(;e.prev!==e.next;)if(c=e.prev,l=e.next,a?xu(e,r,i,a):bu(e))t.push(c.i/n|0),t.push(e.i/n|0),t.push(l.i/n|0),fd(e),e=l.next,s=l.next;else if((e=l)===s){o?o===1?(e=Su(vu(e),t,n),yu(e,t,n,r,i,a,2)):o===2&&Cu(e,t,n,r,i,a):yu(vu(e),t,n,r,i,a,1);break}}function bu(e){let t=e.prev,n=e.next;if(id(t,e,n)>=0)return!1;let r=t.x,i=e.x,a=n.x,o=t.y,s=e.y,c=n.y,l=r<i?r<a?r:a:i<a?i:a,u=o<s?o<c?o:c:s<c?s:c,d=r>i?r>a?r:a:i>a?i:a,f=o>s?o>c?o:c:s>c?s:c,p=n.next;for(;p!==t;){if(p.x>=l&&p.x<=d&&p.y>=u&&p.y<=f&&nd(r,o,i,s,a,c,p.x,p.y)&&id(p.prev,p,p.next)>=0)return!1;p=p.next}return!0}function xu(e,t,n,r){let i=e.prev,a=e.next;if(id(i,e,a)>=0)return!1;let o=i.x,s=e.x,c=a.x,l=i.y,u=e.y,d=a.y,f=o<s?o<c?o:c:s<c?s:c,p=l<u?l<d?l:d:u<d?u:d,m=o>s?o>c?o:c:s>c?s:c,h=l>u?l>d?l:d:u>d?u:d,g=ed(f,p,t,n,r),_=ed(m,h,t,n,r),v=e.prevZ,y=e.nextZ;for(;v&&v.z>=g&&y&&y.z<=_;){if(v.x>=f&&v.x<=m&&v.y>=p&&v.y<=h&&v!==i&&v!==a&&nd(o,l,s,u,c,d,v.x,v.y)&&id(v.prev,v,v.next)>=0||(v=v.prevZ,y.x>=f&&y.x<=m&&y.y>=p&&y.y<=h&&y!==i&&y!==a&&nd(o,l,s,u,c,d,y.x,y.y)&&id(y.prev,y,y.next)>=0))return!1;y=y.nextZ}for(;v&&v.z>=g;){if(v.x>=f&&v.x<=m&&v.y>=p&&v.y<=h&&v!==i&&v!==a&&nd(o,l,s,u,c,d,v.x,v.y)&&id(v.prev,v,v.next)>=0)return!1;v=v.prevZ}for(;y&&y.z<=_;){if(y.x>=f&&y.x<=m&&y.y>=p&&y.y<=h&&y!==i&&y!==a&&nd(o,l,s,u,c,d,y.x,y.y)&&id(y.prev,y,y.next)>=0)return!1;y=y.nextZ}return!0}function Su(e,t,n){let r=e;do{let i=r.prev,a=r.next.next;!ad(i,a)&&od(i,r,r.next,a)&&ld(i,a)&&ld(a,i)&&(t.push(i.i/n|0),t.push(r.i/n|0),t.push(a.i/n|0),fd(r),fd(r.next),r=e=a),r=r.next}while(r!==e);return vu(r)}function Cu(e,t,n,r,i,a){let o=e;do{let e=o.next.next;for(;e!==o.prev;){if(o.i!==e.i&&rd(o,e)){let s=ud(o,e);o=vu(o,o.next),s=vu(s,s.next),yu(o,t,n,r,i,a,0),yu(s,t,n,r,i,a,0);return}e=e.next}o=o.next}while(o!==e)}function wu(e,t){return e.x-t.x}function Tu(e,t){let n=function(e,t){let n=t,r=-1/0,i,a=e.x,o=e.y;do{if(o<=n.y&&o>=n.next.y&&n.next.y!==n.y){let e=n.x+(o-n.y)*(n.next.x-n.x)/(n.next.y-n.y);if(e<=a&&e>r&&(r=e,i=n.x<n.next.x?n:n.next,e===a))return i}n=n.next}while(n!==t);if(!i)return null;let s=i,c=i.x,l=i.y,u=1/0,d;n=i;do a>=n.x&&n.x>=c&&a!==n.x&&nd(o<l?a:r,o,c,l,o<l?r:a,o,n.x,n.y)&&(d=Math.abs(o-n.y)/(a-n.x),ld(n,e)&&(d<u||d===u&&(n.x>i.x||n.x===i.x&&Eu(i,n)))&&(i=n,u=d)),n=n.next;while(n!==s);return i}(e,t);if(!n)return t;let r=ud(n,e);return vu(r,r.next),vu(n,n.next)}function Eu(e,t){return id(e.prev,e,t.prev)<0&&id(t.next,e,e.next)<0}function ed(e,t,n,r,i){return e=(e-n)*i|0,t=(t-r)*i|0,e=(e|e<<8)&0xff00ff,e=(e|e<<4)&0xf0f0f0f,e=(e|e<<2)&858993459,e=(e|e<<1)&0x55555555,t=(t|t<<8)&0xff00ff,t=(t|t<<4)&0xf0f0f0f,t=(t|t<<2)&858993459,t=(t|t<<1)&0x55555555,e|t<<1}function td(e){let t=e,n=e;do(t.x<n.x||t.x===n.x&&t.y<n.y)&&(n=t),t=t.next;while(t!==e);return n}function nd(e,t,n,r,i,a,o,s){return(i-o)*(t-s)>=(e-o)*(a-s)&&(e-o)*(r-s)>=(n-o)*(t-s)&&(n-o)*(a-s)>=(i-o)*(r-s)}function rd(e,t){return e.next.i!==t.i&&e.prev.i!==t.i&&!function(e,t){let n=e;do{if(n.i!==e.i&&n.next.i!==e.i&&n.i!==t.i&&n.next.i!==t.i&&od(n,n.next,e,t))return!0;n=n.next}while(n!==e);return!1}(e,t)&&(ld(e,t)&&ld(t,e)&&function(e,t){let n=e,r=!1,i=(e.x+t.x)/2,a=(e.y+t.y)/2;do n.y>a!=n.next.y>a&&n.next.y!==n.y&&i<(n.next.x-n.x)*(a-n.y)/(n.next.y-n.y)+n.x&&(r=!r),n=n.next;while(n!==e);return r}(e,t)&&(id(e.prev,e,t.prev)||id(e,t.prev,t))||ad(e,t)&&id(e.prev,e,e.next)>0&&id(t.prev,t,t.next)>0)}function id(e,t,n){return(t.y-e.y)*(n.x-t.x)-(t.x-e.x)*(n.y-t.y)}function ad(e,t){return e.x===t.x&&e.y===t.y}function od(e,t,n,r){let i=cd(id(e,t,n)),a=cd(id(e,t,r)),o=cd(id(n,r,e)),s=cd(id(n,r,t));return!!(i!==a&&o!==s||i===0&&sd(e,n,t)||a===0&&sd(e,r,t)||o===0&&sd(n,e,r)||s===0&&sd(n,t,r))}function sd(e,t,n){return t.x<=Math.max(e.x,n.x)&&t.x>=Math.min(e.x,n.x)&&t.y<=Math.max(e.y,n.y)&&t.y>=Math.min(e.y,n.y)}function cd(e){return e>0?1:e<0?-1:0}function ld(e,t){return id(e.prev,e,e.next)<0?id(e,t,e.next)>=0&&id(e,e.prev,t)>=0:id(e,t,e.prev)<0||id(e,e.next,t)<0}function ud(e,t){let n=new pd(e.i,e.x,e.y),r=new pd(t.i,t.x,t.y),i=e.next,a=t.prev;return e.next=t,t.prev=e,n.next=i,i.prev=n,r.next=n,n.prev=r,a.next=r,r.prev=a,r}function dd(e,t,n,r){let i=new pd(e,t,n);return r?(i.next=r.next,i.prev=r,r.next.prev=i,r.next=i):(i.prev=i,i.next=i),i}function fd(e){e.next.prev=e.prev,e.prev.next=e.next,e.prevZ&&(e.prevZ.nextZ=e.nextZ),e.nextZ&&(e.nextZ.prevZ=e.prevZ)}function pd(e,t,n){this.i=e,this.x=t,this.y=n,this.prev=null,this.next=null,this.z=0,this.prevZ=null,this.nextZ=null,this.steiner=!1}var md=class e{static area(e){let t=e.length,n=0;for(let r=t-1,i=0;i<t;r=i++)n+=e[r].x*e[i].y-e[i].x*e[r].y;return n*.5}static isClockWise(t){return e.area(t)<0}static triangulateShape(e,t){let n=[],r=[],i=[];hd(e),gd(n,e);let a=e.length;t.forEach(hd);for(let e=0;e<t.length;e++)r.push(a),a+=t[e].length,gd(n,t[e]);let o=gu.triangulate(n,r);for(let e=0;e<o.length;e+=3)i.push(o.slice(e,e+3));return i}};function hd(e){let t=e.length;t>2&&e[t-1].equals(e[0])&&e.pop()}function gd(e,t){for(let n=0;n<t.length;n++)e.push(t[n].x),e.push(t[n].y)}var _d=class e extends ho{constructor(e=new hu([new U(.5,.5),new U(-.5,.5),new U(-.5,-.5),new U(.5,-.5)]),t={}){super(),this.type=`ExtrudeGeometry`,this.parameters={shapes:e,options:t},e=Array.isArray(e)?e:[e];let n=this,r=[],i=[];for(let t=0,n=e.length;t<n;t++)a(e[t]);this.setAttribute(`position`,new Y(r,3)),this.setAttribute(`uv`,new Y(i,2)),this.computeVertexNormals();function a(e){let a=[],o=t.curveSegments===void 0?12:t.curveSegments,s=t.steps===void 0?1:t.steps,c=t.depth===void 0?1:t.depth,l=t.bevelEnabled===void 0||t.bevelEnabled,u=t.bevelThickness===void 0?.2:t.bevelThickness,d=t.bevelSize===void 0?u-.1:t.bevelSize,f=t.bevelOffset===void 0?0:t.bevelOffset,p=t.bevelSegments===void 0?3:t.bevelSegments,m=t.extrudePath,h=t.UVGenerator===void 0?vd:t.UVGenerator,g,_=!1,v,y,b,x;m&&(g=m.getSpacedPoints(s),_=!0,l=!1,v=m.computeFrenetFrames(s,!1),y=new K,b=new K,x=new K),l||(f=d=u=p=0);let S=e.extractPoints(o),C=S.shape,w=S.holes;if(!md.isClockWise(C)){C=C.reverse();for(let e=0,t=w.length;e<t;e++){let t=w[e];md.isClockWise(t)&&(w[e]=t.reverse())}}let T=md.triangulateShape(C,w),E=C;for(let e=0,t=w.length;e<t;e++){let t=w[e];C=C.concat(t)}function D(e,t,n){return t||console.error(`THREE.ExtrudeGeometry: vec does not exist`),e.clone().addScaledVector(t,n)}let O=C.length,k=T.length;function A(e,t,n){let r,i,a,o=e.x-t.x,s=e.y-t.y,c=n.x-e.x,l=n.y-e.y,u=o*o+s*s,d=o*l-s*c;if(Math.abs(d)>2**-52){let d=Math.sqrt(u),f=Math.sqrt(c*c+l*l),p=t.x-s/d,m=t.y+o/d,h=n.x-l/f,g=n.y+c/f,_=((h-p)*l-(g-m)*c)/(o*l-s*c);r=p+o*_-e.x,i=m+s*_-e.y;let v=r*r+i*i;if(v<=2)return new U(r,i);a=Math.sqrt(v/2)}else{let e=!1;o>2**-52?c>2**-52&&(e=!0):o<-(2**-52)?c<-(2**-52)&&(e=!0):Math.sign(s)===Math.sign(l)&&(e=!0),e?(r=-s,i=o,a=Math.sqrt(u)):(r=o,i=s,a=Math.sqrt(u/2))}return new U(r/a,i/a)}let j=[];for(let e=0,t=E.length,n=t-1,r=e+1;e<t;e++,n++,r++)n===t&&(n=0),r===t&&(r=0),j[e]=A(E[e],E[n],E[r]);let ee=[],M,N=j.concat();for(let e=0,t=w.length;e<t;e++){let t=w[e];M=[];for(let e=0,n=t.length,r=n-1,i=e+1;e<n;e++,r++,i++)r===n&&(r=0),i===n&&(i=0),M[e]=A(t[e],t[r],t[i]);ee.push(M),N=N.concat(M)}for(let e=0;e<p;e++){let t=e/p,n=u*Math.cos(t*Math.PI/2),r=d*Math.sin(t*Math.PI/2)+f;for(let e=0,t=E.length;e<t;e++){let t=D(E[e],j[e],r);ne(t.x,t.y,-n)}for(let e=0,t=w.length;e<t;e++){let t=w[e];M=ee[e];for(let e=0,i=t.length;e<i;e++){let i=D(t[e],M[e],r);ne(i.x,i.y,-n)}}}let te=d+f;for(let e=0;e<O;e++){let t=l?D(C[e],N[e],te):C[e];_?(b.copy(v.normals[0]).multiplyScalar(t.x),y.copy(v.binormals[0]).multiplyScalar(t.y),x.copy(g[0]).add(b).add(y),ne(x.x,x.y,x.z)):ne(t.x,t.y,0)}for(let e=1;e<=s;e++)for(let t=0;t<O;t++){let n=l?D(C[t],N[t],te):C[t];_?(b.copy(v.normals[e]).multiplyScalar(n.x),y.copy(v.binormals[e]).multiplyScalar(n.y),x.copy(g[e]).add(b).add(y),ne(x.x,x.y,x.z)):ne(n.x,n.y,c/s*e)}for(let e=p-1;e>=0;e--){let t=e/p,n=u*Math.cos(t*Math.PI/2),r=d*Math.sin(t*Math.PI/2)+f;for(let e=0,t=E.length;e<t;e++){let t=D(E[e],j[e],r);ne(t.x,t.y,c+n)}for(let e=0,t=w.length;e<t;e++){let t=w[e];M=ee[e];for(let e=0,i=t.length;e<i;e++){let i=D(t[e],M[e],r);_?ne(i.x,i.y+g[s-1].y,g[s-1].x+n):ne(i.x,i.y,c+n)}}}(function(){let e=r.length/3;if(l){let e=0,t=O*e;for(let e=0;e<k;e++){let n=T[e];re(n[2]+t,n[1]+t,n[0]+t)}e=s+p*2,t=O*e;for(let e=0;e<k;e++){let n=T[e];re(n[0]+t,n[1]+t,n[2]+t)}}else{for(let e=0;e<k;e++){let t=T[e];re(t[2],t[1],t[0])}for(let e=0;e<k;e++){let t=T[e];re(t[0]+O*s,t[1]+O*s,t[2]+O*s)}}n.addGroup(e,r.length/3-e,0)})(),function(){let e=r.length/3,t=0;P(E,t),t+=E.length;for(let e=0,n=w.length;e<n;e++){let n=w[e];P(n,t),t+=n.length}n.addGroup(e,r.length/3-e,1)}();function P(e,t){let n=e.length;for(;--n>=0;){let r=n,i=n-1;i<0&&(i=e.length-1);for(let e=0,n=s+p*2;e<n;e++){let n=O*e,a=O*(e+1);ie(t+r+n,t+i+n,t+i+a,t+r+a)}}}function ne(e,t,n){a.push(e),a.push(t),a.push(n)}function re(e,t,i){F(e),F(t),F(i);let a=r.length/3,o=h.generateTopUV(n,r,a-3,a-2,a-1);I(o[0]),I(o[1]),I(o[2])}function ie(e,t,i,a){F(e),F(t),F(a),F(t),F(i),F(a);let o=r.length/3,s=h.generateSideWallUV(n,r,o-6,o-3,o-2,o-1);I(s[0]),I(s[1]),I(s[3]),I(s[1]),I(s[2]),I(s[3])}function F(e){r.push(a[e*3+0]),r.push(a[e*3+1]),r.push(a[e*3+2])}function I(e){i.push(e.x),i.push(e.y)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return function(e,t,n){if(n.shapes=[],Array.isArray(e))for(let t=0,r=e.length;t<r;t++){let r=e[t];n.shapes.push(r.uuid)}else n.shapes.push(e.uuid);return n.options=Object.assign({},t),t.extrudePath!==void 0&&(n.options.extrudePath=t.extrudePath.toJSON()),n}(this.parameters.shapes,this.parameters.options,e)}static fromJSON(t,n){let r=[];for(let e=0,i=t.shapes.length;e<i;e++){let i=n[t.shapes[e]];r.push(i)}let i=t.options.extrudePath;return i!==void 0&&(t.options.extrudePath=new ou[i.type]().fromJSON(i)),new e(r,t.options)}},vd={generateTopUV:function(e,t,n,r,i){let a=t[n*3],o=t[n*3+1],s=t[r*3],c=t[r*3+1],l=t[i*3],u=t[i*3+1];return[new U(a,o),new U(s,c),new U(l,u)]},generateSideWallUV:function(e,t,n,r,i,a){let o=t[n*3],s=t[n*3+1],c=t[n*3+2],l=t[r*3],u=t[r*3+1],d=t[r*3+2],f=t[i*3],p=t[i*3+1],m=t[i*3+2],h=t[a*3],g=t[a*3+1],_=t[a*3+2];return Math.abs(s-u)<Math.abs(o-l)?[new U(o,1-c),new U(l,1-d),new U(f,1-m),new U(h,1-_)]:[new U(s,1-c),new U(u,1-d),new U(p,1-m),new U(g,1-_)]}},yd=class e extends pu{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,r=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1];super(r,[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1],e,t),this.type=`IcosahedronGeometry`,this.parameters={radius:e,detail:t}}static fromJSON(t){return new e(t.radius,t.detail)}},bd=class e extends pu{constructor(e=1,t=0){super([1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2],e,t),this.type=`OctahedronGeometry`,this.parameters={radius:e,detail:t}}static fromJSON(t){return new e(t.radius,t.detail)}},xd=class e extends ho{constructor(e=1,t=1,n=1,r=1){super(),this.type=`PlaneGeometry`,this.parameters={width:e,height:t,widthSegments:n,heightSegments:r};let i=e/2,a=t/2,o=Math.floor(n),s=Math.floor(r),c=o+1,l=s+1,u=e/o,d=t/s,f=[],p=[],m=[],h=[];for(let e=0;e<l;e++){let t=e*d-a;for(let n=0;n<c;n++){let r=n*u-i;p.push(r,-t,0),m.push(0,0,1),h.push(n/o),h.push(1-e/s)}}for(let e=0;e<s;e++)for(let t=0;t<o;t++){let n=t+c*e,r=t+c*(e+1),i=t+1+c*(e+1),a=t+1+c*e;f.push(n,r,a),f.push(r,i,a)}this.setIndex(f),this.setAttribute(`position`,new Y(p,3)),this.setAttribute(`normal`,new Y(m,3)),this.setAttribute(`uv`,new Y(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.widthSegments,t.heightSegments)}},Sd=class e extends ho{constructor(e=new hu([new U(0,.5),new U(-.5,-.5),new U(.5,-.5)]),t=12){super(),this.type=`ShapeGeometry`,this.parameters={shapes:e,curveSegments:t};let n=[],r=[],i=[],a=[],o=0,s=0;if(Array.isArray(e)===!1)c(e);else for(let t=0;t<e.length;t++)c(e[t]),this.addGroup(o,s,t),o+=s,s=0;this.setIndex(n),this.setAttribute(`position`,new Y(r,3)),this.setAttribute(`normal`,new Y(i,3)),this.setAttribute(`uv`,new Y(a,2));function c(e){let o=r.length/3,c=e.extractPoints(t),l=c.shape,u=c.holes;md.isClockWise(l)===!1&&(l=l.reverse());for(let e=0,t=u.length;e<t;e++){let t=u[e];md.isClockWise(t)===!0&&(u[e]=t.reverse())}let d=md.triangulateShape(l,u);for(let e=0,t=u.length;e<t;e++){let t=u[e];l=l.concat(t)}for(let e=0,t=l.length;e<t;e++){let t=l[e];r.push(t.x,t.y,0),i.push(0,0,1),a.push(t.x,t.y)}for(let e=0,t=d.length;e<t;e++){let t=d[e],r=t[0]+o,i=t[1]+o,a=t[2]+o;n.push(r,i,a),s+=3}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return function(e,t){if(t.shapes=[],Array.isArray(e))for(let n=0,r=e.length;n<r;n++){let r=e[n];t.shapes.push(r.uuid)}else t.shapes.push(e.uuid);return t}(this.parameters.shapes,e)}static fromJSON(t,n){let r=[];for(let e=0,i=t.shapes.length;e<i;e++){let i=n[t.shapes[e]];r.push(i)}return new e(r,t.curveSegments)}},Cd=class e extends ho{constructor(e=1,t=32,n=16,r=0,i=Math.PI*2,a=0,o=Math.PI){super(),this.type=`SphereGeometry`,this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:r,phiLength:i,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let s=Math.min(a+o,Math.PI),c=0,l=[],u=new K,d=new K,f=[],p=[],m=[],h=[];for(let f=0;f<=n;f++){let g=[],_=f/n,v=0;f===0&&a===0?v=.5/t:f===n&&s===Math.PI&&(v=-.5/t);for(let n=0;n<=t;n++){let s=n/t;u.x=-e*Math.cos(r+s*i)*Math.sin(a+_*o),u.y=e*Math.cos(a+_*o),u.z=e*Math.sin(r+s*i)*Math.sin(a+_*o),p.push(u.x,u.y,u.z),d.copy(u).normalize(),m.push(d.x,d.y,d.z),h.push(s+v,1-_),g.push(c++)}l.push(g)}for(let e=0;e<n;e++)for(let r=0;r<t;r++){let t=l[e][r+1],i=l[e][r],o=l[e+1][r],c=l[e+1][r+1];(e!==0||a>0)&&f.push(t,i,c),(e!==n-1||s<Math.PI)&&f.push(i,o,c)}this.setIndex(f),this.setAttribute(`position`,new Y(p,3)),this.setAttribute(`normal`,new Y(m,3)),this.setAttribute(`uv`,new Y(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}},wd=class e extends ho{constructor(e=1,t=.4,n=12,r=48,i=Math.PI*2){super(),this.type=`TorusGeometry`,this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:r,arc:i},n=Math.floor(n),r=Math.floor(r);let a=[],o=[],s=[],c=[],l=new K,u=new K,d=new K;for(let a=0;a<=n;a++)for(let f=0;f<=r;f++){let p=f/r*i,m=a/n*Math.PI*2;u.x=(e+t*Math.cos(m))*Math.cos(p),u.y=(e+t*Math.cos(m))*Math.sin(p),u.z=t*Math.sin(m),o.push(u.x,u.y,u.z),l.x=e*Math.cos(p),l.y=e*Math.sin(p),d.subVectors(u,l).normalize(),s.push(d.x,d.y,d.z),c.push(f/r),c.push(a/n)}for(let e=1;e<=n;e++)for(let t=1;t<=r;t++){let n=(r+1)*e+t-1,i=(r+1)*(e-1)+t-1,o=(r+1)*(e-1)+t,s=(r+1)*e+t;a.push(n,i,s),a.push(i,o,s)}this.setIndex(a),this.setAttribute(`position`,new Y(o,3)),this.setAttribute(`normal`,new Y(s,3)),this.setAttribute(`uv`,new Y(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc)}},Td=class e extends ho{constructor(e=new iu(new K(-1,-1,0),new K(-1,1,0),new K(1,1,0)),t=64,n=1,r=8,i=!1){super(),this.type=`TubeGeometry`,this.parameters={path:e,tubularSegments:t,radius:n,radialSegments:r,closed:i};let a=e.computeFrenetFrames(t,i);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;let o=new K,s=new K,c=new U,l=new K,u=[],d=[],f=[],p=[];(function(){for(let e=0;e<t;e++)m(e);m(i===!1?t:0),function(){for(let e=0;e<=t;e++)for(let n=0;n<=r;n++)c.x=e/t,c.y=n/r,f.push(c.x,c.y)}(),function(){for(let e=1;e<=t;e++)for(let t=1;t<=r;t++){let n=(r+1)*(e-1)+(t-1),i=(r+1)*e+(t-1),a=(r+1)*e+t,o=(r+1)*(e-1)+t;p.push(n,i,o),p.push(i,a,o)}}()})(),this.setIndex(p),this.setAttribute(`position`,new Y(u,3)),this.setAttribute(`normal`,new Y(d,3)),this.setAttribute(`uv`,new Y(f,2));function m(i){l=e.getPointAt(i/t,l);let c=a.normals[i],f=a.binormals[i];for(let e=0;e<=r;e++){let t=e/r*Math.PI*2,i=Math.sin(t),a=-Math.cos(t);s.x=a*c.x+i*f.x,s.y=a*c.y+i*f.y,s.z=a*c.z+i*f.z,s.normalize(),d.push(s.x,s.y,s.z),o.x=l.x+n*s.x,o.y=l.y+n*s.y,o.z=l.z+n*s.z,u.push(o.x,o.y,o.z)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return e.path=this.parameters.path.toJSON(),e}static fromJSON(t){return new e(new ou[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}},Ed=class extends ls{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type=`RawShaderMaterial`}},ef=class extends eo{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type=`MeshStandardMaterial`,this.defines={STANDARD:``},this.color=new J(0xffffff),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new J(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new U(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new gi,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:``},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},tf=class extends eo{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type=`MeshDepthMaterial`,this.depthPacking=gt,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},nf=class extends eo{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type=`MeshDistanceMaterial`,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function rf(e,t,n){return!e||!n&&e.constructor===t?e:typeof t.BYTES_PER_ELEMENT==`number`?new t(e):Array.prototype.slice.call(e)}var af=class{constructor(e,t,n,r){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=r===void 0?new t.constructor(n):r,this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,r=t[n],i=t[n-1];e:{t:{let a;n:{r:if(!(e<r)){for(let a=n+2;;){if(r===void 0){if(e<i)break r;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(i=r,r=t[++n],e<r)break t}a=t.length;break n}if(!(e>=i)){let o=t[1];e<o&&(n=2,i=o);for(let a=n-2;;){if(i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===a)break;if(r=i,i=t[--n-1],e>=i)break t}a=n,n=0;break n}break e}for(;n<a;){let r=n+a>>>1;e<t[r]?a=r:n=r+1}if(r=t[n],(i=t[n-1])===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,i,r)}return this.interpolate_(n,i,e,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,r=this.valueSize,i=e*r;for(let e=0;e!==r;++e)t[e]=n[i+e];return t}interpolate_(){throw Error(`call to abstract method`)}intervalChanged_(){}},of=class extends af{constructor(e,t,n,r){super(e,t,n,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:pt,endingEnd:pt}}intervalChanged_(e,t,n){let r=this.parameterPositions,i=e-2,a=e+1,o=r[i],s=r[a];if(o===void 0)switch(this.getSettings_().endingStart){case mt:i=e,o=2*t-n;break;case ht:i=r.length-2,o=t+r[i]-r[i+1];break;default:i=e,o=n}if(s===void 0)switch(this.getSettings_().endingEnd){case mt:a=e,s=2*n-t;break;case ht:a=1,s=n+r[1]-r[0];break;default:a=e-1,s=t}let c=(n-t)*.5,l=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(s-n),this._offsetPrev=i*l,this._offsetNext=a*l}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(n-t)/(r-t),m=p*p,h=m*p,g=-d*h+2*d*m-d*p,_=(1+d)*h+(-1.5-2*d)*m+(-.5+d)*p+1,v=(-1-f)*h+(1.5+f)*m+.5*p,y=f*h-f*m;for(let e=0;e!==o;++e)i[e]=g*a[l+e]+_*a[c+e]+v*a[s+e]+y*a[u+e];return i}},sf=class extends af{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=(n-t)/(r-t),u=1-l;for(let e=0;e!==o;++e)i[e]=a[c+e]*u+a[s+e]*l;return i}},cf=class extends af{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e){return this.copySampleValue_(e-1)}},lf=class{constructor(e,t,n,r){if(e===void 0)throw Error(`THREE.KeyframeTrack: track name is undefined`);if(t===void 0||t.length===0)throw Error(`THREE.KeyframeTrack: no keyframes in track named `+e);this.name=e,this.times=rf(t,this.TimeBufferType),this.values=rf(n,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:rf(e.times,Array),values:rf(e.values,Array)};let t=e.getInterpolation();t!==e.DefaultInterpolation&&(n.interpolation=t)}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new cf(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new sf(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new of(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case ut:t=this.InterpolantFactoryMethodDiscrete;break;case dt:t=this.InterpolantFactoryMethodLinear;break;case ft:t=this.InterpolantFactoryMethodSmooth}if(t===void 0){let t=`unsupported interpolation for `+this.ValueTypeName+` keyframe track named `+this.name;if(this.createInterpolant===void 0){if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw Error(t)}return console.warn(`THREE.KeyframeTrack:`,t),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return ut;case this.InterpolantFactoryMethodLinear:return dt;case this.InterpolantFactoryMethodSmooth:return ft}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]*=e}return this}trim(e,t){let n=this.times,r=n.length,i=0,a=r-1;for(;i!==r&&n[i]<e;)++i;for(;a!==-1&&n[a]>t;)--a;if(++a,i!==0||a!==r){i>=a&&(a=Math.max(a,1),i=a-1);let e=this.getValueSize();this.times=n.slice(i,a),this.values=this.values.slice(i*e,a*e)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(console.error(`THREE.KeyframeTrack: Invalid value size in track.`,this),e=!1);let n=this.times,r=this.values,i=n.length;i===0&&(console.error(`THREE.KeyframeTrack: Track is empty.`,this),e=!1);let a=null;for(let t=0;t!==i;t++){let r=n[t];if(typeof r==`number`&&isNaN(r)){console.error(`THREE.KeyframeTrack: Time is not a valid number.`,this,t,r),e=!1;break}if(a!==null&&a>r){console.error(`THREE.KeyframeTrack: Out of order keys.`,this,t,r,a),e=!1;break}a=r}if(r!==void 0&&ArrayBuffer.isView(r)&&!(r instanceof DataView))for(let t=0,n=r.length;t!==n;++t){let n=r[t];if(isNaN(n)){console.error(`THREE.KeyframeTrack: Value is not a valid number.`,this,t,n),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),r=this.getInterpolation()===ft,i=e.length-1,a=1;for(let o=1;o<i;++o){let i=!1,s=e[o];if(s!==e[o+1]&&(o!==1||s!==e[0])){if(r)i=!0;else{let e=o*n,r=e-n,a=e+n;for(let o=0;o!==n;++o){let n=t[e+o];if(n!==t[r+o]||n!==t[a+o]){i=!0;break}}}}if(i){if(o!==a){e[a]=e[o];let r=o*n,i=a*n;for(let e=0;e!==n;++e)t[i+e]=t[r+e]}++a}}if(i>0){e[a]=e[i];for(let e=i*n,r=a*n,o=0;o!==n;++o)t[r+o]=t[e+o];++a}return a===e.length?(this.times=e,this.values=t):(this.times=e.slice(0,a),this.values=t.slice(0,a*n)),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=new this.constructor(this.name,e,t);return n.createInterpolant=this.createInterpolant,n}};lf.prototype.TimeBufferType=Float32Array,lf.prototype.ValueBufferType=Float32Array,lf.prototype.DefaultInterpolation=dt;var uf=class extends lf{constructor(e,t,n){super(e,t,n)}};uf.prototype.ValueTypeName=`bool`,uf.prototype.ValueBufferType=Array,uf.prototype.DefaultInterpolation=ut,uf.prototype.InterpolantFactoryMethodLinear=void 0,uf.prototype.InterpolantFactoryMethodSmooth=void 0;var df=class extends lf{};df.prototype.ValueTypeName=`color`;var ff=class extends lf{};ff.prototype.ValueTypeName=`number`;var pf=class extends af{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=(n-t)/(r-t),c=e*o;for(let e=c+o;c!==e;c+=4)ir.slerpFlat(i,0,a,c-o,a,c,s);return i}},mf=class extends lf{InterpolantFactoryMethodLinear(e){return new pf(this.times,this.values,this.getValueSize(),e)}};mf.prototype.ValueTypeName=`quaternion`,mf.prototype.InterpolantFactoryMethodSmooth=void 0;var hf=class extends lf{constructor(e,t,n){super(e,t,n)}};hf.prototype.ValueTypeName=`string`,hf.prototype.ValueBufferType=Array,hf.prototype.DefaultInterpolation=ut,hf.prototype.InterpolantFactoryMethodLinear=void 0,hf.prototype.InterpolantFactoryMethodSmooth=void 0;var gf=class extends lf{};gf.prototype.ValueTypeName=`vector`;var _f=class extends oa{constructor(e,t=1){super(),this.isLight=!0,this.type=`Light`,this.color=new J(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(t.object.target=this.target.uuid),t}},vf=class extends _f{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type=`HemisphereLight`,this.position.copy(oa.DEFAULT_UP),this.updateMatrix(),this.groundColor=new J(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}},yf=new q,bf=new K,xf=new K,Sf=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new U(512,512),this.map=null,this.mapPass=null,this.matrix=new q,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new rl,this._frameExtents=new U(1,1),this._viewportCount=1,this._viewports=[new En(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera,n=this.matrix;bf.setFromMatrixPosition(e.matrixWorld),t.position.copy(bf),xf.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(xf),t.updateMatrixWorld(),yf.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(yf),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(yf)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return this.intensity!==1&&(e.intensity=this.intensity),this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},Cf=class extends us{constructor(e=-1,t=1,n=1,r=-1,i=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type=`OrthographicCamera`,this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=r,this.near=i,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,r,i,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,r=(this.top+this.bottom)/2,i=n-e,a=n+e,o=r+t,s=r-t;if(this.view!==null&&this.view.enabled){let e=(this.right-this.left)/this.view.fullWidth/this.zoom,t=(this.top-this.bottom)/this.view.fullHeight/this.zoom;i+=e*this.view.offsetX,a=i+e*this.view.width,o-=t*this.view.offsetY,s=o-t*this.view.height}this.projectionMatrix.makeOrthographic(i,a,o,s,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},wf=class extends Sf{constructor(){super(new Cf(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Tf=class extends _f{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type=`DirectionalLight`,this.position.copy(oa.DEFAULT_UP),this.updateMatrix(),this.target=new oa,this.shadow=new wf}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}},Ef=class extends ms{constructor(e=[]){super(),this.isArrayCamera=!0,this.cameras=e}},ep=class{constructor(e=!0){this.autoStart=e,this.startTime=0,this.oldTime=0,this.elapsedTime=0,this.running=!1}start(){this.startTime=tp(),this.oldTime=this.startTime,this.elapsedTime=0,this.running=!0}stop(){this.getElapsedTime(),this.running=!1,this.autoStart=!1}getElapsedTime(){return this.getDelta(),this.elapsedTime}getDelta(){let e=0;if(this.autoStart&&!this.running)return this.start(),0;if(this.running){let t=tp();e=(t-this.oldTime)/1e3,this.oldTime=t,this.elapsedTime+=e}return e}};function tp(){return performance.now()}var np=RegExp(`[\\[\\]\\.:\\/]`,`g`),rp=`[^\\[\\]\\.:\\/]`,ip=`((?:WC+[\\/:])*)`.replace(`WC`,rp),ap=`(?:\\.(WC+)(?:\\[(.+)\\])?)?`.replace(`WC`,rp),op=`\\.(WC+)(?:\\[(.+)\\])?`.replace(`WC`,rp),sp=RegExp(`^`+ip+`([^\\[\\]:\\/]+)?`+ap+op+`$`),cp=[`material`,`materials`,`bones`,`map`],lp=class{constructor(e,t,n){let r=n||up.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,r)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,r=this._bindings[n];r!==void 0&&r.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let r=this._targetGroup.nCachedObjects_,i=n.length;r!==i;++r)n[r].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},up=class e{constructor(t,n,r){this.path=n,this.parsedPath=r||e.parseTrackName(n),this.node=e.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,n,r){return t&&t.isAnimationObjectGroup?new e.Composite(t,n,r):new e(t,n,r)}static sanitizeNodeName(e){return e.replace(/\s/g,`_`).replace(np,``)}static parseTrackName(e){let t=sp.exec(e);if(t===null)throw Error(`PropertyBinding: Cannot parse trackName: `+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},r=n.nodeName&&n.nodeName.lastIndexOf(`.`);if(r!==void 0&&r!==-1){let e=n.nodeName.substring(r+1);cp.indexOf(e)!==-1&&(n.nodeName=n.nodeName.substring(0,r),n.objectName=e)}if(n.propertyName===null||n.propertyName.length===0)throw Error(`PropertyBinding: can not parse propertyName from trackName: `+e);return n}static findNode(e,t){if(t===void 0||t===``||t===`.`||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(e){for(let r=0;r<e.length;r++){let i=e[r];if(i.name===t||i.uuid===t)return i;let a=n(i.children);if(a)return a}return null},r=n(e.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)e[t++]=n[r]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let t=this.node,n=this.parsedPath,r=n.objectName,i=n.propertyName,a=n.propertyIndex;if(t||(t=e.findNode(this.rootNode,n.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){console.warn(`THREE.PropertyBinding: No target node found for track: `+this.path+`.`);return}if(r){let e=n.objectIndex;switch(r){case`materials`:if(!t.material){console.error(`THREE.PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.materials){console.error(`THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.`,this);return}t=t.material.materials;break;case`bones`:if(!t.skeleton){console.error(`THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.`,this);return}t=t.skeleton.bones;for(let n=0;n<t.length;n++)if(t[n].name===e){e=n;break}break;case`map`:if(`map`in t){t=t.map;break}if(!t.material){console.error(`THREE.PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.map){console.error(`THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.`,this);return}t=t.material.map;break;default:if(t[r]===void 0){console.error(`THREE.PropertyBinding: Can not bind to objectName of node undefined.`,this);return}t=t[r]}if(e!==void 0){if(t[e]===void 0){console.error(`THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.`,this,t);return}t=t[e]}}let o=t[i];if(o===void 0){let e=n.nodeName;console.error(`THREE.PropertyBinding: Trying to update property for track: `+e+`.`+i+` but it wasn't found.`,t);return}let s=this.Versioning.None;this.targetObject=t,t.needsUpdate===void 0?t.matrixWorldNeedsUpdate!==void 0&&(s=this.Versioning.MatrixWorldNeedsUpdate):s=this.Versioning.NeedsUpdate;let c=this.BindingType.Direct;if(a!==void 0){if(i===`morphTargetInfluences`){if(!t.geometry){console.error(`THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.`,this);return}if(!t.geometry.morphAttributes){console.error(`THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.`,this);return}t.morphTargetDictionary[a]!==void 0&&(a=t.morphTargetDictionary[a])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=a}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][s]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};function dp(e,t,n,r){let i=function(e){switch(e){case S:case C:return{byteLength:1,components:1};case T:case w:case k:return{byteLength:2,components:1};case A:case j:return{byteLength:2,components:4};case D:case E:case O:return{byteLength:4,components:1};case M:return{byteLength:4,components:3}}throw Error(`Unknown texture type ${e}.`)}(r);switch(n){case N:case ne:return e*t;case re:return e*t*2;case I:case ae:return e*t/i.components*i.byteLength;case oe:case se:return e*t*2/i.components*i.byteLength;case te:return e*t*3/i.components*i.byteLength;case P:case ce:return e*t*4/i.components*i.byteLength;case le:case ue:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case de:case fe:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case me:case he:return Math.max(e,16)*Math.max(t,8)/4;case pe:case L:return Math.max(e,8)*Math.max(t,8)/2;case ge:case _e:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case R:case ve:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case z:return Math.floor((e+4)/5)*Math.floor((t+3)/4)*16;case B:return Math.floor((e+4)/5)*Math.floor((t+4)/5)*16;case ye:return Math.floor((e+5)/6)*Math.floor((t+4)/5)*16;case be:return Math.floor((e+5)/6)*Math.floor((t+5)/6)*16;case xe:return Math.floor((e+7)/8)*Math.floor((t+4)/5)*16;case Se:return Math.floor((e+7)/8)*Math.floor((t+5)/6)*16;case Ce:return Math.floor((e+7)/8)*Math.floor((t+7)/8)*16;case we:return Math.floor((e+9)/10)*Math.floor((t+4)/5)*16;case Te:return Math.floor((e+9)/10)*Math.floor((t+5)/6)*16;case Ee:return Math.floor((e+9)/10)*Math.floor((t+7)/8)*16;case et:return Math.floor((e+9)/10)*Math.floor((t+9)/10)*16;case tt:return Math.floor((e+11)/12)*Math.floor((t+9)/10)*16;case nt:return Math.floor((e+11)/12)*Math.floor((t+11)/12)*16;case rt:case it:case at:return Math.ceil(e/4)*Math.ceil(t/4)*16;case ot:case st:return Math.ceil(e/4)*Math.ceil(t/4)*8;case ct:case lt:return Math.ceil(e/4)*Math.ceil(t/4)*16}throw Error(`Unable to determine texture byte length for ${n} format.`)}up.Composite=lp,up.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3},up.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2},up.prototype.GetterByBindingType=[up.prototype._getValue_direct,up.prototype._getValue_array,up.prototype._getValue_arrayElement,up.prototype._getValue_toArray],up.prototype.SetterByBindingTypeAndVersioning=[[up.prototype._setValue_direct,up.prototype._setValue_direct_setNeedsUpdate,up.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[up.prototype._setValue_array,up.prototype._setValue_array_setNeedsUpdate,up.prototype._setValue_array_setMatrixWorldNeedsUpdate],[up.prototype._setValue_arrayElement,up.prototype._setValue_arrayElement_setNeedsUpdate,up.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[up.prototype._setValue_fromArray,up.prototype._setValue_fromArray_setNeedsUpdate,up.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]],typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`register`,{detail:{revision:`171`}})),typeof window<`u`&&(window.__THREE__?console.warn(`WARNING: Multiple instances of Three.js being imported.`):window.__THREE__=`171`);function fp(){let e=null,t=!1,n=null,r=null;function i(t,a){n(t,a),r=e.requestAnimationFrame(i)}return{start:function(){t!==!0&&n!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function pp(e){let t=new WeakMap;return{get:function(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)},remove:function(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))},update:function(n,r){if(n.isInterleavedBufferAttribute&&(n=n.data),n.isGLBufferAttribute){let e=t.get(n);(!e||e.version<n.version)&&t.set(n,{buffer:n.buffer,type:n.type,bytesPerElement:n.elementSize,version:n.version});return}let i=t.get(n);if(i===void 0)t.set(n,function(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer(),s;if(e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback(),r instanceof Float32Array)s=e.FLOAT;else if(r instanceof Uint16Array)s=t.isFloat16BufferAttribute?e.HALF_FLOAT:e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}(n,r));else if(i.version<n.version){if(i.size!==n.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);(function(t,n,r){let i=n.array,a=n.updateRanges;if(e.bindBuffer(r,t),a.length===0)e.bufferSubData(r,0,i);else{a.sort((e,t)=>e.start-t.start);let t=0;for(let e=1;e<a.length;e++){let n=a[t],r=a[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,a[t]=r)}a.length=t+1;for(let t=0,n=a.length;t<n;t++){let n=a[t];e.bufferSubData(r,n.start*i.BYTES_PER_ELEMENT,i,n.start,n.count)}n.clearUpdateRanges()}n.onUploadCallback()})(i.buffer,n,r),i.version=n.version}}}}var X={alphahash_fragment:`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,alphahash_pars_fragment:`#ifdef USE_ALPHAHASH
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
#endif`,alphamap_fragment:`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,alphamap_pars_fragment:`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,alphatest_fragment:`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,alphatest_pars_fragment:`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,aomap_fragment:`#ifdef USE_AOMAP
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
#endif`,aomap_pars_fragment:`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,batching_pars_vertex:`#ifdef USE_BATCHING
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
#endif`,batching_vertex:`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,begin_vertex:`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,beginnormal_vertex:`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,bsdfs:`float G_BlinnPhong_Implicit( ) {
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
} // validated`,iridescence_fragment:`#ifdef USE_IRIDESCENCE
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
#endif`,bumpmap_pars_fragment:`#ifdef USE_BUMPMAP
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
#endif`,clipping_planes_fragment:`#if NUM_CLIPPING_PLANES > 0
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
#endif`,clipping_planes_pars_fragment:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,clipping_planes_pars_vertex:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,clipping_planes_vertex:`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,color_fragment:`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,color_pars_fragment:`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,color_pars_vertex:`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,color_vertex:`#if defined( USE_COLOR_ALPHA )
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
#endif`,common:`#define PI 3.141592653589793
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
} // validated`,cube_uv_reflection_fragment:`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,defaultnormal_vertex:`vec3 transformedNormal = objectNormal;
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
#endif`,displacementmap_pars_vertex:`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,displacementmap_vertex:`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,emissivemap_fragment:`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,emissivemap_pars_fragment:`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,colorspace_fragment:`gl_FragColor = linearToOutputTexel( gl_FragColor );`,colorspace_pars_fragment:`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,envmap_fragment:`#ifdef USE_ENVMAP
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
#endif`,envmap_common_pars_fragment:`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,envmap_pars_fragment:`#ifdef USE_ENVMAP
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
#endif`,envmap_pars_vertex:`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,envmap_physical_pars_fragment:`#ifdef USE_ENVMAP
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
#endif`,envmap_vertex:`#ifdef USE_ENVMAP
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
#endif`,fog_vertex:`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,fog_pars_vertex:`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,fog_fragment:`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,fog_pars_fragment:`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gradientmap_pars_fragment:`#ifdef USE_GRADIENTMAP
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
}`,lightmap_pars_fragment:`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,lights_lambert_fragment:`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,lights_lambert_pars_fragment:`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,lights_pars_begin:`uniform bool receiveShadow;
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
#endif`,lights_toon_fragment:`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,lights_toon_pars_fragment:`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,lights_phong_fragment:`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,lights_phong_pars_fragment:`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,lights_physical_fragment:`PhysicalMaterial material;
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
#endif`,lights_physical_pars_fragment:`struct PhysicalMaterial {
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
}`,lights_fragment_begin:`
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
#endif`,lights_fragment_maps:`#if defined( RE_IndirectDiffuse )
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
#endif`,lights_fragment_end:`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,logdepthbuf_fragment:`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,logdepthbuf_pars_fragment:`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_pars_vertex:`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_vertex:`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,map_fragment:`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,map_pars_fragment:`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,map_particle_fragment:`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,map_particle_pars_fragment:`#if defined( USE_POINTS_UV )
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
#endif`,metalnessmap_fragment:`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,metalnessmap_pars_fragment:`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,morphinstance_vertex:`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,morphcolor_vertex:`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,morphnormal_vertex:`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,morphtarget_pars_vertex:`#ifdef USE_MORPHTARGETS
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
#endif`,morphtarget_vertex:`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,normal_fragment_begin:`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,normal_fragment_maps:`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,normal_pars_fragment:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_pars_vertex:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_vertex:`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,normalmap_pars_fragment:`#ifdef USE_NORMALMAP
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
#endif`,clearcoat_normal_fragment_begin:`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,clearcoat_normal_fragment_maps:`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,clearcoat_pars_fragment:`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,iridescence_pars_fragment:`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,opaque_fragment:`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,packing:`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,premultiplied_alpha_fragment:`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,project_vertex:`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,dithering_fragment:`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,dithering_pars_fragment:`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,roughnessmap_fragment:`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,roughnessmap_pars_fragment:`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,shadowmap_pars_fragment:`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,shadowmap_pars_vertex:`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,shadowmap_vertex:`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,shadowmask_pars_fragment:`float getShadowMask() {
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
}`,skinbase_vertex:`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,skinning_pars_vertex:`#ifdef USE_SKINNING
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
#endif`,skinning_vertex:`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,skinnormal_vertex:`#ifdef USE_SKINNING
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
#endif`,specularmap_fragment:`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,specularmap_pars_fragment:`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,tonemapping_fragment:`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tonemapping_pars_fragment:`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,transmission_fragment:`#ifdef USE_TRANSMISSION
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
#endif`,transmission_pars_fragment:`#ifdef USE_TRANSMISSION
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
#endif`,uv_pars_fragment:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,uv_pars_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,uv_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,worldpos_vertex:`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,background_vert:`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,background_frag:`uniform sampler2D t2D;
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
}`,backgroundCube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,backgroundCube_frag:`#ifdef ENVMAP_TYPE_CUBE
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
}`,cube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cube_frag:`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,depth_vert:`#include <common>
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
}`,depth_frag:`#if DEPTH_PACKING == 3200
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
}`,distanceRGBA_vert:`#define DISTANCE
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
}`,distanceRGBA_frag:`#define DISTANCE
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
}`,equirect_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,equirect_frag:`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,linedashed_vert:`uniform float scale;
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
}`,linedashed_frag:`uniform vec3 diffuse;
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
}`,meshbasic_vert:`#include <common>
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
}`,meshbasic_frag:`uniform vec3 diffuse;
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
}`,meshlambert_vert:`#define LAMBERT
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
}`,meshlambert_frag:`#define LAMBERT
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
}`,meshmatcap_vert:`#define MATCAP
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
}`,meshmatcap_frag:`#define MATCAP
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
}`,meshnormal_vert:`#define NORMAL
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
}`,meshnormal_frag:`#define NORMAL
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
}`,meshphong_vert:`#define PHONG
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
}`,meshphong_frag:`#define PHONG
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
}`,meshphysical_vert:`#define STANDARD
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
}`,meshphysical_frag:`#define STANDARD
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
}`,meshtoon_vert:`#define TOON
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
}`,meshtoon_frag:`#define TOON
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
}`,points_vert:`uniform float size;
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
}`,points_frag:`uniform vec3 diffuse;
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
}`,shadow_vert:`#include <common>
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
}`,shadow_frag:`uniform vec3 color;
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
}`,sprite_vert:`uniform float rotation;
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
}`,sprite_frag:`uniform vec3 diffuse;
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
}`},Z={common:{diffuse:{value:new J(0xffffff)},opacity:{value:1},map:{value:null},mapTransform:{value:new W},alphaMap:{value:null},alphaMapTransform:{value:new W},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new W}},envmap:{envMap:{value:null},envMapRotation:{value:new W},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new W}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new W}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new W},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new W},normalScale:{value:new U(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new W},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new W}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new W}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new W}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new J(0xffffff)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new J(0xffffff)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new W},alphaTest:{value:0},uvTransform:{value:new W}},sprite:{diffuse:{value:new J(0xffffff)},opacity:{value:1},center:{value:new U(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new W},alphaMap:{value:null},alphaMapTransform:{value:new W},alphaTest:{value:0}}},mp={basic:{uniforms:is([Z.common,Z.specularmap,Z.envmap,Z.aomap,Z.lightmap,Z.fog]),vertexShader:X.meshbasic_vert,fragmentShader:X.meshbasic_frag},lambert:{uniforms:is([Z.common,Z.specularmap,Z.envmap,Z.aomap,Z.lightmap,Z.emissivemap,Z.bumpmap,Z.normalmap,Z.displacementmap,Z.fog,Z.lights,{emissive:{value:new J(0)}}]),vertexShader:X.meshlambert_vert,fragmentShader:X.meshlambert_frag},phong:{uniforms:is([Z.common,Z.specularmap,Z.envmap,Z.aomap,Z.lightmap,Z.emissivemap,Z.bumpmap,Z.normalmap,Z.displacementmap,Z.fog,Z.lights,{emissive:{value:new J(0)},specular:{value:new J(1118481)},shininess:{value:30}}]),vertexShader:X.meshphong_vert,fragmentShader:X.meshphong_frag},standard:{uniforms:is([Z.common,Z.envmap,Z.aomap,Z.lightmap,Z.emissivemap,Z.bumpmap,Z.normalmap,Z.displacementmap,Z.roughnessmap,Z.metalnessmap,Z.fog,Z.lights,{emissive:{value:new J(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:X.meshphysical_vert,fragmentShader:X.meshphysical_frag},toon:{uniforms:is([Z.common,Z.aomap,Z.lightmap,Z.emissivemap,Z.bumpmap,Z.normalmap,Z.displacementmap,Z.gradientmap,Z.fog,Z.lights,{emissive:{value:new J(0)}}]),vertexShader:X.meshtoon_vert,fragmentShader:X.meshtoon_frag},matcap:{uniforms:is([Z.common,Z.bumpmap,Z.normalmap,Z.displacementmap,Z.fog,{matcap:{value:null}}]),vertexShader:X.meshmatcap_vert,fragmentShader:X.meshmatcap_frag},points:{uniforms:is([Z.points,Z.fog]),vertexShader:X.points_vert,fragmentShader:X.points_frag},dashed:{uniforms:is([Z.common,Z.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:X.linedashed_vert,fragmentShader:X.linedashed_frag},depth:{uniforms:is([Z.common,Z.displacementmap]),vertexShader:X.depth_vert,fragmentShader:X.depth_frag},normal:{uniforms:is([Z.common,Z.bumpmap,Z.normalmap,Z.displacementmap,{opacity:{value:1}}]),vertexShader:X.meshnormal_vert,fragmentShader:X.meshnormal_frag},sprite:{uniforms:is([Z.sprite,Z.fog]),vertexShader:X.sprite_vert,fragmentShader:X.sprite_frag},background:{uniforms:{uvTransform:{value:new W},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:X.background_vert,fragmentShader:X.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new W}},vertexShader:X.backgroundCube_vert,fragmentShader:X.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:X.cube_vert,fragmentShader:X.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:X.equirect_vert,fragmentShader:X.equirect_frag},distanceRGBA:{uniforms:is([Z.common,Z.displacementmap,{referencePosition:{value:new K},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:X.distanceRGBA_vert,fragmentShader:X.distanceRGBA_frag},shadow:{uniforms:is([Z.lights,Z.fog,{color:{value:new J(0)},opacity:{value:1}}]),vertexShader:X.shadow_vert,fragmentShader:X.shadow_frag}};mp.physical={uniforms:is([mp.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new W},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new W},clearcoatNormalScale:{value:new U(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new W},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new W},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new W},sheen:{value:0},sheenColor:{value:new J(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new W},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new W},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new W},transmissionSamplerSize:{value:new U},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new W},attenuationDistance:{value:0},attenuationColor:{value:new J(0)},specularColor:{value:new J(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new W},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new W},anisotropyVector:{value:new U},anisotropyMap:{value:null},anisotropyMapTransform:{value:new W}}]),vertexShader:X.meshphysical_vert,fragmentShader:X.meshphysical_frag};var hp={r:0,b:0,g:0},gp=new gi,_p=new q;function vp(e,t,n,r,i,a,o){let s=new J(0),c=a===!0?0:1,l,u,d=null,f=0,p=null;function m(e){let r=e.isScene===!0?e.background:null;return r&&r.isTexture&&(r=(e.backgroundBlurriness>0?n:t).get(r)),r}function h(t,n){t.getRGB(hp,as(e)),r.buffers.color.setClear(hp.r,hp.g,hp.b,n,o)}return{getClearColor:function(){return s},setClearColor:function(e,t=1){s.set(e),c=t,h(s,c)},getClearAlpha:function(){return c},setClearAlpha:function(e){c=e,h(s,c)},render:function(t){let n=!1,i=m(t);i===null?h(s,c):i&&i.isColor&&(h(i,1),n=!0);let a=e.xr.getEnvironmentBlendMode();a===`additive`?r.buffers.color.setClear(0,0,0,1,o):a===`alpha-blend`&&r.buffers.color.setClear(0,0,0,0,o),(e.autoClear||n)&&(r.buffers.depth.setTest(!0),r.buffers.depth.setMask(!0),r.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))},addToRenderList:function(t,n){let r=m(n);r&&(r.isCubeTexture||r.mapping===306)?(u===void 0&&(u=new es(new ns(1,1,1),new ls({name:`BackgroundCubeMaterial`,uniforms:rs(mp.backgroundCube.uniforms),vertexShader:mp.backgroundCube.vertexShader,fragmentShader:mp.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1})),u.geometry.deleteAttribute(`normal`),u.geometry.deleteAttribute(`uv`),u.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(u.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(u)),gp.copy(n.backgroundRotation),gp.x*=-1,gp.y*=-1,gp.z*=-1,r.isCubeTexture&&r.isRenderTargetTexture===!1&&(gp.y*=-1,gp.z*=-1),u.material.uniforms.envMap.value=r,u.material.uniforms.flipEnvMap.value=r.isCubeTexture&&r.isRenderTargetTexture===!1?-1:1,u.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,u.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,u.material.uniforms.backgroundRotation.value.setFromMatrix4(_p.makeRotationFromEuler(gp)),u.material.toneMapped=G.getTransfer(r.colorSpace)!==xt,(d!==r||f!==r.version||p!==e.toneMapping)&&(u.material.needsUpdate=!0,d=r,f=r.version,p=e.toneMapping),u.layers.enableAll(),t.unshift(u,u.geometry,u.material,0,0,null)):r&&r.isTexture&&(l===void 0&&(l=new es(new xd(2,2),new ls({name:`BackgroundMaterial`,uniforms:rs(mp.background.uniforms),vertexShader:mp.background.vertexShader,fragmentShader:mp.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1})),l.geometry.deleteAttribute(`normal`),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(l)),l.material.uniforms.t2D.value=r,l.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,l.material.toneMapped=G.getTransfer(r.colorSpace)!==xt,r.matrixAutoUpdate===!0&&r.updateMatrix(),l.material.uniforms.uvTransform.value.copy(r.matrix),(d!==r||f!==r.version||p!==e.toneMapping)&&(l.material.needsUpdate=!0,d=r,f=r.version,p=e.toneMapping),l.layers.enableAll(),t.unshift(l,l.geometry,l.material,0,0,null))},dispose:function(){u!==void 0&&(u.geometry.dispose(),u.material.dispose()),l!==void 0&&(l.geometry.dispose(),l.material.dispose())}}}function yp(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=l(null),a=i,o=!1;function s(t){return e.bindVertexArray(t)}function c(t){return e.deleteVertexArray(t)}function l(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function u(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function d(e){f(e,0)}function f(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function p(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function m(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function h(){g(),o=!0,a!==i&&(a=i,s(a.object))}function g(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:function(n,i,c,h,g){let _=!1,v=function(t,n,i){let a=i.wireframe===!0,o=r[t.id];o===void 0&&(o={},r[t.id]=o);let s=o[n.id];s===void 0&&(s={},o[n.id]=s);let c=s[a];return c===void 0&&(c=l(e.createVertexArray()),s[a]=c),c}(h,c,i);a!==v&&(a=v,s(a.object)),(_=function(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}(n,h,c,g))&&function(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}(n,h,c,g),g!==null&&t.update(g,e.ELEMENT_ARRAY_BUFFER),(_||o)&&(o=!1,function(n,r,i,a){u();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,p=c.bytesPerElement,h=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.stride,g=s.offset;if(t.isInstancedInterleavedBuffer){for(let e=0;e<i.locationSize;e++)f(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)d(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)m(i.location+e,o/i.locationSize,u,r,c*p,(g+o/i.locationSize*e)*p,h)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)f(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)d(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)m(i.location+e,o/i.locationSize,u,r,o*p,o/i.locationSize*e*p,h)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}p()}(n,i,c,h),g!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(g).buffer))},reset:h,resetDefaultState:g,dispose:function(){h();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n)c(n[e].object),delete n[e];delete t[e]}delete r[e]}},releaseStatesOfGeometry:function(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n)c(n[e].object),delete n[e];delete t[e]}delete r[e.id]},releaseStatesOfProgram:function(e){for(let t in r){let n=r[t];if(n[e.id]===void 0)continue;let i=n[e.id];for(let e in i)c(i[e].object),delete i[e];delete n[e.id]}},initAttributes:u,enableAttribute:d,disableUnusedAttributes:p}}function bp(e,t,n){let r;function i(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))}this.setMode=function(e){r=e},this.render=function(t,i){e.drawArrays(r,t,i),n.update(i,r,1)},this.renderInstances=i,this.renderMultiDraw=function(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)},this.renderMultiDrawInstances=function(e,a,o,s){if(o===0)return;let c=t.get(`WEBGL_multi_draw`);if(c===null)for(let t=0;t<e.length;t++)i(e[t],a[t],s[t]);else{c.multiDrawArraysInstancedWEBGL(r,e,0,a,0,s,0,o);let t=0;for(let e=0;e<o;e++)t+=a[e]*s[e];n.update(t,r,1)}}}function xp(e,t,n,r){let i;function a(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let o=n.precision===void 0?`highp`:n.precision,s=a(o);s!==o&&(console.warn(`THREE.WebGLRenderer:`,o,`not supported, using`,s,`instead.`),o=s);let c=n.logarithmicDepthBuffer===!0,l=n.reverseDepthBuffer===!0&&t.has(`EXT_clip_control`),u=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),d=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),f=e.getParameter(e.MAX_TEXTURE_SIZE),p=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),m=e.getParameter(e.MAX_VERTEX_ATTRIBS),h=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),g=e.getParameter(e.MAX_VARYING_VECTORS),_=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),v=d>0,y=e.getParameter(e.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:function(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i},getMaxPrecision:a,textureFormatReadable:function(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)},textureTypeReadable:function(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE)&&n!==1015&&!i)},precision:o,logarithmicDepthBuffer:c,reverseDepthBuffer:l,maxTextures:u,maxVertexTextures:d,maxTextureSize:f,maxCubemapSize:p,maxAttributes:m,maxVertexUniforms:h,maxVaryings:g,maxFragmentUniforms:_,vertexTextures:v,maxSamples:y}}function Sp(e){let t=this,n=null,r=0,i=!1,a=!1,o=new el,s=new W,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,l(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=l(e,t,0)},this.setState=function(o,s,u){let d=o.clippingPlanes,f=o.clipIntersection,p=o.clipShadows,m=e.get(o);if(!i||d===null||d.length===0||a&&!p)a?l(null):(c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0);else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=l(d,s,t,u);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}function Cp(e){let t=new WeakMap;function n(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function r(e){let n=e.target;n.removeEventListener(`dispose`,r);let i=t.get(n);i!==void 0&&(t.delete(n),i.dispose())}return{get:function(i){if(i&&i.isTexture){let a=i.mapping;if(a===303||a===304){if(t.has(i))return n(t.get(i).texture,i.mapping);{let a=i.image;if(a&&a.height>0){let o=new ys(a.height);return o.fromEquirectangularTexture(e,i),t.set(i,o),i.addEventListener(`dispose`,r),n(o.texture,i.mapping)}return null}}}return i},dispose:function(){t=new WeakMap}}}var wp=4,Tp=[.125,.215,.35,.446,.526,.582],Ep=20,em=new Cf,tm=new J,nm=null,rm=0,im=0,am=!1,om=(1+Math.sqrt(5))/2,sm=1/om,cm=[new K(-om,sm,0),new K(om,sm,0),new K(-sm,0,om),new K(sm,0,om),new K(0,om,-sm),new K(0,om,sm),new K(-1,1,-1),new K(1,1,-1),new K(-1,1,1),new K(1,1,1)],lm=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,n=.1,r=100){nm=this._renderer.getRenderTarget(),rm=this._renderer.getActiveCubeFace(),im=this._renderer.getActiveMipmapLevel(),am=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);let i=this._allocateTargets();return i.depthBuffer=!0,this._sceneToCubeUV(e,n,r,i),t>0&&this._blur(i,0,0,t),this._applyPMREM(i),this._cleanup(i),i}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=pm(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=fm(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=2**this._lodMax}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(nm,rm,im),this._renderer.xr.enabled=am,e.scissorTest=!1,dm(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),nm=this._renderer.getRenderTarget(),rm=this._renderer.getActiveCubeFace(),im=this._renderer.getActiveMipmapLevel(),am=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:y,minFilter:y,generateMipmaps:!1,type:k,format:P,colorSpace:yt,depthBuffer:!1},r=um(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=um(e,t,n);let{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=function(e){let t=[],n=[],r=[],i=e,a=e-wp+1+Tp.length;for(let o=0;o<a;o++){let a=2**i;n.push(a);let s=1/a;o>e-wp?s=Tp[o-e+wp-1]:o===0&&(s=0),r.push(s);let c=1/(a-2),l=-c,u=1+c,d=[l,l,u,l,u,u,l,l,u,u,l,u],f=new Float32Array(108),p=new Float32Array(72),m=new Float32Array(36);for(let e=0;e<6;e++){let t=e%3*2/3-1,n=e>2?0:-1,r=[t,n,0,t+2/3,n,0,t+2/3,n+1,0,t,n,0,t+2/3,n+1,0,t,n+1,0];f.set(r,18*e),p.set(d,12*e);let i=[e,e,e,e,e,e];m.set(i,6*e)}let h=new ho;h.setAttribute(`position`,new io(f,3)),h.setAttribute(`uv`,new io(p,2)),h.setAttribute(`faceIndex`,new io(m,1)),t.push(h),i>wp&&i--}return{lodPlanes:t,sizeLods:n,sigmas:r}}(r)),this._blurMaterial=function(e,t,n){let r=new Float32Array(Ep),i=new K(0,1,0);return new ls({name:`SphericalGaussianBlur`,defines:{n:Ep,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/n,CUBEUV_MAX_MIP:`${e}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:r},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:i}},vertexShader:mm(),fragmentShader:`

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
		`,blending:0,depthTest:!1,depthWrite:!1})}(r,e,t)}return r}_compileMaterial(e){let t=new es(this._lodPlanes[0],e);this._renderer.compile(t,em)}_sceneToCubeUV(e,t,n,r){let i=new ms(90,1,t,n),a=[1,-1,1,1,1,1],o=[1,1,1,-1,-1,-1],s=this._renderer,c=s.autoClear,l=s.toneMapping;s.getClearColor(tm),s.toneMapping=0,s.autoClear=!1;let u=new to({name:`PMREM.Background`,side:1,depthWrite:!1,depthTest:!1}),d=new es(new ns,u),f=!1,p=e.background;p?p.isColor&&(u.color.copy(p),e.background=null,f=!0):(u.color.copy(tm),f=!0);for(let t=0;t<6;t++){let n=t%3;n===0?(i.up.set(0,a[t],0),i.lookAt(o[t],0,0)):n===1?(i.up.set(0,0,a[t]),i.lookAt(0,o[t],0)):(i.up.set(0,a[t],0),i.lookAt(0,0,o[t]));let c=this._cubeSize;dm(r,n*c,t>2?c:0,c,c),s.setRenderTarget(r),f&&s.render(d,i),s.render(e,i)}d.geometry.dispose(),d.material.dispose(),s.toneMapping=l,s.autoClear=c,e.background=p}_textureToCubeUV(e,t){let n=this._renderer,r=e.mapping===301||e.mapping===302;r?(this._cubemapMaterial===null&&(this._cubemapMaterial=pm()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=fm());let i=r?this._cubemapMaterial:this._equirectMaterial,a=new es(this._lodPlanes[0],i),o=i.uniforms;o.envMap.value=e;let s=this._cubeSize;dm(t,0,0,3*s,2*s),n.setRenderTarget(t),n.render(a,em)}_applyPMREM(e){let t=this._renderer,n=t.autoClear;t.autoClear=!1;let r=this._lodPlanes.length;for(let t=1;t<r;t++){let n=Math.sqrt(this._sigmas[t]*this._sigmas[t]-this._sigmas[t-1]*this._sigmas[t-1]),i=cm[(r-t-1)%cm.length];this._blur(e,t-1,t,n,i)}t.autoClear=n}_blur(e,t,n,r,i){let a=this._pingPongRenderTarget;this._halfBlur(e,a,t,n,r,`latitudinal`,i),this._halfBlur(a,e,n,n,r,`longitudinal`,i)}_halfBlur(e,t,n,r,i,a,o){let s=this._renderer,c=this._blurMaterial;a!==`latitudinal`&&a!==`longitudinal`&&console.error(`blur direction must be either latitudinal or longitudinal!`);let l=new es(this._lodPlanes[r],c),u=c.uniforms,d=this._sizeLods[n]-1,f=isFinite(i)?Math.PI/(2*d):2*Math.PI/39,p=i/f,m=isFinite(i)?1+Math.floor(3*p):Ep;m>Ep&&console.warn(`sigmaRadians, ${i}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${Ep}`);let h=[],g=0;for(let e=0;e<Ep;++e){let t=e/p,n=Math.exp(-t*t/2);h.push(n),e===0?g+=n:e<m&&(g+=2*n)}for(let e=0;e<h.length;e++)h[e]=h[e]/g;u.envMap.value=e.texture,u.samples.value=m,u.weights.value=h,u.latitudinal.value=a===`latitudinal`,o&&(u.poleAxis.value=o);let{_lodMax:_}=this;u.dTheta.value=f,u.mipInt.value=_-n;let v=this._sizeLods[r];dm(t,3*v*(r>_-wp?r-_+wp:0),4*(this._cubeSize-v),3*v,2*v),s.setRenderTarget(t),s.render(l,em)}};function um(e,t,n){let r=new tr(e,t,n);return r.texture.mapping=306,r.texture.name=`PMREM.cubeUv`,r.scissorTest=!0,r}function dm(e,t,n,r,i){e.viewport.set(t,n,r,i),e.scissor.set(t,n,r,i)}function fm(){return new ls({name:`EquirectangularToCubeUV`,uniforms:{envMap:{value:null}},vertexShader:mm(),fragmentShader:`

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
		`,blending:0,depthTest:!1,depthWrite:!1})}function pm(){return new ls({name:`CubemapToCubeUV`,uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:mm(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function mm(){return`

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
	`}function hm(e){let t=new WeakMap,n=null;function r(e){let n=e.target;n.removeEventListener(`dispose`,r);let i=t.get(n);i!==void 0&&(t.delete(n),i.dispose())}return{get:function(i){if(i&&i.isTexture){let a=i.mapping,o=a===303||a===304,s=a===301||a===302;if(o||s){let a=t.get(i),c=a===void 0?0:a.texture.pmremVersion;if(i.isRenderTargetTexture&&i.pmremVersion!==c)return n===null&&(n=new lm(e)),a=o?n.fromEquirectangular(i,a):n.fromCubemap(i,a),a.texture.pmremVersion=i.pmremVersion,t.set(i,a),a.texture;if(a!==void 0)return a.texture;{let c=i.image;return o&&c&&c.height>0||s&&c&&function(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}(c)?(n===null&&(n=new lm(e)),a=o?n.fromEquirectangular(i):n.fromCubemap(i),a.texture.pmremVersion=i.pmremVersion,t.set(i,a),i.addEventListener(`dispose`,r),a.texture):null}}}return i},dispose:function(){t=new WeakMap,n!==null&&(n.dispose(),n=null)}}}function gm(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r;switch(n){case`WEBGL_depth_texture`:r=e.getExtension(`WEBGL_depth_texture`)||e.getExtension(`MOZ_WEBGL_depth_texture`)||e.getExtension(`WEBKIT_WEBGL_depth_texture`);break;case`EXT_texture_filter_anisotropic`:r=e.getExtension(`EXT_texture_filter_anisotropic`)||e.getExtension(`MOZ_EXT_texture_filter_anisotropic`)||e.getExtension(`WEBKIT_EXT_texture_filter_anisotropic`);break;case`WEBGL_compressed_texture_s3tc`:r=e.getExtension(`WEBGL_compressed_texture_s3tc`)||e.getExtension(`MOZ_WEBGL_compressed_texture_s3tc`)||e.getExtension(`WEBKIT_WEBGL_compressed_texture_s3tc`);break;case`WEBGL_compressed_texture_pvrtc`:r=e.getExtension(`WEBGL_compressed_texture_pvrtc`)||e.getExtension(`WEBKIT_WEBGL_compressed_texture_pvrtc`);break;default:r=e.getExtension(n)}return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&mn(`THREE.WebGLRenderer: `+e+` extension not supported.`),t}}}function _m(e,t,n,r){let i={},a=new WeakMap;function o(e){let s=e.target;s.index!==null&&t.remove(s.index);for(let e in s.attributes)t.remove(s.attributes[e]);s.removeEventListener(`dispose`,o),delete i[s.id];let c=a.get(s);c&&(t.remove(c),a.delete(s)),r.releaseStatesOfGeometry(s),s.isInstancedBufferGeometry===!0&&delete s._maxInstanceCount,n.memory.geometries--}function s(e){let n=[],r=e.index,i=e.attributes.position,o=0;if(r!==null){let e=r.array;o=r.version;for(let t=0,r=e.length;t<r;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];n.push(r,i,i,a,a,r)}}else if(i!==void 0){let e=i.array;o=i.version;for(let t=0,r=e.length/3-1;t<r;t+=3){let e=t+0,r=t+1,i=t+2;n.push(e,r,r,i,i,e)}}else return;let s=new(dn(n)?oo:ao)(n,1);s.version=o;let c=a.get(e);c&&t.remove(c),a.set(e,s)}return{get:function(e,t){return i[t.id]===!0||(t.addEventListener(`dispose`,o),i[t.id]=!0,n.memory.geometries++),t},update:function(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER)},getWireframeAttribute:function(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&s(e)}else s(e);return a.get(e)}}}function vm(e,t,n){let r,i,a;function o(t,o,s){s!==0&&(e.drawElementsInstanced(r,o,i,t*a,s),n.update(o,r,s))}this.setMode=function(e){r=e},this.setIndex=function(e){i=e.type,a=e.bytesPerElement},this.render=function(t,o){e.drawElements(r,o,i,t*a),n.update(o,r,1)},this.renderInstances=o,this.renderMultiDraw=function(e,a,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,a,0,i,e,0,o);let s=0;for(let e=0;e<o;e++)s+=a[e];n.update(s,r,1)},this.renderMultiDrawInstances=function(e,s,c,l){if(c===0)return;let u=t.get(`WEBGL_multi_draw`);if(u===null)for(let t=0;t<e.length;t++)o(e[t]/a,s[t],l[t]);else{u.multiDrawElementsInstancedWEBGL(r,s,0,i,e,0,l,0,c);let t=0;for(let e=0;e<c;e++)t+=s[e]*l[e];n.update(t,r,1)}}}function ym(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};return{memory:t,render:n,programs:null,autoReset:!0,reset:function(){n.calls=0,n.triangles=0,n.points=0,n.lines=0},update:function(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:console.error(`THREE.WebGLInfo: Unknown draw mode:`,r)}}}}function bm(e,t,n){let r=new WeakMap,i=new En;return{update:function(a,o,s){let c=a.morphTargetInfluences,l=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=l===void 0?0:l.length,d=r.get(o);if(d===void 0||d.count!==u){d!==void 0&&d.texture.dispose();let e=o.morphAttributes.position!==void 0,n=o.morphAttributes.normal!==void 0,a=o.morphAttributes.color!==void 0,s=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],l=o.morphAttributes.color||[],f=0;e===!0&&(f=1),n===!0&&(f=2),a===!0&&(f=3);let p=o.attributes.position.count*f,m=1;p>t.maxTextureSize&&(m=Math.ceil(p/t.maxTextureSize),p=t.maxTextureSize);let h=new Float32Array(p*m*4*u),g=new nr(h,p,m,u);g.type=O,g.needsUpdate=!0;let _=f*4;for(let t=0;t<u;t++){let r=s[t],o=c[t],u=l[t],d=p*m*4*t;for(let t=0;t<r.count;t++){let s=t*_;e===!0&&(i.fromBufferAttribute(r,t),h[d+s+0]=i.x,h[d+s+1]=i.y,h[d+s+2]=i.z,h[d+s+3]=0),n===!0&&(i.fromBufferAttribute(o,t),h[d+s+4]=i.x,h[d+s+5]=i.y,h[d+s+6]=i.z,h[d+s+7]=0),a===!0&&(i.fromBufferAttribute(u,t),h[d+s+8]=i.x,h[d+s+9]=i.y,h[d+s+10]=i.z,h[d+s+11]=u.itemSize===4?i.w:1)}}function v(){g.dispose(),r.delete(o),o.removeEventListener(`dispose`,v)}d={count:u,texture:g,size:new U(p,m)},r.set(o,d),o.addEventListener(`dispose`,v)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)s.getUniforms().setValue(e,`morphTexture`,a.morphTexture,n);else{let t=0;for(let e=0;e<c.length;e++)t+=c[e];let n=o.morphTargetsRelative?1:1-t;s.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),s.getUniforms().setValue(e,`morphTargetInfluences`,c)}s.getUniforms().setValue(e,`morphTargetsTexture`,d.texture,n),s.getUniforms().setValue(e,`morphTargetsTextureSize`,d.size)}}}function xm(e,t,n,r){let i=new WeakMap;function a(e){let t=e.target;t.removeEventListener(`dispose`,a),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:function(o){let s=r.render.frame,c=o.geometry,l=t.get(o,c);if(i.get(l)!==s&&(t.update(l),i.set(l,s)),o.isInstancedMesh&&(o.hasEventListener(`dispose`,a)===!1&&o.addEventListener(`dispose`,a),i.get(o)!==s&&(n.update(o.instanceMatrix,e.ARRAY_BUFFER),o.instanceColor!==null&&n.update(o.instanceColor,e.ARRAY_BUFFER),i.set(o,s))),o.isSkinnedMesh){let e=o.skeleton;i.get(e)!==s&&(e.update(),i.set(e,s))}return l},dispose:function(){i=new WeakMap}}}var Sm=new Tn,Cm=new pl(1,1),wm=new nr,Tm=new n,Em=new vs,eh=[],th=[],nh=new Float32Array(16),rh=new Float32Array(9),ih=new Float32Array(4);function ah(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=eh[i];if(a===void 0&&(a=new Float32Array(i),eh[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function oh(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function sh(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function ch(e,t){let n=th[t];n===void 0&&(n=new Int32Array(t),th[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function lh(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function uh(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(oh(n,t))return;e.uniform2fv(this.addr,t),sh(n,t)}}function dh(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(oh(n,t))return;e.uniform3fv(this.addr,t),sh(n,t)}}function fh(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(oh(n,t))return;e.uniform4fv(this.addr,t),sh(n,t)}}function ph(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(oh(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),sh(n,t)}else{if(oh(n,r))return;ih.set(r),e.uniformMatrix2fv(this.addr,!1,ih),sh(n,r)}}function mh(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(oh(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),sh(n,t)}else{if(oh(n,r))return;rh.set(r),e.uniformMatrix3fv(this.addr,!1,rh),sh(n,r)}}function hh(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(oh(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),sh(n,t)}else{if(oh(n,r))return;nh.set(r),e.uniformMatrix4fv(this.addr,!1,nh),sh(n,r)}}function gh(e,t){let n=this.cache;n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function _h(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(oh(n,t))return;e.uniform2iv(this.addr,t),sh(n,t)}}function vh(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(oh(n,t))return;e.uniform3iv(this.addr,t),sh(n,t)}}function yh(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(oh(n,t))return;e.uniform4iv(this.addr,t),sh(n,t)}}function bh(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function xh(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(oh(n,t))return;e.uniform2uiv(this.addr,t),sh(n,t)}}function Sh(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(oh(n,t))return;e.uniform3uiv(this.addr,t),sh(n,t)}}function Ch(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(oh(n,t))return;e.uniform4uiv(this.addr,t),sh(n,t)}}function wh(e,t,n){let r=this.cache,i=n.allocateTextureUnit(),a;r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),this.type===e.SAMPLER_2D_SHADOW?(Cm.compareFunction=515,a=Cm):a=Sm,n.setTexture2D(t||a,i)}function Th(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||Tm,i)}function Eh(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTextureCube(t||Em,i)}function eg(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||wm,i)}function tg(e,t){e.uniform1fv(this.addr,t)}function ng(e,t){let n=ah(t,this.size,2);e.uniform2fv(this.addr,n)}function rg(e,t){let n=ah(t,this.size,3);e.uniform3fv(this.addr,n)}function ig(e,t){let n=ah(t,this.size,4);e.uniform4fv(this.addr,n)}function ag(e,t){let n=ah(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function og(e,t){let n=ah(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function sg(e,t){let n=ah(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function cg(e,t){e.uniform1iv(this.addr,t)}function lg(e,t){e.uniform2iv(this.addr,t)}function ug(e,t){e.uniform3iv(this.addr,t)}function dg(e,t){e.uniform4iv(this.addr,t)}function fg(e,t){e.uniform1uiv(this.addr,t)}function pg(e,t){e.uniform2uiv(this.addr,t)}function mg(e,t){e.uniform3uiv(this.addr,t)}function hg(e,t){e.uniform4uiv(this.addr,t)}function gg(e,t,n){let r=this.cache,i=t.length,a=ch(n,i);oh(r,a)||(e.uniform1iv(this.addr,a),sh(r,a));for(let e=0;e!==i;++e)n.setTexture2D(t[e]||Sm,a[e])}function _g(e,t,n){let r=this.cache,i=t.length,a=ch(n,i);oh(r,a)||(e.uniform1iv(this.addr,a),sh(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||Tm,a[e])}function vg(e,t,n){let r=this.cache,i=t.length,a=ch(n,i);oh(r,a)||(e.uniform1iv(this.addr,a),sh(r,a));for(let e=0;e!==i;++e)n.setTextureCube(t[e]||Em,a[e])}function yg(e,t,n){let r=this.cache,i=t.length,a=ch(n,i);oh(r,a)||(e.uniform1iv(this.addr,a),sh(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||wm,a[e])}var bg=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=function(e){switch(e){case 5126:return lh;case 35664:return uh;case 35665:return dh;case 35666:return fh;case 35674:return ph;case 35675:return mh;case 35676:return hh;case 5124:case 35670:return gh;case 35667:case 35671:return _h;case 35668:case 35672:return vh;case 35669:case 35673:return yh;case 5125:return bh;case 36294:return xh;case 36295:return Sh;case 36296:return Ch;case 35678:case 36198:case 36298:case 36306:case 35682:return wh;case 35679:case 36299:case 36307:return Th;case 35680:case 36300:case 36308:case 36293:return Eh;case 36289:case 36303:case 36311:case 36292:return eg}}(t.type)}},xg=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=function(e){switch(e){case 5126:return tg;case 35664:return ng;case 35665:return rg;case 35666:return ig;case 35674:return ag;case 35675:return og;case 35676:return sg;case 5124:case 35670:return cg;case 35667:case 35671:return lg;case 35668:case 35672:return ug;case 35669:case 35673:return dg;case 5125:return fg;case 36294:return pg;case 36295:return mg;case 36296:return hg;case 35678:case 36198:case 36298:case 36306:case 35682:return gg;case 35679:case 36299:case 36307:return _g;case 35680:case 36300:case 36308:case 36293:return vg;case 36289:case 36303:case 36311:case 36292:return yg}}(t.type)}},Sg=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},Cg=/(\w+)(\])?(\[|\.)?/g;function wg(e,t){e.seq.push(t),e.map[t.id]=t}function Tg(e,t,n){let r=e.name,i=r.length;for(Cg.lastIndex=0;;){let a=Cg.exec(r),o=Cg.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){wg(n,l===void 0?new bg(s,e,t):new xg(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new Sg(s),wg(n,e)),n=e}}}var Eg=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);Tg(n,e.getUniformLocation(t,n.name),this)}}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function e_(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var t_=37297,n_=0,r_=new W;function i_(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=e.getShaderInfoLog(t).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+function(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}(e.getShaderSource(t),r)}return i}var a_=new K;function o_(e){return e!==``}function s_(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function c_(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var l_=/^[ \t]*#include +<([\w\d./]+)>/gm;function u_(e){return e.replace(l_,f_)}var d_=new Map;function f_(e,t){let n=X[t];if(n===void 0){let e=d_.get(t);if(e!==void 0)n=X[e],console.warn(`THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.`,t,e);else throw Error(`Can not resolve #include <`+t+`>`)}return u_(n)}var p_=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function m_(e){return e.replace(p_,h_)}function h_(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function g_(e){let t=`precision ${e.precision} float;
	precision ${e.precision} int;
	precision ${e.precision} sampler2D;
	precision ${e.precision} samplerCube;
	precision ${e.precision} sampler3D;
	precision ${e.precision} sampler2DArray;
	precision ${e.precision} sampler2DShadow;
	precision ${e.precision} samplerCubeShadow;
	precision ${e.precision} sampler2DArrayShadow;
	precision ${e.precision} isampler2D;
	precision ${e.precision} isampler3D;
	precision ${e.precision} isamplerCube;
	precision ${e.precision} isampler2DArray;
	precision ${e.precision} usampler2D;
	precision ${e.precision} usampler3D;
	precision ${e.precision} usamplerCube;
	precision ${e.precision} usampler2DArray;
	`;return e.precision===`highp`?t+=`
#define HIGH_PRECISION`:e.precision===`mediump`?t+=`
#define MEDIUM_PRECISION`:e.precision===`lowp`&&(t+=`
#define LOW_PRECISION`),t}function __(e,t,n,r){var i;let a=e.getContext(),o=n.defines,s=n.vertexShader,c=n.fragmentShader,l=(i=`SHADOWMAP_TYPE_BASIC`,n.shadowMapType===1?i=`SHADOWMAP_TYPE_PCF`:n.shadowMapType===2?i=`SHADOWMAP_TYPE_PCF_SOFT`:n.shadowMapType===3&&(i=`SHADOWMAP_TYPE_VSM`),i),u=function(e){let t=`ENVMAP_TYPE_CUBE`;if(e.envMap)switch(e.envMapMode){case 301:case 302:t=`ENVMAP_TYPE_CUBE`;break;case 306:t=`ENVMAP_TYPE_CUBE_UV`}return t}(n),d=function(e){let t=`ENVMAP_MODE_REFLECTION`;if(e.envMap)switch(e.envMapMode){case 302:t=`ENVMAP_MODE_REFRACTION`}return t}(n),f=function(e){let t=`ENVMAP_BLENDING_NONE`;if(e.envMap)switch(e.combine){case 0:t=`ENVMAP_BLENDING_MULTIPLY`;break;case 1:t=`ENVMAP_BLENDING_MIX`;break;case 2:t=`ENVMAP_BLENDING_ADD`}return t}(n),p=function(e){let t=e.envMapCubeUVHeight;if(t===null)return null;let n=Math.log2(t)-2,r=1/t;return{texelWidth:1/(3*Math.max(2**n,112)),texelHeight:r,maxMip:n}}(n),m=[n.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,n.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(o_).join(`
`),h=function(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}(o),g=a.createProgram(),_,v,y=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?((_=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,h].filter(o_).join(`
`)).length>0&&(_+=`
`),(v=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,h].filter(o_).join(`
`)).length>0&&(v+=`
`)):(_=[g_(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,h,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+d:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+l:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.logarithmicDepthBuffer?`#define USE_LOGDEPTHBUF`:``,n.reverseDepthBuffer?`#define USE_REVERSEDEPTHBUF`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(o_).join(`
`),v=[g_(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,h,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,n.envMap?`#define `+f:``,p?`#define CUBEUV_TEXEL_WIDTH `+p.texelWidth:``,p?`#define CUBEUV_TEXEL_HEIGHT `+p.texelHeight:``,p?`#define CUBEUV_MAX_MIP `+p.maxMip+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor||n.batchingColor?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+l:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGDEPTHBUF`:``,n.reverseDepthBuffer?`#define USE_REVERSEDEPTHBUF`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:X.tonemapping_pars_fragment,n.toneMapping===0?``:function(e,t){let n;switch(t){case 1:n=`Linear`;break;case 2:n=`Reinhard`;break;case 3:n=`Cineon`;break;case 4:n=`ACESFilmic`;break;case 6:n=`AgX`;break;case 7:n=`Neutral`;break;case 5:n=`Custom`;break;default:console.warn(`THREE.WebGLProgram: Unsupported toneMapping:`,t),n=`Linear`}return`vec3 toneMapping( vec3 color ) { return `+n+`ToneMapping( color ); }`}(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,X.colorspace_pars_fragment,function(e,t){let n=function(e){G._getMatrix(r_,G.workingColorSpace,e);let t=`mat3( ${r_.elements.map(e=>e.toFixed(4))} )`;switch(G.getTransfer(e)){case bt:return[t,`LinearTransferOETF`];case xt:return[t,`sRGBTransferOETF`];default:return console.warn(`THREE.WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( value.rgb * ${n[0]}, value.a ) );`,`}`].join(`
`)}(`linearToOutputTexel`,n.outputColorSpace),(G.getLuminanceCoefficients(a_),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${a_.x.toFixed(4)}, ${a_.y.toFixed(4)}, ${a_.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(o_).join(`
`)),s=u_(s),s=s_(s,n),s=c_(s,n),c=u_(c),c=s_(c,n),c=c_(c,n),s=m_(s),c=m_(c),n.isRawShaderMaterial!==!0&&(y=`#version 300 es
`,_=[m,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+_,v=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+v);let b=y+_+s,x=y+v+c,S=e_(a,a.VERTEX_SHADER,b),C=e_(a,a.FRAGMENT_SHADER,x);a.attachShader(g,S),a.attachShader(g,C),n.index0AttributeName===void 0?n.morphTargets===!0&&a.bindAttribLocation(g,0,`position`):a.bindAttribLocation(g,0,n.index0AttributeName),a.linkProgram(g);function w(t){if(e.debug.checkShaderErrors){let n=a.getProgramInfoLog(g).trim(),r=a.getShaderInfoLog(S).trim(),i=a.getShaderInfoLog(C).trim(),o=!0,s=!0;if(a.getProgramParameter(g,a.LINK_STATUS)===!1){if(o=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(a,g,S,C);else{let e=i_(a,S,`vertex`),r=i_(a,C,`fragment`);console.error(`THREE.WebGLProgram: Shader Error `+a.getError()+` - VALIDATE_STATUS `+a.getProgramParameter(g,a.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+n+`
`+e+`
`+r)}}else n===``?(r===``||i===``)&&(s=!1):console.warn(`THREE.WebGLProgram: Program Info Log:`,n);s&&(t.diagnostics={runnable:o,programLog:n,vertexShader:{log:r,prefix:_},fragmentShader:{log:i,prefix:v}})}a.deleteShader(S),a.deleteShader(C),T=new Eg(a,g),E=function(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}(a,g)}let T;this.getUniforms=function(){return T===void 0&&w(this),T};let E;this.getAttributes=function(){return E===void 0&&w(this),E};let D=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return D===!1&&(D=a.getProgramParameter(g,t_)),D},this.destroy=function(){r.releaseStatesOfProgram(this),a.deleteProgram(g),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=n_++,this.cacheKey=t,this.usedTimes=1,this.program=g,this.vertexShader=S,this.fragmentShader=C,this}var v_=0,y_=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){let t=e.vertexShader,n=e.fragmentShader,r=this._getShaderStage(t),i=this._getShaderStage(n),a=this._getShaderCacheForMaterial(e);return a.has(r)===!1&&(a.add(r),r.usedTimes++),a.has(i)===!1&&(a.add(i),i.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new b_(e),t.set(e,n)),n}},b_=class{constructor(e){this.id=v_++,this.code=e,this.usedTimes=0}};function x_(e,t,n,r,i,a,o){let s=new _i,c=new y_,l=new Set,u=[],d=i.logarithmicDepthBuffer,f=i.vertexTextures,p=i.precision,m={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distanceRGBA`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function h(e){return l.add(e),e===0?`uv`:`uv${e}`}return{getParameters:function(a,s,u,g,_){let v=g.fog,y=_.geometry,b=a.isMeshStandardMaterial?g.environment:null,x=(a.isMeshStandardMaterial?n:t).get(a.envMap||b),S=x&&x.mapping===306?x.image.height:null,C=m[a.type];a.precision!==null&&(p=i.getMaxPrecision(a.precision))!==a.precision&&console.warn(`THREE.WebGLProgram.getParameters:`,a.precision,`not supported, using`,p,`instead.`);let w=y.morphAttributes.position||y.morphAttributes.normal||y.morphAttributes.color,T=w===void 0?0:w.length,E=0,D,O,k,A;if(y.morphAttributes.position!==void 0&&(E=1),y.morphAttributes.normal!==void 0&&(E=2),y.morphAttributes.color!==void 0&&(E=3),C){let e=mp[C];D=e.vertexShader,O=e.fragmentShader}else D=a.vertexShader,O=a.fragmentShader,c.update(a),k=c.getVertexShaderID(a),A=c.getFragmentShaderID(a);let j=e.getRenderTarget(),ee=e.state.buffers.depth.getReversed(),M=_.isInstancedMesh===!0,N=_.isBatchedMesh===!0,te=!!a.map,P=!!a.matcap,ne=!!x,re=!!a.aoMap,ie=!!a.lightMap,F=!!a.bumpMap,I=!!a.normalMap,ae=!!a.displacementMap,oe=!!a.emissiveMap,se=!!a.metalnessMap,ce=!!a.roughnessMap,le=a.anisotropy>0,ue=a.clearcoat>0,de=a.dispersion>0,fe=a.iridescence>0,pe=a.sheen>0,me=a.transmission>0,L=le&&!!a.anisotropyMap,he=ue&&!!a.clearcoatMap,ge=ue&&!!a.clearcoatNormalMap,_e=ue&&!!a.clearcoatRoughnessMap,R=fe&&!!a.iridescenceMap,ve=fe&&!!a.iridescenceThicknessMap,z=pe&&!!a.sheenColorMap,B=pe&&!!a.sheenRoughnessMap,ye=!!a.specularMap,be=!!a.specularColorMap,xe=!!a.specularIntensityMap,Se=me&&!!a.transmissionMap,Ce=me&&!!a.thicknessMap,we=!!a.gradientMap,Te=!!a.alphaMap,Ee=a.alphaTest>0,et=!!a.alphaHash,tt=!!a.extensions,nt=0;a.toneMapped&&(j===null||j.isXRRenderTarget===!0)&&(nt=e.toneMapping);let rt={shaderID:C,shaderType:a.type,shaderName:a.name,vertexShader:D,fragmentShader:O,defines:a.defines,customVertexShaderID:k,customFragmentShaderID:A,isRawShaderMaterial:a.isRawShaderMaterial===!0,glslVersion:a.glslVersion,precision:p,batching:N,batchingColor:N&&_._colorsTexture!==null,instancing:M,instancingColor:M&&_.instanceColor!==null,instancingMorph:M&&_.morphTexture!==null,supportsVertexTextures:f,outputColorSpace:j===null?e.outputColorSpace:j.isXRRenderTarget===!0?j.texture.colorSpace:yt,alphaToCoverage:!!a.alphaToCoverage,map:te,matcap:P,envMap:ne,envMapMode:ne&&x.mapping,envMapCubeUVHeight:S,aoMap:re,lightMap:ie,bumpMap:F,normalMap:I,displacementMap:f&&ae,emissiveMap:oe,normalMapObjectSpace:I&&a.normalMapType===1,normalMapTangentSpace:I&&a.normalMapType===0,metalnessMap:se,roughnessMap:ce,anisotropy:le,anisotropyMap:L,clearcoat:ue,clearcoatMap:he,clearcoatNormalMap:ge,clearcoatRoughnessMap:_e,dispersion:de,iridescence:fe,iridescenceMap:R,iridescenceThicknessMap:ve,sheen:pe,sheenColorMap:z,sheenRoughnessMap:B,specularMap:ye,specularColorMap:be,specularIntensityMap:xe,transmission:me,transmissionMap:Se,thicknessMap:Ce,gradientMap:we,opaque:a.transparent===!1&&a.blending===1&&a.alphaToCoverage===!1,alphaMap:Te,alphaTest:Ee,alphaHash:et,combine:a.combine,mapUv:te&&h(a.map.channel),aoMapUv:re&&h(a.aoMap.channel),lightMapUv:ie&&h(a.lightMap.channel),bumpMapUv:F&&h(a.bumpMap.channel),normalMapUv:I&&h(a.normalMap.channel),displacementMapUv:ae&&h(a.displacementMap.channel),emissiveMapUv:oe&&h(a.emissiveMap.channel),metalnessMapUv:se&&h(a.metalnessMap.channel),roughnessMapUv:ce&&h(a.roughnessMap.channel),anisotropyMapUv:L&&h(a.anisotropyMap.channel),clearcoatMapUv:he&&h(a.clearcoatMap.channel),clearcoatNormalMapUv:ge&&h(a.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:_e&&h(a.clearcoatRoughnessMap.channel),iridescenceMapUv:R&&h(a.iridescenceMap.channel),iridescenceThicknessMapUv:ve&&h(a.iridescenceThicknessMap.channel),sheenColorMapUv:z&&h(a.sheenColorMap.channel),sheenRoughnessMapUv:B&&h(a.sheenRoughnessMap.channel),specularMapUv:ye&&h(a.specularMap.channel),specularColorMapUv:be&&h(a.specularColorMap.channel),specularIntensityMapUv:xe&&h(a.specularIntensityMap.channel),transmissionMapUv:Se&&h(a.transmissionMap.channel),thicknessMapUv:Ce&&h(a.thicknessMap.channel),alphaMapUv:Te&&h(a.alphaMap.channel),vertexTangents:!!y.attributes.tangent&&(I||le),vertexColors:a.vertexColors,vertexAlphas:a.vertexColors===!0&&!!y.attributes.color&&y.attributes.color.itemSize===4,pointsUvs:_.isPoints===!0&&!!y.attributes.uv&&(te||Te),fog:!!v,useFog:a.fog===!0,fogExp2:!!v&&v.isFogExp2,flatShading:a.flatShading===!0,sizeAttenuation:a.sizeAttenuation===!0,logarithmicDepthBuffer:d,reverseDepthBuffer:ee,skinning:_.isSkinnedMesh===!0,morphTargets:y.morphAttributes.position!==void 0,morphNormals:y.morphAttributes.normal!==void 0,morphColors:y.morphAttributes.color!==void 0,morphTargetsCount:T,morphTextureStride:E,numDirLights:s.directional.length,numPointLights:s.point.length,numSpotLights:s.spot.length,numSpotLightMaps:s.spotLightMap.length,numRectAreaLights:s.rectArea.length,numHemiLights:s.hemi.length,numDirLightShadows:s.directionalShadowMap.length,numPointLightShadows:s.pointShadowMap.length,numSpotLightShadows:s.spotShadowMap.length,numSpotLightShadowsWithMaps:s.numSpotLightShadowsWithMaps,numLightProbes:s.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:a.dithering,shadowMapEnabled:e.shadowMap.enabled&&u.length>0,shadowMapType:e.shadowMap.type,toneMapping:nt,decodeVideoTexture:te&&a.map.isVideoTexture===!0&&G.getTransfer(a.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:oe&&a.emissiveMap.isVideoTexture===!0&&G.getTransfer(a.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:a.premultipliedAlpha,doubleSided:a.side===2,flipSided:a.side===1,useDepthPacking:a.depthPacking>=0,depthPacking:a.depthPacking||0,index0AttributeName:a.index0AttributeName,extensionClipCullDistance:tt&&a.extensions.clipCullDistance===!0&&r.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(tt&&a.extensions.multiDraw===!0||N)&&r.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:r.has(`KHR_parallel_shader_compile`),customProgramCacheKey:a.customProgramCacheKey()};return rt.vertexUv1s=l.has(1),rt.vertexUv2s=l.has(2),rt.vertexUv3s=l.has(3),l.clear(),rt},getProgramCacheKey:function(t){let n=[];if(t.shaderID?n.push(t.shaderID):(n.push(t.customVertexShaderID),n.push(t.customFragmentShaderID)),t.defines!==void 0)for(let e in t.defines)n.push(e),n.push(t.defines[e]);return t.isRawShaderMaterial===!1&&(n.push(t.precision),n.push(t.outputColorSpace),n.push(t.envMapMode),n.push(t.envMapCubeUVHeight),n.push(t.mapUv),n.push(t.alphaMapUv),n.push(t.lightMapUv),n.push(t.aoMapUv),n.push(t.bumpMapUv),n.push(t.normalMapUv),n.push(t.displacementMapUv),n.push(t.emissiveMapUv),n.push(t.metalnessMapUv),n.push(t.roughnessMapUv),n.push(t.anisotropyMapUv),n.push(t.clearcoatMapUv),n.push(t.clearcoatNormalMapUv),n.push(t.clearcoatRoughnessMapUv),n.push(t.iridescenceMapUv),n.push(t.iridescenceThicknessMapUv),n.push(t.sheenColorMapUv),n.push(t.sheenRoughnessMapUv),n.push(t.specularMapUv),n.push(t.specularColorMapUv),n.push(t.specularIntensityMapUv),n.push(t.transmissionMapUv),n.push(t.thicknessMapUv),n.push(t.combine),n.push(t.fogExp2),n.push(t.sizeAttenuation),n.push(t.morphTargetsCount),n.push(t.morphAttributeCount),n.push(t.numDirLights),n.push(t.numPointLights),n.push(t.numSpotLights),n.push(t.numSpotLightMaps),n.push(t.numHemiLights),n.push(t.numRectAreaLights),n.push(t.numDirLightShadows),n.push(t.numPointLightShadows),n.push(t.numSpotLightShadows),n.push(t.numSpotLightShadowsWithMaps),n.push(t.numLightProbes),n.push(t.shadowMapType),n.push(t.toneMapping),n.push(t.numClippingPlanes),n.push(t.numClipIntersection),n.push(t.depthPacking),s.disableAll(),t.supportsVertexTextures&&s.enable(0),t.instancing&&s.enable(1),t.instancingColor&&s.enable(2),t.instancingMorph&&s.enable(3),t.matcap&&s.enable(4),t.envMap&&s.enable(5),t.normalMapObjectSpace&&s.enable(6),t.normalMapTangentSpace&&s.enable(7),t.clearcoat&&s.enable(8),t.iridescence&&s.enable(9),t.alphaTest&&s.enable(10),t.vertexColors&&s.enable(11),t.vertexAlphas&&s.enable(12),t.vertexUv1s&&s.enable(13),t.vertexUv2s&&s.enable(14),t.vertexUv3s&&s.enable(15),t.vertexTangents&&s.enable(16),t.anisotropy&&s.enable(17),t.alphaHash&&s.enable(18),t.batching&&s.enable(19),t.dispersion&&s.enable(20),t.batchingColor&&s.enable(21),n.push(s.mask),s.disableAll(),t.fog&&s.enable(0),t.useFog&&s.enable(1),t.flatShading&&s.enable(2),t.logarithmicDepthBuffer&&s.enable(3),t.reverseDepthBuffer&&s.enable(4),t.skinning&&s.enable(5),t.morphTargets&&s.enable(6),t.morphNormals&&s.enable(7),t.morphColors&&s.enable(8),t.premultipliedAlpha&&s.enable(9),t.shadowMapEnabled&&s.enable(10),t.doubleSided&&s.enable(11),t.flipSided&&s.enable(12),t.useDepthPacking&&s.enable(13),t.dithering&&s.enable(14),t.transmission&&s.enable(15),t.sheen&&s.enable(16),t.opaque&&s.enable(17),t.pointsUvs&&s.enable(18),t.decodeVideoTexture&&s.enable(19),t.decodeVideoTextureEmissive&&s.enable(20),t.alphaToCoverage&&s.enable(21),n.push(s.mask),n.push(e.outputColorSpace)),n.push(t.customProgramCacheKey),n.join()},getUniforms:function(e){let t=m[e.type],n;if(t){let e=mp[t];n=os.clone(e.uniforms)}else n=e.uniforms;return n},acquireProgram:function(t,n){let r;for(let e=0,t=u.length;e<t;e++){let t=u[e];if(t.cacheKey===n){r=t,++r.usedTimes;break}}return r===void 0&&(r=new __(e,n,t,a),u.push(r)),r},releaseProgram:function(e){if(--e.usedTimes===0){let t=u.indexOf(e);u[t]=u[u.length-1],u.pop(),e.destroy()}},releaseShaderCache:function(e){c.remove(e)},programs:u,dispose:function(){c.dispose()}}}function S_(){let e=new WeakMap;return{has:function(t){return e.has(t)},get:function(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n},remove:function(t){e.delete(t)},update:function(t,n,r){e.get(t)[n]=r},dispose:function(){e=new WeakMap}}}function C_(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.z===t.z?e.id-t.id:e.z-t.z:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function w_(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function T_(){let e=[],t=0,n=[],r=[],i=[];function a(n,r,i,a,o,s){let c=e[t];return c===void 0?(c={id:n.id,object:n,geometry:r,material:i,groupOrder:a,renderOrder:n.renderOrder,z:o,group:s},e[t]=c):(c.id=n.id,c.object=n,c.geometry=r,c.material=i,c.groupOrder=a,c.renderOrder=n.renderOrder,c.z=o,c.group=s),t++,c}return{opaque:n,transmissive:r,transparent:i,init:function(){t=0,n.length=0,r.length=0,i.length=0},push:function(e,t,o,s,c,l){let u=a(e,t,o,s,c,l);o.transmission>0?r.push(u):o.transparent===!0?i.push(u):n.push(u)},unshift:function(e,t,o,s,c,l){let u=a(e,t,o,s,c,l);o.transmission>0?r.unshift(u):o.transparent===!0?i.unshift(u):n.unshift(u)},finish:function(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}},sort:function(e,t){n.length>1&&n.sort(e||C_),r.length>1&&r.sort(t||w_),i.length>1&&i.sort(t||w_)}}}function E_(){let e=new WeakMap;return{get:function(t,n){let r=e.get(t),i;return r===void 0?(i=new T_,e.set(t,[i])):n>=r.length?(i=new T_,r.push(i)):i=r[n],i},dispose:function(){e=new WeakMap}}}function e1(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`DirectionalLight`:n={direction:new K,color:new J};break;case`SpotLight`:n={position:new K,direction:new K,color:new J,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new K,color:new J,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new K,skyColor:new J,groundColor:new J};break;case`RectAreaLight`:n={color:new J,position:new K,halfWidth:new K,halfHeight:new K}}return e[t.id]=n,n}}}var t1=0;function n1(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function r1(e){let t=new e1,n=function(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`DirectionalLight`:case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new U};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new U,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}(),r={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let e=0;e<9;e++)r.probe.push(new K);let i=new K,a=new q,o=new q;return{setup:function(i){let a=0,o=0,s=0;for(let e=0;e<9;e++)r.probe[e].set(0,0,0);let c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0;i.sort(n1);for(let e=0,y=i.length;e<y;e++){let y=i[e],b=y.color,x=y.intensity,S=y.distance,C=y.shadow&&y.shadow.map?y.shadow.map.texture:null;if(y.isAmbientLight)a+=b.r*x,o+=b.g*x,s+=b.b*x;else if(y.isLightProbe){for(let e=0;e<9;e++)r.probe[e].addScaledVector(y.sh.coefficients[e],x);v++}else if(y.isDirectionalLight){let e=t.get(y);if(e.color.copy(y.color).multiplyScalar(y.intensity),y.castShadow){let e=y.shadow,t=n.get(y);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[c]=t,r.directionalShadowMap[c]=C,r.directionalShadowMatrix[c]=y.shadow.matrix,p++}r.directional[c]=e,c++}else if(y.isSpotLight){let e=t.get(y);e.position.setFromMatrixPosition(y.matrixWorld),e.color.copy(b).multiplyScalar(x),e.distance=S,e.coneCos=Math.cos(y.angle),e.penumbraCos=Math.cos(y.angle*(1-y.penumbra)),e.decay=y.decay,r.spot[u]=e;let i=y.shadow;if(y.map&&(r.spotLightMap[g]=y.map,g++,i.updateMatrices(y),y.castShadow&&_++),r.spotLightMatrix[u]=i.matrix,y.castShadow){let e=n.get(y);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[u]=e,r.spotShadowMap[u]=C,h++}u++}else if(y.isRectAreaLight){let e=t.get(y);e.color.copy(b).multiplyScalar(x),e.halfWidth.set(y.width*.5,0,0),e.halfHeight.set(0,y.height*.5,0),r.rectArea[d]=e,d++}else if(y.isPointLight){let e=t.get(y);if(e.color.copy(y.color).multiplyScalar(y.intensity),e.distance=y.distance,e.decay=y.decay,y.castShadow){let e=y.shadow,t=n.get(y);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[l]=t,r.pointShadowMap[l]=C,r.pointShadowMatrix[l]=y.shadow.matrix,m++}r.point[l]=e,l++}else if(y.isHemisphereLight){let e=t.get(y);e.skyColor.copy(y.color).multiplyScalar(x),e.groundColor.copy(y.groundColor).multiplyScalar(x),r.hemi[f]=e,f++}}d>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=Z.LTC_FLOAT_1,r.rectAreaLTC2=Z.LTC_FLOAT_2):(r.rectAreaLTC1=Z.LTC_HALF_1,r.rectAreaLTC2=Z.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let y=r.hash;(y.directionalLength!==c||y.pointLength!==l||y.spotLength!==u||y.rectAreaLength!==d||y.hemiLength!==f||y.numDirectionalShadows!==p||y.numPointShadows!==m||y.numSpotShadows!==h||y.numSpotMaps!==g||y.numLightProbes!==v)&&(r.directional.length=c,r.spot.length=u,r.rectArea.length=d,r.point.length=l,r.hemi.length=f,r.directionalShadow.length=p,r.directionalShadowMap.length=p,r.pointShadow.length=m,r.pointShadowMap.length=m,r.spotShadow.length=h,r.spotShadowMap.length=h,r.directionalShadowMatrix.length=p,r.pointShadowMatrix.length=m,r.spotLightMatrix.length=h+g-_,r.spotLightMap.length=g,r.numSpotLightShadowsWithMaps=_,r.numLightProbes=v,y.directionalLength=c,y.pointLength=l,y.spotLength=u,y.rectAreaLength=d,y.hemiLength=f,y.numDirectionalShadows=p,y.numPointShadows=m,y.numSpotShadows=h,y.numSpotMaps=g,y.numLightProbes=v,r.version=t1++)},setupView:function(e,t){let n=0,s=0,c=0,l=0,u=0,d=t.matrixWorldInverse;for(let t=0,f=e.length;t<f;t++){let f=e[t];if(f.isDirectionalLight){let e=r.directional[n];e.direction.setFromMatrixPosition(f.matrixWorld),i.setFromMatrixPosition(f.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(d),n++}else if(f.isSpotLight){let e=r.spot[c];e.position.setFromMatrixPosition(f.matrixWorld),e.position.applyMatrix4(d),e.direction.setFromMatrixPosition(f.matrixWorld),i.setFromMatrixPosition(f.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(d),c++}else if(f.isRectAreaLight){let e=r.rectArea[l];e.position.setFromMatrixPosition(f.matrixWorld),e.position.applyMatrix4(d),o.identity(),a.copy(f.matrixWorld),a.premultiply(d),o.extractRotation(a),e.halfWidth.set(f.width*.5,0,0),e.halfHeight.set(0,f.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),l++}else if(f.isPointLight){let e=r.point[s];e.position.setFromMatrixPosition(f.matrixWorld),e.position.applyMatrix4(d),s++}else if(f.isHemisphereLight){let e=r.hemi[u];e.direction.setFromMatrixPosition(f.matrixWorld),e.direction.transformDirection(d),u++}}},state:r}}function i1(e){let t=new r1(e),n=[],r=[],i={lightsArray:n,shadowsArray:r,camera:null,lights:t,transmissionRenderTarget:{}};return{init:function(e){i.camera=e,n.length=0,r.length=0},state:i,setupLights:function(){t.setup(n)},setupLightsView:function(e){t.setupView(n,e)},pushLight:function(e){n.push(e)},pushShadow:function(e){r.push(e)}}}function a1(e){let t=new WeakMap;return{get:function(n,r=0){let i=t.get(n),a;return i===void 0?(a=new i1(e),t.set(n,[a])):r>=i.length?(a=new i1(e),i.push(a)):a=i[r],a},dispose:function(){t=new WeakMap}}}var o1=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,s1=`uniform sampler2D shadow_pass;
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
}`;function c1(e,t,n){let r=new rl,i=new U,a=new U,o=new En,s=new tf({depthPacking:_t}),c=new nf,l={},u=n.maxTextureSize,d={0:1,1:0,2:2},f=new ls({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new U},radius:{value:4}},vertexShader:o1,fragmentShader:s1}),p=f.clone();p.defines.HORIZONTAL_PASS=1;let m=new ho;m.setAttribute(`position`,new io(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let h=new es(m,f),_=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let v=this.type;this.render=function(t,n,s){if(_.enabled===!1||_.autoUpdate===!1&&_.needsUpdate===!1||t.length===0)return;let c=e.getRenderTarget(),l=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),f=e.state;f.setBlending(0),f.buffers.color.setClear(1,1,1,1),f.buffers.depth.setTest(!0),f.setScissorTest(!1);let p=v!==3&&this.type===3,m=v===3&&this.type!==3;for(let c=0,l=t.length;c<l;c++){let l=t[c],d=l.shadow;if(d===void 0){console.warn(`THREE.WebGLShadowMap:`,l,`has no shadow.`);continue}if(d.autoUpdate===!1&&d.needsUpdate===!1)continue;i.copy(d.mapSize);let h=d.getFrameExtents();if(i.multiply(h),a.copy(d.mapSize),(i.x>u||i.y>u)&&(i.x>u&&(a.x=Math.floor(u/h.x),i.x=a.x*h.x,d.mapSize.x=a.x),i.y>u&&(a.y=Math.floor(u/h.y),i.y=a.y*h.y,d.mapSize.y=a.y)),d.map===null||p===!0||m===!0){let e=this.type===3?{}:{minFilter:g,magFilter:g};d.map!==null&&d.map.dispose(),d.map=new tr(i.x,i.y,e),d.map.texture.name=l.name+`.shadowMap`,d.camera.updateProjectionMatrix()}e.setRenderTarget(d.map),e.clear();let _=d.getViewportCount();for(let e=0;e<_;e++){let t=d.getViewport(e);o.set(a.x*t.x,a.y*t.y,a.x*t.z,a.y*t.w),f.viewport(o),d.updateMatrices(l,e),r=d.getFrustum(),x(n,s,d.camera,l,this.type)}d.isPointLightShadow!==!0&&this.type===3&&y(d,s),d.needsUpdate=!1}v=this.type,_.needsUpdate=!1,e.setRenderTarget(c,l,d)};function y(n,r){let a=t.update(h);f.defines.VSM_SAMPLES!==n.blurSamples&&(f.defines.VSM_SAMPLES=n.blurSamples,p.defines.VSM_SAMPLES=n.blurSamples,f.needsUpdate=!0,p.needsUpdate=!0),n.mapPass===null&&(n.mapPass=new tr(i.x,i.y)),f.uniforms.shadow_pass.value=n.map.texture,f.uniforms.resolution.value=n.mapSize,f.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,a,f,h,null),p.uniforms.shadow_pass.value=n.mapPass.texture,p.uniforms.resolution.value=n.mapSize,p.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,a,p,h,null)}function b(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?c:s,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0){let e=a.uuid,t=n.uuid,r=l[e];r===void 0&&(r={},l[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,S)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?d[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function x(n,i,a,o,s){if(n.visible===!1)return;if(n.layers.test(i.layers)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&s===3)&&(!n.frustumCulled||r.intersectsObject(n))){n.modelViewMatrix.multiplyMatrices(a.matrixWorldInverse,n.matrixWorld);let r=t.update(n),c=n.material;if(Array.isArray(c)){let t=r.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=c[u.materialIndex];if(d&&d.visible){let t=b(n,d,o,s);n.onBeforeShadow(e,n,i,a,r,t,u),e.renderBufferDirect(a,null,r,t,n,u),n.onAfterShadow(e,n,i,a,r,t,u)}}}else if(c.visible){let t=b(n,c,o,s);n.onBeforeShadow(e,n,i,a,r,t,null),e.renderBufferDirect(a,null,r,t,n,null),n.onAfterShadow(e,n,i,a,r,t,null)}}let c=n.children;for(let e=0,t=c.length;e<t;e++)x(c[e],i,a,o,s)}function S(e){e.target.removeEventListener(`dispose`,S);for(let t in l){let n=l[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}var l1={0:1,2:6,4:7,3:5,1:0,6:2,7:4,5:3};function u1(e,t){let n=new function(){let t=!1,n=new En,r=null,i=new En(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}},r=new function(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let e=t.get(`EXT_clip_control`);r?e.clipControlEXT(e.LOWER_LEFT_EXT,e.ZERO_TO_ONE_EXT):e.clipControlEXT(e.LOWER_LEFT_EXT,e.NEGATIVE_ONE_TO_ONE_EXT);let n=o;o=null,this.setClear(n)}r=e},getReversed:function(){return r},setTest:function(t){t?F(e.DEPTH_TEST):I(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=l1[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(r&&(t=1-t),e.clearDepth(t),o=t)},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}},i=new function(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?F(e.STENCIL_TEST):I(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}},a=new WeakMap,o=new WeakMap,s={},c={},l=new WeakMap,u=[],d=null,f=!1,p=null,m=null,h=null,g=null,_=null,v=null,y=null,b=new J(0,0,0),x=0,S=!1,C=null,w=null,T=null,E=null,D=null,O=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),k=!1,A=0,j=e.getParameter(e.VERSION);j.indexOf(`WebGL`)===-1?j.indexOf(`OpenGL ES`)!==-1&&(A=parseFloat(/^OpenGL ES (\d)/.exec(j)[1]),k=A>=2):(A=parseFloat(/^WebGL (\d)/.exec(j)[1]),k=A>=1);let ee=null,M={},N=e.getParameter(e.SCISSOR_BOX),te=e.getParameter(e.VIEWPORT),P=new En().fromArray(N),ne=new En().fromArray(te);function re(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let ie={};ie[e.TEXTURE_2D]=re(e.TEXTURE_2D,e.TEXTURE_2D,1),ie[e.TEXTURE_CUBE_MAP]=re(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),ie[e.TEXTURE_2D_ARRAY]=re(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),ie[e.TEXTURE_3D]=re(e.TEXTURE_3D,e.TEXTURE_3D,1,1),n.setClear(0,0,0,1),r.setClear(1),i.setClear(0),F(e.DEPTH_TEST),r.setFunc(3),ce(!1),le(1),F(e.CULL_FACE),se(0);function F(t){s[t]!==!0&&(e.enable(t),s[t]=!0)}function I(t){s[t]!==!1&&(e.disable(t),s[t]=!1)}let ae={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};ae[103]=e.MIN,ae[104]=e.MAX;let oe={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function se(t,n,r,i,a,o,s,c,l,u){if(t===0)f===!0&&(I(e.BLEND),f=!1);else if(f===!1&&(F(e.BLEND),f=!0),t!==5){if(t!==p||u!==S){if((m!==100||_!==100)&&(e.blendEquation(e.FUNC_ADD),m=100,_=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.ZERO,e.SRC_COLOR,e.ZERO,e.SRC_ALPHA);break;default:console.error(`THREE.WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.SRC_ALPHA,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFunc(e.ZERO,e.SRC_COLOR);break;default:console.error(`THREE.WebGLState: Invalid blending: `,t)}h=null,g=null,v=null,y=null,b.set(0,0,0),x=0,p=t,S=u}}else a=a||n,o=o||r,s=s||i,(n!==m||a!==_)&&(e.blendEquationSeparate(ae[n],ae[a]),m=n,_=a),(r!==h||i!==g||o!==v||s!==y)&&(e.blendFuncSeparate(oe[r],oe[i],oe[o],oe[s]),h=r,g=i,v=o,y=s),(c.equals(b)===!1||l!==x)&&(e.blendColor(c.r,c.g,c.b,l),b.copy(c),x=l),p=t,S=!1}function ce(t){C!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),C=t)}function le(t){t===0?I(e.CULL_FACE):(F(e.CULL_FACE),t!==w&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),w=t}function ue(t,n,r){t?(F(e.POLYGON_OFFSET_FILL),(E!==n||D!==r)&&(e.polygonOffset(n,r),E=n,D=r)):I(e.POLYGON_OFFSET_FILL)}return{buffers:{color:n,depth:r,stencil:i},enable:F,disable:I,bindFramebuffer:function(t,n){return c[t]!==n&&(e.bindFramebuffer(t,n),c[t]=n,t===e.DRAW_FRAMEBUFFER&&(c[e.FRAMEBUFFER]=n),t===e.FRAMEBUFFER&&(c[e.DRAW_FRAMEBUFFER]=n),!0)},drawBuffers:function(t,n){let r=u,i=!1;if(t){(r=l.get(n))===void 0&&(r=[],l.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)},useProgram:function(t){return d!==t&&(e.useProgram(t),d=t,!0)},setBlending:se,setMaterial:function(t,a){t.side===2?I(e.CULL_FACE):F(e.CULL_FACE);let o=t.side===1;a&&(o=!o),ce(o),t.blending===1&&t.transparent===!1?se(0):se(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),r.setFunc(t.depthFunc),r.setTest(t.depthTest),r.setMask(t.depthWrite),n.setMask(t.colorWrite);let s=t.stencilWrite;i.setTest(s),s&&(i.setMask(t.stencilWriteMask),i.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),i.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),ue(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?F(e.SAMPLE_ALPHA_TO_COVERAGE):I(e.SAMPLE_ALPHA_TO_COVERAGE)},setFlipSided:ce,setCullFace:le,setLineWidth:function(t){t!==T&&(k&&e.lineWidth(t),T=t)},setPolygonOffset:ue,setScissorTest:function(t){t?F(e.SCISSOR_TEST):I(e.SCISSOR_TEST)},activeTexture:function(t){t===void 0&&(t=e.TEXTURE0+O-1),ee!==t&&(e.activeTexture(t),ee=t)},bindTexture:function(t,n,r){r===void 0&&(r=ee===null?e.TEXTURE0+O-1:ee);let i=M[r];i===void 0&&(i={type:void 0,texture:void 0},M[r]=i),(i.type!==t||i.texture!==n)&&(ee!==r&&(e.activeTexture(r),ee=r),e.bindTexture(t,n||ie[t]),i.type=t,i.texture=n)},unbindTexture:function(){let t=M[ee];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)},compressedTexImage2D:function(){try{e.compressedTexImage2D.apply(e,arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},compressedTexImage3D:function(){try{e.compressedTexImage3D.apply(e,arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},texImage2D:function(){try{e.texImage2D.apply(e,arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},texImage3D:function(){try{e.texImage3D.apply(e,arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},updateUBOMapping:function(t,n){let r=o.get(n);r===void 0&&(r=new WeakMap,o.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),r.set(t,i))},uniformBlockBinding:function(t,n){let r=o.get(n).get(t);a.get(n)!==r&&(e.uniformBlockBinding(n,r,t.__bindingPointIndex),a.set(n,r))},texStorage2D:function(){try{e.texStorage2D.apply(e,arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},texStorage3D:function(){try{e.texStorage3D.apply(e,arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},texSubImage2D:function(){try{e.texSubImage2D.apply(e,arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},texSubImage3D:function(){try{e.texSubImage3D.apply(e,arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},compressedTexSubImage2D:function(){try{e.compressedTexSubImage2D.apply(e,arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},compressedTexSubImage3D:function(){try{e.compressedTexSubImage3D.apply(e,arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},scissor:function(t){P.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),P.copy(t))},viewport:function(t){ne.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),ne.copy(t))},reset:function(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),r.setReversed(!1),e.clearDepth(1),e.stencilMask(0xffffffff),e.stencilFunc(e.ALWAYS,0,0xffffffff),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),s={},ee=null,M={},c={},l=new WeakMap,u=[],d=null,f=!1,p=null,m=null,h=null,g=null,_=null,v=null,y=null,b=new J(0,0,0),x=0,S=!1,C=null,w=null,T=null,E=null,D=null,P.set(0,0,e.canvas.width,e.canvas.height),ne.set(0,0,e.canvas.width,e.canvas.height),n.reset(),r.reset(),i.reset()}}}function d1(e,t,n,r,i,a,o){let s=t.has(`WEBGL_multisampled_render_to_texture`)?t.get(`WEBGL_multisampled_render_to_texture`):null,c=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),l=new U,u=new WeakMap,d,f=new WeakMap,S=!1;try{S=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function C(e,t){return S?new OffscreenCanvas(e,t):fn(`canvas`)}function w(e,t,n){let r=1,i=me(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);d===void 0&&(d=C(n,a));let o=t?C(n,a):d;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),console.warn(`THREE.WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&console.warn(`THREE.WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function T(e){return e.generateMipmaps}function E(t){e.generateMipmap(t)}function D(t){return t.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:t.isWebGL3DRenderTarget?e.TEXTURE_3D:t.isWebGLArrayRenderTarget||t.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function O(n,r,i,a,o=!1){if(n!==null){if(e[n]!==void 0)return e[n];console.warn(`THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '`+n+`'`)}let s=r;if(r===e.RED&&(i===e.FLOAT&&(s=e.R32F),i===e.HALF_FLOAT&&(s=e.R16F),i===e.UNSIGNED_BYTE&&(s=e.R8)),r===e.RED_INTEGER&&(i===e.UNSIGNED_BYTE&&(s=e.R8UI),i===e.UNSIGNED_SHORT&&(s=e.R16UI),i===e.UNSIGNED_INT&&(s=e.R32UI),i===e.BYTE&&(s=e.R8I),i===e.SHORT&&(s=e.R16I),i===e.INT&&(s=e.R32I)),r===e.RG&&(i===e.FLOAT&&(s=e.RG32F),i===e.HALF_FLOAT&&(s=e.RG16F),i===e.UNSIGNED_BYTE&&(s=e.RG8)),r===e.RG_INTEGER&&(i===e.UNSIGNED_BYTE&&(s=e.RG8UI),i===e.UNSIGNED_SHORT&&(s=e.RG16UI),i===e.UNSIGNED_INT&&(s=e.RG32UI),i===e.BYTE&&(s=e.RG8I),i===e.SHORT&&(s=e.RG16I),i===e.INT&&(s=e.RG32I)),r===e.RGB_INTEGER&&(i===e.UNSIGNED_BYTE&&(s=e.RGB8UI),i===e.UNSIGNED_SHORT&&(s=e.RGB16UI),i===e.UNSIGNED_INT&&(s=e.RGB32UI),i===e.BYTE&&(s=e.RGB8I),i===e.SHORT&&(s=e.RGB16I),i===e.INT&&(s=e.RGB32I)),r===e.RGBA_INTEGER&&(i===e.UNSIGNED_BYTE&&(s=e.RGBA8UI),i===e.UNSIGNED_SHORT&&(s=e.RGBA16UI),i===e.UNSIGNED_INT&&(s=e.RGBA32UI),i===e.BYTE&&(s=e.RGBA8I),i===e.SHORT&&(s=e.RGBA16I),i===e.INT&&(s=e.RGBA32I)),r===e.RGB&&i===e.UNSIGNED_INT_5_9_9_9_REV&&(s=e.RGB9_E5),r===e.RGBA){let t=o?bt:G.getTransfer(a);i===e.FLOAT&&(s=e.RGBA32F),i===e.HALF_FLOAT&&(s=e.RGBA16F),i===e.UNSIGNED_BYTE&&(s=t===`srgb`?e.SRGB8_ALPHA8:e.RGBA8),i===e.UNSIGNED_SHORT_4_4_4_4&&(s=e.RGBA4),i===e.UNSIGNED_SHORT_5_5_5_1&&(s=e.RGB5_A1)}return(s===e.R16F||s===e.R32F||s===e.RG16F||s===e.RG32F||s===e.RGBA16F||s===e.RGBA32F)&&t.get(`EXT_color_buffer_float`),s}function k(t,n){let r;return t?n===null||n===1014||n===1020?r=e.DEPTH24_STENCIL8:n===1015?r=e.DEPTH32F_STENCIL8:n===1012&&(r=e.DEPTH24_STENCIL8,console.warn(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):n===null||n===1014||n===1020?r=e.DEPTH_COMPONENT24:n===1015?r=e.DEPTH_COMPONENT32F:n===1012&&(r=e.DEPTH_COMPONENT16),r}function A(e,t){return T(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps!==void 0&&e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function j(e){let t=e.target;t.removeEventListener(`dispose`,j),function(e){let t=r.get(e);if(t.__webglInit===void 0)return;let n=e.source,i=f.get(n);if(i){let r=i[t.__cacheKey];r.usedTimes--,r.usedTimes===0&&M(e),Object.keys(i).length===0&&f.delete(n)}r.remove(e)}(t),t.isVideoTexture&&u.delete(t)}function ee(t){let n=t.target;n.removeEventListener(`dispose`,ee),function(t){let n=r.get(t);if(t.depthTexture&&(t.depthTexture.dispose(),r.remove(t.depthTexture)),t.isWebGLCubeRenderTarget)for(let t=0;t<6;t++){if(Array.isArray(n.__webglFramebuffer[t]))for(let r=0;r<n.__webglFramebuffer[t].length;r++)e.deleteFramebuffer(n.__webglFramebuffer[t][r]);else e.deleteFramebuffer(n.__webglFramebuffer[t]);n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer[t])}else{if(Array.isArray(n.__webglFramebuffer))for(let t=0;t<n.__webglFramebuffer.length;t++)e.deleteFramebuffer(n.__webglFramebuffer[t]);else e.deleteFramebuffer(n.__webglFramebuffer);if(n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer),n.__webglMultisampledFramebuffer&&e.deleteFramebuffer(n.__webglMultisampledFramebuffer),n.__webglColorRenderbuffer)for(let t=0;t<n.__webglColorRenderbuffer.length;t++)n.__webglColorRenderbuffer[t]&&e.deleteRenderbuffer(n.__webglColorRenderbuffer[t]);n.__webglDepthRenderbuffer&&e.deleteRenderbuffer(n.__webglDepthRenderbuffer)}let i=t.textures;for(let t=0,n=i.length;t<n;t++){let n=r.get(i[t]);n.__webglTexture&&(e.deleteTexture(n.__webglTexture),o.memory.textures--),r.remove(i[t])}r.remove(t)}(n)}function M(t){let n=r.get(t);e.deleteTexture(n.__webglTexture);let i=t.source,a=f.get(i);delete a[n.__cacheKey],o.memory.textures--}let N=0;function te(t,i){let a=r.get(t);if(t.isVideoTexture&&function(e){let t=o.render.frame;u.get(e)!==t&&(u.set(e,t),e.update())}(t),t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version){let e=t.image;if(e===null)console.warn(`THREE.WebGLRenderer: Texture marked for update but no image data found.`);else if(e.complete===!1)console.warn(`THREE.WebGLRenderer: Texture marked for update but image is incomplete`);else{ae(a,t,i);return}}n.bindTexture(e.TEXTURE_2D,a.__webglTexture,e.TEXTURE0+i)}let P={[p]:e.REPEAT,[m]:e.CLAMP_TO_EDGE,[h]:e.MIRRORED_REPEAT},ne={[g]:e.NEAREST,[_]:e.NEAREST_MIPMAP_NEAREST,[v]:e.NEAREST_MIPMAP_LINEAR,[y]:e.LINEAR,[b]:e.LINEAR_MIPMAP_NEAREST,[x]:e.LINEAR_MIPMAP_LINEAR},re={512:e.NEVER,519:e.ALWAYS,513:e.LESS,515:e.LEQUAL,514:e.EQUAL,518:e.GEQUAL,516:e.GREATER,517:e.NOTEQUAL};function ie(n,a){if(a.type===1015&&t.has(`OES_texture_float_linear`)===!1&&(a.magFilter===1006||a.magFilter===1007||a.magFilter===1005||a.magFilter===1008||a.minFilter===1006||a.minFilter===1007||a.minFilter===1005||a.minFilter===1008)&&console.warn(`THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device.`),e.texParameteri(n,e.TEXTURE_WRAP_S,P[a.wrapS]),e.texParameteri(n,e.TEXTURE_WRAP_T,P[a.wrapT]),(n===e.TEXTURE_3D||n===e.TEXTURE_2D_ARRAY)&&e.texParameteri(n,e.TEXTURE_WRAP_R,P[a.wrapR]),e.texParameteri(n,e.TEXTURE_MAG_FILTER,ne[a.magFilter]),e.texParameteri(n,e.TEXTURE_MIN_FILTER,ne[a.minFilter]),a.compareFunction&&(e.texParameteri(n,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(n,e.TEXTURE_COMPARE_FUNC,re[a.compareFunction])),t.has(`EXT_texture_filter_anisotropic`)===!0){if(a.magFilter===1003||a.minFilter!==1005&&a.minFilter!==1008||a.type===1015&&t.has(`OES_texture_float_linear`)===!1)return;if(a.anisotropy>1||r.get(a).__currentAnisotropy){let o=t.get(`EXT_texture_filter_anisotropic`);e.texParameterf(n,o.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(a.anisotropy,i.getMaxAnisotropy())),r.get(a).__currentAnisotropy=a.anisotropy}}}function I(t,n){let r=!1;t.__webglInit===void 0&&(t.__webglInit=!0,n.addEventListener(`dispose`,j));let i=n.source,a=f.get(i);a===void 0&&(a={},f.set(i,a));let s=function(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}(n);if(s!==t.__cacheKey){a[s]===void 0&&(a[s]={texture:e.createTexture(),usedTimes:0},o.memory.textures++,r=!0),a[s].usedTimes++;let i=a[t.__cacheKey];i!==void 0&&(a[t.__cacheKey].usedTimes--,i.usedTimes===0&&M(n)),t.__cacheKey=s,t.__webglTexture=a[s].texture}return r}function ae(t,o,s){let c=e.TEXTURE_2D;(o.isDataArrayTexture||o.isCompressedArrayTexture)&&(c=e.TEXTURE_2D_ARRAY),o.isData3DTexture&&(c=e.TEXTURE_3D);let l=I(t,o),u=o.source;n.bindTexture(c,t.__webglTexture,e.TEXTURE0+s);let d=r.get(u);if(u.version!==d.__version||l===!0){n.activeTexture(e.TEXTURE0+s);let t=G.getPrimaries(G.workingColorSpace),r=o.colorSpace===``?null:G.getPrimaries(o.colorSpace),f=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),e.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,f);let p=w(o.image,!1,i.maxTextureSize);p=pe(o,p);let m=a.convert(o.format,o.colorSpace),h=a.convert(o.type),g=O(o.internalFormat,m,h,o.colorSpace,o.isVideoTexture);ie(c,o);let _,v=o.mipmaps,y=o.isVideoTexture!==!0,b=d.__version===void 0||l===!0,x=u.dataReady,S=A(o,p);if(o.isDepthTexture)g=k(o.format===F,o.type),b&&(y?n.texStorage2D(e.TEXTURE_2D,1,g,p.width,p.height):n.texImage2D(e.TEXTURE_2D,0,g,p.width,p.height,0,m,h,null));else if(o.isDataTexture){if(v.length>0){y&&b&&n.texStorage2D(e.TEXTURE_2D,S,g,v[0].width,v[0].height);for(let t=0,r=v.length;t<r;t++)_=v[t],y?x&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,_.width,_.height,m,h,_.data):n.texImage2D(e.TEXTURE_2D,t,g,_.width,_.height,0,m,h,_.data);o.generateMipmaps=!1}else y?(b&&n.texStorage2D(e.TEXTURE_2D,S,g,p.width,p.height),x&&n.texSubImage2D(e.TEXTURE_2D,0,0,0,p.width,p.height,m,h,p.data)):n.texImage2D(e.TEXTURE_2D,0,g,p.width,p.height,0,m,h,p.data)}else if(o.isCompressedTexture){if(o.isCompressedArrayTexture){y&&b&&n.texStorage3D(e.TEXTURE_2D_ARRAY,S,g,v[0].width,v[0].height,p.depth);for(let t=0,r=v.length;t<r;t++)if(_=v[t],o.format!==1023){if(m!==null){if(y){if(x){if(o.layerUpdates.size>0){let r=dp(_.width,_.height,o.format,o.type);for(let i of o.layerUpdates){let a=_.data.subarray(i*r/_.data.BYTES_PER_ELEMENT,(i+1)*r/_.data.BYTES_PER_ELEMENT);n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,i,_.width,_.height,1,m,a)}o.clearLayerUpdates()}else n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,0,_.width,_.height,p.depth,m,_.data)}}else n.compressedTexImage3D(e.TEXTURE_2D_ARRAY,t,g,_.width,_.height,p.depth,0,_.data,0,0)}else console.warn(`THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else y?x&&n.texSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,0,_.width,_.height,p.depth,m,h,_.data):n.texImage3D(e.TEXTURE_2D_ARRAY,t,g,_.width,_.height,p.depth,0,m,h,_.data)}else{y&&b&&n.texStorage2D(e.TEXTURE_2D,S,g,v[0].width,v[0].height);for(let t=0,r=v.length;t<r;t++)_=v[t],o.format===1023?y?x&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,_.width,_.height,m,h,_.data):n.texImage2D(e.TEXTURE_2D,t,g,_.width,_.height,0,m,h,_.data):m===null?console.warn(`THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):y?x&&n.compressedTexSubImage2D(e.TEXTURE_2D,t,0,0,_.width,_.height,m,_.data):n.compressedTexImage2D(e.TEXTURE_2D,t,g,_.width,_.height,0,_.data)}}else if(o.isDataArrayTexture){if(y){if(b&&n.texStorage3D(e.TEXTURE_2D_ARRAY,S,g,p.width,p.height,p.depth),x){if(o.layerUpdates.size>0){let t=dp(p.width,p.height,o.format,o.type);for(let r of o.layerUpdates){let i=p.data.subarray(r*t/p.data.BYTES_PER_ELEMENT,(r+1)*t/p.data.BYTES_PER_ELEMENT);n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,r,p.width,p.height,1,m,h,i)}o.clearLayerUpdates()}else n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,p.width,p.height,p.depth,m,h,p.data)}}else n.texImage3D(e.TEXTURE_2D_ARRAY,0,g,p.width,p.height,p.depth,0,m,h,p.data)}else if(o.isData3DTexture)y?(b&&n.texStorage3D(e.TEXTURE_3D,S,g,p.width,p.height,p.depth),x&&n.texSubImage3D(e.TEXTURE_3D,0,0,0,0,p.width,p.height,p.depth,m,h,p.data)):n.texImage3D(e.TEXTURE_3D,0,g,p.width,p.height,p.depth,0,m,h,p.data);else if(o.isFramebufferTexture){if(b){if(y)n.texStorage2D(e.TEXTURE_2D,S,g,p.width,p.height);else{let t=p.width,r=p.height;for(let i=0;i<S;i++)n.texImage2D(e.TEXTURE_2D,i,g,t,r,0,m,h,null),t>>=1,r>>=1}}}else if(v.length>0){if(y&&b){let t=me(v[0]);n.texStorage2D(e.TEXTURE_2D,S,g,t.width,t.height)}for(let t=0,r=v.length;t<r;t++)_=v[t],y?x&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,m,h,_):n.texImage2D(e.TEXTURE_2D,t,g,m,h,_);o.generateMipmaps=!1}else if(y){if(b){let t=me(p);n.texStorage2D(e.TEXTURE_2D,S,g,t.width,t.height)}x&&n.texSubImage2D(e.TEXTURE_2D,0,0,0,m,h,p)}else n.texImage2D(e.TEXTURE_2D,0,g,m,h,p);T(o)&&E(c),d.__version=u.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function oe(t,i,o,c,l,u){let d=a.convert(o.format,o.colorSpace),f=a.convert(o.type),p=O(o.internalFormat,d,f,o.colorSpace),m=r.get(i),h=r.get(o);if(h.__renderTarget=i,!m.__hasExternalTextures){let t=Math.max(1,i.width>>u),r=Math.max(1,i.height>>u);l===e.TEXTURE_3D||l===e.TEXTURE_2D_ARRAY?n.texImage3D(l,u,p,t,r,i.depth,0,d,f,null):n.texImage2D(l,u,p,t,r,0,d,f,null)}n.bindFramebuffer(e.FRAMEBUFFER,t),fe(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,c,l,h.__webglTexture,0,de(i)):(l===e.TEXTURE_2D||l>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&l<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,c,l,h.__webglTexture,u),n.bindFramebuffer(e.FRAMEBUFFER,null)}function se(t,n,r){if(e.bindRenderbuffer(e.RENDERBUFFER,t),n.depthBuffer){let i=n.depthTexture,a=i&&i.isDepthTexture?i.type:null,o=k(n.stencilBuffer,a),c=n.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,l=de(n);fe(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,l,o,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,l,o,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,o,n.width,n.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,c,e.RENDERBUFFER,t)}else{let t=n.textures;for(let i=0;i<t.length;i++){let o=t[i],c=a.convert(o.format,o.colorSpace),l=a.convert(o.type),u=O(o.internalFormat,c,l,o.colorSpace),d=de(n);r&&fe(n)===!1?e.renderbufferStorageMultisample(e.RENDERBUFFER,d,u,n.width,n.height):fe(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,d,u,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,u,n.width,n.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function ce(t){let i=r.get(t),a=t.isWebGLCubeRenderTarget===!0;if(i.__boundDepthTexture!==t.depthTexture){let e=t.depthTexture;if(i.__depthDisposeCallback&&i.__depthDisposeCallback(),e){let t=()=>{delete i.__boundDepthTexture,delete i.__depthDisposeCallback,e.removeEventListener(`dispose`,t)};e.addEventListener(`dispose`,t),i.__depthDisposeCallback=t}i.__boundDepthTexture=e}if(t.depthTexture&&!i.__autoAllocateDepthBuffer){if(a)throw Error(`target.depthTexture not supported in Cube render targets`);{let a=i.__webglFramebuffer;if(t&&t.isWebGLCubeRenderTarget)throw Error(`Depth Texture with cube render targets is not supported`);if(n.bindFramebuffer(e.FRAMEBUFFER,a),!(t.depthTexture&&t.depthTexture.isDepthTexture))throw Error(`renderTarget.depthTexture must be an instance of THREE.DepthTexture`);let o=r.get(t.depthTexture);o.__renderTarget=t,o.__webglTexture&&t.depthTexture.image.width===t.width&&t.depthTexture.image.height===t.height||(t.depthTexture.image.width=t.width,t.depthTexture.image.height=t.height,t.depthTexture.needsUpdate=!0),te(t.depthTexture,0);let c=o.__webglTexture,l=de(t);if(t.depthTexture.format===1026)fe(t)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.TEXTURE_2D,c,0,l):e.framebufferTexture2D(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.TEXTURE_2D,c,0);else if(t.depthTexture.format===1027)fe(t)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,e.DEPTH_STENCIL_ATTACHMENT,e.TEXTURE_2D,c,0,l):e.framebufferTexture2D(e.FRAMEBUFFER,e.DEPTH_STENCIL_ATTACHMENT,e.TEXTURE_2D,c,0);else throw Error(`Unknown depthTexture format`)}}else if(a){i.__webglDepthbuffer=[];for(let r=0;r<6;r++)if(n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[r]),i.__webglDepthbuffer[r]===void 0)i.__webglDepthbuffer[r]=e.createRenderbuffer(),se(i.__webglDepthbuffer[r],t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,a=i.__webglDepthbuffer[r];e.bindRenderbuffer(e.RENDERBUFFER,a),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,a)}}else if(n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer),i.__webglDepthbuffer===void 0)i.__webglDepthbuffer=e.createRenderbuffer(),se(i.__webglDepthbuffer,t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,r=i.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,r),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,r)}n.bindFramebuffer(e.FRAMEBUFFER,null)}let le=[],ue=[];function de(e){return Math.min(i.maxSamples,e.samples)}function fe(e){let n=r.get(e);return e.samples>0&&t.has(`WEBGL_multisampled_render_to_texture`)===!0&&n.__useRenderToTexture!==!1}function pe(e,t){let n=e.colorSpace,r=e.format,i=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(G.getTransfer(n)===`srgb`?(r!==1023||i!==1009)&&console.warn(`THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):console.error(`THREE.WebGLTextures: Unsupported texture color space:`,n)),t}function me(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(l.width=e.naturalWidth||e.width,l.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(l.width=e.displayWidth,l.height=e.displayHeight):(l.width=e.width,l.height=e.height),l}this.allocateTextureUnit=function(){let e=N;return e>=i.maxTextures&&console.warn(`THREE.WebGLTextures: Trying to use `+e+` texture units while this GPU supports only `+i.maxTextures),N+=1,e},this.resetTextureUnits=function(){N=0},this.setTexture2D=te,this.setTexture2DArray=function(t,i){let a=r.get(t);t.version>0&&a.__version!==t.version?ae(a,t,i):n.bindTexture(e.TEXTURE_2D_ARRAY,a.__webglTexture,e.TEXTURE0+i)},this.setTexture3D=function(t,i){let a=r.get(t);t.version>0&&a.__version!==t.version?ae(a,t,i):n.bindTexture(e.TEXTURE_3D,a.__webglTexture,e.TEXTURE0+i)},this.setTextureCube=function(t,o){let s=r.get(t);t.version>0&&s.__version!==t.version?function(t,o,s){if(o.image.length!==6)return;let c=I(t,o),l=o.source;n.bindTexture(e.TEXTURE_CUBE_MAP,t.__webglTexture,e.TEXTURE0+s);let u=r.get(l);if(l.version!==u.__version||c===!0){n.activeTexture(e.TEXTURE0+s);let t=G.getPrimaries(G.workingColorSpace),r=o.colorSpace===``?null:G.getPrimaries(o.colorSpace),d=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),e.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,d);let f=o.isCompressedTexture||o.image[0].isCompressedTexture,p=o.image[0]&&o.image[0].isDataTexture,m=[];for(let e=0;e<6;e++)!f&&!p?m[e]=w(o.image[e],!0,i.maxCubemapSize):m[e]=p?o.image[e].image:o.image[e],m[e]=pe(o,m[e]);let h=m[0],g=a.convert(o.format,o.colorSpace),_=a.convert(o.type),v=O(o.internalFormat,g,_,o.colorSpace),y=o.isVideoTexture!==!0,b=u.__version===void 0||c===!0,x=l.dataReady,S=A(o,h),C;if(ie(e.TEXTURE_CUBE_MAP,o),f){y&&b&&n.texStorage2D(e.TEXTURE_CUBE_MAP,S,v,h.width,h.height);for(let t=0;t<6;t++){C=m[t].mipmaps;for(let r=0;r<C.length;r++){let i=C[r];o.format===1023?y?x&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,v,i.width,i.height,0,g,_,i.data):g===null?console.warn(`THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):y?x&&n.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,i.data):n.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,v,i.width,i.height,0,i.data)}}}else{if(C=o.mipmaps,y&&b){C.length>0&&S++;let t=me(m[0]);n.texStorage2D(e.TEXTURE_CUBE_MAP,S,v,t.width,t.height)}for(let t=0;t<6;t++)if(p){y?x&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,m[t].width,m[t].height,g,_,m[t].data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,v,m[t].width,m[t].height,0,g,_,m[t].data);for(let r=0;r<C.length;r++){let i=C[r].image[t].image;y?x&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,v,i.width,i.height,0,g,_,i.data)}}else{y?x&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,g,_,m[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,v,g,_,m[t]);for(let r=0;r<C.length;r++){let i=C[r];y?x&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,g,_,i.image[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,v,g,_,i.image[t])}}}T(o)&&E(e.TEXTURE_CUBE_MAP),u.__version=l.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}(s,t,o):n.bindTexture(e.TEXTURE_CUBE_MAP,s.__webglTexture,e.TEXTURE0+o)},this.rebindTextures=function(t,n,i){let a=r.get(t);n!==void 0&&oe(a.__webglFramebuffer,t,t.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),i!==void 0&&ce(t)},this.setupRenderTarget=function(t){let i=t.texture,s=r.get(t),c=r.get(i);t.addEventListener(`dispose`,ee);let l=t.textures,u=t.isWebGLCubeRenderTarget===!0,d=l.length>1;if(d||(c.__webglTexture===void 0&&(c.__webglTexture=e.createTexture()),c.__version=i.version,o.memory.textures++),u){s.__webglFramebuffer=[];for(let t=0;t<6;t++)if(i.mipmaps&&i.mipmaps.length>0){s.__webglFramebuffer[t]=[];for(let n=0;n<i.mipmaps.length;n++)s.__webglFramebuffer[t][n]=e.createFramebuffer()}else s.__webglFramebuffer[t]=e.createFramebuffer()}else{if(i.mipmaps&&i.mipmaps.length>0){s.__webglFramebuffer=[];for(let t=0;t<i.mipmaps.length;t++)s.__webglFramebuffer[t]=e.createFramebuffer()}else s.__webglFramebuffer=e.createFramebuffer();if(d)for(let t=0,n=l.length;t<n;t++){let n=r.get(l[t]);n.__webglTexture===void 0&&(n.__webglTexture=e.createTexture(),o.memory.textures++)}if(t.samples>0&&fe(t)===!1){s.__webglMultisampledFramebuffer=e.createFramebuffer(),s.__webglColorRenderbuffer=[],n.bindFramebuffer(e.FRAMEBUFFER,s.__webglMultisampledFramebuffer);for(let n=0;n<l.length;n++){let r=l[n];s.__webglColorRenderbuffer[n]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,s.__webglColorRenderbuffer[n]);let i=a.convert(r.format,r.colorSpace),o=a.convert(r.type),c=O(r.internalFormat,i,o,r.colorSpace,t.isXRRenderTarget===!0),u=de(t);e.renderbufferStorageMultisample(e.RENDERBUFFER,u,c,t.width,t.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+n,e.RENDERBUFFER,s.__webglColorRenderbuffer[n])}e.bindRenderbuffer(e.RENDERBUFFER,null),t.depthBuffer&&(s.__webglDepthRenderbuffer=e.createRenderbuffer(),se(s.__webglDepthRenderbuffer,t,!0)),n.bindFramebuffer(e.FRAMEBUFFER,null)}}if(u){n.bindTexture(e.TEXTURE_CUBE_MAP,c.__webglTexture),ie(e.TEXTURE_CUBE_MAP,i);for(let n=0;n<6;n++)if(i.mipmaps&&i.mipmaps.length>0)for(let r=0;r<i.mipmaps.length;r++)oe(s.__webglFramebuffer[n][r],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,r);else oe(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,0);T(i)&&E(e.TEXTURE_CUBE_MAP),n.unbindTexture()}else if(d){for(let i=0,a=l.length;i<a;i++){let a=l[i],o=r.get(a);n.bindTexture(e.TEXTURE_2D,o.__webglTexture),ie(e.TEXTURE_2D,a),oe(s.__webglFramebuffer,t,a,e.COLOR_ATTACHMENT0+i,e.TEXTURE_2D,0),T(a)&&E(e.TEXTURE_2D)}n.unbindTexture()}else{let r=e.TEXTURE_2D;if((t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(r=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(r,c.__webglTexture),ie(r,i),i.mipmaps&&i.mipmaps.length>0)for(let n=0;n<i.mipmaps.length;n++)oe(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,r,n);else oe(s.__webglFramebuffer,t,i,e.COLOR_ATTACHMENT0,r,0);T(i)&&E(r),n.unbindTexture()}t.depthBuffer&&ce(t)},this.updateRenderTargetMipmap=function(e){let t=e.textures;for(let i=0,a=t.length;i<a;i++){let a=t[i];if(T(a)){let t=D(e),i=r.get(a).__webglTexture;n.bindTexture(t,i),E(t),n.unbindTexture()}}},this.updateMultisampleRenderTarget=function(t){if(t.samples>0){if(fe(t)===!1){let i=t.textures,a=t.width,o=t.height,s=e.COLOR_BUFFER_BIT,l=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,u=r.get(t),d=i.length>1;if(d)for(let t=0;t<i.length;t++)n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,null),n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,null,0);n.bindFramebuffer(e.READ_FRAMEBUFFER,u.__webglMultisampledFramebuffer),n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer);for(let n=0;n<i.length;n++){if(t.resolveDepthBuffer&&(t.depthBuffer&&(s|=e.DEPTH_BUFFER_BIT),t.stencilBuffer&&t.resolveStencilBuffer&&(s|=e.STENCIL_BUFFER_BIT)),d){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,u.__webglColorRenderbuffer[n]);let t=r.get(i[n]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0)}e.blitFramebuffer(0,0,a,o,0,0,a,o,s,e.NEAREST),c===!0&&(le.length=0,ue.length=0,le.push(e.COLOR_ATTACHMENT0+n),t.depthBuffer&&t.resolveDepthBuffer===!1&&(le.push(l),ue.push(l),e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,ue)),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,le))}if(n.bindFramebuffer(e.READ_FRAMEBUFFER,null),n.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),d)for(let t=0;t<i.length;t++){n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,u.__webglColorRenderbuffer[t]);let a=r.get(i[t]).__webglTexture;n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,a,0)}n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglMultisampledFramebuffer)}else if(t.depthBuffer&&t.resolveDepthBuffer===!1&&c){let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[n])}}},this.setupDepthRenderbuffer=ce,this.setupFrameBufferTexture=oe,this.useMultisampledRTT=fe}function f1(e,t){return{convert:function(n,r=``){let i,a=G.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1024)return e.LUMINANCE;if(n===1025)return e.LUMINANCE_ALPHA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if((i=t.get(`WEBGL_compressed_texture_s3tc_srgb`))!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if((i=t.get(`WEBGL_compressed_texture_s3tc`))!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if((i=t.get(`WEBGL_compressed_texture_pvrtc`))!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496){if((i=t.get(`WEBGL_compressed_texture_etc`))!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if((i=t.get(`WEBGL_compressed_texture_astc`))!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if((i=t.get(`EXT_texture_compression_bptc`))!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if((i=t.get(`EXT_texture_compression_rgtc`))!==null){if(n===36492)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}}}var p1={type:`move`},m1=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new dl,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new dl,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new K,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new K),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new dl,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new K,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new K),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:`connected`,data:e}),this}disconnect(e){return this.dispatchEvent({type:`disconnected`,data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let r=null,i=null,a=null,o=this._targetRay,s=this._grip,c=this._hand;if(e&&t.session.visibilityState!==`visible-blurred`){if(c&&e.hand){a=!0;for(let r of e.hand.values()){let e=t.getJointPose(r,n),i=this._getHandJoint(c,r);e!==null&&(i.matrix.fromArray(e.transform.matrix),i.matrix.decompose(i.position,i.rotation,i.scale),i.matrixWorldNeedsUpdate=!0,i.jointRadius=e.radius),i.visible=e!==null}let r=c.joints[`index-finger-tip`],i=c.joints[`thumb-tip`],o=r.position.distanceTo(i.position);c.inputState.pinching&&o>.025?(c.inputState.pinching=!1,this.dispatchEvent({type:`pinchend`,handedness:e.handedness,target:this})):!c.inputState.pinching&&o<=.015&&(c.inputState.pinching=!0,this.dispatchEvent({type:`pinchstart`,handedness:e.handedness,target:this}))}else s!==null&&e.gripSpace&&(i=t.getPose(e.gripSpace,n))!==null&&(s.matrix.fromArray(i.transform.matrix),s.matrix.decompose(s.position,s.rotation,s.scale),s.matrixWorldNeedsUpdate=!0,i.linearVelocity?(s.hasLinearVelocity=!0,s.linearVelocity.copy(i.linearVelocity)):s.hasLinearVelocity=!1,i.angularVelocity?(s.hasAngularVelocity=!0,s.angularVelocity.copy(i.angularVelocity)):s.hasAngularVelocity=!1);o!==null&&((r=t.getPose(e.targetRaySpace,n))===null&&i!==null&&(r=i),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(p1)))}return o!==null&&(o.visible=r!==null),s!==null&&(s.visible=i!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new dl;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},h1=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,g1=`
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

}`,_1=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t,n){if(this.texture===null){let r=new Tn,i=e.properties.get(r);i.__webglTexture=t.texture,(t.depthNear!=n.depthNear||t.depthFar!=n.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=r}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new ls({vertexShader:h1,fragmentShader:g1,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new es(new xd(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},v1=class extends Et{constructor(e,t){super();let n=this,r=null,i=1,a=null,o=`local-floor`,s=1,c=null,l=null,u=null,d=null,f=null,p=null,m=new _1,h=t.getContextAttributes(),g=null,_=null,v=[],y=[],b=new U,x=null,C=new ms;C.viewport=new En;let w=new ms;w.viewport=new En;let T=[C,w],E=new Ef,O=null,k=null;function A(e){let t=y.indexOf(e.inputSource);if(t===-1)return;let n=v[t];n!==void 0&&(n.update(e.inputSource,e.frame,c||a),n.dispatchEvent({type:e.type,data:e.inputSource}))}function j(){r.removeEventListener(`select`,A),r.removeEventListener(`selectstart`,A),r.removeEventListener(`selectend`,A),r.removeEventListener(`squeeze`,A),r.removeEventListener(`squeezestart`,A),r.removeEventListener(`squeezeend`,A),r.removeEventListener(`end`,j),r.removeEventListener(`inputsourceschange`,M);for(let e=0;e<v.length;e++){let t=y[e];t!==null&&(y[e]=null,v[e].disconnect(t))}O=null,k=null,m.reset(),e.setRenderTarget(g),f=null,d=null,u=null,r=null,_=null,I.stop(),n.isPresenting=!1,e.setPixelRatio(x),e.setSize(b.width,b.height,!1),n.dispatchEvent({type:`sessionend`})}this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=v[e];return t===void 0&&(t=new m1,v[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=v[e];return t===void 0&&(t=new m1,v[e]=t),t.getGripSpace()},this.getHand=function(e){let t=v[e];return t===void 0&&(t=new m1,v[e]=t),t.getHandSpace()},this.setFramebufferScaleFactor=function(e){i=e,n.isPresenting===!0&&console.warn(`THREE.WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){o=e,n.isPresenting===!0&&console.warn(`THREE.WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(e){c=e},this.getBaseLayer=function(){return d===null?f:d},this.getBinding=function(){return u},this.getFrame=function(){return p},this.getSession=function(){return r},this.setSession=async function(l){if((r=l)!==null){if(g=e.getRenderTarget(),r.addEventListener(`select`,A),r.addEventListener(`selectstart`,A),r.addEventListener(`selectend`,A),r.addEventListener(`squeeze`,A),r.addEventListener(`squeezestart`,A),r.addEventListener(`squeezeend`,A),r.addEventListener(`end`,j),r.addEventListener(`inputsourceschange`,M),h.xrCompatible!==!0&&await t.makeXRCompatible(),x=e.getPixelRatio(),e.getSize(b),r.renderState.layers===void 0){let n={antialias:h.antialias,alpha:!0,depth:h.depth,stencil:h.stencil,framebufferScaleFactor:i};f=new XRWebGLLayer(r,t,n),r.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),_=new tr(f.framebufferWidth,f.framebufferHeight,{format:P,type:S,colorSpace:e.outputColorSpace,stencilBuffer:h.stencil})}else{let n=null,a=null,o=null;h.depth&&(o=h.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=h.stencil?F:ie,a=h.stencil?ee:D);let s={colorFormat:t.RGBA8,depthFormat:o,scaleFactor:i};u=new XRWebGLBinding(r,t),d=u.createProjectionLayer(s),r.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),_=new tr(d.textureWidth,d.textureHeight,{format:P,type:S,depthTexture:new pl(d.textureWidth,d.textureHeight,a,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:h.stencil,colorSpace:e.outputColorSpace,samples:h.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1})}_.isXRRenderTarget=!0,this.setFoveation(s),c=null,a=await r.requestReferenceSpace(o),I.setContext(r),I.start(),n.isPresenting=!0,n.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function M(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=y.indexOf(n);r>=0&&(y[r]=null,v[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=y.indexOf(n);if(r===-1){for(let e=0;e<v.length;e++)if(e>=y.length){y.push(n),r=e;break}else if(y[e]===null){y[e]=n,r=e;break}if(r===-1)break}let i=v[r];i&&i.connect(n)}}let N=new K,te=new K;function ne(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.updateCamera=function(e){if(r===null)return;let t=e.near,n=e.far;m.texture!==null&&(m.depthNear>0&&(t=m.depthNear),m.depthFar>0&&(n=m.depthFar)),E.near=w.near=C.near=t,E.far=w.far=C.far=n,(O!==E.near||k!==E.far)&&(r.updateRenderState({depthNear:E.near,depthFar:E.far}),O=E.near,k=E.far),C.layers.mask=e.layers.mask|2,w.layers.mask=e.layers.mask|4,E.layers.mask=C.layers.mask|w.layers.mask;let i=e.parent,a=E.cameras;ne(E,i);for(let e=0;e<a.length;e++)ne(a[e],i);a.length===2?function(e,t,n){N.setFromMatrixPosition(t.matrixWorld),te.setFromMatrixPosition(n.matrixWorld);let r=N.distanceTo(te),i=t.projectionMatrix.elements,a=n.projectionMatrix.elements,o=i[14]/(i[10]-1),s=i[14]/(i[10]+1),c=(i[9]+1)/i[5],l=(i[9]-1)/i[5],u=(i[8]-1)/i[0],d=(a[8]+1)/a[0],f=o*u,p=o*d,m=r/(-u+d),h=m*-u;if(t.matrixWorld.decompose(e.position,e.quaternion,e.scale),e.translateX(h),e.translateZ(m),e.matrixWorld.compose(e.position,e.quaternion,e.scale),e.matrixWorldInverse.copy(e.matrixWorld).invert(),i[10]===-1)e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse);else{let t=o+m,n=s+m,i=f-h,a=p+(r-h),u=c*s/n*t,d=l*s/n*t;e.projectionMatrix.makePerspective(i,a,u,d,t,n),e.projectionMatrixInverse.copy(e.projectionMatrix).invert()}}(E,C,w):E.projectionMatrix.copy(C.projectionMatrix),function(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=rn*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}(e,E,i)},this.getCamera=function(){return E},this.getFoveation=function(){if(d!==null||f!==null)return s},this.setFoveation=function(e){s=e,d!==null&&(d.fixedFoveation=e),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=e)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(E)};let re=null,I=new fp;I.setAnimationLoop(function(t,i){if(l=i.getViewerPose(c||a),p=i,l!==null){let t=l.views;f!==null&&(e.setRenderTargetFramebuffer(_,f.framebuffer),e.setRenderTarget(_));let n=!1;t.length!==E.cameras.length&&(E.cameras.length=0,n=!0);for(let r=0;r<t.length;r++){let i=t[r],a=null;if(f!==null)a=f.getViewport(i);else{let t=u.getViewSubImage(d,i);a=t.viewport,r===0&&(e.setRenderTargetTextures(_,t.colorTexture,d.ignoreDepthValues?void 0:t.depthStencilTexture),e.setRenderTarget(_))}let o=T[r];o===void 0&&(o=new ms,o.layers.enable(r),o.viewport=new En,T[r]=o),o.matrix.fromArray(i.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(i.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),r===0&&(E.matrix.copy(o.matrix),E.matrix.decompose(E.position,E.quaternion,E.scale)),n===!0&&E.cameras.push(o)}let i=r.enabledFeatures;if(i&&i.includes(`depth-sensing`)){let n=u.getDepthInformation(t[0]);n&&n.isValid&&n.texture&&m.init(e,n,r.renderState)}}for(let e=0;e<v.length;e++){let t=y[e],n=v[e];t!==null&&n!==void 0&&n.update(t,i,c||a)}re&&re(t,i),i.detectedPlanes&&n.dispatchEvent({type:`planesdetected`,data:i}),p=null}),this.setAnimationLoop=function(e){re=e},this.dispose=function(){}}},y1=new gi,b1=new q;function x1(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,y1.copy(o),y1.x*=-1,y1.y*=-1,y1.z*=-1,a.isCubeTexture&&a.isRenderTargetTexture===!1&&(y1.y*=-1,y1.z*=-1),e.envMapRotation.value.setFromMatrix4(b1.makeRotationFromEuler(y1)),e.flipEnvMap.value=a.isCubeTexture&&a.isRenderTargetTexture===!1?-1:1,e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}return{refreshFogUniforms:function(t,n){n.color.getRGB(t.fogColor.value,as(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)},refreshMaterialUniforms:function(e,i,a,o,s){i.isMeshBasicMaterial||i.isMeshLambertMaterial?r(e,i):i.isMeshToonMaterial?(r(e,i),function(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}(e,i)):i.isMeshPhongMaterial?(r(e,i),function(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}(e,i)):i.isMeshStandardMaterial?(r(e,i),function(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}(e,i),i.isMeshPhysicalMaterial&&function(e,t,r){e.ior.value=t.ior,t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessRange[0],e.iridescenceThicknessMaximum.value=t.iridescenceThicknessRange[1],t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}(e,i,s)):i.isMeshMatcapMaterial?(r(e,i),function(e,t){t.matcap&&(e.matcap.value=t.matcap)}(e,i)):i.isMeshDepthMaterial?r(e,i):i.isMeshDistanceMaterial?(r(e,i),function(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}(e,i)):i.isMeshNormalMaterial?r(e,i):i.isLineBasicMaterial?(function(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}(e,i),i.isLineDashedMaterial&&function(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}(e,i)):i.isPointsMaterial?function(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}(e,i,a,o):i.isSpriteMaterial?function(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}(e,i):i.isShadowMaterial?(e.color.value.copy(i.color),e.opacity.value=i.opacity):i.isShaderMaterial&&(i.uniformsNeedUpdate=!1)}}}function S1(e,t,n,r){let i={},a={},o=[],s=e.getParameter(e.MAX_UNIFORM_BUFFER_BINDINGS);function c(e,t,n,r){let i=e.value,a=t+`_`+n;if(r[a]===void 0)return r[a]=typeof i==`number`||typeof i==`boolean`?i:i.clone(),!0;{let e=r[a];if(typeof i==`number`||typeof i==`boolean`){if(e!==i)return r[a]=i,!0}else if(e.equals(i)===!1)return e.copy(i),!0}return!1}function l(e){let t={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(t.boundary=4,t.storage=4):e.isVector2?(t.boundary=8,t.storage=8):e.isVector3||e.isColor?(t.boundary=16,t.storage=12):e.isVector4?(t.boundary=16,t.storage=16):e.isMatrix3?(t.boundary=48,t.storage=48):e.isMatrix4?(t.boundary=64,t.storage=64):e.isTexture?console.warn(`THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group.`):console.warn(`THREE.WebGLRenderer: Unsupported uniform value type.`,e),t}function u(t){let n=t.target;n.removeEventListener(`dispose`,u);let r=o.indexOf(n.__bindingPointIndex);o.splice(r,1),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}return{bind:function(e,t){let n=t.program;r.uniformBlockBinding(e,n)},update:function(n,d){let f=i[n.id];f===void 0&&(function(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let e=0,t=r.length;e<t;e++){let t=r[e],i=Array.isArray(t.value)?t.value:[t.value];for(let e=0,r=i.length;e<r;e++){let r=l(i[e]),a=n%16,o=a%r.boundary,s=a+o;n+=o,s!==0&&16-s<r.storage&&(n+=16-s),t.__data=new Float32Array(r.storage/Float32Array.BYTES_PER_ELEMENT),t.__offset=n,n+=r.storage}}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}(n),f=function(t){let n=function(){for(let e=0;e<s;e++)if(o.indexOf(e)===-1)return o.push(e),e;return console.error(`THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached.`),0}();t.__bindingPointIndex=n;let r=e.createBuffer(),i=t.__size,a=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,r),e.bufferData(e.UNIFORM_BUFFER,i,a),e.bindBuffer(e.UNIFORM_BUFFER,null),e.bindBufferBase(e.UNIFORM_BUFFER,n,r),r}(n),i[n.id]=f,n.addEventListener(`dispose`,u));let p=d.program;r.updateUBOMapping(n,p);let m=t.render.frame;a[n.id]!==m&&(function(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let t=0,n=r.length;t<n;t++){let n=Array.isArray(r[t])?r[t]:[r[t]];for(let r=0,i=n.length;r<i;r++){let i=n[r];if(c(i,t,r,a)===!0){let t=i.__offset,n=Array.isArray(i.value)?i.value:[i.value],r=0;for(let a=0;a<n.length;a++){let o=n[a],s=l(o);typeof o==`number`||typeof o==`boolean`?(i.__data[0]=o,e.bufferSubData(e.UNIFORM_BUFFER,t+r,i.__data)):o.isMatrix3?(i.__data[0]=o.elements[0],i.__data[1]=o.elements[1],i.__data[2]=o.elements[2],i.__data[3]=0,i.__data[4]=o.elements[3],i.__data[5]=o.elements[4],i.__data[6]=o.elements[5],i.__data[7]=0,i.__data[8]=o.elements[6],i.__data[9]=o.elements[7],i.__data[10]=o.elements[8],i.__data[11]=0):(o.toArray(i.__data,r),r+=s.storage/Float32Array.BYTES_PER_ELEMENT)}e.bufferSubData(e.UNIFORM_BUFFER,t,i.__data)}}}e.bindBuffer(e.UNIFORM_BUFFER,null)}(n),a[n.id]=m)},dispose:function(){for(let t in i)e.deleteBuffer(i[t]);o=[],i={},a={}}}}var C1=class{constructor(e={}){let{canvas:t=function(){let e=fn(`canvas`);return e.style.display=`block`,e}(),context:n=null,depth:r=!0,stencil:i=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:s=!0,preserveDrawingBuffer:c=!1,powerPreference:l=`default`,failIfMajorPerformanceCaveat:u=!1,reverseDepthBuffer:d=!1}=e;this.isWebGLRenderer=!0;let f;if(n!==null){if(typeof WebGLRenderingContext<`u`&&n instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);f=n.getContextAttributes().alpha}else f=a;let p=new Uint32Array(4),m=new Int32Array(4),h=null,g=null,_=[],v=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=vt,this.toneMapping=0,this.toneMappingExposure=1;let y=this,b=!1,C=0,w=0,T=null,E=-1,D=null,O=new En,A=new En,j=null,ee=new J(0),M=0,N=t.width,te=t.height,P=1,ne=null,re=null,ie=new En(0,0,N,te),F=new En(0,0,N,te),I=!1,ae=new rl,oe=!1,se=!1,ce=new q,le=new q,ue=new K,de=new En,fe={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},pe=!1;function me(){return T===null?P:1}let L=n;function he(e,n){return t.getContext(e,n)}try{let e={alpha:!0,depth:r,stencil:i,antialias:o,premultipliedAlpha:s,preserveDrawingBuffer:c,powerPreference:l,failIfMajorPerformanceCaveat:u};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r171`),t.addEventListener(`webglcontextlost`,ft,!1),t.addEventListener(`webglcontextrestored`,pt,!1),t.addEventListener(`webglcontextcreationerror`,mt,!1),L===null){let t=`webgl2`;if((L=he(t,e))===null)throw he(t)?Error(`Error creating WebGL context with your selected attributes.`):Error(`Error creating WebGL context.`)}}catch(e){throw console.error(`THREE.WebGLRenderer: `+e.message),e}let ge,_e,R,ve,z,B,ye,be,xe,Se,Ce,we,Te,Ee,et,tt,nt,rt,it,at,ot,st,ct,lt;function ut(){ge=new gm(L),ge.init(),st=new f1(L,ge),_e=new xp(L,ge,e,st),R=new u1(L,ge),_e.reverseDepthBuffer&&d&&R.buffers.depth.setReversed(!0),ve=new ym(L),z=new S_,B=new d1(L,ge,R,z,_e,st,ve),ye=new Cp(y),be=new hm(y),xe=new pp(L),ct=new yp(L,xe),Se=new _m(L,xe,ve,ct),Ce=new xm(L,Se,xe,ve),it=new bm(L,_e,B),tt=new Sp(z),we=new x_(y,ye,be,ge,_e,ct,tt),Te=new x1(y,z),Ee=new E_,et=new a1(ge),rt=new vp(y,ye,be,R,Ce,f,s),nt=new c1(y,Ce,_e),lt=new S1(L,ve,_e,R),at=new bp(L,ge,ve),ot=new vm(L,ge,ve),ve.programs=we.programs,y.capabilities=_e,y.extensions=ge,y.properties=z,y.renderLists=Ee,y.shadowMap=nt,y.state=R,y.info=ve}ut();let dt=new v1(y,L);function ft(e){e.preventDefault(),console.log(`THREE.WebGLRenderer: Context Lost.`),b=!0}function pt(){console.log(`THREE.WebGLRenderer: Context Restored.`),b=!1;let e=ve.autoReset,t=nt.enabled,n=nt.autoUpdate,r=nt.needsUpdate,i=nt.type;ut(),ve.autoReset=e,nt.enabled=t,nt.autoUpdate=n,nt.needsUpdate=r,nt.type=i}function mt(e){console.error(`THREE.WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function ht(e){let t=e.target;t.removeEventListener(`dispose`,ht),function(e){(function(e){let t=z.get(e).programs;t!==void 0&&(t.forEach(function(e){we.releaseProgram(e)}),e.isShaderMaterial&&we.releaseShaderCache(e))})(e),z.remove(e)}(t)}function gt(e,t,n){e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,tn(e,t,n),e.side=0,e.needsUpdate=!0,tn(e,t,n),e.side=2):tn(e,t,n)}this.xr=dt,this.getContext=function(){return L},this.getContextAttributes=function(){return L.getContextAttributes()},this.forceContextLoss=function(){let e=ge.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=ge.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return P},this.setPixelRatio=function(e){e!==void 0&&(P=e,this.setSize(N,te,!1))},this.getSize=function(e){return e.set(N,te)},this.setSize=function(e,n,r=!0){dt.isPresenting?console.warn(`THREE.WebGLRenderer: Can't change size while VR device is presenting.`):(N=e,te=n,t.width=Math.floor(e*P),t.height=Math.floor(n*P),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),this.setViewport(0,0,e,n))},this.getDrawingBufferSize=function(e){return e.set(N*P,te*P).floor()},this.setDrawingBufferSize=function(e,n,r){N=e,te=n,P=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),this.setViewport(0,0,e,n)},this.getCurrentViewport=function(e){return e.copy(O)},this.getViewport=function(e){return e.copy(ie)},this.setViewport=function(e,t,n,r){e.isVector4?ie.set(e.x,e.y,e.z,e.w):ie.set(e,t,n,r),R.viewport(O.copy(ie).multiplyScalar(P).round())},this.getScissor=function(e){return e.copy(F)},this.setScissor=function(e,t,n,r){e.isVector4?F.set(e.x,e.y,e.z,e.w):F.set(e,t,n,r),R.scissor(A.copy(F).multiplyScalar(P).round())},this.getScissorTest=function(){return I},this.setScissorTest=function(e){R.setScissorTest(I=e)},this.setOpaqueSort=function(e){ne=e},this.setTransparentSort=function(e){re=e},this.getClearColor=function(e){return e.copy(rt.getClearColor())},this.setClearColor=function(){rt.setClearColor.apply(rt,arguments)},this.getClearAlpha=function(){return rt.getClearAlpha()},this.setClearAlpha=function(){rt.setClearAlpha.apply(rt,arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(T!==null){let t=T.texture.format;e=t===1033||t===1031||t===1029}if(e){let e=T.texture.type,t=e===1009||e===1014||e===1012||e===1020||e===1017||e===1018,n=rt.getClearColor(),r=rt.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(p[0]=i,p[1]=a,p[2]=o,p[3]=r,L.clearBufferuiv(L.COLOR,0,p)):(m[0]=i,m[1]=a,m[2]=o,m[3]=r,L.clearBufferiv(L.COLOR,0,m))}else r|=L.COLOR_BUFFER_BIT}t&&(r|=L.DEPTH_BUFFER_BIT),n&&(r|=L.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(0xffffffff)),L.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener(`webglcontextlost`,ft,!1),t.removeEventListener(`webglcontextrestored`,pt,!1),t.removeEventListener(`webglcontextcreationerror`,mt,!1),rt.dispose(),Ee.dispose(),et.dispose(),z.dispose(),ye.dispose(),be.dispose(),Ce.dispose(),ct.dispose(),lt.dispose(),we.dispose(),dt.dispose(),dt.removeEventListener(`sessionstart`,bt),dt.removeEventListener(`sessionend`,xt),St.stop()},this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=fe);let o=i.isMesh&&i.matrixWorld.determinant()<0,s=function(e,t,n,r,i){t.isScene!==!0&&(t=fe),B.resetTextureUnits();let a=t.fog,o=r.isMeshStandardMaterial?t.environment:null,s=T===null?y.outputColorSpace:T.isXRRenderTarget===!0?T.texture.colorSpace:yt,c=(r.isMeshStandardMaterial?be:ye).get(r.envMap||o),l=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,u=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),d=!!n.morphAttributes.position,f=!!n.morphAttributes.normal,p=!!n.morphAttributes.color,m=0;r.toneMapped&&(T===null||T.isXRRenderTarget===!0)&&(m=y.toneMapping);let h=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,_=h===void 0?0:h.length,v=z.get(r),b=g.state.lights;if(oe===!0&&(se===!0||e!==D)){let t=e===D&&r.id===E;tt.setState(r,e,t)}let x=!1;r.version===v.__version?v.needsLights&&v.lightsStateVersion!==b.state.version?x=!0:v.outputColorSpace===s?i.isBatchedMesh&&v.batching===!1||!i.isBatchedMesh&&v.batching===!0||i.isBatchedMesh&&v.batchingColor===!0&&i.colorTexture===null||i.isBatchedMesh&&v.batchingColor===!1&&i.colorTexture!==null||i.isInstancedMesh&&v.instancing===!1||!i.isInstancedMesh&&v.instancing===!0||i.isSkinnedMesh&&v.skinning===!1||!i.isSkinnedMesh&&v.skinning===!0||i.isInstancedMesh&&v.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&v.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&v.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&v.instancingMorph===!1&&i.morphTexture!==null?x=!0:v.envMap===c?r.fog===!0&&v.fog!==a||v.numClippingPlanes!==void 0&&(v.numClippingPlanes!==tt.numPlanes||v.numIntersection!==tt.numIntersection)?x=!0:v.vertexAlphas===l&&v.vertexTangents===u&&v.morphTargets===d&&v.morphNormals===f&&v.morphColors===p&&v.toneMapping===m?v.morphTargetsCount!==_&&(x=!0):x=!0:x=!0:x=!0:(x=!0,v.__version=r.version);let S=v.currentProgram;x===!0&&(S=tn(r,t,i));let C=!1,w=!1,O=!1,k=S.getUniforms(),A=v.uniforms;if(R.useProgram(S.program)&&(O=w=C=!0),r.id!==E&&(E=r.id,w=!0),C||D!==e){R.buffers.depth.getReversed()?(ce.copy(e.projectionMatrix),function(e){let t=e.elements;t[2]=.5*t[2]+.5*t[3],t[6]=.5*t[6]+.5*t[7],t[10]=.5*t[10]+.5*t[11],t[14]=.5*t[14]+.5*t[15]}(ce),function(e){let t=e.elements;t[11]===-1?(t[10]=-t[10]-1,t[14]=-t[14]):(t[10]=-t[10],t[14]=-t[14]+1)}(ce),k.setValue(L,`projectionMatrix`,ce)):k.setValue(L,`projectionMatrix`,e.projectionMatrix),k.setValue(L,`viewMatrix`,e.matrixWorldInverse);let t=k.map.cameraPosition;t!==void 0&&t.setValue(L,ue.setFromMatrixPosition(e.matrixWorld)),_e.logarithmicDepthBuffer&&k.setValue(L,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&k.setValue(L,`isOrthographic`,e.isOrthographicCamera===!0),D!==e&&(D=e,O=w=!0)}if(i.isSkinnedMesh){k.setOptional(L,i,`bindMatrix`),k.setOptional(L,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),k.setValue(L,`boneTexture`,e.boneTexture,B))}i.isBatchedMesh&&(k.setOptional(L,i,`batchingTexture`),k.setValue(L,`batchingTexture`,i._matricesTexture,B),k.setOptional(L,i,`batchingIdTexture`),k.setValue(L,`batchingIdTexture`,i._indirectTexture,B),k.setOptional(L,i,`batchingColorTexture`),i._colorsTexture!==null&&k.setValue(L,`batchingColorTexture`,i._colorsTexture,B));let j=n.morphAttributes;if((j.position!==void 0||j.normal!==void 0||j.color!==void 0)&&it.update(i,n,S),(w||v.receiveShadow!==i.receiveShadow)&&(v.receiveShadow=i.receiveShadow,k.setValue(L,`receiveShadow`,i.receiveShadow)),r.isMeshGouraudMaterial&&r.envMap!==null&&(A.envMap.value=c,A.flipEnvMap.value=c.isCubeTexture&&c.isRenderTargetTexture===!1?-1:1),r.isMeshStandardMaterial&&r.envMap===null&&t.environment!==null&&(A.envMapIntensity.value=t.environmentIntensity),w&&(k.setValue(L,`toneMappingExposure`,y.toneMappingExposure),v.needsLights&&function(e,t){e.ambientLightColor.needsUpdate=t,e.lightProbe.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}(A,O),a&&r.fog===!0&&Te.refreshFogUniforms(A,a),Te.refreshMaterialUniforms(A,r,P,te,g.state.transmissionRenderTarget[e.id]),Eg.upload(L,nn(v),A,B)),r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(Eg.upload(L,nn(v),A,B),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&k.setValue(L,`center`,i.center),k.setValue(L,`modelViewMatrix`,i.modelViewMatrix),k.setValue(L,`normalMatrix`,i.normalMatrix),k.setValue(L,`modelMatrix`,i.matrixWorld),r.isShaderMaterial||r.isRawShaderMaterial){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];lt.update(n,S),lt.bind(n,S)}}return S}(e,t,n,r,i);R.setMaterial(r,o);let c=n.index,l=1;if(r.wireframe===!0){if((c=Se.getWireframeAttribute(n))===void 0)return;l=2}let u=n.drawRange,d=n.attributes.position,f=u.start*l,p=(u.start+u.count)*l;a!==null&&(f=Math.max(f,a.start*l),p=Math.min(p,(a.start+a.count)*l)),c===null?d!=null&&(f=Math.max(f,0),p=Math.min(p,d.count)):(f=Math.max(f,0),p=Math.min(p,c.count));let m=p-f;if(m<0||m===1/0)return;ct.setup(i,r,s,n,c);let h,_=at;if(c!==null&&(h=xe.get(c),(_=ot).setIndex(h)),i.isMesh)r.wireframe===!0?(R.setLineWidth(r.wireframeLinewidth*me()),_.setMode(L.LINES)):_.setMode(L.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),R.setLineWidth(e*me()),i.isLineSegments?_.setMode(L.LINES):i.isLineLoop?_.setMode(L.LINE_LOOP):_.setMode(L.LINE_STRIP)}else i.isPoints?_.setMode(L.POINTS):i.isSprite&&_.setMode(L.TRIANGLES);if(i.isBatchedMesh){if(i._multiDrawInstances!==null)_.renderMultiDrawInstances(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount,i._multiDrawInstances);else if(ge.get(`WEBGL_multi_draw`))_.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=c?xe.get(c).bytesPerElement:1,o=z.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(L,`_gl_DrawID`,r),_.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)_.renderInstances(f,m,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);_.renderInstances(f,m,t)}else _.render(f,m)},this.compile=function(e,t,n=null){n===null&&(n=e),g=et.get(n),g.init(t),v.push(g),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(g.pushLight(e),e.castShadow&&g.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(g.pushLight(e),e.castShadow&&g.pushShadow(e))}),g.setupLights();let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let t=e.material;if(t){if(Array.isArray(t))for(let i=0;i<t.length;i++){let a=t[i];gt(a,n,e),r.add(a)}else gt(t,n,e),r.add(t)}}),v.pop(),g=null,r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){z.get(e).currentProgram.isReady()&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}ge.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let _t=null;function bt(){St.stop()}function xt(){St.start()}let St=new fp;function Ct(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLight)g.pushLight(e),e.castShadow&&g.pushShadow(e);else if(e.isSprite){if(!e.frustumCulled||ae.intersectsSprite(e)){r&&de.setFromMatrixPosition(e.matrixWorld).applyMatrix4(le);let t=Ce.update(e),i=e.material;i.visible&&h.push(e,t,i,n,de.z,null)}}else if((e.isMesh||e.isLine||e.isPoints)&&(!e.frustumCulled||ae.intersectsObject(e))){let t=Ce.update(e),i=e.material;if(r&&(e.boundingSphere===void 0?(t.boundingSphere===null&&t.computeBoundingSphere(),de.copy(t.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),de.copy(e.boundingSphere.center)),de.applyMatrix4(e.matrixWorld).applyMatrix4(le)),Array.isArray(i)){let r=t.groups;for(let a=0,o=r.length;a<o;a++){let o=r[a],s=i[o.materialIndex];s&&s.visible&&h.push(e,t,s,n,de.z,o)}}else i.visible&&h.push(e,t,i,n,de.z,null)}}let i=e.children;for(let e=0,a=i.length;e<a;e++)Ct(i[e],t,n,r)}function wt(e,t,n,r){let i=e.opaque,a=e.transmissive,o=e.transparent;g.setupLightsView(n),oe===!0&&tt.setGlobalState(y.clippingPlanes,n),r&&R.viewport(O.copy(r)),i.length>0&&Et(i,t,n),a.length>0&&Et(a,t,n),o.length>0&&Et(o,t,n),R.buffers.depth.setTest(!0),R.buffers.depth.setMask(!0),R.buffers.color.setMask(!0),R.setPolygonOffset(!1)}function Tt(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;g.state.transmissionRenderTarget[r.id]===void 0&&(g.state.transmissionRenderTarget[r.id]=new tr(1,1,{generateMipmaps:!0,type:ge.has(`EXT_color_buffer_half_float`)||ge.has(`EXT_color_buffer_float`)?k:S,minFilter:x,samples:4,stencilBuffer:i,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:G.workingColorSpace}));let a=g.state.transmissionRenderTarget[r.id],o=r.viewport||O;a.setSize(o.z,o.w);let s=y.getRenderTarget();y.setRenderTarget(a),y.getClearColor(ee),(M=y.getClearAlpha())<1&&y.setClearColor(0xffffff,.5),y.clear(),pe&&rt.render(n);let c=y.toneMapping;y.toneMapping=0;let l=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),g.setupLightsView(r),oe===!0&&tt.setGlobalState(y.clippingPlanes,r),Et(e,n,r),B.updateMultisampleRenderTarget(a),B.updateRenderTargetMipmap(a),ge.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let a=t[i],o=a.object,s=a.geometry,c=a.material,l=a.group;if(c.side===2&&o.layers.test(r.layers)){let t=c.side;c.side=1,c.needsUpdate=!0,en(o,n,r,s,c,l),c.side=t,c.needsUpdate=!0,e=!0}}e===!0&&(B.updateMultisampleRenderTarget(a),B.updateRenderTargetMipmap(a))}y.setRenderTarget(s),y.setClearColor(ee,M),l!==void 0&&(r.viewport=l),y.toneMapping=c}function Et(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],o=a.object,s=a.geometry,c=r===null?a.material:r,l=a.group;o.layers.test(n.layers)&&en(o,t,n,s,c,l)}}function en(e,t,n,r,i,a){e.onBeforeRender(y,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(y,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,y.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,y.renderBufferDirect(n,t,r,i,e,a),i.side=2):y.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(y,t,n,r,i,a)}function tn(e,t,n){t.isScene!==!0&&(t=fe);let r=z.get(e),i=g.state.lights,a=g.state.shadowsArray,o=i.state.version,s=we.getParameters(e,i.state,a,t,n),c=we.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial?t.environment:null,r.fog=t.fog,r.envMap=(e.isMeshStandardMaterial?be:ye).get(e.envMap||r.environment),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,ht),l=new Map,r.programs=l);let u=l.get(c);if(u!==void 0){if(r.currentProgram===u&&r.lightsStateVersion===o)return rn(e,s),u}else s.uniforms=we.getUniforms(e),e.onBeforeCompile(s,y),u=we.acquireProgram(s,c),l.set(c,u),r.uniforms=s.uniforms;let d=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(d.clippingPlanes=tt.uniform),rn(e,s),r.needsLights=e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0,r.lightsStateVersion=o,r.needsLights&&(d.ambientLightColor.value=i.state.ambient,d.lightProbe.value=i.state.probe,d.directionalLights.value=i.state.directional,d.directionalLightShadows.value=i.state.directionalShadow,d.spotLights.value=i.state.spot,d.spotLightShadows.value=i.state.spotShadow,d.rectAreaLights.value=i.state.rectArea,d.ltc_1.value=i.state.rectAreaLTC1,d.ltc_2.value=i.state.rectAreaLTC2,d.pointLights.value=i.state.point,d.pointLightShadows.value=i.state.pointShadow,d.hemisphereLights.value=i.state.hemi,d.directionalShadowMap.value=i.state.directionalShadowMap,d.directionalShadowMatrix.value=i.state.directionalShadowMatrix,d.spotShadowMap.value=i.state.spotShadowMap,d.spotLightMatrix.value=i.state.spotLightMatrix,d.spotLightMap.value=i.state.spotLightMap,d.pointShadowMap.value=i.state.pointShadowMap,d.pointShadowMatrix.value=i.state.pointShadowMatrix),r.currentProgram=u,r.uniformsList=null,u}function nn(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=Eg.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function rn(e,t){let n=z.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}St.setAnimationLoop(function(e){_t&&_t(e)}),typeof self<`u`&&St.setContext(self),this.setAnimationLoop=function(e){_t=e,dt.setAnimationLoop(e),e===null?St.stop():St.start()},dt.addEventListener(`sessionstart`,bt),dt.addEventListener(`sessionend`,xt),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){console.error(`THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(b===!0)return;if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),dt.enabled===!0&&dt.isPresenting===!0&&(dt.cameraAutoUpdate===!0&&dt.updateCamera(t),t=dt.getCamera()),e.isScene===!0&&e.onBeforeRender(y,e,t,T),g=et.get(e,v.length),g.init(t),v.push(g),le.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),ae.setFromProjectionMatrix(le),se=this.localClippingEnabled,oe=tt.init(this.clippingPlanes,se),h=Ee.get(e,_.length),h.init(),_.push(h),dt.enabled===!0&&dt.isPresenting===!0){let e=y.xr.getDepthSensingMesh();e!==null&&Ct(e,t,-1/0,y.sortObjects)}Ct(e,t,0,y.sortObjects),h.finish(),y.sortObjects===!0&&h.sort(ne,re),(pe=dt.enabled===!1||dt.isPresenting===!1||dt.hasDepthSensing()===!1)&&rt.addToRenderList(h,e),this.info.render.frame++,oe===!0&&tt.beginShadows();let n=g.state.shadowsArray;nt.render(n,e,t),oe===!0&&tt.endShadows(),this.info.autoReset===!0&&this.info.reset();let r=h.opaque,i=h.transmissive;if(g.setupLights(),t.isArrayCamera){let n=t.cameras;if(i.length>0)for(let t=0,a=n.length;t<a;t++)Tt(r,i,e,n[t]);pe&&rt.render(e);for(let t=0,r=n.length;t<r;t++){let r=n[t];wt(h,e,r,r.viewport)}}else i.length>0&&Tt(r,i,e,t),pe&&rt.render(e),wt(h,e,t);T!==null&&(B.updateMultisampleRenderTarget(T),B.updateRenderTargetMipmap(T)),e.isScene===!0&&e.onAfterRender(y,e,t),ct.resetDefaultState(),E=-1,D=null,v.pop(),v.length>0?(g=v[v.length-1],oe===!0&&tt.setGlobalState(y.clippingPlanes,g.state.camera)):g=null,_.pop(),h=_.length>0?_[_.length-1]:null},this.getActiveCubeFace=function(){return C},this.getActiveMipmapLevel=function(){return w},this.getRenderTarget=function(){return T},this.setRenderTargetTextures=function(e,t,n){z.get(e.texture).__webglTexture=t,z.get(e.depthTexture).__webglTexture=n;let r=z.get(e);r.__hasExternalTextures=!0,r.__autoAllocateDepthBuffer=n===void 0,r.__autoAllocateDepthBuffer||ge.has(`WEBGL_multisampled_render_to_texture`)===!0&&(console.warn(`THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided`),r.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(e,t){let n=z.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0},this.setRenderTarget=function(e,t=0,n=0){T=e,C=t,w=n;let r=!0,i=null,a=!1,o=!1;if(e){let s=z.get(e);if(s.__useDefaultFramebuffer!==void 0)R.bindFramebuffer(L.FRAMEBUFFER,null),r=!1;else if(s.__webglFramebuffer===void 0)B.setupRenderTarget(e);else if(s.__hasExternalTextures)B.rebindTextures(e,z.get(e.texture).__webglTexture,z.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(s.__boundDepthTexture!==t){if(t!==null&&z.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.`);B.setupDepthRenderbuffer(e)}}let c=e.texture;(c.isData3DTexture||c.isDataArrayTexture||c.isCompressedArrayTexture)&&(o=!0);let l=z.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(i=Array.isArray(l[t])?l[t][n]:l[t],a=!0):i=e.samples>0&&B.useMultisampledRTT(e)===!1?z.get(e).__webglMultisampledFramebuffer:Array.isArray(l)?l[n]:l,O.copy(e.viewport),A.copy(e.scissor),j=e.scissorTest}else O.copy(ie).multiplyScalar(P).floor(),A.copy(F).multiplyScalar(P).floor(),j=I;if(R.bindFramebuffer(L.FRAMEBUFFER,i)&&r&&R.drawBuffers(e,i),R.viewport(O),R.scissor(A),R.setScissorTest(j),a){let r=z.get(e.texture);L.framebufferTexture2D(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(o){let r=z.get(e.texture),i=t||0;L.framebufferTextureLayer(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,r.__webglTexture,n||0,i)}E=-1},this.readRenderTargetPixels=function(e,t,n,r,i,a,o){if(!(e&&e.isWebGLRenderTarget)){console.error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let s=z.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(s=s[o]),s){R.bindFramebuffer(L.FRAMEBUFFER,s);try{let o=e.texture,s=o.format,c=o.type;if(!_e.textureFormatReadable(s)){console.error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(!_e.textureTypeReadable(c)){console.error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&L.readPixels(t,n,r,i,st.convert(s),st.convert(c),a)}finally{let e=T===null?null:z.get(T).__webglFramebuffer;R.bindFramebuffer(L.FRAMEBUFFER,e)}}},this.readRenderTargetPixelsAsync=async function(e,t,n,r,i,a,o){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let s=z.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(s=s[o]),s){let o=e.texture,c=o.format,l=o.type;if(!_e.textureFormatReadable(c))throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(!_e.textureTypeReadable(l))throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);if(t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i){R.bindFramebuffer(L.FRAMEBUFFER,s);let e=L.createBuffer();L.bindBuffer(L.PIXEL_PACK_BUFFER,e),L.bufferData(L.PIXEL_PACK_BUFFER,a.byteLength,L.STREAM_READ),L.readPixels(t,n,r,i,st.convert(c),st.convert(l),0);let o=T===null?null:z.get(T).__webglFramebuffer;R.bindFramebuffer(L.FRAMEBUFFER,o);let u=L.fenceSync(L.SYNC_GPU_COMMANDS_COMPLETE,0);return L.flush(),await function(e,t,n){return new Promise(function(r,i){function a(){switch(e.clientWaitSync(t,e.SYNC_FLUSH_COMMANDS_BIT,0)){case e.WAIT_FAILED:i();break;case e.TIMEOUT_EXPIRED:setTimeout(a,n);break;default:r()}}setTimeout(a,n)})}(L,u,4),L.bindBuffer(L.PIXEL_PACK_BUFFER,e),L.getBufferSubData(L.PIXEL_PACK_BUFFER,0,a),L.deleteBuffer(e),L.deleteSync(u),a}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){e.isTexture!==!0&&(mn(`WebGLRenderer: copyFramebufferToTexture function signature has changed.`),t=arguments[0]||null,e=arguments[1]);let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;B.setTexture2D(e,0),L.copyTexSubImage2D(L.TEXTURE_2D,n,0,0,o,s,i,a),R.unbindTexture()};let an=L.createFramebuffer(),V=L.createFramebuffer();this.copyTextureToTexture=function(e,t,n=null,r=null,i=0,a=null){e.isTexture!==!0&&(mn(`WebGLRenderer: copyTextureToTexture function signature has changed.`),r=arguments[0]||null,e=arguments[1],t=arguments[2],a=arguments[3]||0,n=null),a===null&&(i===0?a=0:(mn(`WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels.`),a=i,i=0));let o,s,c,l,u,d,f,p,m,h=e.isCompressedTexture?e.mipmaps[a]:e.image;if(n!==null)o=n.max.x-n.min.x,s=n.max.y-n.min.y,c=n.isBox3?n.max.z-n.min.z:1,l=n.min.x,u=n.min.y,d=n.isBox3?n.min.z:0;else{let t=2**-i;o=Math.floor(h.width*t),s=Math.floor(h.height*t),c=e.isDataArrayTexture?h.depth:e.isData3DTexture?Math.floor(h.depth*t):1,d=u=l=0}r===null?m=p=f=0:(f=r.x,p=r.y,m=r.z);let g=st.convert(t.format),_=st.convert(t.type),v;t.isData3DTexture?(B.setTexture3D(t,0),v=L.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(B.setTexture2DArray(t,0),v=L.TEXTURE_2D_ARRAY):(B.setTexture2D(t,0),v=L.TEXTURE_2D),L.pixelStorei(L.UNPACK_FLIP_Y_WEBGL,t.flipY),L.pixelStorei(L.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),L.pixelStorei(L.UNPACK_ALIGNMENT,t.unpackAlignment);let y=L.getParameter(L.UNPACK_ROW_LENGTH),b=L.getParameter(L.UNPACK_IMAGE_HEIGHT),x=L.getParameter(L.UNPACK_SKIP_PIXELS),S=L.getParameter(L.UNPACK_SKIP_ROWS),C=L.getParameter(L.UNPACK_SKIP_IMAGES);L.pixelStorei(L.UNPACK_ROW_LENGTH,h.width),L.pixelStorei(L.UNPACK_IMAGE_HEIGHT,h.height),L.pixelStorei(L.UNPACK_SKIP_PIXELS,l),L.pixelStorei(L.UNPACK_SKIP_ROWS,u),L.pixelStorei(L.UNPACK_SKIP_IMAGES,d);let w=e.isDataArrayTexture||e.isData3DTexture,T=t.isDataArrayTexture||t.isData3DTexture;if(e.isDepthTexture){let n=z.get(e),r=z.get(t),h=z.get(n.__renderTarget),g=z.get(r.__renderTarget);R.bindFramebuffer(L.READ_FRAMEBUFFER,h.__webglFramebuffer),R.bindFramebuffer(L.DRAW_FRAMEBUFFER,g.__webglFramebuffer);for(let n=0;n<c;n++)w&&(L.framebufferTextureLayer(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,z.get(e).__webglTexture,i,d+n),L.framebufferTextureLayer(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,z.get(t).__webglTexture,a,m+n)),L.blitFramebuffer(l,u,o,s,f,p,o,s,L.DEPTH_BUFFER_BIT,L.NEAREST);R.bindFramebuffer(L.READ_FRAMEBUFFER,null),R.bindFramebuffer(L.DRAW_FRAMEBUFFER,null)}else if(i!==0||e.isRenderTargetTexture||z.has(e)){let n=z.get(e),r=z.get(t);R.bindFramebuffer(L.READ_FRAMEBUFFER,an),R.bindFramebuffer(L.DRAW_FRAMEBUFFER,V);for(let e=0;e<c;e++)w?L.framebufferTextureLayer(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,n.__webglTexture,i,d+e):L.framebufferTexture2D(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,n.__webglTexture,i),T?L.framebufferTextureLayer(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,r.__webglTexture,a,m+e):L.framebufferTexture2D(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,r.__webglTexture,a),i===0?T?L.copyTexSubImage3D(v,a,f,p,m+e,l,u,o,s):L.copyTexSubImage2D(v,a,f,p,l,u,o,s):L.blitFramebuffer(l,u,o,s,f,p,o,s,L.COLOR_BUFFER_BIT,L.NEAREST);R.bindFramebuffer(L.READ_FRAMEBUFFER,null),R.bindFramebuffer(L.DRAW_FRAMEBUFFER,null)}else T?e.isDataTexture||e.isData3DTexture?L.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h.data):t.isCompressedArrayTexture?L.compressedTexSubImage3D(v,a,f,p,m,o,s,c,g,h.data):L.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h):e.isDataTexture?L.texSubImage2D(L.TEXTURE_2D,a,f,p,o,s,g,_,h.data):e.isCompressedTexture?L.compressedTexSubImage2D(L.TEXTURE_2D,a,f,p,h.width,h.height,g,h.data):L.texSubImage2D(L.TEXTURE_2D,a,f,p,o,s,g,_,h);L.pixelStorei(L.UNPACK_ROW_LENGTH,y),L.pixelStorei(L.UNPACK_IMAGE_HEIGHT,b),L.pixelStorei(L.UNPACK_SKIP_PIXELS,x),L.pixelStorei(L.UNPACK_SKIP_ROWS,S),L.pixelStorei(L.UNPACK_SKIP_IMAGES,C),a===0&&t.generateMipmaps&&L.generateMipmap(v),R.unbindTexture()},this.copyTextureToTexture3D=function(e,t,n=null,r=null,i=0){return e.isTexture!==!0&&(mn(`WebGLRenderer: copyTextureToTexture3D function signature has changed.`),n=arguments[0]||null,r=arguments[1]||null,e=arguments[2],t=arguments[3],i=arguments[4]||0),mn(`WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.`),this.copyTextureToTexture(e,t,n,r,i)},this.initRenderTarget=function(e){z.get(e).__webglFramebuffer===void 0&&B.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?B.setTextureCube(e,0):e.isData3DTexture?B.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?B.setTexture2DArray(e,0):B.setTexture2D(e,0),R.unbindTexture()},this.resetState=function(){C=0,w=0,T=null,R.reset(),ct.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return Tt}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorspace=G._getDrawingBufferColorSpace(e),t.unpackColorSpace=G._getUnpackColorSpace()}},w1=new Float32Array(40),T1={dir:new K(.5,.6,.5).normalize(),near:40,far:150,haze:new J(0xf4d9b8),mid:new J(0xf4d9b8),midAmount:0,glow:new J(0xffe0b0),glowAmount:0,rim:new J(0xffffff),rimAmount:0,baseY:-1,falloff:.3,ground:0,patches:0,patchSize:16,cutU:-1e6,cutV:0,revealU:1e6,drift:0,lamp:new K,lampColor:new J(1,1,1),lampPower:0},E1=`
  uniform vec4 uAtmos[10];
  vec3 airColor(vec3 dir) {
    float k = max(dot(dir.xz, uAtmos[7].yz), 0.0) * inversesqrt(dot(dir.xz, dir.xz) + 1e-8);
    float k2 = k * k;
    float k4 = k2 * k2;
    float low = 1.0 - smoothstep(0.0, 0.55, abs(dir.y));
    return uAtmos[1].rgb + uAtmos[2].rgb * uAtmos[0].w * (k4 * k4 * k2 * 0.75 + k2 * 0.25) * low;
  }`,e0={value:w1},t0=!1;function n0(e){e.updateMatrixWorld(!0);let t=new Map,n=new sr;e.traverse(e=>{let r=e.material;if(!r)return;let i=1/0;e.isMesh&&e.geometry.getAttribute(`position`)&&(e.isInstancedMesh?(e.computeBoundingBox(),e.boundingBox&&n.copy(e.boundingBox)):(e.geometry.computeBoundingBox(),n.copy(e.geometry.boundingBox)),i=n.applyMatrix4(e.matrixWorld).max.y);for(let e of Array.isArray(r)?r:[r])t.set(e,Math.max(t.get(e)??-1/0,i))});for(let[e,n]of t){let t={...e.defines??{}};e.blending===2&&(t.ATMOS_ADD=``),n<1.3&&(t.ATMOS_KEEP=``),e.defines=t,e.needsUpdate=!0}}function r0(e){return e.defines={...e.defines??{},ATMOS_KEEP:``},e}function i0(e,t=!1){let n=e[0].index!==null,r=new Set(Object.keys(e[0].attributes)),i=new Set(Object.keys(e[0].morphAttributes)),a={},o={},s=e[0].morphTargetsRelative,c=new ho,l=0;for(let u=0;u<e.length;++u){let d=e[u],f=0;if(n!==(d.index!==null))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them.`),null;for(let e in d.attributes){if(!r.has(e))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure "`+e+`" attribute exists among all geometries, or in none of them.`),null;a[e]===void 0&&(a[e]=[]),a[e].push(d.attributes[e]),f++}if(f!==r.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of attributes.`),null;if(s!==d.morphTargetsRelative)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. .morphTargetsRelative must be consistent throughout all geometries.`),null;for(let e in d.morphAttributes){if(!i.has(e))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`.  .morphAttributes must be consistent throughout all geometries.`),null;o[e]===void 0&&(o[e]=[]),o[e].push(d.morphAttributes[e])}if(t){let e;if(n)e=d.index.count;else if(d.attributes.position!==void 0)e=d.attributes.position.count;else return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. The geometry must have either an index or a position attribute`),null;c.addGroup(l,e,u),l+=e}}if(n){let t=0,n=[];for(let r=0;r<e.length;++r){let i=e[r].index;for(let e=0;e<i.count;++e)n.push(i.getX(e)+t);t+=e[r].attributes.position.count}c.setIndex(n)}for(let e in a){let t=a0(a[e]);if(!t)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` attribute.`),null;c.setAttribute(e,t)}for(let e in o){let t=o[e][0].length;if(t===0)break;c.morphAttributes=c.morphAttributes||{},c.morphAttributes[e]=[];for(let n=0;n<t;++n){let t=[];for(let r=0;r<o[e].length;++r)t.push(o[e][r][n]);let r=a0(t);if(!r)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` morphAttribute.`),null;c.morphAttributes[e].push(r)}}return c}function a0(e){let t,n,r,i=-1,a=0;for(let o=0;o<e.length;++o){let s=e[o];if(t===void 0&&(t=s.array.constructor),t!==s.array.constructor)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes.`),null;if(n===void 0&&(n=s.itemSize),n!==s.itemSize)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes.`),null;if(r===void 0&&(r=s.normalized),r!==s.normalized)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes.`),null;if(i===-1&&(i=s.gpuType),i!==s.gpuType)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes.`),null;a+=s.count*n}let o=new t(a),s=new io(o,n,r),c=0;for(let t=0;t<e.length;++t){let r=e[t];if(r.isInterleavedBufferAttribute){let e=c/n;for(let t=0,i=r.count;t<i;t++)for(let i=0;i<n;i++){let n=r.getComponent(t,i);s.setComponent(t+e,i,n)}}else o.set(r.array,c);c+=r.count*n}return i!==void 0&&(s.gpuType=i),s}function o0(e){"@babel/helpers - typeof";return o0=typeof Symbol==`function`&&typeof Symbol.iterator==`symbol`?function(e){return typeof e}:function(e){return e&&typeof Symbol==`function`&&e.constructor===Symbol&&e!==Symbol.prototype?`symbol`:typeof e},o0(e)}function Q(e,t,n){return(t=function(e){var t=function(e,t){if(o0(e)!=`object`||!e)return e;var n;if(typeof Symbol<`u`&&(n=e[Symbol.toPrimitive])!==void 0){var r=n.call(e,t);if(o0(r)!=`object`)return r;throw TypeError(`@@toPrimitive must return a primitive value.`)}return String(e)}(e,`string`);return o0(t)==`symbol`?t:t+``}(t))in e?Object.defineProperty(e,t,{value:n,enumerable:!0,configurable:!0,writable:!0}):e[t]=n,e}var s0=new J,c0=new J;function l0(e,t,n,r=0){let i=e.getAttribute(`position`),a=new Float32Array(i.count*3);s0.set(t);let o=0,s=1;n!==void 0&&(e.computeBoundingBox(),o=e.boundingBox.min.y,s=e.boundingBox.max.y,c0.set(n));for(let e=0;e<i.count;e++){let t=s0.r,c=s0.g,l=s0.b;if(n!==void 0){let n=s>o?(i.getY(e)-o)/(s-o):1;t=c0.r+(s0.r-c0.r)*n,c=c0.g+(s0.g-c0.g)*n,l=c0.b+(s0.b-c0.b)*n}if(r){let n=1+(u0(e*12.9898+i.getX(e)*78.233+i.getZ(e)*37.719)-.5)*r;t*=n,c*=n,l*=n}a[e*3]=t,a[e*3+1]=c,a[e*3+2]=l}return e.setAttribute(`color`,new io(a,3)),e}function u0(e){let t=Math.sin(e)*43758.5453123;return t-Math.floor(t)}function d0(e){let t=e>>>0;return()=>{t=t+0x6d2b79f5>>>0;let e=t;return e=Math.imul(e^e>>>15,e|1),(((e^=e+Math.imul(e^e>>>7,e|61))^e>>>14)>>>0)/4294967296}}var f0=new q,p0=new ir,m0=new gi,h0=new K,g0=new K;function _0(e,t=new q){return h0.set(...e.p??[0,0,0]),m0.set(...e.r??[0,0,0]),p0.setFromEuler(m0),typeof e.s==`number`?g0.setScalar(e.s):g0.set(...e.s??[1,1,1]),t.compose(h0,p0,g0)}function v0(e,t){return e.applyMatrix4(_0(t,f0))}var y0=class{constructor(){Q(this,`parts`,[])}add(e,t,n,r,i=0){let a=e.index?e.toNonIndexed():e;a===e&&(a=e.clone()),n&&v0(a,n),l0(a,t,r,i);for(let e of Object.keys(a.attributes))e!==`position`&&e!==`normal`&&e!==`color`&&a.deleteAttribute(e);return a.getAttribute(`normal`)||a.computeVertexNormals(),this.parts.push(a),this}addRaw(e,t){let n=e.index?e.toNonIndexed():e.clone();t&&v0(n,t);for(let e of Object.keys(n.attributes))e!==`position`&&e!==`normal`&&e!==`color`&&n.deleteAttribute(e);return this.parts.push(n),this}get empty(){return this.parts.length===0}build(){if(!this.parts.length)return new ho;let e=i0(this.parts,!1);for(let e of this.parts)e.dispose();return this.parts=[],e}},b0=class{constructor(e,t,n=!1){Q(this,`geometry`,void 0),Q(this,`material`,void 0),Q(this,`useGrow`,void 0),Q(this,`mats`,[]),Q(this,`cols`,[]),Q(this,`grow`,[]),Q(this,`count`,0),this.geometry=e,this.material=t,this.useGrow=n}add(e,t,n=-1e6){let r=e instanceof q?e:_0(e,f0);for(let e=0;e<16;e++)this.mats.push(r.elements[e]);s0.set(t??0xffffff),this.cols.push(s0.r,s0.g,s0.b),this.grow.push(n),this.count++}build(e=!0,t=!0){let n=new Cc(this.geometry,this.material,Math.max(1,this.count));return n.count=this.count,n.instanceMatrix.array.set(this.mats),n.instanceMatrix.needsUpdate=!0,n.instanceColor=new hc(new Float32Array(this.cols.length?this.cols:[1,1,1]),3),this.useGrow&&this.geometry.setAttribute(`aGrow`,new hc(new Float32Array(this.grow.length?this.grow:[0]),1)),n.castShadow=e,n.receiveShadow=t,n.computeBoundingSphere(),n.frustumCulled=!1,n}};function x0(){return{uSong:{value:-1e6},uTime:{value:0},uSway:{value:1},uPulse:{value:0}}}function S0(e,t,n={}){let r=(n.duration??1.2).toFixed(3),i=(n.minScale??0).toFixed(3),a=(n.sway??0).toFixed(3),o=(n.rise??0).toFixed(3);return e.onBeforeCompile=e=>{e.uniforms.uSong=t.uSong,e.uniforms.uTime=t.uTime,e.uniforms.uSway=t.uSway,e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
attribute float aGrow;
uniform float uSong;
uniform float uTime;
uniform float uSway;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
        float gT = clamp((uSong - aGrow) / ${r}, 0.0, 1.0);
        float gE = 1.0 - pow(1.0 - gT, 3.0);
        gE += sin(gT * 3.14159) * 0.12 * (1.0 - gT);
        transformed *= mix(${i}, 1.0, gE);
        transformed.y -= (1.0 - gE) * ${o};
        #ifdef USE_INSTANCING
        float swPh = instanceMatrix[3].x * 0.37 + instanceMatrix[3].z * 0.29;
        transformed.x += sin(uTime * 1.1 + swPh) * ${a} * uSway * max(position.y, 0.0);
        transformed.z += cos(uTime * 0.9 + swPh * 1.3) * ${a} * uSway * 0.6 * max(position.y, 0.0);
        #endif`)},e.customProgramCacheKey=()=>`grow-${r}-${i}-${a}-${o}`,e}function C0(e,t,n=24,r=6,i=!1){return new Td(new Sl(e.map(e=>new K(...e)),i,`catmullrom`,.5),n,t,r,i)}function w0(e,t=20){return new lu(e.map(([e,t])=>new U(e,t)),t)}function T0(e,t,n,r=.06){let i=Math.min(r,e/2-.001,n/2-.001,t/2-.001),a=new hu,o=e/2-i,s=n/2-i;a.moveTo(-o,-s),a.lineTo(o,-s),a.lineTo(o,s),a.lineTo(-o,s),a.closePath();let c=new _d(a,{depth:t-2*i,bevelEnabled:!0,bevelThickness:i,bevelSize:i,bevelSegments:1,steps:1});return c.rotateX(-Math.PI/2),c.translate(0,i,0),c}function E0(e,t,n=.25,r=4){let i=[],a=[];for(let a=0;a<=r;a++){let o=a/r,s=t*Math.sin(Math.PI*Math.min(1,o*.9+.08))*(1-o*.35),c=e*o,l=n*e*o*o;i.push(-s/2,c,l,0,c,l-s*.18,s/2,c,l)}for(let e=0;e<r;e++){let t=e*3,n=t+3;a.push(t,t+1,n+1,t,n+1,n,t+1,t+2,n+2,t+1,n+2,n+1)}let o=new ho;return o.setAttribute(`position`,new Y(i,3)),o.setIndex(a),o.computeVertexNormals(),o}function ev(e){let t=new Set,n=new Set;e.traverse(e=>{e.geometry&&!t.has(e.geometry)&&(t.add(e.geometry),e.geometry.dispose());let r=Array.isArray(e.material)?e.material:e.material?[e.material]:[];for(let e of r)if(!n.has(e)){n.add(e);for(let t of Object.values(e))t&&t.isTexture&&t.dispose();e.dispose()}})}var tv={wall:0xd8c9ad,wallLow:0xb9a98c,roof:0xa8604c,cutaway:7312301,glass:0xa9e2ee,pillar:9077108,pillarTop:0xb5ab9b,post:5984584,stud:0xfff2b8,lamp:0xff9d2e};function nv(e,t){let n=new dl;n.name=`trial`;let r=[],i=(e,t,i,a=!0)=>{if(r.push(t),!i)return;let o=new es(e.build(),t);o.castShadow=a,o.receiveShadow=a,r.push(o.geometry),n.add(o)},a=e=>new ns(e.maxX-e.minX,e.y1-e.y0,e.maxZ-e.minZ),o=e=>[(e.minX+e.maxX)/2,(e.y0+e.y1)/2,(e.minZ+e.maxZ)/2],s=new y0,c=new y0,l=new y0,u={solid:0,cut:0,glass:0};for(let t of e.boxes)if(t.kind===`cutaway`)c.add(a(t),tv.cutaway,{p:o(t)}),u.cut++;else if(t.kind===`glass`)l.add(a(t),tv.glass,{p:o(t)}),u.glass++;else{let e=t.role===`roof`?tv.roof:t.role===`pillar`?tv.pillarTop:tv.wall,n=t.role===`roof`?tv.roof:t.role===`pillar`?tv.pillar:tv.wallLow;s.add(a(t),e,{p:o(t)},n),u.solid++}i(s,r0(new ef({vertexColors:!0,roughness:.9})),u.solid),i(c,new ef({vertexColors:!0,roughness:.85}),u.cut),i(l,r0(new ef({vertexColors:!0,roughness:.3,transparent:!0,opacity:.45,depthWrite:!1})),u.glass,!1);let d=new y0;for(let n of e.posts){let e=n.h-t.groundY;d.add(new du(.09,.11,e,6),tv.post,{p:[n.x,t.groundY+e/2,n.z]})}i(d,e.id===`cutaway`?new ef({vertexColors:!0,roughness:.8}):r0(new ef({vertexColors:!0,roughness:.8})),e.posts.length);let f=new y0;for(let t of e.studs)f.add(new du(.22,.22,.06,4),tv.stud,{p:[t.x,t.y+.04,t.z]});i(f,r0(new to({vertexColors:!0,toneMapped:!1})),e.studs.length,!1);let p=new y0;for(let t of e.lamps)p.add(new bd(.34),tv.lamp,{p:[t.x,.24,t.z],s:[1,.55,1]});if(i(p,new to({vertexColors:!0,toneMapped:!1,fog:!1}),e.lamps.length,!1),e.reveal!==null&&t.road){for(let e of t.road.materials)e.defines={...e.defines??{},ATMOS_REVEAL:``},e.needsUpdate=!0;for(let e of t.road.meshes)e.castShadow=!1}let m=t.fog?{near:t.fog.near,far:t.fog.far}:null;return{group:n,debug:{boxes:e.boxes.length,studs:e.studs.length,lamps:e.lamps.length,devices:e.count,covered:e.covered},update(n){if(e.sight!==null&&t.fog&&m){if(n.cleared)t.fog.near=m.near,t.fog.far=m.far;else{let r=Math.hypot(n.cameraPos.x-n.headX,n.cameraPos.y-.35,n.cameraPos.z-n.headZ);t.fog.near=r+e.sight*.45,t.fog.far=r+e.sight}}T1.revealU=e.reveal===null||n.cleared?1e6:n.headU+e.reveal},dispose(){for(let e of r)e.dispose();T1.revealU=1e6,t.fog&&m&&(t.fog.near=m.near,t.fog.far=m.far)}}}var rv=class{constructor(e=.03,t=.05){Q(this,`smoothing`,void 0),Q(this,`snapThreshold`,void 0),Q(this,`offset`,null),Q(this,`snaps`,0),Q(this,`lastErrorSec`,0),this.smoothing=e,this.snapThreshold=t}update(e,t){let n=t-e;if(this.offset===null){this.offset=n;return}let r=n-this.offset;this.lastErrorSec=r,Math.abs(r)>this.snapThreshold?(this.offset=n,this.snaps++):this.offset+=r*this.smoothing}toAudio(e){return e+(this.offset??0)}reset(){this.offset=null,this.snaps=0,this.lastErrorSec=0}};function iv(e,t,n){return e-t+n}var av=class{constructor(){Q(this,`ctx`,null),Q(this,`master`,void 0),Q(this,`musicGain`,void 0),Q(this,`sfxGain`,void 0),Q(this,`musicVolume`,.9),Q(this,`sfxVolume`,.8),Q(this,`muted`,!1),Q(this,`onInterrupted`,null),Q(this,`probeNode`,null),Q(this,`probeData`,null)}ensure(){if(this.ctx)return this.ctx;let e=window.AudioContext??window.webkitAudioContext;if(!e)throw Error(`Web Audio is not supported in this browser`);let t=new e({latencyHint:`interactive`});return this.ctx=t,this.master=t.createGain(),this.musicGain=t.createGain(),this.sfxGain=t.createGain(),this.musicGain.connect(this.master),this.sfxGain.connect(this.master),this.master.connect(t.destination),this.applyVolumes(),t.addEventListener(`statechange`,()=>{t.state!==`running`&&this.onInterrupted?.()}),t}async unlock(){let e=this.ensure();if(e.state!==`running`)try{await e.resume()}catch{return!1}return e.state===`running`}get running(){return this.ctx?.state===`running`}get reportedLatency(){let e=this.ctx;if(!e)return 0;let t=e.outputLatency;return typeof t==`number`&&t>0&&t<1?t:typeof e.baseLatency==`number`&&e.baseLatency<1?e.baseLatency:0}setVolumes(e,t,n){this.musicVolume=e,this.sfxVolume=t,this.muted=n,this.applyVolumes()}applyVolumes(){if(!this.ctx)return;let e=this.ctx.currentTime;this.master.gain.setTargetAtTime(+!this.muted,e,.02),this.musicGain.gain.setTargetAtTime(this.musicVolume**2,e,.02),this.sfxGain.gain.setTargetAtTime(this.sfxVolume**2*.9,e,.02)}outputPeak(){let e=this.ctx;if(!e)return 0;this.probeNode||(this.probeNode=e.createAnalyser(),this.probeNode.fftSize=2048,this.probeData=new Float32Array(2048),this.master.connect(this.probeNode)),this.probeNode.getFloatTimeDomainData(this.probeData);let t=0;for(let e of this.probeData)t=Math.max(t,Math.abs(e));return t}},ov=class{constructor(e,t){Q(this,`engine`,void 0),Q(this,`buffer`,void 0),Q(this,`sources`,[]),Q(this,`startedAt`,0),Q(this,`startOffset`,0),Q(this,`sync`,new rv),Q(this,`playing`,!1),Q(this,`latencyComp`,0),Q(this,`melody`,null),Q(this,`melodyGain`,1),this.engine=e,this.buffer=t}start(e,t=.08){let n=this.engine.ensure();this.stopSource();let r=n.currentTime+t;for(let t of this.melody?[this.buffer,this.melody]:[this.buffer]){let i=n.createBufferSource();i.buffer=t;let a=n.createGain();t===this.melody&&(a.gain.value=this.melodyGain),i.connect(a).connect(this.engine.musicGain),e>=0?i.start(r,Math.min(e,t.duration)):i.start(r-e,0),this.sources.push({src:i,gain:a})}this.startedAt=r,this.startOffset=e,this.playing=!0,this.sync.reset()}stop(e=0){let t=this.playing?this.scheduledSongTime():this.startOffset;return this.stopSource(e),this.playing=!1,this.startOffset=t,t}stopSource(e=0){let t=this.engine.ctx;for(let{src:n,gain:r}of this.sources){try{if(e>0&&t){let i=t.currentTime;r.gain.setValueAtTime(r.gain.value,i),r.gain.linearRampToValueAtTime(0,i+e),n.stop(i+e+.02),n.onended=()=>{n.disconnect(),r.disconnect()};continue}n.stop()}catch{}n.disconnect(),r.disconnect()}this.sources=[]}audioTimeForSong(e){return this.startedAt+(e-this.startOffset)}get ended(){return this.playing&&this.scheduledSongTime()>=this.buffer.duration}scheduledSongTime(){let e=this.engine.ctx;return e?iv(e.currentTime,this.startedAt,this.startOffset):this.startOffset}tick(e){let t=this.engine.ctx;t&&this.playing&&t.state===`running`&&this.sync.update(e/1e3,t.currentTime)}songTimeAtPerf(e){return iv(this.sync.toAudio(e/1e3),this.startedAt,this.startOffset)-this.latencyComp}get driftMs(){return this.sync.lastErrorSec*1e3}get clockSnaps(){return this.sync.snaps}dispose(){this.stopSource(),this.playing=!1}},sv=e=>Math.max(0,e)**1.3,cv=Math.log(10**3.3),lv={guitar:{kind:`pluck`,tau:1.3,refHz:220,slope:.55,damp:.5,pick:.28,grit:.12,release:0},guitarAcc:{kind:`pluck`,tau:1.1,refHz:220,slope:.55,damp:.5,pick:.3,grit:.1,release:.14},guzheng:{kind:`pluck`,tau:1.5,refHz:220,slope:.5,damp:.22,pick:.12,grit:.2,release:0},pizz:{kind:`pluck`,tau:.45,refHz:110,slope:.3,damp:.5,pick:.4,grit:.05,release:.1},ksNoise:{kind:`pluck`,tau:1,refHz:220,slope:.5,damp:.5,pick:0,grit:1,release:0},epiano:{kind:`fm`,ops:[{carrier:1,ratio:1,index:1.3,indexFloor:.25,indexTau:.5,amp:1,tauMul:1},{carrier:1,ratio:14,index:.55,indexFloor:0,indexTau:.08,amp:.3,tauMul:.35}],tau:1.1,refHz:440,slope:.45,attack:.003,release:0},epianoAcc:{kind:`fm`,ops:[{carrier:1,ratio:1,index:1,indexFloor:.2,indexTau:.4,amp:1,tauMul:1}],tau:.9,refHz:220,slope:.4,attack:.006,release:.14},fmBell:{kind:`fm`,ops:[{carrier:1,ratio:3.5,index:2.4,indexFloor:.1,indexTau:.7,amp:1,tauMul:1},{carrier:2.01,ratio:1.4,index:1.2,indexFloor:0,indexTau:.3,amp:.35,tauMul:.5}],tau:1.2,refHz:880,slope:.5,attack:.001,release:0},fmBass:{kind:`fm`,ops:[{carrier:1,ratio:1,index:1.8,indexFloor:.5,indexTau:.18,amp:1,tauMul:1}],tau:.6,refHz:110,slope:.3,attack:.004,release:.08},sawPluck:{kind:`sub`,wave:`saw`,unison:2,detune:10,cutoff:900,track:.6,envOct:3.2,envTau:.12,q:1.6,tau:.5,attack:.002,release:0},squareLead:{kind:`sub`,wave:`square`,unison:1,detune:0,cutoff:1500,track:.7,envOct:2,envTau:.2,q:1.1,tau:.6,attack:.003,release:0},sawBass:{kind:`sub`,wave:`saw`,unison:1,detune:0,cutoff:260,track:.3,envOct:2.4,envTau:.09,q:1.3,tau:.35,attack:.003,release:.05,sub:.6},strings:{kind:`sub`,wave:`saw`,unison:3,detune:22,cutoff:1500,track:.4,envOct:0,envTau:1,q:.7,tau:0,attack:.22,release:.45},sawPad:{kind:`sub`,wave:`saw`,unison:3,detune:16,cutoff:700,track:.3,envOct:0,envTau:1,q:.8,tau:0,attack:.5,release:.8},chipLead:{kind:`pulse`,wave:`pulse`,duty:.25,tau:.42,attack:.001,release:0,vib:0},chipArp:{kind:`pulse`,wave:`pulse`,duty:.125,tau:.16,attack:.001,release:.02},chipBass:{kind:`pulse`,wave:`tri`,duty:.5,tau:0,attack:.001,release:.02},flute:{kind:`wind`,harm:[1,.42,.16,.07,.03],attack:.045,release:.07,vibRate:5.2,vibCents:14,vibDelay:.18,breath:.012},ocarina:{kind:`wind`,harm:[1,.08,.05],attack:.03,release:.06,vibRate:5,vibCents:8,vibDelay:.2,breath:.006},kick:{kind:`drum`,type:`kick`},snare:{kind:`drum`,type:`snare`},rim:{kind:`drum`,type:`rim`},hat:{kind:`drum`,type:`hat`},ohat:{kind:`drum`,type:`ohat`},shaker:{kind:`drum`,type:`shaker`},clap:{kind:`drum`,type:`clap`},wood:{kind:`drum`,type:`wood`},brush:{kind:`drum`,type:`brush`},chipnoise:{kind:`drum`,type:`chipnoise`},chipkick:{kind:`drum`,type:`chipkick`}},uv=new Float32Array(32768);function dv(e){let t=(e|0)+0x6d2b79f5;return()=>{t=t+0x6d2b79f5|0;let e=Math.imul(t^t>>>15,1|t);return(((e=e+Math.imul(e^e>>>7,61|e)^e)^e>>>14)>>>0)/0x80000000-1}}function fv(e,t){if(e<t){let n=e/t;return n+n-n*n-1}if(e>1-t){let n=(e-1)/t;return n*n+n+n+1}return 0}function pv(e,t,n,r,i,a,o,s){let c=n/i,l=Math.min(.5,Math.max(.02,o.damp+.12*(1-Math.min(1,a/.8)))),u=Math.max(2,Math.floor(c-l-.1)),d=c-l-u,f=(1-d)/(1+d),p=o.tau*(o.refHz/i)**o.slope,m=Math.exp(-1/(i*p)),h=o.release>0?Math.exp(-1/(i*Math.min(o.release,p))):m,g=new Float32Array(u),_=Math.max(1,Math.round(Math.max(.04,o.pick||.5)*u)),v=dv(s),y=0;for(let e=0;e<u;e++){let t=e<_?e/_:1-(e-_)/Math.max(1,u-_);g[e]=(1-o.grit)*(t*2-1)+o.grit*v(),y+=g[e]}y/=u;let b=1e-9;for(let e=0;e<u;e++)g[e]-=y,b=Math.max(b,Math.abs(g[e]));let x=sv(a)/b;for(let e=0;e<u;e++)g[e]*=x;let S=0,C=g[u-1],w=0,T=0;for(let n=0;n<t;n++){let t=g[S],i=(n<r?m:h)*((1-l)*t+l*C);C=t;let a=f*i+w-f*T;w=i,T=a,g[S]=a,++S===u&&(S=0),e[n]=t}let E=Math.min(t,Math.max(2,Math.round(5e-4*n)));for(let t=0;t<E;t++)e[t]*=(t+1)/E}var mv=4096,hv=new Float32Array(4097);for(let e=0;e<=mv;e++)hv[e]=Math.sin(2*Math.PI*e/mv);function gv(e){let t=(e-Math.floor(e))*mv,n=t|0;return hv[n]+(hv[n+1]-hv[n])*(t-n)}var _v=1/(2*Math.PI);function vv(e,t,n,r,i,a,o){let s=o.tau*(o.refHz/i)**o.slope,c=Math.max(1,Math.round(o.attack*n)),l=.45+.55*Math.min(1,a/.8),u=sv(a),d=o.release>0?Math.exp(-1/(o.release*n)):1,f=0;for(let e of o.ops)f+=e.amp;for(let a of o.ops){let p=i*a.carrier;if(p>=n*.45)continue;let m=i*a.ratio,h=Math.max(0,(.45*n-p)/Math.max(m,1)-1),g=Math.min(a.index*l,h),_=Math.min(a.indexFloor*l,h),v=p/n,y=m/n,b=Math.exp(-1/(a.indexTau*n)),x=o.sustain?1:Math.exp(-1/(s*a.tauMul*n)),S=u*a.amp/f,C=g-_,w=0,T=0,E=1,D=o.sustain?t:Math.min(t,Math.ceil(s*a.tauMul*cv*n));for(let t=0;t<D;t++){let n=gv(w+(_+C)*_v*gv(T));w+=v,T+=y,w>=1&&--w,T>=1&&--T,C*=b,S*=x,t>=r&&(E*=d),e[t]+=n*S*E*(t<c?(t+1)/c:1)}}}function yv(e,t,n,r,i,a,o){let s=sv(a),c=Math.max(1,Math.round(o.attack*n)),l=[],u=[];for(let e=0;e<o.unison;e++){let t=o.unison>1?(e/(o.unison-1)-.5)*o.detune:0;u.push(i*2**(t/1200)/n),l.push(e*.37%1)}let d=Math.min(.42*n,o.cutoff*(i/261.63)**o.track),f=.5+.5*Math.min(1,a/.8),p=Math.exp(-16/(o.envTau*n)),m=o.tau>0?Math.exp(-1/(o.tau*n)):1,h=o.release>0?Math.exp(-1/(o.release*n)):1,g=1/o.q,_=o.envOct*f,v=0,y=0,b=0,x=0,S=0,C=0,w=s/Math.sqrt(o.unison),T=0,E=i*.5*2*Math.PI/n;for(let i=0;i<t;i++){if(!(i&15)){let e=Math.min(.42*n,d*2**_);_*=p,v=Math.tan(Math.PI*e/n),y=1/(1+v*(v+g)),b=v*y,x=v*b}let t=0;for(let e=0;e<l.length;e++){let n=l[e],r=u[e];if(o.wave===`saw`)t+=2*n-1-fv(n,r);else{let e=n+.5>=1?n-.5:n+.5;t+=(n<.5?1:-1)+fv(n,r)-fv(e,r)}(n+=r)>=1&&--n,l[e]=n}let a=t-C,s=y*S+b*a,f=C+b*S+x*a;S=2*s-S,C=2*f-C;let D=f*.6;o.sub&&(D+=Math.sin(T)*o.sub,T+=E),w*=i<r?m:m*h,e[i]=D*w*(i<c?(i+1)/c:1)}}function bv(e,t,n,r,i,a,o){let s=Math.max(1,Math.round(o.attack*n)),c=o.tau>0?Math.exp(-1/(o.tau*n)):1,l=o.release>0?Math.exp(-1/(o.release*n)):1,u=sv(a)*.5,d=0,f=Math.round(.12*n),p=2*Math.PI*6/n;for(let a=0;a<t;a++){let t=i*(o.vib&&a>f?2**(o.vib*Math.sin(p*(a-f))/1200):1)/n,m;if(o.wave===`tri`){let e=d<.5?d*4-1:3-d*4;m=(Math.round(e*7.5+7.5)-7.5)/7.5}else{let e=d+(1-o.duty)>=1?d-o.duty:d+(1-o.duty);m=(d<o.duty?1:-1)+fv(d,t)-fv(e,t)-(2*o.duty-1)}(d+=t)>=1&&--d,u*=a<r?c:c*l,e[a]=m*u*(a<s?(a+1)/s:1)}}function xv(e,t,n,r,i,a,o,s){let c=Math.max(1,Math.round(o.attack*n)),l=Math.exp(-1/(o.release*n)),u=sv(a)*.8,d=Math.round(o.vibDelay*n),f=Math.round(.25*n),p=2*Math.PI*o.vibRate/n,m=o.harm.filter((e,t)=>i*(t+1)<n*.45),h=dv(s),g=0,_=1,v=0,y=0;for(let a=0;a<t;a++){let t=i*2**((a>d?Math.min(1,(a-d)/f)*o.vibCents:0)*Math.sin(p*a)/1200);(g+=2*Math.PI*t/n)>6.283185307179586&&(g-=6.283185307179586);let s=0;for(let e=0;e<m.length;e++)s+=m[e]*Math.sin(g*(e+1));let b=h();v+=.45*(b-v),y+=.12*(v-y);let x=a<c?(a+1)/c:1,S=a<c*3?2.5-1.5*a/(c*3):1;a>=r&&(_*=l),e[a]=(s+(v-y)*o.breath*S*6)*u*x*_}}function Sv(e){switch(e){case`kick`:case`chipkick`:return .5;case`snare`:case`clap`:case`brush`:return .32;case`ohat`:return .4;case`shaker`:return .16;case`wood`:case`rim`:return .2;default:return .12}}function Cv(e,t,n,r,i,a){let o=sv(r),s=dv(a),c=1/n,l=0,u=0,d=0,f=0;for(let r=0;r<t;r++){let t=r*c,a=0;switch(i.type){case`kick`:{let e=48+62*Math.exp(-t/.035);d+=2*Math.PI*e*c,a=Math.sin(d)*Math.exp(-t/.13)*Math.min(1,t/.003);break}case`chipkick`:{let e=50+180*Math.exp(-t/.03);(d+=e*c)>=1&&--d;let n=d<.5?d*4-1:3-d*4;a=(Math.round(n*7.5+7.5)-7.5)/7.5*Math.exp(-t/.09);break}case`snare`:l+=.5*(s()-l),u+=.08*(l-u),d+=2*Math.PI*(185+60*Math.exp(-t/.02))*c,a=(l-u)*1.1*Math.exp(-t/.07)+Math.sin(d)*.5*Math.exp(-t/.05);break;case`brush`:l+=.3*(s()-l),u+=.1*(l-u),a=(l-u)*1.6*Math.min(1,t/.02)*Math.exp(-t/.09);break;case`rim`:a=(Math.sin(2*Math.PI*820*t)+.6*Math.sin(2*Math.PI*1730*t))*.6*Math.exp(-t/.018)*Math.min(1,t/6e-4);break;case`wood`:a=(Math.sin(2*Math.PI*1040*t)+.45*Math.sin(2*Math.PI*2790*t))*.6*Math.exp(-t/.03)*Math.min(1,t/6e-4);break;case`hat`:case`ohat`:{let e=s();l+=.55*(e-l),a=(e-l)*.5*Math.exp(-t/(i.type===`hat`?.022:.11))*Math.min(1,t/8e-4);break}case`shaker`:{let e=s();l+=.4*(e-l),u+=.6*(e-l-u),a=u*.45*Math.min(1,t/.012)*Math.exp(-t/.035);break}case`clap`:{l+=.35*(s()-l),u+=.12*(l-u);let e=t<.03?.6+.4*Math.abs(Math.sin(Math.PI*t/.01)):1;a=(l-u)*1.5*e*Math.exp(-Math.max(0,t-.02)/.07)*Math.min(1,t/.001);break}case`chipnoise`:r%Math.max(1,Math.round(n/9e3))===0&&(f=s()>0?1:-1),a=f*.35*Math.exp(-t/.03)}e[r]=a*o}}var wv=(e,t,n)=>Array.from({length:e},(e,r)=>({ratio:r+1,amp:(r+1)**-t,decay:(r+1)**-n})),Tv=(e,t,n,r)=>Array.from({length:e},(e,i)=>{let a=i+1;return{ratio:a*Math.sqrt(1+r*a*a),amp:a**-t*(a===7?.4:1),decay:a**-n}}),Ev={musicbox:{partials:[{ratio:1,amp:1,decay:1},{ratio:2,amp:.1,decay:.6},{ratio:4.02,amp:.36,decay:.34},{ratio:6.27,amp:.22,decay:.18},{ratio:10.1,amp:.09,decay:.09}],tau:.62,refHz:880,slope:.55,attack:.0012,release:0,bright:.6},celesta:{partials:[{ratio:1,amp:1,decay:1},{ratio:2,amp:.32,decay:.55},{ratio:3,amp:.16,decay:.42},{ratio:4,amp:.18,decay:.3},{ratio:6,amp:.1,decay:.18},{ratio:8,amp:.05,decay:.1}],tau:.7,refHz:880,slope:.5,attack:.002,release:0,bright:.5},glock:{partials:[{ratio:1,amp:1,decay:1},{ratio:2.756,amp:.42,decay:.42},{ratio:5.404,amp:.26,decay:.22},{ratio:8.933,amp:.1,decay:.1}],tau:.9,refHz:1046.5,slope:.5,attack:.001,release:0,bright:.6},kalimba:{partials:[{ratio:1,amp:1,decay:1},{ratio:2,amp:.14,decay:.5},{ratio:3,amp:.08,decay:.35},{ratio:5.3,amp:.28,decay:.12},{ratio:6.8,amp:.14,decay:.07}],tau:.55,refHz:440,slope:.45,attack:.003,release:0,bright:.5},marimba:{partials:[{ratio:1,amp:1,decay:1},{ratio:4,amp:.34,decay:.28},{ratio:10,amp:.12,decay:.1}],tau:.36,refHz:440,slope:.6,attack:.002,release:0,bright:.5},glass:{partials:[{ratio:1,amp:1,decay:1},{ratio:2,amp:.16,decay:.5},{ratio:3.01,amp:.3,decay:.4},{ratio:4.2,amp:.16,decay:.22},{ratio:6.6,amp:.08,decay:.12}],tau:.6,refHz:880,slope:.5,attack:.0015,release:0,bright:.55},zither:{partials:wv(12,.8,.55),tau:.8,refHz:440,slope:.5,attack:.0015,release:0,bright:.7},harp:{partials:wv(7,1.25,.75),tau:.9,refHz:220,slope:.45,attack:.004,release:.35,bright:.5},felt:{partials:wv(6,1.5,.7),tau:.7,refHz:220,slope:.45,attack:.006,release:.25,bright:.4},piano:{partials:Tv(10,1.15,.55,5e-4),tau:1.5,refHz:440,slope:.6,attack:.002,release:0,bright:.7},pianoAcc:{partials:Tv(8,1.4,.6,5e-4),tau:1.2,refHz:220,slope:.5,attack:.004,release:.2,bright:.6},bass:{partials:[{ratio:1,amp:1,decay:1},{ratio:2,amp:.5,decay:.6},{ratio:3,amp:.22,decay:.4},{ratio:4,amp:.08,decay:.3}],tau:.7,refHz:110,slope:.3,attack:.008,release:.12,bright:.3},pad:{partials:[{ratio:1,amp:1,decay:1},{ratio:2,amp:.18,decay:1},{ratio:3,amp:.04,decay:1}],tau:1,refHz:440,slope:0,attack:.4,release:.7,sustain:!0,detune:5,bright:.2},tick:{partials:[{ratio:1,amp:1,decay:1},{ratio:2.4,amp:.3,decay:.6}],tau:.035,refHz:440,slope:0,attack:5e-4,release:0,bright:0}},ey=e=>440*2**((e-69)/12),ty=Math.log(10**3.3),ny=.75,ry=e=>sv(e)/sv(ny);function iy(e){return Ev[e]?{add:Ev[e]}:lv[e]?{ins:lv[e]}:null}function ay(e){let t=iy(e);return t?t.add?!!t.add.sustain||t.add.release>0:function(e){switch(e.kind){case`pluck`:return e.release>0;case`fm`:return!!e.sustain||e.release>0;case`sub`:case`pulse`:return e.tau===0||e.release>0;case`wind`:return!0;case`drum`:return!1}}(t.ins):!1}var oy=[1116,1188,1277,1356,1422,1491,1557,1617],sy=[556,441,341,225],cy=23;function ly(e,t,n,r,i){let a=e.length,o=new Float32Array(a),s=t/44100,c=.7+.28*Math.min(1,Math.max(0,n)),l=.4*Math.min(1,Math.max(0,r)),u=1-l;for(let t of oy){let n=Math.max(8,Math.round((t+i)*s)),r=new Float32Array(n),d=0,f=0;for(let t=0;t<a;t++){let i=r[d];f=i*u+f*l,r[d]=e[t]*.015+f*c,o[t]+=i,++d===n&&(d=0)}}for(let e of sy){let t=Math.max(4,Math.round((e+i)*s)),n=new Float32Array(t),r=0;for(let e=0;e<a;e++){let i=n[r],a=o[e];o[e]=i-a,n[r]=a+i*.5,++r===t&&(r=0)}}return o}var uy=e=>{let t=(Math.min(1,Math.max(-1,e))+1)*Math.PI/4;return[Math.cos(t),Math.sin(t)]},dy=2.4,fy=.35,py=-20,my=-2.5,hy=e=>20*Math.log10(Math.max(e,1e-9)),gy=e=>Math.min(200,Math.max(5,Math.round(e*100)))/100,_y=(e,t)=>e*1024+Math.round(t*100);function vy(e){let t=iy(e);if(!t)throw Error(`unknown timbre "${e}"`);return t}function yy(e,t,n,r,i,a,o,s,c,l){let u=r.gain*i[0],d=r.gain*i[1],f=r.gain*r.send;n.add?function(e,t,n,r,i,a,o,s,c,l){let u=e.l.length,d=Math.round(n*t);if(d>=u||!(i>0))return;let f=o.tau*(o.refHz/i)**o.slope,p=sv(a),m=Math.max(1,Math.round(o.attack*t)),h=Math.max(1,Math.round(r*t)),g=o.detune?[-o.detune/2,o.detune/2]:[0];for(let n of g){let r=i*2**(n/1200);for(let n=0;n<o.partials.length;n++){let i=o.partials[n],_=r*i.ratio;if(_>=t*.45)continue;let v=n===0?1:1-o.bright*.65*(1-Math.min(1,a/.8)),y=p*i.amp*v/g.length,b=2*Math.PI*_/t,x=Math.cos(b),S=f*i.decay,C=Math.ceil(S*t*ty),w=o.sustain?1:Math.exp(-1/(S*t)),T=o.sustain?h:o.release>0?Math.min(h,C):C,E=o.sustain?o.release:Math.min(o.release,S),D=o.release>0&&(o.sustain||h<C),O=-y*Math.sin(b)/w,k=-y*Math.sin(2*b)/(w*w),A=2*w*x,j=w*w,ee=Math.min(u,d+T),M=Math.max(0,d);for(let t=M-d;M<ee;M++,t++){let n=A*O-j*k;k=O,O=n;let r=t<m?n*((t+1)/m):n;e.l[M]+=r*s,e.r[M]+=r*c,e.s[M]+=r*l}if(D){let n=Math.exp(-1/(E*t)),r=Math.min(1,T/m);A=2*n*x,j=n*n;let i=Math.min(u,M+Math.ceil(E*t*ty));for(;M<i;M++){let t=A*O-j*k;k=O,O=t;let n=t*r;e.l[M]+=n*s,e.r[M]+=n*c,e.s[M]+=n*l}}}}}(e,t,a,o,ey(s),c,n.add,u,d,f):function(e,t,n,r,i,a,o,s,c,l,u){let d=e.l.length,f=Math.round(n*t);if(f>=d||!(i>0))return;let p=Math.max(1,Math.round(r*t)),m;switch(o.kind){case`pluck`:{let e=o.tau*(o.refHz/i)**o.slope;m=o.release>0?Math.min(Math.ceil(e*cv*t),p+Math.ceil(o.release*cv*t)):Math.ceil(e*cv*t);break}case`fm`:{let e=o.tau*(o.refHz/i)**o.slope,n=Math.ceil(e*cv*t);m=o.sustain?p+Math.ceil(o.release*cv*t):o.release>0?Math.min(n,p+Math.ceil(o.release*cv*t)):n;break}case`sub`:case`pulse`:{let e=o.tau>0?Math.ceil(o.tau*cv*t):1/0;m=Math.min(e,o.release>0||o.tau===0?p+Math.ceil(Math.max(o.release,.005)*cv*t):e);break}case`wind`:m=p+Math.ceil(o.release*cv*t);break;case`drum`:m=Math.ceil(Sv(o.type)*t)}let h=Math.max(0,Math.min(m,d-f));if(h===0)return;let g=(uv.length<h?uv=new Float32Array(h*2):uv.fill(0,0,h),uv);switch(o.kind){case`pluck`:pv(g,h,t,p,i,a,o,u);break;case`fm`:vv(g,h,t,p,i,a,o);break;case`sub`:yv(g,h,t,p,i,a,o);break;case`pulse`:bv(g,h,t,p,i,a,o);break;case`wind`:xv(g,h,t,p,i,a,o,u);break;case`drum`:Cv(g,h,t,a,o,u)}let _=Math.min(h,Math.round(.004*t));if(m>h)for(let e=0;e<_;e++)g[h-1-e]*=e/_;{let t=e,n=Math.max(0,-f);for(let e=n,r=f+n;e<h;e++,r++){let n=g[e];t.l[r]+=n*s,t.r[r]+=n*c,t.s[r]+=n*l}}}(e,t,a,o,ey(s),c,n.ins,u,d,f,l)}function by(e,t,n){let r=e.length,i=new Float32Array(r),a=Math.max(1,Math.round(n.sec*t)),o=Math.min(.85,Math.max(0,n.feedback));for(let t=a;t<r;t++)i[t]=(e[t-a]+i[t-a])*o;return i}function xy(e,t,n,r,i){let a=dy+(e.echo?Math.min(1.2,e.echo.sec*3):0),o=Math.round(a*t),s={l:new Float32Array(o),r:new Float32Array(o),s:new Float32Array(o)},c=vy(n.timbre);for(let[e,a,o,l]of r)yy(s,t,c,n,[Math.SQRT1_2,0],e,a,o,l,i+o);let l=s.l;if(e.echo){let n=by(s.s,t,e.echo);for(let t=0;t<o;t++)l[t]+=n[t]*e.echo.mix*Math.SQRT1_2,s.s[t]+=n[t]}let u=e.reverb.wet>0?ly(s.s,t,e.reverb.room,e.reverb.damp,0):null,d=Math.round(.5*t);for(let t=0;t<o;t++){let n=l[t]+(u?u[t]*e.reverb.wet:0);t>=o-d&&(n*=((o-t)/d)**2),l[t]=n}return l}function Sy(e,t,n,r){let i=new Float32Array(r),a=ay(e.voices[e.lead].timbre),o=new Map(t.map(e=>[_y(e.midi,e.dur),e.data]));for(let[t,s,c,l]of e.turns){let e=o.get(_y(c,a?gy(s):0));if(!e)continue;let u=ry(l),d=Math.round(t*n),f=Math.min(r,d+e.length);for(let t=Math.max(0,d),n=t-d;t<f;t++,n++)i[t]+=e[n]*u}return i}function Cy(e,t){let n=t,r=Math.ceil(e.durationSec*n),i={l:new Float32Array(r),r:new Float32Array(r),s:new Float32Array(r)},a=e.voices.map(e=>({snd:vy(e.timbre),pan:uy(e.pan),v:e}));for(let t=0;t<e.notes.length;t++){let[r,o,s,c,l]=e.notes[t],u=a[r];yy(i,n,u.snd,u.v,u.pan,o,s,c,l,t)}if(e.echo){let t=by(i.s,n,e.echo),a=e.echo.mix;for(let e=0;e<r;e++)i.l[e]+=t[e]*a,i.r[e]+=t[e]*a,i.s[e]+=t[e]}if(e.reverb.wet>0){let t=ly(i.s,n,e.reverb.room,e.reverb.damp,0),a=ly(i.s,n,e.reverb.room,e.reverb.damp,cy),o=e.reverb.wet;for(let e=0;e<r;e++)i.l[e]+=t[e]*o,i.r[e]+=a[e]*o}let o=e.voices[e.lead],s=ay(o.timbre),c=[...new Set([...e.turns.map(e=>e[2]),...e.chord??[]])].sort((e,t)=>e-t).map(t=>({midi:t,dur:0,data:xy(e,n,o,[[0,s?fy:1,t,ny]],7)}));if(s){let t=new Set;for(let[,r,i]of e.turns){let a=gy(r),s=_y(i,a);t.has(s)||(t.add(s),c.push({midi:i,dur:a,data:xy(e,n,o,[[0,a,i,ny]],7)}))}}let l=null;e.tap?.perc&&(l=xy(e,n,{name:`tap`,timbre:e.tap.perc,gain:.55,pan:0,send:.12},[[0,.2,76,.8]],3));let u=e.voices[e.tap?.chordVoice??e.lead],d=(e.tap?.chords??[]).map(t=>xy(e,n,u,t.map((e,t)=>[t*.026,.7,e,.62]),11)),f=Sy(e,c,n,r),p=0,m=Math.round(.4*n),h=[];for(let e=0;e+m<=r;e+=m){let t=0;for(let n=e;n<e+m;n++){let e=i.l[n]+f[n],r=i.r[n]+f[n];t+=e*e+r*r;let a=Math.max(Math.abs(e),Math.abs(r));a>p&&(p=a)}h.push(t/(2*m))}let g=Math.max(1e-12,...h),_=h.filter(e=>e>g*.001),v=Math.sqrt(_.reduce((e,t)=>e+t,0)/Math.max(1,_.length)),y=Math.min(10**(py/20)/Math.max(v,1e-9),10**(my/20)/Math.max(p,1e-9));for(let e=0;e<r;e++)i.l[e]*=y,i.r[e]*=y;let b=Math.min(r,Math.round(.8*n));for(let e=r-b;e<r;e++){let t=((r-e)/b)**2;i.l[e]*=t,i.r[e]*=t}let x=e=>{for(let t=0;t<e.length;t++)e[t]*=y};for(let e of c)x(e.data);return l&&x(l),d.forEach(x),{sampleRate:n,left:i.l,right:i.r,notes:c,perc:l,chords:d,gain:y,peakDb:hy(p*y),rmsDb:hy(v*y)}}function wy(e,t){let n=[],r=e;if(!r||r.format!==`resonant-atlas-score`||r.version!==1)return[`not a version 1 score`];if(typeof r.durationSec==`number`&&r.durationSec>1&&r.durationSec<600||n.push(`bad duration`),!Array.isArray(r.voices)||!r.voices.length)return[...n,`no voices`];for(let e of r.voices)iy(e.timbre)||n.push(`unknown timbre ${e.timbre}`),e.gain>=0&&e.gain<=2||n.push(`voice ${e.name}: bad gain`);if(typeof r.lead==`number`&&r.voices[r.lead]?iy(r.voices[r.lead].timbre)?.ins?.kind===`drum`&&n.push(`the lead voice cannot be a drum`):n.push(`bad lead voice`),r.reverb&&r.reverb.wet>=0&&r.reverb.wet<=1||n.push(`bad reverb`),r.echo&&!(r.echo.sec>.02&&r.echo.sec<2&&r.echo.feedback>=0&&r.echo.feedback<.9&&r.echo.mix>=0&&r.echo.mix<=1)&&n.push(`bad echo`),r.tap){r.tap.perc&&!iy(r.tap.perc)&&n.push(`unknown tap sound ${r.tap.perc}`),r.tap.chordVoice!==void 0&&!r.voices[r.tap.chordVoice]&&n.push(`bad chord voice`);let e=r.tap.chords??[];r.tap.turnChord&&(r.tap.turnChord.length!==(r.turns?.length??-1)||r.tap.turnChord.some(t=>!e[t]))&&n.push(`bad chord of a turn`)}let i=(e,t,n,i)=>e>=0&&e<(r.durationSec??0)&&t>0&&n>=21&&n<=108&&i>0&&i<=1;if(!Array.isArray(r.notes))n.push(`no notes`);else{let e=-1;for(let t of r.notes){if(!r.voices[t[0]]||!i(t[1],t[2],t[3],t[4])){n.push(`bad note ${JSON.stringify(t)}`);break}if(t[1]<e-1e-9){n.push(`notes are not sorted by time`);break}e=t[1]}}if(!Array.isArray(r.turns))n.push(`no turn notes`);else{for(let e of r.turns)if(!i(e[0],e[1],e[2],e[3])){n.push(`bad turn note ${JSON.stringify(e)}`);break}t!==void 0&&r.turns.length!==t&&n.push(`score has ${r.turns.length} turn notes for ${t} turns`)}return n}var Ty=32e3;function Ey(e,t,n){return new Promise((r,i)=>{let a;try{a=new Worker(new URL(new URL(`synth.worker-DE5Ex-AL.js`,import.meta.url).href,``+import.meta.url),{type:`module`})}catch(e){i(e);return}let o=()=>{a.terminate(),n?.removeEventListener(`abort`,s)},s=()=>{o(),i(new DOMException(`aborted`,`AbortError`))};n?.addEventListener(`abort`,s),a.onmessage=e=>{o(),e.data.ok&&e.data.result?r(e.data.result):i(Error(e.data.error??`synth worker failed`))},a.onerror=e=>{o(),i(Error(e.message||`synth worker could not start`))},a.postMessage({score:e,sampleRate:t})})}async function e2(e,t,n,r){let i=performance.now(),a=await fetch(t,{signal:r});if(!a.ok)throw Error(`score HTTP ${a.status}`);let o=await a.text(),s=JSON.parse(o),c=wy(s,n??void 0);if(c.length)throw Error(`score invalid: ${c[0]}`);let l=await t2(e,s,r);return l.timing.fetchMs=performance.now()-i-l.timing.renderMs,l.timing.bytes=o.length,l}async function t2(e,t,n){let r=e.ensure(),i=performance.now(),a=Math.min(r.sampleRate,Ty),o,s=!0;try{o=await Ey(t,a,n)}catch(e){if(e.name===`AbortError`)throw e;s=!1,o=Cy(t,a)}let c=performance.now(),l=e=>{let t=r.createBuffer(1,e.length,o.sampleRate);return t.getChannelData(0).set(e),t},u=r.createBuffer(2,o.left.length,o.sampleRate);u.getChannelData(0).set(o.left),u.getChannelData(1).set(o.right);let d=new Map;for(let e of o.notes)d.set(_y(e.midi,e.dur),l(e.data));let f=null;return{score:t,track:u,notes:d,perc:o.perc?l(o.perc):null,chords:o.chords.map(l),melody(){return f||(f=l(Sy(t,o.notes,o.sampleRate,o.left.length))),f},timing:{fetchMs:0,renderMs:c-i,inWorker:s,bytes:0},level:{gain:o.gain,peakDb:o.peakDb,rmsDb:o.rmsDb}}}var n2=[`tap`,`quant`,`reward`,`soft`,`track`,`octave`,`perc`,`chord`],r2=e=>e===`tap`||e===`quant`||e===`reward`?0:e===`soft`?.4:1,i2=class{constructor(e){Q(this,`engine`,void 0),Q(this,`music`,null),Q(this,`lastMidi`,0),Q(this,`turnsStarted`,0),Q(this,`design`,`tap`),this.engine=e}use(e){this.music=e,this.lastMidi=e?.score.turns[0]?.[2]??0}startBuffer(e,t,n,r=1){let i=this.engine.ctx;if(!i||!e)return!1;let a=i.createBufferSource();a.buffer=e,a.playbackRate.value=r;let o=i.createGain();return o.gain.value=n,a.connect(o).connect(this.engine.musicGain),a.onended=()=>{a.disconnect(),o.disconnect()},a.start(Math.max(t,i.currentTime)),!0}start(e,t,n,r=1){return this.startBuffer(this.music?.notes.get(_y(e,0)),t,n,r)}lead(e,t,n){let r=this.music,i=r?.score.turns[e];if(!r||!i)return!1;let a=ay(r.score.voices[r.score.lead].timbre)?r.notes.get(_y(i[2],gy(i[1]))):void 0;return this.startBuffer(a??r.notes.get(_y(i[2],0)),t,ry(i[3])*n)}tap(e,t,n,r=!1){let i=this.music,a=i?.score.turns[e];if(!i||!a||!this.engine.ctx)return;this.lastMidi=a[2];let o=r?t:0,s=!1;switch(this.design){case`track`:return;case`tap`:s=this.lead(e,o,1);break;case`quant`:s=this.lead(e,t,1);break;case`reward`:s=this.lead(e,o,1),Math.abs(n)<=.045&&this.start(a[2],o,.2,2);break;case`soft`:s=this.lead(e,t,1-r2(`soft`));break;case`octave`:s=this.start(a[2],o,.32*ry(a[3]),2);break;case`perc`:s=this.startBuffer(i.perc,o,.8);break;case`chord`:s=this.startBuffer(i.chords[i.score.tap?.turnChord?.[e]??-1],o,.75)}s&&this.turnsStarted++}sparkle(){this.lastMidi&&this.start(this.lastMidi,0,.22,2)}flourish(){let e=this.engine.ctx,t=this.music?.score.chord??[];e&&t.forEach((t,n)=>this.start(t,e.currentTime+.06+n*.09,.55))}},a2=e=>440*2**((e-69)/12),o2=class{constructor(e){Q(this,`engine`,void 0),Q(this,`chord`,[62,69,74,78,81]),this.engine=e}tone(e,t,n,r,i=`sine`,a=0){let o=this.engine.ctx;if(!o)return;let s=o.createGain();s.gain.setValueAtTime(1e-4,t),s.gain.exponentialRampToValueAtTime(r,t+.006),s.gain.exponentialRampToValueAtTime(1e-4,t+n),s.connect(this.engine.sfxGain);let c=o.createOscillator();if(c.type=i,c.frequency.value=a2(e),c.connect(s),c.start(t),c.stop(t+n+.02),a>0){let r=o.createOscillator(),i=o.createGain();i.gain.value=a,r.frequency.value=a2(e)*2.01,r.connect(i).connect(s),r.start(t),r.stop(t+n*.6)}}fail(){let e=this.engine.ctx;if(!e)return;let t=e.currentTime,n=e.createOscillator(),r=e.createGain(),i=e.createBiquadFilter();i.type=`lowpass`,i.frequency.value=700,n.type=`triangle`,n.frequency.setValueAtTime(a2(this.chord[0]+7),t),n.frequency.exponentialRampToValueAtTime(a2(this.chord[0]-5),t+.32),r.gain.setValueAtTime(1e-4,t),r.gain.exponentialRampToValueAtTime(.16,t+.015),r.gain.exponentialRampToValueAtTime(1e-4,t+.38),n.connect(i).connect(r).connect(this.engine.sfxGain),n.start(t),n.stop(t+.42)}tick(e,t=!1){let n=this.engine.ctx;n&&this.tone(t?this.chord[2]+24:this.chord[1]+12,e??n.currentTime,.08,t?.14:.1,`triangle`)}ui(){let e=this.engine.ctx;e&&e.state===`running`&&this.tone(this.chord[2]+12,e.currentTime,.07,.05,`sine`)}click(e,t=!1){let n=this.engine.ctx;if(!n)return;let r=n.createOscillator(),i=n.createGain();r.type=`square`,r.frequency.value=t?1760:1320,i.gain.setValueAtTime(1e-4,Math.max(0,e-.001)),i.gain.setValueAtTime(.16,e),i.gain.exponentialRampToValueAtTime(1e-4,e+.045),r.connect(i).connect(this.engine.sfxGain),r.start(Math.max(0,e-.001)),r.stop(e+.06)}},s2=Math.SQRT2,c2=(e,t)=>[(e+t)/s2,(e-t)/s2],l2=(e,t)=>[(e+t)/s2,(e-t)/s2];function u2(e,t=8,n=26){let r=[],i=e.segments[0];r.push(c2(i.x0,i.z0));for(let t of e.segments)r.push(c2(t.x1,t.z1));let a=r[0][0],o=r[r.length-1][0],s=e=>{if(e<=a)return r[0][1];if(e>=o)return r[r.length-1][1];let t=0,n=r.length-1;for(;n-t>1;){let i=t+n>>1;r[i][0]<=e?t=i:n=i}let i=(e-r[t][0])/(r[n][0]-r[t][0]||1);return r[t][1]+(r[n][1]-r[t][1])*i},c=Math.ceil((o-a+160)/.5)+1,l=a-80,u=new Float32Array(c);for(let e=0;e<c;e++)u[e]=s(l+e*.5);let d=new Float64Array(c+1);for(let e=0;e<c;e++)d[e+1]=d[e]+u[e];let f=(e,t,n)=>{let r=Math.max(0,t),i=Math.min(c-1,n);return(e[i+1]-e[r])/(i-r+1)},p=Math.round(t/.5),m=Math.round(n/.5),h=new Float32Array(c);for(let e=0;e<c;e++)h[e]=f(d,e-p,e+m);let g=new Float64Array(c+1);for(let e=0;e<c;e++)g[e+1]=g[e]+h[e];let _=new Float32Array(c);for(let e=0;e<c;e++)_[e]=f(g,e-14,e+14);let v=new Float32Array(c);for(let e=0;e<c;e++){let t=0;for(let n=Math.max(0,e-p);n<=Math.min(c-1,e+m);n++)t=Math.max(t,Math.abs(u[n]-_[e]));v[e]=t}let y=(e,t)=>{let n=Math.min(c-1.001,Math.max(0,(t-l)/.5)),r=Math.floor(n);return e[r]+(e[r+1]-e[r])*(n-r)},b=e.rects;return{uMin:a,uMax:o,routeV:s,centerAt:e=>y(_,e),spanAt:e=>y(v,e),uAtTime:t=>a+e.speed.distanceAt(Math.min(t,e.segments[e.segments.length-1].t1))/s2,distToPath:(e,t)=>{let n=1/0;for(let r of b){let i=Math.max(r.minX-e,0,e-r.maxX),a=Math.max(r.minZ-t,0,t-r.maxZ),o=Math.hypot(i,a);if(o<n&&(n=o),n===0)break}return n}}}var d2=class{constructor(e,t){if(Q(this,`pts`,void 0),!e.length)throw Error(`tempo map is empty`);let n=[...e].sort((e,t)=>e.beat-t.beat);this.pts=n.map(e=>({...e,sec:0}));for(let e=1;e<this.pts.length;e++){let t=this.pts[e-1];this.pts[e].sec=t.sec+(this.pts[e].beat-t.beat)*60/t.bpm}let r=this.rawBeatToSec(0);for(let e of this.pts)e.sec+=t-r}rawBeatToSec(e){let t=this.segmentForBeat(e);return t.sec+(e-t.beat)*60/t.bpm}segmentForBeat(e){let t=this.pts[0];for(let n of this.pts)if(n.beat<=e)t=n;else break;return t}beatToSec(e){return this.rawBeatToSec(e)}secToBeat(e){let t=this.pts[0];for(let n of this.pts)if(n.sec<=e)t=n;else break;return t.beat+(e-t.sec)*t.bpm/60}bpmAtBeat(e){return this.segmentForBeat(e).bpm}},f2=class{constructor(e){if(Q(this,`pts`,void 0),!e.length)throw Error(`speed map is empty`);let t=[...e].sort((e,t)=>e.sec-t.sec);this.pts=t.map(e=>({...e,dist:0}));for(let e=1;e<this.pts.length;e++){let t=this.pts[e-1];this.pts[e].dist=t.dist+(this.pts[e].sec-t.sec)*t.speed}}get startSec(){return this.pts[0].sec}speedAt(e){let t=this.pts[0];for(let n of this.pts)if(n.sec<=e)t=n;else break;return t.speed}distanceAt(e){if(e<=this.pts[0].sec)return 0;let t=this.pts[0];for(let n of this.pts)if(n.sec<=e)t=n;else break;return t.dist+(e-t.sec)*t.speed}timeAtDistance(e){if(e<=0)return this.pts[0].sec;let t=this.pts[0];for(let n of this.pts)if(n.dist<=e)t=n;else break;return t.sec+(e-t.dist)/t.speed}},p2=2.4;function m2(e){let t=new d2(e.tempoMap,e.beatZeroSec),n=new f2(e.speedMap.map(e=>({sec:t.beatToSec(e.beat),speed:e.unitsPerSec}))),r=e.meta.headRadius??.2,i=t.beatToSec(e.startBeat),a=t.beatToSec(e.finishBeat),o=e.meta.finishPadBeats??3,s=t.beatToSec(e.finishBeat+o),c=[...e.tolerance].sort((e,t)=>e.beat-t.beat),l=e=>function(e,t){let n=e[0];for(let r of e)if(r.beat<=t+1e-9)n=r;else break;return n}(c,e).ms,u=e.turns.map(e=>e.beat),d=u.map(e=>t.beatToSec(e)),f=[i,...d,s],p=[e.startBeat,...u,e.finishBeat+o],m=[],h=e.initialAxis===`x`?0:1,g=0,_=0;for(let e=0;e<f.length-1;e++){let t=n.distanceAt(f[e+1])-n.distanceAt(f[e]),i=h===0?g+t:g,a=h===1?_+t:_,o=l(p[e])/1e3,s=Math.max(r*1.5,n.speedAt(f[e])*o);m.push({index:e,axis:h,x0:g,z0:_,x1:i,z1:a,t0:f[e],t1:f[e+1],halfWidth:s,rect:{minX:0,maxX:0,minZ:0,maxZ:0}}),g=i,_=a,h=1-h}m.forEach((e,t)=>{let n=t===0?p2:m[t-1].halfWidth,r=t===m.length-1?e.halfWidth:m[t+1].halfWidth;e.rect=e.axis===0?{minX:e.x0-n,maxX:e.x1+r,minZ:e.z0-e.halfWidth,maxZ:e.z0+e.halfWidth}:{minX:e.x0-e.halfWidth,maxX:e.x0+e.halfWidth,minZ:e.z0-n,maxZ:e.z1+r}});let v=d.map((e,t)=>{let r=m[t+1];return{index:t,x:r.x0,z:r.z0,t:e,beat:u[t],axisAfter:r.axis,toleranceSec:r.halfWidth/n.speedAt(e)}}),y=e=>{let t=Math.min(Math.max(e,i),s),r=0,a=m.length-1;for(;r<a;){let e=r+a>>1;m[e].t1<=t?r=e+1:a=e}let o=m[r],c=n.distanceAt(t)-n.distanceAt(o.t0);return{x:o.axis===0?o.x0+c:o.x0,z:o.axis===1?o.z0+c:o.z0,axis:o.axis,segIndex:r}},b=e.pickups.map((e,n)=>{let r=t.beatToSec(e.beat),i=y(r);return{id:n,x:i.x,z:i.z,t:r,beat:e.beat}}),x=(e.obstacles??[]).map((e,n)=>{let r=t.beatToSec(e.beat),i=y(r),a=i.axis===1?i.x+e.lateral:i.x,o=i.axis===0?i.z+e.lateral:i.z,s={id:n,kind:e.kind,x:a,z:o,radius:e.radius,t:r,beat:e.beat,axis:i.axis};return e.opensAtBeat!==void 0&&(s.openTime=t.beatToSec(e.opensAtBeat)),e.halfDepth!==void 0&&e.halfSpan!==void 0&&(s.box=i.axis===0?{minX:a-e.halfDepth,maxX:a+e.halfDepth,minZ:o-e.halfSpan,maxZ:o+e.halfSpan}:{minX:a-e.halfSpan,maxX:a+e.halfSpan,minZ:o-e.halfDepth,maxZ:o+e.halfDepth}),s}),S={minX:1/0,maxX:-1/0,minZ:1/0,maxZ:-1/0};for(let e of m)S.minX=Math.min(S.minX,e.rect.minX),S.maxX=Math.max(S.maxX,e.rect.maxX),S.minZ=Math.min(S.minZ,e.rect.minZ),S.maxZ=Math.max(S.maxZ,e.rect.maxZ);return{chart:e,tempo:t,speed:n,segments:m,corners:v,rects:m.map(e=>e.rect),pickups:b,obstacles:x,headRadius:r,startTime:i,finishTime:a,length:n.distanceAt(a),startPad:p2,bounds:S,turnTimes:d,pointAtTime:y,outlineBetween:(e,t,n=0)=>{let r=y(e),a=y(t),o=e<=i,c=t>=s,l=m[r.segIndex],u=m[a.segIndex],d=[],f=[];{let e=o?-2.4-n:0,t=l.halfWidth+n;l.axis===0?(d.push([r.x+e,r.z+t]),f.push([r.x+e,r.z-t])):(d.push([r.x-t,r.z+e]),f.push([r.x+t,r.z+e]))}for(let e=r.segIndex;e<a.segIndex;e++){let t=m[e],r=m[e+1],i=(t.axis===0?t.halfWidth:r.halfWidth)+n,a=(t.axis===1?t.halfWidth:r.halfWidth)+n;d.push([r.x0-a,r.z0+i]),f.push([r.x0+a,r.z0-i])}{let e=c?u.halfWidth+n:0,t=u.halfWidth+n;u.axis===0?(d.push([a.x+e,a.z+t]),f.push([a.x+e,a.z-t])):(d.push([a.x-t,a.z+e]),f.push([a.x+t,a.z+e]))}return[...f,...d.reverse()]},toleranceMsAtBeat:l}}function h2(e,t,n,r=1e-9){for(let i of e)if(t>=i.minX-r&&t<=i.maxX+r&&n>=i.minZ-r&&n<=i.maxZ+r)return!0;return!1}function g2(e,t,n,r,i){let a=1e-7,o=r===0?t:n,s=r===0?n:t,c=o+i,l=[];for(let t of e){let e=r===0?t.minZ:t.minX,n=r===0?t.maxZ:t.maxX;if(s<e-a||s>n+a)continue;let i=r===0?t.minX:t.minZ,u=r===0?t.maxX:t.maxZ;u<o-a||i>c+a||l.push([i,u])}l.sort((e,t)=>e[0]-t[0]);let u=o,d=!1;for(let[e,t]of l){if(e>u+a)break;if(d=!0,t>u&&(u=t),u>=c)return 1/0}return d?u>=c?1/0:u-o:0}var _2=class{constructor(e,t={}){Q(this,`route`,void 0),Q(this,`dt`,void 0),Q(this,`pickupRadius`,void 0),Q(this,`judgeWindow`,void 0),Q(this,`pull`,void 0),Q(this,`time`,0),Q(this,`x`,0),Q(this,`z`,0),Q(this,`axis`,0),Q(this,`prevX`,0),Q(this,`prevZ`,0),Q(this,`prevTime`,0),Q(this,`alive`,!0),Q(this,`cleared`,!1),Q(this,`moveStart`,0),Q(this,`trail`,[]),Q(this,`collected`,new Set),Q(this,`judgements`,[]),Q(this,`firstUnjudged`,0),Q(this,`availablePickups`,0),Q(this,`fail`,null),Q(this,`lateInputClampSec`,0),Q(this,`inputs`,[]),Q(this,`deferred`,null),Q(this,`legX`,0),Q(this,`legZ`,0),Q(this,`legDist`,0),Q(this,`lastTapJudged`,null),this.route=e,this.dt=1/(t.stepHz??120),this.pickupRadius=t.pickupRadius??.62,this.judgeWindow=t.judgeWindow??.2,this.pull=Math.min(1,Math.max(0,t.pull??e.chart.meta.pull??.5)),this.reset()}reset(e){let t=this.route,n=e===void 0?t.startTime:Math.max(t.startTime,e),r=t.pointAtTime(n),i=r.axis;for(let e of t.corners)Math.abs(e.t-n)<1e-9&&(i=e.axisAfter);this.moveStart=n,this.time=n,this.prevTime=n,this.x=this.prevX=this.legX=r.x,this.z=this.prevZ=this.legZ=r.z,this.legDist=t.speed.distanceAt(n),this.axis=i,this.alive=!0,this.cleared=!1,this.fail=null,this.trail=[{x:r.x,z:r.z,t:n}],this.collected=new Set,this.judgements=t.turnTimes.map(()=>null),this.firstUnjudged=t.turnTimes.findIndex(e=>e>n+1e-9),this.firstUnjudged<0&&(this.firstUnjudged=t.turnTimes.length),this.availablePickups=t.pickups.filter(e=>e.t>=n).length,this.inputs=[],this.deferred=null,this.lastTapJudged=null,this.lateInputClampSec=0}setClock(e){this.time=Math.min(e,this.time),this.prevTime=this.time}queueInput(e){let t=this.inputs.length;for(;t>0&&this.inputs[t-1]>e;)t--;this.inputs.splice(t,0,e)}get pendingInputs(){return this.inputs.length}advanceTo(e){let t=[],n=0;for(;this.time+this.dt<=e+1e-9&&n++<1e5&&(this.step(t),this.alive&&!this.cleared););if(!this.alive||this.cleared){for(let e of this.inputs)t.push({type:`ignored`,t:e,reason:this.cleared?`cleared`:`dead`});this.inputs=[]}return t}renderPosition(e){if(!this.alive||this.cleared||this.time<=this.prevTime)return{x:this.x,z:this.z};let t=Math.min(1,Math.max(0,(e-this.time)/this.dt));return{x:this.prevX+(this.x-this.prevX)*t,z:this.prevZ+(this.z-this.prevZ)*t}}step(e){let t=this.time+this.dt;for(this.prevX=this.x,this.prevZ=this.z,this.prevTime=this.time;this.alive&&!this.cleared;){let n=this.inputs.length?this.inputs[0]:1/0,r=this.deferred?this.deferred.t:1/0;if(Math.min(n,r)>t)break;if(r<=n){let t=this.deferred;if(this.deferred=null,this.moveTo(t.t,e),!this.alive||this.cleared)break;this.turn(t.t,t.turnIndex,t.delta,e,!0);continue}let i=this.inputs.shift();if(i<this.time-1e-6&&(this.lateInputClampSec=Math.max(this.lateInputClampSec,this.time-i),i=this.time),this.moveTo(i,e),!this.alive||this.cleared)break;this.applyTap(i,e)}this.alive&&!this.cleared&&this.moveTo(t,e),this.alive&&!this.cleared&&(this.time=t)}applyTap(e,t){if(e<this.moveStart-1e-9){t.push({type:`ignored`,t:e,reason:`not-moving`});return}if(this.deferred){let n=this.deferred;this.deferred=null,this.turn(e,n.turnIndex,n.delta,t,!0)}let n=this.route.turnTimes,r=-1,i=this.judgeWindow;for(let t=this.firstUnjudged;t<n.length;t++){let a=e-n[t];if(a<-this.judgeWindow)break;Math.abs(a)<=i&&(r=t,i=Math.abs(a))}let a=null;r>=0&&(a=e-n[r],this.judgements[r]=a,this.firstUnjudged=r+1),this.lastTapJudged={turnIndex:r,delta:a};let o=this.pull>0&&this.onPad(r);o&&a!==null&&a<0?this.deferred={t:e-this.pull*a,turnIndex:r,delta:a}:this.turn(e,r,a,t,o)}turn(e,t,n,r,i){let a=this.route,o=0,s=0,c=this.x,l=this.z;if(i){let t=a.pointAtTime(e),n=this.x+this.pull*(t.x-this.x),r=this.z+this.pull*(t.z-this.z);this.canStand(n,r)&&(o=n-this.x,s=r-this.z,this.x=n,this.z=r)}let u=this.axis===0?this.x:c,d=this.axis===0?l:this.z;this.axis=1-this.axis,this.legX=this.x,this.legZ=this.z,this.legDist=a.speed.distanceAt(Math.max(e,this.moveStart)),this.trail.push({x:u,z:d,t:e}),r.push({type:`turn`,t:e,x:u,z:d,axis:this.axis,turnIndex:t,deltaSec:n,pullX:o,pullZ:s})}onPad(e){if(e<0)return!1;let t=this.route,n=t.corners[e];if(n.axisAfter===this.axis)return!1;let r=this.axis===0?this.x-n.x:this.z-n.z;return Math.abs(r)<=n.toleranceSec*t.speed.speedAt(n.t)+1e-9}canStand(e,t){let n=this.route;if(g2(n.rects,e,t,0,0)===0)return!1;for(let r of n.obstacles)if(!(r.openTime!==void 0&&this.time>=r.openTime)&&v2(r,0,e,t,0,n.headRadius)!==1/0)return!1;return!0}moveTo(e,t){let n=this.route;if(e<=this.moveStart){this.time=e;return}let r=Math.min(e,n.finishTime),i=Math.min(Math.max(this.time,this.moveStart),r),a=n.speed.distanceAt(i),o=n.speed.distanceAt(r),s=Math.max(0,o-a),c=g2(n.rects,this.x,this.z,this.axis,s),l=this.obstacleHit(s,a),u=Math.min(c,l.dist),d=Math.min(s,u);this.collectAlong(d,a,t);let f=(u<=s?a+d:o)-this.legDist;if(this.axis===0?this.x=this.legX+f:this.z=this.legZ+f,u<=s){let e=n.speed.timeAtDistance(a+d);this.time=e,this.alive=!1;let r=l.dist<=c?`obstacle`:`edge`;this.fail={type:`fail`,t:e,x:this.x,z:this.z,cause:r,obstacleId:r===`obstacle`?l.id:void 0,analysis:this.analyseFail(e)},t.push(this.fail)}else this.time=r,e>=n.finishTime&&(this.cleared=!0,t.push({type:`clear`,t:n.finishTime}))}analyseFail(e){let t=this.route.turnTimes,n=this.firstUnjudged;if(n<t.length&&t[n]<=e)return{kind:`missed`,turnIndex:n,deltaMs:(e-t[n])*1e3};let r=this.lastTapJudged;return r&&r.delta!==null?{kind:r.delta<0?`early`:`late`,turnIndex:r.turnIndex,deltaMs:r.delta*1e3}:r?{kind:`extra`,turnIndex:-1,deltaMs:0}:{kind:`unknown`,turnIndex:-1,deltaMs:0}}collectAlong(e,t,n){let r=this.route,i=this.axis===0?this.x:this.z,a=this.axis===0?this.z:this.x;for(let o of r.pickups){if(this.collected.has(o.id)||o.t<this.moveStart)continue;let s=this.axis===0?o.x:o.z,c=this.axis===0?o.z:o.x,l=Math.min(Math.max(s,i),i+e),u=s-l,d=c-a;u*u+d*d<=this.pickupRadius*this.pickupRadius&&(this.collected.add(o.id),n.push({type:`pickup`,id:o.id,t:r.speed.timeAtDistance(t+Math.max(0,l-i))}))}}obstacleHit(e,t){let n=this.route,r=1/0,i=-1,a=this.axis===0?this.x:this.z,o=this.axis===0?this.z:this.x;for(let s of n.obstacles){let c=v2(s,this.axis,a,o,e,n.headRadius);c>=r||s.openTime!==void 0&&n.speed.timeAtDistance(t+c)>=s.openTime||(r=c,i=s.id)}return{dist:r,id:i}}};function v2(e,t,n,r,i,a){let o,s;if(e.box){let i=t===0?e.box.minX:e.box.minZ,c=t===0?e.box.maxX:e.box.maxZ,l=t===0?e.box.minZ:e.box.minX,u=t===0?e.box.maxZ:e.box.maxX,d=a;if(r<l||r>u){let e=r<l?l-r:r-u;if(e>=a)return 1/0;d=Math.sqrt(a*a-e*e)}o=i-d-n,s=c+d-n}else{let i=t===0?e.x:e.z,c=t===0?e.z:e.x,l=e.radius+a,u=Math.abs(c-r);if(u>=l)return 1/0;let d=Math.sqrt(l*l-u*u);o=i-d-n,s=i+d-n}return s<0||o>i?1/0:Math.max(0,o)}var y2={title:{SELECT:`loading`},loading:{LOADED:`ready`,LOAD_FAILED:`error`,EXIT:`title`},ready:{START:`countdown`,EXIT:`title`},countdown:{GO:`playing`,PAUSE:`paused`,EXIT:`title`},playing:{PAUSE:`paused`,FAIL:`failed`,CLEAR:`cleared`,EXIT:`title`},paused:{RESUME:`countdown`,RETRY:`countdown`,EXIT:`title`},failed:{RETRY:`countdown`,EXIT:`title`},cleared:{RETRY:`countdown`,EXIT:`title`},error:{EXIT:`title`,SELECT:`loading`}},b2=class{constructor(){Q(this,`state`,`title`),Q(this,`listeners`,[])}send(e){let t=function(e,t){return y2[e][t]??null}(this.state,e);if(t===null)return!1;let n=this.state;this.state=t;for(let r of this.listeners)r(t,n,e);return!0}onChange(e){this.listeners.push(e)}},x2=6e3,S2=2e3,C2=2e3;function w2(e){if(e===null)return`none`;let t=Math.abs(e);return t<=.04?`perfect`:t<=.08?`good`:t<=.14?`ok`:`none`}var T2={perfect:1,good:.6,ok:.3,none:0},E2=18e4;function e4(e,t){let n=Math.max(0,Math.min(10,Math.floor(e.charges))),r=Number.isFinite(e.since)?e.since:t;if(r>t&&(r=t),n>=10)return{charges:10,since:t};let i=Math.floor((t-r)/E2);return i>0&&(n=Math.min(10,n+i),r=n>=10?t:r+i*E2),{charges:n,since:r}}var t4=`resonant-atlas.save`;function n4(){return{lang:`zh`,musicVolume:.9,sfxVolume:.8,muted:!1,bloom:`low`,quality:`auto`,reducedMotion:!1,routePreview:!0,showJudge:!0,melody:`tap`,freePlay:!1,audioOffsetMs:0,inputOffsetMs:0,visualOffsetMs:0,tutorialSeen:!1}}function r4(){return{bestProgress:0,bestScore:0,bestPickups:0,cleared:!1,attempts:0,practiceBestProgress:0,practiceRuns:0}}function i4(e){return{version:3,levels:{},settings:n4(),energy:function(e){return{charges:10,since:e}}(e)}}var a4=(e,t,n=-1/0,r=1/0)=>typeof e==`number`&&Number.isFinite(e)?Math.min(r,Math.max(n,e)):t,o4=(e,t)=>typeof e==`boolean`?e:t,s4=(e,t,n)=>typeof e==`string`&&t.includes(e)?e:n,c4=e=>typeof e==`object`&&!!e&&!Array.isArray(e);function l4(e){let t=r4();return c4(e)?{bestProgress:a4(e.bestProgress,0,0,1),bestScore:Math.round(a4(e.bestScore,0,0,1e4)),bestPickups:Math.round(a4(e.bestPickups,0,0,999)),cleared:o4(e.cleared,!1),attempts:Math.round(a4(e.attempts,0,0,1e7)),practiceBestProgress:a4(e.practiceBestProgress,0,0,1),practiceRuns:Math.round(a4(e.practiceRuns,0,0,1e7))}:t}function u4(e,t){let n=i4(t);if(!c4(e))return n;let r=a4(e.version??e.v,0);if(r===1){if(c4(e.best))for(let[t,r]of Object.entries(e.best)){if(!c4(r))continue;let e=r4();e.bestProgress=a4(r.progress,0,0,100)/100,e.bestScore=Math.round(a4(r.score,0,0,1e4)),e.cleared=e.bestProgress>=1,n.levels[t]=e}return n.settings.lang=s4(e.lang,[`zh`,`en`],`zh`),n}if(c4(e.levels))for(let[t,r]of Object.entries(e.levels))n.levels[t]=l4(r);return n.settings=function(e){let t=n4();return c4(e)?{lang:s4(e.lang,[`zh`,`en`],t.lang),musicVolume:a4(e.musicVolume,t.musicVolume,0,1),sfxVolume:a4(e.sfxVolume,t.sfxVolume,0,1),muted:o4(e.muted,t.muted),bloom:s4(e.bloom,[`off`,`low`,`high`],t.bloom),quality:s4(e.quality,[`auto`,`low`,`medium`,`high`],t.quality),reducedMotion:o4(e.reducedMotion,t.reducedMotion),routePreview:o4(e.routePreview,t.routePreview),showJudge:o4(e.showJudge,t.showJudge),melody:s4(e.melody,[`tap`,`track`],t.melody),freePlay:o4(e.freePlay,t.freePlay),audioOffsetMs:a4(e.audioOffsetMs,0,-300,500),inputOffsetMs:a4(e.inputOffsetMs,0,-200,200),visualOffsetMs:a4(e.visualOffsetMs,0,-100,100),tutorialSeen:o4(e.tutorialSeen,!1)}:t}(e.settings),c4(e.settings)&&r===2&&typeof e.settings.offsetMs==`number`&&(n.settings.audioOffsetMs=a4(e.settings.offsetMs,0,-300,500)),c4(e.energy)&&(n.energy={charges:Math.round(a4(e.energy.charges,10,0,10)),since:a4(e.energy.since??e.energy.updatedAt,t,0,t)}),n}function d4(e){let t=[],n=[],r={turns:0,durationSec:0,lengthUnits:0,minSegmentSec:1/0,minToleranceMs:1/0,maxToleranceMs:0,medianIntervalSec:0,pickups:0,obstacles:0,lateralSpread:0},i=e=>t.push(e);if(e.format!==`resonant-atlas-chart`&&i(`unknown format ${String(e.format)}`),e.version!==1&&i(`unsupported chart version ${String(e.version)}`),e.tempoMap?.length||i(`tempo map missing`),e.speedMap?.length||i(`speed map missing`),e.tolerance?.length||i(`tolerance map missing`),e.audio?.score||i(`no score file`),t.length)return{errors:t,warnings:n,stats:r};for(let t of e.tempoMap)t.bpm>20&&t.bpm<400||i(`bad bpm ${t.bpm}`);for(let t of e.speedMap)t.unitsPerSec>0||i(`bad speed ${t.unitsPerSec}`);e.finishBeat>e.startBeat||i(`finish must come after start`);let a=e.turns.map(e=>e.beat);for(let e=0;e<a.length;e++)Number.isFinite(a[e])||i(`turn ${e} has no beat`),e>0&&a[e]<=a[e-1]&&i(`turn ${e} (beat ${a[e]}) is not after turn ${e-1}`);if(a.length&&a[0]<=e.startBeat&&i(`first turn must come after the start (lead-in)`),a.length&&a[a.length-1]>=e.finishBeat&&i(`last turn must come before the finish`),t.length)return{errors:t,warnings:n,stats:r};let o=m2(e),s=o.tempo;r.turns=a.length,r.durationSec=o.finishTime-o.startTime,r.lengthUnits=o.length,r.pickups=o.pickups.length,r.obstacles=o.obstacles.length,o.turnTimes.length&&o.turnTimes[0]-o.startTime<1.2&&i(`lead-in before the first turn is only ${(o.turnTimes[0]-o.startTime).toFixed(2)} s`),s.beatToSec(e.finishBeat)>e.audio.durationSec-1&&i(`finish is too close to the end of the audio`),s.beatToSec(e.startBeat-e.countInBeats)<e.audio.syncOnsetSec-.02&&i(`count-in starts before the sync marker`);let c=[];o.segments.forEach((t,n)=>{let a=t.axis===0?t.x1-t.x0:t.z1-t.z0;a>0||i(`segment ${n} has non-positive length`);let s=t.t1-t.t0;if(n>0&&n<o.segments.length-1){c.push(s),r.minSegmentSec=Math.min(r.minSegmentSec,s);let t=o.segments[n-1].halfWidth+o.segments[n+1].halfWidth;a<t-1e-6&&i(`segment ${n} (beat ${e.turns[n-1].beat}) is ${a.toFixed(2)} long but corner pads need ${t.toFixed(2)}`)}t.halfWidth<o.headRadius*1.5&&i(`segment ${n} is narrower than the head`)}),c.sort((e,t)=>e-t),r.medianIntervalSec=c.length?c[c.length>>1]:0;for(let e of o.corners)r.minToleranceMs=Math.min(r.minToleranceMs,e.toleranceSec*1e3),r.maxToleranceMs=Math.max(r.maxToleranceMs,e.toleranceSec*1e3);for(let e=o.startTime;e<=o.finishTime;e+=.01){let t=o.pointAtTime(e);if(!h2(o.rects,t.x,t.z)){i(`ideal path leaves the corridor at t=${e.toFixed(2)}`);break}}let l=-1/0;for(let t of e.phrases)if(t.beat<=l&&i(`phrase ${t.id} is out of order`),l=t.beat,(t.beat<e.startBeat||t.beat>=e.finishBeat)&&i(`phrase ${t.id} outside the level`),t.checkpoint){let e=s.beatToSec(t.beat),r=o.turnTimes.find(t=>t>e-1e-9);r!==void 0&&r-e<.5&&Math.abs(r-e)>1e-6&&n.push(`checkpoint ${t.id} is only ${(r-e).toFixed(2)} s before a turn`)}e.phrases.length||i(`no phrases`);for(let t of o.pickups){(t.beat<=e.startBeat||t.beat>=e.finishBeat)&&i(`pickup at beat ${t.beat} is outside the level`);let n=Math.min(...o.turnTimes.map(e=>Math.abs(e-t.t)),1/0);n<.12&&i(`pickup at beat ${t.beat} is ${Math.round(n*1e3)} ms from a turn (unsafe)`),h2(o.rects,t.x,t.z)||i(`pickup at beat ${t.beat} is off the path`)}for(let t of o.obstacles){let n=o.toleranceMsAtBeat(t.beat)/1e3;if(t.openTime!==void 0){let e=t.t-t.openTime;e<Math.max(.6,n*3)&&i(`gate at beat ${t.beat} opens only ${e.toFixed(2)} s before arrival`)}else{let n=Math.abs(e.obstacles[t.id].lateral)-t.radius-o.headRadius;n<.25&&i(`obstacle at beat ${t.beat} leaves only ${n.toFixed(2)} clearance on the ideal path`)}}for(let t of e.cues)(t.beat<e.startBeat-e.countInBeats-1e-6||t.beat>e.finishBeat+16)&&n.push(`cue ${t.type} at beat ${t.beat} is outside the song`);let u=e.meter.beatsPerBar;Math.abs(e.finishBeat/u-Math.round(e.finishBeat/u))>1e-6&&n.push(`finish beat ${e.finishBeat} is not on a downbeat`);let d=1/0,f=-1/0;for(let e of o.corners)d=Math.min(d,e.x-e.z),f=Math.max(f,e.x-e.z);r.lateralSpread=o.corners.length?(f-d)/Math.SQRT2:0;let p=new _2(o);for(let e of o.turnTimes)p.queueInput(e);return p.setClock(o.startTime-.5),p.advanceTo(o.finishTime+1),p.cleared?p.collected.size!==o.pickups.length&&i(`perfect replay collects ${p.collected.size}/${o.pickups.length} pickups`):i(`perfect replay fails at t=${p.fail?.t.toFixed(2)} (${p.fail?.cause})`),{errors:t,warnings:n,stats:r}}var f4=class{constructor(){Q(this,`minGapMs`,30),Q(this,`compatMouseMs`,900),Q(this,`lastAccepted`,-1/0),Q(this,`lastTouch`,-1/0),Q(this,`heldKeys`,new Set)}accept(e){if(e.source===`key`){let t=e.key??`key`;if(e.repeat||this.heldKeys.has(t))return!1;this.heldKeys.add(t)}return e.source===`touch`&&(this.lastTouch=e.timeMs),e.source===`mouse`&&e.timeMs-this.lastTouch<this.compatMouseMs||e.timeMs-this.lastAccepted<this.minGapMs?!1:(this.lastAccepted=e.timeMs,!0)}keyUp(e){this.heldKeys.delete(e)}reset(){this.lastAccepted=-1/0,this.lastTouch=-1/0,this.heldKeys.clear()}},p4=`modulepreload`,m4={},h4={},g4=function(e,t,n){if(t in e)return e[t];let r=n();if(!r){e[t]=void 0;return}let i=r.then(()=>{e[t]=void 0},n=>{throw delete e[t],n});return e[t]=i,i},_4=function(e,t,n){let r=Promise.resolve();if(t&&t.length>0){let e,i=document.querySelector(`meta[property=csp-nonce]`),a=i?.nonce||i?.getAttribute(`nonce`);r=function(e){return Promise.all(e.map(e=>Promise.resolve(e).then(e=>({status:`fulfilled`,value:e}),e=>({status:`rejected`,reason:e}))))}(t.map(t=>{var r;t=function(e,t){return new URL(e,t).href}(t,n);let i=(r=t,import.meta.resolve?new URL(import.meta.resolve(r)):new URL(r,import.meta.url)),o=i.pathname.endsWith(`.css`);return g4(m4,i.href,()=>{if(e===void 0){e={all:new Set,styles:new Set};let t=document.getElementsByTagName(`link`);for(let n=t.length-1;n>=0;n--){let r=t[n];e.all.add(r.href),r.rel===`stylesheet`&&e.styles.add(r.href)}}let t=o?e.styles:e.all,n=o?h4[i.href]:void 0;if(!n&&t.has(i.href))return;let r=document.createElement(`link`);if(r.rel=o?`stylesheet`:p4,o||(r.as=`script`),r.crossOrigin=``,r.href=i.href,a&&r.setAttribute(`nonce`,a),n&&delete h4[i.href],n?.isConnected?n.replaceWith(r):document.head.appendChild(r),o)return new Promise((e,t)=>{let n=a=>{r.removeEventListener(`load`,n),r.removeEventListener(`error`,n),a.type===`error`?(h4[i.href]=r,t(Error(`Unable to preload CSS for ${i}`))):e(a)};r.addEventListener(`load`,n),r.addEventListener(`error`,n)})})}).filter(e=>e!==void 0))}function i(e){let t=new Event(`vite:preloadError`,{cancelable:!0});if(t.payload=e,window.dispatchEvent(t),!t.defaultPrevented)throw e}return r.then(t=>{for(let e of t||[])e.status===`rejected`&&i(e.reason);return e().catch(i)})},v4=(e,t,n)=>_4(e,t,n).then(e=>e?.()),y4=[{id:`conservatory`,order:1,name:{zh:`晨露温室`,en:`Dewglass Conservatory`},tagline:{zh:`钢片琴一个音一个音唤醒清晨的玻璃花房`,en:`A celesta wakes a glasshouse at dawn, note by note`},bpm:96,durationSec:73,difficulty:1,key:`D`,finished:!0,theme:{a:`#9fe3c4`,b:`#ffd9a0`,ink:`#14352f`},sfxChord:[62,69,74,78,81],loadWorld:()=>v4(()=>import(`./conservatory-CW3mjvQi.js`).then(e=>()=>e.build),__vite__mapDeps([0,1]),import.meta.url)},{id:`estuary`,order:2,name:{zh:`潮汐工坊`,en:`Clockwork Estuary`},tagline:{zh:`马林巴与齿轮在潮水里对拍`,en:`Marimba and gears keep time with the tide`},bpm:116,durationSec:77,difficulty:2,key:`Em`,finished:!0,theme:{a:`#f0b35a`,b:`#5ec4c9`,ink:`#2a1c12`},sfxChord:[64,71,76,79,83],loadWorld:()=>v4(()=>import(`./estuary-CsqO7mGq.js`).then(e=>()=>e.build),__vite__mapDeps([2,1]),import.meta.url)},{id:`archive`,order:3,name:{zh:`极光档案馆`,en:`Aurora Archive`},tagline:{zh:`玻璃琴的琶音点亮悬浮的星图书库`,en:`Glass-harp arpeggios light a floating star library`},bpm:132,durationSec:84,difficulty:3,key:`Dm`,finished:!0,theme:{a:`#8f7bff`,b:`#5ff0c8`,ink:`#0d1030`},sfxChord:[62,69,74,77,81],loadWorld:()=>v4(()=>import(`./archive-BI-PV4Ul.js`).then(e=>()=>e.build),__vite__mapDeps([3,1]),import.meta.url)},{id:`starlight`,order:4,name:{zh:`纸月星河`,en:`Paper Moon Sky`},tagline:{zh:`《小星星》· 八音盒点亮云海上的纸灯`,en:`“Twinkle, Twinkle” · a music box lights paper lanterns over the clouds`},bpm:104,durationSec:72,difficulty:1,key:`C`,finished:!0,theme:{a:`#ffd48a`,b:`#c3a8ff`,ink:`#1a1440`},sfxChord:[60,67,72,76,79],loadWorld:()=>v4(()=>import(`./starlight-B4Pf-pyd.js`).then(e=>()=>e.build),__vite__mapDeps([4,1]),import.meta.url)},{id:`jasmine`,order:5,name:{zh:`茉莉水巷`,en:`Jasmine Waterway`},tagline:{zh:`《茉莉花》· 筝声穿过晨雾里的水乡`,en:`“Mo Li Hua” · a zither through a misty water town`},bpm:88,durationSec:79,difficulty:2,key:`F`,finished:!0,theme:{a:`#a9d8c4`,b:`#ffc9a0`,ink:`#17322e`},sfxChord:[65,72,77,81,84],loadWorld:()=>v4(()=>import(`./jasmine-D090Cfna.js`).then(e=>()=>e.build),__vite__mapDeps([5,1]),import.meta.url)},{id:`sleighbell`,order:6,name:{zh:`雪谷铃程`,en:`Sleighbell Valley`},tagline:{zh:`《铃儿响叮当》· 从夕照滑进亮灯的雪村`,en:`“Jingle Bells” · from the last sun into a lamplit snow village`},bpm:126,durationSec:78,difficulty:2,key:`G`,finished:!0,theme:{a:`#ff9a7a`,b:`#a8c8ff`,ink:`#1a2248`},sfxChord:[67,74,79,83,86],loadWorld:()=>v4(()=>import(`./sleighbell-C7i4_5iE.js`).then(e=>()=>e.build),__vite__mapDeps([6,1]),import.meta.url)},{id:`ode`,order:7,name:{zh:`晨歌原野`,en:`Morning Fields`},tagline:{zh:`《欢乐颂》· 钢片琴一步一个音，走进日出的麦田`,en:`“Ode to Joy” · a celesta, one note per step, into the sunrise`},bpm:112,durationSec:86,difficulty:1,key:`D`,finished:!0,theme:{a:`#ffd26a`,b:`#8fd27a`,ink:`#1e3a22`},sfxChord:[62,69,74,78,81],loadWorld:()=>v4(()=>import(`./simple-DuMhGl8a.js`).then(e=>()=>e.buildOde),__vite__mapDeps([7,1]),import.meta.url)},{id:`farewell`,order:8,name:{zh:`长亭晚照`,en:`Pavilion at Dusk`},tagline:{zh:`《送别》· 拇指琴慢慢走到夕阳下的长亭`,en:`“Dreaming of Home and Mother” · a kalimba walks to a pavilion at sunset`},bpm:84,durationSec:97,difficulty:2,key:`C`,finished:!0,theme:{a:`#ffb070`,b:`#b8a0d8`,ink:`#3a2030`},sfxChord:[60,67,72,76,79],loadWorld:()=>v4(()=>import(`./simple-DuMhGl8a.js`).then(e=>()=>e.buildFarewell),__vite__mapDeps([7,1]),import.meta.url)},{id:`elise`,order:9,name:{zh:`琴键回廊`,en:`Gallery of Keys`},tagline:{zh:`《致爱丽丝》· 八音盒在烛光回廊里转圈`,en:`“Für Elise” · a music box turns in a candlelit gallery`},bpm:120,durationSec:83,difficulty:3,key:`Am`,finished:!0,theme:{a:`#f0c870`,b:`#b8a8ff`,ink:`#181230`},sfxChord:[57,64,69,72,76],loadWorld:()=>v4(()=>import(`./simple-DuMhGl8a.js`).then(e=>()=>e.buildElise),__vite__mapDeps([7,1]),import.meta.url)},{id:`mountain`,order:10,name:{zh:`幽光矿洞`,en:`Glowcap Deep`},tagline:{zh:`《在山魔王的宫殿里》· 越走越快，岔路是假的，灯还会灭`,en:`“In the Hall of the Mountain King” · faster and faster, past false forks and through the dark`},bpm:100,durationSec:90,difficulty:3,key:`Bm`,finished:!0,theme:{a:`#6af0d0`,b:`#c0a0ff`,ink:`#120f22`},sfxChord:[59,66,71,74,78],loadWorld:()=>v4(()=>import(`./simple-DuMhGl8a.js`).then(e=>()=>e.buildMountain),__vite__mapDeps([7,1]),import.meta.url)},{id:`bazaar`,order:11,name:{zh:`彩篷集市`,en:`Awning Bazaar`},tagline:{zh:`《土耳其进行曲》· 布篷遮住了路，小巷子别拐进去`,en:`“Rondo alla Turca” · awnings hide the road, and the side alleys go nowhere`},bpm:120,durationSec:66,difficulty:3,key:`Am`,finished:!0,theme:{a:`#ffb040`,b:`#e84a5a`,ink:`#3a1c14`},sfxChord:[57,64,69,72,76],loadWorld:()=>v4(()=>import(`./simple-DuMhGl8a.js`).then(e=>()=>e.buildBazaar),__vite__mapDeps([7,1]),import.meta.url)}],b4=e=>y4.find(t=>t.id===e),x4=Math.SQRT1_2,S4=new K(x4,0,x4),C4=new K(x4,0,-x4),w4={portrait:{fov:55,pitch:27.5,dist:28,ahead:5.6},wide:{fov:43,pitch:21.5,dist:25.5,ahead:4.6}},T4=class{setShots(e,t){this.shots=e.map(e=>({t:t(e.beat),pitch:ln.degToRad(e.pitch??0),dist:e.dist??1,yaw:ln.degToRad(e.yaw??0),ahead:e.ahead??0})).sort((e,t)=>e.t-t.t),this.initialised=!1}shotAt(e){let t=null;for(let n of this.shots)if(n.t<=e+1e-6)t=n;else break;return t??this.shots[0]??{t:0,pitch:0,dist:1,yaw:0,ahead:0}}constructor(e){Q(this,`profile`,void 0),Q(this,`camera`,new ms(46,1,.5,400)),Q(this,`focus`,new K),Q(this,`aspect`,1),Q(this,`pitch`,.9),Q(this,`dist`,30),Q(this,`ahead`,7),Q(this,`zoom`,1),Q(this,`vc`,0),Q(this,`vcVel`,0),Q(this,`outroT`,0),Q(this,`yaw`,0),Q(this,`initialised`,!1),Q(this,`worldScale`,1),Q(this,`hero`,null),Q(this,`heroFocus`,new K),Q(this,`shots`,[]),Q(this,`shot`,{t:0,pitch:0,dist:1,yaw:0,ahead:0}),Q(this,`bias`,{pitch:0,dist:1,yaw:0}),Q(this,`style`,{}),Q(this,`last`,{yawDeg:0,pitchDeg:0,dist:0}),this.profile=e}setProfile(e){this.profile=e,this.initialised=!1}setAspect(e,t){this.aspect=e/Math.max(1,t);let n=this.aspect<1?w4.portrait:w4.wide;this.camera.fov=n.fov,this.pitch=ln.degToRad(n.pitch),this.dist=n.dist,this.ahead=n.ahead,this.camera.aspect=this.aspect,this.camera.updateProjectionMatrix()}snap(){this.camera.view&&this.camera.clearViewOffset(),this.initialised=!1,this.outroT=0,this.yaw=0}fitHalfWidth(){let e=ln.degToRad(this.camera.fov/2),t=Math.atan(Math.tan(e)*this.aspect),n=this.shot.dist<.95?this.shot.dist:1;return this.dist*this.worldScale*n*Math.tan(t)*.86}update(e,t,n,r,i=0){let a=this.profile,o=this.shotAt(i),s=a.centerAt(t),c=a.spanAt(t)+1.6,l=ln.clamp(c/this.fitHalfWidth(),1,1.55/(this.shot.dist<.95?this.shot.dist:1));if(!this.initialised)this.vc=s,this.vcVel=0,this.zoom=l,this.shot={...o},this.initialised=!0;else{let t=this.vc-s,n=this.vcVel+9*t,r=Math.exp(-9*e);this.vc=s+(t+n*e)*r,this.vcVel=(this.vcVel-9*n*e)*r,this.zoom+=(l-this.zoom)*(1-Math.exp(-e*1.2));let i=this.style.cut?1:1-Math.exp(-e*(this.style.ease??.85));this.shot.pitch+=(o.pitch-this.shot.pitch)*i,this.shot.dist+=(o.dist-this.shot.dist)*i,this.shot.yaw+=(o.yaw-this.shot.yaw)*i,this.shot.ahead+=(o.ahead-this.shot.ahead)*i}let u=r?0:this.shot.yaw+ln.degToRad(this.bias.yaw),d=(this.shot.pitch+ln.degToRad(this.bias.pitch))*(this.aspect<1?1:.55),f=this.pitch+d,p=this.dist*this.worldScale*this.zoom*this.shot.dist*this.bias.dist,m=this.ahead+this.shot.ahead+ln.radToDeg(d)*.15,h=this.style;if(!r&&n===`play`&&(h.orbit&&(u+=ln.degToRad(h.orbit.deg)*Math.sin(i*Math.PI*2/h.orbit.periodSec)),h.drift&&(m+=h.drift.units*Math.sin(i*Math.PI*2/h.drift.periodSec)),h.pulse)){let e=h.pulse.beatAt(i);p*=1-h.pulse.amount*Math.exp(-5*(e-Math.floor(e)))}let g=u;if(n===`outro`){this.outroT=Math.min(1,this.outroT+e/6);let t=this.outroT*this.outroT*(3-2*this.outroT);u=r?0:g+(.5-g)*t,this.hero||(f-=t*.28,p*=1+t*.35,m+=t*6)}else n===`preview`&&(f+=.08,p*=1.15);h.cut&&n===`play`?this.yaw=u:this.yaw+=(u-this.yaw)*(1-Math.exp(-e*2)),this.last.yawDeg=ln.radToDeg(this.yaw),this.last.pitchDeg=ln.radToDeg(f),this.last.dist=p;let _=h.anchor&&n===`play`?this.yaw:0,[v,y]=l2(t+m*Math.cos(_),this.vc+m*Math.sin(_));this.focus.set(v,0,y);let b=0;if(n===`outro`&&this.hero){let e=this.outroT*this.outroT*(3-2*this.outroT),t=this.hero,n=ln.degToRad(this.camera.fov/2),r=Math.atan(Math.tan(n)*this.aspect),i=Math.max(t.radius*1.25/Math.tan(r),t.height*.8/Math.tan(n));this.heroFocus.set(t.x,t.height*.46,t.z),this.focus.lerp(this.heroFocus,e),p+=(Math.min(i,60)-p)*e,f+=(ln.degToRad(17)-f)*e,b=(this.aspect<1?.17:.06)*e}b>.001?this.camera.setViewOffset(1e3*this.aspect,1e3,0,b*1e3,1e3*this.aspect,1e3):this.camera.view&&this.camera.clearViewOffset();let x=Math.cos(f)*p,S=Math.sin(f)*p,C=Math.cos(this.yaw),w=Math.sin(this.yaw);this.camera.position.copy(this.focus).addScaledVector(S4,-x*C).addScaledVector(C4,-x*w),this.camera.position.y=this.focus.y+S,this.camera.lookAt(this.focus)}},E4=[[-1,0,.34],[-1,.8,.6],[-.76,1,1.3],[.76,1,1.3],[1,.8,.6],[1,0,.34]],e3=6,t3=140,n3=class{constructor(e){Q(this,`group`,new dl),Q(this,`halfWidth`,void 0),Q(this,`height`,void 0),Q(this,`y`,void 0),Q(this,`staticGeo`,new ho),Q(this,`liveGeo`,new ho),Q(this,`staticPos`,void 0),Q(this,`staticCol`,void 0),Q(this,`livePos`,void 0),Q(this,`liveCol`,void 0),Q(this,`builtCorners`,-1),Q(this,`builtFirst`,null),Q(this,`lastStart`,null),Q(this,`colA`,new J),Q(this,`colB`,new J),Q(this,`tmp`,new J),Q(this,`light`,void 0),this.light=e.light??new K(0,1,0),this.halfWidth=e.halfWidth??.17,this.height=e.height??.2,this.y=e.y??.012,this.colA.set(e.colorA),this.colB.set(e.colorB);let t=t3*((E4.length-1)*7)*6+64;this.staticPos=new Float32Array(t*3),this.staticCol=new Float32Array(t*3),this.livePos=new Float32Array((E4.length-1)*6*3),this.liveCol=new Float32Array((E4.length-1)*6*3),this.staticGeo.setAttribute(`position`,new io(this.staticPos,3).setUsage(wt)),this.staticGeo.setAttribute(`color`,new io(this.staticCol,3).setUsage(wt)),this.liveGeo.setAttribute(`position`,new io(this.livePos,3).setUsage(wt)),this.liveGeo.setAttribute(`color`,new io(this.liveCol,3).setUsage(wt));let n=new to({vertexColors:!0,toneMapped:!1,side:2});n.onBeforeCompile=e=>{e.fragmentShader=e.fragmentShader.replace(`#include <opaque_fragment>`,`#ifdef USE_FOG
          float trail = length(vAir.xz - uAtmos[8].xz);
          outgoingLight *= 0.86 + 0.75 * exp(-trail * 0.42);
        #endif
        #include <opaque_fragment>`)},n.customProgramCacheKey=()=>`ribbon`,n.polygonOffset=!0,n.polygonOffsetFactor=-2,n.polygonOffsetUnits=-2;for(let e of[this.staticGeo,this.liveGeo]){let t=new es(e,n);t.frustumCulled=!1,t.renderOrder=2,t.castShadow=!0,this.group.add(t)}this.staticGeo.setDrawRange(0,0),this.liveGeo.setDrawRange(0,0)}colorAt(e,t,n,r){let i=.5+.5*Math.sin(e*.045);this.tmp.copy(this.colA).lerp(this.colB,i).multiplyScalar(t),n[r]=this.tmp.r,n[r+1]=this.tmp.g,n[r+2]=this.tmp.b}emit(e,t,n,r,i,a,o){let s=E4.length-1,c=r[s][0]-r[0][0],l=r[s][2]-r[0][2],u=(c*this.light.x+l*this.light.z)/(Math.hypot(c,l)||1)*.55;for(let c=0;c<E4.length-1;c++){let l=c===0?1-u:c===s-1?1+u:1,d=[[r[c],a,E4[c][2]],[r[c+1],a,E4[c+1][2]],[i[c+1],o,E4[c+1][2]],[r[c],a,E4[c][2]],[i[c+1],o,E4[c+1][2]],[i[c],o,E4[c][2]]];for(let[r,i,a]of d)e[n*3]=r[0],e[n*3+1]=r[1],e[n*3+2]=r[2],this.colorAt(i,a*l,t,n*3),n++}return n}section(e,t,n,r){let i=this.halfWidth;return E4.map(([a,o])=>[e+n*a*i,this.y+o*this.height,t+r*a*i])}update(e,t,n){let r=e[0];(e.length!==this.builtCorners||r!==this.builtFirst)&&(this.rebuildStatic(e),this.builtCorners=e.length,this.builtFirst=r);let i=this.lastStart;if(!i)return;let a=n===0,o=a?t.x-i.x:t.z-i.z;if(o<=1e-4){this.liveGeo.setDrawRange(0,0);return}let s=a?0:-1,c=+!!a,l=this.section(i.x,i.z,s,c),u=this.section(a?i.x+o:i.x,a?i.z:i.z+o,s,c),d=this.emit(this.livePos,this.liveCol,0,l,u,i.dist,i.dist+o);this.liveGeo.attributes.position.needsUpdate=!0,this.liveGeo.attributes.color.needsUpdate=!0,this.liveGeo.setDrawRange(0,d)}rebuildStatic(e){let t=this.halfWidth,n=Math.max(0,e.length-t3),r=0,i=0,a=t=>{let n=e[t],r=e[t+1];return Math.abs(r.x-n.x)>=Math.abs(r.z-n.z)},o=e[n].x,s=e[n].z;for(let c=n;c<e.length-1;c++){let n=e[c+1],l=a(c),u=l?n.x-o:n.z-s,d=e[c+2],f=d?Math.abs(d.x-n.x)+Math.abs(d.z-n.z):1/0,p=Math.max(0,Math.min(t,u-.001,f/2)),m=Math.max(0,u-p),h=l?0:-1,g=+!!l;if(m>1e-4){let e=this.section(o,s,h,g),t=this.section(l?o+m:o,l?s:s+m,h,g);r=this.emit(this.staticPos,this.staticCol,r,e,t,i,i+m)}i+=m;let _=l?n.x-p:n.x+p,v=l?n.z+p:n.z-p,y=null;for(let e=0;e<=e3;e++){let n=e/e3*(Math.PI/2),a=E4.map(([e,r])=>{let i=l?p/t*(t-e*t):p/t*(t+e*t),a=l?Math.sin(n)*i:-Math.cos(n)*i,o=l?-Math.cos(n)*i:Math.sin(n)*i;return[_+a,this.y+r*this.height,v+o]});y&&(r=this.emit(this.staticPos,this.staticCol,r,y,a,i,i+p*Math.PI/2/e3)),e>0&&(i+=p*Math.PI/2/e3),y=a}if(o=l?n.x:n.x+p,s=l?n.z+p:n.z,!d)break}e.length===1&&(o=e[0].x,s=e[0].z),this.lastStart={x:o,z:s,dist:i},this.staticGeo.attributes.position.needsUpdate=!0,this.staticGeo.attributes.color.needsUpdate=!0,this.staticGeo.setDrawRange(0,r)}reset(){this.builtCorners=-1,this.builtFirst=null,this.lastStart=null,this.staticGeo.setDrawRange(0,0),this.liveGeo.setDrawRange(0,0)}dispose(){this.staticGeo.dispose(),this.liveGeo.dispose(),this.group.children[0].material.dispose()}},r3={name:`CopyShader`,uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`},i3=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error(`THREE.Pass: .render() must be implemented in derived pass.`)}dispose(){}},a3=new Cf(-1,1,1,-1,0,1),o3=new class extends ho{constructor(){super(),this.setAttribute(`position`,new Y([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute(`uv`,new Y([0,2,0,0,2,0],2))}},s3=class{constructor(e){this._mesh=new es(o3,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,a3)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}},c3=class extends i3{constructor(e,t){super(),this.textureID=t===void 0?`tDiffuse`:t,e instanceof ls?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=os.clone(e.uniforms),this.material=new ls({name:e.name===void 0?`unspecified`:e.name,defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this.fsQuad=new s3(this.material)}render(e,t,n){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=n.texture),this.fsQuad.material=this.material,this.renderToScreen?e.setRenderTarget(null):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil)),this.fsQuad.render(e)}dispose(){this.material.dispose(),this.fsQuad.dispose()}},l3=class extends i3{constructor(e,t){super(),this.scene=e,this.camera=t,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,t,n){let r=e.getContext(),i=e.state,a,o;i.buffers.color.setMask(!1),i.buffers.depth.setMask(!1),i.buffers.color.setLocked(!0),i.buffers.depth.setLocked(!0),this.inverse?(a=0,o=1):(a=1,o=0),i.buffers.stencil.setTest(!0),i.buffers.stencil.setOp(r.REPLACE,r.REPLACE,r.REPLACE),i.buffers.stencil.setFunc(r.ALWAYS,a,0xffffffff),i.buffers.stencil.setClear(o),i.buffers.stencil.setLocked(!0),e.setRenderTarget(n),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(t),this.clear&&e.clear(),e.render(this.scene,this.camera),i.buffers.color.setLocked(!1),i.buffers.depth.setLocked(!1),i.buffers.color.setMask(!0),i.buffers.depth.setMask(!0),i.buffers.stencil.setLocked(!1),i.buffers.stencil.setFunc(r.EQUAL,1,0xffffffff),i.buffers.stencil.setOp(r.KEEP,r.KEEP,r.KEEP),i.buffers.stencil.setLocked(!0)}},u3=class extends i3{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}},d3=class{constructor(e,t){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),t===void 0){let n=e.getSize(new U);this._width=n.width,this._height=n.height,t=new tr(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:k}),t.texture.name=`EffectComposer.rt1`}else this._width=t.width,this._height=t.height;this.renderTarget1=t,this.renderTarget2=t.clone(),this.renderTarget2.texture.name=`EffectComposer.rt2`,this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new c3(r3),this.copyPass.material.blending=0,this.clock=new ep}swapBuffers(){let e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,t){this.passes.splice(t,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){let t=this.passes.indexOf(e);t!==-1&&this.passes.splice(t,1)}isLastEnabledPass(e){for(let t=e+1;t<this.passes.length;t++)if(this.passes[t].enabled)return!1;return!0}render(e){e===void 0&&(e=this.clock.getDelta());let t=this.renderer.getRenderTarget(),n=!1;for(let t=0,r=this.passes.length;t<r;t++){let r=this.passes[t];if(r.enabled!==!1){if(r.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(t),r.render(this.renderer,this.writeBuffer,this.readBuffer,e,n),r.needsSwap){if(n){let t=this.renderer.getContext(),n=this.renderer.state.buffers.stencil;n.setFunc(t.NOTEQUAL,1,0xffffffff),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),n.setFunc(t.EQUAL,1,0xffffffff)}this.swapBuffers()}l3!==void 0&&(r instanceof l3?n=!0:r instanceof u3&&(n=!1))}}this.renderer.setRenderTarget(t)}reset(e){if(e===void 0){let t=this.renderer.getSize(new U);this._pixelRatio=this.renderer.getPixelRatio(),this._width=t.width,this._height=t.height,(e=this.renderTarget1.clone()).setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,t){this._width=e,this._height=t;let n=this._width*this._pixelRatio,r=this._height*this._pixelRatio;this.renderTarget1.setSize(n,r),this.renderTarget2.setSize(n,r);for(let e=0;e<this.passes.length;e++)this.passes[e].setSize(n,r)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}},f3=class extends i3{constructor(e,t,n=null,r=null,i=null){super(),this.scene=e,this.camera=t,this.overrideMaterial=n,this.clearColor=r,this.clearAlpha=i,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this._oldClearColor=new J}render(e,t,n){let r=e.autoClear,i,a;e.autoClear=!1,this.overrideMaterial!==null&&(a=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(i=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==1&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:n),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(i),this.overrideMaterial!==null&&(this.scene.overrideMaterial=a),e.autoClear=r}},p3={name:`LuminosityHighPassShader`,shaderID:`luminosityHighPass`,uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new J(0)},defaultOpacity:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform vec3 defaultColor;
		uniform float defaultOpacity;
		uniform float luminosityThreshold;
		uniform float smoothWidth;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );

			float v = luminance( texel.xyz );

			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );

			gl_FragColor = mix( outputColor, texel, alpha );

		}`},m3=class e extends i3{constructor(e,t,n,r){super(),this.strength=t===void 0?1:t,this.radius=n,this.threshold=r,this.resolution=e===void 0?new U(256,256):new U(e.x,e.y),this.clearColor=new J(0,0,0),this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let i=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);this.renderTargetBright=new tr(i,a,{type:k}),this.renderTargetBright.texture.name=`UnrealBloomPass.bright`,this.renderTargetBright.texture.generateMipmaps=!1;for(let e=0;e<this.nMips;e++){let t=new tr(i,a,{type:k});t.texture.name=`UnrealBloomPass.h`+e,t.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(t);let n=new tr(i,a,{type:k});n.texture.name=`UnrealBloomPass.v`+e,n.texture.generateMipmaps=!1,this.renderTargetsVertical.push(n),i=Math.round(i/2),a=Math.round(a/2)}let o=p3;this.highPassUniforms=os.clone(o.uniforms),this.highPassUniforms.luminosityThreshold.value=r,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new ls({uniforms:this.highPassUniforms,vertexShader:o.vertexShader,fragmentShader:o.fragmentShader}),this.separableBlurMaterials=[];let s=[3,5,7,9,11];i=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);for(let e=0;e<this.nMips;e++)this.separableBlurMaterials.push(this.getSeperableBlurMaterial(s[e])),this.separableBlurMaterials[e].uniforms.invSize.value=new U(1/i,1/a),i=Math.round(i/2),a=Math.round(a/2);this.compositeMaterial=this.getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=t,this.compositeMaterial.uniforms.bloomRadius.value=.1;let c=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=c,this.bloomTintColors=[new K(1,1,1),new K(1,1,1),new K(1,1,1),new K(1,1,1),new K(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors;let l=r3;this.copyUniforms=os.clone(l.uniforms),this.blendMaterial=new ls({uniforms:this.copyUniforms,vertexShader:l.vertexShader,fragmentShader:l.fragmentShader,blending:2,depthTest:!1,depthWrite:!1,transparent:!0}),this.enabled=!0,this.needsSwap=!1,this._oldClearColor=new J,this.oldClearAlpha=1,this.basic=new to,this.fsQuad=new s3(null)}dispose(){for(let e=0;e<this.renderTargetsHorizontal.length;e++)this.renderTargetsHorizontal[e].dispose();for(let e=0;e<this.renderTargetsVertical.length;e++)this.renderTargetsVertical[e].dispose();this.renderTargetBright.dispose();for(let e=0;e<this.separableBlurMaterials.length;e++)this.separableBlurMaterials[e].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this.basic.dispose(),this.fsQuad.dispose()}setSize(e,t){let n=Math.round(e/2),r=Math.round(t/2);this.renderTargetBright.setSize(n,r);for(let e=0;e<this.nMips;e++)this.renderTargetsHorizontal[e].setSize(n,r),this.renderTargetsVertical[e].setSize(n,r),this.separableBlurMaterials[e].uniforms.invSize.value=new U(1/n,1/r),n=Math.round(n/2),r=Math.round(r/2)}render(t,n,r,i,a){t.getClearColor(this._oldClearColor),this.oldClearAlpha=t.getClearAlpha();let o=t.autoClear;t.autoClear=!1,t.setClearColor(this.clearColor,0),a&&t.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this.fsQuad.material=this.basic,this.basic.map=r.texture,t.setRenderTarget(null),t.clear(),this.fsQuad.render(t)),this.highPassUniforms.tDiffuse.value=r.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this.fsQuad.material=this.materialHighPassFilter,t.setRenderTarget(this.renderTargetBright),t.clear(),this.fsQuad.render(t);let s=this.renderTargetBright;for(let n=0;n<this.nMips;n++)this.fsQuad.material=this.separableBlurMaterials[n],this.separableBlurMaterials[n].uniforms.colorTexture.value=s.texture,this.separableBlurMaterials[n].uniforms.direction.value=e.BlurDirectionX,t.setRenderTarget(this.renderTargetsHorizontal[n]),t.clear(),this.fsQuad.render(t),this.separableBlurMaterials[n].uniforms.colorTexture.value=this.renderTargetsHorizontal[n].texture,this.separableBlurMaterials[n].uniforms.direction.value=e.BlurDirectionY,t.setRenderTarget(this.renderTargetsVertical[n]),t.clear(),this.fsQuad.render(t),s=this.renderTargetsVertical[n];this.fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,t.setRenderTarget(this.renderTargetsHorizontal[0]),t.clear(),this.fsQuad.render(t),this.fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,a&&t.state.buffers.stencil.setTest(!0),this.renderToScreen?t.setRenderTarget(null):t.setRenderTarget(r),this.fsQuad.render(t),t.setClearColor(this._oldClearColor,this.oldClearAlpha),t.autoClear=o}getSeperableBlurMaterial(e){let t=[];for(let n=0;n<e;n++)t.push(.39894*Math.exp(-.5*n*n/(e*e))/e);return new ls({defines:{KERNEL_RADIUS:e},uniforms:{colorTexture:{value:null},invSize:{value:new U(.5,.5)},direction:{value:new U(.5,.5)},gaussianCoefficients:{value:t}},vertexShader:`varying vec2 vUv;
				void main() {
					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
				}`,fragmentShader:`#include <common>
				varying vec2 vUv;
				uniform sampler2D colorTexture;
				uniform vec2 invSize;
				uniform vec2 direction;
				uniform float gaussianCoefficients[KERNEL_RADIUS];

				void main() {
					float weightSum = gaussianCoefficients[0];
					vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * weightSum;
					for( int i = 1; i < KERNEL_RADIUS; i ++ ) {
						float x = float(i);
						float w = gaussianCoefficients[i];
						vec2 uvOffset = direction * invSize * x;
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset ).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset ).rgb;
						diffuseSum += (sample1 + sample2) * w;
						weightSum += 2.0 * w;
					}
					gl_FragColor = vec4(diffuseSum/weightSum, 1.0);
				}`})}getCompositeMaterial(e){return new ls({defines:{NUM_MIPS:e},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`varying vec2 vUv;
				void main() {
					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
				}`,fragmentShader:`varying vec2 vUv;
				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor(const in float factor) {
					float mirrorFactor = 1.2 - factor;
					return mix(factor, mirrorFactor, bloomRadius);
				}

				void main() {
					gl_FragColor = bloomStrength * ( lerpBloomFactor(bloomFactors[0]) * vec4(bloomTintColors[0], 1.0) * texture2D(blurTexture1, vUv) +
						lerpBloomFactor(bloomFactors[1]) * vec4(bloomTintColors[1], 1.0) * texture2D(blurTexture2, vUv) +
						lerpBloomFactor(bloomFactors[2]) * vec4(bloomTintColors[2], 1.0) * texture2D(blurTexture3, vUv) +
						lerpBloomFactor(bloomFactors[3]) * vec4(bloomTintColors[3], 1.0) * texture2D(blurTexture4, vUv) +
						lerpBloomFactor(bloomFactors[4]) * vec4(bloomTintColors[4], 1.0) * texture2D(blurTexture5, vUv) );
				}`})}};m3.BlurDirectionX=new U(1,0),m3.BlurDirectionY=new U(0,1);var h3={name:`OutputShader`,uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
		precision highp float;

		uniform mat4 modelViewMatrix;
		uniform mat4 projectionMatrix;

		attribute vec3 position;
		attribute vec2 uv;

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`
	
		precision highp float;

		uniform sampler2D tDiffuse;

		#include <tonemapping_pars_fragment>
		#include <colorspace_pars_fragment>

		varying vec2 vUv;

		void main() {

			gl_FragColor = texture2D( tDiffuse, vUv );

			// tone mapping

			#ifdef LINEAR_TONE_MAPPING

				gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );

			#elif defined( REINHARD_TONE_MAPPING )

				gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );

			#elif defined( CINEON_TONE_MAPPING )

				gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );

			#elif defined( ACES_FILMIC_TONE_MAPPING )

				gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );

			#elif defined( AGX_TONE_MAPPING )

				gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );

			#elif defined( NEUTRAL_TONE_MAPPING )

				gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );

			#endif

			// color space

			#ifdef SRGB_TRANSFER

				gl_FragColor = sRGBTransferOETF( gl_FragColor );

			#endif

		}`},g3=class extends i3{constructor(){super();let e=h3;this.uniforms=os.clone(e.uniforms),this.material=new Ed({name:e.name,uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader}),this.fsQuad=new s3(this.material),this._outputColorSpace=null,this._toneMapping=null}render(e,t,n){this.uniforms.tDiffuse.value=n.texture,this.uniforms.toneMappingExposure.value=e.toneMappingExposure,(this._outputColorSpace!==e.outputColorSpace||this._toneMapping!==e.toneMapping)&&(this._outputColorSpace=e.outputColorSpace,this._toneMapping=e.toneMapping,this.material.defines={},G.getTransfer(this._outputColorSpace)===`srgb`&&(this.material.defines.SRGB_TRANSFER=``),this._toneMapping===1?this.material.defines.LINEAR_TONE_MAPPING=``:this._toneMapping===2?this.material.defines.REINHARD_TONE_MAPPING=``:this._toneMapping===3?this.material.defines.CINEON_TONE_MAPPING=``:this._toneMapping===4?this.material.defines.ACES_FILMIC_TONE_MAPPING=``:this._toneMapping===6?this.material.defines.AGX_TONE_MAPPING=``:this._toneMapping===7&&(this.material.defines.NEUTRAL_TONE_MAPPING=``),this.material.needsUpdate=!0),this.renderToScreen===!0?e.setRenderTarget(null):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil)),this.fsQuad.render(e)}dispose(){this.material.dispose(),this.fsQuad.dispose()}},_3=class extends Error{},v3=[`none`,`ridges`,`hills`,`clouds`,`skyline`,`canopy`],y3=`
  varying vec3 vDir;
  uniform vec3 uTop, uHorizon, uBottom, uSunDir, uSunColor, uFarNear, uFarBack, uFarCap, uCloudCol, uDiscCol;
  uniform float uSunSize, uFar, uFarH, uFarFreq, uStars, uClouds, uLit, uAurora, uTime;
  uniform vec2 uPar;
  uniform vec4 uDisc;
  ${E1}
  float h1(float n) { return fract(sin(n * 127.1) * 43758.5453); }
  float h2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float n1(float x) { float i = floor(x); float f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(h1(i), h1(i + 1.0), f); }
  float n2(vec2 p) {
    vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(h2(i), h2(i + vec2(1.0, 0.0)), f.x), mix(h2(i + vec2(0.0, 1.0)), h2(i + vec2(1.0, 1.0)), f.x), f.y);
  }
  float tri(float x) { return abs(fract(x) * 2.0 - 1.0); }
  float layerHeight(float x, float k) {
    if (uFar < 1.5) { // ridges: folded noise gives sharp crests
      float a = 1.0 - abs(n1(x * 2.2 + k * 17.0) * 2.0 - 1.0);
      return a * 0.62 + (1.0 - abs(n1(x * 5.7 + k * 5.0) * 2.0 - 1.0)) * 0.26 + n1(x * 17.0 + k) * 0.12;
    }
    if (uFar < 2.5) return n1(x * 1.9 + k * 13.0) * 0.72 + n1(x * 4.6 + k * 3.0) * 0.28; // hills
    if (uFar < 3.5) { // cloud banks: rows of domes
      float y = x * 3.2 + k * 0.37;
      float c = fract(y) * 2.0 - 1.0;
      float c2 = fract(y * 2.3 + 0.4) * 2.0 - 1.0;
      return n1(x * 1.4 + k * 9.0) * 0.45 + sqrt(max(0.0, 1.0 - c * c)) * 0.3 * (0.6 + 0.4 * h1(floor(y) + k)) + sqrt(max(0.0, 1.0 - c2 * c2)) * 0.15;
    }
    if (uFar < 4.5) { // skyline: blocks and the odd tower
      float y = x * 9.0 + k * 3.7;
      float b = h1(floor(y) + k * 31.0);
      float tower = step(0.86, b) * step(0.3, fract(y)) * step(fract(y), 0.7);
      return 0.22 + 0.4 * h1(floor(y * 0.5) + k * 7.0) * step(0.12, b) + tower * 0.5;
    }
    // canopy: round tree crowns
    float y = x * 7.0 + k * 2.1;
    float c = fract(y) * 2.0 - 1.0;
    return n1(x * 1.7 + k * 11.0) * 0.5 + sqrt(max(0.0, 1.0 - c * c)) * 0.3 * (0.5 + 0.5 * h1(floor(y) + k * 3.0)) + n1(x * 30.0) * 0.05;
  }
  void main() {
    vec3 dir = normalize(vDir);
    float h = dir.y;
    vec3 air = airColor(dir);
    vec3 haze = uHorizon + (air - uAtmos[1].rgb);
    vec3 c = h > 0.0 ? mix(haze, uTop, pow(h, 0.6)) : mix(haze, uBottom, smoothstep(0.02, 0.6, -h));
    float s = max(dot(dir, normalize(uSunDir)), 0.0);
    c += uSunColor * (pow(s, 90.0) * 0.6 + pow(s, 8.0) * 0.18) * uSunSize;
    float e = h / max(length(dir.xz), 1e-3);
    // angle from the direction of the journey (+x+z), so the seam is behind the camera
    float az = atan(dir.x - dir.z, dir.x + dir.z);
    if (uAurora > 0.0) {
      // below the horizon the same curtains return as a fainter reflection in the void
      float ae = e > 0.0 ? e : -e * 1.2;
      float dim = e > 0.0 ? 1.0 : 0.42 * (1.0 - smoothstep(0.2, 0.42, ae));
      // curtains hanging over the horizon: a wandering foot, rays rising from it, green into violet
      for (int i = 0; i < 3; i++) {
        float k = float(i);
        float foot = 0.012 + k * 0.03 + 0.018 * sin(az * (2.3 + k) + uTime * 0.05 + k * 2.0) + 0.008 * sin(az * 9.0 - uTime * 0.09 + k);
        float up = ae - foot;
        float rays = 0.45 + 0.55 * n2(vec2(az * (26.0 + k * 9.0) + 0.4 * sin(ae * 9.0), uTime * 0.12 + k * 5.0));
        float body = smoothstep(-0.012, 0.012, up) * exp(-max(up, 0.0) * (5.5 - k)) * rays;
        float gap = smoothstep(0.25, 0.7, n1(az * 1.7 + k * 4.0 + uTime * 0.02));
        vec3 col = mix(vec3(0.12, 0.95, 0.58), vec3(0.5, 0.24, 0.95), clamp(up * 4.5 + k * 0.2, 0.0, 1.0));
        c += col * body * gap * uAurora * dim * (0.75 - 0.15 * k);
      }
    }
    if (e < -0.13) { // well under the horizon there is only haze
      gl_FragColor = vec4(c, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      return;
    }
    if (uStars > 0.0 && h > -0.05) {
      vec2 sp = vec2(az * 60.0, e * 60.0);
      vec2 cell = floor(sp);
      float r = h2(cell);
      vec2 off = vec2(h2(cell + 3.1), h2(cell + 7.7)) * 0.6 + 0.2;
      float d = length(fract(sp) - off);
      float tw = 0.65 + 0.35 * sin(uTime * (1.0 + r * 2.0) + r * 40.0);
      c += vec3(1.0, 0.96, 0.88) * step(0.86, r) * smoothstep(0.11 * (r - 0.6) * 2.0, 0.0, d) * uStars * tw * 1.6;
    }
    if (uDisc.w > 0.0) {
      float ang = acos(clamp(dot(dir, uDisc.xyz), -1.0, 1.0));
      float disc = 1.0 - smoothstep(uDisc.w * 0.97, uDisc.w, ang);
      c += uDiscCol * exp(-max(ang - uDisc.w, 0.0) * 11.0) * 0.28;
      float mott = 0.9 + 0.1 * n2(dir.xy * 34.0 + 4.0);
      c = mix(c, uDiscCol * mott, disc);
    }
    if (uClouds > 0.0 && e > -0.02) {
      vec2 q = vec2(az * 3.0 + uPar.x * 0.2 + uTime * 0.004, e * 13.0);
      float n = n2(q) * 0.55 + n2(q * vec2(2.3, 1.6) + 3.0) * 0.3 + n2(q * vec2(5.1, 3.0)) * 0.15;
      float band = smoothstep(0.52, 0.78, n) * smoothstep(-0.02, 0.05, e) * (1.0 - smoothstep(0.25, 0.8, e));
      c = mix(c, uCloudCol + (air - uAtmos[1].rgb) * 0.6, band * uClouds);
    }
    if (uFar > 0.5 && e > -0.12) {
      float aa = max(fwidth(e), 0.0006);
      for (int i = 0; i < 4; i++) {
        float k = float(i) / 3.0; // 0 = furthest, 1 = nearest
        float x = (az + uPar.x * (0.25 + k * 0.75)) * uFarFreq * (1.0 + k * 0.5) + 20.0;
        float top = uFarH * layerHeight(x, float(i) + 1.0) * (1.0 - k * 0.5) - k * 0.012 - uPar.y * k;
        float m = smoothstep(top + aa, top - aa, e);
        if (m <= 0.0) continue;
        vec3 lc = mix(uFarBack, uFarNear, k);
        if (uFar < 1.5) {
          // snow keeps to the upper slopes, broken by rock; one side of each crest catches the light
          float slope = layerHeight(x + 0.012, float(i) + 1.0) - layerHeight(x - 0.012, float(i) + 1.0);
          float side = smoothstep(-0.05, 0.05, slope * -sign(uAtmos[0].x - uAtmos[0].z));
          lc = mix(lc, uFarCap, (0.25 + 0.6 * side) * smoothstep(0.08, 0.0, top - e - 0.03 * n1(x * 40.0)));
        } else if (uFar > 2.5 && uFar < 3.5) {
          lc = mix(lc, uFarCap, smoothstep(0.02, 0.0, top - e) * 0.55);
        } else if (uFar > 3.5 && uFar < 4.5) {
          vec2 wq = vec2(x * 130.0, e * 420.0);
          float lit = step(0.86, h2(floor(wq))) * step(0.25, fract(wq.x)) * step(0.3, fract(wq.y)) * step(e, top - 0.006);
          lc += uFarCap * lit * uLit * step(0.004, e);
        }
        // mist collects at the foot of every layer
        float mist = smoothstep(uFarH * (0.5 - 0.2 * k), -0.012, e);
        lc = mix(lc, haze, mist * 0.8 + 0.12 * (1.0 - k));
        lc = mix(lc, haze, smoothstep(0.004, -0.012, e)); // nothing shows below the horizon line
        c = mix(c, lc, m);
      }
    }
    gl_FragColor = vec4(c, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`,b3=class{constructor(e){Q(this,`canvas`,void 0),Q(this,`renderer`,void 0),Q(this,`scene`,new xs),Q(this,`sun`,new Tf(0xffffff,2.2)),Q(this,`hemi`,new vf(0xffffff,3359829,.9)),Q(this,`sky`,void 0),Q(this,`skyColors`,{top:new J(7317720),horizon:new J(0xf4d9b8),bottom:new J(3493994)}),Q(this,`sunDir`,new K(-.45,.8,-.35).normalize()),Q(this,`envTarget`,null),Q(this,`composer`,null),Q(this,`bloomPass`,null),Q(this,`renderPass`,null),Q(this,`camera`,null),Q(this,`width`,1),Q(this,`height`,1),Q(this,`quality`,`medium`),Q(this,`bloom`,`low`),Q(this,`dprScale`,1),Q(this,`autoQuality`,!0),Q(this,`frameAvg`,16.7),Q(this,`slowTime`,0),Q(this,`fastTime`,0),Q(this,`shadowsWanted`,!0),Q(this,`bloomAllowed`,!0),Q(this,`stats`,{frameMs:16.7,dpr:1,calls:0,triangles:0,downgrades:0}),this.canvas=e,function(){if(t0)return;t0=!0;for(let e of[`basic`,`lambert`,`phong`,`standard`,`physical`,`toon`,`points`,`sprite`]){let t=mp[e];t&&(t.uniforms.uAtmos=e0)}let e=X;e.fog_pars_vertex=`
#ifdef USE_FOG
  varying vec3 vAir;
#endif`,e.fog_vertex=`
#ifdef USE_FOG
  vAir = (mvPosition.xyz - viewMatrix[3].xyz) * mat3(viewMatrix);
#endif`,e.fog_pars_fragment=`
#ifdef USE_FOG
  varying vec3 vAir;
  ${E1}
  float airHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float airNoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(airHash(i), airHash(i + vec2(1.0, 0.0)), f.x), mix(airHash(i + vec2(0.0, 1.0)), airHash(i + vec2(1.0, 1.0)), f.x), f.y);
  }
#endif`,e.fog_fragment=``,e.opaque_fragment=`
#ifdef USE_FOG
  {
    #ifdef ATMOS_REVEAL
    {
      // a road that appears as the head gets near: nothing beyond the front, a dither up to it
      float rv = (vAir.x + vAir.z) * 0.70710678 - uAtmos[7].w;
      if (rv > 0.0) {
        float rb = fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(0.06711056, 0.00583715)))) * 0.97 + 0.02;
        if (smoothstep(0.0, 2.5, rv) > rb) discard;
      }
    }
    #endif
    #ifndef ATMOS_KEEP
    // cutaway: tall things on the camera's side of the head dissolve in an ordered pattern
    float cutD = (vAir.x + vAir.z) * 0.70710678 - uAtmos[5].w;
    // only the middle of the picture: scenery at the sides hides nothing and stays whole
    float cutS = abs((vAir.x - vAir.z) * 0.70710678 - uAtmos[7].x);
    float cut = smoothstep(1.4, 2.6, vAir.y) * (1.0 - smoothstep(1.0, 6.0, cutD)) * (1.0 - smoothstep(6.5, 9.0, cutS));
    if (cut > 0.0) {
      float bayer = fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(0.06711056, 0.00583715)))) * 0.97 + 0.02;
      #ifdef ATMOS_ADD
        outgoingLight *= 1.0 - cut;
      #else
        if (cut > bayer) discard;
      #endif
    }
    #endif
    #ifdef STANDARD
      vec3 airUp = (viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz;
      vec3 airL = (viewMatrix * vec4(uAtmos[0].xyz, 0.0)).xyz;
      float upness = dot(normal, airUp);
      float fres = 1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0);
      fres = fres * fres * fres;
      float facing = 0.25 + 0.75 * clamp(dot(normal, airL) * 0.6 + 0.4, 0.0, 1.0);
      outgoingLight += uAtmos[3].rgb * uAtmos[3].w * fres * facing * (1.0 - 0.85 * clamp(upness, 0.0, 1.0));
      if (uAtmos[4].w > 0.0) {
        vec2 q = vAir.xz * uAtmos[5].x + uAtmos[5].yz;
        float n = airNoise(q) * 0.65 + airNoise(q * 2.3 + 7.1) * 0.35;
        outgoingLight *= 1.0 - uAtmos[4].w * (1.0 - smoothstep(0.3, 0.62, n));
      }
    #endif
    #if defined(STANDARD) && !defined(ATMOS_SELF)
    {
      vec3 toLamp = uAtmos[8].xyz - vAir;
      float d2 = dot(toLamp, toLamp);
      if (d2 < 49.0) {
        float fall = 1.0 - d2 / 49.0;
        vec3 ln = (viewMatrix * vec4(toLamp * inversesqrt(d2 + 1e-4), 0.0)).xyz;
        outgoingLight += diffuseColor.rgb * uAtmos[9].rgb * uAtmos[8].w * (0.25 + 0.75 * max(dot(normal, ln), 0.0)) * fall * fall / (0.7 + d2);
      }
    }
    #endif
    vec3 airD = vAir - cameraPosition;
    float airDist = length(airD);
    float f = smoothstep(uAtmos[1].w, uAtmos[2].w, airDist);
    float g = uAtmos[4].z * exp(-max(vAir.y - uAtmos[4].x, 0.0) * uAtmos[4].y) * smoothstep(uAtmos[1].w * 0.35, uAtmos[2].w * 0.7, airDist);
    f = 1.0 - (1.0 - f) * (1.0 - g);
    #ifdef ATMOS_ADD
      outgoingLight *= 1.0 - f; // light added on top of the picture fades out instead of adding haze
    #else
      vec3 air = airColor(airD / airDist);
      air = mix(air, uAtmos[6].rgb, uAtmos[6].w * (1.0 - smoothstep(0.25, 0.95, f)));
      outgoingLight = mix(outgoingLight, air, f);
    #endif
  }
#endif
${e.opaque_fragment}`}();try{this.renderer=new C1({canvas:e,antialias:!0,powerPreference:`high-performance`,alpha:!1,stencil:!1})}catch(e){throw new _3(String(e))}let t=this.renderer.getContext();if(!t||t.isContextLost())throw new _3(`context lost`);this.renderer.outputColorSpace=vt,this.renderer.toneMapping=4,this.renderer.toneMappingExposure=1,this.renderer.shadowMap.enabled=!0,this.renderer.shadowMap.type=2,this.renderer.info.autoReset=!1,this.scene.fog=new bs(0xf4d9b8,40,140),this.scene.add(this.hemi),this.sun.castShadow=!0,this.sun.shadow.bias=-6e-4,this.sun.shadow.normalBias=.04,this.scene.add(this.sun,this.sun.target);let n=new ls({side:1,depthWrite:!1,fog:!1,uniforms:{uAtmos:e0,uTop:{value:this.skyColors.top},uHorizon:{value:this.skyColors.horizon},uBottom:{value:this.skyColors.bottom},uSunDir:{value:this.sunDir},uSunColor:{value:new J(0xfff2d0)},uSunSize:{value:0},uFar:{value:0},uFarNear:{value:new J},uFarBack:{value:new J},uFarCap:{value:new J},uFarH:{value:.12},uFarFreq:{value:1},uPar:{value:new U},uStars:{value:0},uClouds:{value:0},uCloudCol:{value:new J(0xffffff)},uDisc:{value:new En(0,0,1,0)},uDiscCol:{value:new J(0xffffff)},uLit:{value:0},uAurora:{value:0},uTime:{value:0}},vertexShader:`varying vec3 vDir; void main(){ vDir = position; vec4 p = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * p; gl_Position.z = gl_Position.w; }`,fragmentShader:y3});this.sky=new es(new Cd(1,24,16),n),this.sky.scale.setScalar(300),this.sky.frustumCulled=!1,this.sky.renderOrder=1e3,this.scene.add(this.sky)}get skyUniforms(){return this.sky.material.uniforms}setBackdrop(e){let t=this.skyUniforms;t.uFar.value=v3.indexOf(e.style),t.uFarNear.value.set(e.near),t.uFarBack.value.set(e.back),t.uFarCap.value.set(e.cap??0xffffff),t.uFarH.value=e.height??.12,t.uFarFreq.value=e.freq??1,t.uStars.value=e.stars??0,t.uClouds.value=e.clouds??0,t.uCloudCol.value.set(e.cloudColor??0xffffff),t.uLit.value=0,t.uAurora.value=0;let n=t.uDisc.value;if(e.disc){let r=ln.degToRad(e.disc.az),i=ln.degToRad(e.disc.el),a=Math.cos(i)*Math.cos(r)*Math.SQRT1_2,o=Math.cos(i)*Math.sin(r)*Math.SQRT1_2;n.set(a+o,Math.sin(i),a-o,ln.degToRad(e.disc.radius)),t.uDiscCol.value.set(e.disc.color).multiplyScalar(1.25)}else n.w=0}resetLook(){Object.assign(T1,{near:40,far:150,midAmount:0,glowAmount:0,rimAmount:0,baseY:-1,falloff:.3,ground:0,patches:0,patchSize:16,cutU:-1e6,revealU:1e6,drift:0,lampPower:0}),this.setBackdrop({style:`none`,near:0,back:0}),this.skyUniforms.uSunSize.value=0,this.scene.environmentIntensity=.55}setSunAngles(e,t){let n=ln.degToRad(e),r=ln.degToRad(t),i=Math.cos(r)*Math.cos(n)*Math.SQRT1_2,a=Math.cos(r)*Math.sin(n)*Math.SQRT1_2;this.sunDir.set(i+a,Math.sin(r),i-a).normalize(),T1.dir.copy(this.sunDir)}setCamera(e){this.camera=e,this.renderPass&&(this.renderPass.camera=e)}bakeEnvironment(){let e=new lm(this.renderer),t=new xs,n=this.sky.material.clone();n.uniforms.uTop={value:this.skyColors.top.clone()},n.uniforms.uHorizon={value:this.skyColors.horizon.clone()},n.uniforms.uBottom={value:this.skyColors.bottom.clone()},n.uniforms.uSunDir={value:this.sunDir.clone()},n.uniforms.uSunColor={value:new J(0xfff2d0)},n.uniforms.uSunSize={value:1};let r=new es(new Cd(10,24,16),n);t.add(r);let i=this.envTarget;this.envTarget=e.fromScene(t,.04),this.scene.environment=this.envTarget.texture,this.scene.environmentIntensity=.55,i?.dispose(),n.dispose(),r.geometry.dispose(),e.dispose()}configure(e,t){if(this.autoQuality=e===`auto`,e===`auto`){let e=/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent),t=navigator.hardwareConcurrency||4;this.quality=e?t>=6?`medium`:`low`:`high`}else this.quality=e;this.bloom=t,this.dprScale=1,this.shadowsWanted=this.quality!==`low`,this.bloomAllowed=this.quality!==`low`,this.applyQuality()}maxDpr(){return this.quality===`high`?2:this.quality===`medium`?1.5:1}applyQuality(){let e=Math.max(.5,Math.min(window.devicePixelRatio||1,this.maxDpr())*this.dprScale);this.stats.dpr=e,this.renderer.setPixelRatio(e),this.renderer.setSize(this.width,this.height,!1);let t=this.shadowsWanted;this.sun.castShadow=t,this.renderer.shadowMap.enabled!==t&&(this.renderer.shadowMap.enabled=t,this.scene.traverse(e=>{let t=e.material;for(let e of Array.isArray(t)?t:t?[t]:[])e.needsUpdate=!0}));let n=this.quality===`high`?2048:1024;this.sun.shadow.mapSize.x!==n&&(this.sun.shadow.mapSize.set(n,n),this.sun.shadow.map?.dispose(),this.sun.shadow.map=null);let r=this.bloom!==`off`&&this.bloomAllowed;r&&!this.composer&&this.createComposer(),!r&&this.composer&&(this.composer.dispose(),this.composer=null,this.bloomPass=null,this.renderPass=null),this.composer&&this.bloomPass&&(this.composer.setPixelRatio(e),this.composer.setSize(this.width,this.height),this.bloomPass.strength=this.bloom===`high`?.42:.22,this.bloomPass.radius=.55,this.bloomPass.threshold=.92)}createComposer(){let e=new tr(this.width,this.height,{type:k,samples:this.quality===`high`?4:2});this.composer=new d3(this.renderer,e),this.renderPass=new f3(this.scene,this.camera??new ms),this.composer.addPass(this.renderPass),this.bloomPass=new m3(new U(this.width/2,this.height/2),.25,.55,.92),this.composer.addPass(this.bloomPass),this.composer.addPass(new g3)}resize(e,t){this.width=Math.max(1,Math.floor(e)),this.height=Math.max(1,Math.floor(t)),this.applyQuality()}aimSun(e,t=34){let n=this.sun.shadow.camera;n.right!==t&&(n.left=-t,n.right=t,n.top=t,n.bottom=-t,n.near=1,n.far=160,n.updateProjectionMatrix());let r=t*2/this.sun.shadow.mapSize.x,i=Math.round(e.x/r)*r,a=Math.round(e.z/r)*r;this.sun.target.position.set(i,0,a),this.sun.position.set(i,0,a).addScaledVector(this.sunDir,80),this.sun.target.updateMatrixWorld()}adapt(e,t){this.frameAvg+=(e-this.frameAvg)*.05,this.stats.frameMs=this.frameAvg,this.autoQuality&&t&&(this.frameAvg>21?(this.slowTime+=e,this.fastTime=0):this.frameAvg<13?(this.fastTime+=e,this.slowTime=0):(this.slowTime=Math.max(0,this.slowTime-e),this.fastTime=0),this.slowTime>(this.frameAvg>45?500:1500)?(this.slowTime=0,this.relieve()):this.fastTime>6e3&&this.dprScale<1&&(this.fastTime=0,this.dprScale=Math.min(1,this.dprScale/.9),this.applyQuality()))}relieve(){this.autoQuality&&(this.stats.downgrades++,this.dprScale>.72?this.dprScale*=.85:this.bloomAllowed&&this.bloom!==`off`?this.bloomAllowed=!1:this.shadowsWanted?this.shadowsWanted=!1:this.dprScale>.55&&(this.dprScale*=.85),this.applyQuality())}render(){if(!this.camera)return;let e=this.camera.position;this.sky.position.copy(e);let t=this.scene.fog;t.color.copy(this.skyColors.horizon),T1.haze.copy(this.skyColors.horizon),T1.near=t.near,T1.far=t.far;let n=this.camera,r=Math.ceil(t.far/4)*4+4;n.far!==r&&(n.far=r,n.updateProjectionMatrix()),this.quality===`low`&&(T1.patches=0),function(){let e=T1;w1.set([e.dir.x,e.dir.y,e.dir.z,e.glowAmount],0),w1.set([e.haze.r,e.haze.g,e.haze.b,e.near],4),w1.set([e.glow.r,e.glow.g,e.glow.b,e.far],8),w1.set([e.rim.r,e.rim.g,e.rim.b,e.rimAmount],12),w1.set([e.baseY,e.falloff,e.ground,e.patches],16),w1.set([1/e.patchSize,e.drift,e.drift*.6,e.cutU],20),w1.set([e.mid.r,e.mid.g,e.mid.b,e.midAmount],24);let t=Math.hypot(e.dir.x,e.dir.z)||1;w1.set([e.cutV,e.dir.x/t,e.dir.z/t,e.revealU],28),w1.set([e.lamp.x,e.lamp.y,e.lamp.z,e.lampPower],32),w1.set([e.lampColor.r,e.lampColor.g,e.lampColor.b,0],36)}(),this.skyUniforms.uPar.value.set((e.x-e.z)*.0035,(e.y-14)*.0012),this.renderer.info.reset(),this.composer?this.composer.render():this.renderer.render(this.scene,this.camera),this.stats.calls=this.renderer.info.render.calls,this.stats.triangles=this.renderer.info.render.triangles}dispose(){this.composer?.dispose(),this.envTarget?.dispose(),this.renderer.dispose()}},x3=new K;function S3(e,t,n,r,i,a){let o=2*Math.PI*i/4,s=Math.max(a-2*i,0),c=Math.PI/4;x3.copy(t),x3[r]=0,x3.normalize();let l=.5*o/(o+s),u=1-x3.angleTo(e)/c;return Math.sign(x3[n])===1?u*l:s/(o+s)+l+l*(1-u)}var C3=class extends ns{constructor(e=1,t=1,n=1,r=2,i=.1){if(r=r*2+1,i=Math.min(e/2,t/2,n/2,i),super(1,1,1,r,r,r),r===1)return;let a=this.toNonIndexed();this.index=null,this.attributes.position=a.attributes.position,this.attributes.normal=a.attributes.normal,this.attributes.uv=a.attributes.uv;let o=new K,s=new K,c=new K(e,t,n).divideScalar(2).subScalar(i),l=this.attributes.position.array,u=this.attributes.normal.array,d=this.attributes.uv.array,f=l.length/6,p=new K,m=.5/r;for(let r=0,a=0;r<l.length;r+=3,a+=2)switch(o.fromArray(l,r),s.copy(o),s.x-=Math.sign(s.x)*m,s.y-=Math.sign(s.y)*m,s.z-=Math.sign(s.z)*m,s.normalize(),l[r+0]=c.x*Math.sign(o.x)+s.x*i,l[r+1]=c.y*Math.sign(o.y)+s.y*i,l[r+2]=c.z*Math.sign(o.z)+s.z*i,u[r+0]=s.x,u[r+1]=s.y,u[r+2]=s.z,Math.floor(r/f)){case 0:p.set(1,0,0),d[a+0]=S3(p,s,`z`,`y`,i,n),d[a+1]=1-S3(p,s,`y`,`z`,i,t);break;case 1:p.set(-1,0,0),d[a+0]=1-S3(p,s,`z`,`y`,i,n),d[a+1]=1-S3(p,s,`y`,`z`,i,t);break;case 2:p.set(0,1,0),d[a+0]=1-S3(p,s,`x`,`z`,i,e),d[a+1]=S3(p,s,`z`,`x`,i,n);break;case 3:p.set(0,-1,0),d[a+0]=1-S3(p,s,`x`,`z`,i,e),d[a+1]=1-S3(p,s,`z`,`x`,i,n);break;case 4:p.set(0,0,1),d[a+0]=1-S3(p,s,`x`,`y`,i,e),d[a+1]=1-S3(p,s,`y`,`x`,i,t);break;case 5:p.set(0,0,-1),d[a+0]=S3(p,s,`x`,`y`,i,e),d[a+1]=1-S3(p,s,`y`,`x`,i,t)}}};function w3(e){let t=document.createElement(`canvas`);return t.width=t.height=e,[t,t.getContext(`2d`)]}function T3(e,t=!0){let n=new fl(e);return n.colorSpace=vt,t&&(n.wrapS=n.wrapT=p),n.anisotropy=4,n}var E3=(e,t)=>`#${new J(e).multiplyScalar(t).getHexString()}`;function e6(e){let[t,n]=w3(512),r=e.tiles??8,i=d0(e.seed??5),a=512/r;n.fillStyle=e.grout,n.fillRect(0,0,512,512);for(let t=0;t<r;t++)for(let o=0;o<r;o++){let r=i()<(e.accentRate??.1)?e.accent:e.base;n.fillStyle=E3(r[Math.floor(i()*r.length)],.92+i()*.16);let s=a*.06,c=t*a+s,l=o*a+s,u=a-s*2;n.beginPath(),n.roundRect(c,l,u,u,a*.12),n.fill();let d=n.createLinearGradient(c,l,c+u,l+u);d.addColorStop(0,`rgba(255,255,255,0.10)`),d.addColorStop(1,`rgba(0,0,0,0.10)`),n.fillStyle=d,n.fill()}return T3(t)}function t6(e,t=3,n=260,r=256){let[i,a]=w3(r),o=d0(t);a.fillStyle=e[0],a.fillRect(0,0,r,r);for(let t=0;t<n;t++){let t=o()*r,n=o()*r,i=6+o()*26;a.fillStyle=e[1+Math.floor(o()*(e.length-1))],a.globalAlpha=.12+o()*.25;for(let e of[-r,0,r])for(let o of[-r,0,r])a.beginPath(),a.arc(t+e,n+o,i,0,Math.PI*2),a.fill()}return a.globalAlpha=1,T3(i)}function n6(e=`rgba(255,255,255,1)`,t=`rgba(255,255,255,0)`){let[n,r]=w3(128),i=r.createRadialGradient(64,64,0,64,64,64);return i.addColorStop(0,e),i.addColorStop(.25,e.replace(/[\d.]+\)$/,`0.55)`)),i.addColorStop(1,t),r.fillStyle=i,r.fillRect(0,0,128,128),T3(n,!1)}function r6(e){let[t,n]=w3(512),r=d0(e.seed??9),i=e.planks??6,a=512/i;for(let t=0;t<i;t++){n.fillStyle=E3(e.base[Math.floor(r()*e.base.length)],.92+r()*.16),n.fillRect(0,t*a,512,a),n.fillStyle=e.seam,n.fillRect(0,t*a,512,3);let i=r()*512;if(n.fillRect(i,t*a,3,a),e.rivet){n.fillStyle=e.rivet;for(let e of[i+14,i-14+512])for(let r of[t*a+a*.25,t*a+a*.75])n.beginPath(),n.arc(e%512,r,4,0,Math.PI*2),n.fill()}}return T3(t)}function i6(e=`#ffffff`){let[t,n]=w3(128);return n.strokeStyle=e,n.lineWidth=9,n.beginPath(),n.arc(64,64,52,0,Math.PI*2),n.stroke(),T3(t,!1)}var a6=class{constructor(e,t,n,r){Q(this,`group`,new dl),Q(this,`core`,new dl),Q(this,`halo`,void 0),Q(this,`pool`,void 0),Q(this,`contact`,void 0),Q(this,`vy`,0),Q(this,`falling`,!1),Q(this,`fallDir`,new U),Q(this,`fallSpeed`,0),Q(this,`flashT`,0),Q(this,`turnT`,0),Q(this,`tumble`,0),Q(this,`bodyMat`,void 0),Q(this,`owned`,[]),Q(this,`radius`,void 0),Q(this,`size`,void 0),this.radius=e,this.size=e*3;let i=new J(t),a=i.clone().lerp(new J(n),.3),o=e=>(this.owned.push(e),e);this.bodyMat=o(r0(new ef({color:a,emissive:a,emissiveIntensity:.12,roughness:.32,metalness:.05}))),this.bodyMat.defines={...this.bodyMat.defines,ATMOS_SELF:``};let s=new es(o(new C3(this.size,this.size,this.size,3,this.size*.11)),this.bodyMat);s.castShadow=!0;let c=new es(o(new C3(this.size*.56,this.size*.06,this.size*.56,2,this.size*.028)),o(r0(new to({color:new J(1.9,1.85,1.7).multiply(i.clone().lerp(new J(0xffffff),.5)),toneMapped:!1}))));c.position.y=this.size*.5,this.core.add(s,c),this.core.position.y=this.restY;let l=o(n6());this.halo=new fc(o(new Ts({map:l,color:i.clone().lerp(new J(0xffffff),.4),transparent:!0,opacity:.16,depthWrite:!1,blending:2}))),this.halo.position.y=this.restY;let u=o(new xd(1,1));u.rotateX(-Math.PI/2),this.pool=new es(u,o(new to({map:l,color:i,transparent:!0,opacity:.2,depthWrite:!1,blending:2}))),this.pool.scale.setScalar(e*12),this.pool.position.y=.03,this.pool.renderOrder=3,this.contact=new es(u,o(new to({map:l,color:329228,transparent:!0,opacity:1,depthWrite:!1}))),this.contact.scale.set(this.size*3.1,1,this.size*3.1),this.contact.position.set(-r.x*this.size*.35,.034,-r.z*this.size*.35),this.contact.renderOrder=4,this.group.add(this.pool,this.contact,this.halo,this.core)}get restY(){return this.size/2+.03}place(e,t){this.group.position.set(e,0,t),this.falling=!1,this.vy=0,this.core.position.y=this.restY,this.core.rotation.set(0,0,0),this.halo.position.y=this.restY,this.core.visible=!0,this.pool.visible=!0,this.contact.visible=!0,this.halo.material.opacity=.16,this.turnT=0,this.tumble=0}turn(){this.turnT=1}flash(e=1){this.flashT=Math.max(this.flashT,e)}startFall(e,t,n){this.falling=!0,this.vy=n?2.5:0,this.fallDir.set(+(e===0),e===0?0:1),this.fallSpeed=n?-t*.25:t,this.pool.visible=!1,this.contact.visible=!1}update(e,t){this.flashT=Math.max(0,this.flashT-e*5.5),this.turnT=Math.max(0,this.turnT-e*6.5);let n=this.flashT*this.flashT,r=this.turnT*this.turnT;if(!this.falling){let e=1-t*.07+r*.16,i=1+t*.035+n*.1;this.core.scale.set(i,e,i),this.core.position.y=this.restY*e+r*(1-r)*.35,this.core.rotation.y=-r*Math.PI*.5,this.halo.material.opacity=.16+n*.45}this.bodyMat.emissiveIntensity=.12+t*.12+n*.6,this.halo.scale.setScalar(this.radius*(8+t*1.4+n*5)),this.falling&&(this.vy-=22*e,this.fallSpeed*=Math.exp(-e*.8),this.group.position.x+=this.fallDir.x*this.fallSpeed*e,this.group.position.z+=this.fallDir.y*this.fallSpeed*e,this.core.position.y+=this.vy*e,this.tumble+=e*7,this.core.rotation.set(this.fallDir.y*this.tumble,0,-this.fallDir.x*this.tumble),this.halo.position.y=this.core.position.y,this.halo.material.opacity=Math.max(0,this.halo.material.opacity-e*.5),this.core.position.y<-14&&(this.core.visible=!1))}dispose(){for(let e of this.owned)e.dispose()}},o6=class{constructor(e,t){Q(this,`route`,void 0),Q(this,`mesh`,void 0),Q(this,`taken`,void 0),Q(this,`available`,void 0),Q(this,`m`,new q),Q(this,`q`,new ir),Q(this,`p`,new K),Q(this,`s`,new K),Q(this,`up`,new K(0,1,0)),this.route=e;let n=new bd(.24,0);n.scale(1,1.75,1);let r=new ef({color:t,emissive:t,emissiveIntensity:.55,roughness:.15,metalness:.1,flatShading:!0});this.mesh=new Cc(n,r,Math.max(1,e.pickups.length)),this.mesh.count=e.pickups.length,this.mesh.frustumCulled=!1,this.mesh.castShadow=!0,this.taken=e.pickups.map(()=>!1),this.available=e.pickups.map(()=>!0),this.update(0,0,0,!0)}reset(e){this.route.pickups.forEach((t,n)=>{this.taken[n]=!1,this.available[n]=t.t>=e}),this.update(0,0,0,!0)}take(e){this.taken[e]=!0}update(e,t,n,r=!1){let i=this.route.pickups;for(let a=0;a<i.length;a++){if(!(Math.abs(i[a].x-t)+Math.abs(i[a].z-n)<90)&&!r)continue;let o=!this.taken[a]&&this.available[a],s=Math.sin(e*2.2+a*1.7)*.07;this.p.set(i[a].x,.62+s,i[a].z),this.q.setFromAxisAngle(this.up,e*1.4+a),this.s.setScalar(o?1:1e-4),this.m.compose(this.p,this.q,this.s),this.mesh.setMatrixAt(a,this.m)}this.mesh.instanceMatrix.needsUpdate=!0}dispose(){this.mesh.geometry.dispose(),this.mesh.material.dispose()}},s6=class e{constructor(t,n){Q(this,`route`,void 0),Q(this,`group`,new dl),Q(this,`rings`,[]),Q(this,`arrows`,[]),Q(this,`approach`,void 0),Q(this,`tex`,i6()),this.route=t;let r=new xd(1,1);r.rotateX(-Math.PI/2);let i=new hu;i.moveTo(-.16,-.06),i.lineTo(0,.14),i.lineTo(.16,-.06),i.lineTo(.1,-.12),i.lineTo(0,.02),i.lineTo(-.1,-.12),i.closePath();let a=new Sd(i);a.rotateX(-Math.PI/2);for(let t=0;t<e.COUNT;t++){let e=new es(r,new to({map:this.tex,color:n,transparent:!0,depthWrite:!1,opacity:.8,toneMapped:!1}));e.renderOrder=1;let t=new es(a,new to({color:n,transparent:!0,depthWrite:!1,opacity:.9,toneMapped:!1,side:2}));t.renderOrder=1,this.rings.push(e),this.arrows.push(t),this.group.add(e,t)}this.approach=new es(r,new to({map:this.tex,color:0xffffff,transparent:!0,depthWrite:!1,opacity:.9,toneMapped:!1})),this.approach.renderOrder=1,this.group.add(this.approach)}update(t,n,r,i,a){let o=this.route.corners;for(let r=0;r<e.COUNT;r++){let e=o[t+r],a=r<n&&e!==void 0;if(this.rings[r].visible=a,this.arrows[r].visible=a,!a||!e)continue;let s=this.route.segments[e.index+1],c=Math.min(1.25,s.halfWidth*1.35)*(r===0?1+i*.08:.92);this.rings[r].position.set(e.x,.022,e.z),this.rings[r].scale.setScalar(c),this.rings[r].material.opacity=r===0?.95:.6-r*.12,this.arrows[r].position.set(e.x,.024,e.z),this.arrows[r].rotation.y=e.axisAfter===0?-Math.PI/2:Math.PI,this.arrows[r].scale.setScalar(c*1.5),this.arrows[r].material.opacity=r===0?.95:.55-r*.1}let s=o[t],c=s?s.t-r:-1;if(a&&s&&c>0&&c<.9){let e=this.route.segments[s.index+1],t=Math.min(1.25,e.halfWidth*1.35);this.approach.visible=!0,this.approach.position.set(s.x,.026,s.z),this.approach.scale.setScalar(t*(1+c*2.4)),this.approach.material.opacity=.9*(1-c/.9)}else this.approach.visible=!1}dispose(){this.tex.dispose(),this.group.traverse(e=>{e.material&&e.material.dispose()}),this.rings[0].geometry.dispose(),this.arrows[0].geometry.dispose()}};Q(s6,`COUNT`,4);var c6=class{constructor(e=6){Q(this,`group`,new dl),Q(this,`tex`,i6()),Q(this,`rings`,[]),Q(this,`next`,0);let t=new xd(1,1);t.rotateX(-Math.PI/2);for(let n=0;n<e;n++){let e=new to({map:this.tex,transparent:!0,depthWrite:!1,opacity:0,toneMapped:!1,blending:2}),n=new es(t,e);n.visible=!1,n.renderOrder=2,this.rings.push({mesh:n,mat:e,age:0,life:0,from:1,to:2}),this.group.add(n)}}spawn(e,t,n,r){let i=this.rings[this.next];this.next=(this.next+1)%this.rings.length,i.mesh.position.set(e,.03,t),i.mat.color.set(n),i.age=0,i.life=.32+r*.26,i.from=.5,i.to=1.1+r*1.2,i.mesh.visible=!0}update(e){for(let t of this.rings){if(!t.mesh.visible)continue;t.age+=e;let n=t.age/t.life;if(n>=1){t.mesh.visible=!1;continue}let r=1-(1-n)*(1-n);t.mesh.scale.setScalar(t.from+(t.to-t.from)*r),t.mat.opacity=(1-n)*.85}}clear(){for(let e of this.rings)e.mesh.visible=!1}dispose(){this.tex.dispose(),this.rings[0].mesh.geometry.dispose();for(let e of this.rings)e.mat.dispose()}},l6=class e{constructor(){Q(this,`points`,void 0),Q(this,`pos`,void 0),Q(this,`vel`,void 0),Q(this,`life`,void 0),Q(this,`col`,void 0),Q(this,`next`,0);let t=e.N;this.pos=new Float32Array(t*3),this.vel=new Float32Array(t*3),this.col=new Float32Array(t*3),this.life=new Float32Array(t);let n=new ho;n.setAttribute(`position`,new io(this.pos,3).setUsage(wt)),n.setAttribute(`color`,new io(this.col,3).setUsage(wt));let r=new il({size:.16,vertexColors:!0,transparent:!0,depthWrite:!1,blending:2,map:n6(),toneMapped:!1});this.points=new ll(n,r),this.points.frustumCulled=!1;for(let e=0;e<t;e++)this.pos[e*3+1]=-999}burst(t,n,r,i,a=14,o=2.6){let s=new J(i);for(let i=0;i<a;i++){let i=this.next;this.next=(this.next+1)%e.N;let a=Math.random()*Math.PI*2,c=Math.random()*.9+.2;this.pos.set([t,n,r],i*3),this.vel.set([Math.cos(a)*o*c,1.2+Math.random()*2.4,Math.sin(a)*o*c],i*3),this.col.set([s.r,s.g,s.b],i*3),this.life[i]=.5+Math.random()*.35}}update(t){for(let n=0;n<e.N;n++){if(this.life[n]<=0)continue;this.life[n]-=t;let e=n*3;this.vel[e+1]-=6*t,this.pos[e]+=this.vel[e]*t,this.pos[e+1]+=this.vel[e+1]*t,this.pos[e+2]+=this.vel[e+2]*t;let r=Math.max(0,1-t*3);this.col[e]*=r,this.col[e+1]*=r,this.col[e+2]*=r,this.life[n]<=0&&(this.pos[e+1]=-999)}this.points.geometry.attributes.position.needsUpdate=!0,this.points.geometry.attributes.color.needsUpdate=!0}dispose(){this.points.geometry.dispose();let e=this.points.material;e.map?.dispose(),e.dispose()}};Q(l6,`N`,160);var u6=250,d6=class{constructor(e,t){Q(this,`canvas`,void 0),Q(this,`ui`,void 0),Q(this,`sm`,new b2),Q(this,`engine`,new av),Q(this,`sfx`,new o2(this.engine)),Q(this,`save`,void 0),Q(this,`saveRecovered`,void 0),Q(this,`dev`,void 0),Q(this,`stage`,null),Q(this,`rig`,null),Q(this,`level`,null),Q(this,`notes`,new i2(this.engine)),Q(this,`music`,new Map),Q(this,`lab`,null),Q(this,`trial`,null),Q(this,`markerCount`,0),Q(this,`musicKey`,``),Q(this,`noteCursor`,0),Q(this,`input`,null),Q(this,`loadToken`,0),Q(this,`abort`,null),Q(this,`practice`,!1),Q(this,`assisted`,!1),Q(this,`phraseIndex`,0),Q(this,`goTime`,0),Q(this,`viewSong`,0),Q(this,`lastPerf`,0),Q(this,`clockTime`,0),Q(this,`resultRecorded`,!1),Q(this,`endTimer`,0),Q(this,`endShown`,!1),Q(this,`respawnTimer`,-1),Q(this,`lastTapDeltaMs`,null),Q(this,`clickCursor`,0),Q(this,`autoplayCursor`,0),Q(this,`autoplayTimes`,[]),Q(this,`judgedTurns`,0),Q(this,`streak`,0),Q(this,`bestStreak`,0),Q(this,`slideX`,0),Q(this,`slideZ`,0),Q(this,`preview`,null),Q(this,`rafId`,0),Q(this,`lastHud`,``),Q(this,`tutorialActive`,!1),Q(this,`frameCount`,0),Q(this,`metrics`,{frames:0,stalls:0,maxFrameMs:0,lateInputMs:0,lastLoadMs:0,lastRetryMs:0,runs:0,lastLoad:null}),Q(this,`loop`,e=>{this.rafId=requestAnimationFrame(this.loop);let t=this.level;if(!t||!this.stage||!this.rig)return;let n=this.sm.state,r=this.lastPerf?e-this.lastPerf:16.7;this.lastPerf=e;let i=Math.min(.1,r/1e3);if(this.clockTime+=i,this.metrics.frames++,n===`playing`||n===`countdown`){if(r>u6&&!this.dev.noStall)this.metrics.stalls++,this.stage.relieve(),this.pause(`stall`);else if(!this.engine.running)this.pause(`audio`);else{this.metrics.maxFrameMs=Math.max(this.metrics.maxFrameMs,r),t.transport.tick(e);let i=t.transport.songTimeAtPerf(e);this.viewSong=i,n===`countdown`&&i>=this.goTime&&this.sm.send(`GO`),this.sm.state===`playing`&&this.advance(t,i),this.dev.clickTrack&&this.scheduleClicks(t)}}else n===`cleared`?(t.transport.tick(e),t.transport.playing&&this.engine.running&&(this.viewSong=t.transport.songTimeAtPerf(e)),this.endTimer+=i,!this.endShown&&this.endTimer>2.6&&(this.endShown=!0,this.emitResult(t,!0))):n===`failed`&&(this.endTimer+=i,this.practice&&this.respawnTimer>=0?(this.respawnTimer-=i,this.respawnTimer<0&&this.begin(this.checkpointFor(t,t.sim.time))):!this.endShown&&this.endTimer>.55&&(this.endShown=!0,this.emitResult(t,!1)));this.renderFrame(i,e),this.stage.adapt(r,n===`playing`||n===`ready`||n===`countdown`)}),Q(this,`lastSummary`,null),this.canvas=e,this.ui=t;let{data:n,recovered:r}=function(e,t){if(!e)return{data:i4(t),recovered:!1};let n=null;try{n=e.getItem(t4)}catch{return{data:i4(t),recovered:!1}}if(n===null)return{data:i4(t),recovered:!1};try{let e=JSON.parse(n);if(!c4(e))throw Error(`not an object`);return{data:u4(e,t),recovered:!1}}catch{try{e.setItem(`${t4}.corrupt`,n.slice(0,2e4))}catch{}return{data:i4(t),recovered:!0}}}(m6(),Date.now());this.save=n,this.saveRecovered=r;let i=new URLSearchParams(location.search),a=i.has(`dev`);this.dev={enabled:a,autoplay:a&&i.get(`auto`)===`1`,autoplayErrorMs:a&&Number(i.get(`err`)??0)||0,clickTrack:a&&i.get(`click`)===`1`,overlay:a&&i.get(`overlay`)!==`0`,quality:a&&[`low`,`medium`,`high`].includes(i.get(`q`)??``)?i.get(`q`):null,noStall:a&&i.has(`nostall`),cam:a&&i.has(`cam`)?(()=>{let[e,t,n]=(i.get(`cam`)??``).split(`,`).map(Number);return{pitch:e||0,dist:t||1,yaw:n||0}})():null},this.sm.onChange((e,t)=>this.ui.onState(e,t)),this.engine.onInterrupted=()=>this.pause(`audio`),document.addEventListener(`visibilitychange`,()=>{document.hidden&&this.pause(`hidden`)}),window.addEventListener(`pagehide`,()=>this.pause(`hidden`)),window.addEventListener(`resize`,()=>this.resize()),window.addEventListener(`orientationchange`,()=>setTimeout(()=>this.resize(),200)),this.applySettings(),this.rafId=requestAnimationFrame(this.loop)}ensureStage(){if(this.stage)return this.stage;try{this.stage=new b3(this.canvas)}catch(e){return this.ui.onError(`webgl`,e instanceof _3?e.message:String(e)),null}return this.canvas.addEventListener(`webglcontextlost`,e=>{e.preventDefault(),this.pause(`stall`),this.ui.onError(`webgl`,`context lost`)}),this.stage.configure(this.dev.quality??this.save.settings.quality,this.save.settings.bloom),this.resize(),this.input=function(e,t,n){let r=new f4,i=e=>e.target instanceof Element&&e.target.closest(`[data-ui]`)!==null,a=e=>{let t=performance.now(),n=e.timeStamp;return n>0&&n<=t+1&&t-n<500?n:t},o=`PointerEvent`in window,s=e=>{n()&&!i(e)&&(e.pointerType!==`mouse`||e.button===0)&&(e.preventDefault(),r.accept({source:`pointer`,timeMs:a(e)})&&t(a(e),`pointer`))},c=e=>{n()&&!i(e)&&(e.preventDefault(),r.accept({source:`touch`,timeMs:a(e)})&&t(a(e),`touch`))},l=e=>{n()&&!i(e)&&e.button===0&&r.accept({source:`mouse`,timeMs:a(e)})&&t(a(e),`mouse`)},u=e=>{e.code===`Space`&&n()&&(e.target instanceof HTMLInputElement||e.target instanceof HTMLButtonElement||(e.preventDefault(),r.accept({source:`key`,timeMs:a(e),repeat:e.repeat,key:e.code})&&t(a(e),`key`)))},d=e=>r.keyUp(e.code),f=()=>r.reset();return o?e.addEventListener(`pointerdown`,s,{passive:!1}):(e.addEventListener(`touchstart`,c,{passive:!1}),e.addEventListener(`mousedown`,l)),window.addEventListener(`keydown`,u),window.addEventListener(`keyup`,d),window.addEventListener(`blur`,f),{dispose(){e.removeEventListener(`pointerdown`,s),e.removeEventListener(`touchstart`,c),e.removeEventListener(`mousedown`,l),window.removeEventListener(`keydown`,u),window.removeEventListener(`keyup`,d),window.removeEventListener(`blur`,f)}}}(document.body,e=>this.tap(e),()=>this.sm.state===`playing`||this.sm.state===`countdown`),this.stage}resize(){let e=window.innerWidth,t=window.innerHeight;this.stage?.resize(e,t),this.rig?.setAspect(e,t)}persist(){(function(e,t){if(!e)return!1;try{return e.setItem(t4,JSON.stringify(t)),!0}catch{return!1}})(m6(),this.save),this.ui.onSaveChanged()}applySettings(){let e=this.save.settings;this.engine.setVolumes(e.musicVolume,e.sfxVolume,e.muted),this.stage?.configure(this.dev.quality??e.quality,e.bloom),this.level&&(this.level.transport.latencyComp=this.latencyComp(),this.level.uniforms.uSway.value=+!e.reducedMotion)}get state(){return this.sm.state}latencyComp(){return this.engine.reportedLatency+this.save.settings.audioOffsetMs/1e3}get energy(){return this.save.energy=e4(this.save.energy,Date.now()),{charges:this.save.energy.charges,nextMs:function(e,t){let n=e4(e,t);return n.charges>=10?0:Math.max(0,E2-(t-n.since))}(this.save.energy,Date.now())}}async selectLevel(e,t){let n=b4(e);if(!n||!n.finished||this.sm.state!==`title`&&this.sm.state!==`error`)return;this.stopPreview();let r=performance.now(),i=++this.loadToken;this.practice=t,this.sm.send(`SELECT`),this.ui.onLoading(n,0,`chart`);try{if(!await this.engine.unlock())throw new f6(`audio context could not start`)}catch(e){this.sm.send(`LOAD_FAILED`),this.ui.onError(`audio`,String(e));return}let a=this.ensureStage();if(!a){this.sm.send(`LOAD_FAILED`);return}this.abort=new AbortController;let o=this.abort.signal;try{let e=this.lab?.levelId===n.id?this.lab:null,s=e?`lab:${e.key}`:n.id,c={chartMs:0,worldCodeMs:0,musicMs:0,buildMs:0,warmupMs:0,musicCached:this.music.has(s)},u=fetch(`levels/${n.id}/chart.json`,{signal:o}).then(async e=>{if(!e.ok)throw Error(`chart HTTP ${e.status}`);let t=await e.json(),n=d4(t);if(n.errors.length)throw Error(`chart invalid: ${n.errors[0]}`);return c.chartMs=performance.now()-r,t}),d=this.music.has(s)?Promise.resolve(this.music.get(s)):(e?t2(this.engine,e.score,o):e2(this.engine,`levels/${n.id}/score.json`,null,o)).then(e=>(c.musicMs=performance.now()-r,e)),p=n.loadWorld().then(e=>(c.worldCodeMs=performance.now()-r,e));d.catch(()=>{}),p.catch(()=>{});let m=await u;if(i!==this.loadToken)return;this.ui.onLoading(n,.2,`world`);let h=await p;if(await p6(),i!==this.loadToken)return;this.disposeLevel();let g=m2(m),_=u2(g),v=this.trial?.levelId===n.id?{...this.trial}:null,y=v?l(v.occl,v.occlStrength,m,g,_):null,b=v?f(v.cam,v.camStrength,m,g):null;y&&m.cues.push(...y.cues);let x=x0();x.uSway.value=+!this.save.settings.reducedMotion,a.resetLook();let S=performance.now(),C=h({stage:a,chart:m,route:g,profile:_,quality:a.quality,uniforms:x,clear:y?.clear}),w=y?nv(y,{fog:a.scene.fog,road:C.road??null,groundY:C.groundY??-1}):null;c.buildMs=performance.now()-S,this.ui.onLoading(n,.6,`audio`);let T=await d;if(i!==this.loadToken){C.dispose(),ev(C.group),w?.dispose();return}if(T.score.turns.length!==m.turns.length)throw Error(`score and chart disagree on the number of turns`);this.remember(s,T),this.musicKey=s,this.ui.onLoading(n,.9,`warmup`);let E=new ov(this.engine,T.track);E.latencyComp=this.latencyComp();let D=new n3({colorA:C.ribbonColors[0],colorB:C.ribbonColors[1],halfWidth:g.headRadius*.8,light:a.sunDir}),O=new a6(g.headRadius,C.headColor,C.ribbonColors[0],a.sunDir),k=new o6(g,C.pickupColor),A=new s6(g,C.markerColor),j=new l6,ee=new c6,M=new _2(g);if(a.scene.add(C.group,D.group,O.group,k.mesh,A.group,j.points,ee.group),w&&a.scene.add(w.group),n0(a.scene),this.rig=new T4(_),this.rig.worldScale=C.cameraScale,this.rig.hero=C.hero??null,this.rig.setShots(b?.keys??C.camera??[],e=>g.tempo.beatToSec(e)),b&&(this.rig.style=b.style),this.dev.cam&&(this.rig.bias=this.dev.cam),this.rig.setAspect(window.innerWidth,window.innerHeight),a.setCamera(this.rig.camera),this.sfx.chord=n.sfxChord,this.notes.use(T),this.level={def:n,chart:m,route:g,profile:_,transport:E,music:T,world:C,sim:M,ribbon:D,head:O,pickups:k,markers:A,sparks:j,ripples:ee,uniforms:x,trial:w,trialSpec:v},this.viewSong=g.startTime,this.phraseIndex=0,this.placeAtStart(),await p6(),i!==this.loadToken)return;let N=performance.now();this.renderFrame(0,performance.now()),a.renderer.compile(a.scene,this.rig.camera),await p6(),c.warmupMs=performance.now()-N,this.metrics.lastLoadMs=performance.now()-r,this.metrics.lastLoad={...c,synthMs:T.timing.renderMs,synthInWorker:T.timing.inWorker,scoreBytes:T.timing.bytes},this.ui.onLoading(n,1,`warmup`),this.sm.send(`LOADED`),this.ui.onReady({level:n,chart:m,route:g,practice:t})}catch(e){if(e.name===`AbortError`||i!==this.loadToken)return;this.sm.send(`LOAD_FAILED`),this.ui.onError(`load`,String(e.message??e))}}placeAtStart(e){let t=this.level;t&&(t.sim.reset(e),t.ribbon.reset(),t.pickups.reset(t.sim.moveStart),t.head.place(t.sim.x,t.sim.z),this.rig?.snap(),this.viewSong=t.sim.moveStart)}remember(e,t){for(this.music.delete(e),this.music.set(e,t);this.music.size>2;)this.music.delete(this.music.keys().next().value)}disposeLevel(){let e=this.level;e&&this.stage&&(e.transport.dispose(),this.stage.scene.remove(e.world.group,e.ribbon.group,e.head.group,e.pickups.mesh,e.markers.group,e.sparks.points,e.ripples.group),e.world.dispose(),ev(e.world.group),e.trial&&(this.stage.scene.remove(e.trial.group),e.trial.dispose()),e.ribbon.dispose(),e.head.dispose(),e.pickups.dispose(),e.markers.dispose(),e.sparks.dispose(),e.ripples.dispose(),this.level=null)}get phrases(){return this.level?.chart.phrases??[]}setPractice(e){this.practice=e||!!this.level?.trialSpec}get isPractice(){return this.practice}begin(e=0){let t=this.level;if(!t)return!1;let n=this.sm.state;if(n!==`ready`&&n!==`failed`&&n!==`cleared`&&n!==`paused`)return!1;this.engine.running||this.engine.unlock();let r=this.dev.autoplay||!!t.trialSpec?.demo;if(!this.practice&&!r&&!this.save.settings.freePlay){let e=function(e,t){let n=e4(e,t);return n.charges<=0?null:{charges:n.charges-1,since:n.charges>=10?t:n.since}}(this.save.energy,Date.now());if(!e)return this.ui.onEnergyEmpty(),!1;this.save.energy=e,this.persist()}let i=performance.now();this.assisted=r;let a=this.practice?Math.max(0,Math.min(e,t.chart.phrases.length-1)):0;this.phraseIndex=a;let o=t.route.tempo,s=a>0?o.beatToSec(t.chart.phrases[a].beat):void 0;t.transport.stop(),this.placeAtStart(s);let c=60/o.bpmAtBeat(t.chart.phrases[a].beat),l=s===void 0?0:Math.max(0,s-4*c);return t.sim.setClock(l-1),t.transport.latencyComp=this.latencyComp(),this.notes.use(t.music),this.applyTapDesign(t),this.noteCursor=t.route.turnTimes.findIndex(e=>e>t.sim.moveStart+1e-6),this.noteCursor<0&&(this.noteCursor=t.route.turnTimes.length),t.transport.start(l,.1),this.goTime=t.sim.moveStart,this.viewSong=l,this.resultRecorded=!1,this.endTimer=0,this.endShown=!1,this.respawnTimer=-1,this.lastTapDeltaMs=null,this.judgedTurns=0,this.streak=0,this.bestStreak=0,this.slideX=0,this.slideZ=0,t.ripples.clear(),this.clickCursor=t.route.turnTimes.findIndex(e=>e>l),this.clickCursor<0&&(this.clickCursor=t.route.turnTimes.length),this.autoplayTimes=t.route.turnTimes.filter(e=>e>t.sim.moveStart+1e-6).map(e=>e+(Math.random()*2-1)*(this.dev.autoplayErrorMs/1e3)),this.autoplayCursor=0,this.tutorialActive=t.def.order===1&&!this.practice&&!this.save.settings.tutorialSeen,this.lastPerf=0,this.metrics.runs++,this.sm.send(n===`ready`?`START`:`RETRY`),this.metrics.lastRetryMs=performance.now()-i,!0}pause(e=`user`){let t=this.level;t&&(this.sm.state===`playing`||this.sm.state===`countdown`)&&(t.transport.stop(.04),this.sm.send(`PAUSE`),this.ui.onPauseReason(e))}resume(){let e=this.level;e&&this.sm.state===`paused`&&this.engine.unlock().then(t=>{if(!t||this.sm.state!==`paused`||!this.level)return;let n=this.engine.ensure(),r=Math.max(e.sim.time,e.sim.moveStart-4),i=e.route.tempo.secToBeat(Math.max(r,e.route.startTime)),a=60/e.route.tempo.bpmAtBeat(i),o=e.sim.time>=e.sim.moveStart,s=o?a*3:.1;if(o)for(let e=0;e<3;e++)this.sfx.tick(n.currentTime+.02+e*a,e===2);e.transport.latencyComp=this.latencyComp(),this.applyTapDesign(e),e.transport.start(r,s+.02),this.goTime=o?r:e.sim.moveStart,this.lastPerf=0,this.sm.send(`RESUME`)})}exitToTitle(){this.loadToken++,this.abort?.abort(),this.level&&this.level.transport.stop(.08),this.sm.send(`EXIT`),this.disposeLevel()}tap(e){let t=this.level;if(!t||this.sm.state!==`playing`||this.assisted)return;let n=t.transport.songTimeAtPerf(e)-this.save.settings.inputOffsetMs/1e3;t.sim.queueInput(n),t.head.flash(.7),this.playTapNote(t,n)}tapDesign(e){return this.lab&&this.musicKey===`lab:${this.lab.key}`&&e.def.id===this.lab.levelId?this.lab.design:this.save.settings.melody===`track`?`track`:`tap`}applyTapDesign(e){let t=this.tapDesign(e);this.notes.design=t;let n=r2(t);e.transport.melody=n>0?e.music.melody():null,e.transport.melodyGain=n}playTapNote(e,t){if(this.notes.design===`track`)return;let n=e.route.turnTimes;for(;this.noteCursor<n.length-1&&n[this.noteCursor]<t-.3&&n[this.noteCursor+1]-t<t-n[this.noteCursor];)this.noteCursor++;if(this.noteCursor>=n.length)return;let r=this.noteCursor++;this.notes.tap(r,e.transport.audioTimeForSong(n[r]),t-n[r])}scheduleAutoNotes(e){if(this.notes.design===`track`)return;let t=e.transport.scheduledSongTime()+.3,n=e.route.turnTimes.length-this.autoplayTimes.length;for(;this.noteCursor<e.route.turnTimes.length;){let r=this.autoplayTimes[this.noteCursor-n];if(r===void 0||r>t)break;this.notes.tap(this.noteCursor++,e.transport.audioTimeForSong(r),0,!0)}}advance(e,t){let n=t-Math.max(0,this.save.settings.inputOffsetMs/1e3);if(this.assisted)for(this.scheduleAutoNotes(e);this.autoplayCursor<this.autoplayTimes.length&&this.autoplayTimes[this.autoplayCursor]<=n+.05;)e.sim.queueInput(this.autoplayTimes[this.autoplayCursor++]);let r=e.sim.advanceTo(n);this.metrics.lateInputMs=Math.max(this.metrics.lateInputMs,e.sim.lateInputClampSec*1e3);for(let t of r)this.handle(e,t)}handle(e,t){switch(t.type){case`turn`:t.deltaSec!==null&&(this.lastTapDeltaMs=t.deltaSec*1e3,this.judgedTurns++,this.tutorialActive&&this.judgedTurns>=4&&(this.tutorialActive=!1,this.save.settings.tutorialSeen=!0,this.persist()));{let n=w2(t.deltaSec),r=n===`perfect`?1:n===`good`?.6:n===`ok`?.3:.15;t.deltaSec!==null&&(this.streak=n===`perfect`||n===`good`?this.streak+1:0,this.bestStreak=Math.max(this.bestStreak,this.streak),this.save.settings.showJudge&&this.ui.onJudge(n,t.deltaSec*1e3,this.streak)),this.slideX-=t.pullX,this.slideZ-=t.pullZ;let i=n===`perfect`?0xfff2c4:e.world.markerColor;e.ripples.spawn(t.x,t.z,i,r),e.sparks.burst(t.x,.2,t.z,i,Math.round(3+r*9),1.3+r*.9),e.head.flash(.4+r*.6),e.head.turn()}break;case`pickup`:{let n=e.route.pickups[t.id];e.pickups.take(t.id),e.sparks.burst(n.x,.6,n.z,e.world.pickupColor,16,2.8),e.route.turnTimes.some(e=>Math.abs(e-t.t)<.09)||this.notes.sparkle();break}case`fail`:if(!this.sm.send(`FAIL`))break;e.transport.stop(.16),this.sfx.fail(),e.head.place(t.x,t.z),e.head.startFall(e.sim.axis,e.route.speed.speedAt(t.t),t.cause===`obstacle`),this.viewSong=t.t,this.endTimer=0,this.endShown=!1,this.record(e,!1),this.respawnTimer=this.practice?.9:-1,this.practice&&this.ui.onToast(`practiceRespawn`);break;case`clear`:if(!this.sm.send(`CLEAR`))break;this.endTimer=0,this.endShown=!1,this.record(e,!0),this.notes.flourish()}}checkpointFor(e,t){let n=e.route.tempo.secToBeat(t),r=0;return e.chart.phrases.forEach((e,t)=>{e.checkpoint&&e.beat<=n+1e-6&&(r=t)}),Math.max(r,this.phraseIndex)}progressOf(e){let t=e.route;return Math.min(1,Math.max(0,(e.sim.time-t.startTime)/(t.finishTime-t.startTime)))}record(e,t){if(this.resultRecorded)return;this.resultRecorded=!0;let n=t?1:this.progressOf(e),r=function(e){let t=Math.min(1,Math.max(0,e.cleared?1:Math.min(e.progress,.999))),n={perfect:0,good:0,ok:0,none:0},r=0;for(let t of e.judgements){let e=w2(t);n[e]++,r+=T2[e]}let i=Math.round(x2*t),a=e.pickupsTotal>0?Math.round(S2*e.pickupsCollected/e.pickupsTotal):0,o=e.judgements.length>0?Math.round(C2*r/e.judgements.length):0;return{progress:i,pickups:a,timing:o,total:i+a+o,counts:n,progressPct:Math.floor(t*1e3)/10}}({progress:n,cleared:t,pickupsCollected:e.sim.collected.size,pickupsTotal:e.route.pickups.length,judgements:e.sim.judgements}),i={newBestProgress:!1,newBestScore:!1,firstClear:!1};this.assisted||(i=function(e,t){var n,r;let i=(n=e.levels)[r=t.levelId]??(n[r]=r4()),a={newBestProgress:!1,newBestScore:!1,firstClear:!1};return t.practice?(i.practiceRuns++,t.progress>i.practiceBestProgress&&(i.practiceBestProgress=Math.min(1,t.progress))):(i.attempts++,t.progress>i.bestProgress+1e-9&&(i.bestProgress=Math.min(1,t.progress),a.newBestProgress=!0),t.score>i.bestScore&&(i.bestScore=t.score,a.newBestScore=!0),t.pickups>i.bestPickups&&(i.bestPickups=t.pickups),t.cleared&&!i.cleared&&(i.cleared=!0,a.firstClear=!0)),a}(this.save,{levelId:e.def.id,practice:this.practice,progress:n,score:r.total,pickups:e.sim.collected.size,cleared:t}),this.persist()),this.lastSummary={level:e.def,practice:this.practice,assisted:this.assisted,cleared:t,cause:e.sim.fail?.cause??null,analysis:e.sim.fail?.analysis??null,progress:n,score:r,pickups:e.sim.collected.size,pickupsTotal:e.route.pickups.length,phraseIndex:this.checkpointFor(e,e.sim.time),bestStreak:this.bestStreak,tendencyMs:this.assisted?null:function(e){let t=e.filter(e=>e!==null).sort((e,t)=>e-t);if(t.length<6)return null;let n=t.length>>1;return(t.length%2?t[n]:(t[n-1]+t[n])/2)*1e3}(e.sim.judgements),records:i}}emitResult(e,t){this.lastSummary&&this.ui.onResult(this.lastSummary)}get summary(){return this.lastSummary}scheduleClicks(e){let t=this.engine.ctx;if(!t)return;let n=e.route.turnTimes,r=e.transport.scheduledSongTime()+.25;for(;this.clickCursor<n.length&&n[this.clickCursor]<=r;){let r=e.transport.audioTimeForSong(n[this.clickCursor]);r>t.currentTime&&this.sfx.click(r,this.clickCursor%4==0),this.clickCursor++}}renderFrame(e,t){let n=this.level,r=this.stage,i=this.rig;if(!n||!r||!i)return;let a=this.sm.state,o=this.save.settings,s=this.viewSong,c=n.route.tempo,l=c.secToBeat(s),u=l-Math.floor(l),d=o.reducedMotion?0:Math.exp(-u*5),f=n.sim.x,p=n.sim.z;if(a===`playing`){let t=n.sim.renderPosition(s-Math.max(0,o.inputOffsetMs/1e3));f=t.x,p=t.z;let r=o.visualOffsetMs/1e3*n.route.speed.speedAt(s);r>0&&(n.sim.axis===0?f+=r:p+=r);let i=Math.exp(-e*26);this.slideX*=i,this.slideZ*=i,f+=this.slideX,p+=this.slideZ,n.head.group.position.set(f,0,p)}else if(a===`cleared`){let e=n.route.segments[n.route.segments.length-1],t=n.route.speed.speedAt(n.route.finishTime),r=Math.max(0,s-n.route.finishTime),i=Math.max(.1,(e.axis===0?e.x1-n.sim.x:e.z1-n.sim.z)-.4),a=i*(1-Math.exp(-t*r/i));f=n.sim.x+(e.axis===0?a:0),p=n.sim.z+(e.axis===1?a:0),n.head.group.position.set(f,0,p)}else a===`failed`&&(f=n.sim.x,p=n.sim.z);n.head.update(e,d),a!==`failed`&&n.ribbon.update(n.sim.trail,{x:f,z:p},n.sim.axis);let[m,h]=c2(f,p),g=a===`cleared`?`outro`:a===`failed`?`fail`:a===`ready`?`preview`:`play`,_=a===`failed`||a===`cleared`?m:n.profile.uAtTime(Math.max(s,n.sim.moveStart));if(i.update(e,_,g,o.reducedMotion,s),r.aimSun(i.focus,36*n.world.cameraScale),T1.cutU=a===`cleared`?-1e6:m,T1.cutV=h,r.skyUniforms.uTime.value=this.clockTime,n.uniforms.uSong.value=s,n.uniforms.uTime.value=this.clockTime,n.uniforms.uPulse.value=d,n.world.update({songTime:s,beat:l,time:this.clockTime,dt:e,headX:f,headZ:p,headU:m,cameraPos:i.camera.position,reducedMotion:o.reducedMotion,cleared:a===`cleared`}),n.trial?.update({headX:f,headZ:p,headU:m,cameraPos:i.camera.position,cleared:a===`cleared`}),T1.lamp.set(f,.75,p),T1.lampColor.set(n.world.headColor),T1.lampPower=a===`failed`?0:1.5+d*.7,!o.reducedMotion){let e=1/0;for(let t of n.chart.phrases){let n=c.beatToSec(t.beat);n<=s&&(e=s-n)}let t=Math.min(1,e*6)*Math.exp(-e*1.1);T1.glowAmount*=1+.45*t,T1.rimAmount*=1+.35*t}n.pickups.update(this.clockTime,f,p);let v=a===`playing`||a===`countdown`||a===`ready`||a===`paused`,y=this.practice||this.tutorialActive,b=v?n.trialSpec?n.trialSpec.guide?3:0:this.practice||this.tutorialActive?4:o.routePreview&&!n.chart.meta.noPreview?3:0:0;this.markerCount=b,n.markers.update(n.sim.firstUnjudged,b,s,d,y),n.sparks.update(e),n.ripples.update(e),r.render(),this.pushHud(n,s,a),this.dev.overlay&&!(this.frameCount++&3)&&this.pushDebug(n,s,t)}pushHud(e,t,n){let r=e.route,i=null;if(n===`countdown`){let e=60/r.tempo.bpmAtBeat(r.tempo.secToBeat(Math.max(this.goTime,r.startTime))),n=Math.ceil((this.goTime-t)/e-.001);i=n>=1&&n<=4?n:null}let a=Math.min(1,Math.max(0,(Math.min(t,e.sim.alive?t:e.sim.time)-r.startTime)/(r.finishTime-r.startTime))),o={progress:n===`cleared`?1:a,pickups:e.sim.collected.size,pickupsTotal:this.practice?e.sim.availablePickups:r.pickups.length,practice:this.practice,phraseIndex:this.checkpointFor(e,Math.max(t,e.sim.moveStart)),countdown:i,hint:this.tutorialActive&&(n===`countdown`||n===`playing`)?`tap`:null},s=`${Math.round(o.progress*500)}|${o.pickups}|${o.pickupsTotal}|${o.practice}|${o.phraseIndex}|${o.countdown}|${o.hint}`;s!==this.lastHud&&(this.lastHud=s,this.ui.onHud(o))}pushDebug(e,t,n){let r=e.route,i=r.tempo.secToBeat(t),a=Math.floor(i/e.chart.meter.beatsPerBar)+1,o=(i%e.chart.meter.beatsPerBar+e.chart.meter.beatsPerBar)%e.chart.meter.beatsPerBar+1,s=r.corners[e.sim.firstUnjudged],c=this.stage.stats,l=[`state ${this.sm.state}${this.practice?` (practice)`:``}${this.assisted?` (autoplay)`:``}`,`song ${t.toFixed(3)} s   bar ${a} beat ${o.toFixed(2)}`,`next turn ${s?((s.t-t)*1e3).toFixed(0)+` ms`:`-`}   tol ±${s?(s.toleranceSec*1e3).toFixed(0):`-`} ms`,`last input offset ${this.lastTapDeltaMs===null?`-`:this.lastTapDeltaMs.toFixed(1)+` ms`}`,`speed ${r.speed.speedAt(t).toFixed(2)} u/s   pos ${e.sim.x.toFixed(2)}, ${e.sim.z.toFixed(2)}  axis ${e.sim.axis?`Z`:`X`}`,`supported ${h2(r.rects,e.sim.x,e.sim.z)}   alive ${e.sim.alive}   pickups ${e.sim.collected.size}/${r.pickups.length}`,`audio drift ${e.transport.driftMs.toFixed(2)} ms  snaps ${e.transport.clockSnaps}  music ${e.music.level.rmsDb.toFixed(1)} dB rms, peak ${e.music.level.peakDb.toFixed(1)} dB`,`latency: reported ${(this.engine.reportedLatency*1e3).toFixed(1)} ms + calibrated ${this.save.settings.audioOffsetMs} ms`,`frame ${c.frameMs.toFixed(1)} ms  dpr ${c.dpr.toFixed(2)}  calls ${c.calls}  tris ${(c.triangles/1e3).toFixed(0)}k  q ${this.stage.quality}`,`late input clamp ${this.metrics.lateInputMs.toFixed(1)} ms   stalls ${this.metrics.stalls}`];this.ui.onDebug(l.join(`
`))}async togglePreview(e){if(this.preview?.id===e)return this.stopPreview(),!1;this.stopPreview();let t=b4(e);if(!t||!t.finished||!await this.engine.unlock())return!1;let n=this.music.get(e);if(!n)try{n=await e2(this.engine,`levels/${e}/score.json`,null),this.remember(e,n)}catch{return!1}if(this.sm.state!==`title`)return!1;let r=this.engine.ensure(),i=r.createGain(),a=r.currentTime+.03,o=Math.max(0,Math.min(n.track.duration*.42,n.track.duration-16));i.gain.setValueAtTime(0,a),i.gain.linearRampToValueAtTime(1,a+.6),i.gain.setValueAtTime(1,a+12),i.gain.linearRampToValueAtTime(0,a+14),i.connect(this.engine.musicGain);let s=[n.track,n.melody()].map(e=>{let t=r.createBufferSource();return t.buffer=e,t.connect(i),t.start(a,o,14.2),t}),c=s[0],l={src:c,gain:i,id:e,srcs:s};return c.onended=()=>{this.preview===l&&(this.preview=null,this.ui.onToast(`previewEnded`))},this.preview=l,!0}stopPreview(){let e=this.preview;if(e){this.preview=null,e.src.onended=null;for(let t of e.srcs){try{t.stop()}catch{}t.disconnect()}e.gain.disconnect()}}get previewingId(){return this.preview?.id??null}snapshot(){let e=this.level;return{state:this.sm.state,level:e?.def.id??null,practice:this.practice,song:this.viewSong,songNow:e&&e.transport.playing?e.transport.songTimeAtPerf(performance.now()):this.viewSong,epochMs:performance.timeOrigin+performance.now(),alive:e?.sim.alive??null,cleared:e?.sim.cleared??null,pickups:e?.sim.collected.size??0,pickupsTotal:e?.route.pickups.length??0,turns:e?e.sim.trail.length-1:0,energy:this.energy.charges,music:e?{...e.music.level,notes:e.music.notes.size,noteCursor:this.noteCursor,turnsStarted:this.notes.turnsStarted,melodyInTrack:!!e.transport.melody,mode:this.save.settings.melody,design:this.tapDesign(e),lab:this.lab&&this.musicKey===`lab:${this.lab.key}`?this.lab.key:null,outputPeak:this.dev.enabled?this.engine.outputPeak():null}:null,scenery:e?.world.debug??null,trial:e?.trialSpec&&e.trial?{...e.trialSpec,...e.trial.debug}:null,camera:this.rig?{...this.rig.last}:null,routePreview:this.markerCount,driftMs:e?.transport.driftMs??null,reportedLatencyMs:this.engine.reportedLatency*1e3,audioState:this.engine.ctx?.state??`none`,stats:this.stage?{...this.stage.stats}:null,metrics:{...this.metrics},summary:this.lastSummary?{cleared:this.lastSummary.cleared,total:this.lastSummary.score.total,progress:this.lastSummary.progress,cause:this.lastSummary.cause,tendencyMs:this.lastSummary.tendencyMs,bestStreak:this.lastSummary.bestStreak}:null,memory:performance.memory?.usedJSHeapSize??null,geometries:this.stage?.renderer.info.memory.geometries??0,textures:this.stage?.renderer.info.memory.textures??0}}dispose(){cancelAnimationFrame(this.rafId),this.input?.dispose(),this.disposeLevel(),this.stage?.dispose()}},f6=class extends Error{};function p6(){return new Promise(e=>requestAnimationFrame(()=>e()))}function m6(){try{let e=window.localStorage;return e.getItem(`resonant-atlas.probe`),e}catch{return null}}var h6={base:{zh:`对照`,en:`baseline`},mid:{zh:`中等难度候选`,en:`candidate for medium levels`},care:{zh:`谨慎使用`,en:`use sparingly`},hard:{zh:`只适合困难档`,en:`hard levels only`}},g6={occl:[{id:`none`,name:{zh:`无遮挡（对照）`,en:`Open road (baseline)`},method:{zh:`路面全程可见，就是第 7–9 关现在的样子。`,en:`The whole road is in sight, as in worlds 7–9 today.`},tech:{zh:`不加任何东西。`,en:`Nothing is added.`},watch:{zh:`先玩一遍这个，记住手感，再和别的比。`,en:`Play this first and keep the feel in mind for comparison.`},tier:`base`},{id:`bridge`,name:{zh:`直道上的矮隧道`,en:`Short tunnels on straights`},method:{zh:`只在两个转角之间的直道上盖一小段矮隧道：方块钻进去的一瞬间看不见，但隧道里没有任何要点的转角。`,en:`A short low tunnel between two corners: the head vanishes for a moment, but nothing has to be tapped inside.`},tech:{zh:`两面墙加平顶，高 1.25（方块顶高约 0.65），长 1.3 / 1.8 / 2.4；材质不参与镂空。从足够长的直道里每 4 / 3 / 2 段选一段，离两端转角各留一个路宽以上。`,en:`Two walls and a flat roof, 1.25 high (the head tops out near 0.65), 1.3 / 1.8 / 2.4 long, never cut away. Every 4th / 3rd / 2nd straight that is long enough, a road-width clear of both corners.`},watch:{zh:`纯粹“眨一下眼”，不增加判定难度——看遮挡本身能不能让画面有变化。`,en:`A blink and nothing more: does occlusion alone make the picture livelier?`},tier:`mid`},{id:`arch`,name:{zh:`转角上的门楼`,en:`Gatehouses on corners`},method:{zh:`一间小门楼正好盖在转角上：这一下点击发生在看不见的地方，但进门之前能看清转角在哪，屋顶上还有一个亮块标着它。`,en:`A small gatehouse right on a corner: that tap happens out of sight, but the corner is plain before the head goes in and a bright stud on the roof marks it.`},tech:{zh:`以转角为中心的方形小屋，入口和出口按前后两段路的方向开门；每 5 / 3 / 2 个转角盖一个，相邻转角太近的跳过。`,en:`A square hut centred on the corner with doors along the road before and after; every 5th / 3rd / 2nd corner, skipped where the next corner is too close.`},watch:{zh:`最接近“靠听而不是靠看”的一种。轻档时四五个转角才遇到一次。`,en:`The purest “tap by ear” device. At the light setting it comes once in four or five corners.`},tier:`mid`},{id:`house`,name:{zh:`连续几拍的矮房子`,en:`A low building over several beats`},method:{zh:`一段 1.5 / 2.5 / 4 拍的路整个在矮房子里，里面有一到三个转角，方块和路都看不见。每个乐句最多一处，检查点后 4 拍内不放。`,en:`A stretch of 1.5 / 2.5 / 4 beats runs inside a low building with one to three corners in it; head and road are both out of sight. One per phrase at most, never within four beats of a checkpoint.`},tech:{zh:`取这段路的包围盒，做四面墙和平顶，入口出口各开一扇门；屋顶上每个转角一个亮块。`,en:`The bounding box of that stretch gets four walls and a flat roof, with a door where the road enters and one where it leaves; one stud on the roof per corner.`},watch:{zh:`要盲打几个转角。亮块告诉你有几个、大概什么节奏。1.5 拍的可以当中等关的“高潮点”，4 拍的已经偏难。`,en:`Several taps are made blind; the studs tell how many and roughly when. 1.5 beats could be a medium level’s set piece, 4 beats is on the hard side.`},tier:`care`},{id:`roof`,name:{zh:`高顶棚（第 10、11 关的做法）`,en:`High roof on posts (as in worlds 10–11)`},method:{zh:`柱子撑起一片离地约 2 的不透明顶棚，顶上有亮块标出下面的转角。`,en:`Posts carry an opaque roof about 2 above the road, with studs marking the corners under it.`},tech:{zh:`同一个包围盒，只做顶不做墙。镜头是斜着看的，所以它挡住的不是正下方，而是它后面（屏幕上方）约 3.8 个单位的地面：棚子近端下面的路其实看得见，棚子后面没盖住的路反而被挡。`,en:`The same bounding box with a roof and no walls. The camera looks down at an angle, so the roof hides not what is under it but the ground about 3.8 units behind it (up the screen): the near end under the roof stays in sight, and open road beyond the roof is hidden.`},watch:{zh:`注意方块是“快离开棚子时”才消失的，亮块和真正被挡的转角对不上。这是对第 5 轮做法的复查。`,en:`The head disappears late, near the far edge, and the studs do not line up with the corners that are really hidden. This re-examines what round 5 built.`},tier:`care`},{id:`cutaway`,name:{zh:`会镂空的顶棚`,en:`Roof that dissolves around the head`},method:{zh:`顶棚更高，方块附近的那一块会被点阵镂空：方块和前面一两拍的路始终看得见。`,en:`A higher roof that dissolves in a dot pattern near the head: the head and the next beat or two of road stay in sight.`},tech:{zh:`离地 2.8，用游戏原有的镂空着色器（高度 1.4–2.6 渐变，方块前方 1–6 个单位内溶解）；材质不加“保持完整”标记即可。`,en:`2.8 above the road, using the game’s own cutaway shader (fading in between heights 1.4 and 2.6, dissolving up to 1–6 units ahead of the head); the material simply is not marked “keep whole”.`},watch:{zh:`几乎不增加难度，主要是“有东西从头顶经过”的景观感。`,en:`Adds next to no difficulty; it is there for the feeling of passing under something.`},tier:`mid`},{id:`glass`,name:{zh:`半透明顶棚`,en:`Translucent roof`},method:{zh:`像一层纱或玻璃：下面的路和方块变暗，但一直看得见。`,en:`Like gauze or glass: road and head go dim underneath but never out of sight.`},tech:{zh:`透明度 0.45 的材质，不写深度。`,en:`A material at 0.45 opacity that does not write depth.`},watch:{zh:`只改变气氛，用来和不透明的对比。`,en:`Changes the mood only; a comparison for the opaque roofs.`},tier:`mid`},{id:`pillars`,name:{zh:`前景立柱`,en:`Columns in the foreground`},method:{zh:`路边立起高柱，方块经过时被柱子挡一瞬间。`,en:`Tall columns beside the road; the head slips behind one for an instant.`},tech:{zh:`柱子立在直道靠镜头一侧、离路心一个路宽的位置，这样它在屏幕上正好压住直道后半段的一点；只选足够长的直道，被挡的点保证在两个转角之间。每 3 / 2 / 1 段一根，高 2.6 / 3.0 / 3.4。`,en:`Each column stands on the camera’s side of a straight, one road-width from its centre, so that on screen it covers a point in the second half of that straight; only straights long enough that the hidden point lies between corners. Every 3rd / 2nd / every such straight, 2.6 / 3.0 / 3.4 tall.`},watch:{zh:`比矮隧道更“自然”的眨眼；柱子离镜头近，有视差，会带来纵深感。`,en:`A more natural blink than the tunnel; the columns are near the camera, so their parallax adds depth.`},tier:`mid`},{id:`walls`,name:{zh:`夹道矮墙`,en:`Low walls along the road`},method:{zh:`每段直道两侧立起矮墙，转角处留空。方块一直看得见，但靠镜头一侧的墙会挡住远处的路面：墙越高，越只能靠“墙的形状”来读路。`,en:`Low walls along both sides of every straight, open at the corners. The head is always in sight, but the wall on the camera’s side hides road further on: the higher the wall, the more the route has to be read from the shape of the walls.`},tech:{zh:`墙高 0.5 / 0.7 / 0.9，厚 0.14；转角前后各留一个路宽。`,en:`Walls 0.5 / 0.7 / 0.9 high and 0.14 thick, stopping a road-width short of each corner.`},watch:{zh:`看得清的前方转角数会从十来个降到几个。重档在窄路的关卡上会挡住下一个转角。`,en:`The corners in clear sight ahead drop from about ten to a few. The strong setting hides the very next corner on levels with a narrow road.`},tier:`mid`},{id:`dark`,name:{zh:`浓雾（视距缩短）`,en:`Thick air (short sight)`},method:{zh:`没有东西挡路，只是远处看不清：只看得见方块前方 12 / 9 / 6.5 个单位。每个转角上有一盏穿透雾的小灯。`,en:`Nothing stands in the way; the distance simply fades: only 12 / 9 / 6.5 units beyond the head can be seen. A small light that shows through the haze sits on every corner.`},tech:{zh:`每帧把雾的起止距离设为“镜头到方块的距离 + 视距的 45%～100%”；小灯用不受雾影响的材质。`,en:`Every frame the fog runs from “camera-to-head distance + 45% of the sight” to “+ 100%”; the lights use a material the fog does not touch.`},watch:{zh:`路变成一串灯。看“少看几步”会不会更紧张，还是只是更闷。`,en:`The road becomes a string of lights. Does seeing fewer steps ahead add tension, or just gloom?`},tier:`mid`},{id:`reveal`,name:{zh:`迟现的路`,en:`Road that appears late`},method:{zh:`路只在方块前方 9 / 6.5 / 4.5 个单位内存在，再远的还没“长出来”；收集物照常显示，像面包屑。`,en:`The road exists only 9 / 6.5 / 4.5 units ahead of the head; further on it has not “grown” yet. Pickups show as usual, like breadcrumbs.`},tech:{zh:`路面材质加一个着色器开关：沿行进方向超过“方块位置 + 前视距离”的片元按点阵丢弃；同时关掉路的投影，免得影子泄露路线。`,en:`A shader switch on the road’s materials drops, in a dot pattern, every fragment further along the journey than “head + look-ahead”; the road’s shadow is turned off so that it does not give the route away.`},watch:{zh:`和浓雾的区别：周围景色照常可见，只有路是空的。`,en:`Unlike the thick air, the scenery stays in view; only the road is missing.`},tier:`mid`},{id:`decoy`,name:{zh:`假岔路`,en:`Dead-end branches`},method:{zh:`在一些转角处多修一条直走的死路，看上去和真路一样，走上去就失败。`,en:`At some corners a second road carries straight on, looking like the real one; take it and the run ends.`},tech:{zh:`第 5 轮的做法：只是布景，不进判定；每 6 / 4 / 2 个转角一条。`,en:`As built in round 5: scenery only, never part of the judging; one every 6th / 4th / 2nd corner.`},watch:{zh:`这是“给错信息”，不是“少给信息”。放在这里作对照，不建议用在中等关。`,en:`This gives wrong information rather than less information. It is here for comparison and not meant for medium levels.`},tier:`hard`}].map((e,t)=>({...e,code:`D${t}`})),cams:[{id:`fixed`,name:{zh:`固定机位（对照）`,en:`Fixed framing (baseline)`},method:{zh:`第 7–11 关现在的镜头：角度、距离不变，只跟着走。`,en:`What worlds 7–11 have now: the angle and distance never change, the camera only follows.`},tech:{zh:`没有镜头关键帧。`,en:`No camera keys at all.`},watch:{zh:`“一马平川”的感觉有一半来自它。`,en:`Half of the “flat, nothing changes” feeling comes from this.`},tier:`base`},{id:`sections`,name:{zh:`乐段慢摇`,en:`Slow moves by section`},method:{zh:`每个乐句换一次俯仰、远近和几度的偏转，用两小节慢慢过渡——第 1–6 关的做法。`,en:`Each phrase gets a new tilt, distance and a few degrees of rotation, eased over two bars — what worlds 1–6 do.`},tech:{zh:`镜头关键帧排在乐句的拍点上，指数缓动（0.85 / 秒）；幅度 ×0.6 / ×1 / ×1.5，偏转不超过 9°。`,en:`Camera keys on the phrases’ beats, eased exponentially (0.85 per second); amplitude ×0.6 / ×1 / ×1.5, never more than 9° of rotation.`},watch:{zh:`基本不影响操作；看它够不够“有变化”。`,en:`Hardly affects play; is it enough of a change?`},tier:`mid`},{id:`swing`,name:{zh:`左右摆镜`,en:`Swing left and right`},method:{zh:`每个乐句把镜头绕着路转到左边或右边 18° / 28° / 40°，慢慢过渡；方块在屏幕上的位置不变。`,en:`Each phrase the camera swings round the road to the left or right by 18° / 28° / 40°, slowly; the head keeps its place on the screen.`},tech:{zh:`关键帧的偏转角左右交替；新增“锚定”：焦点跟着视角转，方块不会被甩到屏幕边上。`,en:`Keys alternate the rotation; a new “anchor” moves the focus with the view so the head is not thrown to the edge of the screen.`},watch:{zh:`屏幕上的“前进方向”会歪。看多少度开始分不清左右。`,en:`The direction of travel on screen tilts. At how many degrees do left and right get confused?`},tier:`mid`},{id:`cut`,name:{zh:`硬切`,en:`Hard cuts`},method:{zh:`和左右摆镜同样的角度，但在乐句交界处一帧切过去，同时换一次远近。`,en:`The same angles as the swing, but changed in one frame where the phrase changes, with a change of distance as well.`},tech:{zh:`镜头样式里的 cut 开关：关键帧不缓动，直接到位。`,en:"The rig’s `cut` style: keys apply at once instead of easing."},watch:{zh:`切的那一瞬间会不会丢节奏。`,en:`Is the beat lost at the moment of the cut?`},tier:`care`},{id:`turn`,name:{zh:`大转向`,en:`Big turns`},method:{zh:`转到 50° / 65° / 80°，接近把路横过来。`,en:`A swing of 50° / 65° / 80°, almost laying the road across the screen.`},tech:{zh:`同左右摆镜，角度更大，过渡更慢（0.6 / 秒）。`,en:`As the swing with larger angles and a slower ease (0.6 per second).`},watch:{zh:`竖屏上能看到的前方转角明显变少；社区的评分办法里每转 90° 算一份难度。`,en:`Far fewer corners ahead fit a portrait screen; the community scoring counts every 90° as a unit of difficulty.`},tier:`care`},{id:`low`,name:{zh:`低机位`,en:`Low camera`},method:{zh:`镜头压低、拉近，地平线进到画面里。`,en:`The camera drops and moves in; the horizon comes into the picture.`},tech:{zh:`俯角减 9° / 13° / 17°，距离 ×0.86 / ×0.78 / ×0.7。路线横摆大的时候自动拉回，保证方块不出画。`,en:`Pitch lowered by 9° / 13° / 17°, distance ×0.86 / ×0.78 / ×0.7; the rig pulls back by itself where the route swings wide, so the head stays in frame.`},watch:{zh:`景色好看了，但远处的路被压扁，间距不好判断。`,en:`Prettier, but the road ahead is foreshortened and spacing is harder to judge.`},tier:`mid`},{id:`high`,name:{zh:`高空俯视`,en:`High camera`},method:{zh:`镜头抬高，更像在看地图。`,en:`The camera rises; it reads more like a map.`},tech:{zh:`俯角加 18° / 28° / 40°，距离 ×1.08 / ×1.14 / ×1.2。`,en:`Pitch raised by 18° / 28° / 40°, distance ×1.08 / ×1.14 / ×1.2.`},watch:{zh:`路最清楚，但场景变平、没有纵深。适合转角密的段落。`,en:`The road is clearest, the scene flattest. Suits passages dense with corners.`},tier:`mid`},{id:`zoom`,name:{zh:`按密度推拉`,en:`Zoom by density`},method:{zh:`转角密的半句拉远，转角稀的半句推近。`,en:`Half-phrases dense with corners get the wide view, sparse ones the close view.`},tech:{zh:`统计每半个乐句的转角密度，和中位数比较：高于中位数 ×1.22 / ×1.34 / ×1.46，否则 ×0.84 / ×0.74 / ×0.66。`,en:`The corner density of each half phrase is compared with the median: above it ×1.22 / ×1.34 / ×1.46, otherwise ×0.84 / ×0.74 / ×0.66.`},watch:{zh:`难的地方看得更全，简单的地方更有临场感——镜头在帮玩家。`,en:`See more where it is hard, feel closer where it is easy — the camera helps the player.`},tier:`mid`},{id:`orbit`,name:{zh:`持续环绕`,en:`Constant orbit`},method:{zh:`镜头像钟摆一样一直绕着路缓慢摆动 ±14° / ±22° / ±32°，16 拍一个来回。`,en:`The camera swings round the road like a pendulum, ±14° / ±22° / ±32°, once every 16 beats.`},tech:{zh:`镜头样式里的 orbit：偏转角 = 幅度 × sin(2π·时间 / 周期)，带锚定。`,en:"The rig’s `orbit` style: rotation = amplitude × sin(2π·time / period), anchored."},watch:{zh:`一直在动，会不会晕；和“每句换一次”哪个舒服。`,en:`It never rests: is that queasy? Compare with one change per phrase.`},tier:`care`},{id:`drift`,name:{zh:`呼吸式跟随`,en:`Breathing follow`},method:{zh:`镜头不锁死方块：焦点沿着路前后游移 ±2.5 / ±3.5 / ±5 个单位（8 拍一个来回），方块在屏幕上上下漂。`,en:`The camera is not locked to the head: its focus runs ±2.5 / ±3.5 / ±5 units ahead and behind along the road (once every 8 beats), so the head floats up and down the screen.`},tech:{zh:`镜头样式里的 drift：前视距离上叠加一个正弦。`,en:"The rig’s `drift` style: a sine added to the look-ahead."},watch:{zh:`“镜头独立于玩家”最温和的一种。`,en:`The gentlest form of a camera that moves independently of the player.`},tier:`care`},{id:`ahead`,name:{zh:`远视（前视加长）`,en:`Look further ahead`},method:{zh:`焦点再往前 3 / 5 / 7 个单位：方块靠近屏幕下方，前面看得更远。`,en:`The focus moves 3 / 5 / 7 units further ahead: the head sits lower on the screen and more road shows in front.`},tech:{zh:`关键帧的 ahead 参数；同时拉远 ×1.1 / ×1.18 / ×1.26，保证方块不出画。`,en:"The keys’ `ahead`, with the distance ×1.1 / ×1.18 / ×1.26 so the head stays in frame."},watch:{zh:`手指会不会挡住方块。`,en:`Does the thumb cover the head?`},tier:`mid`},{id:`pulse`,name:{zh:`随拍律动`,en:`Pulse on the beat`},method:{zh:`每一拍镜头轻轻前倾 1.5% / 3% / 5% 再回来。`,en:`On every beat the camera leans in by 1.5% / 3% / 5% and settles back.`},tech:{zh:`镜头样式里的 pulse：距离 ×(1 − 幅度·e^(−5·拍内相位))。打开“减弱动效”时关闭。`,en:"The rig’s `pulse` style: distance ×(1 − amount·e^(−5·phase within the beat)). Off with “reduce motion”."},watch:{zh:`节拍感更强，还是干扰。`,en:`Does it strengthen the beat or get in the way?`},tier:`care`}].map((e,t)=>({...e,code:`E${t}`}))},_6=[`ode`,`farewell`,`elise`];if(g6.occl.map(e=>e.id).join()!==e.join()||g6.cams.map(e=>e.id).join()!==t.join())throw Error(`trial catalog out of step with the plans`);var v6={title:{zh:`音律旅迹`,en:`Resonant Atlas`},subtitle:{zh:`一指转向 · 让光带唤醒微缩世界`,en:`One touch · a ribbon of light wakes miniature worlds`},play:{zh:`开始旅程`,en:`Play`},practice:{zh:`练习`,en:`Practice`},preview:{zh:`试听`,en:`Listen`},stop:{zh:`停止`,en:`Stop`},settings:{zh:`设置`,en:`Settings`},best:{zh:`最佳`,en:`Best`},score:{zh:`分数`,en:`Score`},crystals:{zh:`晶体`,en:`Crystals`},cleared:{zh:`已通关`,en:`Cleared`},notCleared:{zh:`未通关`,en:`Not cleared`},practiceBest:{zh:`练习最远`,en:`Practice best`},difficulty:{zh:`难度`,en:`Difficulty`},unfinished:{zh:`制作中 · 尚未开放`,en:`In production · not playable yet`},energy:{zh:`能量`,en:`Energy`},energyFree:{zh:`自由模式`,en:`Free play`},energyNext:{zh:`下一格`,en:`next in`},loading:{zh:`载入中`,en:`Loading`},loadChart:{zh:`读取谱面`,en:`Reading chart`},loadAudio:{zh:`合成音乐`,en:`Rendering the music`},loadWorld:{zh:`搭建场景`,en:`Building the world`},loadWarmup:{zh:`预热渲染`,en:`Warming up`},tapToBegin:{zh:`轻点开始`,en:`Tap to begin`},normalMode:{zh:`正式挑战`,en:`Challenge`},practiceMode:{zh:`练习模式`,en:`Practice`},deceptiveNote:{zh:`迷惑关卡：岔出去的路和小巷是假的；屋顶会遮住路和方块，顶上的亮块标出被遮住的转角。相信音乐，别信眼睛。这一关不显示路线提示。`,en:`A deceptive level: the forks and side roads are not real, and roofs hide the road and the head (the bright studs on top mark the hidden turns). Trust the tune, not your eyes. No route preview here.`},deceptivePractice:{zh:`迷惑关卡 · 练习：会显示接下来的转角，先把哪些音要转弯记下来。`,en:`A deceptive level · practice: the coming turns are shown, so you can learn which notes turn.`},practiceNote:{zh:`练习：分段重来、无限次数、显示节拍提示，不计入通关`,en:`Practice: phrase checkpoints, free retries, timing guide. Does not count as a clear.`},normalNote:{zh:`正式挑战从头开始，每次出发消耗 1 格能量`,en:`A challenge run starts from the beginning and uses 1 energy.`},freeNote:{zh:`自由模式已开启：不消耗能量`,en:`Free play is on: no energy is used.`},routePreviewTitle:{zh:`全程路线`,en:`Full route`},startFrom:{zh:`起点段落`,en:`Start from`},back:{zh:`返回`,en:`Back`},paused:{zh:`已暂停`,en:`Paused`},pausedHidden:{zh:`页面切到后台，已自动暂停`,en:`Paused because the page went to the background`},pausedAudio:{zh:`音频被系统中断，已自动暂停`,en:`Paused because audio was interrupted`},pausedStall:{zh:`画面卡顿，为公平起见已暂停`,en:`Paused after a long frame stall, to keep it fair`},resume:{zh:`继续`,en:`Resume`},restart:{zh:`重新开始`,en:`Restart`},exit:{zh:`回到地图`,en:`Back to atlas`},retry:{zh:`再来一次`,en:`Retry`},practiceThis:{zh:`练习这一段`,en:`Practise this phrase`},failTitle:{zh:`光带中断`,en:`The ribbon broke`},failEdge:{zh:`离开了路面`,en:`Left the path`},failObstacle:{zh:`撞上了障碍`,en:`Hit an obstacle`},failMissed:{zh:`第 {n} 个转角没有点到（应在落下前 {ms} ms）`,en:`Turn {n} was not tapped (it was due {ms} ms before the fall)`},failEarly:{zh:`第 {n} 个转角点早了 {ms} ms`,en:`Turn {n} was tapped {ms} ms early`},failLate:{zh:`第 {n} 个转角点晚了 {ms} ms`,en:`Turn {n} was tapped {ms} ms late`},failExtra:{zh:`多点了一次：这里没有转角`,en:`An extra tap: there was no turn here`},progress:{zh:`进度`,en:`Progress`},clearTitle:{zh:`共鸣复苏`,en:`Resonance restored`},labOpen:{zh:`音乐测试场`,en:`Music lab`},labHint:{zh:`试验音色、编曲、点击方式，以及遮挡与镜头`,en:`Try instruments, arrangements, tap designs, occlusion and camera work`},mapLabOpen:{zh:`地图试验场`,en:`Map lab`},trialNote:{zh:`地图试验场：`,en:`Map lab:`},trialDemo:{zh:`（自动演示，点“开始”后自己走）`,en:` (demo: it plays itself after “begin”)`},clearPractice:{zh:`练习完成（不计入通关）`,en:`Practice run complete (not a clear)`},clearAssisted:{zh:`自动演示完成（不计成绩）`,en:`Auto-play demo complete (not recorded)`},scoreProgress:{zh:`完成度`,en:`Completion`},scoreCrystals:{zh:`晶体`,en:`Crystals`},scoreTiming:{zh:`节拍加成`,en:`Timing bonus`},scoreTotal:{zh:`总分`,en:`Total`},timingDetail:{zh:`精准 {p} · 良好 {g} · 尚可 {o}`,en:`Perfect {p} · Good {g} · OK {o}`},newRecord:{zh:`新纪录`,en:`New record`},firstClear:{zh:`首次通关`,en:`First clear`},nextWorld:{zh:`下一个世界`,en:`Next world`},replay:{zh:`再演奏一次`,en:`Play again`},hintTap:{zh:`在转角处轻点转向：每点一下，弹出旋律的一个音`,en:`Tap at each corner to turn: every tap plays a note of the tune`},practiceRespawn:{zh:`回到本段起点…`,en:`Back to the phrase start…`},previewEnded:{zh:``,en:``},energyEmptyTitle:{zh:`能量用完了`,en:`Out of energy`},energyEmptyBody:{zh:`每 3 分钟恢复 1 格。可以先去免费练习，或在设置里开启自由模式。`,en:`One charge returns every 3 minutes. Practice is always free, or switch on Free play in settings.`},enableFree:{zh:`开启自由模式`,en:`Turn on Free play`},goPractice:{zh:`去练习`,en:`Go practise`},close:{zh:`关闭`,en:`Close`},language:{zh:`语言`,en:`Language`},music:{zh:`音乐音量`,en:`Music volume`},sfx:{zh:`音效音量`,en:`Effects volume`},mute:{zh:`静音`,en:`Mute`},bloom:{zh:`辉光`,en:`Bloom`},off:{zh:`关`,en:`Off`},low:{zh:`低`,en:`Low`},high:{zh:`高`,en:`High`},medium:{zh:`中`,en:`Medium`},auto:{zh:`自动`,en:`Auto`},quality:{zh:`画质`,en:`Quality`},reducedMotion:{zh:`减少动态效果`,en:`Reduced motion`},showJudge:{zh:`显示每次转向的节拍判定`,en:`Show timing grade on each turn`},melody:{zh:`旋律`,en:`Tune`},melodyTap:{zh:`点击弹奏`,en:`Taps play it`},melodyTrack:{zh:`自动播放`,en:`Plays itself`},melodyNote:{zh:`点击弹奏：每次转向由你弹出旋律音。蓝牙耳机等延迟较大的设备上建议选“自动播放”。`,en:`Taps play it: every turn sounds its note of the tune. On Bluetooth or other slow outputs, choose “Plays itself”.`},judgePerfect:{zh:`精准`,en:`Perfect`},judgeGood:{zh:`良好`,en:`Good`},judgeOk:{zh:`勉强`,en:`Close`},judgeEarly:{zh:`偏早`,en:`early`},judgeLate:{zh:`偏晚`,en:`late`},streak:{zh:`连击`,en:`streak`},bestStreak:{zh:`最长连击 {n}`,en:`best streak {n}`},pullNote:{zh:`踩准音乐的重音轻点转向；小偏差会被旋律轻轻带回正轨，偏差越小得分越高。`,en:`Tap on the accents of the music. Small errors are gently pulled back on line; cleaner taps score higher.`},tendLate:{zh:`这一局的点击整体偏晚约 {ms} ms`,en:`Your taps ran about {ms} ms late this run`},tendEarly:{zh:`这一局的点击整体偏早约 {ms} ms`,en:`Your taps ran about {ms} ms early this run`},tendFix:{zh:`一键修正延迟`,en:`Compensate`},tendFixed:{zh:`已修正 {ms} ms，可在设置中重置`,en:`Compensated by {ms} ms (reset in Settings)`},routePreview:{zh:`显示前方转角提示`,en:`Show upcoming corner markers`},freePlay:{zh:`自由模式（不消耗能量）`,en:`Free play (no energy cost)`},calibration:{zh:`延迟校准`,en:`Latency calibration`},calibrate:{zh:`开始校准`,en:`Calibrate`},calIntro:{zh:`会播放 12 声节拍。请跟着节拍轻点下面的圆。蓝牙耳机延迟较大，建议重新校准。`,en:`You will hear 12 clicks. Tap the pad in time with them. Bluetooth audio adds delay: calibrate again when you switch output.`},calTap:{zh:`跟着节拍点这里`,en:`Tap here on the beat`},calResult:{zh:`中位偏移 {ms} ms（离散 ±{sp} ms，有效 {n} 次）`,en:`Median offset {ms} ms (spread ±{sp} ms, {n} taps used)`},calTooFew:{zh:`有效点击太少，请再试一次`,en:`Too few valid taps, please try again`},apply:{zh:`应用`,en:`Apply`},audioOffset:{zh:`音频延迟补偿`,en:`Audio latency`},inputOffset:{zh:`输入延迟补偿`,en:`Input latency`},visualOffset:{zh:`画面提前量`,en:`Visual lead`},resetOffsets:{zh:`重置延迟`,en:`Reset latency`},resetSave:{zh:`清除全部存档`,en:`Erase all progress`},resetConfirm:{zh:`再点一次确认清除`,en:`Tap again to confirm`},saveRecovered:{zh:`存档损坏，已安全重置`,en:`The save was damaged and has been safely reset`},errWebgl:{zh:`无法启动 3D 渲染（WebGL 不可用）。请换用较新的浏览器或开启硬件加速。`,en:`Could not start 3D rendering (WebGL unavailable). Try a newer browser or enable hardware acceleration.`},errAudio:{zh:`无法启动音频。请检查浏览器是否允许播放声音后重试。`,en:`Could not start audio. Check that the browser may play sound, then try again.`},errLoad:{zh:`载入失败，请检查网络后重试。未消耗能量。`,en:`Loading failed. Check your connection and retry. No energy was used.`},reload:{zh:`重试`,en:`Try again`},bpm:{zh:`拍/分`,en:`BPM`},seconds:{zh:`秒`,en:`s`},atlasProgress:{zh:`图鉴完成 {n}/{t}`,en:`Atlas {n}/{t} restored`},devTools:{zh:`开发者测试`,en:`Developer tests`},devAuto:{zh:`自动演示（完美回放）`,en:`Auto-play (perfect replay)`},devClick:{zh:`转角节拍器（点击轨）`,en:`Turn click track`},devOverlay:{zh:`调试信息`,en:`Debug overlay`},headphones:{zh:`建议佩戴耳机`,en:`Headphones recommended`}},y6={conservatory:`
<svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" class="thumb">
  <defs>
    <linearGradient id="c-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c4a6b"/><stop offset=".55" stop-color="#f1b98f"/><stop offset="1" stop-color="#ffe2b0"/></linearGradient>
    <radialGradient id="c-sun" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff6d8"/><stop offset=".5" stop-color="#ffd88f" stop-opacity=".7"/><stop offset="1" stop-color="#ffd88f" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="320" height="180" fill="url(#c-sky)"/>
  <circle class="t-rise" cx="160" cy="128" r="70" fill="url(#c-sun)"/>
  <g fill="none" stroke="#e9f4ea" stroke-width="2" opacity=".9">
    <path d="M40 180 V110 A120 100 0 0 1 280 110 V180"/><path d="M80 180 V118 A80 70 0 0 1 240 118 V180" opacity=".7"/>
    <path d="M120 180 V126 A40 38 0 0 1 200 126 V180" opacity=".5"/><path d="M160 12 V180" opacity=".35"/>
    <path d="M40 110 H280" opacity=".35"/>
  </g>
  <g fill="#1f5b46"><path class="t-sway" d="M0 180 C10 140 30 130 44 150 C40 120 64 118 70 148 C80 134 96 142 96 180Z"/>
  <path class="t-sway2" d="M224 180 C232 146 250 138 258 154 C262 126 284 126 286 152 C298 140 320 146 320 180Z"/></g>
  <path class="t-ribbon" d="M96 176 L132 150 L118 136 L170 106 L154 92 L196 70" fill="none" stroke="#fffbe6" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
  <circle class="t-pulse" cx="196" cy="70" r="5" fill="#fff"/>
</svg>`,estuary:`
<svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" class="thumb">
  <defs><linearGradient id="e-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3c98a"/><stop offset=".5" stop-color="#e59a5c"/><stop offset="1" stop-color="#1d6a73"/></linearGradient></defs>
  <rect width="320" height="180" fill="url(#e-sky)"/>
  <g fill="#7a4a22" opacity=".85"><rect x="36" y="46" width="16" height="96"/><rect x="268" y="46" width="16" height="96"/><rect x="30" y="40" width="260" height="10" rx="3"/></g>
  <g transform="translate(160 86)"><g class="t-spin">
    <path fill="#d9973c" d="M0 -46 L8 -34 A35 35 0 0 1 24 -26 L38 -30 L42 -18 L32 -8 A35 35 0 0 1 34 8 L46 16 L40 28 L26 26 A35 35 0 0 1 12 34 L8 48 L-8 48 L-12 34 A35 35 0 0 1 -26 26 L-40 28 L-46 16 L-34 8 A35 35 0 0 1 -32 -8 L-42 -18 L-38 -30 L-24 -26 A35 35 0 0 1 -8 -34Z"/>
    <circle r="14" fill="#5a3413"/><circle r="5" fill="#f3c98a"/></g></g>
  <g transform="translate(232 112)"><g class="t-spin-r"><path fill="#b9762a" d="M0 -24 L5 -18 L16 -18 L18 -8 L26 -2 L20 8 L22 18 L12 20 L6 28 L-4 22 L-14 24 L-18 14 L-26 8 L-22 -2 L-24 -12 L-14 -16 L-8 -24Z"/><circle r="7" fill="#5a3413"/></g></g>
  <g fill="none" stroke="#bff3ee" stroke-width="3" stroke-linecap="round" opacity=".8">
    <path class="t-wave" d="M-40 150 q20 -10 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0"/>
    <path class="t-wave2" d="M-40 166 q20 -8 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0" opacity=".6"/></g>
  <path class="t-ribbon" d="M40 172 L86 146 L70 134 L120 112 L104 100 L150 78" fill="none" stroke="#fff4d6" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`,archive:`
<svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" class="thumb">
  <defs>
    <linearGradient id="a-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#090b26"/><stop offset=".7" stop-color="#1b1f5a"/><stop offset="1" stop-color="#2f3b86"/></linearGradient>
    <linearGradient id="a-au" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5ff0c8" stop-opacity="0"/><stop offset=".4" stop-color="#5ff0c8"/><stop offset=".75" stop-color="#8f7bff"/><stop offset="1" stop-color="#8f7bff" stop-opacity="0"/></linearGradient>
  </defs>
  <rect width="320" height="180" fill="url(#a-sky)"/>
  <g fill="#fff"><circle class="t-tw" cx="40" cy="30" r="1.4"/><circle class="t-tw2" cx="92" cy="18" r="1"/><circle class="t-tw" cx="250" cy="26" r="1.2"/><circle class="t-tw2" cx="290" cy="60" r="1.5"/><circle class="t-tw" cx="150" cy="14" r="1"/><circle class="t-tw2" cx="210" cy="44" r="1.1"/></g>
  <g fill="none" stroke="url(#a-au)" stroke-linecap="round">
    <path class="t-aur" stroke-width="16" opacity=".5" d="M-10 70 C60 20 120 100 190 46 S300 40 340 70"/>
    <path class="t-aur2" stroke-width="9" opacity=".65" d="M-10 96 C70 50 140 120 210 70 S300 70 340 96"/></g>
  <g transform="translate(232 112)" fill="none" stroke="#cfd6ff" stroke-width="2">
    <circle r="34" opacity=".5"/><g class="t-spin"><ellipse rx="34" ry="12"/></g><g class="t-spin-r"><ellipse rx="12" ry="34"/></g><circle r="5" fill="#fff" stroke="none"/></g>
  <g fill="#2a2f78"><path d="M0 180 V150 H60 V136 H110 V180Z"/><path d="M120 180 V160 H170 V180Z" opacity=".8"/></g>
  <path class="t-ribbon" d="M20 150 L66 126 L52 114 L104 92 L90 80 L140 58" fill="none" stroke="#e9fff8" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`,starlight:`
<svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" class="thumb">
  <defs>
    <linearGradient id="s-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c1038"/><stop offset=".6" stop-color="#4a3f8c"/><stop offset="1" stop-color="#a87ab4"/></linearGradient>
    <radialGradient id="s-moon" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff0cc" stop-opacity=".7"/><stop offset="1" stop-color="#fff0cc" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="320" height="180" fill="url(#s-sky)"/>
  <circle cx="214" cy="66" r="64" fill="url(#s-moon)"/>
  <path fill="#ffeec4" d="M226 32 A36 36 0 1 0 248 84 A30 30 0 1 1 226 32Z"/>
  <g stroke="#cfc4f4" stroke-width=".8" opacity=".6"><path d="M58 0V44M112 0V26M286 0V52"/></g>
  <g fill="#ffd48a"><path class="t-tw" d="M58 44l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z"/><path class="t-tw2" d="M112 26l3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1z"/><path class="t-tw" d="M286 52l3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1z"/></g>
  <g fill="#8f84cc"><circle cx="30" cy="150" r="26"/><circle cx="66" cy="160" r="30"/><circle cx="262" cy="156" r="30"/><circle cx="300" cy="148" r="26"/></g>
  <g fill="#c4b8ea"><circle cx="10" cy="172" r="26"/><circle cx="52" cy="180" r="24"/><circle cx="286" cy="178" r="26"/><circle cx="318" cy="170" r="24"/></g>
  <path class="t-ribbon" d="M96 176 L146 150 L122 138 L172 112 L154 102 L190 84" fill="none" stroke="#ffcf7a" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
  <rect class="t-pulse" x="185" y="78" width="10" height="10" rx="2" fill="#fff"/>
</svg>`,jasmine:`
<svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" class="thumb">
  <defs><linearGradient id="j-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fb8c0"/><stop offset=".62" stop-color="#ffe2c0"/><stop offset=".63" stop-color="#8fbcae"/><stop offset="1" stop-color="#4f8a80"/></linearGradient></defs>
  <rect width="320" height="180" fill="url(#j-sky)"/>
  <circle class="t-rise" cx="196" cy="62" r="15" fill="#fff4dc"/>
  <path fill="#a9c0ba" d="M0 96 C40 50 70 60 104 92 C140 48 176 58 214 96 C250 60 290 62 320 88 V113 H0Z"/>
  <path fill="#6f9890" opacity=".85" d="M0 112 C30 78 60 88 92 112 C200 92 262 78 320 106 V114 H0Z"/>
  <g><path fill="#f4f1e6" d="M18 88h58v34H18zM250 84h56v38h-56z"/><path fill="#46525a" d="M10 90 Q26 84 32 70 H62 Q68 84 84 90ZM242 86 Q258 80 264 66 H292 Q298 80 314 86Z"/><path fill="#8a4a38" d="M42 102h11v20H42zM272 100h11v22h-11z"/></g>
  <path fill="none" stroke="#f4f1e6" stroke-width="9" d="M124 128 A38 38 0 1 1 196 128"/><path fill="none" stroke="#46525a" stroke-width="2.5" d="M130 126 A32 32 0 1 1 190 126"/>
  <g fill="#fff"><g class="t-sway"><circle cx="30" cy="150" r="5"/><circle cx="38" cy="145" r="5"/><circle cx="40" cy="154" r="5"/><circle cx="58" cy="164" r="5"/><circle cx="66" cy="158" r="5"/></g><g class="t-sway2"><circle cx="276" cy="150" r="5"/><circle cx="284" cy="145" r="5"/><circle cx="288" cy="154" r="5"/><circle cx="258" cy="166" r="5"/></g></g>
  <path class="t-ribbon" d="M100 176 L152 154 L130 142 L176 124 L158 116" fill="none" stroke="#e2583c" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
  <rect class="t-pulse" x="153" y="111" width="10" height="10" rx="2" fill="#fff"/>
</svg>`,sleighbell:`
<svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" class="thumb">
  <defs><linearGradient id="b-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a56a0"/><stop offset=".6" stop-color="#ffc09a"/><stop offset="1" stop-color="#ffd9b8"/></linearGradient></defs>
  <rect width="320" height="180" fill="url(#b-sky)"/>
  <circle cx="226" cy="84" r="13" fill="#fff0d0"/>
  <path fill="#9a92c0" d="M0 116 L46 56 L78 92 L120 40 L170 100 L212 66 L262 108 L300 70 L320 90 V130 H0Z"/>
  <path fill="#fff" opacity=".85" d="M46 56 L58 70 L48 74 L36 70ZM120 40 L136 60 L122 66 L106 60ZM212 66 L224 77 L212 82 L202 76ZM300 70 L310 80 L300 84 L292 79Z"/>
  <path fill="#e6ebff" d="M0 122 C60 104 120 128 180 114 C240 102 290 116 320 110 V180 H0Z"/>
  <g fill="#23483f"><path d="M34 82 L52 112 H16ZM34 98 L58 134 H10ZM290 78 L308 108 H272ZM290 94 L314 132 H266Z"/></g><g fill="#fff"><path d="M34 82 L42 95 H26ZM34 100 L43 112 H25ZM290 78 L298 91 H282ZM290 96 L299 108 H281Z"/></g>
  <path fill="#8a5038" d="M218 116h42v24h-42z"/><path fill="#fff" d="M212 118 L239 98 L266 118Z"/><rect class="t-tw" x="226" y="122" width="9" height="10" fill="#ffd27a"/><rect class="t-tw" x="243" y="122" width="9" height="10" fill="#ffd27a"/>
  <path class="t-ribbon" d="M96 176 L148 154 L124 142 L170 124 L154 116" fill="none" stroke="#ff5a4a" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
  <rect class="t-pulse" x="149" y="111" width="10" height="10" rx="2" fill="#fff"/>
</svg>`,ode:`
<svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" class="thumb">
  <defs><linearGradient id="o-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a8ad0"/><stop offset=".6" stop-color="#ffe6b8"/><stop offset="1" stop-color="#fff2d0"/></linearGradient></defs>
  <rect width="320" height="180" fill="url(#o-sky)"/>
  <circle class="t-rise" cx="150" cy="104" r="26" fill="#fff6d8"/>
  <path fill="#a8d08a" d="M0 112 C60 86 120 104 180 96 C240 88 290 100 320 94 V180 H0Z"/>
  <path fill="#7cba62" d="M0 132 C70 112 150 136 220 122 C270 112 300 124 320 120 V180 H0Z"/>
  <g transform="translate(250 92)"><path fill="#f6ead8" d="M-12 40 L-8 0 H8 L12 40Z"/><path fill="#c8604a" d="M-11 0 L0 -14 L11 0Z"/><g class="t-spin"><path fill="#fff6e0" d="M-2 -30h4v60h-4zM-30 -2h60v4h-60z"/></g></g>
  <g fill="#4f9a5c"><circle cx="40" cy="112" r="16"/><circle cx="58" cy="104" r="11"/><rect x="38" y="122" width="4" height="16" fill="#8a6444"/><circle cx="296" cy="128" r="13"/></g>
  <g class="t-sway" fill="#f0d070"><path d="M92 170l3-18 3 18zM104 172l3-20 3 20zM116 170l3-17 3 17zM196 172l3-19 3 19zM208 170l3-17 3 17z"/></g>
  <path class="t-ribbon" d="M96 176 L146 152 L124 140 L172 116 L154 106 L190 88" fill="none" stroke="#ff8a5a" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
  <rect class="t-pulse" x="185" y="82" width="10" height="10" rx="2" fill="#fff"/>
</svg>`,farewell:`
<svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" class="thumb">
  <defs><linearGradient id="f-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3a78"/><stop offset=".55" stop-color="#e0806a"/><stop offset="1" stop-color="#ffd0a0"/></linearGradient></defs>
  <rect width="320" height="180" fill="url(#f-sky)"/>
  <circle class="t-rise" cx="118" cy="98" r="22" fill="#ffd890"/>
  <path fill="#8a6078" d="M0 110 L50 76 L96 104 L150 70 L210 106 L262 80 L320 104 V180 H0Z"/>
  <path fill="#b08a5a" d="M0 128 C80 112 160 132 240 120 C280 114 300 120 320 118 V180 H0Z"/>
  <g transform="translate(236 74)"><path fill="#3e4c4c" d="M-40 22 Q-16 16 0 -10 Q16 16 40 22Z"/><g fill="#b04a3a"><rect x="-26" y="22" width="5" height="34"/><rect x="-3" y="22" width="5" height="34"/><rect x="21" y="22" width="5" height="34"/></g><rect x="-34" y="56" width="68" height="6" fill="#e0d0b8"/></g>
  <g fill="#6a8a58"><path class="t-sway" d="M40 140 Q30 96 44 70 Q58 96 48 140Z"/><path class="t-sway2" d="M70 146 Q62 112 73 92 Q84 112 76 146Z"/></g>
  <path class="t-ribbon" d="M96 176 L150 154 L128 142 L176 122 L158 114 L196 98" fill="none" stroke="#ffb050" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
  <rect class="t-pulse" x="191" y="92" width="10" height="10" rx="2" fill="#fff"/>
</svg>`,elise:`
<svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" class="thumb">
  <defs><linearGradient id="l-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0e0b24"/><stop offset=".7" stop-color="#3a2c5c"/><stop offset="1" stop-color="#6a4c80"/></linearGradient></defs>
  <rect width="320" height="180" fill="url(#l-sky)"/>
  <g fill="#fff"><circle class="t-tw" cx="44" cy="26" r="1.3"/><circle class="t-tw2" cx="120" cy="16" r="1"/><circle class="t-tw" cx="270" cy="30" r="1.3"/><circle class="t-tw2" cx="200" cy="40" r="1"/></g>
  <path fill="#2a2440" d="M0 120 H320 V180 H0Z"/><g fill="#3a3258"><path d="M0 120h40l-10 20h-30zM80 120h40l-6 20h-40zM160 120h40v20h-40zM240 120h40l8 20h-40z"/></g>
  <g fill="#e8e0f0"><rect x="30" y="50" width="10" height="72"/><rect x="26" y="46" width="18" height="6"/><rect x="282" y="50" width="10" height="72"/><rect x="278" y="46" width="18" height="6"/></g>
  <circle class="t-tw" cx="35" cy="40" r="6" fill="#ffd890"/><circle class="t-tw2" cx="287" cy="40" r="6" fill="#ffd890"/>
  <g transform="translate(232 96)"><rect x="-34" y="0" width="68" height="26" rx="3" fill="#7a3a34"/><rect x="-36" y="-3" width="72" height="5" fill="#c9a25e"/><g class="t-pulse"><rect x="-26" y="-16" width="52" height="12" rx="6" fill="#e8c070"/></g><path fill="#8a443c" d="M-36 -3 L-30 -34 H42 L36 -3Z" opacity=".9"/></g>
  <g><rect x="60" y="140" width="60" height="16" fill="#fff"/><path stroke="#bbb" d="M72 140v16M84 140v16M96 140v16M108 140v16"/><path fill="#20182c" d="M68 140h7v9h-7zM80 140h7v9h-7zM104 140h7v9h-7z"/></g>
  <path class="t-ribbon" d="M96 176 L146 152 L124 140 L172 116 L154 106 L190 88" fill="none" stroke="#ffc850" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
  <rect class="t-pulse" x="185" y="82" width="10" height="10" rx="2" fill="#fff"/>
</svg>`,mountain:`
<svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" class="thumb">
  <defs><linearGradient id="m-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#08070f"/><stop offset=".7" stop-color="#1c1836"/><stop offset="1" stop-color="#3a3062"/></linearGradient></defs>
  <rect width="320" height="180" fill="url(#m-sky)"/>
  <g fill="#14121f"><path d="M0 0 H320 V22 L300 40 L284 20 L262 52 L240 18 L214 44 L190 16 L160 60 L132 20 L104 46 L80 18 L52 50 L30 22 L12 38 L0 24Z"/></g>
  <path fill="#262338" d="M0 124 H320 V180 H0Z"/>
  <g fill="#5a5474"><path d="M20 126 L30 70 L42 126Z"/><path d="M276 126 L288 62 L302 126Z"/><path d="M54 126 L60 96 L68 126Z"/></g>
  <g transform="translate(236 96)"><path fill="#b8a8ff" d="M-8 30 L-5 -34 L5 -34 L8 30Z"/><path fill="#8af0e0" d="M8 30 L16 -8 L24 -6 L22 30Z"/><path fill="#d8c8ff" d="M-24 30 L-20 -2 L-12 -4 L-8 30Z"/><circle class="t-tw" cx="0" cy="-40" r="5" fill="#f0e8ff"/></g>
  <g><rect x="88" y="128" width="3" height="10" fill="#d8d0c0"/><path class="t-tw" fill="#6af0d0" d="M80 130 A10 8 0 0 1 100 130Z"/><rect x="116" y="136" width="3" height="8" fill="#d8d0c0"/><path class="t-tw2" fill="#c0a0ff" d="M110 138 A8 6 0 0 1 126 138Z"/></g>
  <path d="M146 152 L200 128" fill="none" stroke="#d6d0e4" stroke-width="3.5" stroke-linecap="round" opacity=".45"/>
  <path class="t-ribbon" d="M96 176 L146 152 L124 140 L172 116 L154 106 L190 88" fill="none" stroke="#6af0d0" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
  <rect class="t-pulse" x="185" y="82" width="10" height="10" rx="2" fill="#fff"/>
</svg>`,bazaar:`
<svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" class="thumb">
  <defs><linearGradient id="z-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a86d8"/><stop offset=".6" stop-color="#bcd8ec"/><stop offset="1" stop-color="#f0d8b0"/></linearGradient></defs>
  <rect width="320" height="180" fill="url(#z-sky)"/>
  <circle class="t-rise" cx="70" cy="44" r="16" fill="#fff0c0"/>
  <path fill="#d8b47c" d="M0 112 C60 100 120 116 180 106 C240 98 280 108 320 104 V180 H0Z"/>
  <g transform="translate(250 70)"><rect x="-26" y="10" width="8" height="46" fill="#e8d4b0"/><rect x="18" y="10" width="8" height="46" fill="#e8d4b0"/><rect x="-30" y="4" width="60" height="8" fill="#e8d4b0"/><path fill="#3a8ab8" d="M-14 4 A14 14 0 0 1 14 4Z"/><rect x="-1" y="-18" width="2" height="8" fill="#e8b84a"/></g>
  <g transform="translate(48 96)"><rect x="-2" y="0" width="4" height="40" fill="#9a7a54"/><g class="t-sway" fill="#4f9a5c"><path d="M0 0 Q-22 -10 -30 4 Q-14 -2 0 2Z"/><path d="M0 0 Q22 -10 30 4 Q14 -2 0 2Z"/><path d="M0 0 Q-8 -22 -20 -18 Q-8 -12 0 2Z"/><path d="M0 0 Q8 -22 20 -18 Q8 -12 0 2Z"/></g></g>
  <g transform="translate(120 108)"><path fill="#d8423c" d="M0 0 H56 L50 14 H-6Z"/><path fill="#f6ecd8" d="M8 0 h8 l-6 14 h-8zM24 0 h8 l-6 14 h-8zM40 0 h8 l-6 14 h-8z"/><rect x="-5" y="14" width="2" height="22" fill="#8a6444"/><rect x="48" y="14" width="2" height="22" fill="#8a6444"/></g>
  <path class="t-ribbon" d="M96 176 L150 154 L128 142 L176 122 L158 114 L196 98" fill="none" stroke="#e84a5a" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
  <rect class="t-pulse" x="191" y="92" width="10" height="10" rx="2" fill="#fff"/>
</svg>`};function $(e,t={},...n){let r=document.createElement(e);for(let[e,n]of Object.entries(t))n!=null&&n!==!1&&(e===`class`?r.className=String(n):e===`html`?r.innerHTML=String(n):e.startsWith(`on`)&&typeof n==`function`?r.addEventListener(e.slice(2),n):e===`style`?r.setAttribute(`style`,String(n)):r.setAttribute(e,n===!0?``:String(n)));for(let e of n)e&&r.append(e);return r}var b6=e=>{let t=Math.ceil(e/1e3);return`${Math.floor(t/60)}:${String(t%60).padStart(2,`0`)}`},x6=class{constructor(e){Q(this,`game`,void 0),Q(this,`root`,void 0),Q(this,`screen`,null),Q(this,`modal`,null),Q(this,`hud`,null),Q(this,`hudEls`,null),Q(this,`debugEl`,null),Q(this,`loadEls`,null),Q(this,`ready`,null),Q(this,`startPhrase`,0),Q(this,`lastCount`,null),Q(this,`pauseReason`,`user`),Q(this,`energyTimer`,0),Q(this,`calibrating`,null),Q(this,`lab`,null),Q(this,`mapLab`,null),this.root=e,window.addEventListener(`keydown`,e=>this.onKey(e))}attach(e){this.game=e,document.documentElement.lang=this.lang===`zh`?`zh-CN`:`en`,document.body.classList.toggle(`reduced`,e.save.settings.reducedMotion);let t=new URLSearchParams(location.search);t.has(`maplab`)?this.showMapLab():t.has(`lab`)?this.showLab():this.showTitle(),e.saveRecovered&&this.toast(this.t(`saveRecovered`)),e.dev.overlay&&this.ensureDebug()}get lang(){return this.game?.save.settings.lang??`zh`}t(e,t){return function(e,t,n){let r=v6[t][e];if(n)for(let[e,t]of Object.entries(n))r=r.replace(`{${e}}`,String(t));return r}(this.lang,e,t)}setScreen(e){this.lab&&e!==this.lab.node&&(this.lab.dispose(),this.lab=null),this.mapLab&&e!==this.mapLab.node&&(this.mapLab.dispose(),this.mapLab=null),this.screen?.remove(),this.screen=e,e&&this.root.append(e)}setModal(e){this.calibrating?.(),this.calibrating=null,this.modal?.remove(),this.modal=e,e&&this.root.append(e)}button(e,t,n=`btn`,r={}){return $(`button`,{class:n,"data-ui":!0,type:`button`,onclick:()=>{this.game.sfx.ui(),t()},...r},e)}trialNote(){let e=this.game.trial;if(!e)return null;let t=g6.occl.find(t=>t.id===e.occl),n=g6.cams.find(t=>t.id===e.cam);return $(`p`,{class:`warn`,id:`trial-note`},`${this.t(`trialNote`)} ${t.code} ${t.name[this.lang]} + ${n.code} ${n.name[this.lang]}${e.demo?this.t(`trialDemo`):``}`)}async showLab(){window.clearInterval(this.energyTimer),this.setModal(null),this.hud?.remove(),this.hud=null,document.body.classList.remove(`playing`);let{Lab:e}=await _4(async()=>{let{Lab:e}=await import(`./lab-BDxV4yGF.js`);return{Lab:e}},[],import.meta.url);if(this.game.state!==`title`)return;let t=new e(this.game,this.lang,()=>{this.game.lab=null,this.showTitle()});this.setScreen(t.node),this.lab=t}async showMapLab(){window.clearInterval(this.energyTimer),this.setModal(null),this.hud?.remove(),this.hud=null,document.body.classList.remove(`playing`);let{MapLab:e}=await _4(async()=>{let{MapLab:e}=await import(`./maplab-DkWY_Wri.js`);return{MapLab:e}},[],import.meta.url);if(this.game.state!==`title`)return;let t=new e(this.game,this.lang,()=>{this.game.trial=null,this.showTitle()},()=>{this.game.trial=null,this.showLab()});this.setScreen(t.node),this.mapLab=t}showTitle(){if(this.game.trial){this.showMapLab();return}if(this.game.lab){this.showLab();return}window.clearInterval(this.energyTimer),this.setModal(null),this.hud?.remove(),this.hud=null,document.body.classList.remove(`playing`);let e=this.game,t=y4.filter(t=>e.save.levels[t.id]?.cleared).length,n=$(`span`,{class:`energy`}),r=()=>{let t=e.energy;if(n.replaceChildren(),e.save.settings.freePlay){n.append(`∞ ${this.t(`energyFree`)}`);return}let r=$(`span`,{class:`pips`});for(let e=0;e<10;e++)r.append($(`i`,{class:`pip${e<t.charges?` on`:``}`}));n.append(this.t(`energy`),r,t.charges<10?`${this.t(`energyNext`)} ${b6(t.nextMs)}`:`${t.charges}/10`)};r(),this.energyTimer=window.setInterval(r,1e3);let i=$(`div`,{class:`cards`,"data-ui":!0});for(let e of y4)i.append(this.card(e));let a=$(`div`,{class:`title`,"data-ui":!0},$(`div`,{class:`title-head`},$(`div`,{class:`wordmark`},$(`h1`,{},this.t(`title`)),$(`div`,{class:`en`},this.lang===`zh`?`Resonant Atlas`:`音律旅迹`),$(`p`,{},this.t(`subtitle`))),$(`div`,{class:`head-actions`},this.button(this.lang===`zh`?`EN`:`中文`,()=>{e.save.settings.lang=this.lang===`zh`?`en`:`zh`,e.persist(),document.documentElement.lang=this.lang===`zh`?`zh-CN`:`en`,this.showTitle()},`chip-btn`,{"aria-label":`Language`}),this.button(`⚙`,()=>this.showSettings(),`chip-btn`,{"aria-label":this.t(`settings`)}))),$(`div`,{class:`lab-entry`},this.button(`🎵 ${this.t(`labOpen`)}`,()=>void this.showLab(),`chip-btn`,{id:`open-lab`}),this.button(`🗺 ${this.t(`mapLabOpen`)}`,()=>void this.showMapLab(),`chip-btn`,{id:`open-maplab`}),$(`span`,{},this.t(`labHint`))),$(`div`,{class:`meta-row`},n,$(`span`,{},this.t(`atlasProgress`,{n:t,t:y4.length})),$(`span`,{},`🎧 ${this.t(`headphones`)}`)),i,$(`div`,{class:`foot`},$(`span`,{},`Original & public-domain melodies · procedural 3D · no ads`),$(`span`,{},`v0.6`)));this.setScreen(a)}card(e){let t=this.game,n=t.save.levels[e.id]??r4(),r=$(`span`,{class:`dots`});for(let t=1;t<=3;t++)r.append($(`i`,{class:t<=e.difficulty?`on`:``}));let i=this.button(`▶ ${this.t(`preview`)}`,()=>{t.togglePreview(e.id).then(e=>{i.textContent=e?`■ ${this.t(`stop`)}`:`▶ ${this.t(`preview`)}`})},`btn`),a=$(`div`,{class:`body`},$(`div`,{},$(`div`,{class:`sub`},this.lang===`zh`?e.name.en:e.name.zh),$(`h2`,{},e.name[this.lang])),$(`p`,{class:`tag`},e.tagline[this.lang]),$(`div`,{class:`facts`},$(`span`,{class:`fact`},`${e.bpm} ${this.t(`bpm`)}`),$(`span`,{class:`fact`},`${e.durationSec} ${this.t(`seconds`)}`),$(`span`,{class:`fact`},`${e.key}`),$(`span`,{class:`fact`},this.t(`difficulty`),r)));if(e.finished){let r=[$(`div`,{class:`record`},$(`div`,{},$(`b`,{},`${Math.floor(n.bestProgress*100)}%`),this.t(`best`)),$(`div`,{},$(`b`,{},String(n.bestScore)),this.t(`score`)),$(`div`,{},$(`b`,{},String(n.bestPickups)),this.t(`crystals`))),$(`div`,{class:`bar`},$(`i`,{style:`width:${Math.round(n.bestProgress*100)}%`})),n.practiceBestProgress>0?$(`div`,{class:`fact`,style:`align-self:flex-start`},`${this.t(`practiceBest`)} ${Math.floor(n.practiceBestProgress*100)}%`):null,$(`div`,{class:`actions`},this.button(this.t(`play`),()=>void t.selectLevel(e.id,!1),`btn primary`,{"data-play":e.id}),this.button(this.t(`practice`),()=>void t.selectLevel(e.id,!0),`btn`,{"data-practice":e.id}),i)];for(let e of r)e&&a.append(e)}else a.append($(`div`,{class:`fact`,style:`align-self:flex-start`},this.t(`unfinished`)));return $(`div`,{class:`card${e.finished?``:` locked`}`,style:`--accent:${e.theme.a};--accent2:${e.theme.b}`},$(`div`,{class:`art`,html:y6[e.id]??``},$(`span`,{class:`order`},String(e.order).padStart(2,`0`)),n.cleared?$(`span`,{class:`stamp`},`✓ ${this.t(`cleared`)}`):null),a)}onState(e,t){document.body.classList.toggle(`playing`,e===`playing`||e===`countdown`),e===`title`&&this.showTitle(),e===`loading`&&this.showLoading(),(e===`countdown`||e===`playing`)&&t!==`countdown`&&t!==`playing`&&(this.setScreen(null),this.setModal(null),this.showHud()),e===`paused`&&this.showPause()}showLoading(){window.clearInterval(this.energyTimer);let e=$(`i`),t=$(`span`,{},this.t(`loading`)),n=$(`span`,{},`0%`);this.loadEls={bar:e,note:t,pct:n},this.setScreen($(`div`,{class:`veil solid`,"data-ui":!0},$(`div`,{class:`sheet`,style:`background:none;border:0;box-shadow:none`},$(`div`,{class:`kicker`},this.t(`loading`)),$(`h3`,{id:`load-title`},`…`),$(`div`,{class:`loadbar`},e),$(`div`,{class:`loadnote`},t,n),$(`div`,{class:`stack`},this.button(this.t(`back`),()=>this.game.exitToTitle())))))}onLoading(e,t,n){if(!this.loadEls)return;let r=document.getElementById(`load-title`);r&&(r.textContent=e.name[this.lang]),this.loadEls.bar.style.width=`${Math.round(t*100)}%`,this.loadEls.pct.textContent=`${Math.round(t*100)}%`;let i={chart:`loadChart`,audio:`loadAudio`,world:`loadWorld`,warmup:`loadWarmup`};this.loadEls.note.textContent=this.t(i[n])}onReady(e){this.ready=e,this.startPhrase=0,this.showReady()}showReady(){let e=this.ready;if(!e)return;let t=this.game,n=t.isPractice,r=$(`div`,{class:`seg`},$(`button`,{class:n?``:`on`,"data-ui":!0,onclick:()=>{t.setPractice(!1),this.showReady()}},this.t(`normalMode`)),$(`button`,{class:n?`on`:``,"data-ui":!0,onclick:()=>{t.setPractice(!0),this.showReady()}},this.t(`practiceMode`))),i=$(`div`,{class:`phrases`});n&&e.chart.phrases.forEach((e,t)=>{e.checkpoint&&i.append($(`button`,{class:t===this.startPhrase?`on`:``,"data-ui":!0,onclick:()=>{this.startPhrase=t,this.showReady()}},e.name[this.lang]))});let a=n?this.t(`practiceNote`):t.save.settings.freePlay?this.t(`freeNote`):this.t(`normalNote`),o=$(`div`,{class:`sheet`,"data-ui":!0},$(`div`,{class:`kicker`},`${String(e.level.order).padStart(2,`0`)} · ${e.level.bpm} ${this.t(`bpm`)} · ${e.level.key}`),$(`h3`,{},e.level.name[this.lang]),$(`div`,{class:`minimap`},$(`div`,{class:`cap`},this.t(`routePreviewTitle`)),$(`div`,{html:function(e,t){let n=e.outlineBetween(-1/0,1/0).map(([e,t])=>c2(e,t)),r=n.map(e=>e[0]),i=n.map(e=>e[1]),a=Math.min(...r)-3,o=Math.max(...r)+3,s=Math.min(...i)-3,c=Math.max(...i)+3,l=n.map(([e,t])=>`${(e-a).toFixed(1)},${(t-s).toFixed(1)}`).join(` `),u=``;for(let t of e.pickups){let[e,n]=c2(t.x,t.z);u+=`<circle cx="${(e-a).toFixed(1)}" cy="${(n-s).toFixed(1)}" r="1.1" fill="#9fe3c4"/>`}for(let t of e.chart.phrases){let n=e.pointAtTime(e.tempo.beatToSec(t.beat)),[r]=c2(n.x,n.z);u+=`<line x1="${(r-a).toFixed(1)}" x2="${(r-a).toFixed(1)}" y1="0" y2="${(c-s).toFixed(1)}" stroke="rgba(255,255,255,.18)" stroke-width=".5" stroke-dasharray="2 2"/>`}if(t!==null){let n=e.pointAtTime(t),[r,i]=c2(n.x,n.z);u+=`<circle cx="${(r-a).toFixed(1)}" cy="${(i-s).toFixed(1)}" r="3" fill="#ffd9a0"/>`}return`<svg viewBox="0 0 ${(o-a).toFixed(1)} ${(c-s).toFixed(1)}" preserveAspectRatio="xMidYMid meet"><polygon points="${l}" fill="#f4f1e8" opacity=".92"/>${u}</svg>`}(e.route,n?e.route.tempo.beatToSec(e.chart.phrases[this.startPhrase].beat):null)})),this.game.trial?null:r,n?$(`div`,{},$(`div`,{class:`set-title`},this.t(`startFrom`)),i):null,$(`p`,{},a),e.chart.meta.noPreview?$(`p`,{class:`warn`,id:`deceptive-note`},this.t(n?`deceptivePractice`:`deceptiveNote`)):null,this.trialNote(),$(`p`,{class:`fine`},this.t(`pullNote`)),$(`div`,{class:`stack`},this.button(this.t(`tapToBegin`),()=>this.game.begin(this.startPhrase),`btn primary`,{id:`begin`}),$(`div`,{class:`row`},this.button(this.t(`settings`),()=>this.showSettings()),this.button(this.t(`back`),()=>this.game.exitToTitle()))));this.setScreen($(`div`,{class:`veil`},o))}showHud(){this.hud?.remove();let e=$(`i`),t=$(`span`,{},`0`),n=$(`div`,{class:`count hidden`}),r=$(`div`,{class:`hint hidden`},$(`span`,{},this.t(`hintTap`))),i=$(`div`,{class:`hud-phrase hidden`}),a=$(`div`,{class:`judge`,"aria-hidden":`true`});this.hud=$(`div`,{class:`hud`},$(`div`,{class:`hud-top`},$(`div`,{class:`hud-progress`},e),$(`div`,{class:`hud-gems`},$(`i`),t),$(`button`,{class:`hud-pause`,"data-ui":!0,"aria-label":`Pause`,onclick:()=>this.game.pause(`user`)},$(`i`))),i,a,n,r),this.hudEls={bar:e,gems:t,count:n,hint:r,phrase:i,judge:a},this.lastCount=null,this.root.append(this.hud)}onHud(e){let t=this.hudEls;if(t&&(t.bar.style.width=`${(e.progress*100).toFixed(1)}%`,t.gems.textContent=`${e.pickups}/${e.pickupsTotal}`,e.countdown!==this.lastCount&&(this.lastCount=e.countdown,t.count.classList.toggle(`hidden`,e.countdown===null),e.countdown!==null&&(t.count.textContent=String(e.countdown),t.count.classList.remove(`tick`),t.count.offsetWidth,t.count.classList.add(`tick`))),t.hint.classList.toggle(`hidden`,e.hint===null),t.phrase.classList.toggle(`hidden`,!e.practice),e.practice)){let n=this.game.phrases[e.phraseIndex];t.phrase.replaceChildren($(`b`,{},this.t(`practiceMode`)),n?n.name[this.lang]:``)}}onJudge(e,t,n){let r=this.hudEls?.judge;if(!r)return;let i=e===`perfect`?this.t(`judgePerfect`):e===`good`?this.t(`judgeGood`):this.t(`judgeOk`),a=e===`perfect`?``:t<0?this.t(`judgeEarly`):this.t(`judgeLate`),o=[$(`b`,{},i)];a&&o.push($(`span`,{},a)),n>=5&&o.push($(`i`,{},`${n} ${this.t(`streak`)}`)),r.replaceChildren(...o),r.className=`judge ${e} ${a?t<0?`early`:`late`:``}`,r.offsetWidth,r.classList.add(`show`)}onPauseReason(e){this.pauseReason=e,this.game.sm.state===`paused`&&this.showPause()}showPause(){let e=this.game,t={user:null,hidden:`pausedHidden`,audio:`pausedAudio`,stall:`pausedStall`}[this.pauseReason];this.setModal($(`div`,{class:`veil center`},$(`div`,{class:`sheet`,"data-ui":!0},$(`div`,{class:`kicker`},this.ready?.level.name[this.lang]??``),$(`h3`,{},this.t(`paused`)),t?$(`p`,{},this.t(t)):null,$(`div`,{class:`stack`},this.button(this.t(`resume`),()=>{this.setModal(null),e.resume()},`btn primary`,{id:`resume`}),this.button(this.t(`restart`),()=>{this.setModal(null),!e.begin(0)&&e.sm.state===`paused`&&this.showPause()}),$(`div`,{class:`row`},this.button(this.t(`settings`),()=>this.showSettings(()=>this.showPause())),this.button(this.t(`exit`),()=>e.exitToTitle(),`btn`,{id:`pause-exit`}))))))}onResult(e){this.hud?.remove(),this.hud=null,this.hudEls=null,e.cleared?this.showClear(e):this.showFail(e)}tendencyRow(e){let t=e.tendencyMs;if(t===null||Math.abs(t)<30)return null;let n=Math.round(Math.abs(t)),r=$(`div`,{class:`tend`},$(`span`,{},this.t(t>0?`tendLate`:`tendEarly`,{ms:n}))),i=this.button(this.t(`tendFix`),()=>{let e=this.game.save.settings;e.inputOffsetMs=Math.max(-200,Math.min(200,Math.round(e.inputOffsetMs+t))),this.game.persist(),r.replaceChildren($(`span`,{},this.t(`tendFixed`,{ms:n})))},`btn small`,{id:`tend-fix`});return r.append(i),r}showFail(e){let t=this.game,n=e.cause===`obstacle`?this.t(`failObstacle`):this.t(`failEdge`),r=e.analysis;if(r&&e.cause===`edge`){let e=r.turnIndex+1,t=Math.round(Math.abs(r.deltaMs));r.kind===`missed`&&(n+=` · ${this.t(`failMissed`,{n:e,ms:t})}`),r.kind===`early`&&(n+=` · ${this.t(`failEarly`,{n:e,ms:t})}`),r.kind===`late`&&(n+=` · ${this.t(`failLate`,{n:e,ms:t})}`),r.kind===`extra`&&(n+=` · ${this.t(`failExtra`)}`)}let i=t.save.levels[e.level.id];this.setModal($(`div`,{class:`veil`},$(`div`,{class:`sheet`,"data-ui":!0,id:`fail-panel`},$(`div`,{class:`kicker`},e.practice?this.t(`practiceMode`):e.level.name[this.lang]),$(`h3`,{},this.t(`failTitle`)),$(`div`,{class:`bigpct`},`${e.score.progressPct.toFixed(1)}%`,$(`small`,{},this.t(`progress`))),$(`p`,{},n),e.records.newBestProgress?$(`div`,{class:`badges`},$(`span`,{class:`badge`},this.t(`newRecord`))):null,this.tendencyRow(e),!e.practice&&i?$(`p`,{},`${this.t(`best`)} ${Math.floor(i.bestProgress*100)}% · ${this.t(`score`)} ${e.score.total} · ${this.t(`crystals`)} ${e.pickups}/${e.pickupsTotal}`):null,$(`div`,{class:`stack`},this.button(this.t(`retry`),()=>{t.begin(0)&&this.setModal(null)},`btn primary`,{id:`retry`}),$(`div`,{class:`row`},this.button(this.t(`practiceThis`),()=>{t.setPractice(!0),t.begin(e.phraseIndex)&&this.setModal(null)}),this.button(this.t(`exit`),()=>t.exitToTitle()))))))}showClear(e){let t=this.game,n=y4.find(t=>t.order===e.level.order+1&&t.finished),r=e.score.counts,i=e.assisted?this.t(`clearAssisted`):e.practice?this.t(`clearPractice`):e.level.name[this.lang],a=$(`div`,{class:`badges`});e.records.firstClear&&a.append($(`span`,{class:`badge`},this.t(`firstClear`))),e.records.newBestScore&&a.append($(`span`,{class:`badge`},this.t(`newRecord`))),this.setModal($(`div`,{class:`veil`},$(`div`,{class:`sheet`,"data-ui":!0,id:`clear-panel`},$(`div`,{class:`kicker`},i),$(`h3`,{},this.t(`clearTitle`)),a,$(`div`,{class:`scorelist`},$(`span`,{},this.t(`scoreProgress`),$(`small`,{},`${e.score.progressPct.toFixed(0)}%`)),$(`b`,{},String(e.score.progress)),$(`span`,{},this.t(`scoreCrystals`),$(`small`,{},`${e.pickups}/${e.pickupsTotal}`)),$(`b`,{},String(e.score.pickups)),$(`span`,{},this.t(`scoreTiming`),$(`small`,{},`${this.t(`timingDetail`,{p:r.perfect,g:r.good,o:r.ok})}${e.bestStreak>=5?` · `+this.t(`bestStreak`,{n:e.bestStreak}):``}`)),$(`b`,{},String(e.score.timing)),$(`span`,{class:`total`},this.t(`scoreTotal`)),$(`b`,{class:`total`},String(e.score.total))),this.tendencyRow(e),$(`div`,{class:`stack`},n?this.button(`${this.t(`nextWorld`)} · ${n.name[this.lang]}`,()=>{t.exitToTitle(),t.selectLevel(n.id,!1)},`btn primary`):null,$(`div`,{class:`row`},this.button(this.t(`replay`),()=>{t.begin(0)&&this.setModal(null)},n?`btn`:`btn primary`,{id:`replay`}),this.button(this.t(`exit`),()=>t.exitToTitle()))))))}onEnergyEmpty(){let e=this.game,t=this.modal;this.modal=null;let n=()=>{this.setModal(null),t&&e.sm.state!==`ready`&&(this.modal=t,this.root.append(t))};t?.remove(),this.setModal($(`div`,{class:`veil center`},$(`div`,{class:`sheet`,"data-ui":!0},$(`h3`,{},this.t(`energyEmptyTitle`)),$(`p`,{},`${this.t(`energyEmptyBody`)} (${b6(e.energy.nextMs)})`),$(`div`,{class:`stack`},this.button(this.t(`goPractice`),()=>{e.setPractice(!0),this.setModal(null),e.sm.state===`ready`?this.showReady():e.begin(0)},`btn primary`),this.button(this.t(`enableFree`),()=>{e.save.settings.freePlay=!0,e.persist(),n(),e.sm.state===`ready`&&this.showReady()}),this.button(this.t(`close`),n)))))}onError(e,t){let n=e===`webgl`?`errWebgl`:e===`audio`?`errAudio`:`errLoad`;this.hud?.remove(),this.setModal(null),this.setScreen($(`div`,{class:`veil solid`,"data-ui":!0},$(`div`,{class:`sheet`},$(`h3`,{},`⚠`),$(`p`,{},this.t(n)),$(`p`,{style:`opacity:.5;font-size:11px;word-break:break-all`},t.slice(0,200)),$(`div`,{class:`stack`},this.button(this.t(`reload`),()=>{e===`webgl`?location.reload():this.game.exitToTitle()},`btn primary`)))))}onToast(e){let t=this.t(e);t&&this.toast(t)}toast(e){let t=$(`div`,{class:`toast`},e);this.root.append(t),window.setTimeout(()=>t.remove(),1900)}ensureDebug(){this.debugEl||(this.debugEl=$(`pre`,{class:`debug`}),this.root.append(this.debugEl))}onDebug(e){this.game.dev.overlay?(this.ensureDebug(),this.debugEl&&(this.debugEl.textContent=e)):(this.debugEl?.remove(),this.debugEl=null)}onSaveChanged(){}onKey(e){let t=this.game;if(t&&((e.key===`Escape`||e.key===`p`||e.key===`P`)&&(t.sm.state===`playing`||t.sm.state===`countdown`?t.pause(`user`):t.sm.state===`paused`&&e.key===`Escape`&&(this.setModal(null),t.resume())),(e.key===`Enter`||e.code===`Space`)&&!(e.target instanceof HTMLButtonElement)&&!(e.target instanceof HTMLInputElement))){let n=(this.modal??this.screen)?.querySelector(`#begin, #retry, #replay, #resume`);n&&t.sm.state!==`playing`&&t.sm.state!==`countdown`&&(e.preventDefault(),n.click())}}showSettings(e){let t=this.game,n=t.save.settings,r=()=>{t.persist(),this.setModal(null),e?e():t.sm.state===`title`?this.showTitle():t.sm.state===`ready`&&this.showReady()},i=()=>{t.applySettings(),document.body.classList.toggle(`reduced`,n.reducedMotion),t.persist()},a=(e,t,n)=>$(`div`,{class:`set-row`},$(`label`,{},this.t(e)),$(`input`,{type:`range`,min:0,max:1,step:.05,value:t(),"data-ui":!0,"aria-label":this.t(e),oninput:e=>{n(Number(e.target.value)),i()}})),o=(e,t,n,r=``)=>{let a=$(`button`,{class:`switch${t()?` on`:``}`,"data-ui":!0,role:`switch`,"aria-checked":t(),"aria-label":this.t(e)});return a.addEventListener(`click`,()=>{n(!t()),a.classList.toggle(`on`,t()),a.setAttribute(`aria-checked`,String(t())),i()}),$(`div`,{class:`set-row ${r}`},$(`label`,{},this.t(e)),a)},s=(e,t,n,r)=>{let a=$(`div`,{class:`seg`}),o=()=>{a.replaceChildren(...t.map(([e,t])=>$(`button`,{class:n()===e?`on`:``,"data-ui":!0,onclick:()=>{r(e),i(),o()}},t in{}?t:this.maybeT(t))))};return o(),$(`div`,{class:`set-row`},$(`label`,{},this.t(e)),a)},c=(e,t,n,r=5)=>{let a=$(`b`,{},`${t()} ms`),o=e=>{n(t()+e),a.textContent=`${t()} ms`,i()};return $(`div`,{class:`set-row`},$(`label`,{},this.t(e)),$(`span`,{class:`stepper`},$(`button`,{"data-ui":!0,"aria-label":`-`,onclick:()=>o(-r)},`−`),a,$(`button`,{"data-ui":!0,"aria-label":`+`,onclick:()=>o(r)},`+`)))},l=(e,t,n)=>Math.max(t,Math.min(n,e)),u=!1,d=this.button(this.t(`resetSave`),()=>{if(!u){u=!0,d.textContent=this.t(`resetConfirm`);return}let r=i4(Date.now());r.settings.lang=n.lang,t.save.levels=r.levels,t.save.energy=r.energy,Object.assign(t.save.settings,r.settings,{lang:n.lang}),i(),this.showSettings(e)},`btn danger`),f=$(`div`,{class:`sheet`,"data-ui":!0,id:`settings`},$(`h3`,{},this.t(`settings`)),s(`language`,[[`zh`,`中文`],[`en`,`English`]],()=>n.lang,r=>{n.lang=r,document.documentElement.lang=r===`zh`?`zh-CN`:`en`,t.persist(),this.showSettings(e)}),a(`music`,()=>n.musicVolume,e=>n.musicVolume=e),a(`sfx`,()=>n.sfxVolume,e=>n.sfxVolume=e),o(`mute`,()=>n.muted,e=>n.muted=e),s(`bloom`,[[`off`,`off`],[`low`,`low`],[`high`,`high`]],()=>n.bloom,e=>n.bloom=e),s(`quality`,[[`auto`,`auto`],[`low`,`low`],[`medium`,`medium`],[`high`,`high`]],()=>n.quality,e=>n.quality=e),o(`reducedMotion`,()=>n.reducedMotion,e=>n.reducedMotion=e),o(`routePreview`,()=>n.routePreview,e=>n.routePreview=e),o(`showJudge`,()=>n.showJudge,e=>n.showJudge=e),s(`melody`,[[`tap`,`melodyTap`],[`track`,`melodyTrack`]],()=>n.melody,e=>n.melody=e),$(`p`,{class:`fine`},this.t(`melodyNote`)),o(`freePlay`,()=>n.freePlay,e=>n.freePlay=e),$(`div`,{class:`set-title`},this.t(`calibration`)),$(`div`,{class:`stack`,style:`margin-top:8px`},this.button(this.t(`calibrate`),()=>this.showCalibration(()=>this.showSettings(e)))),c(`audioOffset`,()=>n.audioOffsetMs,e=>n.audioOffsetMs=l(e,-300,500)),c(`inputOffset`,()=>n.inputOffsetMs,e=>n.inputOffsetMs=l(e,-200,200)),c(`visualOffset`,()=>n.visualOffsetMs,e=>n.visualOffsetMs=l(e,-100,100)),$(`div`,{class:`stack`,style:`margin-top:8px`},this.button(this.t(`resetOffsets`),()=>{n.audioOffsetMs=0,n.inputOffsetMs=0,n.visualOffsetMs=0,i(),this.showSettings(e)})),t.dev.enabled?$(`div`,{class:`set-title`},this.t(`devTools`)):null,t.dev.enabled?o(`devAuto`,()=>t.dev.autoplay,e=>t.dev.autoplay=e):null,t.dev.enabled?o(`devClick`,()=>t.dev.clickTrack,e=>t.dev.clickTrack=e):null,t.dev.enabled?o(`devOverlay`,()=>t.dev.overlay,e=>t.dev.overlay=e):null,$(`div`,{class:`stack`},this.button(this.t(`close`),r,`btn primary`),d));this.setModal($(`div`,{class:`veil center`},f))}maybeT(e){return[`off`,`low`,`high`,`medium`,`auto`,`melodyTap`,`melodyTrack`].includes(e)?this.t(e):e}showCalibration(e){let t=this.game,n=$(`div`,{class:`caldots`});for(let e=0;e<12;e++)n.append($(`i`));let r=$(`p`,{},this.t(`calIntro`)),i=$(`button`,{class:`calpad`,"data-ui":!0},this.t(`calTap`)),a=this.button(this.t(`apply`),()=>{},`btn primary`,{disabled:!0}),o=this.button(this.t(`calibrate`),()=>void p(),`btn`),s=[],c=[],l=0,u=null,d=new rv,f=()=>cancelAnimationFrame(l),p=async()=>{if(t.stopPreview(),!await t.engine.unlock())return;let e=t.engine.ensure();f(),d.reset(),c=[],u=null,a.disabled=!0;let i=e.currentTime+.8;s=Array.from({length:12},(e,t)=>i+t*.6),s.forEach((e,n)=>t.sfx.click(e,n%4==0)),n.dataset.t0=i.toFixed(4),n.dataset.interval=`0.6`,r.textContent=this.t(`calIntro`);let o=()=>{d.update(performance.now()/1e3,e.currentTime);let i=e.currentTime-t.engine.reportedLatency;if(n.querySelectorAll(`i`).forEach((e,t)=>e.classList.toggle(`on`,i>=s[t])),e.currentTime<s[11]+.8)l=requestAnimationFrame(o);else{let e=function(e){let t=e.filter(e=>Number.isFinite(e)&&Math.abs(e)<400);if(t.length<4)return null;let n=[...t].sort((e,t)=>e-t),r=n.length>>1,i=n.length%2?n[r]:(n[r-1]+n[r])/2,a=n.map(e=>Math.abs(e-i)).sort((e,t)=>e-t);return{offsetMs:Math.round(i),spreadMs:Math.round(a[a.length>>1]),used:t.length}}(c);e?(u=Math.round(e.offsetMs-t.engine.reportedLatency*1e3),r.textContent=`${this.t(`calResult`,{ms:e.offsetMs,sp:e.spreadMs,n:e.used})} → ${this.t(`audioOffset`)} ${u} ms`,a.disabled=!1):r.textContent=this.t(`calTooFew`)}};l=requestAnimationFrame(o)},m=e=>{if(e.preventDefault(),!s.length)return;let t=e.timeStamp>0&&e.timeStamp<=performance.now()+1?e.timeStamp:performance.now(),n=d.toAudio(t/1e3),r=1/0;for(let e of s.slice(2))Math.abs(n-e)<Math.abs(r)&&(r=n-e);Math.abs(r)<.3&&c.push(r*1e3),i.classList.remove(`hit`),i.offsetWidth,i.classList.add(`hit`)};i.addEventListener(`pointerdown`,m);let h=e=>{e.code===`Space`&&!e.repeat&&m(e)};window.addEventListener(`keydown`,h),a.addEventListener(`click`,()=>{u!==null&&(t.save.settings.audioOffsetMs=Math.max(-300,Math.min(500,u)),t.applySettings(),t.persist(),this.setModal(null),e())}),this.setModal($(`div`,{class:`veil center`},$(`div`,{class:`sheet`,"data-ui":!0,id:`calibration`},$(`h3`,{},this.t(`calibration`)),r,n,i,$(`div`,{class:`stack`},o,a,this.button(this.t(`back`),()=>{this.setModal(null),e()}))))),this.calibrating=()=>{f(),window.removeEventListener(`keydown`,h)}}},S6=document.getElementById(`stage`),C6=new x6(document.getElementById(`ui`)),w6=new d6(S6,C6);C6.attach(w6),document.addEventListener(`touchmove`,e=>{document.body.classList.contains(`playing`)&&e.preventDefault()},{passive:!1}),document.addEventListener(`contextmenu`,e=>{document.body.classList.contains(`playing`)&&e.preventDefault()}),document.addEventListener(`gesturestart`,e=>e.preventDefault()),window.__atlas=w6;export{to as $,Q as A,fu as B,T0 as C,_0 as D,w0 as E,io as F,_d as G,mc as H,ho as I,yd as J,Y as K,fl as L,T1 as M,r0 as N,d0 as O,ns as P,es as Q,uu as R,y0 as S,l as St,S0 as T,mu as U,du as V,gi as W,ln as X,yt as Y,q as Z,r2 as _,U as _t,e6 as a,il as at,ov as b,f as bt,T4 as c,p as ct,u2 as d,hu as dt,ef as et,l2 as f,md as ft,t2 as g,wd as gt,n2 as h,Ts as ht,n6 as i,ll as it,i0 as j,C0 as k,y4 as l,vt as lt,i2 as m,fc as mt,g6 as n,cu as nt,t6 as o,ir as ot,c2 as p,Cd as pt,dl as q,_6 as r,xd as rt,r6 as s,P as st,h6 as t,bd as tt,m2 as u,ls as ut,ay as v,K as vt,E0 as w,b0 as x,e as xt,wy as y,t as yt,J as z};