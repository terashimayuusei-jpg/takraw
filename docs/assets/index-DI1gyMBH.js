(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const i of document.querySelectorAll('link[rel="modulepreload"]'))n(i);new MutationObserver(i=>{for(const r of i)if(r.type==="childList")for(const a of r.addedNodes)a.tagName==="LINK"&&a.rel==="modulepreload"&&n(a)}).observe(document,{childList:!0,subtree:!0});function e(i){const r={};return i.integrity&&(r.integrity=i.integrity),i.referrerPolicy&&(r.referrerPolicy=i.referrerPolicy),i.crossOrigin==="use-credentials"?r.credentials="include":i.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function n(i){if(i.ep)return;i.ep=!0;const r=e(i);fetch(i.href,r)}})();/**
 * @license
 * Copyright 2010-2024 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const ja="170",Lc=0,Mo=1,kc=2,Bl=1,zl=2,zn=3,ai=0,je=1,De=2,si=0,Ki=1,Ji=2,To=3,Eo=4,Dc=5,xi=100,Uc=101,Nc=102,Oc=103,Fc=104,Bc=200,zc=201,Hc=202,Vc=203,aa=204,oa=205,Gc=206,Wc=207,Xc=208,$c=209,qc=210,jc=211,Yc=212,Kc=213,Jc=214,la=0,ca=1,ha=2,ns=3,da=4,ua=5,pa=6,fa=7,Hl=0,Zc=1,Qc=2,ri=0,th=1,eh=2,nh=3,Vl=4,ih=5,sh=6,rh=7,Gl=300,is=301,ss=302,ma=303,ga=304,yr=306,vn=1e3,yi=1001,_a=1002,nn=1003,ah=1004,Us=1005,An=1006,wr=1007,Si=1008,Xn=1009,Wl=1010,Xl=1011,Rs=1012,Ya=1013,Mi=1014,wn=1015,Ps=1016,Ka=1017,Ja=1018,rs=1020,$l=35902,ql=1021,jl=1022,yn=1023,Yl=1024,Kl=1025,Zi=1026,as=1027,Za=1028,Qa=1029,Jl=1030,to=1031,eo=1033,ar=33776,or=33777,lr=33778,cr=33779,xa=35840,va=35841,ya=35842,Sa=35843,ba=36196,Ma=37492,Ta=37496,Ea=37808,Aa=37809,wa=37810,Ra=37811,Ca=37812,Pa=37813,Ia=37814,La=37815,ka=37816,Da=37817,Ua=37818,Na=37819,Oa=37820,Fa=37821,hr=36492,Ba=36494,za=36495,Zl=36283,Ha=36284,Va=36285,Ga=36286,oh=2200,lh=2201,ch=2202,pr=2300,Wa=2301,Rr=2302,qi=2400,ji=2401,fr=2402,no=2500,hh=2501,dh=3200,uh=3201,Ql=0,ph=1,ni="",He="srgb",cs="srgb-linear",Sr="linear",le="srgb",Ci=7680,Ao=519,fh=512,mh=513,gh=514,tc=515,_h=516,xh=517,vh=518,yh=519,wo=35044,Ro="300 es",Gn=2e3,mr=2001;class Ei{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){if(this._listeners===void 0)return!1;const n=this._listeners;return n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){if(this._listeners===void 0)return;const i=this._listeners[t];if(i!==void 0){const r=i.indexOf(e);r!==-1&&i.splice(r,1)}}dispatchEvent(t){if(this._listeners===void 0)return;const n=this._listeners[t.type];if(n!==void 0){t.target=this;const i=n.slice(0);for(let r=0,a=i.length;r<a;r++)i[r].call(this,t);t.target=null}}}const Fe=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];let Co=1234567;const Es=Math.PI/180,os=180/Math.PI;function Ai(){const s=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Fe[s&255]+Fe[s>>8&255]+Fe[s>>16&255]+Fe[s>>24&255]+"-"+Fe[t&255]+Fe[t>>8&255]+"-"+Fe[t>>16&15|64]+Fe[t>>24&255]+"-"+Fe[e&63|128]+Fe[e>>8&255]+"-"+Fe[e>>16&255]+Fe[e>>24&255]+Fe[n&255]+Fe[n>>8&255]+Fe[n>>16&255]+Fe[n>>24&255]).toLowerCase()}function qe(s,t,e){return Math.max(t,Math.min(e,s))}function io(s,t){return(s%t+t)%t}function Sh(s,t,e,n,i){return n+(s-t)*(i-n)/(e-t)}function bh(s,t,e){return s!==t?(e-s)/(t-s):0}function As(s,t,e){return(1-e)*s+e*t}function Mh(s,t,e,n){return As(s,t,1-Math.exp(-e*n))}function Th(s,t=1){return t-Math.abs(io(s,t*2)-t)}function Eh(s,t,e){return s<=t?0:s>=e?1:(s=(s-t)/(e-t),s*s*(3-2*s))}function Ah(s,t,e){return s<=t?0:s>=e?1:(s=(s-t)/(e-t),s*s*s*(s*(s*6-15)+10))}function wh(s,t){return s+Math.floor(Math.random()*(t-s+1))}function Rh(s,t){return s+Math.random()*(t-s)}function Ch(s){return s*(.5-Math.random())}function Ph(s){s!==void 0&&(Co=s);let t=Co+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function Ih(s){return s*Es}function Lh(s){return s*os}function kh(s){return(s&s-1)===0&&s!==0}function Dh(s){return Math.pow(2,Math.ceil(Math.log(s)/Math.LN2))}function Uh(s){return Math.pow(2,Math.floor(Math.log(s)/Math.LN2))}function Nh(s,t,e,n,i){const r=Math.cos,a=Math.sin,o=r(e/2),l=a(e/2),c=r((t+n)/2),h=a((t+n)/2),u=r((t-n)/2),d=a((t-n)/2),p=r((n-t)/2),m=a((n-t)/2);switch(i){case"XYX":s.set(o*h,l*u,l*d,o*c);break;case"YZY":s.set(l*d,o*h,l*u,o*c);break;case"ZXZ":s.set(l*u,l*d,o*h,o*c);break;case"XZX":s.set(o*h,l*m,l*p,o*c);break;case"YXY":s.set(l*p,o*h,l*m,o*c);break;case"ZYZ":s.set(l*m,l*p,o*h,o*c);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+i)}}function $i(s,t){switch(t.constructor){case Float32Array:return s;case Uint32Array:return s/4294967295;case Uint16Array:return s/65535;case Uint8Array:return s/255;case Int32Array:return Math.max(s/2147483647,-1);case Int16Array:return Math.max(s/32767,-1);case Int8Array:return Math.max(s/127,-1);default:throw new Error("Invalid component type.")}}function Ge(s,t){switch(t.constructor){case Float32Array:return s;case Uint32Array:return Math.round(s*4294967295);case Uint16Array:return Math.round(s*65535);case Uint8Array:return Math.round(s*255);case Int32Array:return Math.round(s*2147483647);case Int16Array:return Math.round(s*32767);case Int8Array:return Math.round(s*127);default:throw new Error("Invalid component type.")}}const H={DEG2RAD:Es,RAD2DEG:os,generateUUID:Ai,clamp:qe,euclideanModulo:io,mapLinear:Sh,inverseLerp:bh,lerp:As,damp:Mh,pingpong:Th,smoothstep:Eh,smootherstep:Ah,randInt:wh,randFloat:Rh,randFloatSpread:Ch,seededRandom:Ph,degToRad:Ih,radToDeg:Lh,isPowerOfTwo:kh,ceilPowerOfTwo:Dh,floorPowerOfTwo:Uh,setQuaternionFromProperEuler:Nh,normalize:Ge,denormalize:$i};class Zt{constructor(t=0,e=0){Zt.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){const e=this.x,n=this.y,i=t.elements;return this.x=i[0]*e+i[3]*n+i[6],this.y=i[1]*e+i[4]*n+i[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(qe(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){const n=Math.cos(e),i=Math.sin(e),r=this.x-t.x,a=this.y-t.y;return this.x=r*n-a*i+t.x,this.y=r*i+a*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class Ut{constructor(t,e,n,i,r,a,o,l,c){Ut.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,i,r,a,o,l,c)}set(t,e,n,i,r,a,o,l,c){const h=this.elements;return h[0]=t,h[1]=i,h[2]=o,h[3]=e,h[4]=r,h[5]=l,h[6]=n,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){const e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,i=e.elements,r=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],h=n[4],u=n[7],d=n[2],p=n[5],m=n[8],_=i[0],g=i[3],f=i[6],y=i[1],v=i[4],x=i[7],w=i[2],E=i[5],R=i[8];return r[0]=a*_+o*y+l*w,r[3]=a*g+o*v+l*E,r[6]=a*f+o*x+l*R,r[1]=c*_+h*y+u*w,r[4]=c*g+h*v+u*E,r[7]=c*f+h*x+u*R,r[2]=d*_+p*y+m*w,r[5]=d*g+p*v+m*E,r[8]=d*f+p*x+m*R,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8];return e*a*h-e*o*c-n*r*h+n*o*l+i*r*c-i*a*l}invert(){const t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],u=h*a-o*c,d=o*l-h*r,p=c*r-a*l,m=e*u+n*d+i*p;if(m===0)return this.set(0,0,0,0,0,0,0,0,0);const _=1/m;return t[0]=u*_,t[1]=(i*c-h*n)*_,t[2]=(o*n-i*a)*_,t[3]=d*_,t[4]=(h*e-i*l)*_,t[5]=(i*r-o*e)*_,t[6]=p*_,t[7]=(n*l-c*e)*_,t[8]=(a*e-n*r)*_,this}transpose(){let t;const e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){const e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,i,r,a,o){const l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*a+c*o)+a+t,-i*c,i*l,-i*(-c*a+l*o)+o+e,0,0,1),this}scale(t,e){return this.premultiply(Cr.makeScale(t,e)),this}rotate(t){return this.premultiply(Cr.makeRotation(-t)),this}translate(t,e){return this.premultiply(Cr.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){const e=this.elements,n=t.elements;for(let i=0;i<9;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}}const Cr=new Ut;function ec(s){for(let t=s.length-1;t>=0;--t)if(s[t]>=65535)return!0;return!1}function gr(s){return document.createElementNS("http://www.w3.org/1999/xhtml",s)}function Oh(){const s=gr("canvas");return s.style.display="block",s}const Po={};function Ms(s){s in Po||(Po[s]=!0,console.warn(s))}function Fh(s,t,e){return new Promise(function(n,i){function r(){switch(s.clientWaitSync(t,s.SYNC_FLUSH_COMMANDS_BIT,0)){case s.WAIT_FAILED:i();break;case s.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}function Bh(s){const t=s.elements;t[2]=.5*t[2]+.5*t[3],t[6]=.5*t[6]+.5*t[7],t[10]=.5*t[10]+.5*t[11],t[14]=.5*t[14]+.5*t[15]}function zh(s){const t=s.elements;t[11]===-1?(t[10]=-t[10]-1,t[14]=-t[14]):(t[10]=-t[10],t[14]=-t[14]+1)}const Kt={enabled:!0,workingColorSpace:cs,spaces:{},convert:function(s,t,e){return this.enabled===!1||t===e||!t||!e||(this.spaces[t].transfer===le&&(s.r=Wn(s.r),s.g=Wn(s.g),s.b=Wn(s.b)),this.spaces[t].primaries!==this.spaces[e].primaries&&(s.applyMatrix3(this.spaces[t].toXYZ),s.applyMatrix3(this.spaces[e].fromXYZ)),this.spaces[e].transfer===le&&(s.r=Qi(s.r),s.g=Qi(s.g),s.b=Qi(s.b))),s},fromWorkingColorSpace:function(s,t){return this.convert(s,this.workingColorSpace,t)},toWorkingColorSpace:function(s,t){return this.convert(s,t,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===ni?Sr:this.spaces[s].transfer},getLuminanceCoefficients:function(s,t=this.workingColorSpace){return s.fromArray(this.spaces[t].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,t,e){return s.copy(this.spaces[t].toXYZ).multiply(this.spaces[e].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}};function Wn(s){return s<.04045?s*.0773993808:Math.pow(s*.9478672986+.0521327014,2.4)}function Qi(s){return s<.0031308?s*12.92:1.055*Math.pow(s,.41666)-.055}const Io=[.64,.33,.3,.6,.15,.06],Lo=[.2126,.7152,.0722],ko=[.3127,.329],Do=new Ut().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Uo=new Ut().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);Kt.define({[cs]:{primaries:Io,whitePoint:ko,transfer:Sr,toXYZ:Do,fromXYZ:Uo,luminanceCoefficients:Lo,workingColorSpaceConfig:{unpackColorSpace:He},outputColorSpaceConfig:{drawingBufferColorSpace:He}},[He]:{primaries:Io,whitePoint:ko,transfer:le,toXYZ:Do,fromXYZ:Uo,luminanceCoefficients:Lo,outputColorSpaceConfig:{drawingBufferColorSpace:He}}});let Pi;class Hh{static getDataURL(t){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let e;if(t instanceof HTMLCanvasElement)e=t;else{Pi===void 0&&(Pi=gr("canvas")),Pi.width=t.width,Pi.height=t.height;const n=Pi.getContext("2d");t instanceof ImageData?n.putImageData(t,0,0):n.drawImage(t,0,0,t.width,t.height),e=Pi}return e.width>2048||e.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",t),e.toDataURL("image/jpeg",.6)):e.toDataURL("image/png")}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){const e=gr("canvas");e.width=t.width,e.height=t.height;const n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);const i=n.getImageData(0,0,t.width,t.height),r=i.data;for(let a=0;a<r.length;a++)r[a]=Wn(r[a]/255)*255;return n.putImageData(i,0,0),e}else if(t.data){const e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(Wn(e[n]/255)*255):e[n]=Wn(e[n]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}}let Vh=0;class nc{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Vh++}),this.uuid=Ai(),this.data=t,this.dataReady=!0,this.version=0}set needsUpdate(t){t===!0&&this.version++}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];const n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let r;if(Array.isArray(i)){r=[];for(let a=0,o=i.length;a<o;a++)i[a].isDataTexture?r.push(Pr(i[a].image)):r.push(Pr(i[a]))}else r=Pr(i);n.url=r}return e||(t.images[this.uuid]=n),n}}function Pr(s){return typeof HTMLImageElement<"u"&&s instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&s instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&s instanceof ImageBitmap?Hh.getDataURL(s):s.data?{data:Array.from(s.data),width:s.width,height:s.height,type:s.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let Gh=0;class Ve extends Ei{constructor(t=Ve.DEFAULT_IMAGE,e=Ve.DEFAULT_MAPPING,n=yi,i=yi,r=An,a=Si,o=yn,l=Xn,c=Ve.DEFAULT_ANISOTROPY,h=ni){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Gh++}),this.uuid=Ai(),this.name="",this.source=new nc(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new Zt(0,0),this.repeat=new Zt(1,1),this.center=new Zt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Ut,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];const n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Gl)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case vn:t.x=t.x-Math.floor(t.x);break;case yi:t.x=t.x<0?0:1;break;case _a:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case vn:t.y=t.y-Math.floor(t.y);break;case yi:t.y=t.y<0?0:1;break;case _a:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}}Ve.DEFAULT_IMAGE=null;Ve.DEFAULT_MAPPING=Gl;Ve.DEFAULT_ANISOTROPY=1;class Me{constructor(t=0,e=0,n=0,i=1){Me.prototype.isVector4=!0,this.x=t,this.y=e,this.z=n,this.w=i}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,i){return this.x=t,this.y=e,this.z=n,this.w=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){const e=this.x,n=this.y,i=this.z,r=this.w,a=t.elements;return this.x=a[0]*e+a[4]*n+a[8]*i+a[12]*r,this.y=a[1]*e+a[5]*n+a[9]*i+a[13]*r,this.z=a[2]*e+a[6]*n+a[10]*i+a[14]*r,this.w=a[3]*e+a[7]*n+a[11]*i+a[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);const e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,i,r;const l=t.elements,c=l[0],h=l[4],u=l[8],d=l[1],p=l[5],m=l[9],_=l[2],g=l[6],f=l[10];if(Math.abs(h-d)<.01&&Math.abs(u-_)<.01&&Math.abs(m-g)<.01){if(Math.abs(h+d)<.1&&Math.abs(u+_)<.1&&Math.abs(m+g)<.1&&Math.abs(c+p+f-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;const v=(c+1)/2,x=(p+1)/2,w=(f+1)/2,E=(h+d)/4,R=(u+_)/4,C=(m+g)/4;return v>x&&v>w?v<.01?(n=0,i=.707106781,r=.707106781):(n=Math.sqrt(v),i=E/n,r=R/n):x>w?x<.01?(n=.707106781,i=0,r=.707106781):(i=Math.sqrt(x),n=E/i,r=C/i):w<.01?(n=.707106781,i=.707106781,r=0):(r=Math.sqrt(w),n=R/r,i=C/r),this.set(n,i,r,e),this}let y=Math.sqrt((g-m)*(g-m)+(u-_)*(u-_)+(d-h)*(d-h));return Math.abs(y)<.001&&(y=1),this.x=(g-m)/y,this.y=(u-_)/y,this.z=(d-h)/y,this.w=Math.acos((c+p+f-1)/2),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this.w=Math.max(t.w,Math.min(e.w,this.w)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this.w=Math.max(t,Math.min(e,this.w)),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class Wh extends Ei{constructor(t=1,e=1,n={}){super(),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=1,this.scissor=new Me(0,0,t,e),this.scissorTest=!1,this.viewport=new Me(0,0,t,e);const i={width:t,height:e,depth:1};n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:An,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},n);const r=new Ve(i,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace);r.flipY=!1,r.generateMipmaps=n.generateMipmaps,r.internalFormat=n.internalFormat,this.textures=[];const a=n.count;for(let o=0;o<a;o++)this.textures[o]=r.clone(),this.textures[o].isRenderTargetTexture=!0;this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.depthTexture=n.depthTexture,this.samples=n.samples}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let i=0,r=this.textures.length;i<r;i++)this.textures[i].image.width=t,this.textures[i].image.height=e,this.textures[i].image.depth=n;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let n=0,i=t.textures.length;n<i;n++)this.textures[n]=t.textures[n].clone(),this.textures[n].isRenderTargetTexture=!0;const e=Object.assign({},t.texture.image);return this.texture.source=new nc(e),this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class Ti extends Wh{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}}class ic extends Ve{constructor(t=null,e=1,n=1,i=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=nn,this.minFilter=nn,this.wrapR=yi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}}class Xh extends Ve{constructor(t=null,e=1,n=1,i=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=nn,this.minFilter=nn,this.wrapR=yi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Rn{constructor(t=0,e=0,n=0,i=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=i}static slerpFlat(t,e,n,i,r,a,o){let l=n[i+0],c=n[i+1],h=n[i+2],u=n[i+3];const d=r[a+0],p=r[a+1],m=r[a+2],_=r[a+3];if(o===0){t[e+0]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u;return}if(o===1){t[e+0]=d,t[e+1]=p,t[e+2]=m,t[e+3]=_;return}if(u!==_||l!==d||c!==p||h!==m){let g=1-o;const f=l*d+c*p+h*m+u*_,y=f>=0?1:-1,v=1-f*f;if(v>Number.EPSILON){const w=Math.sqrt(v),E=Math.atan2(w,f*y);g=Math.sin(g*E)/w,o=Math.sin(o*E)/w}const x=o*y;if(l=l*g+d*x,c=c*g+p*x,h=h*g+m*x,u=u*g+_*x,g===1-o){const w=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=w,c*=w,h*=w,u*=w}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u}static multiplyQuaternionsFlat(t,e,n,i,r,a){const o=n[i],l=n[i+1],c=n[i+2],h=n[i+3],u=r[a],d=r[a+1],p=r[a+2],m=r[a+3];return t[e]=o*m+h*u+l*p-c*d,t[e+1]=l*m+h*d+c*u-o*p,t[e+2]=c*m+h*p+o*d-l*u,t[e+3]=h*m-o*u-l*d-c*p,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,i){return this._x=t,this._y=e,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){const n=t._x,i=t._y,r=t._z,a=t._order,o=Math.cos,l=Math.sin,c=o(n/2),h=o(i/2),u=o(r/2),d=l(n/2),p=l(i/2),m=l(r/2);switch(a){case"XYZ":this._x=d*h*u+c*p*m,this._y=c*p*u-d*h*m,this._z=c*h*m+d*p*u,this._w=c*h*u-d*p*m;break;case"YXZ":this._x=d*h*u+c*p*m,this._y=c*p*u-d*h*m,this._z=c*h*m-d*p*u,this._w=c*h*u+d*p*m;break;case"ZXY":this._x=d*h*u-c*p*m,this._y=c*p*u+d*h*m,this._z=c*h*m+d*p*u,this._w=c*h*u-d*p*m;break;case"ZYX":this._x=d*h*u-c*p*m,this._y=c*p*u+d*h*m,this._z=c*h*m-d*p*u,this._w=c*h*u+d*p*m;break;case"YZX":this._x=d*h*u+c*p*m,this._y=c*p*u+d*h*m,this._z=c*h*m-d*p*u,this._w=c*h*u-d*p*m;break;case"XZY":this._x=d*h*u-c*p*m,this._y=c*p*u-d*h*m,this._z=c*h*m+d*p*u,this._w=c*h*u+d*p*m;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){const n=e/2,i=Math.sin(n);return this._x=t.x*i,this._y=t.y*i,this._z=t.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){const e=t.elements,n=e[0],i=e[4],r=e[8],a=e[1],o=e[5],l=e[9],c=e[2],h=e[6],u=e[10],d=n+o+u;if(d>0){const p=.5/Math.sqrt(d+1);this._w=.25/p,this._x=(h-l)*p,this._y=(r-c)*p,this._z=(a-i)*p}else if(n>o&&n>u){const p=2*Math.sqrt(1+n-o-u);this._w=(h-l)/p,this._x=.25*p,this._y=(i+a)/p,this._z=(r+c)/p}else if(o>u){const p=2*Math.sqrt(1+o-n-u);this._w=(r-c)/p,this._x=(i+a)/p,this._y=.25*p,this._z=(l+h)/p}else{const p=2*Math.sqrt(1+u-n-o);this._w=(a-i)/p,this._x=(r+c)/p,this._y=(l+h)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<Number.EPSILON?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(qe(this.dot(t),-1,1)))}rotateTowards(t,e){const n=this.angleTo(t);if(n===0)return this;const i=Math.min(1,e/n);return this.slerp(t,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){const n=t._x,i=t._y,r=t._z,a=t._w,o=e._x,l=e._y,c=e._z,h=e._w;return this._x=n*h+a*o+i*c-r*l,this._y=i*h+a*l+r*o-n*c,this._z=r*h+a*c+n*l-i*o,this._w=a*h-n*o-i*l-r*c,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);const n=this._x,i=this._y,r=this._z,a=this._w;let o=a*t._w+n*t._x+i*t._y+r*t._z;if(o<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,o=-o):this.copy(t),o>=1)return this._w=a,this._x=n,this._y=i,this._z=r,this;const l=1-o*o;if(l<=Number.EPSILON){const p=1-e;return this._w=p*a+e*this._w,this._x=p*n+e*this._x,this._y=p*i+e*this._y,this._z=p*r+e*this._z,this.normalize(),this}const c=Math.sqrt(l),h=Math.atan2(c,o),u=Math.sin((1-e)*h)/c,d=Math.sin(e*h)/c;return this._w=a*u+this._w*d,this._x=n*u+this._x*d,this._y=i*u+this._y*d,this._z=r*u+this._z*d,this._onChangeCallback(),this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){const t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(i*Math.sin(t),i*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class U{constructor(t=0,e=0,n=0){U.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(No.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(No.setFromAxisAngle(t,e))}applyMatrix3(t){const e=this.x,n=this.y,i=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*i,this.y=r[1]*e+r[4]*n+r[7]*i,this.z=r[2]*e+r[5]*n+r[8]*i,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){const e=this.x,n=this.y,i=this.z,r=t.elements,a=1/(r[3]*e+r[7]*n+r[11]*i+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*i+r[12])*a,this.y=(r[1]*e+r[5]*n+r[9]*i+r[13])*a,this.z=(r[2]*e+r[6]*n+r[10]*i+r[14])*a,this}applyQuaternion(t){const e=this.x,n=this.y,i=this.z,r=t.x,a=t.y,o=t.z,l=t.w,c=2*(a*i-o*n),h=2*(o*e-r*i),u=2*(r*n-a*e);return this.x=e+l*c+a*u-o*h,this.y=n+l*h+o*c-r*u,this.z=i+l*u+r*h-a*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){const e=this.x,n=this.y,i=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*i,this.y=r[1]*e+r[5]*n+r[9]*i,this.z=r[2]*e+r[6]*n+r[10]*i,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){const n=t.x,i=t.y,r=t.z,a=e.x,o=e.y,l=e.z;return this.x=i*l-r*o,this.y=r*a-n*l,this.z=n*o-i*a,this}projectOnVector(t){const e=t.lengthSq();if(e===0)return this.set(0,0,0);const n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return Ir.copy(this).projectOnVector(t),this.sub(Ir)}reflect(t){return this.sub(Ir.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(qe(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y,i=this.z-t.z;return e*e+n*n+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){const i=Math.sin(e)*t;return this.x=i*Math.sin(n),this.y=Math.cos(e)*t,this.z=i*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){const e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),i=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=i,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const Ir=new U,No=new Rn;class wi{constructor(t=new U(1/0,1/0,1/0),e=new U(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(pn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(pn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){const n=pn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);const n=t.geometry;if(n!==void 0){const r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,pn):pn.fromBufferAttribute(r,a),pn.applyMatrix4(t.matrixWorld),this.expandByPoint(pn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Ns.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Ns.copy(n.boundingBox)),Ns.applyMatrix4(t.matrixWorld),this.union(Ns)}const i=t.children;for(let r=0,a=i.length;r<a;r++)this.expandByObject(i[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,pn),pn.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(ms),Os.subVectors(this.max,ms),Ii.subVectors(t.a,ms),Li.subVectors(t.b,ms),ki.subVectors(t.c,ms),jn.subVectors(Li,Ii),Yn.subVectors(ki,Li),hi.subVectors(Ii,ki);let e=[0,-jn.z,jn.y,0,-Yn.z,Yn.y,0,-hi.z,hi.y,jn.z,0,-jn.x,Yn.z,0,-Yn.x,hi.z,0,-hi.x,-jn.y,jn.x,0,-Yn.y,Yn.x,0,-hi.y,hi.x,0];return!Lr(e,Ii,Li,ki,Os)||(e=[1,0,0,0,1,0,0,0,1],!Lr(e,Ii,Li,ki,Os))?!1:(Fs.crossVectors(jn,Yn),e=[Fs.x,Fs.y,Fs.z],Lr(e,Ii,Li,ki,Os))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,pn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(pn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Dn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Dn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Dn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Dn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Dn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Dn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Dn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Dn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Dn),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}}const Dn=[new U,new U,new U,new U,new U,new U,new U,new U],pn=new U,Ns=new wi,Ii=new U,Li=new U,ki=new U,jn=new U,Yn=new U,hi=new U,ms=new U,Os=new U,Fs=new U,di=new U;function Lr(s,t,e,n,i){for(let r=0,a=s.length-3;r<=a;r+=3){di.fromArray(s,r);const o=i.x*Math.abs(di.x)+i.y*Math.abs(di.y)+i.z*Math.abs(di.z),l=t.dot(di),c=e.dot(di),h=n.dot(di);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}const $h=new wi,gs=new U,kr=new U;class Is{constructor(t=new U,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){const n=this.center;e!==void 0?n.copy(e):$h.setFromPoints(t).getCenter(n);let i=0;for(let r=0,a=t.length;r<a;r++)i=Math.max(i,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(i),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){const e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){const n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;gs.subVectors(t,this.center);const e=gs.lengthSq();if(e>this.radius*this.radius){const n=Math.sqrt(e),i=(n-this.radius)*.5;this.center.addScaledVector(gs,i/n),this.radius+=i}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(kr.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(gs.copy(t.center).add(kr)),this.expandByPoint(gs.copy(t.center).sub(kr))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}}const Un=new U,Dr=new U,Bs=new U,Kn=new U,Ur=new U,zs=new U,Nr=new U;class qh{constructor(t=new U,e=new U(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Un)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);const n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){const e=Un.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Un.copy(this.origin).addScaledVector(this.direction,e),Un.distanceToSquared(t))}distanceSqToSegment(t,e,n,i){Dr.copy(t).add(e).multiplyScalar(.5),Bs.copy(e).sub(t).normalize(),Kn.copy(this.origin).sub(Dr);const r=t.distanceTo(e)*.5,a=-this.direction.dot(Bs),o=Kn.dot(this.direction),l=-Kn.dot(Bs),c=Kn.lengthSq(),h=Math.abs(1-a*a);let u,d,p,m;if(h>0)if(u=a*l-o,d=a*o-l,m=r*h,u>=0)if(d>=-m)if(d<=m){const _=1/h;u*=_,d*=_,p=u*(u+a*d+2*o)+d*(a*u+d+2*l)+c}else d=r,u=Math.max(0,-(a*d+o)),p=-u*u+d*(d+2*l)+c;else d=-r,u=Math.max(0,-(a*d+o)),p=-u*u+d*(d+2*l)+c;else d<=-m?(u=Math.max(0,-(-a*r+o)),d=u>0?-r:Math.min(Math.max(-r,-l),r),p=-u*u+d*(d+2*l)+c):d<=m?(u=0,d=Math.min(Math.max(-r,-l),r),p=d*(d+2*l)+c):(u=Math.max(0,-(a*r+o)),d=u>0?r:Math.min(Math.max(-r,-l),r),p=-u*u+d*(d+2*l)+c);else d=a>0?-r:r,u=Math.max(0,-(a*d+o)),p=-u*u+d*(d+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),i&&i.copy(Dr).addScaledVector(Bs,d),p}intersectSphere(t,e){Un.subVectors(t.center,this.origin);const n=Un.dot(this.direction),i=Un.dot(Un)-n*n,r=t.radius*t.radius;if(i>r)return null;const a=Math.sqrt(r-i),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,e):this.at(o,e)}intersectsSphere(t){return this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){const e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){const n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){const e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,i,r,a,o,l;const c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(t.min.x-d.x)*c,i=(t.max.x-d.x)*c):(n=(t.max.x-d.x)*c,i=(t.min.x-d.x)*c),h>=0?(r=(t.min.y-d.y)*h,a=(t.max.y-d.y)*h):(r=(t.max.y-d.y)*h,a=(t.min.y-d.y)*h),n>a||r>i||((r>n||isNaN(n))&&(n=r),(a<i||isNaN(i))&&(i=a),u>=0?(o=(t.min.z-d.z)*u,l=(t.max.z-d.z)*u):(o=(t.max.z-d.z)*u,l=(t.min.z-d.z)*u),n>l||o>i)||((o>n||n!==n)&&(n=o),(l<i||i!==i)&&(i=l),i<0)?null:this.at(n>=0?n:i,e)}intersectsBox(t){return this.intersectBox(t,Un)!==null}intersectTriangle(t,e,n,i,r){Ur.subVectors(e,t),zs.subVectors(n,t),Nr.crossVectors(Ur,zs);let a=this.direction.dot(Nr),o;if(a>0){if(i)return null;o=1}else if(a<0)o=-1,a=-a;else return null;Kn.subVectors(this.origin,t);const l=o*this.direction.dot(zs.crossVectors(Kn,zs));if(l<0)return null;const c=o*this.direction.dot(Ur.cross(Kn));if(c<0||l+c>a)return null;const h=-o*Kn.dot(Nr);return h<0?null:this.at(h/a,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class _e{constructor(t,e,n,i,r,a,o,l,c,h,u,d,p,m,_,g){_e.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,i,r,a,o,l,c,h,u,d,p,m,_,g)}set(t,e,n,i,r,a,o,l,c,h,u,d,p,m,_,g){const f=this.elements;return f[0]=t,f[4]=e,f[8]=n,f[12]=i,f[1]=r,f[5]=a,f[9]=o,f[13]=l,f[2]=c,f[6]=h,f[10]=u,f[14]=d,f[3]=p,f[7]=m,f[11]=_,f[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new _e().fromArray(this.elements)}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){const e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){const e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){const e=this.elements,n=t.elements,i=1/Di.setFromMatrixColumn(t,0).length(),r=1/Di.setFromMatrixColumn(t,1).length(),a=1/Di.setFromMatrixColumn(t,2).length();return e[0]=n[0]*i,e[1]=n[1]*i,e[2]=n[2]*i,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*a,e[9]=n[9]*a,e[10]=n[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){const e=this.elements,n=t.x,i=t.y,r=t.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(i),c=Math.sin(i),h=Math.cos(r),u=Math.sin(r);if(t.order==="XYZ"){const d=a*h,p=a*u,m=o*h,_=o*u;e[0]=l*h,e[4]=-l*u,e[8]=c,e[1]=p+m*c,e[5]=d-_*c,e[9]=-o*l,e[2]=_-d*c,e[6]=m+p*c,e[10]=a*l}else if(t.order==="YXZ"){const d=l*h,p=l*u,m=c*h,_=c*u;e[0]=d+_*o,e[4]=m*o-p,e[8]=a*c,e[1]=a*u,e[5]=a*h,e[9]=-o,e[2]=p*o-m,e[6]=_+d*o,e[10]=a*l}else if(t.order==="ZXY"){const d=l*h,p=l*u,m=c*h,_=c*u;e[0]=d-_*o,e[4]=-a*u,e[8]=m+p*o,e[1]=p+m*o,e[5]=a*h,e[9]=_-d*o,e[2]=-a*c,e[6]=o,e[10]=a*l}else if(t.order==="ZYX"){const d=a*h,p=a*u,m=o*h,_=o*u;e[0]=l*h,e[4]=m*c-p,e[8]=d*c+_,e[1]=l*u,e[5]=_*c+d,e[9]=p*c-m,e[2]=-c,e[6]=o*l,e[10]=a*l}else if(t.order==="YZX"){const d=a*l,p=a*c,m=o*l,_=o*c;e[0]=l*h,e[4]=_-d*u,e[8]=m*u+p,e[1]=u,e[5]=a*h,e[9]=-o*h,e[2]=-c*h,e[6]=p*u+m,e[10]=d-_*u}else if(t.order==="XZY"){const d=a*l,p=a*c,m=o*l,_=o*c;e[0]=l*h,e[4]=-u,e[8]=c*h,e[1]=d*u+_,e[5]=a*h,e[9]=p*u-m,e[2]=m*u-p,e[6]=o*h,e[10]=_*u+d}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(jh,t,Yh)}lookAt(t,e,n){const i=this.elements;return Ze.subVectors(t,e),Ze.lengthSq()===0&&(Ze.z=1),Ze.normalize(),Jn.crossVectors(n,Ze),Jn.lengthSq()===0&&(Math.abs(n.z)===1?Ze.x+=1e-4:Ze.z+=1e-4,Ze.normalize(),Jn.crossVectors(n,Ze)),Jn.normalize(),Hs.crossVectors(Ze,Jn),i[0]=Jn.x,i[4]=Hs.x,i[8]=Ze.x,i[1]=Jn.y,i[5]=Hs.y,i[9]=Ze.y,i[2]=Jn.z,i[6]=Hs.z,i[10]=Ze.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,i=e.elements,r=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],h=n[1],u=n[5],d=n[9],p=n[13],m=n[2],_=n[6],g=n[10],f=n[14],y=n[3],v=n[7],x=n[11],w=n[15],E=i[0],R=i[4],C=i[8],T=i[12],b=i[1],P=i[5],z=i[9],N=i[13],V=i[2],Y=i[6],G=i[10],Q=i[14],W=i[3],rt=i[7],ut=i[11],Tt=i[15];return r[0]=a*E+o*b+l*V+c*W,r[4]=a*R+o*P+l*Y+c*rt,r[8]=a*C+o*z+l*G+c*ut,r[12]=a*T+o*N+l*Q+c*Tt,r[1]=h*E+u*b+d*V+p*W,r[5]=h*R+u*P+d*Y+p*rt,r[9]=h*C+u*z+d*G+p*ut,r[13]=h*T+u*N+d*Q+p*Tt,r[2]=m*E+_*b+g*V+f*W,r[6]=m*R+_*P+g*Y+f*rt,r[10]=m*C+_*z+g*G+f*ut,r[14]=m*T+_*N+g*Q+f*Tt,r[3]=y*E+v*b+x*V+w*W,r[7]=y*R+v*P+x*Y+w*rt,r[11]=y*C+v*z+x*G+w*ut,r[15]=y*T+v*N+x*Q+w*Tt,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[4],i=t[8],r=t[12],a=t[1],o=t[5],l=t[9],c=t[13],h=t[2],u=t[6],d=t[10],p=t[14],m=t[3],_=t[7],g=t[11],f=t[15];return m*(+r*l*u-i*c*u-r*o*d+n*c*d+i*o*p-n*l*p)+_*(+e*l*p-e*c*d+r*a*d-i*a*p+i*c*h-r*l*h)+g*(+e*c*u-e*o*p-r*a*u+n*a*p+r*o*h-n*c*h)+f*(-i*o*h-e*l*u+e*o*d+i*a*u-n*a*d+n*l*h)}transpose(){const t=this.elements;let e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){const i=this.elements;return t.isVector3?(i[12]=t.x,i[13]=t.y,i[14]=t.z):(i[12]=t,i[13]=e,i[14]=n),this}invert(){const t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],u=t[9],d=t[10],p=t[11],m=t[12],_=t[13],g=t[14],f=t[15],y=u*g*c-_*d*c+_*l*p-o*g*p-u*l*f+o*d*f,v=m*d*c-h*g*c-m*l*p+a*g*p+h*l*f-a*d*f,x=h*_*c-m*u*c+m*o*p-a*_*p-h*o*f+a*u*f,w=m*u*l-h*_*l-m*o*d+a*_*d+h*o*g-a*u*g,E=e*y+n*v+i*x+r*w;if(E===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const R=1/E;return t[0]=y*R,t[1]=(_*d*r-u*g*r-_*i*p+n*g*p+u*i*f-n*d*f)*R,t[2]=(o*g*r-_*l*r+_*i*c-n*g*c-o*i*f+n*l*f)*R,t[3]=(u*l*r-o*d*r-u*i*c+n*d*c+o*i*p-n*l*p)*R,t[4]=v*R,t[5]=(h*g*r-m*d*r+m*i*p-e*g*p-h*i*f+e*d*f)*R,t[6]=(m*l*r-a*g*r-m*i*c+e*g*c+a*i*f-e*l*f)*R,t[7]=(a*d*r-h*l*r+h*i*c-e*d*c-a*i*p+e*l*p)*R,t[8]=x*R,t[9]=(m*u*r-h*_*r-m*n*p+e*_*p+h*n*f-e*u*f)*R,t[10]=(a*_*r-m*o*r+m*n*c-e*_*c-a*n*f+e*o*f)*R,t[11]=(h*o*r-a*u*r-h*n*c+e*u*c+a*n*p-e*o*p)*R,t[12]=w*R,t[13]=(h*_*i-m*u*i+m*n*d-e*_*d-h*n*g+e*u*g)*R,t[14]=(m*o*i-a*_*i-m*n*l+e*_*l+a*n*g-e*o*g)*R,t[15]=(a*u*i-h*o*i+h*n*l-e*u*l-a*n*d+e*o*d)*R,this}scale(t){const e=this.elements,n=t.x,i=t.y,r=t.z;return e[0]*=n,e[4]*=i,e[8]*=r,e[1]*=n,e[5]*=i,e[9]*=r,e[2]*=n,e[6]*=i,e[10]*=r,e[3]*=n,e[7]*=i,e[11]*=r,this}getMaxScaleOnAxis(){const t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],i=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,i))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){const e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){const n=Math.cos(e),i=Math.sin(e),r=1-n,a=t.x,o=t.y,l=t.z,c=r*a,h=r*o;return this.set(c*a+n,c*o-i*l,c*l+i*o,0,c*o+i*l,h*o+n,h*l-i*a,0,c*l-i*o,h*l+i*a,r*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,i,r,a){return this.set(1,n,r,0,t,1,a,0,e,i,1,0,0,0,0,1),this}compose(t,e,n){const i=this.elements,r=e._x,a=e._y,o=e._z,l=e._w,c=r+r,h=a+a,u=o+o,d=r*c,p=r*h,m=r*u,_=a*h,g=a*u,f=o*u,y=l*c,v=l*h,x=l*u,w=n.x,E=n.y,R=n.z;return i[0]=(1-(_+f))*w,i[1]=(p+x)*w,i[2]=(m-v)*w,i[3]=0,i[4]=(p-x)*E,i[5]=(1-(d+f))*E,i[6]=(g+y)*E,i[7]=0,i[8]=(m+v)*R,i[9]=(g-y)*R,i[10]=(1-(d+_))*R,i[11]=0,i[12]=t.x,i[13]=t.y,i[14]=t.z,i[15]=1,this}decompose(t,e,n){const i=this.elements;let r=Di.set(i[0],i[1],i[2]).length();const a=Di.set(i[4],i[5],i[6]).length(),o=Di.set(i[8],i[9],i[10]).length();this.determinant()<0&&(r=-r),t.x=i[12],t.y=i[13],t.z=i[14],fn.copy(this);const c=1/r,h=1/a,u=1/o;return fn.elements[0]*=c,fn.elements[1]*=c,fn.elements[2]*=c,fn.elements[4]*=h,fn.elements[5]*=h,fn.elements[6]*=h,fn.elements[8]*=u,fn.elements[9]*=u,fn.elements[10]*=u,e.setFromRotationMatrix(fn),n.x=r,n.y=a,n.z=o,this}makePerspective(t,e,n,i,r,a,o=Gn){const l=this.elements,c=2*r/(e-t),h=2*r/(n-i),u=(e+t)/(e-t),d=(n+i)/(n-i);let p,m;if(o===Gn)p=-(a+r)/(a-r),m=-2*a*r/(a-r);else if(o===mr)p=-a/(a-r),m=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=c,l[4]=0,l[8]=u,l[12]=0,l[1]=0,l[5]=h,l[9]=d,l[13]=0,l[2]=0,l[6]=0,l[10]=p,l[14]=m,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(t,e,n,i,r,a,o=Gn){const l=this.elements,c=1/(e-t),h=1/(n-i),u=1/(a-r),d=(e+t)*c,p=(n+i)*h;let m,_;if(o===Gn)m=(a+r)*u,_=-2*u;else if(o===mr)m=r*u,_=-1*u;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=2*c,l[4]=0,l[8]=0,l[12]=-d,l[1]=0,l[5]=2*h,l[9]=0,l[13]=-p,l[2]=0,l[6]=0,l[10]=_,l[14]=-m,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(t){const e=this.elements,n=t.elements;for(let i=0;i<16;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}}const Di=new U,fn=new _e,jh=new U(0,0,0),Yh=new U(1,1,1),Jn=new U,Hs=new U,Ze=new U,Oo=new _e,Fo=new Rn;class Pn{constructor(t=0,e=0,n=0,i=Pn.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=i}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,i=this._order){return this._x=t,this._y=e,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){const i=t.elements,r=i[0],a=i[4],o=i[8],l=i[1],c=i[5],h=i[9],u=i[2],d=i[6],p=i[10];switch(e){case"XYZ":this._y=Math.asin(qe(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,p),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-qe(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,p),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(qe(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,p),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-qe(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,p),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(qe(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(o,p));break;case"XZY":this._z=Math.asin(-qe(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,p),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return Oo.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Oo,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Fo.setFromEuler(this),this.setFromQuaternion(Fo,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}Pn.DEFAULT_ORDER="XYZ";class sc{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}}let Kh=0;const Bo=new U,Ui=new Rn,Nn=new _e,Vs=new U,_s=new U,Jh=new U,Zh=new Rn,zo=new U(1,0,0),Ho=new U(0,1,0),Vo=new U(0,0,1),Go={type:"added"},Qh={type:"removed"},Ni={type:"childadded",child:null},Or={type:"childremoved",child:null};class Pe extends Ei{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Kh++}),this.uuid=Ai(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=Pe.DEFAULT_UP.clone();const t=new U,e=new Pn,n=new Rn,i=new U(1,1,1);function r(){n.setFromEuler(e,!1)}function a(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new _e},normalMatrix:{value:new Ut}}),this.matrix=new _e,this.matrixWorld=new _e,this.matrixAutoUpdate=Pe.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=Pe.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new sc,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Ui.setFromAxisAngle(t,e),this.quaternion.multiply(Ui),this}rotateOnWorldAxis(t,e){return Ui.setFromAxisAngle(t,e),this.quaternion.premultiply(Ui),this}rotateX(t){return this.rotateOnAxis(zo,t)}rotateY(t){return this.rotateOnAxis(Ho,t)}rotateZ(t){return this.rotateOnAxis(Vo,t)}translateOnAxis(t,e){return Bo.copy(t).applyQuaternion(this.quaternion),this.position.add(Bo.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(zo,t)}translateY(t){return this.translateOnAxis(Ho,t)}translateZ(t){return this.translateOnAxis(Vo,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Nn.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?Vs.copy(t):Vs.set(t,e,n);const i=this.parent;this.updateWorldMatrix(!0,!1),_s.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Nn.lookAt(_s,Vs,this.up):Nn.lookAt(Vs,_s,this.up),this.quaternion.setFromRotationMatrix(Nn),i&&(Nn.extractRotation(i.matrixWorld),Ui.setFromRotationMatrix(Nn),this.quaternion.premultiply(Ui.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Go),Ni.child=t,this.dispatchEvent(Ni),Ni.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(Qh),Or.child=t,this.dispatchEvent(Or),Or.child=null),this}removeFromParent(){const t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Nn.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Nn.multiply(t.parent.matrixWorld)),t.applyMatrix4(Nn),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Go),Ni.child=t,this.dispatchEvent(Ni),Ni.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,i=this.children.length;n<i;n++){const a=this.children[n].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);const i=this.children;for(let r=0,a=i.length;r<a;r++)i[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(_s,t,Jh),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(_s,Zh,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);const e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);const e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverseVisible(t)}traverseAncestors(t){const e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);const e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e){const n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){const i=this.children;for(let r=0,a=i.length;r<a;r++)i[r].updateWorldMatrix(!1,!0)}}toJSON(t){const e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});const i={};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.castShadow===!0&&(i.castShadow=!0),this.receiveShadow===!0&&(i.receiveShadow=!0),this.visible===!1&&(i.visible=!1),this.frustumCulled===!1&&(i.frustumCulled=!1),this.renderOrder!==0&&(i.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(i.matrixAutoUpdate=!1),this.isInstancedMesh&&(i.type="InstancedMesh",i.count=this.count,i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.visibility=this._visibility,i.active=this._active,i.bounds=this._bounds.map(o=>({boxInitialized:o.boxInitialized,boxMin:o.box.min.toArray(),boxMax:o.box.max.toArray(),sphereInitialized:o.sphereInitialized,sphereRadius:o.sphere.radius,sphereCenter:o.sphere.center.toArray()})),i.maxInstanceCount=this._maxInstanceCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.geometryCount=this._geometryCount,i.matricesTexture=this._matricesTexture.toJSON(t),this._colorsTexture!==null&&(i.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(i.boundingSphere={center:i.boundingSphere.center.toArray(),radius:i.boundingSphere.radius}),this.boundingBox!==null&&(i.boundingBox={min:i.boundingBox.min.toArray(),max:i.boundingBox.max.toArray()}));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=r(t.geometries,this.geometry);const o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){const l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){const u=l[c];r(t.shapes,u)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(t.materials,this.material[l]));i.material=o}else i.material=r(t.materials,this.material);if(this.children.length>0){i.children=[];for(let o=0;o<this.children.length;o++)i.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){i.animations=[];for(let o=0;o<this.animations.length;o++){const l=this.animations[o];i.animations.push(r(t.animations,l))}}if(e){const o=a(t.geometries),l=a(t.materials),c=a(t.textures),h=a(t.images),u=a(t.shapes),d=a(t.skeletons),p=a(t.animations),m=a(t.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),d.length>0&&(n.skeletons=d),p.length>0&&(n.animations=p),m.length>0&&(n.nodes=m)}return n.object=i,n;function a(o){const l=[];for(const c in o){const h=o[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){const i=t.children[n];this.add(i.clone())}return this}}Pe.DEFAULT_UP=new U(0,1,0);Pe.DEFAULT_MATRIX_AUTO_UPDATE=!0;Pe.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const mn=new U,On=new U,Fr=new U,Fn=new U,Oi=new U,Fi=new U,Wo=new U,Br=new U,zr=new U,Hr=new U,Vr=new Me,Gr=new Me,Wr=new Me;class xn{constructor(t=new U,e=new U,n=new U){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,i){i.subVectors(n,e),mn.subVectors(t,e),i.cross(mn);const r=i.lengthSq();return r>0?i.multiplyScalar(1/Math.sqrt(r)):i.set(0,0,0)}static getBarycoord(t,e,n,i,r){mn.subVectors(i,e),On.subVectors(n,e),Fr.subVectors(t,e);const a=mn.dot(mn),o=mn.dot(On),l=mn.dot(Fr),c=On.dot(On),h=On.dot(Fr),u=a*c-o*o;if(u===0)return r.set(0,0,0),null;const d=1/u,p=(c*l-o*h)*d,m=(a*h-o*l)*d;return r.set(1-p-m,m,p)}static containsPoint(t,e,n,i){return this.getBarycoord(t,e,n,i,Fn)===null?!1:Fn.x>=0&&Fn.y>=0&&Fn.x+Fn.y<=1}static getInterpolation(t,e,n,i,r,a,o,l){return this.getBarycoord(t,e,n,i,Fn)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,Fn.x),l.addScaledVector(a,Fn.y),l.addScaledVector(o,Fn.z),l)}static getInterpolatedAttribute(t,e,n,i,r,a){return Vr.setScalar(0),Gr.setScalar(0),Wr.setScalar(0),Vr.fromBufferAttribute(t,e),Gr.fromBufferAttribute(t,n),Wr.fromBufferAttribute(t,i),a.setScalar(0),a.addScaledVector(Vr,r.x),a.addScaledVector(Gr,r.y),a.addScaledVector(Wr,r.z),a}static isFrontFacing(t,e,n,i){return mn.subVectors(n,e),On.subVectors(t,e),mn.cross(On).dot(i)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,i){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[i]),this}setFromAttributeAndIndices(t,e,n,i){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,i),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return mn.subVectors(this.c,this.b),On.subVectors(this.a,this.b),mn.cross(On).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return xn.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return xn.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,i,r){return xn.getInterpolation(t,this.a,this.b,this.c,e,n,i,r)}containsPoint(t){return xn.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return xn.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){const n=this.a,i=this.b,r=this.c;let a,o;Oi.subVectors(i,n),Fi.subVectors(r,n),Br.subVectors(t,n);const l=Oi.dot(Br),c=Fi.dot(Br);if(l<=0&&c<=0)return e.copy(n);zr.subVectors(t,i);const h=Oi.dot(zr),u=Fi.dot(zr);if(h>=0&&u<=h)return e.copy(i);const d=l*u-h*c;if(d<=0&&l>=0&&h<=0)return a=l/(l-h),e.copy(n).addScaledVector(Oi,a);Hr.subVectors(t,r);const p=Oi.dot(Hr),m=Fi.dot(Hr);if(m>=0&&p<=m)return e.copy(r);const _=p*c-l*m;if(_<=0&&c>=0&&m<=0)return o=c/(c-m),e.copy(n).addScaledVector(Fi,o);const g=h*m-p*u;if(g<=0&&u-h>=0&&p-m>=0)return Wo.subVectors(r,i),o=(u-h)/(u-h+(p-m)),e.copy(i).addScaledVector(Wo,o);const f=1/(g+_+d);return a=_*f,o=d*f,e.copy(n).addScaledVector(Oi,a).addScaledVector(Fi,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}}const rc={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Zn={h:0,s:0,l:0},Gs={h:0,s:0,l:0};function Xr(s,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?s+(t-s)*6*e:e<1/2?t:e<2/3?s+(t-s)*6*(2/3-e):s}class Nt{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){const i=t;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=He){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,Kt.toWorkingColorSpace(this,e),this}setRGB(t,e,n,i=Kt.workingColorSpace){return this.r=t,this.g=e,this.b=n,Kt.toWorkingColorSpace(this,i),this}setHSL(t,e,n,i=Kt.workingColorSpace){if(t=io(t,1),e=qe(e,0,1),n=qe(n,0,1),e===0)this.r=this.g=this.b=n;else{const r=n<=.5?n*(1+e):n+e-n*e,a=2*n-r;this.r=Xr(a,r,t+1/3),this.g=Xr(a,r,t),this.b=Xr(a,r,t-1/3)}return Kt.toWorkingColorSpace(this,i),this}setStyle(t,e=He){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(t)){let r;const a=i[1],o=i[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(t)){const r=i[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(r,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=He){const n=rc[t.toLowerCase()];return n!==void 0?this.setHex(n,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Wn(t.r),this.g=Wn(t.g),this.b=Wn(t.b),this}copyLinearToSRGB(t){return this.r=Qi(t.r),this.g=Qi(t.g),this.b=Qi(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=He){return Kt.fromWorkingColorSpace(Be.copy(this),t),Math.round(qe(Be.r*255,0,255))*65536+Math.round(qe(Be.g*255,0,255))*256+Math.round(qe(Be.b*255,0,255))}getHexString(t=He){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=Kt.workingColorSpace){Kt.fromWorkingColorSpace(Be.copy(this),e);const n=Be.r,i=Be.g,r=Be.b,a=Math.max(n,i,r),o=Math.min(n,i,r);let l,c;const h=(o+a)/2;if(o===a)l=0,c=0;else{const u=a-o;switch(c=h<=.5?u/(a+o):u/(2-a-o),a){case n:l=(i-r)/u+(i<r?6:0);break;case i:l=(r-n)/u+2;break;case r:l=(n-i)/u+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=Kt.workingColorSpace){return Kt.fromWorkingColorSpace(Be.copy(this),e),t.r=Be.r,t.g=Be.g,t.b=Be.b,t}getStyle(t=He){Kt.fromWorkingColorSpace(Be.copy(this),t);const e=Be.r,n=Be.g,i=Be.b;return t!==He?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(t,e,n){return this.getHSL(Zn),this.setHSL(Zn.h+t,Zn.s+e,Zn.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(Zn),t.getHSL(Gs);const n=As(Zn.h,Gs.h,e),i=As(Zn.s,Gs.s,e),r=As(Zn.l,Gs.l,e);return this.setHSL(n,i,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){const e=this.r,n=this.g,i=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*i,this.g=r[1]*e+r[4]*n+r[7]*i,this.b=r[2]*e+r[5]*n+r[8]*i,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const Be=new Nt;Nt.NAMES=rc;let td=0;class Ls extends Ei{static get type(){return"Material"}get type(){return this.constructor.type}set type(t){}constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:td++}),this.uuid=Ai(),this.name="",this.blending=Ki,this.side=ai,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=aa,this.blendDst=oa,this.blendEquation=xi,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Nt(0,0,0),this.blendAlpha=0,this.depthFunc=ns,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Ao,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Ci,this.stencilZFail=Ci,this.stencilZPass=Ci,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(const e in t){const n=t[e];if(n===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}const i=this[e];if(i===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}i&&i.isColor?i.set(n):i&&i.isVector3&&n&&n.isVector3?i.copy(n):this[e]=n}}toJSON(t){const e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});const n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==Ki&&(n.blending=this.blending),this.side!==ai&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==aa&&(n.blendSrc=this.blendSrc),this.blendDst!==oa&&(n.blendDst=this.blendDst),this.blendEquation!==xi&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==ns&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Ao&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Ci&&(n.stencilFail=this.stencilFail),this.stencilZFail!==Ci&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==Ci&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function i(r){const a=[];for(const o in r){const l=r[o];delete l.metadata,a.push(l)}return a}if(e){const r=i(t.textures),a=i(t.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;const e=t.clippingPlanes;let n=null;if(e!==null){const i=e.length;n=new Array(i);for(let r=0;r!==i;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}}class Ce extends Ls{static get type(){return"MeshBasicMaterial"}constructor(t){super(),this.isMeshBasicMaterial=!0,this.color=new Nt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Pn,this.combine=Hl,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}const Re=new U,Ws=new Zt;class sn{constructor(t,e,n=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=wo,this.updateRanges=[],this.gpuType=wn,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let i=0,r=this.itemSize;i<r;i++)this.array[t+i]=e.array[n+i];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)Ws.fromBufferAttribute(this,e),Ws.applyMatrix3(t),this.setXY(e,Ws.x,Ws.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)Re.fromBufferAttribute(this,e),Re.applyMatrix3(t),this.setXYZ(e,Re.x,Re.y,Re.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)Re.fromBufferAttribute(this,e),Re.applyMatrix4(t),this.setXYZ(e,Re.x,Re.y,Re.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)Re.fromBufferAttribute(this,e),Re.applyNormalMatrix(t),this.setXYZ(e,Re.x,Re.y,Re.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)Re.fromBufferAttribute(this,e),Re.transformDirection(t),this.setXYZ(e,Re.x,Re.y,Re.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=$i(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=Ge(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=$i(e,this.array)),e}setX(t,e){return this.normalized&&(e=Ge(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=$i(e,this.array)),e}setY(t,e){return this.normalized&&(e=Ge(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=$i(e,this.array)),e}setZ(t,e){return this.normalized&&(e=Ge(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=$i(e,this.array)),e}setW(t,e){return this.normalized&&(e=Ge(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=Ge(e,this.array),n=Ge(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,i){return t*=this.itemSize,this.normalized&&(e=Ge(e,this.array),n=Ge(n,this.array),i=Ge(i,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this}setXYZW(t,e,n,i,r){return t*=this.itemSize,this.normalized&&(e=Ge(e,this.array),n=Ge(n,this.array),i=Ge(i,this.array),r=Ge(r,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==wo&&(t.usage=this.usage),t}}class ac extends sn{constructor(t,e,n){super(new Uint16Array(t),e,n)}}class oc extends sn{constructor(t,e,n){super(new Uint32Array(t),e,n)}}class Te extends sn{constructor(t,e,n){super(new Float32Array(t),e,n)}}let ed=0;const ln=new _e,$r=new Pe,Bi=new U,Qe=new wi,xs=new wi,ke=new U;class rn extends Ei{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:ed++}),this.uuid=Ai(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(ec(t)?oc:ac)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){const e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const r=new Ut().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}const i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(t),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return ln.makeRotationFromQuaternion(t),this.applyMatrix4(ln),this}rotateX(t){return ln.makeRotationX(t),this.applyMatrix4(ln),this}rotateY(t){return ln.makeRotationY(t),this.applyMatrix4(ln),this}rotateZ(t){return ln.makeRotationZ(t),this.applyMatrix4(ln),this}translate(t,e,n){return ln.makeTranslation(t,e,n),this.applyMatrix4(ln),this}scale(t,e,n){return ln.makeScale(t,e,n),this.applyMatrix4(ln),this}lookAt(t){return $r.lookAt(t),$r.updateMatrix(),this.applyMatrix4($r.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Bi).negate(),this.translate(Bi.x,Bi.y,Bi.z),this}setFromPoints(t){const e=this.getAttribute("position");if(e===void 0){const n=[];for(let i=0,r=t.length;i<r;i++){const a=t[i];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new Te(n,3))}else{for(let n=0,i=e.count;n<i;n++){const r=t[n];e.setXYZ(n,r.x,r.y,r.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new wi);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new U(-1/0,-1/0,-1/0),new U(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,i=e.length;n<i;n++){const r=e[n];Qe.setFromBufferAttribute(r),this.morphTargetsRelative?(ke.addVectors(this.boundingBox.min,Qe.min),this.boundingBox.expandByPoint(ke),ke.addVectors(this.boundingBox.max,Qe.max),this.boundingBox.expandByPoint(ke)):(this.boundingBox.expandByPoint(Qe.min),this.boundingBox.expandByPoint(Qe.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Is);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new U,1/0);return}if(t){const n=this.boundingSphere.center;if(Qe.setFromBufferAttribute(t),e)for(let r=0,a=e.length;r<a;r++){const o=e[r];xs.setFromBufferAttribute(o),this.morphTargetsRelative?(ke.addVectors(Qe.min,xs.min),Qe.expandByPoint(ke),ke.addVectors(Qe.max,xs.max),Qe.expandByPoint(ke)):(Qe.expandByPoint(xs.min),Qe.expandByPoint(xs.max))}Qe.getCenter(n);let i=0;for(let r=0,a=t.count;r<a;r++)ke.fromBufferAttribute(t,r),i=Math.max(i,n.distanceToSquared(ke));if(e)for(let r=0,a=e.length;r<a;r++){const o=e[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)ke.fromBufferAttribute(o,c),l&&(Bi.fromBufferAttribute(t,c),ke.add(Bi)),i=Math.max(i,n.distanceToSquared(ke))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=e.position,i=e.normal,r=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new sn(new Float32Array(4*n.count),4));const a=this.getAttribute("tangent"),o=[],l=[];for(let C=0;C<n.count;C++)o[C]=new U,l[C]=new U;const c=new U,h=new U,u=new U,d=new Zt,p=new Zt,m=new Zt,_=new U,g=new U;function f(C,T,b){c.fromBufferAttribute(n,C),h.fromBufferAttribute(n,T),u.fromBufferAttribute(n,b),d.fromBufferAttribute(r,C),p.fromBufferAttribute(r,T),m.fromBufferAttribute(r,b),h.sub(c),u.sub(c),p.sub(d),m.sub(d);const P=1/(p.x*m.y-m.x*p.y);isFinite(P)&&(_.copy(h).multiplyScalar(m.y).addScaledVector(u,-p.y).multiplyScalar(P),g.copy(u).multiplyScalar(p.x).addScaledVector(h,-m.x).multiplyScalar(P),o[C].add(_),o[T].add(_),o[b].add(_),l[C].add(g),l[T].add(g),l[b].add(g))}let y=this.groups;y.length===0&&(y=[{start:0,count:t.count}]);for(let C=0,T=y.length;C<T;++C){const b=y[C],P=b.start,z=b.count;for(let N=P,V=P+z;N<V;N+=3)f(t.getX(N+0),t.getX(N+1),t.getX(N+2))}const v=new U,x=new U,w=new U,E=new U;function R(C){w.fromBufferAttribute(i,C),E.copy(w);const T=o[C];v.copy(T),v.sub(w.multiplyScalar(w.dot(T))).normalize(),x.crossVectors(E,T);const P=x.dot(l[C])<0?-1:1;a.setXYZW(C,v.x,v.y,v.z,P)}for(let C=0,T=y.length;C<T;++C){const b=y[C],P=b.start,z=b.count;for(let N=P,V=P+z;N<V;N+=3)R(t.getX(N+0)),R(t.getX(N+1)),R(t.getX(N+2))}}computeVertexNormals(){const t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new sn(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let d=0,p=n.count;d<p;d++)n.setXYZ(d,0,0,0);const i=new U,r=new U,a=new U,o=new U,l=new U,c=new U,h=new U,u=new U;if(t)for(let d=0,p=t.count;d<p;d+=3){const m=t.getX(d+0),_=t.getX(d+1),g=t.getX(d+2);i.fromBufferAttribute(e,m),r.fromBufferAttribute(e,_),a.fromBufferAttribute(e,g),h.subVectors(a,r),u.subVectors(i,r),h.cross(u),o.fromBufferAttribute(n,m),l.fromBufferAttribute(n,_),c.fromBufferAttribute(n,g),o.add(h),l.add(h),c.add(h),n.setXYZ(m,o.x,o.y,o.z),n.setXYZ(_,l.x,l.y,l.z),n.setXYZ(g,c.x,c.y,c.z)}else for(let d=0,p=e.count;d<p;d+=3)i.fromBufferAttribute(e,d+0),r.fromBufferAttribute(e,d+1),a.fromBufferAttribute(e,d+2),h.subVectors(a,r),u.subVectors(i,r),h.cross(u),n.setXYZ(d+0,h.x,h.y,h.z),n.setXYZ(d+1,h.x,h.y,h.z),n.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)ke.fromBufferAttribute(t,e),ke.normalize(),t.setXYZ(e,ke.x,ke.y,ke.z)}toNonIndexed(){function t(o,l){const c=o.array,h=o.itemSize,u=o.normalized,d=new c.constructor(l.length*h);let p=0,m=0;for(let _=0,g=l.length;_<g;_++){o.isInterleavedBufferAttribute?p=l[_]*o.data.stride+o.offset:p=l[_]*h;for(let f=0;f<h;f++)d[m++]=c[p++]}return new sn(d,h,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const e=new rn,n=this.index.array,i=this.attributes;for(const o in i){const l=i[o],c=t(l,n);e.setAttribute(o,c)}const r=this.morphAttributes;for(const o in r){const l=[],c=r[o];for(let h=0,u=c.length;h<u;h++){const d=c[h],p=t(d,n);l.push(p)}e.morphAttributes[o]=l}e.morphTargetsRelative=this.morphTargetsRelative;const a=this.groups;for(let o=0,l=a.length;o<l;o++){const c=a[o];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){const t={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){const l=this.parameters;for(const c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};const e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});const n=this.attributes;for(const l in n){const c=n[l];t.data.attributes[l]=c.toJSON(t.data)}const i={};let r=!1;for(const l in this.morphAttributes){const c=this.morphAttributes[l],h=[];for(let u=0,d=c.length;u<d;u++){const p=c[u];h.push(p.toJSON(t.data))}h.length>0&&(i[l]=h,r=!0)}r&&(t.data.morphAttributes=i,t.data.morphTargetsRelative=this.morphTargetsRelative);const a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));const o=this.boundingSphere;return o!==null&&(t.data.boundingSphere={center:o.center.toArray(),radius:o.radius}),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const e={};this.name=t.name;const n=t.index;n!==null&&this.setIndex(n.clone(e));const i=t.attributes;for(const c in i){const h=i[c];this.setAttribute(c,h.clone(e))}const r=t.morphAttributes;for(const c in r){const h=[],u=r[c];for(let d=0,p=u.length;d<p;d++)h.push(u[d].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;const a=t.groups;for(let c=0,h=a.length;c<h;c++){const u=a[c];this.addGroup(u.start,u.count,u.materialIndex)}const o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());const l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const Xo=new _e,ui=new qh,Xs=new Is,$o=new U,$s=new U,qs=new U,js=new U,qr=new U,Ys=new U,qo=new U,Ks=new U;class ft extends Pe{constructor(t=new rn,e=new Ce){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=i.length;r<a;r++){const o=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(t,e){const n=this.geometry,i=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;e.fromBufferAttribute(i,t);const o=this.morphTargetInfluences;if(r&&o){Ys.set(0,0,0);for(let l=0,c=r.length;l<c;l++){const h=o[l],u=r[l];h!==0&&(qr.fromBufferAttribute(u,t),a?Ys.addScaledVector(qr,h):Ys.addScaledVector(qr.sub(e),h))}e.add(Ys)}return e}raycast(t,e){const n=this.geometry,i=this.material,r=this.matrixWorld;i!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Xs.copy(n.boundingSphere),Xs.applyMatrix4(r),ui.copy(t.ray).recast(t.near),!(Xs.containsPoint(ui.origin)===!1&&(ui.intersectSphere(Xs,$o)===null||ui.origin.distanceToSquared($o)>(t.far-t.near)**2))&&(Xo.copy(r).invert(),ui.copy(t.ray).applyMatrix4(Xo),!(n.boundingBox!==null&&ui.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,ui)))}_computeIntersections(t,e,n){let i;const r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,d=r.groups,p=r.drawRange;if(o!==null)if(Array.isArray(a))for(let m=0,_=d.length;m<_;m++){const g=d[m],f=a[g.materialIndex],y=Math.max(g.start,p.start),v=Math.min(o.count,Math.min(g.start+g.count,p.start+p.count));for(let x=y,w=v;x<w;x+=3){const E=o.getX(x),R=o.getX(x+1),C=o.getX(x+2);i=Js(this,f,t,n,c,h,u,E,R,C),i&&(i.faceIndex=Math.floor(x/3),i.face.materialIndex=g.materialIndex,e.push(i))}}else{const m=Math.max(0,p.start),_=Math.min(o.count,p.start+p.count);for(let g=m,f=_;g<f;g+=3){const y=o.getX(g),v=o.getX(g+1),x=o.getX(g+2);i=Js(this,a,t,n,c,h,u,y,v,x),i&&(i.faceIndex=Math.floor(g/3),e.push(i))}}else if(l!==void 0)if(Array.isArray(a))for(let m=0,_=d.length;m<_;m++){const g=d[m],f=a[g.materialIndex],y=Math.max(g.start,p.start),v=Math.min(l.count,Math.min(g.start+g.count,p.start+p.count));for(let x=y,w=v;x<w;x+=3){const E=x,R=x+1,C=x+2;i=Js(this,f,t,n,c,h,u,E,R,C),i&&(i.faceIndex=Math.floor(x/3),i.face.materialIndex=g.materialIndex,e.push(i))}}else{const m=Math.max(0,p.start),_=Math.min(l.count,p.start+p.count);for(let g=m,f=_;g<f;g+=3){const y=g,v=g+1,x=g+2;i=Js(this,a,t,n,c,h,u,y,v,x),i&&(i.faceIndex=Math.floor(g/3),e.push(i))}}}}function nd(s,t,e,n,i,r,a,o){let l;if(t.side===je?l=n.intersectTriangle(a,r,i,!0,o):l=n.intersectTriangle(i,r,a,t.side===ai,o),l===null)return null;Ks.copy(o),Ks.applyMatrix4(s.matrixWorld);const c=e.ray.origin.distanceTo(Ks);return c<e.near||c>e.far?null:{distance:c,point:Ks.clone(),object:s}}function Js(s,t,e,n,i,r,a,o,l,c){s.getVertexPosition(o,$s),s.getVertexPosition(l,qs),s.getVertexPosition(c,js);const h=nd(s,t,e,n,$s,qs,js,qo);if(h){const u=new U;xn.getBarycoord(qo,$s,qs,js,u),i&&(h.uv=xn.getInterpolatedAttribute(i,o,l,c,u,new Zt)),r&&(h.uv1=xn.getInterpolatedAttribute(r,o,l,c,u,new Zt)),a&&(h.normal=xn.getInterpolatedAttribute(a,o,l,c,u,new U),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));const d={a:o,b:l,c,normal:new U,materialIndex:0};xn.getNormal($s,qs,js,d.normal),h.face=d,h.barycoord=u}return h}class se extends rn{constructor(t=1,e=1,n=1,i=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:i,heightSegments:r,depthSegments:a};const o=this;i=Math.floor(i),r=Math.floor(r),a=Math.floor(a);const l=[],c=[],h=[],u=[];let d=0,p=0;m("z","y","x",-1,-1,n,e,t,a,r,0),m("z","y","x",1,-1,n,e,-t,a,r,1),m("x","z","y",1,1,t,n,e,i,a,2),m("x","z","y",1,-1,t,n,-e,i,a,3),m("x","y","z",1,-1,t,e,n,i,r,4),m("x","y","z",-1,-1,t,e,-n,i,r,5),this.setIndex(l),this.setAttribute("position",new Te(c,3)),this.setAttribute("normal",new Te(h,3)),this.setAttribute("uv",new Te(u,2));function m(_,g,f,y,v,x,w,E,R,C,T){const b=x/R,P=w/C,z=x/2,N=w/2,V=E/2,Y=R+1,G=C+1;let Q=0,W=0;const rt=new U;for(let ut=0;ut<G;ut++){const Tt=ut*P-N;for(let Ht=0;Ht<Y;Ht++){const he=Ht*b-z;rt[_]=he*y,rt[g]=Tt*v,rt[f]=V,c.push(rt.x,rt.y,rt.z),rt[_]=0,rt[g]=0,rt[f]=E>0?1:-1,h.push(rt.x,rt.y,rt.z),u.push(Ht/R),u.push(1-ut/C),Q+=1}}for(let ut=0;ut<C;ut++)for(let Tt=0;Tt<R;Tt++){const Ht=d+Tt+Y*ut,he=d+Tt+Y*(ut+1),q=d+(Tt+1)+Y*(ut+1),nt=d+(Tt+1)+Y*ut;l.push(Ht,he,nt),l.push(he,q,nt),W+=6}o.addGroup(p,W,T),p+=W,d+=Q}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new se(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}}function ls(s){const t={};for(const e in s){t[e]={};for(const n in s[e]){const i=s[e][n];i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)?i.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=i.clone():Array.isArray(i)?t[e][n]=i.slice():t[e][n]=i}}return t}function We(s){const t={};for(let e=0;e<s.length;e++){const n=ls(s[e]);for(const i in n)t[i]=n[i]}return t}function id(s){const t=[];for(let e=0;e<s.length;e++)t.push(s[e].clone());return t}function lc(s){const t=s.getRenderTarget();return t===null?s.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:Kt.workingColorSpace}const sd={clone:ls,merge:We};var rd=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,ad=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class oi extends Ls{static get type(){return"ShaderMaterial"}constructor(t){super(),this.isShaderMaterial=!0,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=rd,this.fragmentShader=ad,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=ls(t.uniforms),this.uniformsGroups=id(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){const e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(const i in this.uniforms){const a=this.uniforms[i].value;a&&a.isTexture?e.uniforms[i]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[i]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[i]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[i]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[i]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[i]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[i]={type:"m4",value:a.toArray()}:e.uniforms[i]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;const n={};for(const i in this.extensions)this.extensions[i]===!0&&(n[i]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}}class cc extends Pe{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new _e,this.projectionMatrix=new _e,this.projectionMatrixInverse=new _e,this.coordinateSystem=Gn}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}const Qn=new U,jo=new Zt,Yo=new Zt;class en extends cc{constructor(t=50,e=1,n=.1,i=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=i,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){const e=.5*this.getFilmHeight()/t;this.fov=os*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){const t=Math.tan(Es*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return os*2*Math.atan(Math.tan(Es*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){Qn.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(Qn.x,Qn.y).multiplyScalar(-t/Qn.z),Qn.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Qn.x,Qn.y).multiplyScalar(-t/Qn.z)}getViewSize(t,e){return this.getViewBounds(t,jo,Yo),e.subVectors(Yo,jo)}setViewOffset(t,e,n,i,r,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=this.near;let e=t*Math.tan(Es*.5*this.fov)/this.zoom,n=2*e,i=this.aspect*n,r=-.5*i;const a=this.view;if(this.view!==null&&this.view.enabled){const l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*i/l,e-=a.offsetY*n/c,i*=a.width/l,n*=a.height/c}const o=this.filmOffset;o!==0&&(r+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+i,e,e-n,t,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}}const zi=-90,Hi=1;class od extends Pe{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const i=new en(zi,Hi,t,e);i.layers=this.layers,this.add(i);const r=new en(zi,Hi,t,e);r.layers=this.layers,this.add(r);const a=new en(zi,Hi,t,e);a.layers=this.layers,this.add(a);const o=new en(zi,Hi,t,e);o.layers=this.layers,this.add(o);const l=new en(zi,Hi,t,e);l.layers=this.layers,this.add(l);const c=new en(zi,Hi,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const t=this.coordinateSystem,e=this.children.concat(),[n,i,r,a,o,l]=e;for(const c of e)this.remove(c);if(t===Gn)n.up.set(0,1,0),n.lookAt(1,0,0),i.up.set(0,1,0),i.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===mr)n.up.set(0,-1,0),n.lookAt(-1,0,0),i.up.set(0,-1,0),i.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(const c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:i}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());const[r,a,o,l,c,h]=this.children,u=t.getRenderTarget(),d=t.getActiveCubeFace(),p=t.getActiveMipmapLevel(),m=t.xr.enabled;t.xr.enabled=!1;const _=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,t.setRenderTarget(n,0,i),t.render(e,r),t.setRenderTarget(n,1,i),t.render(e,a),t.setRenderTarget(n,2,i),t.render(e,o),t.setRenderTarget(n,3,i),t.render(e,l),t.setRenderTarget(n,4,i),t.render(e,c),n.texture.generateMipmaps=_,t.setRenderTarget(n,5,i),t.render(e,h),t.setRenderTarget(u,d,p),t.xr.enabled=m,n.texture.needsPMREMUpdate=!0}}class hc extends Ve{constructor(t,e,n,i,r,a,o,l,c,h){t=t!==void 0?t:[],e=e!==void 0?e:is,super(t,e,n,i,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}}class ld extends Ti{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;const n={width:t,height:t,depth:1},i=[n,n,n,n,n,n];this.texture=new hc(i,e.mapping,e.wrapS,e.wrapT,e.magFilter,e.minFilter,e.format,e.type,e.anisotropy,e.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=e.generateMipmaps!==void 0?e.generateMipmaps:!1,this.texture.minFilter=e.minFilter!==void 0?e.minFilter:An}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},i=new se(5,5,5),r=new oi({name:"CubemapFromEquirect",uniforms:ls(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:je,blending:si});r.uniforms.tEquirect.value=e;const a=new ft(i,r),o=e.minFilter;return e.minFilter===Si&&(e.minFilter=An),new od(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e,n,i){const r=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,n,i);t.setRenderTarget(r)}}const jr=new U,cd=new U,hd=new Ut;class gi{constructor(t=new U(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,i){return this.normal.set(t,e,n),this.constant=i,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){const i=jr.subVectors(n,e).cross(cd.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(i,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){const t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){const n=t.delta(jr),i=this.normal.dot(n);if(i===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;const r=-(t.start.dot(this.normal)+this.constant)/i;return r<0||r>1?null:e.copy(t.start).addScaledVector(n,r)}intersectsLine(t){const e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){const n=e||hd.getNormalMatrix(t),i=this.coplanarPoint(jr).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-i.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}}const pi=new Is,Zs=new U;class so{constructor(t=new gi,e=new gi,n=new gi,i=new gi,r=new gi,a=new gi){this.planes=[t,e,n,i,r,a]}set(t,e,n,i,r,a){const o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(n),o[3].copy(i),o[4].copy(r),o[5].copy(a),this}copy(t){const e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=Gn){const n=this.planes,i=t.elements,r=i[0],a=i[1],o=i[2],l=i[3],c=i[4],h=i[5],u=i[6],d=i[7],p=i[8],m=i[9],_=i[10],g=i[11],f=i[12],y=i[13],v=i[14],x=i[15];if(n[0].setComponents(l-r,d-c,g-p,x-f).normalize(),n[1].setComponents(l+r,d+c,g+p,x+f).normalize(),n[2].setComponents(l+a,d+h,g+m,x+y).normalize(),n[3].setComponents(l-a,d-h,g-m,x-y).normalize(),n[4].setComponents(l-o,d-u,g-_,x-v).normalize(),e===Gn)n[5].setComponents(l+o,d+u,g+_,x+v).normalize();else if(e===mr)n[5].setComponents(o,u,_,v).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),pi.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{const e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),pi.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(pi)}intersectsSprite(t){return pi.center.set(0,0,0),pi.radius=.7071067811865476,pi.applyMatrix4(t.matrixWorld),this.intersectsSphere(pi)}intersectsSphere(t){const e=this.planes,n=t.center,i=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<i)return!1;return!0}intersectsBox(t){const e=this.planes;for(let n=0;n<6;n++){const i=e[n];if(Zs.x=i.normal.x>0?t.max.x:t.min.x,Zs.y=i.normal.y>0?t.max.y:t.min.y,Zs.z=i.normal.z>0?t.max.z:t.min.z,i.distanceToPoint(Zs)<0)return!1}return!0}containsPoint(t){const e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}function dc(){let s=null,t=!1,e=null,n=null;function i(r,a){e(r,a),n=s.requestAnimationFrame(i)}return{start:function(){t!==!0&&e!==null&&(n=s.requestAnimationFrame(i),t=!0)},stop:function(){s.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){s=r}}}function dd(s){const t=new WeakMap;function e(o,l){const c=o.array,h=o.usage,u=c.byteLength,d=s.createBuffer();s.bindBuffer(l,d),s.bufferData(l,c,h),o.onUploadCallback();let p;if(c instanceof Float32Array)p=s.FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?p=s.HALF_FLOAT:p=s.UNSIGNED_SHORT;else if(c instanceof Int16Array)p=s.SHORT;else if(c instanceof Uint32Array)p=s.UNSIGNED_INT;else if(c instanceof Int32Array)p=s.INT;else if(c instanceof Int8Array)p=s.BYTE;else if(c instanceof Uint8Array)p=s.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)p=s.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:d,type:p,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:u}}function n(o,l,c){const h=l.array,u=l.updateRanges;if(s.bindBuffer(c,o),u.length===0)s.bufferSubData(c,0,h);else{u.sort((p,m)=>p.start-m.start);let d=0;for(let p=1;p<u.length;p++){const m=u[d],_=u[p];_.start<=m.start+m.count+1?m.count=Math.max(m.count,_.start+_.count-m.start):(++d,u[d]=_)}u.length=d+1;for(let p=0,m=u.length;p<m;p++){const _=u[p];s.bufferSubData(c,_.start*h.BYTES_PER_ELEMENT,h,_.start,_.count)}l.clearUpdateRanges()}l.onUploadCallback()}function i(o){return o.isInterleavedBufferAttribute&&(o=o.data),t.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);const l=t.get(o);l&&(s.deleteBuffer(l.buffer),t.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){const h=t.get(o);(!h||h.version<o.version)&&t.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}const c=t.get(o);if(c===void 0)t.set(o,e(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,o,l),c.version=o.version}}return{get:i,remove:r,update:a}}class ze extends rn{constructor(t=1,e=1,n=1,i=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:i};const r=t/2,a=e/2,o=Math.floor(n),l=Math.floor(i),c=o+1,h=l+1,u=t/o,d=e/l,p=[],m=[],_=[],g=[];for(let f=0;f<h;f++){const y=f*d-a;for(let v=0;v<c;v++){const x=v*u-r;m.push(x,-y,0),_.push(0,0,1),g.push(v/o),g.push(1-f/l)}}for(let f=0;f<l;f++)for(let y=0;y<o;y++){const v=y+c*f,x=y+c*(f+1),w=y+1+c*(f+1),E=y+1+c*f;p.push(v,x,E),p.push(x,w,E)}this.setIndex(p),this.setAttribute("position",new Te(m,3)),this.setAttribute("normal",new Te(_,3)),this.setAttribute("uv",new Te(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new ze(t.width,t.height,t.widthSegments,t.heightSegments)}}var ud=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,pd=`#ifdef USE_ALPHAHASH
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
#endif`,fd=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,md=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,gd=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,_d=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,xd=`#ifdef USE_AOMAP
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
#endif`,vd=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,yd=`#ifdef USE_BATCHING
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
#endif`,Sd=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,bd=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Md=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Td=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Ed=`#ifdef USE_IRIDESCENCE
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
#endif`,Ad=`#ifdef USE_BUMPMAP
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
#endif`,wd=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Rd=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Cd=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Pd=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Id=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Ld=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,kd=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Dd=`#if defined( USE_COLOR_ALPHA )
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
#endif`,Ud=`#define PI 3.141592653589793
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
} // validated`,Nd=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,Od=`vec3 transformedNormal = objectNormal;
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
#endif`,Fd=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Bd=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,zd=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Hd=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Vd="gl_FragColor = linearToOutputTexel( gl_FragColor );",Gd=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Wd=`#ifdef USE_ENVMAP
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
#endif`,Xd=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,$d=`#ifdef USE_ENVMAP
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
#endif`,qd=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,jd=`#ifdef USE_ENVMAP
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
#endif`,Yd=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Kd=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Jd=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Zd=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Qd=`#ifdef USE_GRADIENTMAP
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
}`,tu=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,eu=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,nu=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,iu=`uniform bool receiveShadow;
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
#endif`,su=`#ifdef USE_ENVMAP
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
#endif`,ru=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,au=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,ou=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,lu=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,cu=`PhysicalMaterial material;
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
#endif`,hu=`struct PhysicalMaterial {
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
}`,du=`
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
#endif`,uu=`#if defined( RE_IndirectDiffuse )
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
#endif`,pu=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,fu=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,mu=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,gu=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,_u=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,xu=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,vu=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,yu=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,Su=`#if defined( USE_POINTS_UV )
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
#endif`,bu=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Mu=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Tu=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Eu=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Au=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,wu=`#ifdef USE_MORPHTARGETS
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
#endif`,Ru=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Cu=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,Pu=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,Iu=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Lu=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,ku=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Du=`#ifdef USE_NORMALMAP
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
#endif`,Uu=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Nu=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Ou=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Fu=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Bu=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,zu=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,Hu=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Vu=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Gu=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Wu=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Xu=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,$u=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,qu=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,ju=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Yu=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,Ku=`float getShadowMask() {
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
}`,Ju=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Zu=`#ifdef USE_SKINNING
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
#endif`,Qu=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,tp=`#ifdef USE_SKINNING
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
#endif`,ep=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,np=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,ip=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,sp=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,rp=`#ifdef USE_TRANSMISSION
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
#endif`,ap=`#ifdef USE_TRANSMISSION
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
#endif`,op=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,lp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,cp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,hp=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const dp=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,up=`uniform sampler2D t2D;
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
}`,pp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,fp=`#ifdef ENVMAP_TYPE_CUBE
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
}`,mp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,gp=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,_p=`#include <common>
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
}`,xp=`#if DEPTH_PACKING == 3200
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
}`,vp=`#define DISTANCE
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
}`,yp=`#define DISTANCE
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
}`,Sp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,bp=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Mp=`uniform float scale;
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
}`,Tp=`uniform vec3 diffuse;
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
}`,Ep=`#include <common>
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
}`,Ap=`uniform vec3 diffuse;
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
}`,wp=`#define LAMBERT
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
}`,Rp=`#define LAMBERT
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
}`,Cp=`#define MATCAP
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
}`,Pp=`#define MATCAP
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
}`,Ip=`#define NORMAL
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
}`,Lp=`#define NORMAL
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
}`,kp=`#define PHONG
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
}`,Dp=`#define PHONG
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
}`,Up=`#define STANDARD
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
}`,Np=`#define STANDARD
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
}`,Op=`#define TOON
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
}`,Fp=`#define TOON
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
}`,Bp=`uniform float size;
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
}`,zp=`uniform vec3 diffuse;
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
}`,Hp=`#include <common>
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
}`,Vp=`uniform vec3 color;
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
}`,Gp=`uniform float rotation;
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
}`,Wp=`uniform vec3 diffuse;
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
}`,Ft={alphahash_fragment:ud,alphahash_pars_fragment:pd,alphamap_fragment:fd,alphamap_pars_fragment:md,alphatest_fragment:gd,alphatest_pars_fragment:_d,aomap_fragment:xd,aomap_pars_fragment:vd,batching_pars_vertex:yd,batching_vertex:Sd,begin_vertex:bd,beginnormal_vertex:Md,bsdfs:Td,iridescence_fragment:Ed,bumpmap_pars_fragment:Ad,clipping_planes_fragment:wd,clipping_planes_pars_fragment:Rd,clipping_planes_pars_vertex:Cd,clipping_planes_vertex:Pd,color_fragment:Id,color_pars_fragment:Ld,color_pars_vertex:kd,color_vertex:Dd,common:Ud,cube_uv_reflection_fragment:Nd,defaultnormal_vertex:Od,displacementmap_pars_vertex:Fd,displacementmap_vertex:Bd,emissivemap_fragment:zd,emissivemap_pars_fragment:Hd,colorspace_fragment:Vd,colorspace_pars_fragment:Gd,envmap_fragment:Wd,envmap_common_pars_fragment:Xd,envmap_pars_fragment:$d,envmap_pars_vertex:qd,envmap_physical_pars_fragment:su,envmap_vertex:jd,fog_vertex:Yd,fog_pars_vertex:Kd,fog_fragment:Jd,fog_pars_fragment:Zd,gradientmap_pars_fragment:Qd,lightmap_pars_fragment:tu,lights_lambert_fragment:eu,lights_lambert_pars_fragment:nu,lights_pars_begin:iu,lights_toon_fragment:ru,lights_toon_pars_fragment:au,lights_phong_fragment:ou,lights_phong_pars_fragment:lu,lights_physical_fragment:cu,lights_physical_pars_fragment:hu,lights_fragment_begin:du,lights_fragment_maps:uu,lights_fragment_end:pu,logdepthbuf_fragment:fu,logdepthbuf_pars_fragment:mu,logdepthbuf_pars_vertex:gu,logdepthbuf_vertex:_u,map_fragment:xu,map_pars_fragment:vu,map_particle_fragment:yu,map_particle_pars_fragment:Su,metalnessmap_fragment:bu,metalnessmap_pars_fragment:Mu,morphinstance_vertex:Tu,morphcolor_vertex:Eu,morphnormal_vertex:Au,morphtarget_pars_vertex:wu,morphtarget_vertex:Ru,normal_fragment_begin:Cu,normal_fragment_maps:Pu,normal_pars_fragment:Iu,normal_pars_vertex:Lu,normal_vertex:ku,normalmap_pars_fragment:Du,clearcoat_normal_fragment_begin:Uu,clearcoat_normal_fragment_maps:Nu,clearcoat_pars_fragment:Ou,iridescence_pars_fragment:Fu,opaque_fragment:Bu,packing:zu,premultiplied_alpha_fragment:Hu,project_vertex:Vu,dithering_fragment:Gu,dithering_pars_fragment:Wu,roughnessmap_fragment:Xu,roughnessmap_pars_fragment:$u,shadowmap_pars_fragment:qu,shadowmap_pars_vertex:ju,shadowmap_vertex:Yu,shadowmask_pars_fragment:Ku,skinbase_vertex:Ju,skinning_pars_vertex:Zu,skinning_vertex:Qu,skinnormal_vertex:tp,specularmap_fragment:ep,specularmap_pars_fragment:np,tonemapping_fragment:ip,tonemapping_pars_fragment:sp,transmission_fragment:rp,transmission_pars_fragment:ap,uv_pars_fragment:op,uv_pars_vertex:lp,uv_vertex:cp,worldpos_vertex:hp,background_vert:dp,background_frag:up,backgroundCube_vert:pp,backgroundCube_frag:fp,cube_vert:mp,cube_frag:gp,depth_vert:_p,depth_frag:xp,distanceRGBA_vert:vp,distanceRGBA_frag:yp,equirect_vert:Sp,equirect_frag:bp,linedashed_vert:Mp,linedashed_frag:Tp,meshbasic_vert:Ep,meshbasic_frag:Ap,meshlambert_vert:wp,meshlambert_frag:Rp,meshmatcap_vert:Cp,meshmatcap_frag:Pp,meshnormal_vert:Ip,meshnormal_frag:Lp,meshphong_vert:kp,meshphong_frag:Dp,meshphysical_vert:Up,meshphysical_frag:Np,meshtoon_vert:Op,meshtoon_frag:Fp,points_vert:Bp,points_frag:zp,shadow_vert:Hp,shadow_frag:Vp,sprite_vert:Gp,sprite_frag:Wp},it={common:{diffuse:{value:new Nt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Ut},alphaMap:{value:null},alphaMapTransform:{value:new Ut},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Ut}},envmap:{envMap:{value:null},envMapRotation:{value:new Ut},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Ut}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Ut}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Ut},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Ut},normalScale:{value:new Zt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Ut},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Ut}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Ut}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Ut}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Nt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Nt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Ut},alphaTest:{value:0},uvTransform:{value:new Ut}},sprite:{diffuse:{value:new Nt(16777215)},opacity:{value:1},center:{value:new Zt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Ut},alphaMap:{value:null},alphaMapTransform:{value:new Ut},alphaTest:{value:0}}},En={basic:{uniforms:We([it.common,it.specularmap,it.envmap,it.aomap,it.lightmap,it.fog]),vertexShader:Ft.meshbasic_vert,fragmentShader:Ft.meshbasic_frag},lambert:{uniforms:We([it.common,it.specularmap,it.envmap,it.aomap,it.lightmap,it.emissivemap,it.bumpmap,it.normalmap,it.displacementmap,it.fog,it.lights,{emissive:{value:new Nt(0)}}]),vertexShader:Ft.meshlambert_vert,fragmentShader:Ft.meshlambert_frag},phong:{uniforms:We([it.common,it.specularmap,it.envmap,it.aomap,it.lightmap,it.emissivemap,it.bumpmap,it.normalmap,it.displacementmap,it.fog,it.lights,{emissive:{value:new Nt(0)},specular:{value:new Nt(1118481)},shininess:{value:30}}]),vertexShader:Ft.meshphong_vert,fragmentShader:Ft.meshphong_frag},standard:{uniforms:We([it.common,it.envmap,it.aomap,it.lightmap,it.emissivemap,it.bumpmap,it.normalmap,it.displacementmap,it.roughnessmap,it.metalnessmap,it.fog,it.lights,{emissive:{value:new Nt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Ft.meshphysical_vert,fragmentShader:Ft.meshphysical_frag},toon:{uniforms:We([it.common,it.aomap,it.lightmap,it.emissivemap,it.bumpmap,it.normalmap,it.displacementmap,it.gradientmap,it.fog,it.lights,{emissive:{value:new Nt(0)}}]),vertexShader:Ft.meshtoon_vert,fragmentShader:Ft.meshtoon_frag},matcap:{uniforms:We([it.common,it.bumpmap,it.normalmap,it.displacementmap,it.fog,{matcap:{value:null}}]),vertexShader:Ft.meshmatcap_vert,fragmentShader:Ft.meshmatcap_frag},points:{uniforms:We([it.points,it.fog]),vertexShader:Ft.points_vert,fragmentShader:Ft.points_frag},dashed:{uniforms:We([it.common,it.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Ft.linedashed_vert,fragmentShader:Ft.linedashed_frag},depth:{uniforms:We([it.common,it.displacementmap]),vertexShader:Ft.depth_vert,fragmentShader:Ft.depth_frag},normal:{uniforms:We([it.common,it.bumpmap,it.normalmap,it.displacementmap,{opacity:{value:1}}]),vertexShader:Ft.meshnormal_vert,fragmentShader:Ft.meshnormal_frag},sprite:{uniforms:We([it.sprite,it.fog]),vertexShader:Ft.sprite_vert,fragmentShader:Ft.sprite_frag},background:{uniforms:{uvTransform:{value:new Ut},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Ft.background_vert,fragmentShader:Ft.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Ut}},vertexShader:Ft.backgroundCube_vert,fragmentShader:Ft.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Ft.cube_vert,fragmentShader:Ft.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Ft.equirect_vert,fragmentShader:Ft.equirect_frag},distanceRGBA:{uniforms:We([it.common,it.displacementmap,{referencePosition:{value:new U},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Ft.distanceRGBA_vert,fragmentShader:Ft.distanceRGBA_frag},shadow:{uniforms:We([it.lights,it.fog,{color:{value:new Nt(0)},opacity:{value:1}}]),vertexShader:Ft.shadow_vert,fragmentShader:Ft.shadow_frag}};En.physical={uniforms:We([En.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Ut},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Ut},clearcoatNormalScale:{value:new Zt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Ut},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Ut},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Ut},sheen:{value:0},sheenColor:{value:new Nt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Ut},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Ut},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Ut},transmissionSamplerSize:{value:new Zt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Ut},attenuationDistance:{value:0},attenuationColor:{value:new Nt(0)},specularColor:{value:new Nt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Ut},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Ut},anisotropyVector:{value:new Zt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Ut}}]),vertexShader:Ft.meshphysical_vert,fragmentShader:Ft.meshphysical_frag};const Qs={r:0,b:0,g:0},fi=new Pn,Xp=new _e;function $p(s,t,e,n,i,r,a){const o=new Nt(0);let l=r===!0?0:1,c,h,u=null,d=0,p=null;function m(y){let v=y.isScene===!0?y.background:null;return v&&v.isTexture&&(v=(y.backgroundBlurriness>0?e:t).get(v)),v}function _(y){let v=!1;const x=m(y);x===null?f(o,l):x&&x.isColor&&(f(x,1),v=!0);const w=s.xr.getEnvironmentBlendMode();w==="additive"?n.buffers.color.setClear(0,0,0,1,a):w==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,a),(s.autoClear||v)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),s.clear(s.autoClearColor,s.autoClearDepth,s.autoClearStencil))}function g(y,v){const x=m(v);x&&(x.isCubeTexture||x.mapping===yr)?(h===void 0&&(h=new ft(new se(1,1,1),new oi({name:"BackgroundCubeMaterial",uniforms:ls(En.backgroundCube.uniforms),vertexShader:En.backgroundCube.vertexShader,fragmentShader:En.backgroundCube.fragmentShader,side:je,depthTest:!1,depthWrite:!1,fog:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(w,E,R){this.matrixWorld.copyPosition(R.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(h)),fi.copy(v.backgroundRotation),fi.x*=-1,fi.y*=-1,fi.z*=-1,x.isCubeTexture&&x.isRenderTargetTexture===!1&&(fi.y*=-1,fi.z*=-1),h.material.uniforms.envMap.value=x,h.material.uniforms.flipEnvMap.value=x.isCubeTexture&&x.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=v.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=v.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(Xp.makeRotationFromEuler(fi)),h.material.toneMapped=Kt.getTransfer(x.colorSpace)!==le,(u!==x||d!==x.version||p!==s.toneMapping)&&(h.material.needsUpdate=!0,u=x,d=x.version,p=s.toneMapping),h.layers.enableAll(),y.unshift(h,h.geometry,h.material,0,0,null)):x&&x.isTexture&&(c===void 0&&(c=new ft(new ze(2,2),new oi({name:"BackgroundMaterial",uniforms:ls(En.background.uniforms),vertexShader:En.background.vertexShader,fragmentShader:En.background.fragmentShader,side:ai,depthTest:!1,depthWrite:!1,fog:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(c)),c.material.uniforms.t2D.value=x,c.material.uniforms.backgroundIntensity.value=v.backgroundIntensity,c.material.toneMapped=Kt.getTransfer(x.colorSpace)!==le,x.matrixAutoUpdate===!0&&x.updateMatrix(),c.material.uniforms.uvTransform.value.copy(x.matrix),(u!==x||d!==x.version||p!==s.toneMapping)&&(c.material.needsUpdate=!0,u=x,d=x.version,p=s.toneMapping),c.layers.enableAll(),y.unshift(c,c.geometry,c.material,0,0,null))}function f(y,v){y.getRGB(Qs,lc(s)),n.buffers.color.setClear(Qs.r,Qs.g,Qs.b,v,a)}return{getClearColor:function(){return o},setClearColor:function(y,v=1){o.set(y),l=v,f(o,l)},getClearAlpha:function(){return l},setClearAlpha:function(y){l=y,f(o,l)},render:_,addToRenderList:g}}function qp(s,t){const e=s.getParameter(s.MAX_VERTEX_ATTRIBS),n={},i=d(null);let r=i,a=!1;function o(b,P,z,N,V){let Y=!1;const G=u(N,z,P);r!==G&&(r=G,c(r.object)),Y=p(b,N,z,V),Y&&m(b,N,z,V),V!==null&&t.update(V,s.ELEMENT_ARRAY_BUFFER),(Y||a)&&(a=!1,x(b,P,z,N),V!==null&&s.bindBuffer(s.ELEMENT_ARRAY_BUFFER,t.get(V).buffer))}function l(){return s.createVertexArray()}function c(b){return s.bindVertexArray(b)}function h(b){return s.deleteVertexArray(b)}function u(b,P,z){const N=z.wireframe===!0;let V=n[b.id];V===void 0&&(V={},n[b.id]=V);let Y=V[P.id];Y===void 0&&(Y={},V[P.id]=Y);let G=Y[N];return G===void 0&&(G=d(l()),Y[N]=G),G}function d(b){const P=[],z=[],N=[];for(let V=0;V<e;V++)P[V]=0,z[V]=0,N[V]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:P,enabledAttributes:z,attributeDivisors:N,object:b,attributes:{},index:null}}function p(b,P,z,N){const V=r.attributes,Y=P.attributes;let G=0;const Q=z.getAttributes();for(const W in Q)if(Q[W].location>=0){const ut=V[W];let Tt=Y[W];if(Tt===void 0&&(W==="instanceMatrix"&&b.instanceMatrix&&(Tt=b.instanceMatrix),W==="instanceColor"&&b.instanceColor&&(Tt=b.instanceColor)),ut===void 0||ut.attribute!==Tt||Tt&&ut.data!==Tt.data)return!0;G++}return r.attributesNum!==G||r.index!==N}function m(b,P,z,N){const V={},Y=P.attributes;let G=0;const Q=z.getAttributes();for(const W in Q)if(Q[W].location>=0){let ut=Y[W];ut===void 0&&(W==="instanceMatrix"&&b.instanceMatrix&&(ut=b.instanceMatrix),W==="instanceColor"&&b.instanceColor&&(ut=b.instanceColor));const Tt={};Tt.attribute=ut,ut&&ut.data&&(Tt.data=ut.data),V[W]=Tt,G++}r.attributes=V,r.attributesNum=G,r.index=N}function _(){const b=r.newAttributes;for(let P=0,z=b.length;P<z;P++)b[P]=0}function g(b){f(b,0)}function f(b,P){const z=r.newAttributes,N=r.enabledAttributes,V=r.attributeDivisors;z[b]=1,N[b]===0&&(s.enableVertexAttribArray(b),N[b]=1),V[b]!==P&&(s.vertexAttribDivisor(b,P),V[b]=P)}function y(){const b=r.newAttributes,P=r.enabledAttributes;for(let z=0,N=P.length;z<N;z++)P[z]!==b[z]&&(s.disableVertexAttribArray(z),P[z]=0)}function v(b,P,z,N,V,Y,G){G===!0?s.vertexAttribIPointer(b,P,z,V,Y):s.vertexAttribPointer(b,P,z,N,V,Y)}function x(b,P,z,N){_();const V=N.attributes,Y=z.getAttributes(),G=P.defaultAttributeValues;for(const Q in Y){const W=Y[Q];if(W.location>=0){let rt=V[Q];if(rt===void 0&&(Q==="instanceMatrix"&&b.instanceMatrix&&(rt=b.instanceMatrix),Q==="instanceColor"&&b.instanceColor&&(rt=b.instanceColor)),rt!==void 0){const ut=rt.normalized,Tt=rt.itemSize,Ht=t.get(rt);if(Ht===void 0)continue;const he=Ht.buffer,q=Ht.type,nt=Ht.bytesPerElement,yt=q===s.INT||q===s.UNSIGNED_INT||rt.gpuType===Ya;if(rt.isInterleavedBufferAttribute){const at=rt.data,Ct=at.stride,Lt=rt.offset;if(at.isInstancedInterleavedBuffer){for(let Vt=0;Vt<W.locationSize;Vt++)f(W.location+Vt,at.meshPerAttribute);b.isInstancedMesh!==!0&&N._maxInstanceCount===void 0&&(N._maxInstanceCount=at.meshPerAttribute*at.count)}else for(let Vt=0;Vt<W.locationSize;Vt++)g(W.location+Vt);s.bindBuffer(s.ARRAY_BUFFER,he);for(let Vt=0;Vt<W.locationSize;Vt++)v(W.location+Vt,Tt/W.locationSize,q,ut,Ct*nt,(Lt+Tt/W.locationSize*Vt)*nt,yt)}else{if(rt.isInstancedBufferAttribute){for(let at=0;at<W.locationSize;at++)f(W.location+at,rt.meshPerAttribute);b.isInstancedMesh!==!0&&N._maxInstanceCount===void 0&&(N._maxInstanceCount=rt.meshPerAttribute*rt.count)}else for(let at=0;at<W.locationSize;at++)g(W.location+at);s.bindBuffer(s.ARRAY_BUFFER,he);for(let at=0;at<W.locationSize;at++)v(W.location+at,Tt/W.locationSize,q,ut,Tt*nt,Tt/W.locationSize*at*nt,yt)}}else if(G!==void 0){const ut=G[Q];if(ut!==void 0)switch(ut.length){case 2:s.vertexAttrib2fv(W.location,ut);break;case 3:s.vertexAttrib3fv(W.location,ut);break;case 4:s.vertexAttrib4fv(W.location,ut);break;default:s.vertexAttrib1fv(W.location,ut)}}}}y()}function w(){C();for(const b in n){const P=n[b];for(const z in P){const N=P[z];for(const V in N)h(N[V].object),delete N[V];delete P[z]}delete n[b]}}function E(b){if(n[b.id]===void 0)return;const P=n[b.id];for(const z in P){const N=P[z];for(const V in N)h(N[V].object),delete N[V];delete P[z]}delete n[b.id]}function R(b){for(const P in n){const z=n[P];if(z[b.id]===void 0)continue;const N=z[b.id];for(const V in N)h(N[V].object),delete N[V];delete z[b.id]}}function C(){T(),a=!0,r!==i&&(r=i,c(r.object))}function T(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:o,reset:C,resetDefaultState:T,dispose:w,releaseStatesOfGeometry:E,releaseStatesOfProgram:R,initAttributes:_,enableAttribute:g,disableUnusedAttributes:y}}function jp(s,t,e){let n;function i(c){n=c}function r(c,h){s.drawArrays(n,c,h),e.update(h,n,1)}function a(c,h,u){u!==0&&(s.drawArraysInstanced(n,c,h,u),e.update(h,n,u))}function o(c,h,u){if(u===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,h,0,u);let p=0;for(let m=0;m<u;m++)p+=h[m];e.update(p,n,1)}function l(c,h,u,d){if(u===0)return;const p=t.get("WEBGL_multi_draw");if(p===null)for(let m=0;m<c.length;m++)a(c[m],h[m],d[m]);else{p.multiDrawArraysInstancedWEBGL(n,c,0,h,0,d,0,u);let m=0;for(let _=0;_<u;_++)m+=h[_]*d[_];e.update(m,n,1)}}this.setMode=i,this.render=r,this.renderInstances=a,this.renderMultiDraw=o,this.renderMultiDrawInstances=l}function Yp(s,t,e,n){let i;function r(){if(i!==void 0)return i;if(t.has("EXT_texture_filter_anisotropic")===!0){const R=t.get("EXT_texture_filter_anisotropic");i=s.getParameter(R.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function a(R){return!(R!==yn&&n.convert(R)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(R){const C=R===Ps&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(R!==Xn&&n.convert(R)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_TYPE)&&R!==wn&&!C)}function l(R){if(R==="highp"){if(s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.HIGH_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.HIGH_FLOAT).precision>0)return"highp";R="mediump"}return R==="mediump"&&s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.MEDIUM_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp";const h=l(c);h!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);const u=e.logarithmicDepthBuffer===!0,d=e.reverseDepthBuffer===!0&&t.has("EXT_clip_control"),p=s.getParameter(s.MAX_TEXTURE_IMAGE_UNITS),m=s.getParameter(s.MAX_VERTEX_TEXTURE_IMAGE_UNITS),_=s.getParameter(s.MAX_TEXTURE_SIZE),g=s.getParameter(s.MAX_CUBE_MAP_TEXTURE_SIZE),f=s.getParameter(s.MAX_VERTEX_ATTRIBS),y=s.getParameter(s.MAX_VERTEX_UNIFORM_VECTORS),v=s.getParameter(s.MAX_VARYING_VECTORS),x=s.getParameter(s.MAX_FRAGMENT_UNIFORM_VECTORS),w=m>0,E=s.getParameter(s.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:u,reverseDepthBuffer:d,maxTextures:p,maxVertexTextures:m,maxTextureSize:_,maxCubemapSize:g,maxAttributes:f,maxVertexUniforms:y,maxVaryings:v,maxFragmentUniforms:x,vertexTextures:w,maxSamples:E}}function Kp(s){const t=this;let e=null,n=0,i=!1,r=!1;const a=new gi,o=new Ut,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,d){const p=u.length!==0||d||n!==0||i;return i=d,n=u.length,p},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,d){e=h(u,d,0)},this.setState=function(u,d,p){const m=u.clippingPlanes,_=u.clipIntersection,g=u.clipShadows,f=s.get(u);if(!i||m===null||m.length===0||r&&!g)r?h(null):c();else{const y=r?0:n,v=y*4;let x=f.clippingState||null;l.value=x,x=h(m,d,v,p);for(let w=0;w!==v;++w)x[w]=e[w];f.clippingState=x,this.numIntersection=_?this.numPlanes:0,this.numPlanes+=y}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(u,d,p,m){const _=u!==null?u.length:0;let g=null;if(_!==0){if(g=l.value,m!==!0||g===null){const f=p+_*4,y=d.matrixWorldInverse;o.getNormalMatrix(y),(g===null||g.length<f)&&(g=new Float32Array(f));for(let v=0,x=p;v!==_;++v,x+=4)a.copy(u[v]).applyMatrix4(y,o),a.normal.toArray(g,x),g[x+3]=a.constant}l.value=g,l.needsUpdate=!0}return t.numPlanes=_,t.numIntersection=0,g}}function Jp(s){let t=new WeakMap;function e(a,o){return o===ma?a.mapping=is:o===ga&&(a.mapping=ss),a}function n(a){if(a&&a.isTexture){const o=a.mapping;if(o===ma||o===ga)if(t.has(a)){const l=t.get(a).texture;return e(l,a.mapping)}else{const l=a.image;if(l&&l.height>0){const c=new ld(l.height);return c.fromEquirectangularTexture(s,a),t.set(a,c),a.addEventListener("dispose",i),e(c.texture,a.mapping)}else return null}}return a}function i(a){const o=a.target;o.removeEventListener("dispose",i);const l=t.get(o);l!==void 0&&(t.delete(o),l.dispose())}function r(){t=new WeakMap}return{get:n,dispose:r}}class uc extends cc{constructor(t=-1,e=1,n=1,i=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=i,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,i,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,i=(this.top+this.bottom)/2;let r=n-t,a=n+t,o=i+e,l=i-e;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}}const Yi=4,Ko=[.125,.215,.35,.446,.526,.582],vi=20,Yr=new uc,Jo=new Nt;let Kr=null,Jr=0,Zr=0,Qr=!1;const _i=(1+Math.sqrt(5))/2,Vi=1/_i,Zo=[new U(-_i,Vi,0),new U(_i,Vi,0),new U(-Vi,0,_i),new U(Vi,0,_i),new U(0,_i,-Vi),new U(0,_i,Vi),new U(-1,1,-1),new U(1,1,-1),new U(-1,1,1),new U(1,1,1)];class Xa{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,n=.1,i=100){Kr=this._renderer.getRenderTarget(),Jr=this._renderer.getActiveCubeFace(),Zr=this._renderer.getActiveMipmapLevel(),Qr=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);const r=this._allocateTargets();return r.depthBuffer=!0,this._sceneToCubeUV(t,n,i,r),e>0&&this._blur(r,0,0,e),this._applyPMREM(r),this._cleanup(r),r}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=el(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=tl(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(Kr,Jr,Zr),this._renderer.xr.enabled=Qr,t.scissorTest=!1,tr(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===is||t.mapping===ss?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),Kr=this._renderer.getRenderTarget(),Jr=this._renderer.getActiveCubeFace(),Zr=this._renderer.getActiveMipmapLevel(),Qr=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const n=e||this._allocateTargets();return this._textureToCubeUV(t,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){const t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,n={magFilter:An,minFilter:An,generateMipmaps:!1,type:Ps,format:yn,colorSpace:cs,depthBuffer:!1},i=Qo(t,e,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Qo(t,e,n);const{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=Zp(r)),this._blurMaterial=Qp(r,t,e)}return i}_compileMaterial(t){const e=new ft(this._lodPlanes[0],t);this._renderer.compile(e,Yr)}_sceneToCubeUV(t,e,n,i){const o=new en(90,1,e,n),l=[1,-1,1,1,1,1],c=[1,1,1,-1,-1,-1],h=this._renderer,u=h.autoClear,d=h.toneMapping;h.getClearColor(Jo),h.toneMapping=ri,h.autoClear=!1;const p=new Ce({name:"PMREM.Background",side:je,depthWrite:!1,depthTest:!1}),m=new ft(new se,p);let _=!1;const g=t.background;g?g.isColor&&(p.color.copy(g),t.background=null,_=!0):(p.color.copy(Jo),_=!0);for(let f=0;f<6;f++){const y=f%3;y===0?(o.up.set(0,l[f],0),o.lookAt(c[f],0,0)):y===1?(o.up.set(0,0,l[f]),o.lookAt(0,c[f],0)):(o.up.set(0,l[f],0),o.lookAt(0,0,c[f]));const v=this._cubeSize;tr(i,y*v,f>2?v:0,v,v),h.setRenderTarget(i),_&&h.render(m,o),h.render(t,o)}m.geometry.dispose(),m.material.dispose(),h.toneMapping=d,h.autoClear=u,t.background=g}_textureToCubeUV(t,e){const n=this._renderer,i=t.mapping===is||t.mapping===ss;i?(this._cubemapMaterial===null&&(this._cubemapMaterial=el()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=tl());const r=i?this._cubemapMaterial:this._equirectMaterial,a=new ft(this._lodPlanes[0],r),o=r.uniforms;o.envMap.value=t;const l=this._cubeSize;tr(e,0,0,3*l,2*l),n.setRenderTarget(e),n.render(a,Yr)}_applyPMREM(t){const e=this._renderer,n=e.autoClear;e.autoClear=!1;const i=this._lodPlanes.length;for(let r=1;r<i;r++){const a=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),o=Zo[(i-r-1)%Zo.length];this._blur(t,r-1,r,a,o)}e.autoClear=n}_blur(t,e,n,i,r){const a=this._pingPongRenderTarget;this._halfBlur(t,a,e,n,i,"latitudinal",r),this._halfBlur(a,t,n,n,i,"longitudinal",r)}_halfBlur(t,e,n,i,r,a,o){const l=this._renderer,c=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const h=3,u=new ft(this._lodPlanes[i],c),d=c.uniforms,p=this._sizeLods[n]-1,m=isFinite(r)?Math.PI/(2*p):2*Math.PI/(2*vi-1),_=r/m,g=isFinite(r)?1+Math.floor(h*_):vi;g>vi&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${g} samples when the maximum is set to ${vi}`);const f=[];let y=0;for(let R=0;R<vi;++R){const C=R/_,T=Math.exp(-C*C/2);f.push(T),R===0?y+=T:R<g&&(y+=2*T)}for(let R=0;R<f.length;R++)f[R]=f[R]/y;d.envMap.value=t.texture,d.samples.value=g,d.weights.value=f,d.latitudinal.value=a==="latitudinal",o&&(d.poleAxis.value=o);const{_lodMax:v}=this;d.dTheta.value=m,d.mipInt.value=v-n;const x=this._sizeLods[i],w=3*x*(i>v-Yi?i-v+Yi:0),E=4*(this._cubeSize-x);tr(e,w,E,3*x,2*x),l.setRenderTarget(e),l.render(u,Yr)}}function Zp(s){const t=[],e=[],n=[];let i=s;const r=s-Yi+1+Ko.length;for(let a=0;a<r;a++){const o=Math.pow(2,i);e.push(o);let l=1/o;a>s-Yi?l=Ko[a-s+Yi-1]:a===0&&(l=0),n.push(l);const c=1/(o-2),h=-c,u=1+c,d=[h,h,u,h,u,u,h,h,u,u,h,u],p=6,m=6,_=3,g=2,f=1,y=new Float32Array(_*m*p),v=new Float32Array(g*m*p),x=new Float32Array(f*m*p);for(let E=0;E<p;E++){const R=E%3*2/3-1,C=E>2?0:-1,T=[R,C,0,R+2/3,C,0,R+2/3,C+1,0,R,C,0,R+2/3,C+1,0,R,C+1,0];y.set(T,_*m*E),v.set(d,g*m*E);const b=[E,E,E,E,E,E];x.set(b,f*m*E)}const w=new rn;w.setAttribute("position",new sn(y,_)),w.setAttribute("uv",new sn(v,g)),w.setAttribute("faceIndex",new sn(x,f)),t.push(w),i>Yi&&i--}return{lodPlanes:t,sizeLods:e,sigmas:n}}function Qo(s,t,e){const n=new Ti(s,t,e);return n.texture.mapping=yr,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function tr(s,t,e,n,i){s.viewport.set(t,e,n,i),s.scissor.set(t,e,n,i)}function Qp(s,t,e){const n=new Float32Array(vi),i=new U(0,1,0);return new oi({name:"SphericalGaussianBlur",defines:{n:vi,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${s}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:i}},vertexShader:ro(),fragmentShader:`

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
		`,blending:si,depthTest:!1,depthWrite:!1})}function tl(){return new oi({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:ro(),fragmentShader:`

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
		`,blending:si,depthTest:!1,depthWrite:!1})}function el(){return new oi({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:ro(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:si,depthTest:!1,depthWrite:!1})}function ro(){return`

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
	`}function tf(s){let t=new WeakMap,e=null;function n(o){if(o&&o.isTexture){const l=o.mapping,c=l===ma||l===ga,h=l===is||l===ss;if(c||h){let u=t.get(o);const d=u!==void 0?u.texture.pmremVersion:0;if(o.isRenderTargetTexture&&o.pmremVersion!==d)return e===null&&(e=new Xa(s)),u=c?e.fromEquirectangular(o,u):e.fromCubemap(o,u),u.texture.pmremVersion=o.pmremVersion,t.set(o,u),u.texture;if(u!==void 0)return u.texture;{const p=o.image;return c&&p&&p.height>0||h&&p&&i(p)?(e===null&&(e=new Xa(s)),u=c?e.fromEquirectangular(o):e.fromCubemap(o),u.texture.pmremVersion=o.pmremVersion,t.set(o,u),o.addEventListener("dispose",r),u.texture):null}}}return o}function i(o){let l=0;const c=6;for(let h=0;h<c;h++)o[h]!==void 0&&l++;return l===c}function r(o){const l=o.target;l.removeEventListener("dispose",r);const c=t.get(l);c!==void 0&&(t.delete(l),c.dispose())}function a(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:n,dispose:a}}function ef(s){const t={};function e(n){if(t[n]!==void 0)return t[n];let i;switch(n){case"WEBGL_depth_texture":i=s.getExtension("WEBGL_depth_texture")||s.getExtension("MOZ_WEBGL_depth_texture")||s.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":i=s.getExtension("EXT_texture_filter_anisotropic")||s.getExtension("MOZ_EXT_texture_filter_anisotropic")||s.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":i=s.getExtension("WEBGL_compressed_texture_s3tc")||s.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||s.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":i=s.getExtension("WEBGL_compressed_texture_pvrtc")||s.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:i=s.getExtension(n)}return t[n]=i,i}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){const i=e(n);return i===null&&Ms("THREE.WebGLRenderer: "+n+" extension not supported."),i}}}function nf(s,t,e,n){const i={},r=new WeakMap;function a(u){const d=u.target;d.index!==null&&t.remove(d.index);for(const m in d.attributes)t.remove(d.attributes[m]);for(const m in d.morphAttributes){const _=d.morphAttributes[m];for(let g=0,f=_.length;g<f;g++)t.remove(_[g])}d.removeEventListener("dispose",a),delete i[d.id];const p=r.get(d);p&&(t.remove(p),r.delete(d)),n.releaseStatesOfGeometry(d),d.isInstancedBufferGeometry===!0&&delete d._maxInstanceCount,e.memory.geometries--}function o(u,d){return i[d.id]===!0||(d.addEventListener("dispose",a),i[d.id]=!0,e.memory.geometries++),d}function l(u){const d=u.attributes;for(const m in d)t.update(d[m],s.ARRAY_BUFFER);const p=u.morphAttributes;for(const m in p){const _=p[m];for(let g=0,f=_.length;g<f;g++)t.update(_[g],s.ARRAY_BUFFER)}}function c(u){const d=[],p=u.index,m=u.attributes.position;let _=0;if(p!==null){const y=p.array;_=p.version;for(let v=0,x=y.length;v<x;v+=3){const w=y[v+0],E=y[v+1],R=y[v+2];d.push(w,E,E,R,R,w)}}else if(m!==void 0){const y=m.array;_=m.version;for(let v=0,x=y.length/3-1;v<x;v+=3){const w=v+0,E=v+1,R=v+2;d.push(w,E,E,R,R,w)}}else return;const g=new(ec(d)?oc:ac)(d,1);g.version=_;const f=r.get(u);f&&t.remove(f),r.set(u,g)}function h(u){const d=r.get(u);if(d){const p=u.index;p!==null&&d.version<p.version&&c(u)}else c(u);return r.get(u)}return{get:o,update:l,getWireframeAttribute:h}}function sf(s,t,e){let n;function i(d){n=d}let r,a;function o(d){r=d.type,a=d.bytesPerElement}function l(d,p){s.drawElements(n,p,r,d*a),e.update(p,n,1)}function c(d,p,m){m!==0&&(s.drawElementsInstanced(n,p,r,d*a,m),e.update(p,n,m))}function h(d,p,m){if(m===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,p,0,r,d,0,m);let g=0;for(let f=0;f<m;f++)g+=p[f];e.update(g,n,1)}function u(d,p,m,_){if(m===0)return;const g=t.get("WEBGL_multi_draw");if(g===null)for(let f=0;f<d.length;f++)c(d[f]/a,p[f],_[f]);else{g.multiDrawElementsInstancedWEBGL(n,p,0,r,d,0,_,0,m);let f=0;for(let y=0;y<m;y++)f+=p[y]*_[y];e.update(f,n,1)}}this.setMode=i,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h,this.renderMultiDrawInstances=u}function rf(s){const t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(e.calls++,a){case s.TRIANGLES:e.triangles+=o*(r/3);break;case s.LINES:e.lines+=o*(r/2);break;case s.LINE_STRIP:e.lines+=o*(r-1);break;case s.LINE_LOOP:e.lines+=o*r;break;case s.POINTS:e.points+=o*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",a);break}}function i(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:i,update:n}}function af(s,t,e){const n=new WeakMap,i=new Me;function r(a,o,l){const c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=h!==void 0?h.length:0;let d=n.get(o);if(d===void 0||d.count!==u){let T=function(){R.dispose(),n.delete(o),o.removeEventListener("dispose",T)};d!==void 0&&d.texture.dispose();const p=o.morphAttributes.position!==void 0,m=o.morphAttributes.normal!==void 0,_=o.morphAttributes.color!==void 0,g=o.morphAttributes.position||[],f=o.morphAttributes.normal||[],y=o.morphAttributes.color||[];let v=0;p===!0&&(v=1),m===!0&&(v=2),_===!0&&(v=3);let x=o.attributes.position.count*v,w=1;x>t.maxTextureSize&&(w=Math.ceil(x/t.maxTextureSize),x=t.maxTextureSize);const E=new Float32Array(x*w*4*u),R=new ic(E,x,w,u);R.type=wn,R.needsUpdate=!0;const C=v*4;for(let b=0;b<u;b++){const P=g[b],z=f[b],N=y[b],V=x*w*4*b;for(let Y=0;Y<P.count;Y++){const G=Y*C;p===!0&&(i.fromBufferAttribute(P,Y),E[V+G+0]=i.x,E[V+G+1]=i.y,E[V+G+2]=i.z,E[V+G+3]=0),m===!0&&(i.fromBufferAttribute(z,Y),E[V+G+4]=i.x,E[V+G+5]=i.y,E[V+G+6]=i.z,E[V+G+7]=0),_===!0&&(i.fromBufferAttribute(N,Y),E[V+G+8]=i.x,E[V+G+9]=i.y,E[V+G+10]=i.z,E[V+G+11]=N.itemSize===4?i.w:1)}}d={count:u,texture:R,size:new Zt(x,w)},n.set(o,d),o.addEventListener("dispose",T)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(s,"morphTexture",a.morphTexture,e);else{let p=0;for(let _=0;_<c.length;_++)p+=c[_];const m=o.morphTargetsRelative?1:1-p;l.getUniforms().setValue(s,"morphTargetBaseInfluence",m),l.getUniforms().setValue(s,"morphTargetInfluences",c)}l.getUniforms().setValue(s,"morphTargetsTexture",d.texture,e),l.getUniforms().setValue(s,"morphTargetsTextureSize",d.size)}return{update:r}}function of(s,t,e,n){let i=new WeakMap;function r(l){const c=n.render.frame,h=l.geometry,u=t.get(l,h);if(i.get(u)!==c&&(t.update(u),i.set(u,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",o)===!1&&l.addEventListener("dispose",o),i.get(l)!==c&&(e.update(l.instanceMatrix,s.ARRAY_BUFFER),l.instanceColor!==null&&e.update(l.instanceColor,s.ARRAY_BUFFER),i.set(l,c))),l.isSkinnedMesh){const d=l.skeleton;i.get(d)!==c&&(d.update(),i.set(d,c))}return u}function a(){i=new WeakMap}function o(l){const c=l.target;c.removeEventListener("dispose",o),e.remove(c.instanceMatrix),c.instanceColor!==null&&e.remove(c.instanceColor)}return{update:r,dispose:a}}class pc extends Ve{constructor(t,e,n,i,r,a,o,l,c,h=Zi){if(h!==Zi&&h!==as)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&h===Zi&&(n=Mi),n===void 0&&h===as&&(n=rs),super(null,i,r,a,o,l,h,n,c),this.isDepthTexture=!0,this.image={width:t,height:e},this.magFilter=o!==void 0?o:nn,this.minFilter=l!==void 0?l:nn,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.compareFunction=t.compareFunction,this}toJSON(t){const e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}}const fc=new Ve,nl=new pc(1,1),mc=new ic,gc=new Xh,_c=new hc,il=[],sl=[],rl=new Float32Array(16),al=new Float32Array(9),ol=new Float32Array(4);function hs(s,t,e){const n=s[0];if(n<=0||n>0)return s;const i=t*e;let r=il[i];if(r===void 0&&(r=new Float32Array(i),il[i]=r),t!==0){n.toArray(r,0);for(let a=1,o=0;a!==t;++a)o+=e,s[a].toArray(r,o)}return r}function Ie(s,t){if(s.length!==t.length)return!1;for(let e=0,n=s.length;e<n;e++)if(s[e]!==t[e])return!1;return!0}function Le(s,t){for(let e=0,n=t.length;e<n;e++)s[e]=t[e]}function br(s,t){let e=sl[t];e===void 0&&(e=new Int32Array(t),sl[t]=e);for(let n=0;n!==t;++n)e[n]=s.allocateTextureUnit();return e}function lf(s,t){const e=this.cache;e[0]!==t&&(s.uniform1f(this.addr,t),e[0]=t)}function cf(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ie(e,t))return;s.uniform2fv(this.addr,t),Le(e,t)}}function hf(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(s.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Ie(e,t))return;s.uniform3fv(this.addr,t),Le(e,t)}}function df(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ie(e,t))return;s.uniform4fv(this.addr,t),Le(e,t)}}function uf(s,t){const e=this.cache,n=t.elements;if(n===void 0){if(Ie(e,t))return;s.uniformMatrix2fv(this.addr,!1,t),Le(e,t)}else{if(Ie(e,n))return;ol.set(n),s.uniformMatrix2fv(this.addr,!1,ol),Le(e,n)}}function pf(s,t){const e=this.cache,n=t.elements;if(n===void 0){if(Ie(e,t))return;s.uniformMatrix3fv(this.addr,!1,t),Le(e,t)}else{if(Ie(e,n))return;al.set(n),s.uniformMatrix3fv(this.addr,!1,al),Le(e,n)}}function ff(s,t){const e=this.cache,n=t.elements;if(n===void 0){if(Ie(e,t))return;s.uniformMatrix4fv(this.addr,!1,t),Le(e,t)}else{if(Ie(e,n))return;rl.set(n),s.uniformMatrix4fv(this.addr,!1,rl),Le(e,n)}}function mf(s,t){const e=this.cache;e[0]!==t&&(s.uniform1i(this.addr,t),e[0]=t)}function gf(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ie(e,t))return;s.uniform2iv(this.addr,t),Le(e,t)}}function _f(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ie(e,t))return;s.uniform3iv(this.addr,t),Le(e,t)}}function xf(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ie(e,t))return;s.uniform4iv(this.addr,t),Le(e,t)}}function vf(s,t){const e=this.cache;e[0]!==t&&(s.uniform1ui(this.addr,t),e[0]=t)}function yf(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ie(e,t))return;s.uniform2uiv(this.addr,t),Le(e,t)}}function Sf(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ie(e,t))return;s.uniform3uiv(this.addr,t),Le(e,t)}}function bf(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ie(e,t))return;s.uniform4uiv(this.addr,t),Le(e,t)}}function Mf(s,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i);let r;this.type===s.SAMPLER_2D_SHADOW?(nl.compareFunction=tc,r=nl):r=fc,e.setTexture2D(t||r,i)}function Tf(s,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTexture3D(t||gc,i)}function Ef(s,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTextureCube(t||_c,i)}function Af(s,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTexture2DArray(t||mc,i)}function wf(s){switch(s){case 5126:return lf;case 35664:return cf;case 35665:return hf;case 35666:return df;case 35674:return uf;case 35675:return pf;case 35676:return ff;case 5124:case 35670:return mf;case 35667:case 35671:return gf;case 35668:case 35672:return _f;case 35669:case 35673:return xf;case 5125:return vf;case 36294:return yf;case 36295:return Sf;case 36296:return bf;case 35678:case 36198:case 36298:case 36306:case 35682:return Mf;case 35679:case 36299:case 36307:return Tf;case 35680:case 36300:case 36308:case 36293:return Ef;case 36289:case 36303:case 36311:case 36292:return Af}}function Rf(s,t){s.uniform1fv(this.addr,t)}function Cf(s,t){const e=hs(t,this.size,2);s.uniform2fv(this.addr,e)}function Pf(s,t){const e=hs(t,this.size,3);s.uniform3fv(this.addr,e)}function If(s,t){const e=hs(t,this.size,4);s.uniform4fv(this.addr,e)}function Lf(s,t){const e=hs(t,this.size,4);s.uniformMatrix2fv(this.addr,!1,e)}function kf(s,t){const e=hs(t,this.size,9);s.uniformMatrix3fv(this.addr,!1,e)}function Df(s,t){const e=hs(t,this.size,16);s.uniformMatrix4fv(this.addr,!1,e)}function Uf(s,t){s.uniform1iv(this.addr,t)}function Nf(s,t){s.uniform2iv(this.addr,t)}function Of(s,t){s.uniform3iv(this.addr,t)}function Ff(s,t){s.uniform4iv(this.addr,t)}function Bf(s,t){s.uniform1uiv(this.addr,t)}function zf(s,t){s.uniform2uiv(this.addr,t)}function Hf(s,t){s.uniform3uiv(this.addr,t)}function Vf(s,t){s.uniform4uiv(this.addr,t)}function Gf(s,t,e){const n=this.cache,i=t.length,r=br(e,i);Ie(n,r)||(s.uniform1iv(this.addr,r),Le(n,r));for(let a=0;a!==i;++a)e.setTexture2D(t[a]||fc,r[a])}function Wf(s,t,e){const n=this.cache,i=t.length,r=br(e,i);Ie(n,r)||(s.uniform1iv(this.addr,r),Le(n,r));for(let a=0;a!==i;++a)e.setTexture3D(t[a]||gc,r[a])}function Xf(s,t,e){const n=this.cache,i=t.length,r=br(e,i);Ie(n,r)||(s.uniform1iv(this.addr,r),Le(n,r));for(let a=0;a!==i;++a)e.setTextureCube(t[a]||_c,r[a])}function $f(s,t,e){const n=this.cache,i=t.length,r=br(e,i);Ie(n,r)||(s.uniform1iv(this.addr,r),Le(n,r));for(let a=0;a!==i;++a)e.setTexture2DArray(t[a]||mc,r[a])}function qf(s){switch(s){case 5126:return Rf;case 35664:return Cf;case 35665:return Pf;case 35666:return If;case 35674:return Lf;case 35675:return kf;case 35676:return Df;case 5124:case 35670:return Uf;case 35667:case 35671:return Nf;case 35668:case 35672:return Of;case 35669:case 35673:return Ff;case 5125:return Bf;case 36294:return zf;case 36295:return Hf;case 36296:return Vf;case 35678:case 36198:case 36298:case 36306:case 35682:return Gf;case 35679:case 36299:case 36307:return Wf;case 35680:case 36300:case 36308:case 36293:return Xf;case 36289:case 36303:case 36311:case 36292:return $f}}class jf{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=wf(e.type)}}class Yf{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=qf(e.type)}}class Kf{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){const i=this.seq;for(let r=0,a=i.length;r!==a;++r){const o=i[r];o.setValue(t,e[o.id],n)}}}const ta=/(\w+)(\])?(\[|\.)?/g;function ll(s,t){s.seq.push(t),s.map[t.id]=t}function Jf(s,t,e){const n=s.name,i=n.length;for(ta.lastIndex=0;;){const r=ta.exec(n),a=ta.lastIndex;let o=r[1];const l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===i){ll(e,c===void 0?new jf(o,s,t):new Yf(o,s,t));break}else{let u=e.map[o];u===void 0&&(u=new Kf(o),ll(e,u)),e=u}}}class dr{constructor(t,e){this.seq=[],this.map={};const n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let i=0;i<n;++i){const r=t.getActiveUniform(e,i),a=t.getUniformLocation(e,r.name);Jf(r,a,this)}}setValue(t,e,n,i){const r=this.map[e];r!==void 0&&r.setValue(t,n,i)}setOptional(t,e,n){const i=e[n];i!==void 0&&this.setValue(t,n,i)}static upload(t,e,n,i){for(let r=0,a=e.length;r!==a;++r){const o=e[r],l=n[o.id];l.needsUpdate!==!1&&o.setValue(t,l.value,i)}}static seqWithValue(t,e){const n=[];for(let i=0,r=t.length;i!==r;++i){const a=t[i];a.id in e&&n.push(a)}return n}}function cl(s,t,e){const n=s.createShader(t);return s.shaderSource(n,e),s.compileShader(n),n}const Zf=37297;let Qf=0;function tm(s,t){const e=s.split(`
`),n=[],i=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let a=i;a<r;a++){const o=a+1;n.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return n.join(`
`)}const hl=new Ut;function em(s){Kt._getMatrix(hl,Kt.workingColorSpace,s);const t=`mat3( ${hl.elements.map(e=>e.toFixed(4))} )`;switch(Kt.getTransfer(s)){case Sr:return[t,"LinearTransferOETF"];case le:return[t,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",s),[t,"LinearTransferOETF"]}}function dl(s,t,e){const n=s.getShaderParameter(t,s.COMPILE_STATUS),i=s.getShaderInfoLog(t).trim();if(n&&i==="")return"";const r=/ERROR: 0:(\d+)/.exec(i);if(r){const a=parseInt(r[1]);return e.toUpperCase()+`

`+i+`

`+tm(s.getShaderSource(t),a)}else return i}function nm(s,t){const e=em(t);return[`vec4 ${s}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}function im(s,t){let e;switch(t){case th:e="Linear";break;case eh:e="Reinhard";break;case nh:e="Cineon";break;case Vl:e="ACESFilmic";break;case sh:e="AgX";break;case rh:e="Neutral";break;case ih:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+s+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}const er=new U;function sm(){Kt.getLuminanceCoefficients(er);const s=er.x.toFixed(4),t=er.y.toFixed(4),e=er.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${s}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function rm(s){return[s.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",s.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Ts).join(`
`)}function am(s){const t=[];for(const e in s){const n=s[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function om(s,t){const e={},n=s.getProgramParameter(t,s.ACTIVE_ATTRIBUTES);for(let i=0;i<n;i++){const r=s.getActiveAttrib(t,i),a=r.name;let o=1;r.type===s.FLOAT_MAT2&&(o=2),r.type===s.FLOAT_MAT3&&(o=3),r.type===s.FLOAT_MAT4&&(o=4),e[a]={type:r.type,location:s.getAttribLocation(t,a),locationSize:o}}return e}function Ts(s){return s!==""}function ul(s,t){const e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return s.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function pl(s,t){return s.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}const lm=/^[ \t]*#include +<([\w\d./]+)>/gm;function $a(s){return s.replace(lm,hm)}const cm=new Map;function hm(s,t){let e=Ft[t];if(e===void 0){const n=cm.get(t);if(n!==void 0)e=Ft[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,n);else throw new Error("Can not resolve #include <"+t+">")}return $a(e)}const dm=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function fl(s){return s.replace(dm,um)}function um(s,t,e,n){let i="";for(let r=parseInt(t);r<parseInt(e);r++)i+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return i}function ml(s){let t=`precision ${s.precision} float;
	precision ${s.precision} int;
	precision ${s.precision} sampler2D;
	precision ${s.precision} samplerCube;
	precision ${s.precision} sampler3D;
	precision ${s.precision} sampler2DArray;
	precision ${s.precision} sampler2DShadow;
	precision ${s.precision} samplerCubeShadow;
	precision ${s.precision} sampler2DArrayShadow;
	precision ${s.precision} isampler2D;
	precision ${s.precision} isampler3D;
	precision ${s.precision} isamplerCube;
	precision ${s.precision} isampler2DArray;
	precision ${s.precision} usampler2D;
	precision ${s.precision} usampler3D;
	precision ${s.precision} usamplerCube;
	precision ${s.precision} usampler2DArray;
	`;return s.precision==="highp"?t+=`
#define HIGH_PRECISION`:s.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:s.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}function pm(s){let t="SHADOWMAP_TYPE_BASIC";return s.shadowMapType===Bl?t="SHADOWMAP_TYPE_PCF":s.shadowMapType===zl?t="SHADOWMAP_TYPE_PCF_SOFT":s.shadowMapType===zn&&(t="SHADOWMAP_TYPE_VSM"),t}function fm(s){let t="ENVMAP_TYPE_CUBE";if(s.envMap)switch(s.envMapMode){case is:case ss:t="ENVMAP_TYPE_CUBE";break;case yr:t="ENVMAP_TYPE_CUBE_UV";break}return t}function mm(s){let t="ENVMAP_MODE_REFLECTION";if(s.envMap)switch(s.envMapMode){case ss:t="ENVMAP_MODE_REFRACTION";break}return t}function gm(s){let t="ENVMAP_BLENDING_NONE";if(s.envMap)switch(s.combine){case Hl:t="ENVMAP_BLENDING_MULTIPLY";break;case Zc:t="ENVMAP_BLENDING_MIX";break;case Qc:t="ENVMAP_BLENDING_ADD";break}return t}function _m(s){const t=s.envMapCubeUVHeight;if(t===null)return null;const e=Math.log2(t)-2,n=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:n,maxMip:e}}function xm(s,t,e,n){const i=s.getContext(),r=e.defines;let a=e.vertexShader,o=e.fragmentShader;const l=pm(e),c=fm(e),h=mm(e),u=gm(e),d=_m(e),p=rm(e),m=am(r),_=i.createProgram();let g,f,y=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(g=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m].filter(Ts).join(`
`),g.length>0&&(g+=`
`),f=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m].filter(Ts).join(`
`),f.length>0&&(f+=`
`)):(g=[ml(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Ts).join(`
`),f=[ml(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+u:"",d?"#define CUBEUV_TEXEL_WIDTH "+d.texelWidth:"",d?"#define CUBEUV_TEXEL_HEIGHT "+d.texelHeight:"",d?"#define CUBEUV_MAX_MIP "+d.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==ri?"#define TONE_MAPPING":"",e.toneMapping!==ri?Ft.tonemapping_pars_fragment:"",e.toneMapping!==ri?im("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Ft.colorspace_pars_fragment,nm("linearToOutputTexel",e.outputColorSpace),sm(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(Ts).join(`
`)),a=$a(a),a=ul(a,e),a=pl(a,e),o=$a(o),o=ul(o,e),o=pl(o,e),a=fl(a),o=fl(o),e.isRawShaderMaterial!==!0&&(y=`#version 300 es
`,g=[p,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+g,f=["#define varying in",e.glslVersion===Ro?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Ro?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+f);const v=y+g+a,x=y+f+o,w=cl(i,i.VERTEX_SHADER,v),E=cl(i,i.FRAGMENT_SHADER,x);i.attachShader(_,w),i.attachShader(_,E),e.index0AttributeName!==void 0?i.bindAttribLocation(_,0,e.index0AttributeName):e.morphTargets===!0&&i.bindAttribLocation(_,0,"position"),i.linkProgram(_);function R(P){if(s.debug.checkShaderErrors){const z=i.getProgramInfoLog(_).trim(),N=i.getShaderInfoLog(w).trim(),V=i.getShaderInfoLog(E).trim();let Y=!0,G=!0;if(i.getProgramParameter(_,i.LINK_STATUS)===!1)if(Y=!1,typeof s.debug.onShaderError=="function")s.debug.onShaderError(i,_,w,E);else{const Q=dl(i,w,"vertex"),W=dl(i,E,"fragment");console.error("THREE.WebGLProgram: Shader Error "+i.getError()+" - VALIDATE_STATUS "+i.getProgramParameter(_,i.VALIDATE_STATUS)+`

Material Name: `+P.name+`
Material Type: `+P.type+`

Program Info Log: `+z+`
`+Q+`
`+W)}else z!==""?console.warn("THREE.WebGLProgram: Program Info Log:",z):(N===""||V==="")&&(G=!1);G&&(P.diagnostics={runnable:Y,programLog:z,vertexShader:{log:N,prefix:g},fragmentShader:{log:V,prefix:f}})}i.deleteShader(w),i.deleteShader(E),C=new dr(i,_),T=om(i,_)}let C;this.getUniforms=function(){return C===void 0&&R(this),C};let T;this.getAttributes=function(){return T===void 0&&R(this),T};let b=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return b===!1&&(b=i.getProgramParameter(_,Zf)),b},this.destroy=function(){n.releaseStatesOfProgram(this),i.deleteProgram(_),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=Qf++,this.cacheKey=t,this.usedTimes=1,this.program=_,this.vertexShader=w,this.fragmentShader=E,this}let vm=0;class ym{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){const e=t.vertexShader,n=t.fragmentShader,i=this._getShaderStage(e),r=this._getShaderStage(n),a=this._getShaderCacheForMaterial(t);return a.has(i)===!1&&(a.add(i),i.usedTimes++),a.has(r)===!1&&(a.add(r),r.usedTimes++),this}remove(t){const e=this.materialCache.get(t);for(const n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){const e=this.materialCache;let n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){const e=this.shaderCache;let n=e.get(t);return n===void 0&&(n=new Sm(t),e.set(t,n)),n}}class Sm{constructor(t){this.id=vm++,this.code=t,this.usedTimes=0}}function bm(s,t,e,n,i,r,a){const o=new sc,l=new ym,c=new Set,h=[],u=i.logarithmicDepthBuffer,d=i.vertexTextures;let p=i.precision;const m={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function _(T){return c.add(T),T===0?"uv":`uv${T}`}function g(T,b,P,z,N){const V=z.fog,Y=N.geometry,G=T.isMeshStandardMaterial?z.environment:null,Q=(T.isMeshStandardMaterial?e:t).get(T.envMap||G),W=Q&&Q.mapping===yr?Q.image.height:null,rt=m[T.type];T.precision!==null&&(p=i.getMaxPrecision(T.precision),p!==T.precision&&console.warn("THREE.WebGLProgram.getParameters:",T.precision,"not supported, using",p,"instead."));const ut=Y.morphAttributes.position||Y.morphAttributes.normal||Y.morphAttributes.color,Tt=ut!==void 0?ut.length:0;let Ht=0;Y.morphAttributes.position!==void 0&&(Ht=1),Y.morphAttributes.normal!==void 0&&(Ht=2),Y.morphAttributes.color!==void 0&&(Ht=3);let he,q,nt,yt;if(rt){const ae=En[rt];he=ae.vertexShader,q=ae.fragmentShader}else he=T.vertexShader,q=T.fragmentShader,l.update(T),nt=l.getVertexShaderID(T),yt=l.getFragmentShaderID(T);const at=s.getRenderTarget(),Ct=s.state.buffers.depth.getReversed(),Lt=N.isInstancedMesh===!0,Vt=N.isBatchedMesh===!0,ve=!!T.map,jt=!!T.matcap,Ae=!!Q,D=!!T.aoMap,an=!!T.lightMap,Wt=!!T.bumpMap,Xt=!!T.normalMap,wt=!!T.displacementMap,fe=!!T.emissiveMap,Et=!!T.metalnessMap,A=!!T.roughnessMap,S=T.anisotropy>0,O=T.clearcoat>0,K=T.dispersion>0,Z=T.iridescence>0,$=T.sheen>0,St=T.transmission>0,ot=S&&!!T.anisotropyMap,pt=O&&!!T.clearcoatMap,Yt=O&&!!T.clearcoatNormalMap,tt=O&&!!T.clearcoatRoughnessMap,mt=Z&&!!T.iridescenceMap,Rt=Z&&!!T.iridescenceThicknessMap,Pt=$&&!!T.sheenColorMap,gt=$&&!!T.sheenRoughnessMap,$t=!!T.specularMap,Ot=!!T.specularColorMap,ue=!!T.specularIntensityMap,I=St&&!!T.transmissionMap,st=St&&!!T.thicknessMap,X=!!T.gradientMap,J=!!T.alphaMap,ht=T.alphaTest>0,lt=!!T.alphaHash,kt=!!T.extensions;let be=ri;T.toneMapped&&(at===null||at.isXRRenderTarget===!0)&&(be=s.toneMapping);const Oe={shaderID:rt,shaderType:T.type,shaderName:T.name,vertexShader:he,fragmentShader:q,defines:T.defines,customVertexShaderID:nt,customFragmentShaderID:yt,isRawShaderMaterial:T.isRawShaderMaterial===!0,glslVersion:T.glslVersion,precision:p,batching:Vt,batchingColor:Vt&&N._colorsTexture!==null,instancing:Lt,instancingColor:Lt&&N.instanceColor!==null,instancingMorph:Lt&&N.morphTexture!==null,supportsVertexTextures:d,outputColorSpace:at===null?s.outputColorSpace:at.isXRRenderTarget===!0?at.texture.colorSpace:cs,alphaToCoverage:!!T.alphaToCoverage,map:ve,matcap:jt,envMap:Ae,envMapMode:Ae&&Q.mapping,envMapCubeUVHeight:W,aoMap:D,lightMap:an,bumpMap:Wt,normalMap:Xt,displacementMap:d&&wt,emissiveMap:fe,normalMapObjectSpace:Xt&&T.normalMapType===ph,normalMapTangentSpace:Xt&&T.normalMapType===Ql,metalnessMap:Et,roughnessMap:A,anisotropy:S,anisotropyMap:ot,clearcoat:O,clearcoatMap:pt,clearcoatNormalMap:Yt,clearcoatRoughnessMap:tt,dispersion:K,iridescence:Z,iridescenceMap:mt,iridescenceThicknessMap:Rt,sheen:$,sheenColorMap:Pt,sheenRoughnessMap:gt,specularMap:$t,specularColorMap:Ot,specularIntensityMap:ue,transmission:St,transmissionMap:I,thicknessMap:st,gradientMap:X,opaque:T.transparent===!1&&T.blending===Ki&&T.alphaToCoverage===!1,alphaMap:J,alphaTest:ht,alphaHash:lt,combine:T.combine,mapUv:ve&&_(T.map.channel),aoMapUv:D&&_(T.aoMap.channel),lightMapUv:an&&_(T.lightMap.channel),bumpMapUv:Wt&&_(T.bumpMap.channel),normalMapUv:Xt&&_(T.normalMap.channel),displacementMapUv:wt&&_(T.displacementMap.channel),emissiveMapUv:fe&&_(T.emissiveMap.channel),metalnessMapUv:Et&&_(T.metalnessMap.channel),roughnessMapUv:A&&_(T.roughnessMap.channel),anisotropyMapUv:ot&&_(T.anisotropyMap.channel),clearcoatMapUv:pt&&_(T.clearcoatMap.channel),clearcoatNormalMapUv:Yt&&_(T.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:tt&&_(T.clearcoatRoughnessMap.channel),iridescenceMapUv:mt&&_(T.iridescenceMap.channel),iridescenceThicknessMapUv:Rt&&_(T.iridescenceThicknessMap.channel),sheenColorMapUv:Pt&&_(T.sheenColorMap.channel),sheenRoughnessMapUv:gt&&_(T.sheenRoughnessMap.channel),specularMapUv:$t&&_(T.specularMap.channel),specularColorMapUv:Ot&&_(T.specularColorMap.channel),specularIntensityMapUv:ue&&_(T.specularIntensityMap.channel),transmissionMapUv:I&&_(T.transmissionMap.channel),thicknessMapUv:st&&_(T.thicknessMap.channel),alphaMapUv:J&&_(T.alphaMap.channel),vertexTangents:!!Y.attributes.tangent&&(Xt||S),vertexColors:T.vertexColors,vertexAlphas:T.vertexColors===!0&&!!Y.attributes.color&&Y.attributes.color.itemSize===4,pointsUvs:N.isPoints===!0&&!!Y.attributes.uv&&(ve||J),fog:!!V,useFog:T.fog===!0,fogExp2:!!V&&V.isFogExp2,flatShading:T.flatShading===!0,sizeAttenuation:T.sizeAttenuation===!0,logarithmicDepthBuffer:u,reverseDepthBuffer:Ct,skinning:N.isSkinnedMesh===!0,morphTargets:Y.morphAttributes.position!==void 0,morphNormals:Y.morphAttributes.normal!==void 0,morphColors:Y.morphAttributes.color!==void 0,morphTargetsCount:Tt,morphTextureStride:Ht,numDirLights:b.directional.length,numPointLights:b.point.length,numSpotLights:b.spot.length,numSpotLightMaps:b.spotLightMap.length,numRectAreaLights:b.rectArea.length,numHemiLights:b.hemi.length,numDirLightShadows:b.directionalShadowMap.length,numPointLightShadows:b.pointShadowMap.length,numSpotLightShadows:b.spotShadowMap.length,numSpotLightShadowsWithMaps:b.numSpotLightShadowsWithMaps,numLightProbes:b.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:T.dithering,shadowMapEnabled:s.shadowMap.enabled&&P.length>0,shadowMapType:s.shadowMap.type,toneMapping:be,decodeVideoTexture:ve&&T.map.isVideoTexture===!0&&Kt.getTransfer(T.map.colorSpace)===le,decodeVideoTextureEmissive:fe&&T.emissiveMap.isVideoTexture===!0&&Kt.getTransfer(T.emissiveMap.colorSpace)===le,premultipliedAlpha:T.premultipliedAlpha,doubleSided:T.side===De,flipSided:T.side===je,useDepthPacking:T.depthPacking>=0,depthPacking:T.depthPacking||0,index0AttributeName:T.index0AttributeName,extensionClipCullDistance:kt&&T.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(kt&&T.extensions.multiDraw===!0||Vt)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:T.customProgramCacheKey()};return Oe.vertexUv1s=c.has(1),Oe.vertexUv2s=c.has(2),Oe.vertexUv3s=c.has(3),c.clear(),Oe}function f(T){const b=[];if(T.shaderID?b.push(T.shaderID):(b.push(T.customVertexShaderID),b.push(T.customFragmentShaderID)),T.defines!==void 0)for(const P in T.defines)b.push(P),b.push(T.defines[P]);return T.isRawShaderMaterial===!1&&(y(b,T),v(b,T),b.push(s.outputColorSpace)),b.push(T.customProgramCacheKey),b.join()}function y(T,b){T.push(b.precision),T.push(b.outputColorSpace),T.push(b.envMapMode),T.push(b.envMapCubeUVHeight),T.push(b.mapUv),T.push(b.alphaMapUv),T.push(b.lightMapUv),T.push(b.aoMapUv),T.push(b.bumpMapUv),T.push(b.normalMapUv),T.push(b.displacementMapUv),T.push(b.emissiveMapUv),T.push(b.metalnessMapUv),T.push(b.roughnessMapUv),T.push(b.anisotropyMapUv),T.push(b.clearcoatMapUv),T.push(b.clearcoatNormalMapUv),T.push(b.clearcoatRoughnessMapUv),T.push(b.iridescenceMapUv),T.push(b.iridescenceThicknessMapUv),T.push(b.sheenColorMapUv),T.push(b.sheenRoughnessMapUv),T.push(b.specularMapUv),T.push(b.specularColorMapUv),T.push(b.specularIntensityMapUv),T.push(b.transmissionMapUv),T.push(b.thicknessMapUv),T.push(b.combine),T.push(b.fogExp2),T.push(b.sizeAttenuation),T.push(b.morphTargetsCount),T.push(b.morphAttributeCount),T.push(b.numDirLights),T.push(b.numPointLights),T.push(b.numSpotLights),T.push(b.numSpotLightMaps),T.push(b.numHemiLights),T.push(b.numRectAreaLights),T.push(b.numDirLightShadows),T.push(b.numPointLightShadows),T.push(b.numSpotLightShadows),T.push(b.numSpotLightShadowsWithMaps),T.push(b.numLightProbes),T.push(b.shadowMapType),T.push(b.toneMapping),T.push(b.numClippingPlanes),T.push(b.numClipIntersection),T.push(b.depthPacking)}function v(T,b){o.disableAll(),b.supportsVertexTextures&&o.enable(0),b.instancing&&o.enable(1),b.instancingColor&&o.enable(2),b.instancingMorph&&o.enable(3),b.matcap&&o.enable(4),b.envMap&&o.enable(5),b.normalMapObjectSpace&&o.enable(6),b.normalMapTangentSpace&&o.enable(7),b.clearcoat&&o.enable(8),b.iridescence&&o.enable(9),b.alphaTest&&o.enable(10),b.vertexColors&&o.enable(11),b.vertexAlphas&&o.enable(12),b.vertexUv1s&&o.enable(13),b.vertexUv2s&&o.enable(14),b.vertexUv3s&&o.enable(15),b.vertexTangents&&o.enable(16),b.anisotropy&&o.enable(17),b.alphaHash&&o.enable(18),b.batching&&o.enable(19),b.dispersion&&o.enable(20),b.batchingColor&&o.enable(21),T.push(o.mask),o.disableAll(),b.fog&&o.enable(0),b.useFog&&o.enable(1),b.flatShading&&o.enable(2),b.logarithmicDepthBuffer&&o.enable(3),b.reverseDepthBuffer&&o.enable(4),b.skinning&&o.enable(5),b.morphTargets&&o.enable(6),b.morphNormals&&o.enable(7),b.morphColors&&o.enable(8),b.premultipliedAlpha&&o.enable(9),b.shadowMapEnabled&&o.enable(10),b.doubleSided&&o.enable(11),b.flipSided&&o.enable(12),b.useDepthPacking&&o.enable(13),b.dithering&&o.enable(14),b.transmission&&o.enable(15),b.sheen&&o.enable(16),b.opaque&&o.enable(17),b.pointsUvs&&o.enable(18),b.decodeVideoTexture&&o.enable(19),b.decodeVideoTextureEmissive&&o.enable(20),b.alphaToCoverage&&o.enable(21),T.push(o.mask)}function x(T){const b=m[T.type];let P;if(b){const z=En[b];P=sd.clone(z.uniforms)}else P=T.uniforms;return P}function w(T,b){let P;for(let z=0,N=h.length;z<N;z++){const V=h[z];if(V.cacheKey===b){P=V,++P.usedTimes;break}}return P===void 0&&(P=new xm(s,b,T,r),h.push(P)),P}function E(T){if(--T.usedTimes===0){const b=h.indexOf(T);h[b]=h[h.length-1],h.pop(),T.destroy()}}function R(T){l.remove(T)}function C(){l.dispose()}return{getParameters:g,getProgramCacheKey:f,getUniforms:x,acquireProgram:w,releaseProgram:E,releaseShaderCache:R,programs:h,dispose:C}}function Mm(){let s=new WeakMap;function t(a){return s.has(a)}function e(a){let o=s.get(a);return o===void 0&&(o={},s.set(a,o)),o}function n(a){s.delete(a)}function i(a,o,l){s.get(a)[o]=l}function r(){s=new WeakMap}return{has:t,get:e,remove:n,update:i,dispose:r}}function Tm(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.material.id!==t.material.id?s.material.id-t.material.id:s.z!==t.z?s.z-t.z:s.id-t.id}function gl(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.z!==t.z?t.z-s.z:s.id-t.id}function _l(){const s=[];let t=0;const e=[],n=[],i=[];function r(){t=0,e.length=0,n.length=0,i.length=0}function a(u,d,p,m,_,g){let f=s[t];return f===void 0?(f={id:u.id,object:u,geometry:d,material:p,groupOrder:m,renderOrder:u.renderOrder,z:_,group:g},s[t]=f):(f.id=u.id,f.object=u,f.geometry=d,f.material=p,f.groupOrder=m,f.renderOrder=u.renderOrder,f.z=_,f.group=g),t++,f}function o(u,d,p,m,_,g){const f=a(u,d,p,m,_,g);p.transmission>0?n.push(f):p.transparent===!0?i.push(f):e.push(f)}function l(u,d,p,m,_,g){const f=a(u,d,p,m,_,g);p.transmission>0?n.unshift(f):p.transparent===!0?i.unshift(f):e.unshift(f)}function c(u,d){e.length>1&&e.sort(u||Tm),n.length>1&&n.sort(d||gl),i.length>1&&i.sort(d||gl)}function h(){for(let u=t,d=s.length;u<d;u++){const p=s[u];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:e,transmissive:n,transparent:i,init:r,push:o,unshift:l,finish:h,sort:c}}function Em(){let s=new WeakMap;function t(n,i){const r=s.get(n);let a;return r===void 0?(a=new _l,s.set(n,[a])):i>=r.length?(a=new _l,r.push(a)):a=r[i],a}function e(){s=new WeakMap}return{get:t,dispose:e}}function Am(){const s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new U,color:new Nt};break;case"SpotLight":e={position:new U,direction:new U,color:new Nt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new U,color:new Nt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new U,skyColor:new Nt,groundColor:new Nt};break;case"RectAreaLight":e={color:new Nt,position:new U,halfWidth:new U,halfHeight:new U};break}return s[t.id]=e,e}}}function wm(){const s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Zt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Zt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Zt,shadowCameraNear:1,shadowCameraFar:1e3};break}return s[t.id]=e,e}}}let Rm=0;function Cm(s,t){return(t.castShadow?2:0)-(s.castShadow?2:0)+(t.map?1:0)-(s.map?1:0)}function Pm(s){const t=new Am,e=wm(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new U);const i=new U,r=new _e,a=new _e;function o(c){let h=0,u=0,d=0;for(let T=0;T<9;T++)n.probe[T].set(0,0,0);let p=0,m=0,_=0,g=0,f=0,y=0,v=0,x=0,w=0,E=0,R=0;c.sort(Cm);for(let T=0,b=c.length;T<b;T++){const P=c[T],z=P.color,N=P.intensity,V=P.distance,Y=P.shadow&&P.shadow.map?P.shadow.map.texture:null;if(P.isAmbientLight)h+=z.r*N,u+=z.g*N,d+=z.b*N;else if(P.isLightProbe){for(let G=0;G<9;G++)n.probe[G].addScaledVector(P.sh.coefficients[G],N);R++}else if(P.isDirectionalLight){const G=t.get(P);if(G.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){const Q=P.shadow,W=e.get(P);W.shadowIntensity=Q.intensity,W.shadowBias=Q.bias,W.shadowNormalBias=Q.normalBias,W.shadowRadius=Q.radius,W.shadowMapSize=Q.mapSize,n.directionalShadow[p]=W,n.directionalShadowMap[p]=Y,n.directionalShadowMatrix[p]=P.shadow.matrix,y++}n.directional[p]=G,p++}else if(P.isSpotLight){const G=t.get(P);G.position.setFromMatrixPosition(P.matrixWorld),G.color.copy(z).multiplyScalar(N),G.distance=V,G.coneCos=Math.cos(P.angle),G.penumbraCos=Math.cos(P.angle*(1-P.penumbra)),G.decay=P.decay,n.spot[_]=G;const Q=P.shadow;if(P.map&&(n.spotLightMap[w]=P.map,w++,Q.updateMatrices(P),P.castShadow&&E++),n.spotLightMatrix[_]=Q.matrix,P.castShadow){const W=e.get(P);W.shadowIntensity=Q.intensity,W.shadowBias=Q.bias,W.shadowNormalBias=Q.normalBias,W.shadowRadius=Q.radius,W.shadowMapSize=Q.mapSize,n.spotShadow[_]=W,n.spotShadowMap[_]=Y,x++}_++}else if(P.isRectAreaLight){const G=t.get(P);G.color.copy(z).multiplyScalar(N),G.halfWidth.set(P.width*.5,0,0),G.halfHeight.set(0,P.height*.5,0),n.rectArea[g]=G,g++}else if(P.isPointLight){const G=t.get(P);if(G.color.copy(P.color).multiplyScalar(P.intensity),G.distance=P.distance,G.decay=P.decay,P.castShadow){const Q=P.shadow,W=e.get(P);W.shadowIntensity=Q.intensity,W.shadowBias=Q.bias,W.shadowNormalBias=Q.normalBias,W.shadowRadius=Q.radius,W.shadowMapSize=Q.mapSize,W.shadowCameraNear=Q.camera.near,W.shadowCameraFar=Q.camera.far,n.pointShadow[m]=W,n.pointShadowMap[m]=Y,n.pointShadowMatrix[m]=P.shadow.matrix,v++}n.point[m]=G,m++}else if(P.isHemisphereLight){const G=t.get(P);G.skyColor.copy(P.color).multiplyScalar(N),G.groundColor.copy(P.groundColor).multiplyScalar(N),n.hemi[f]=G,f++}}g>0&&(s.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=it.LTC_FLOAT_1,n.rectAreaLTC2=it.LTC_FLOAT_2):(n.rectAreaLTC1=it.LTC_HALF_1,n.rectAreaLTC2=it.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=d;const C=n.hash;(C.directionalLength!==p||C.pointLength!==m||C.spotLength!==_||C.rectAreaLength!==g||C.hemiLength!==f||C.numDirectionalShadows!==y||C.numPointShadows!==v||C.numSpotShadows!==x||C.numSpotMaps!==w||C.numLightProbes!==R)&&(n.directional.length=p,n.spot.length=_,n.rectArea.length=g,n.point.length=m,n.hemi.length=f,n.directionalShadow.length=y,n.directionalShadowMap.length=y,n.pointShadow.length=v,n.pointShadowMap.length=v,n.spotShadow.length=x,n.spotShadowMap.length=x,n.directionalShadowMatrix.length=y,n.pointShadowMatrix.length=v,n.spotLightMatrix.length=x+w-E,n.spotLightMap.length=w,n.numSpotLightShadowsWithMaps=E,n.numLightProbes=R,C.directionalLength=p,C.pointLength=m,C.spotLength=_,C.rectAreaLength=g,C.hemiLength=f,C.numDirectionalShadows=y,C.numPointShadows=v,C.numSpotShadows=x,C.numSpotMaps=w,C.numLightProbes=R,n.version=Rm++)}function l(c,h){let u=0,d=0,p=0,m=0,_=0;const g=h.matrixWorldInverse;for(let f=0,y=c.length;f<y;f++){const v=c[f];if(v.isDirectionalLight){const x=n.directional[u];x.direction.setFromMatrixPosition(v.matrixWorld),i.setFromMatrixPosition(v.target.matrixWorld),x.direction.sub(i),x.direction.transformDirection(g),u++}else if(v.isSpotLight){const x=n.spot[p];x.position.setFromMatrixPosition(v.matrixWorld),x.position.applyMatrix4(g),x.direction.setFromMatrixPosition(v.matrixWorld),i.setFromMatrixPosition(v.target.matrixWorld),x.direction.sub(i),x.direction.transformDirection(g),p++}else if(v.isRectAreaLight){const x=n.rectArea[m];x.position.setFromMatrixPosition(v.matrixWorld),x.position.applyMatrix4(g),a.identity(),r.copy(v.matrixWorld),r.premultiply(g),a.extractRotation(r),x.halfWidth.set(v.width*.5,0,0),x.halfHeight.set(0,v.height*.5,0),x.halfWidth.applyMatrix4(a),x.halfHeight.applyMatrix4(a),m++}else if(v.isPointLight){const x=n.point[d];x.position.setFromMatrixPosition(v.matrixWorld),x.position.applyMatrix4(g),d++}else if(v.isHemisphereLight){const x=n.hemi[_];x.direction.setFromMatrixPosition(v.matrixWorld),x.direction.transformDirection(g),_++}}}return{setup:o,setupView:l,state:n}}function xl(s){const t=new Pm(s),e=[],n=[];function i(h){c.camera=h,e.length=0,n.length=0}function r(h){e.push(h)}function a(h){n.push(h)}function o(){t.setup(e)}function l(h){t.setupView(e,h)}const c={lightsArray:e,shadowsArray:n,camera:null,lights:t,transmissionRenderTarget:{}};return{init:i,state:c,setupLights:o,setupLightsView:l,pushLight:r,pushShadow:a}}function Im(s){let t=new WeakMap;function e(i,r=0){const a=t.get(i);let o;return a===void 0?(o=new xl(s),t.set(i,[o])):r>=a.length?(o=new xl(s),a.push(o)):o=a[r],o}function n(){t=new WeakMap}return{get:e,dispose:n}}class Lm extends Ls{static get type(){return"MeshDepthMaterial"}constructor(t){super(),this.isMeshDepthMaterial=!0,this.depthPacking=dh,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}}class km extends Ls{static get type(){return"MeshDistanceMaterial"}constructor(t){super(),this.isMeshDistanceMaterial=!0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}}const Dm=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Um=`uniform sampler2D shadow_pass;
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
}`;function Nm(s,t,e){let n=new so;const i=new Zt,r=new Zt,a=new Me,o=new Lm({depthPacking:uh}),l=new km,c={},h=e.maxTextureSize,u={[ai]:je,[je]:ai,[De]:De},d=new oi({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Zt},radius:{value:4}},vertexShader:Dm,fragmentShader:Um}),p=d.clone();p.defines.HORIZONTAL_PASS=1;const m=new rn;m.setAttribute("position",new sn(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const _=new ft(m,d),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Bl;let f=this.type;this.render=function(E,R,C){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||E.length===0)return;const T=s.getRenderTarget(),b=s.getActiveCubeFace(),P=s.getActiveMipmapLevel(),z=s.state;z.setBlending(si),z.buffers.color.setClear(1,1,1,1),z.buffers.depth.setTest(!0),z.setScissorTest(!1);const N=f!==zn&&this.type===zn,V=f===zn&&this.type!==zn;for(let Y=0,G=E.length;Y<G;Y++){const Q=E[Y],W=Q.shadow;if(W===void 0){console.warn("THREE.WebGLShadowMap:",Q,"has no shadow.");continue}if(W.autoUpdate===!1&&W.needsUpdate===!1)continue;i.copy(W.mapSize);const rt=W.getFrameExtents();if(i.multiply(rt),r.copy(W.mapSize),(i.x>h||i.y>h)&&(i.x>h&&(r.x=Math.floor(h/rt.x),i.x=r.x*rt.x,W.mapSize.x=r.x),i.y>h&&(r.y=Math.floor(h/rt.y),i.y=r.y*rt.y,W.mapSize.y=r.y)),W.map===null||N===!0||V===!0){const Tt=this.type!==zn?{minFilter:nn,magFilter:nn}:{};W.map!==null&&W.map.dispose(),W.map=new Ti(i.x,i.y,Tt),W.map.texture.name=Q.name+".shadowMap",W.camera.updateProjectionMatrix()}s.setRenderTarget(W.map),s.clear();const ut=W.getViewportCount();for(let Tt=0;Tt<ut;Tt++){const Ht=W.getViewport(Tt);a.set(r.x*Ht.x,r.y*Ht.y,r.x*Ht.z,r.y*Ht.w),z.viewport(a),W.updateMatrices(Q,Tt),n=W.getFrustum(),x(R,C,W.camera,Q,this.type)}W.isPointLightShadow!==!0&&this.type===zn&&y(W,C),W.needsUpdate=!1}f=this.type,g.needsUpdate=!1,s.setRenderTarget(T,b,P)};function y(E,R){const C=t.update(_);d.defines.VSM_SAMPLES!==E.blurSamples&&(d.defines.VSM_SAMPLES=E.blurSamples,p.defines.VSM_SAMPLES=E.blurSamples,d.needsUpdate=!0,p.needsUpdate=!0),E.mapPass===null&&(E.mapPass=new Ti(i.x,i.y)),d.uniforms.shadow_pass.value=E.map.texture,d.uniforms.resolution.value=E.mapSize,d.uniforms.radius.value=E.radius,s.setRenderTarget(E.mapPass),s.clear(),s.renderBufferDirect(R,null,C,d,_,null),p.uniforms.shadow_pass.value=E.mapPass.texture,p.uniforms.resolution.value=E.mapSize,p.uniforms.radius.value=E.radius,s.setRenderTarget(E.map),s.clear(),s.renderBufferDirect(R,null,C,p,_,null)}function v(E,R,C,T){let b=null;const P=C.isPointLight===!0?E.customDistanceMaterial:E.customDepthMaterial;if(P!==void 0)b=P;else if(b=C.isPointLight===!0?l:o,s.localClippingEnabled&&R.clipShadows===!0&&Array.isArray(R.clippingPlanes)&&R.clippingPlanes.length!==0||R.displacementMap&&R.displacementScale!==0||R.alphaMap&&R.alphaTest>0||R.map&&R.alphaTest>0){const z=b.uuid,N=R.uuid;let V=c[z];V===void 0&&(V={},c[z]=V);let Y=V[N];Y===void 0&&(Y=b.clone(),V[N]=Y,R.addEventListener("dispose",w)),b=Y}if(b.visible=R.visible,b.wireframe=R.wireframe,T===zn?b.side=R.shadowSide!==null?R.shadowSide:R.side:b.side=R.shadowSide!==null?R.shadowSide:u[R.side],b.alphaMap=R.alphaMap,b.alphaTest=R.alphaTest,b.map=R.map,b.clipShadows=R.clipShadows,b.clippingPlanes=R.clippingPlanes,b.clipIntersection=R.clipIntersection,b.displacementMap=R.displacementMap,b.displacementScale=R.displacementScale,b.displacementBias=R.displacementBias,b.wireframeLinewidth=R.wireframeLinewidth,b.linewidth=R.linewidth,C.isPointLight===!0&&b.isMeshDistanceMaterial===!0){const z=s.properties.get(b);z.light=C}return b}function x(E,R,C,T,b){if(E.visible===!1)return;if(E.layers.test(R.layers)&&(E.isMesh||E.isLine||E.isPoints)&&(E.castShadow||E.receiveShadow&&b===zn)&&(!E.frustumCulled||n.intersectsObject(E))){E.modelViewMatrix.multiplyMatrices(C.matrixWorldInverse,E.matrixWorld);const N=t.update(E),V=E.material;if(Array.isArray(V)){const Y=N.groups;for(let G=0,Q=Y.length;G<Q;G++){const W=Y[G],rt=V[W.materialIndex];if(rt&&rt.visible){const ut=v(E,rt,T,b);E.onBeforeShadow(s,E,R,C,N,ut,W),s.renderBufferDirect(C,null,N,ut,E,W),E.onAfterShadow(s,E,R,C,N,ut,W)}}}else if(V.visible){const Y=v(E,V,T,b);E.onBeforeShadow(s,E,R,C,N,Y,null),s.renderBufferDirect(C,null,N,Y,E,null),E.onAfterShadow(s,E,R,C,N,Y,null)}}const z=E.children;for(let N=0,V=z.length;N<V;N++)x(z[N],R,C,T,b)}function w(E){E.target.removeEventListener("dispose",w);for(const C in c){const T=c[C],b=E.target.uuid;b in T&&(T[b].dispose(),delete T[b])}}}const Om={[la]:ca,[ha]:pa,[da]:fa,[ns]:ua,[ca]:la,[pa]:ha,[fa]:da,[ua]:ns};function Fm(s,t){function e(){let I=!1;const st=new Me;let X=null;const J=new Me(0,0,0,0);return{setMask:function(ht){X!==ht&&!I&&(s.colorMask(ht,ht,ht,ht),X=ht)},setLocked:function(ht){I=ht},setClear:function(ht,lt,kt,be,Oe){Oe===!0&&(ht*=be,lt*=be,kt*=be),st.set(ht,lt,kt,be),J.equals(st)===!1&&(s.clearColor(ht,lt,kt,be),J.copy(st))},reset:function(){I=!1,X=null,J.set(-1,0,0,0)}}}function n(){let I=!1,st=!1,X=null,J=null,ht=null;return{setReversed:function(lt){if(st!==lt){const kt=t.get("EXT_clip_control");st?kt.clipControlEXT(kt.LOWER_LEFT_EXT,kt.ZERO_TO_ONE_EXT):kt.clipControlEXT(kt.LOWER_LEFT_EXT,kt.NEGATIVE_ONE_TO_ONE_EXT);const be=ht;ht=null,this.setClear(be)}st=lt},getReversed:function(){return st},setTest:function(lt){lt?at(s.DEPTH_TEST):Ct(s.DEPTH_TEST)},setMask:function(lt){X!==lt&&!I&&(s.depthMask(lt),X=lt)},setFunc:function(lt){if(st&&(lt=Om[lt]),J!==lt){switch(lt){case la:s.depthFunc(s.NEVER);break;case ca:s.depthFunc(s.ALWAYS);break;case ha:s.depthFunc(s.LESS);break;case ns:s.depthFunc(s.LEQUAL);break;case da:s.depthFunc(s.EQUAL);break;case ua:s.depthFunc(s.GEQUAL);break;case pa:s.depthFunc(s.GREATER);break;case fa:s.depthFunc(s.NOTEQUAL);break;default:s.depthFunc(s.LEQUAL)}J=lt}},setLocked:function(lt){I=lt},setClear:function(lt){ht!==lt&&(st&&(lt=1-lt),s.clearDepth(lt),ht=lt)},reset:function(){I=!1,X=null,J=null,ht=null,st=!1}}}function i(){let I=!1,st=null,X=null,J=null,ht=null,lt=null,kt=null,be=null,Oe=null;return{setTest:function(ae){I||(ae?at(s.STENCIL_TEST):Ct(s.STENCIL_TEST))},setMask:function(ae){st!==ae&&!I&&(s.stencilMask(ae),st=ae)},setFunc:function(ae,dn,Ln){(X!==ae||J!==dn||ht!==Ln)&&(s.stencilFunc(ae,dn,Ln),X=ae,J=dn,ht=Ln)},setOp:function(ae,dn,Ln){(lt!==ae||kt!==dn||be!==Ln)&&(s.stencilOp(ae,dn,Ln),lt=ae,kt=dn,be=Ln)},setLocked:function(ae){I=ae},setClear:function(ae){Oe!==ae&&(s.clearStencil(ae),Oe=ae)},reset:function(){I=!1,st=null,X=null,J=null,ht=null,lt=null,kt=null,be=null,Oe=null}}}const r=new e,a=new n,o=new i,l=new WeakMap,c=new WeakMap;let h={},u={},d=new WeakMap,p=[],m=null,_=!1,g=null,f=null,y=null,v=null,x=null,w=null,E=null,R=new Nt(0,0,0),C=0,T=!1,b=null,P=null,z=null,N=null,V=null;const Y=s.getParameter(s.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let G=!1,Q=0;const W=s.getParameter(s.VERSION);W.indexOf("WebGL")!==-1?(Q=parseFloat(/^WebGL (\d)/.exec(W)[1]),G=Q>=1):W.indexOf("OpenGL ES")!==-1&&(Q=parseFloat(/^OpenGL ES (\d)/.exec(W)[1]),G=Q>=2);let rt=null,ut={};const Tt=s.getParameter(s.SCISSOR_BOX),Ht=s.getParameter(s.VIEWPORT),he=new Me().fromArray(Tt),q=new Me().fromArray(Ht);function nt(I,st,X,J){const ht=new Uint8Array(4),lt=s.createTexture();s.bindTexture(I,lt),s.texParameteri(I,s.TEXTURE_MIN_FILTER,s.NEAREST),s.texParameteri(I,s.TEXTURE_MAG_FILTER,s.NEAREST);for(let kt=0;kt<X;kt++)I===s.TEXTURE_3D||I===s.TEXTURE_2D_ARRAY?s.texImage3D(st,0,s.RGBA,1,1,J,0,s.RGBA,s.UNSIGNED_BYTE,ht):s.texImage2D(st+kt,0,s.RGBA,1,1,0,s.RGBA,s.UNSIGNED_BYTE,ht);return lt}const yt={};yt[s.TEXTURE_2D]=nt(s.TEXTURE_2D,s.TEXTURE_2D,1),yt[s.TEXTURE_CUBE_MAP]=nt(s.TEXTURE_CUBE_MAP,s.TEXTURE_CUBE_MAP_POSITIVE_X,6),yt[s.TEXTURE_2D_ARRAY]=nt(s.TEXTURE_2D_ARRAY,s.TEXTURE_2D_ARRAY,1,1),yt[s.TEXTURE_3D]=nt(s.TEXTURE_3D,s.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),at(s.DEPTH_TEST),a.setFunc(ns),Wt(!1),Xt(Mo),at(s.CULL_FACE),D(si);function at(I){h[I]!==!0&&(s.enable(I),h[I]=!0)}function Ct(I){h[I]!==!1&&(s.disable(I),h[I]=!1)}function Lt(I,st){return u[I]!==st?(s.bindFramebuffer(I,st),u[I]=st,I===s.DRAW_FRAMEBUFFER&&(u[s.FRAMEBUFFER]=st),I===s.FRAMEBUFFER&&(u[s.DRAW_FRAMEBUFFER]=st),!0):!1}function Vt(I,st){let X=p,J=!1;if(I){X=d.get(st),X===void 0&&(X=[],d.set(st,X));const ht=I.textures;if(X.length!==ht.length||X[0]!==s.COLOR_ATTACHMENT0){for(let lt=0,kt=ht.length;lt<kt;lt++)X[lt]=s.COLOR_ATTACHMENT0+lt;X.length=ht.length,J=!0}}else X[0]!==s.BACK&&(X[0]=s.BACK,J=!0);J&&s.drawBuffers(X)}function ve(I){return m!==I?(s.useProgram(I),m=I,!0):!1}const jt={[xi]:s.FUNC_ADD,[Uc]:s.FUNC_SUBTRACT,[Nc]:s.FUNC_REVERSE_SUBTRACT};jt[Oc]=s.MIN,jt[Fc]=s.MAX;const Ae={[Bc]:s.ZERO,[zc]:s.ONE,[Hc]:s.SRC_COLOR,[aa]:s.SRC_ALPHA,[qc]:s.SRC_ALPHA_SATURATE,[Xc]:s.DST_COLOR,[Gc]:s.DST_ALPHA,[Vc]:s.ONE_MINUS_SRC_COLOR,[oa]:s.ONE_MINUS_SRC_ALPHA,[$c]:s.ONE_MINUS_DST_COLOR,[Wc]:s.ONE_MINUS_DST_ALPHA,[jc]:s.CONSTANT_COLOR,[Yc]:s.ONE_MINUS_CONSTANT_COLOR,[Kc]:s.CONSTANT_ALPHA,[Jc]:s.ONE_MINUS_CONSTANT_ALPHA};function D(I,st,X,J,ht,lt,kt,be,Oe,ae){if(I===si){_===!0&&(Ct(s.BLEND),_=!1);return}if(_===!1&&(at(s.BLEND),_=!0),I!==Dc){if(I!==g||ae!==T){if((f!==xi||x!==xi)&&(s.blendEquation(s.FUNC_ADD),f=xi,x=xi),ae)switch(I){case Ki:s.blendFuncSeparate(s.ONE,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case Ji:s.blendFunc(s.ONE,s.ONE);break;case To:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case Eo:s.blendFuncSeparate(s.ZERO,s.SRC_COLOR,s.ZERO,s.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",I);break}else switch(I){case Ki:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case Ji:s.blendFunc(s.SRC_ALPHA,s.ONE);break;case To:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case Eo:s.blendFunc(s.ZERO,s.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",I);break}y=null,v=null,w=null,E=null,R.set(0,0,0),C=0,g=I,T=ae}return}ht=ht||st,lt=lt||X,kt=kt||J,(st!==f||ht!==x)&&(s.blendEquationSeparate(jt[st],jt[ht]),f=st,x=ht),(X!==y||J!==v||lt!==w||kt!==E)&&(s.blendFuncSeparate(Ae[X],Ae[J],Ae[lt],Ae[kt]),y=X,v=J,w=lt,E=kt),(be.equals(R)===!1||Oe!==C)&&(s.blendColor(be.r,be.g,be.b,Oe),R.copy(be),C=Oe),g=I,T=!1}function an(I,st){I.side===De?Ct(s.CULL_FACE):at(s.CULL_FACE);let X=I.side===je;st&&(X=!X),Wt(X),I.blending===Ki&&I.transparent===!1?D(si):D(I.blending,I.blendEquation,I.blendSrc,I.blendDst,I.blendEquationAlpha,I.blendSrcAlpha,I.blendDstAlpha,I.blendColor,I.blendAlpha,I.premultipliedAlpha),a.setFunc(I.depthFunc),a.setTest(I.depthTest),a.setMask(I.depthWrite),r.setMask(I.colorWrite);const J=I.stencilWrite;o.setTest(J),J&&(o.setMask(I.stencilWriteMask),o.setFunc(I.stencilFunc,I.stencilRef,I.stencilFuncMask),o.setOp(I.stencilFail,I.stencilZFail,I.stencilZPass)),fe(I.polygonOffset,I.polygonOffsetFactor,I.polygonOffsetUnits),I.alphaToCoverage===!0?at(s.SAMPLE_ALPHA_TO_COVERAGE):Ct(s.SAMPLE_ALPHA_TO_COVERAGE)}function Wt(I){b!==I&&(I?s.frontFace(s.CW):s.frontFace(s.CCW),b=I)}function Xt(I){I!==Lc?(at(s.CULL_FACE),I!==P&&(I===Mo?s.cullFace(s.BACK):I===kc?s.cullFace(s.FRONT):s.cullFace(s.FRONT_AND_BACK))):Ct(s.CULL_FACE),P=I}function wt(I){I!==z&&(G&&s.lineWidth(I),z=I)}function fe(I,st,X){I?(at(s.POLYGON_OFFSET_FILL),(N!==st||V!==X)&&(s.polygonOffset(st,X),N=st,V=X)):Ct(s.POLYGON_OFFSET_FILL)}function Et(I){I?at(s.SCISSOR_TEST):Ct(s.SCISSOR_TEST)}function A(I){I===void 0&&(I=s.TEXTURE0+Y-1),rt!==I&&(s.activeTexture(I),rt=I)}function S(I,st,X){X===void 0&&(rt===null?X=s.TEXTURE0+Y-1:X=rt);let J=ut[X];J===void 0&&(J={type:void 0,texture:void 0},ut[X]=J),(J.type!==I||J.texture!==st)&&(rt!==X&&(s.activeTexture(X),rt=X),s.bindTexture(I,st||yt[I]),J.type=I,J.texture=st)}function O(){const I=ut[rt];I!==void 0&&I.type!==void 0&&(s.bindTexture(I.type,null),I.type=void 0,I.texture=void 0)}function K(){try{s.compressedTexImage2D.apply(s,arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function Z(){try{s.compressedTexImage3D.apply(s,arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function $(){try{s.texSubImage2D.apply(s,arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function St(){try{s.texSubImage3D.apply(s,arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function ot(){try{s.compressedTexSubImage2D.apply(s,arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function pt(){try{s.compressedTexSubImage3D.apply(s,arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function Yt(){try{s.texStorage2D.apply(s,arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function tt(){try{s.texStorage3D.apply(s,arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function mt(){try{s.texImage2D.apply(s,arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function Rt(){try{s.texImage3D.apply(s,arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function Pt(I){he.equals(I)===!1&&(s.scissor(I.x,I.y,I.z,I.w),he.copy(I))}function gt(I){q.equals(I)===!1&&(s.viewport(I.x,I.y,I.z,I.w),q.copy(I))}function $t(I,st){let X=c.get(st);X===void 0&&(X=new WeakMap,c.set(st,X));let J=X.get(I);J===void 0&&(J=s.getUniformBlockIndex(st,I.name),X.set(I,J))}function Ot(I,st){const J=c.get(st).get(I);l.get(st)!==J&&(s.uniformBlockBinding(st,J,I.__bindingPointIndex),l.set(st,J))}function ue(){s.disable(s.BLEND),s.disable(s.CULL_FACE),s.disable(s.DEPTH_TEST),s.disable(s.POLYGON_OFFSET_FILL),s.disable(s.SCISSOR_TEST),s.disable(s.STENCIL_TEST),s.disable(s.SAMPLE_ALPHA_TO_COVERAGE),s.blendEquation(s.FUNC_ADD),s.blendFunc(s.ONE,s.ZERO),s.blendFuncSeparate(s.ONE,s.ZERO,s.ONE,s.ZERO),s.blendColor(0,0,0,0),s.colorMask(!0,!0,!0,!0),s.clearColor(0,0,0,0),s.depthMask(!0),s.depthFunc(s.LESS),a.setReversed(!1),s.clearDepth(1),s.stencilMask(4294967295),s.stencilFunc(s.ALWAYS,0,4294967295),s.stencilOp(s.KEEP,s.KEEP,s.KEEP),s.clearStencil(0),s.cullFace(s.BACK),s.frontFace(s.CCW),s.polygonOffset(0,0),s.activeTexture(s.TEXTURE0),s.bindFramebuffer(s.FRAMEBUFFER,null),s.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),s.bindFramebuffer(s.READ_FRAMEBUFFER,null),s.useProgram(null),s.lineWidth(1),s.scissor(0,0,s.canvas.width,s.canvas.height),s.viewport(0,0,s.canvas.width,s.canvas.height),h={},rt=null,ut={},u={},d=new WeakMap,p=[],m=null,_=!1,g=null,f=null,y=null,v=null,x=null,w=null,E=null,R=new Nt(0,0,0),C=0,T=!1,b=null,P=null,z=null,N=null,V=null,he.set(0,0,s.canvas.width,s.canvas.height),q.set(0,0,s.canvas.width,s.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:at,disable:Ct,bindFramebuffer:Lt,drawBuffers:Vt,useProgram:ve,setBlending:D,setMaterial:an,setFlipSided:Wt,setCullFace:Xt,setLineWidth:wt,setPolygonOffset:fe,setScissorTest:Et,activeTexture:A,bindTexture:S,unbindTexture:O,compressedTexImage2D:K,compressedTexImage3D:Z,texImage2D:mt,texImage3D:Rt,updateUBOMapping:$t,uniformBlockBinding:Ot,texStorage2D:Yt,texStorage3D:tt,texSubImage2D:$,texSubImage3D:St,compressedTexSubImage2D:ot,compressedTexSubImage3D:pt,scissor:Pt,viewport:gt,reset:ue}}function vl(s,t,e,n){const i=Bm(n);switch(e){case ql:return s*t;case Yl:return s*t;case Kl:return s*t*2;case Za:return s*t/i.components*i.byteLength;case Qa:return s*t/i.components*i.byteLength;case Jl:return s*t*2/i.components*i.byteLength;case to:return s*t*2/i.components*i.byteLength;case jl:return s*t*3/i.components*i.byteLength;case yn:return s*t*4/i.components*i.byteLength;case eo:return s*t*4/i.components*i.byteLength;case ar:case or:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case lr:case cr:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case va:case Sa:return Math.max(s,16)*Math.max(t,8)/4;case xa:case ya:return Math.max(s,8)*Math.max(t,8)/2;case ba:case Ma:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case Ta:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case Ea:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case Aa:return Math.floor((s+4)/5)*Math.floor((t+3)/4)*16;case wa:return Math.floor((s+4)/5)*Math.floor((t+4)/5)*16;case Ra:return Math.floor((s+5)/6)*Math.floor((t+4)/5)*16;case Ca:return Math.floor((s+5)/6)*Math.floor((t+5)/6)*16;case Pa:return Math.floor((s+7)/8)*Math.floor((t+4)/5)*16;case Ia:return Math.floor((s+7)/8)*Math.floor((t+5)/6)*16;case La:return Math.floor((s+7)/8)*Math.floor((t+7)/8)*16;case ka:return Math.floor((s+9)/10)*Math.floor((t+4)/5)*16;case Da:return Math.floor((s+9)/10)*Math.floor((t+5)/6)*16;case Ua:return Math.floor((s+9)/10)*Math.floor((t+7)/8)*16;case Na:return Math.floor((s+9)/10)*Math.floor((t+9)/10)*16;case Oa:return Math.floor((s+11)/12)*Math.floor((t+9)/10)*16;case Fa:return Math.floor((s+11)/12)*Math.floor((t+11)/12)*16;case hr:case Ba:case za:return Math.ceil(s/4)*Math.ceil(t/4)*16;case Zl:case Ha:return Math.ceil(s/4)*Math.ceil(t/4)*8;case Va:case Ga:return Math.ceil(s/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function Bm(s){switch(s){case Xn:case Wl:return{byteLength:1,components:1};case Rs:case Xl:case Ps:return{byteLength:2,components:1};case Ka:case Ja:return{byteLength:2,components:4};case Mi:case Ya:case wn:return{byteLength:4,components:1};case $l:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${s}.`)}function zm(s,t,e,n,i,r,a){const o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Zt,h=new WeakMap;let u;const d=new WeakMap;let p=!1;try{p=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function m(A,S){return p?new OffscreenCanvas(A,S):gr("canvas")}function _(A,S,O){let K=1;const Z=Et(A);if((Z.width>O||Z.height>O)&&(K=O/Math.max(Z.width,Z.height)),K<1)if(typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&A instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&A instanceof ImageBitmap||typeof VideoFrame<"u"&&A instanceof VideoFrame){const $=Math.floor(K*Z.width),St=Math.floor(K*Z.height);u===void 0&&(u=m($,St));const ot=S?m($,St):u;return ot.width=$,ot.height=St,ot.getContext("2d").drawImage(A,0,0,$,St),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+Z.width+"x"+Z.height+") to ("+$+"x"+St+")."),ot}else return"data"in A&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+Z.width+"x"+Z.height+")."),A;return A}function g(A){return A.generateMipmaps}function f(A){s.generateMipmap(A)}function y(A){return A.isWebGLCubeRenderTarget?s.TEXTURE_CUBE_MAP:A.isWebGL3DRenderTarget?s.TEXTURE_3D:A.isWebGLArrayRenderTarget||A.isCompressedArrayTexture?s.TEXTURE_2D_ARRAY:s.TEXTURE_2D}function v(A,S,O,K,Z=!1){if(A!==null){if(s[A]!==void 0)return s[A];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+A+"'")}let $=S;if(S===s.RED&&(O===s.FLOAT&&($=s.R32F),O===s.HALF_FLOAT&&($=s.R16F),O===s.UNSIGNED_BYTE&&($=s.R8)),S===s.RED_INTEGER&&(O===s.UNSIGNED_BYTE&&($=s.R8UI),O===s.UNSIGNED_SHORT&&($=s.R16UI),O===s.UNSIGNED_INT&&($=s.R32UI),O===s.BYTE&&($=s.R8I),O===s.SHORT&&($=s.R16I),O===s.INT&&($=s.R32I)),S===s.RG&&(O===s.FLOAT&&($=s.RG32F),O===s.HALF_FLOAT&&($=s.RG16F),O===s.UNSIGNED_BYTE&&($=s.RG8)),S===s.RG_INTEGER&&(O===s.UNSIGNED_BYTE&&($=s.RG8UI),O===s.UNSIGNED_SHORT&&($=s.RG16UI),O===s.UNSIGNED_INT&&($=s.RG32UI),O===s.BYTE&&($=s.RG8I),O===s.SHORT&&($=s.RG16I),O===s.INT&&($=s.RG32I)),S===s.RGB_INTEGER&&(O===s.UNSIGNED_BYTE&&($=s.RGB8UI),O===s.UNSIGNED_SHORT&&($=s.RGB16UI),O===s.UNSIGNED_INT&&($=s.RGB32UI),O===s.BYTE&&($=s.RGB8I),O===s.SHORT&&($=s.RGB16I),O===s.INT&&($=s.RGB32I)),S===s.RGBA_INTEGER&&(O===s.UNSIGNED_BYTE&&($=s.RGBA8UI),O===s.UNSIGNED_SHORT&&($=s.RGBA16UI),O===s.UNSIGNED_INT&&($=s.RGBA32UI),O===s.BYTE&&($=s.RGBA8I),O===s.SHORT&&($=s.RGBA16I),O===s.INT&&($=s.RGBA32I)),S===s.RGB&&O===s.UNSIGNED_INT_5_9_9_9_REV&&($=s.RGB9_E5),S===s.RGBA){const St=Z?Sr:Kt.getTransfer(K);O===s.FLOAT&&($=s.RGBA32F),O===s.HALF_FLOAT&&($=s.RGBA16F),O===s.UNSIGNED_BYTE&&($=St===le?s.SRGB8_ALPHA8:s.RGBA8),O===s.UNSIGNED_SHORT_4_4_4_4&&($=s.RGBA4),O===s.UNSIGNED_SHORT_5_5_5_1&&($=s.RGB5_A1)}return($===s.R16F||$===s.R32F||$===s.RG16F||$===s.RG32F||$===s.RGBA16F||$===s.RGBA32F)&&t.get("EXT_color_buffer_float"),$}function x(A,S){let O;return A?S===null||S===Mi||S===rs?O=s.DEPTH24_STENCIL8:S===wn?O=s.DEPTH32F_STENCIL8:S===Rs&&(O=s.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):S===null||S===Mi||S===rs?O=s.DEPTH_COMPONENT24:S===wn?O=s.DEPTH_COMPONENT32F:S===Rs&&(O=s.DEPTH_COMPONENT16),O}function w(A,S){return g(A)===!0||A.isFramebufferTexture&&A.minFilter!==nn&&A.minFilter!==An?Math.log2(Math.max(S.width,S.height))+1:A.mipmaps!==void 0&&A.mipmaps.length>0?A.mipmaps.length:A.isCompressedTexture&&Array.isArray(A.image)?S.mipmaps.length:1}function E(A){const S=A.target;S.removeEventListener("dispose",E),C(S),S.isVideoTexture&&h.delete(S)}function R(A){const S=A.target;S.removeEventListener("dispose",R),b(S)}function C(A){const S=n.get(A);if(S.__webglInit===void 0)return;const O=A.source,K=d.get(O);if(K){const Z=K[S.__cacheKey];Z.usedTimes--,Z.usedTimes===0&&T(A),Object.keys(K).length===0&&d.delete(O)}n.remove(A)}function T(A){const S=n.get(A);s.deleteTexture(S.__webglTexture);const O=A.source,K=d.get(O);delete K[S.__cacheKey],a.memory.textures--}function b(A){const S=n.get(A);if(A.depthTexture&&(A.depthTexture.dispose(),n.remove(A.depthTexture)),A.isWebGLCubeRenderTarget)for(let K=0;K<6;K++){if(Array.isArray(S.__webglFramebuffer[K]))for(let Z=0;Z<S.__webglFramebuffer[K].length;Z++)s.deleteFramebuffer(S.__webglFramebuffer[K][Z]);else s.deleteFramebuffer(S.__webglFramebuffer[K]);S.__webglDepthbuffer&&s.deleteRenderbuffer(S.__webglDepthbuffer[K])}else{if(Array.isArray(S.__webglFramebuffer))for(let K=0;K<S.__webglFramebuffer.length;K++)s.deleteFramebuffer(S.__webglFramebuffer[K]);else s.deleteFramebuffer(S.__webglFramebuffer);if(S.__webglDepthbuffer&&s.deleteRenderbuffer(S.__webglDepthbuffer),S.__webglMultisampledFramebuffer&&s.deleteFramebuffer(S.__webglMultisampledFramebuffer),S.__webglColorRenderbuffer)for(let K=0;K<S.__webglColorRenderbuffer.length;K++)S.__webglColorRenderbuffer[K]&&s.deleteRenderbuffer(S.__webglColorRenderbuffer[K]);S.__webglDepthRenderbuffer&&s.deleteRenderbuffer(S.__webglDepthRenderbuffer)}const O=A.textures;for(let K=0,Z=O.length;K<Z;K++){const $=n.get(O[K]);$.__webglTexture&&(s.deleteTexture($.__webglTexture),a.memory.textures--),n.remove(O[K])}n.remove(A)}let P=0;function z(){P=0}function N(){const A=P;return A>=i.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+A+" texture units while this GPU supports only "+i.maxTextures),P+=1,A}function V(A){const S=[];return S.push(A.wrapS),S.push(A.wrapT),S.push(A.wrapR||0),S.push(A.magFilter),S.push(A.minFilter),S.push(A.anisotropy),S.push(A.internalFormat),S.push(A.format),S.push(A.type),S.push(A.generateMipmaps),S.push(A.premultiplyAlpha),S.push(A.flipY),S.push(A.unpackAlignment),S.push(A.colorSpace),S.join()}function Y(A,S){const O=n.get(A);if(A.isVideoTexture&&wt(A),A.isRenderTargetTexture===!1&&A.version>0&&O.__version!==A.version){const K=A.image;if(K===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(K.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{q(O,A,S);return}}e.bindTexture(s.TEXTURE_2D,O.__webglTexture,s.TEXTURE0+S)}function G(A,S){const O=n.get(A);if(A.version>0&&O.__version!==A.version){q(O,A,S);return}e.bindTexture(s.TEXTURE_2D_ARRAY,O.__webglTexture,s.TEXTURE0+S)}function Q(A,S){const O=n.get(A);if(A.version>0&&O.__version!==A.version){q(O,A,S);return}e.bindTexture(s.TEXTURE_3D,O.__webglTexture,s.TEXTURE0+S)}function W(A,S){const O=n.get(A);if(A.version>0&&O.__version!==A.version){nt(O,A,S);return}e.bindTexture(s.TEXTURE_CUBE_MAP,O.__webglTexture,s.TEXTURE0+S)}const rt={[vn]:s.REPEAT,[yi]:s.CLAMP_TO_EDGE,[_a]:s.MIRRORED_REPEAT},ut={[nn]:s.NEAREST,[ah]:s.NEAREST_MIPMAP_NEAREST,[Us]:s.NEAREST_MIPMAP_LINEAR,[An]:s.LINEAR,[wr]:s.LINEAR_MIPMAP_NEAREST,[Si]:s.LINEAR_MIPMAP_LINEAR},Tt={[fh]:s.NEVER,[yh]:s.ALWAYS,[mh]:s.LESS,[tc]:s.LEQUAL,[gh]:s.EQUAL,[vh]:s.GEQUAL,[_h]:s.GREATER,[xh]:s.NOTEQUAL};function Ht(A,S){if(S.type===wn&&t.has("OES_texture_float_linear")===!1&&(S.magFilter===An||S.magFilter===wr||S.magFilter===Us||S.magFilter===Si||S.minFilter===An||S.minFilter===wr||S.minFilter===Us||S.minFilter===Si)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),s.texParameteri(A,s.TEXTURE_WRAP_S,rt[S.wrapS]),s.texParameteri(A,s.TEXTURE_WRAP_T,rt[S.wrapT]),(A===s.TEXTURE_3D||A===s.TEXTURE_2D_ARRAY)&&s.texParameteri(A,s.TEXTURE_WRAP_R,rt[S.wrapR]),s.texParameteri(A,s.TEXTURE_MAG_FILTER,ut[S.magFilter]),s.texParameteri(A,s.TEXTURE_MIN_FILTER,ut[S.minFilter]),S.compareFunction&&(s.texParameteri(A,s.TEXTURE_COMPARE_MODE,s.COMPARE_REF_TO_TEXTURE),s.texParameteri(A,s.TEXTURE_COMPARE_FUNC,Tt[S.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(S.magFilter===nn||S.minFilter!==Us&&S.minFilter!==Si||S.type===wn&&t.has("OES_texture_float_linear")===!1)return;if(S.anisotropy>1||n.get(S).__currentAnisotropy){const O=t.get("EXT_texture_filter_anisotropic");s.texParameterf(A,O.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(S.anisotropy,i.getMaxAnisotropy())),n.get(S).__currentAnisotropy=S.anisotropy}}}function he(A,S){let O=!1;A.__webglInit===void 0&&(A.__webglInit=!0,S.addEventListener("dispose",E));const K=S.source;let Z=d.get(K);Z===void 0&&(Z={},d.set(K,Z));const $=V(S);if($!==A.__cacheKey){Z[$]===void 0&&(Z[$]={texture:s.createTexture(),usedTimes:0},a.memory.textures++,O=!0),Z[$].usedTimes++;const St=Z[A.__cacheKey];St!==void 0&&(Z[A.__cacheKey].usedTimes--,St.usedTimes===0&&T(S)),A.__cacheKey=$,A.__webglTexture=Z[$].texture}return O}function q(A,S,O){let K=s.TEXTURE_2D;(S.isDataArrayTexture||S.isCompressedArrayTexture)&&(K=s.TEXTURE_2D_ARRAY),S.isData3DTexture&&(K=s.TEXTURE_3D);const Z=he(A,S),$=S.source;e.bindTexture(K,A.__webglTexture,s.TEXTURE0+O);const St=n.get($);if($.version!==St.__version||Z===!0){e.activeTexture(s.TEXTURE0+O);const ot=Kt.getPrimaries(Kt.workingColorSpace),pt=S.colorSpace===ni?null:Kt.getPrimaries(S.colorSpace),Yt=S.colorSpace===ni||ot===pt?s.NONE:s.BROWSER_DEFAULT_WEBGL;s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,S.flipY),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),s.pixelStorei(s.UNPACK_ALIGNMENT,S.unpackAlignment),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,Yt);let tt=_(S.image,!1,i.maxTextureSize);tt=fe(S,tt);const mt=r.convert(S.format,S.colorSpace),Rt=r.convert(S.type);let Pt=v(S.internalFormat,mt,Rt,S.colorSpace,S.isVideoTexture);Ht(K,S);let gt;const $t=S.mipmaps,Ot=S.isVideoTexture!==!0,ue=St.__version===void 0||Z===!0,I=$.dataReady,st=w(S,tt);if(S.isDepthTexture)Pt=x(S.format===as,S.type),ue&&(Ot?e.texStorage2D(s.TEXTURE_2D,1,Pt,tt.width,tt.height):e.texImage2D(s.TEXTURE_2D,0,Pt,tt.width,tt.height,0,mt,Rt,null));else if(S.isDataTexture)if($t.length>0){Ot&&ue&&e.texStorage2D(s.TEXTURE_2D,st,Pt,$t[0].width,$t[0].height);for(let X=0,J=$t.length;X<J;X++)gt=$t[X],Ot?I&&e.texSubImage2D(s.TEXTURE_2D,X,0,0,gt.width,gt.height,mt,Rt,gt.data):e.texImage2D(s.TEXTURE_2D,X,Pt,gt.width,gt.height,0,mt,Rt,gt.data);S.generateMipmaps=!1}else Ot?(ue&&e.texStorage2D(s.TEXTURE_2D,st,Pt,tt.width,tt.height),I&&e.texSubImage2D(s.TEXTURE_2D,0,0,0,tt.width,tt.height,mt,Rt,tt.data)):e.texImage2D(s.TEXTURE_2D,0,Pt,tt.width,tt.height,0,mt,Rt,tt.data);else if(S.isCompressedTexture)if(S.isCompressedArrayTexture){Ot&&ue&&e.texStorage3D(s.TEXTURE_2D_ARRAY,st,Pt,$t[0].width,$t[0].height,tt.depth);for(let X=0,J=$t.length;X<J;X++)if(gt=$t[X],S.format!==yn)if(mt!==null)if(Ot){if(I)if(S.layerUpdates.size>0){const ht=vl(gt.width,gt.height,S.format,S.type);for(const lt of S.layerUpdates){const kt=gt.data.subarray(lt*ht/gt.data.BYTES_PER_ELEMENT,(lt+1)*ht/gt.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,X,0,0,lt,gt.width,gt.height,1,mt,kt)}S.clearLayerUpdates()}else e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,X,0,0,0,gt.width,gt.height,tt.depth,mt,gt.data)}else e.compressedTexImage3D(s.TEXTURE_2D_ARRAY,X,Pt,gt.width,gt.height,tt.depth,0,gt.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Ot?I&&e.texSubImage3D(s.TEXTURE_2D_ARRAY,X,0,0,0,gt.width,gt.height,tt.depth,mt,Rt,gt.data):e.texImage3D(s.TEXTURE_2D_ARRAY,X,Pt,gt.width,gt.height,tt.depth,0,mt,Rt,gt.data)}else{Ot&&ue&&e.texStorage2D(s.TEXTURE_2D,st,Pt,$t[0].width,$t[0].height);for(let X=0,J=$t.length;X<J;X++)gt=$t[X],S.format!==yn?mt!==null?Ot?I&&e.compressedTexSubImage2D(s.TEXTURE_2D,X,0,0,gt.width,gt.height,mt,gt.data):e.compressedTexImage2D(s.TEXTURE_2D,X,Pt,gt.width,gt.height,0,gt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Ot?I&&e.texSubImage2D(s.TEXTURE_2D,X,0,0,gt.width,gt.height,mt,Rt,gt.data):e.texImage2D(s.TEXTURE_2D,X,Pt,gt.width,gt.height,0,mt,Rt,gt.data)}else if(S.isDataArrayTexture)if(Ot){if(ue&&e.texStorage3D(s.TEXTURE_2D_ARRAY,st,Pt,tt.width,tt.height,tt.depth),I)if(S.layerUpdates.size>0){const X=vl(tt.width,tt.height,S.format,S.type);for(const J of S.layerUpdates){const ht=tt.data.subarray(J*X/tt.data.BYTES_PER_ELEMENT,(J+1)*X/tt.data.BYTES_PER_ELEMENT);e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,J,tt.width,tt.height,1,mt,Rt,ht)}S.clearLayerUpdates()}else e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,0,tt.width,tt.height,tt.depth,mt,Rt,tt.data)}else e.texImage3D(s.TEXTURE_2D_ARRAY,0,Pt,tt.width,tt.height,tt.depth,0,mt,Rt,tt.data);else if(S.isData3DTexture)Ot?(ue&&e.texStorage3D(s.TEXTURE_3D,st,Pt,tt.width,tt.height,tt.depth),I&&e.texSubImage3D(s.TEXTURE_3D,0,0,0,0,tt.width,tt.height,tt.depth,mt,Rt,tt.data)):e.texImage3D(s.TEXTURE_3D,0,Pt,tt.width,tt.height,tt.depth,0,mt,Rt,tt.data);else if(S.isFramebufferTexture){if(ue)if(Ot)e.texStorage2D(s.TEXTURE_2D,st,Pt,tt.width,tt.height);else{let X=tt.width,J=tt.height;for(let ht=0;ht<st;ht++)e.texImage2D(s.TEXTURE_2D,ht,Pt,X,J,0,mt,Rt,null),X>>=1,J>>=1}}else if($t.length>0){if(Ot&&ue){const X=Et($t[0]);e.texStorage2D(s.TEXTURE_2D,st,Pt,X.width,X.height)}for(let X=0,J=$t.length;X<J;X++)gt=$t[X],Ot?I&&e.texSubImage2D(s.TEXTURE_2D,X,0,0,mt,Rt,gt):e.texImage2D(s.TEXTURE_2D,X,Pt,mt,Rt,gt);S.generateMipmaps=!1}else if(Ot){if(ue){const X=Et(tt);e.texStorage2D(s.TEXTURE_2D,st,Pt,X.width,X.height)}I&&e.texSubImage2D(s.TEXTURE_2D,0,0,0,mt,Rt,tt)}else e.texImage2D(s.TEXTURE_2D,0,Pt,mt,Rt,tt);g(S)&&f(K),St.__version=$.version,S.onUpdate&&S.onUpdate(S)}A.__version=S.version}function nt(A,S,O){if(S.image.length!==6)return;const K=he(A,S),Z=S.source;e.bindTexture(s.TEXTURE_CUBE_MAP,A.__webglTexture,s.TEXTURE0+O);const $=n.get(Z);if(Z.version!==$.__version||K===!0){e.activeTexture(s.TEXTURE0+O);const St=Kt.getPrimaries(Kt.workingColorSpace),ot=S.colorSpace===ni?null:Kt.getPrimaries(S.colorSpace),pt=S.colorSpace===ni||St===ot?s.NONE:s.BROWSER_DEFAULT_WEBGL;s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,S.flipY),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),s.pixelStorei(s.UNPACK_ALIGNMENT,S.unpackAlignment),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,pt);const Yt=S.isCompressedTexture||S.image[0].isCompressedTexture,tt=S.image[0]&&S.image[0].isDataTexture,mt=[];for(let J=0;J<6;J++)!Yt&&!tt?mt[J]=_(S.image[J],!0,i.maxCubemapSize):mt[J]=tt?S.image[J].image:S.image[J],mt[J]=fe(S,mt[J]);const Rt=mt[0],Pt=r.convert(S.format,S.colorSpace),gt=r.convert(S.type),$t=v(S.internalFormat,Pt,gt,S.colorSpace),Ot=S.isVideoTexture!==!0,ue=$.__version===void 0||K===!0,I=Z.dataReady;let st=w(S,Rt);Ht(s.TEXTURE_CUBE_MAP,S);let X;if(Yt){Ot&&ue&&e.texStorage2D(s.TEXTURE_CUBE_MAP,st,$t,Rt.width,Rt.height);for(let J=0;J<6;J++){X=mt[J].mipmaps;for(let ht=0;ht<X.length;ht++){const lt=X[ht];S.format!==yn?Pt!==null?Ot?I&&e.compressedTexSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+J,ht,0,0,lt.width,lt.height,Pt,lt.data):e.compressedTexImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+J,ht,$t,lt.width,lt.height,0,lt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Ot?I&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+J,ht,0,0,lt.width,lt.height,Pt,gt,lt.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+J,ht,$t,lt.width,lt.height,0,Pt,gt,lt.data)}}}else{if(X=S.mipmaps,Ot&&ue){X.length>0&&st++;const J=Et(mt[0]);e.texStorage2D(s.TEXTURE_CUBE_MAP,st,$t,J.width,J.height)}for(let J=0;J<6;J++)if(tt){Ot?I&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+J,0,0,0,mt[J].width,mt[J].height,Pt,gt,mt[J].data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+J,0,$t,mt[J].width,mt[J].height,0,Pt,gt,mt[J].data);for(let ht=0;ht<X.length;ht++){const kt=X[ht].image[J].image;Ot?I&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+J,ht+1,0,0,kt.width,kt.height,Pt,gt,kt.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+J,ht+1,$t,kt.width,kt.height,0,Pt,gt,kt.data)}}else{Ot?I&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+J,0,0,0,Pt,gt,mt[J]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+J,0,$t,Pt,gt,mt[J]);for(let ht=0;ht<X.length;ht++){const lt=X[ht];Ot?I&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+J,ht+1,0,0,Pt,gt,lt.image[J]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+J,ht+1,$t,Pt,gt,lt.image[J])}}}g(S)&&f(s.TEXTURE_CUBE_MAP),$.__version=Z.version,S.onUpdate&&S.onUpdate(S)}A.__version=S.version}function yt(A,S,O,K,Z,$){const St=r.convert(O.format,O.colorSpace),ot=r.convert(O.type),pt=v(O.internalFormat,St,ot,O.colorSpace),Yt=n.get(S),tt=n.get(O);if(tt.__renderTarget=S,!Yt.__hasExternalTextures){const mt=Math.max(1,S.width>>$),Rt=Math.max(1,S.height>>$);Z===s.TEXTURE_3D||Z===s.TEXTURE_2D_ARRAY?e.texImage3D(Z,$,pt,mt,Rt,S.depth,0,St,ot,null):e.texImage2D(Z,$,pt,mt,Rt,0,St,ot,null)}e.bindFramebuffer(s.FRAMEBUFFER,A),Xt(S)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,K,Z,tt.__webglTexture,0,Wt(S)):(Z===s.TEXTURE_2D||Z>=s.TEXTURE_CUBE_MAP_POSITIVE_X&&Z<=s.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&s.framebufferTexture2D(s.FRAMEBUFFER,K,Z,tt.__webglTexture,$),e.bindFramebuffer(s.FRAMEBUFFER,null)}function at(A,S,O){if(s.bindRenderbuffer(s.RENDERBUFFER,A),S.depthBuffer){const K=S.depthTexture,Z=K&&K.isDepthTexture?K.type:null,$=x(S.stencilBuffer,Z),St=S.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,ot=Wt(S);Xt(S)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,ot,$,S.width,S.height):O?s.renderbufferStorageMultisample(s.RENDERBUFFER,ot,$,S.width,S.height):s.renderbufferStorage(s.RENDERBUFFER,$,S.width,S.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,St,s.RENDERBUFFER,A)}else{const K=S.textures;for(let Z=0;Z<K.length;Z++){const $=K[Z],St=r.convert($.format,$.colorSpace),ot=r.convert($.type),pt=v($.internalFormat,St,ot,$.colorSpace),Yt=Wt(S);O&&Xt(S)===!1?s.renderbufferStorageMultisample(s.RENDERBUFFER,Yt,pt,S.width,S.height):Xt(S)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,Yt,pt,S.width,S.height):s.renderbufferStorage(s.RENDERBUFFER,pt,S.width,S.height)}}s.bindRenderbuffer(s.RENDERBUFFER,null)}function Ct(A,S){if(S&&S.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(s.FRAMEBUFFER,A),!(S.depthTexture&&S.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const K=n.get(S.depthTexture);K.__renderTarget=S,(!K.__webglTexture||S.depthTexture.image.width!==S.width||S.depthTexture.image.height!==S.height)&&(S.depthTexture.image.width=S.width,S.depthTexture.image.height=S.height,S.depthTexture.needsUpdate=!0),Y(S.depthTexture,0);const Z=K.__webglTexture,$=Wt(S);if(S.depthTexture.format===Zi)Xt(S)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,s.DEPTH_ATTACHMENT,s.TEXTURE_2D,Z,0,$):s.framebufferTexture2D(s.FRAMEBUFFER,s.DEPTH_ATTACHMENT,s.TEXTURE_2D,Z,0);else if(S.depthTexture.format===as)Xt(S)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,s.DEPTH_STENCIL_ATTACHMENT,s.TEXTURE_2D,Z,0,$):s.framebufferTexture2D(s.FRAMEBUFFER,s.DEPTH_STENCIL_ATTACHMENT,s.TEXTURE_2D,Z,0);else throw new Error("Unknown depthTexture format")}function Lt(A){const S=n.get(A),O=A.isWebGLCubeRenderTarget===!0;if(S.__boundDepthTexture!==A.depthTexture){const K=A.depthTexture;if(S.__depthDisposeCallback&&S.__depthDisposeCallback(),K){const Z=()=>{delete S.__boundDepthTexture,delete S.__depthDisposeCallback,K.removeEventListener("dispose",Z)};K.addEventListener("dispose",Z),S.__depthDisposeCallback=Z}S.__boundDepthTexture=K}if(A.depthTexture&&!S.__autoAllocateDepthBuffer){if(O)throw new Error("target.depthTexture not supported in Cube render targets");Ct(S.__webglFramebuffer,A)}else if(O){S.__webglDepthbuffer=[];for(let K=0;K<6;K++)if(e.bindFramebuffer(s.FRAMEBUFFER,S.__webglFramebuffer[K]),S.__webglDepthbuffer[K]===void 0)S.__webglDepthbuffer[K]=s.createRenderbuffer(),at(S.__webglDepthbuffer[K],A,!1);else{const Z=A.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,$=S.__webglDepthbuffer[K];s.bindRenderbuffer(s.RENDERBUFFER,$),s.framebufferRenderbuffer(s.FRAMEBUFFER,Z,s.RENDERBUFFER,$)}}else if(e.bindFramebuffer(s.FRAMEBUFFER,S.__webglFramebuffer),S.__webglDepthbuffer===void 0)S.__webglDepthbuffer=s.createRenderbuffer(),at(S.__webglDepthbuffer,A,!1);else{const K=A.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,Z=S.__webglDepthbuffer;s.bindRenderbuffer(s.RENDERBUFFER,Z),s.framebufferRenderbuffer(s.FRAMEBUFFER,K,s.RENDERBUFFER,Z)}e.bindFramebuffer(s.FRAMEBUFFER,null)}function Vt(A,S,O){const K=n.get(A);S!==void 0&&yt(K.__webglFramebuffer,A,A.texture,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,0),O!==void 0&&Lt(A)}function ve(A){const S=A.texture,O=n.get(A),K=n.get(S);A.addEventListener("dispose",R);const Z=A.textures,$=A.isWebGLCubeRenderTarget===!0,St=Z.length>1;if(St||(K.__webglTexture===void 0&&(K.__webglTexture=s.createTexture()),K.__version=S.version,a.memory.textures++),$){O.__webglFramebuffer=[];for(let ot=0;ot<6;ot++)if(S.mipmaps&&S.mipmaps.length>0){O.__webglFramebuffer[ot]=[];for(let pt=0;pt<S.mipmaps.length;pt++)O.__webglFramebuffer[ot][pt]=s.createFramebuffer()}else O.__webglFramebuffer[ot]=s.createFramebuffer()}else{if(S.mipmaps&&S.mipmaps.length>0){O.__webglFramebuffer=[];for(let ot=0;ot<S.mipmaps.length;ot++)O.__webglFramebuffer[ot]=s.createFramebuffer()}else O.__webglFramebuffer=s.createFramebuffer();if(St)for(let ot=0,pt=Z.length;ot<pt;ot++){const Yt=n.get(Z[ot]);Yt.__webglTexture===void 0&&(Yt.__webglTexture=s.createTexture(),a.memory.textures++)}if(A.samples>0&&Xt(A)===!1){O.__webglMultisampledFramebuffer=s.createFramebuffer(),O.__webglColorRenderbuffer=[],e.bindFramebuffer(s.FRAMEBUFFER,O.__webglMultisampledFramebuffer);for(let ot=0;ot<Z.length;ot++){const pt=Z[ot];O.__webglColorRenderbuffer[ot]=s.createRenderbuffer(),s.bindRenderbuffer(s.RENDERBUFFER,O.__webglColorRenderbuffer[ot]);const Yt=r.convert(pt.format,pt.colorSpace),tt=r.convert(pt.type),mt=v(pt.internalFormat,Yt,tt,pt.colorSpace,A.isXRRenderTarget===!0),Rt=Wt(A);s.renderbufferStorageMultisample(s.RENDERBUFFER,Rt,mt,A.width,A.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+ot,s.RENDERBUFFER,O.__webglColorRenderbuffer[ot])}s.bindRenderbuffer(s.RENDERBUFFER,null),A.depthBuffer&&(O.__webglDepthRenderbuffer=s.createRenderbuffer(),at(O.__webglDepthRenderbuffer,A,!0)),e.bindFramebuffer(s.FRAMEBUFFER,null)}}if($){e.bindTexture(s.TEXTURE_CUBE_MAP,K.__webglTexture),Ht(s.TEXTURE_CUBE_MAP,S);for(let ot=0;ot<6;ot++)if(S.mipmaps&&S.mipmaps.length>0)for(let pt=0;pt<S.mipmaps.length;pt++)yt(O.__webglFramebuffer[ot][pt],A,S,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+ot,pt);else yt(O.__webglFramebuffer[ot],A,S,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+ot,0);g(S)&&f(s.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(St){for(let ot=0,pt=Z.length;ot<pt;ot++){const Yt=Z[ot],tt=n.get(Yt);e.bindTexture(s.TEXTURE_2D,tt.__webglTexture),Ht(s.TEXTURE_2D,Yt),yt(O.__webglFramebuffer,A,Yt,s.COLOR_ATTACHMENT0+ot,s.TEXTURE_2D,0),g(Yt)&&f(s.TEXTURE_2D)}e.unbindTexture()}else{let ot=s.TEXTURE_2D;if((A.isWebGL3DRenderTarget||A.isWebGLArrayRenderTarget)&&(ot=A.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),e.bindTexture(ot,K.__webglTexture),Ht(ot,S),S.mipmaps&&S.mipmaps.length>0)for(let pt=0;pt<S.mipmaps.length;pt++)yt(O.__webglFramebuffer[pt],A,S,s.COLOR_ATTACHMENT0,ot,pt);else yt(O.__webglFramebuffer,A,S,s.COLOR_ATTACHMENT0,ot,0);g(S)&&f(ot),e.unbindTexture()}A.depthBuffer&&Lt(A)}function jt(A){const S=A.textures;for(let O=0,K=S.length;O<K;O++){const Z=S[O];if(g(Z)){const $=y(A),St=n.get(Z).__webglTexture;e.bindTexture($,St),f($),e.unbindTexture()}}}const Ae=[],D=[];function an(A){if(A.samples>0){if(Xt(A)===!1){const S=A.textures,O=A.width,K=A.height;let Z=s.COLOR_BUFFER_BIT;const $=A.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,St=n.get(A),ot=S.length>1;if(ot)for(let pt=0;pt<S.length;pt++)e.bindFramebuffer(s.FRAMEBUFFER,St.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+pt,s.RENDERBUFFER,null),e.bindFramebuffer(s.FRAMEBUFFER,St.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+pt,s.TEXTURE_2D,null,0);e.bindFramebuffer(s.READ_FRAMEBUFFER,St.__webglMultisampledFramebuffer),e.bindFramebuffer(s.DRAW_FRAMEBUFFER,St.__webglFramebuffer);for(let pt=0;pt<S.length;pt++){if(A.resolveDepthBuffer&&(A.depthBuffer&&(Z|=s.DEPTH_BUFFER_BIT),A.stencilBuffer&&A.resolveStencilBuffer&&(Z|=s.STENCIL_BUFFER_BIT)),ot){s.framebufferRenderbuffer(s.READ_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.RENDERBUFFER,St.__webglColorRenderbuffer[pt]);const Yt=n.get(S[pt]).__webglTexture;s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,Yt,0)}s.blitFramebuffer(0,0,O,K,0,0,O,K,Z,s.NEAREST),l===!0&&(Ae.length=0,D.length=0,Ae.push(s.COLOR_ATTACHMENT0+pt),A.depthBuffer&&A.resolveDepthBuffer===!1&&(Ae.push($),D.push($),s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,D)),s.invalidateFramebuffer(s.READ_FRAMEBUFFER,Ae))}if(e.bindFramebuffer(s.READ_FRAMEBUFFER,null),e.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),ot)for(let pt=0;pt<S.length;pt++){e.bindFramebuffer(s.FRAMEBUFFER,St.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+pt,s.RENDERBUFFER,St.__webglColorRenderbuffer[pt]);const Yt=n.get(S[pt]).__webglTexture;e.bindFramebuffer(s.FRAMEBUFFER,St.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+pt,s.TEXTURE_2D,Yt,0)}e.bindFramebuffer(s.DRAW_FRAMEBUFFER,St.__webglMultisampledFramebuffer)}else if(A.depthBuffer&&A.resolveDepthBuffer===!1&&l){const S=A.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,[S])}}}function Wt(A){return Math.min(i.maxSamples,A.samples)}function Xt(A){const S=n.get(A);return A.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&S.__useRenderToTexture!==!1}function wt(A){const S=a.render.frame;h.get(A)!==S&&(h.set(A,S),A.update())}function fe(A,S){const O=A.colorSpace,K=A.format,Z=A.type;return A.isCompressedTexture===!0||A.isVideoTexture===!0||O!==cs&&O!==ni&&(Kt.getTransfer(O)===le?(K!==yn||Z!==Xn)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",O)),S}function Et(A){return typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement?(c.width=A.naturalWidth||A.width,c.height=A.naturalHeight||A.height):typeof VideoFrame<"u"&&A instanceof VideoFrame?(c.width=A.displayWidth,c.height=A.displayHeight):(c.width=A.width,c.height=A.height),c}this.allocateTextureUnit=N,this.resetTextureUnits=z,this.setTexture2D=Y,this.setTexture2DArray=G,this.setTexture3D=Q,this.setTextureCube=W,this.rebindTextures=Vt,this.setupRenderTarget=ve,this.updateRenderTargetMipmap=jt,this.updateMultisampleRenderTarget=an,this.setupDepthRenderbuffer=Lt,this.setupFrameBufferTexture=yt,this.useMultisampledRTT=Xt}function Hm(s,t){function e(n,i=ni){let r;const a=Kt.getTransfer(i);if(n===Xn)return s.UNSIGNED_BYTE;if(n===Ka)return s.UNSIGNED_SHORT_4_4_4_4;if(n===Ja)return s.UNSIGNED_SHORT_5_5_5_1;if(n===$l)return s.UNSIGNED_INT_5_9_9_9_REV;if(n===Wl)return s.BYTE;if(n===Xl)return s.SHORT;if(n===Rs)return s.UNSIGNED_SHORT;if(n===Ya)return s.INT;if(n===Mi)return s.UNSIGNED_INT;if(n===wn)return s.FLOAT;if(n===Ps)return s.HALF_FLOAT;if(n===ql)return s.ALPHA;if(n===jl)return s.RGB;if(n===yn)return s.RGBA;if(n===Yl)return s.LUMINANCE;if(n===Kl)return s.LUMINANCE_ALPHA;if(n===Zi)return s.DEPTH_COMPONENT;if(n===as)return s.DEPTH_STENCIL;if(n===Za)return s.RED;if(n===Qa)return s.RED_INTEGER;if(n===Jl)return s.RG;if(n===to)return s.RG_INTEGER;if(n===eo)return s.RGBA_INTEGER;if(n===ar||n===or||n===lr||n===cr)if(a===le)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===ar)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===or)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===lr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===cr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===ar)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===or)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===lr)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===cr)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===xa||n===va||n===ya||n===Sa)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===xa)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===va)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===ya)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Sa)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===ba||n===Ma||n===Ta)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===ba||n===Ma)return a===le?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Ta)return a===le?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===Ea||n===Aa||n===wa||n===Ra||n===Ca||n===Pa||n===Ia||n===La||n===ka||n===Da||n===Ua||n===Na||n===Oa||n===Fa)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===Ea)return a===le?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Aa)return a===le?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===wa)return a===le?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Ra)return a===le?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Ca)return a===le?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Pa)return a===le?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Ia)return a===le?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===La)return a===le?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===ka)return a===le?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Da)return a===le?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Ua)return a===le?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Na)return a===le?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Oa)return a===le?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Fa)return a===le?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===hr||n===Ba||n===za)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===hr)return a===le?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Ba)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===za)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Zl||n===Ha||n===Va||n===Ga)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===hr)return r.COMPRESSED_RED_RGTC1_EXT;if(n===Ha)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Va)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Ga)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===rs?s.UNSIGNED_INT_24_8:s[n]!==void 0?s[n]:null}return{convert:e}}class Vm extends en{constructor(t=[]){super(),this.isArrayCamera=!0,this.cameras=t}}class ce extends Pe{constructor(){super(),this.isGroup=!0,this.type="Group"}}const Gm={type:"move"};class ea{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new ce,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new ce,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new U,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new U),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new ce,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new U,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new U),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){const e=this._hand;if(e)for(const n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let i=null,r=null,a=null;const o=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){a=!0;for(const _ of t.hand.values()){const g=e.getJointPose(_,n),f=this._getHandJoint(c,_);g!==null&&(f.matrix.fromArray(g.transform.matrix),f.matrix.decompose(f.position,f.rotation,f.scale),f.matrixWorldNeedsUpdate=!0,f.jointRadius=g.radius),f.visible=g!==null}const h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],d=h.position.distanceTo(u.position),p=.02,m=.005;c.inputState.pinching&&d>p+m?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&d<=p-m&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));o!==null&&(i=e.getPose(t.targetRaySpace,n),i===null&&r!==null&&(i=r),i!==null&&(o.matrix.fromArray(i.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,i.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(i.linearVelocity)):o.hasLinearVelocity=!1,i.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(i.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Gm)))}return o!==null&&(o.visible=i!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){const n=new ce;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}}const Wm=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Xm=`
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

}`;class $m{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e,n){if(this.texture===null){const i=new Ve,r=t.properties.get(i);r.__webglTexture=e.texture,(e.depthNear!=n.depthNear||e.depthFar!=n.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=i}}getMesh(t){if(this.texture!==null&&this.mesh===null){const e=t.cameras[0].viewport,n=new oi({vertexShader:Wm,fragmentShader:Xm,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new ft(new ze(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class qm extends Ei{constructor(t,e){super();const n=this;let i=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,u=null,d=null,p=null,m=null;const _=new $m,g=e.getContextAttributes();let f=null,y=null;const v=[],x=[],w=new Zt;let E=null;const R=new en;R.viewport=new Me;const C=new en;C.viewport=new Me;const T=[R,C],b=new Vm;let P=null,z=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(q){let nt=v[q];return nt===void 0&&(nt=new ea,v[q]=nt),nt.getTargetRaySpace()},this.getControllerGrip=function(q){let nt=v[q];return nt===void 0&&(nt=new ea,v[q]=nt),nt.getGripSpace()},this.getHand=function(q){let nt=v[q];return nt===void 0&&(nt=new ea,v[q]=nt),nt.getHandSpace()};function N(q){const nt=x.indexOf(q.inputSource);if(nt===-1)return;const yt=v[nt];yt!==void 0&&(yt.update(q.inputSource,q.frame,c||a),yt.dispatchEvent({type:q.type,data:q.inputSource}))}function V(){i.removeEventListener("select",N),i.removeEventListener("selectstart",N),i.removeEventListener("selectend",N),i.removeEventListener("squeeze",N),i.removeEventListener("squeezestart",N),i.removeEventListener("squeezeend",N),i.removeEventListener("end",V),i.removeEventListener("inputsourceschange",Y);for(let q=0;q<v.length;q++){const nt=x[q];nt!==null&&(x[q]=null,v[q].disconnect(nt))}P=null,z=null,_.reset(),t.setRenderTarget(f),p=null,d=null,u=null,i=null,y=null,he.stop(),n.isPresenting=!1,t.setPixelRatio(E),t.setSize(w.width,w.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(q){r=q,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(q){o=q,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(q){c=q},this.getBaseLayer=function(){return d!==null?d:p},this.getBinding=function(){return u},this.getFrame=function(){return m},this.getSession=function(){return i},this.setSession=async function(q){if(i=q,i!==null){if(f=t.getRenderTarget(),i.addEventListener("select",N),i.addEventListener("selectstart",N),i.addEventListener("selectend",N),i.addEventListener("squeeze",N),i.addEventListener("squeezestart",N),i.addEventListener("squeezeend",N),i.addEventListener("end",V),i.addEventListener("inputsourceschange",Y),g.xrCompatible!==!0&&await e.makeXRCompatible(),E=t.getPixelRatio(),t.getSize(w),i.renderState.layers===void 0){const nt={antialias:g.antialias,alpha:!0,depth:g.depth,stencil:g.stencil,framebufferScaleFactor:r};p=new XRWebGLLayer(i,e,nt),i.updateRenderState({baseLayer:p}),t.setPixelRatio(1),t.setSize(p.framebufferWidth,p.framebufferHeight,!1),y=new Ti(p.framebufferWidth,p.framebufferHeight,{format:yn,type:Xn,colorSpace:t.outputColorSpace,stencilBuffer:g.stencil})}else{let nt=null,yt=null,at=null;g.depth&&(at=g.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,nt=g.stencil?as:Zi,yt=g.stencil?rs:Mi);const Ct={colorFormat:e.RGBA8,depthFormat:at,scaleFactor:r};u=new XRWebGLBinding(i,e),d=u.createProjectionLayer(Ct),i.updateRenderState({layers:[d]}),t.setPixelRatio(1),t.setSize(d.textureWidth,d.textureHeight,!1),y=new Ti(d.textureWidth,d.textureHeight,{format:yn,type:Xn,depthTexture:new pc(d.textureWidth,d.textureHeight,yt,void 0,void 0,void 0,void 0,void 0,void 0,nt),stencilBuffer:g.stencil,colorSpace:t.outputColorSpace,samples:g.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await i.requestReferenceSpace(o),he.setContext(i),he.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(i!==null)return i.environmentBlendMode},this.getDepthTexture=function(){return _.getDepthTexture()};function Y(q){for(let nt=0;nt<q.removed.length;nt++){const yt=q.removed[nt],at=x.indexOf(yt);at>=0&&(x[at]=null,v[at].disconnect(yt))}for(let nt=0;nt<q.added.length;nt++){const yt=q.added[nt];let at=x.indexOf(yt);if(at===-1){for(let Lt=0;Lt<v.length;Lt++)if(Lt>=x.length){x.push(yt),at=Lt;break}else if(x[Lt]===null){x[Lt]=yt,at=Lt;break}if(at===-1)break}const Ct=v[at];Ct&&Ct.connect(yt)}}const G=new U,Q=new U;function W(q,nt,yt){G.setFromMatrixPosition(nt.matrixWorld),Q.setFromMatrixPosition(yt.matrixWorld);const at=G.distanceTo(Q),Ct=nt.projectionMatrix.elements,Lt=yt.projectionMatrix.elements,Vt=Ct[14]/(Ct[10]-1),ve=Ct[14]/(Ct[10]+1),jt=(Ct[9]+1)/Ct[5],Ae=(Ct[9]-1)/Ct[5],D=(Ct[8]-1)/Ct[0],an=(Lt[8]+1)/Lt[0],Wt=Vt*D,Xt=Vt*an,wt=at/(-D+an),fe=wt*-D;if(nt.matrixWorld.decompose(q.position,q.quaternion,q.scale),q.translateX(fe),q.translateZ(wt),q.matrixWorld.compose(q.position,q.quaternion,q.scale),q.matrixWorldInverse.copy(q.matrixWorld).invert(),Ct[10]===-1)q.projectionMatrix.copy(nt.projectionMatrix),q.projectionMatrixInverse.copy(nt.projectionMatrixInverse);else{const Et=Vt+wt,A=ve+wt,S=Wt-fe,O=Xt+(at-fe),K=jt*ve/A*Et,Z=Ae*ve/A*Et;q.projectionMatrix.makePerspective(S,O,K,Z,Et,A),q.projectionMatrixInverse.copy(q.projectionMatrix).invert()}}function rt(q,nt){nt===null?q.matrixWorld.copy(q.matrix):q.matrixWorld.multiplyMatrices(nt.matrixWorld,q.matrix),q.matrixWorldInverse.copy(q.matrixWorld).invert()}this.updateCamera=function(q){if(i===null)return;let nt=q.near,yt=q.far;_.texture!==null&&(_.depthNear>0&&(nt=_.depthNear),_.depthFar>0&&(yt=_.depthFar)),b.near=C.near=R.near=nt,b.far=C.far=R.far=yt,(P!==b.near||z!==b.far)&&(i.updateRenderState({depthNear:b.near,depthFar:b.far}),P=b.near,z=b.far),R.layers.mask=q.layers.mask|2,C.layers.mask=q.layers.mask|4,b.layers.mask=R.layers.mask|C.layers.mask;const at=q.parent,Ct=b.cameras;rt(b,at);for(let Lt=0;Lt<Ct.length;Lt++)rt(Ct[Lt],at);Ct.length===2?W(b,R,C):b.projectionMatrix.copy(R.projectionMatrix),ut(q,b,at)};function ut(q,nt,yt){yt===null?q.matrix.copy(nt.matrixWorld):(q.matrix.copy(yt.matrixWorld),q.matrix.invert(),q.matrix.multiply(nt.matrixWorld)),q.matrix.decompose(q.position,q.quaternion,q.scale),q.updateMatrixWorld(!0),q.projectionMatrix.copy(nt.projectionMatrix),q.projectionMatrixInverse.copy(nt.projectionMatrixInverse),q.isPerspectiveCamera&&(q.fov=os*2*Math.atan(1/q.projectionMatrix.elements[5]),q.zoom=1)}this.getCamera=function(){return b},this.getFoveation=function(){if(!(d===null&&p===null))return l},this.setFoveation=function(q){l=q,d!==null&&(d.fixedFoveation=q),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=q)},this.hasDepthSensing=function(){return _.texture!==null},this.getDepthSensingMesh=function(){return _.getMesh(b)};let Tt=null;function Ht(q,nt){if(h=nt.getViewerPose(c||a),m=nt,h!==null){const yt=h.views;p!==null&&(t.setRenderTargetFramebuffer(y,p.framebuffer),t.setRenderTarget(y));let at=!1;yt.length!==b.cameras.length&&(b.cameras.length=0,at=!0);for(let Lt=0;Lt<yt.length;Lt++){const Vt=yt[Lt];let ve=null;if(p!==null)ve=p.getViewport(Vt);else{const Ae=u.getViewSubImage(d,Vt);ve=Ae.viewport,Lt===0&&(t.setRenderTargetTextures(y,Ae.colorTexture,d.ignoreDepthValues?void 0:Ae.depthStencilTexture),t.setRenderTarget(y))}let jt=T[Lt];jt===void 0&&(jt=new en,jt.layers.enable(Lt),jt.viewport=new Me,T[Lt]=jt),jt.matrix.fromArray(Vt.transform.matrix),jt.matrix.decompose(jt.position,jt.quaternion,jt.scale),jt.projectionMatrix.fromArray(Vt.projectionMatrix),jt.projectionMatrixInverse.copy(jt.projectionMatrix).invert(),jt.viewport.set(ve.x,ve.y,ve.width,ve.height),Lt===0&&(b.matrix.copy(jt.matrix),b.matrix.decompose(b.position,b.quaternion,b.scale)),at===!0&&b.cameras.push(jt)}const Ct=i.enabledFeatures;if(Ct&&Ct.includes("depth-sensing")){const Lt=u.getDepthInformation(yt[0]);Lt&&Lt.isValid&&Lt.texture&&_.init(t,Lt,i.renderState)}}for(let yt=0;yt<v.length;yt++){const at=x[yt],Ct=v[yt];at!==null&&Ct!==void 0&&Ct.update(at,nt,c||a)}Tt&&Tt(q,nt),nt.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:nt}),m=null}const he=new dc;he.setAnimationLoop(Ht),this.setAnimationLoop=function(q){Tt=q},this.dispose=function(){}}}const mi=new Pn,jm=new _e;function Ym(s,t){function e(g,f){g.matrixAutoUpdate===!0&&g.updateMatrix(),f.value.copy(g.matrix)}function n(g,f){f.color.getRGB(g.fogColor.value,lc(s)),f.isFog?(g.fogNear.value=f.near,g.fogFar.value=f.far):f.isFogExp2&&(g.fogDensity.value=f.density)}function i(g,f,y,v,x){f.isMeshBasicMaterial||f.isMeshLambertMaterial?r(g,f):f.isMeshToonMaterial?(r(g,f),u(g,f)):f.isMeshPhongMaterial?(r(g,f),h(g,f)):f.isMeshStandardMaterial?(r(g,f),d(g,f),f.isMeshPhysicalMaterial&&p(g,f,x)):f.isMeshMatcapMaterial?(r(g,f),m(g,f)):f.isMeshDepthMaterial?r(g,f):f.isMeshDistanceMaterial?(r(g,f),_(g,f)):f.isMeshNormalMaterial?r(g,f):f.isLineBasicMaterial?(a(g,f),f.isLineDashedMaterial&&o(g,f)):f.isPointsMaterial?l(g,f,y,v):f.isSpriteMaterial?c(g,f):f.isShadowMaterial?(g.color.value.copy(f.color),g.opacity.value=f.opacity):f.isShaderMaterial&&(f.uniformsNeedUpdate=!1)}function r(g,f){g.opacity.value=f.opacity,f.color&&g.diffuse.value.copy(f.color),f.emissive&&g.emissive.value.copy(f.emissive).multiplyScalar(f.emissiveIntensity),f.map&&(g.map.value=f.map,e(f.map,g.mapTransform)),f.alphaMap&&(g.alphaMap.value=f.alphaMap,e(f.alphaMap,g.alphaMapTransform)),f.bumpMap&&(g.bumpMap.value=f.bumpMap,e(f.bumpMap,g.bumpMapTransform),g.bumpScale.value=f.bumpScale,f.side===je&&(g.bumpScale.value*=-1)),f.normalMap&&(g.normalMap.value=f.normalMap,e(f.normalMap,g.normalMapTransform),g.normalScale.value.copy(f.normalScale),f.side===je&&g.normalScale.value.negate()),f.displacementMap&&(g.displacementMap.value=f.displacementMap,e(f.displacementMap,g.displacementMapTransform),g.displacementScale.value=f.displacementScale,g.displacementBias.value=f.displacementBias),f.emissiveMap&&(g.emissiveMap.value=f.emissiveMap,e(f.emissiveMap,g.emissiveMapTransform)),f.specularMap&&(g.specularMap.value=f.specularMap,e(f.specularMap,g.specularMapTransform)),f.alphaTest>0&&(g.alphaTest.value=f.alphaTest);const y=t.get(f),v=y.envMap,x=y.envMapRotation;v&&(g.envMap.value=v,mi.copy(x),mi.x*=-1,mi.y*=-1,mi.z*=-1,v.isCubeTexture&&v.isRenderTargetTexture===!1&&(mi.y*=-1,mi.z*=-1),g.envMapRotation.value.setFromMatrix4(jm.makeRotationFromEuler(mi)),g.flipEnvMap.value=v.isCubeTexture&&v.isRenderTargetTexture===!1?-1:1,g.reflectivity.value=f.reflectivity,g.ior.value=f.ior,g.refractionRatio.value=f.refractionRatio),f.lightMap&&(g.lightMap.value=f.lightMap,g.lightMapIntensity.value=f.lightMapIntensity,e(f.lightMap,g.lightMapTransform)),f.aoMap&&(g.aoMap.value=f.aoMap,g.aoMapIntensity.value=f.aoMapIntensity,e(f.aoMap,g.aoMapTransform))}function a(g,f){g.diffuse.value.copy(f.color),g.opacity.value=f.opacity,f.map&&(g.map.value=f.map,e(f.map,g.mapTransform))}function o(g,f){g.dashSize.value=f.dashSize,g.totalSize.value=f.dashSize+f.gapSize,g.scale.value=f.scale}function l(g,f,y,v){g.diffuse.value.copy(f.color),g.opacity.value=f.opacity,g.size.value=f.size*y,g.scale.value=v*.5,f.map&&(g.map.value=f.map,e(f.map,g.uvTransform)),f.alphaMap&&(g.alphaMap.value=f.alphaMap,e(f.alphaMap,g.alphaMapTransform)),f.alphaTest>0&&(g.alphaTest.value=f.alphaTest)}function c(g,f){g.diffuse.value.copy(f.color),g.opacity.value=f.opacity,g.rotation.value=f.rotation,f.map&&(g.map.value=f.map,e(f.map,g.mapTransform)),f.alphaMap&&(g.alphaMap.value=f.alphaMap,e(f.alphaMap,g.alphaMapTransform)),f.alphaTest>0&&(g.alphaTest.value=f.alphaTest)}function h(g,f){g.specular.value.copy(f.specular),g.shininess.value=Math.max(f.shininess,1e-4)}function u(g,f){f.gradientMap&&(g.gradientMap.value=f.gradientMap)}function d(g,f){g.metalness.value=f.metalness,f.metalnessMap&&(g.metalnessMap.value=f.metalnessMap,e(f.metalnessMap,g.metalnessMapTransform)),g.roughness.value=f.roughness,f.roughnessMap&&(g.roughnessMap.value=f.roughnessMap,e(f.roughnessMap,g.roughnessMapTransform)),f.envMap&&(g.envMapIntensity.value=f.envMapIntensity)}function p(g,f,y){g.ior.value=f.ior,f.sheen>0&&(g.sheenColor.value.copy(f.sheenColor).multiplyScalar(f.sheen),g.sheenRoughness.value=f.sheenRoughness,f.sheenColorMap&&(g.sheenColorMap.value=f.sheenColorMap,e(f.sheenColorMap,g.sheenColorMapTransform)),f.sheenRoughnessMap&&(g.sheenRoughnessMap.value=f.sheenRoughnessMap,e(f.sheenRoughnessMap,g.sheenRoughnessMapTransform))),f.clearcoat>0&&(g.clearcoat.value=f.clearcoat,g.clearcoatRoughness.value=f.clearcoatRoughness,f.clearcoatMap&&(g.clearcoatMap.value=f.clearcoatMap,e(f.clearcoatMap,g.clearcoatMapTransform)),f.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=f.clearcoatRoughnessMap,e(f.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),f.clearcoatNormalMap&&(g.clearcoatNormalMap.value=f.clearcoatNormalMap,e(f.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(f.clearcoatNormalScale),f.side===je&&g.clearcoatNormalScale.value.negate())),f.dispersion>0&&(g.dispersion.value=f.dispersion),f.iridescence>0&&(g.iridescence.value=f.iridescence,g.iridescenceIOR.value=f.iridescenceIOR,g.iridescenceThicknessMinimum.value=f.iridescenceThicknessRange[0],g.iridescenceThicknessMaximum.value=f.iridescenceThicknessRange[1],f.iridescenceMap&&(g.iridescenceMap.value=f.iridescenceMap,e(f.iridescenceMap,g.iridescenceMapTransform)),f.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=f.iridescenceThicknessMap,e(f.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),f.transmission>0&&(g.transmission.value=f.transmission,g.transmissionSamplerMap.value=y.texture,g.transmissionSamplerSize.value.set(y.width,y.height),f.transmissionMap&&(g.transmissionMap.value=f.transmissionMap,e(f.transmissionMap,g.transmissionMapTransform)),g.thickness.value=f.thickness,f.thicknessMap&&(g.thicknessMap.value=f.thicknessMap,e(f.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=f.attenuationDistance,g.attenuationColor.value.copy(f.attenuationColor)),f.anisotropy>0&&(g.anisotropyVector.value.set(f.anisotropy*Math.cos(f.anisotropyRotation),f.anisotropy*Math.sin(f.anisotropyRotation)),f.anisotropyMap&&(g.anisotropyMap.value=f.anisotropyMap,e(f.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=f.specularIntensity,g.specularColor.value.copy(f.specularColor),f.specularColorMap&&(g.specularColorMap.value=f.specularColorMap,e(f.specularColorMap,g.specularColorMapTransform)),f.specularIntensityMap&&(g.specularIntensityMap.value=f.specularIntensityMap,e(f.specularIntensityMap,g.specularIntensityMapTransform))}function m(g,f){f.matcap&&(g.matcap.value=f.matcap)}function _(g,f){const y=t.get(f).light;g.referencePosition.value.setFromMatrixPosition(y.matrixWorld),g.nearDistance.value=y.shadow.camera.near,g.farDistance.value=y.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:i}}function Km(s,t,e,n){let i={},r={},a=[];const o=s.getParameter(s.MAX_UNIFORM_BUFFER_BINDINGS);function l(y,v){const x=v.program;n.uniformBlockBinding(y,x)}function c(y,v){let x=i[y.id];x===void 0&&(m(y),x=h(y),i[y.id]=x,y.addEventListener("dispose",g));const w=v.program;n.updateUBOMapping(y,w);const E=t.render.frame;r[y.id]!==E&&(d(y),r[y.id]=E)}function h(y){const v=u();y.__bindingPointIndex=v;const x=s.createBuffer(),w=y.__size,E=y.usage;return s.bindBuffer(s.UNIFORM_BUFFER,x),s.bufferData(s.UNIFORM_BUFFER,w,E),s.bindBuffer(s.UNIFORM_BUFFER,null),s.bindBufferBase(s.UNIFORM_BUFFER,v,x),x}function u(){for(let y=0;y<o;y++)if(a.indexOf(y)===-1)return a.push(y),y;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function d(y){const v=i[y.id],x=y.uniforms,w=y.__cache;s.bindBuffer(s.UNIFORM_BUFFER,v);for(let E=0,R=x.length;E<R;E++){const C=Array.isArray(x[E])?x[E]:[x[E]];for(let T=0,b=C.length;T<b;T++){const P=C[T];if(p(P,E,T,w)===!0){const z=P.__offset,N=Array.isArray(P.value)?P.value:[P.value];let V=0;for(let Y=0;Y<N.length;Y++){const G=N[Y],Q=_(G);typeof G=="number"||typeof G=="boolean"?(P.__data[0]=G,s.bufferSubData(s.UNIFORM_BUFFER,z+V,P.__data)):G.isMatrix3?(P.__data[0]=G.elements[0],P.__data[1]=G.elements[1],P.__data[2]=G.elements[2],P.__data[3]=0,P.__data[4]=G.elements[3],P.__data[5]=G.elements[4],P.__data[6]=G.elements[5],P.__data[7]=0,P.__data[8]=G.elements[6],P.__data[9]=G.elements[7],P.__data[10]=G.elements[8],P.__data[11]=0):(G.toArray(P.__data,V),V+=Q.storage/Float32Array.BYTES_PER_ELEMENT)}s.bufferSubData(s.UNIFORM_BUFFER,z,P.__data)}}}s.bindBuffer(s.UNIFORM_BUFFER,null)}function p(y,v,x,w){const E=y.value,R=v+"_"+x;if(w[R]===void 0)return typeof E=="number"||typeof E=="boolean"?w[R]=E:w[R]=E.clone(),!0;{const C=w[R];if(typeof E=="number"||typeof E=="boolean"){if(C!==E)return w[R]=E,!0}else if(C.equals(E)===!1)return C.copy(E),!0}return!1}function m(y){const v=y.uniforms;let x=0;const w=16;for(let R=0,C=v.length;R<C;R++){const T=Array.isArray(v[R])?v[R]:[v[R]];for(let b=0,P=T.length;b<P;b++){const z=T[b],N=Array.isArray(z.value)?z.value:[z.value];for(let V=0,Y=N.length;V<Y;V++){const G=N[V],Q=_(G),W=x%w,rt=W%Q.boundary,ut=W+rt;x+=rt,ut!==0&&w-ut<Q.storage&&(x+=w-ut),z.__data=new Float32Array(Q.storage/Float32Array.BYTES_PER_ELEMENT),z.__offset=x,x+=Q.storage}}}const E=x%w;return E>0&&(x+=w-E),y.__size=x,y.__cache={},this}function _(y){const v={boundary:0,storage:0};return typeof y=="number"||typeof y=="boolean"?(v.boundary=4,v.storage=4):y.isVector2?(v.boundary=8,v.storage=8):y.isVector3||y.isColor?(v.boundary=16,v.storage=12):y.isVector4?(v.boundary=16,v.storage=16):y.isMatrix3?(v.boundary=48,v.storage=48):y.isMatrix4?(v.boundary=64,v.storage=64):y.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",y),v}function g(y){const v=y.target;v.removeEventListener("dispose",g);const x=a.indexOf(v.__bindingPointIndex);a.splice(x,1),s.deleteBuffer(i[v.id]),delete i[v.id],delete r[v.id]}function f(){for(const y in i)s.deleteBuffer(i[y]);a=[],i={},r={}}return{bind:l,update:c,dispose:f}}class Jm{constructor(t={}){const{canvas:e=Oh(),context:n=null,depth:i=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reverseDepthBuffer:d=!1}=t;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=n.getContextAttributes().alpha}else p=a;const m=new Uint32Array(4),_=new Int32Array(4);let g=null,f=null;const y=[],v=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=He,this.toneMapping=ri,this.toneMappingExposure=1;const x=this;let w=!1,E=0,R=0,C=null,T=-1,b=null;const P=new Me,z=new Me;let N=null;const V=new Nt(0);let Y=0,G=e.width,Q=e.height,W=1,rt=null,ut=null;const Tt=new Me(0,0,G,Q),Ht=new Me(0,0,G,Q);let he=!1;const q=new so;let nt=!1,yt=!1;const at=new _e,Ct=new _e,Lt=new U,Vt=new Me,ve={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let jt=!1;function Ae(){return C===null?W:1}let D=n;function an(M,L){return e.getContext(M,L)}try{const M={alpha:!0,depth:i,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${ja}`),e.addEventListener("webglcontextlost",J,!1),e.addEventListener("webglcontextrestored",ht,!1),e.addEventListener("webglcontextcreationerror",lt,!1),D===null){const L="webgl2";if(D=an(L,M),D===null)throw an(L)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(M){throw console.error("THREE.WebGLRenderer: "+M.message),M}let Wt,Xt,wt,fe,Et,A,S,O,K,Z,$,St,ot,pt,Yt,tt,mt,Rt,Pt,gt,$t,Ot,ue,I;function st(){Wt=new ef(D),Wt.init(),Ot=new Hm(D,Wt),Xt=new Yp(D,Wt,t,Ot),wt=new Fm(D,Wt),Xt.reverseDepthBuffer&&d&&wt.buffers.depth.setReversed(!0),fe=new rf(D),Et=new Mm,A=new zm(D,Wt,wt,Et,Xt,Ot,fe),S=new Jp(x),O=new tf(x),K=new dd(D),ue=new qp(D,K),Z=new nf(D,K,fe,ue),$=new of(D,Z,K,fe),Pt=new af(D,Xt,A),tt=new Kp(Et),St=new bm(x,S,O,Wt,Xt,ue,tt),ot=new Ym(x,Et),pt=new Em,Yt=new Im(Wt),Rt=new $p(x,S,O,wt,$,p,l),mt=new Nm(x,$,Xt),I=new Km(D,fe,Xt,wt),gt=new jp(D,Wt,fe),$t=new sf(D,Wt,fe),fe.programs=St.programs,x.capabilities=Xt,x.extensions=Wt,x.properties=Et,x.renderLists=pt,x.shadowMap=mt,x.state=wt,x.info=fe}st();const X=new qm(x,D);this.xr=X,this.getContext=function(){return D},this.getContextAttributes=function(){return D.getContextAttributes()},this.forceContextLoss=function(){const M=Wt.get("WEBGL_lose_context");M&&M.loseContext()},this.forceContextRestore=function(){const M=Wt.get("WEBGL_lose_context");M&&M.restoreContext()},this.getPixelRatio=function(){return W},this.setPixelRatio=function(M){M!==void 0&&(W=M,this.setSize(G,Q,!1))},this.getSize=function(M){return M.set(G,Q)},this.setSize=function(M,L,F=!0){if(X.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}G=M,Q=L,e.width=Math.floor(M*W),e.height=Math.floor(L*W),F===!0&&(e.style.width=M+"px",e.style.height=L+"px"),this.setViewport(0,0,M,L)},this.getDrawingBufferSize=function(M){return M.set(G*W,Q*W).floor()},this.setDrawingBufferSize=function(M,L,F){G=M,Q=L,W=F,e.width=Math.floor(M*F),e.height=Math.floor(L*F),this.setViewport(0,0,M,L)},this.getCurrentViewport=function(M){return M.copy(P)},this.getViewport=function(M){return M.copy(Tt)},this.setViewport=function(M,L,F,B){M.isVector4?Tt.set(M.x,M.y,M.z,M.w):Tt.set(M,L,F,B),wt.viewport(P.copy(Tt).multiplyScalar(W).round())},this.getScissor=function(M){return M.copy(Ht)},this.setScissor=function(M,L,F,B){M.isVector4?Ht.set(M.x,M.y,M.z,M.w):Ht.set(M,L,F,B),wt.scissor(z.copy(Ht).multiplyScalar(W).round())},this.getScissorTest=function(){return he},this.setScissorTest=function(M){wt.setScissorTest(he=M)},this.setOpaqueSort=function(M){rt=M},this.setTransparentSort=function(M){ut=M},this.getClearColor=function(M){return M.copy(Rt.getClearColor())},this.setClearColor=function(){Rt.setClearColor.apply(Rt,arguments)},this.getClearAlpha=function(){return Rt.getClearAlpha()},this.setClearAlpha=function(){Rt.setClearAlpha.apply(Rt,arguments)},this.clear=function(M=!0,L=!0,F=!0){let B=0;if(M){let k=!1;if(C!==null){const et=C.texture.format;k=et===eo||et===to||et===Qa}if(k){const et=C.texture.type,ct=et===Xn||et===Mi||et===Rs||et===rs||et===Ka||et===Ja,_t=Rt.getClearColor(),xt=Rt.getClearAlpha(),It=_t.r,Dt=_t.g,vt=_t.b;ct?(m[0]=It,m[1]=Dt,m[2]=vt,m[3]=xt,D.clearBufferuiv(D.COLOR,0,m)):(_[0]=It,_[1]=Dt,_[2]=vt,_[3]=xt,D.clearBufferiv(D.COLOR,0,_))}else B|=D.COLOR_BUFFER_BIT}L&&(B|=D.DEPTH_BUFFER_BIT),F&&(B|=D.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),D.clear(B)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",J,!1),e.removeEventListener("webglcontextrestored",ht,!1),e.removeEventListener("webglcontextcreationerror",lt,!1),pt.dispose(),Yt.dispose(),Et.dispose(),S.dispose(),O.dispose(),$.dispose(),ue.dispose(),I.dispose(),St.dispose(),X.dispose(),X.removeEventListener("sessionstart",mo),X.removeEventListener("sessionend",go),ci.stop()};function J(M){M.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),w=!0}function ht(){console.log("THREE.WebGLRenderer: Context Restored."),w=!1;const M=fe.autoReset,L=mt.enabled,F=mt.autoUpdate,B=mt.needsUpdate,k=mt.type;st(),fe.autoReset=M,mt.enabled=L,mt.autoUpdate=F,mt.needsUpdate=B,mt.type=k}function lt(M){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",M.statusMessage)}function kt(M){const L=M.target;L.removeEventListener("dispose",kt),be(L)}function be(M){Oe(M),Et.remove(M)}function Oe(M){const L=Et.get(M).programs;L!==void 0&&(L.forEach(function(F){St.releaseProgram(F)}),M.isShaderMaterial&&St.releaseShaderCache(M))}this.renderBufferDirect=function(M,L,F,B,k,et){L===null&&(L=ve);const ct=k.isMesh&&k.matrixWorld.determinant()<0,_t=Cc(M,L,F,B,k);wt.setMaterial(B,ct);let xt=F.index,It=1;if(B.wireframe===!0){if(xt=Z.getWireframeAttribute(F),xt===void 0)return;It=2}const Dt=F.drawRange,vt=F.attributes.position;let Qt=Dt.start*It,pe=(Dt.start+Dt.count)*It;et!==null&&(Qt=Math.max(Qt,et.start*It),pe=Math.min(pe,(et.start+et.count)*It)),xt!==null?(Qt=Math.max(Qt,0),pe=Math.min(pe,xt.count)):vt!=null&&(Qt=Math.max(Qt,0),pe=Math.min(pe,vt.count));const me=pe-Qt;if(me<0||me===1/0)return;ue.setup(k,B,_t,F,xt);let Ke,ee=gt;if(xt!==null&&(Ke=K.get(xt),ee=$t,ee.setIndex(Ke)),k.isMesh)B.wireframe===!0?(wt.setLineWidth(B.wireframeLinewidth*Ae()),ee.setMode(D.LINES)):ee.setMode(D.TRIANGLES);else if(k.isLine){let bt=B.linewidth;bt===void 0&&(bt=1),wt.setLineWidth(bt*Ae()),k.isLineSegments?ee.setMode(D.LINES):k.isLineLoop?ee.setMode(D.LINE_LOOP):ee.setMode(D.LINE_STRIP)}else k.isPoints?ee.setMode(D.POINTS):k.isSprite&&ee.setMode(D.TRIANGLES);if(k.isBatchedMesh)if(k._multiDrawInstances!==null)ee.renderMultiDrawInstances(k._multiDrawStarts,k._multiDrawCounts,k._multiDrawCount,k._multiDrawInstances);else if(Wt.get("WEBGL_multi_draw"))ee.renderMultiDraw(k._multiDrawStarts,k._multiDrawCounts,k._multiDrawCount);else{const bt=k._multiDrawStarts,kn=k._multiDrawCounts,ne=k._multiDrawCount,un=xt?K.get(xt).bytesPerElement:1,Ri=Et.get(B).currentProgram.getUniforms();for(let Je=0;Je<ne;Je++)Ri.setValue(D,"_gl_DrawID",Je),ee.render(bt[Je]/un,kn[Je])}else if(k.isInstancedMesh)ee.renderInstances(Qt,me,k.count);else if(F.isInstancedBufferGeometry){const bt=F._maxInstanceCount!==void 0?F._maxInstanceCount:1/0,kn=Math.min(F.instanceCount,bt);ee.renderInstances(Qt,me,kn)}else ee.render(Qt,me)};function ae(M,L,F){M.transparent===!0&&M.side===De&&M.forceSinglePass===!1?(M.side=je,M.needsUpdate=!0,Ds(M,L,F),M.side=ai,M.needsUpdate=!0,Ds(M,L,F),M.side=De):Ds(M,L,F)}this.compile=function(M,L,F=null){F===null&&(F=M),f=Yt.get(F),f.init(L),v.push(f),F.traverseVisible(function(k){k.isLight&&k.layers.test(L.layers)&&(f.pushLight(k),k.castShadow&&f.pushShadow(k))}),M!==F&&M.traverseVisible(function(k){k.isLight&&k.layers.test(L.layers)&&(f.pushLight(k),k.castShadow&&f.pushShadow(k))}),f.setupLights();const B=new Set;return M.traverse(function(k){if(!(k.isMesh||k.isPoints||k.isLine||k.isSprite))return;const et=k.material;if(et)if(Array.isArray(et))for(let ct=0;ct<et.length;ct++){const _t=et[ct];ae(_t,F,k),B.add(_t)}else ae(et,F,k),B.add(et)}),v.pop(),f=null,B},this.compileAsync=function(M,L,F=null){const B=this.compile(M,L,F);return new Promise(k=>{function et(){if(B.forEach(function(ct){Et.get(ct).currentProgram.isReady()&&B.delete(ct)}),B.size===0){k(M);return}setTimeout(et,10)}Wt.get("KHR_parallel_shader_compile")!==null?et():setTimeout(et,10)})};let dn=null;function Ln(M){dn&&dn(M)}function mo(){ci.stop()}function go(){ci.start()}const ci=new dc;ci.setAnimationLoop(Ln),typeof self<"u"&&ci.setContext(self),this.setAnimationLoop=function(M){dn=M,X.setAnimationLoop(M),M===null?ci.stop():ci.start()},X.addEventListener("sessionstart",mo),X.addEventListener("sessionend",go),this.render=function(M,L){if(L!==void 0&&L.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(w===!0)return;if(M.matrixWorldAutoUpdate===!0&&M.updateMatrixWorld(),L.parent===null&&L.matrixWorldAutoUpdate===!0&&L.updateMatrixWorld(),X.enabled===!0&&X.isPresenting===!0&&(X.cameraAutoUpdate===!0&&X.updateCamera(L),L=X.getCamera()),M.isScene===!0&&M.onBeforeRender(x,M,L,C),f=Yt.get(M,v.length),f.init(L),v.push(f),Ct.multiplyMatrices(L.projectionMatrix,L.matrixWorldInverse),q.setFromProjectionMatrix(Ct),yt=this.localClippingEnabled,nt=tt.init(this.clippingPlanes,yt),g=pt.get(M,y.length),g.init(),y.push(g),X.enabled===!0&&X.isPresenting===!0){const et=x.xr.getDepthSensingMesh();et!==null&&Ar(et,L,-1/0,x.sortObjects)}Ar(M,L,0,x.sortObjects),g.finish(),x.sortObjects===!0&&g.sort(rt,ut),jt=X.enabled===!1||X.isPresenting===!1||X.hasDepthSensing()===!1,jt&&Rt.addToRenderList(g,M),this.info.render.frame++,nt===!0&&tt.beginShadows();const F=f.state.shadowsArray;mt.render(F,M,L),nt===!0&&tt.endShadows(),this.info.autoReset===!0&&this.info.reset();const B=g.opaque,k=g.transmissive;if(f.setupLights(),L.isArrayCamera){const et=L.cameras;if(k.length>0)for(let ct=0,_t=et.length;ct<_t;ct++){const xt=et[ct];xo(B,k,M,xt)}jt&&Rt.render(M);for(let ct=0,_t=et.length;ct<_t;ct++){const xt=et[ct];_o(g,M,xt,xt.viewport)}}else k.length>0&&xo(B,k,M,L),jt&&Rt.render(M),_o(g,M,L);C!==null&&(A.updateMultisampleRenderTarget(C),A.updateRenderTargetMipmap(C)),M.isScene===!0&&M.onAfterRender(x,M,L),ue.resetDefaultState(),T=-1,b=null,v.pop(),v.length>0?(f=v[v.length-1],nt===!0&&tt.setGlobalState(x.clippingPlanes,f.state.camera)):f=null,y.pop(),y.length>0?g=y[y.length-1]:g=null};function Ar(M,L,F,B){if(M.visible===!1)return;if(M.layers.test(L.layers)){if(M.isGroup)F=M.renderOrder;else if(M.isLOD)M.autoUpdate===!0&&M.update(L);else if(M.isLight)f.pushLight(M),M.castShadow&&f.pushShadow(M);else if(M.isSprite){if(!M.frustumCulled||q.intersectsSprite(M)){B&&Vt.setFromMatrixPosition(M.matrixWorld).applyMatrix4(Ct);const ct=$.update(M),_t=M.material;_t.visible&&g.push(M,ct,_t,F,Vt.z,null)}}else if((M.isMesh||M.isLine||M.isPoints)&&(!M.frustumCulled||q.intersectsObject(M))){const ct=$.update(M),_t=M.material;if(B&&(M.boundingSphere!==void 0?(M.boundingSphere===null&&M.computeBoundingSphere(),Vt.copy(M.boundingSphere.center)):(ct.boundingSphere===null&&ct.computeBoundingSphere(),Vt.copy(ct.boundingSphere.center)),Vt.applyMatrix4(M.matrixWorld).applyMatrix4(Ct)),Array.isArray(_t)){const xt=ct.groups;for(let It=0,Dt=xt.length;It<Dt;It++){const vt=xt[It],Qt=_t[vt.materialIndex];Qt&&Qt.visible&&g.push(M,ct,Qt,F,Vt.z,vt)}}else _t.visible&&g.push(M,ct,_t,F,Vt.z,null)}}const et=M.children;for(let ct=0,_t=et.length;ct<_t;ct++)Ar(et[ct],L,F,B)}function _o(M,L,F,B){const k=M.opaque,et=M.transmissive,ct=M.transparent;f.setupLightsView(F),nt===!0&&tt.setGlobalState(x.clippingPlanes,F),B&&wt.viewport(P.copy(B)),k.length>0&&ks(k,L,F),et.length>0&&ks(et,L,F),ct.length>0&&ks(ct,L,F),wt.buffers.depth.setTest(!0),wt.buffers.depth.setMask(!0),wt.buffers.color.setMask(!0),wt.setPolygonOffset(!1)}function xo(M,L,F,B){if((F.isScene===!0?F.overrideMaterial:null)!==null)return;f.state.transmissionRenderTarget[B.id]===void 0&&(f.state.transmissionRenderTarget[B.id]=new Ti(1,1,{generateMipmaps:!0,type:Wt.has("EXT_color_buffer_half_float")||Wt.has("EXT_color_buffer_float")?Ps:Xn,minFilter:Si,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:Kt.workingColorSpace}));const et=f.state.transmissionRenderTarget[B.id],ct=B.viewport||P;et.setSize(ct.z,ct.w);const _t=x.getRenderTarget();x.setRenderTarget(et),x.getClearColor(V),Y=x.getClearAlpha(),Y<1&&x.setClearColor(16777215,.5),x.clear(),jt&&Rt.render(F);const xt=x.toneMapping;x.toneMapping=ri;const It=B.viewport;if(B.viewport!==void 0&&(B.viewport=void 0),f.setupLightsView(B),nt===!0&&tt.setGlobalState(x.clippingPlanes,B),ks(M,F,B),A.updateMultisampleRenderTarget(et),A.updateRenderTargetMipmap(et),Wt.has("WEBGL_multisampled_render_to_texture")===!1){let Dt=!1;for(let vt=0,Qt=L.length;vt<Qt;vt++){const pe=L[vt],me=pe.object,Ke=pe.geometry,ee=pe.material,bt=pe.group;if(ee.side===De&&me.layers.test(B.layers)){const kn=ee.side;ee.side=je,ee.needsUpdate=!0,vo(me,F,B,Ke,ee,bt),ee.side=kn,ee.needsUpdate=!0,Dt=!0}}Dt===!0&&(A.updateMultisampleRenderTarget(et),A.updateRenderTargetMipmap(et))}x.setRenderTarget(_t),x.setClearColor(V,Y),It!==void 0&&(B.viewport=It),x.toneMapping=xt}function ks(M,L,F){const B=L.isScene===!0?L.overrideMaterial:null;for(let k=0,et=M.length;k<et;k++){const ct=M[k],_t=ct.object,xt=ct.geometry,It=B===null?ct.material:B,Dt=ct.group;_t.layers.test(F.layers)&&vo(_t,L,F,xt,It,Dt)}}function vo(M,L,F,B,k,et){M.onBeforeRender(x,L,F,B,k,et),M.modelViewMatrix.multiplyMatrices(F.matrixWorldInverse,M.matrixWorld),M.normalMatrix.getNormalMatrix(M.modelViewMatrix),k.onBeforeRender(x,L,F,B,M,et),k.transparent===!0&&k.side===De&&k.forceSinglePass===!1?(k.side=je,k.needsUpdate=!0,x.renderBufferDirect(F,L,B,k,M,et),k.side=ai,k.needsUpdate=!0,x.renderBufferDirect(F,L,B,k,M,et),k.side=De):x.renderBufferDirect(F,L,B,k,M,et),M.onAfterRender(x,L,F,B,k,et)}function Ds(M,L,F){L.isScene!==!0&&(L=ve);const B=Et.get(M),k=f.state.lights,et=f.state.shadowsArray,ct=k.state.version,_t=St.getParameters(M,k.state,et,L,F),xt=St.getProgramCacheKey(_t);let It=B.programs;B.environment=M.isMeshStandardMaterial?L.environment:null,B.fog=L.fog,B.envMap=(M.isMeshStandardMaterial?O:S).get(M.envMap||B.environment),B.envMapRotation=B.environment!==null&&M.envMap===null?L.environmentRotation:M.envMapRotation,It===void 0&&(M.addEventListener("dispose",kt),It=new Map,B.programs=It);let Dt=It.get(xt);if(Dt!==void 0){if(B.currentProgram===Dt&&B.lightsStateVersion===ct)return So(M,_t),Dt}else _t.uniforms=St.getUniforms(M),M.onBeforeCompile(_t,x),Dt=St.acquireProgram(_t,xt),It.set(xt,Dt),B.uniforms=_t.uniforms;const vt=B.uniforms;return(!M.isShaderMaterial&&!M.isRawShaderMaterial||M.clipping===!0)&&(vt.clippingPlanes=tt.uniform),So(M,_t),B.needsLights=Ic(M),B.lightsStateVersion=ct,B.needsLights&&(vt.ambientLightColor.value=k.state.ambient,vt.lightProbe.value=k.state.probe,vt.directionalLights.value=k.state.directional,vt.directionalLightShadows.value=k.state.directionalShadow,vt.spotLights.value=k.state.spot,vt.spotLightShadows.value=k.state.spotShadow,vt.rectAreaLights.value=k.state.rectArea,vt.ltc_1.value=k.state.rectAreaLTC1,vt.ltc_2.value=k.state.rectAreaLTC2,vt.pointLights.value=k.state.point,vt.pointLightShadows.value=k.state.pointShadow,vt.hemisphereLights.value=k.state.hemi,vt.directionalShadowMap.value=k.state.directionalShadowMap,vt.directionalShadowMatrix.value=k.state.directionalShadowMatrix,vt.spotShadowMap.value=k.state.spotShadowMap,vt.spotLightMatrix.value=k.state.spotLightMatrix,vt.spotLightMap.value=k.state.spotLightMap,vt.pointShadowMap.value=k.state.pointShadowMap,vt.pointShadowMatrix.value=k.state.pointShadowMatrix),B.currentProgram=Dt,B.uniformsList=null,Dt}function yo(M){if(M.uniformsList===null){const L=M.currentProgram.getUniforms();M.uniformsList=dr.seqWithValue(L.seq,M.uniforms)}return M.uniformsList}function So(M,L){const F=Et.get(M);F.outputColorSpace=L.outputColorSpace,F.batching=L.batching,F.batchingColor=L.batchingColor,F.instancing=L.instancing,F.instancingColor=L.instancingColor,F.instancingMorph=L.instancingMorph,F.skinning=L.skinning,F.morphTargets=L.morphTargets,F.morphNormals=L.morphNormals,F.morphColors=L.morphColors,F.morphTargetsCount=L.morphTargetsCount,F.numClippingPlanes=L.numClippingPlanes,F.numIntersection=L.numClipIntersection,F.vertexAlphas=L.vertexAlphas,F.vertexTangents=L.vertexTangents,F.toneMapping=L.toneMapping}function Cc(M,L,F,B,k){L.isScene!==!0&&(L=ve),A.resetTextureUnits();const et=L.fog,ct=B.isMeshStandardMaterial?L.environment:null,_t=C===null?x.outputColorSpace:C.isXRRenderTarget===!0?C.texture.colorSpace:cs,xt=(B.isMeshStandardMaterial?O:S).get(B.envMap||ct),It=B.vertexColors===!0&&!!F.attributes.color&&F.attributes.color.itemSize===4,Dt=!!F.attributes.tangent&&(!!B.normalMap||B.anisotropy>0),vt=!!F.morphAttributes.position,Qt=!!F.morphAttributes.normal,pe=!!F.morphAttributes.color;let me=ri;B.toneMapped&&(C===null||C.isXRRenderTarget===!0)&&(me=x.toneMapping);const Ke=F.morphAttributes.position||F.morphAttributes.normal||F.morphAttributes.color,ee=Ke!==void 0?Ke.length:0,bt=Et.get(B),kn=f.state.lights;if(nt===!0&&(yt===!0||M!==b)){const on=M===b&&B.id===T;tt.setState(B,M,on)}let ne=!1;B.version===bt.__version?(bt.needsLights&&bt.lightsStateVersion!==kn.state.version||bt.outputColorSpace!==_t||k.isBatchedMesh&&bt.batching===!1||!k.isBatchedMesh&&bt.batching===!0||k.isBatchedMesh&&bt.batchingColor===!0&&k.colorTexture===null||k.isBatchedMesh&&bt.batchingColor===!1&&k.colorTexture!==null||k.isInstancedMesh&&bt.instancing===!1||!k.isInstancedMesh&&bt.instancing===!0||k.isSkinnedMesh&&bt.skinning===!1||!k.isSkinnedMesh&&bt.skinning===!0||k.isInstancedMesh&&bt.instancingColor===!0&&k.instanceColor===null||k.isInstancedMesh&&bt.instancingColor===!1&&k.instanceColor!==null||k.isInstancedMesh&&bt.instancingMorph===!0&&k.morphTexture===null||k.isInstancedMesh&&bt.instancingMorph===!1&&k.morphTexture!==null||bt.envMap!==xt||B.fog===!0&&bt.fog!==et||bt.numClippingPlanes!==void 0&&(bt.numClippingPlanes!==tt.numPlanes||bt.numIntersection!==tt.numIntersection)||bt.vertexAlphas!==It||bt.vertexTangents!==Dt||bt.morphTargets!==vt||bt.morphNormals!==Qt||bt.morphColors!==pe||bt.toneMapping!==me||bt.morphTargetsCount!==ee)&&(ne=!0):(ne=!0,bt.__version=B.version);let un=bt.currentProgram;ne===!0&&(un=Ds(B,L,k));let Ri=!1,Je=!1,ps=!1;const ge=un.getUniforms(),bn=bt.uniforms;if(wt.useProgram(un.program)&&(Ri=!0,Je=!0,ps=!0),B.id!==T&&(T=B.id,Je=!0),Ri||b!==M){wt.buffers.depth.getReversed()?(at.copy(M.projectionMatrix),Bh(at),zh(at),ge.setValue(D,"projectionMatrix",at)):ge.setValue(D,"projectionMatrix",M.projectionMatrix),ge.setValue(D,"viewMatrix",M.matrixWorldInverse);const $n=ge.map.cameraPosition;$n!==void 0&&$n.setValue(D,Lt.setFromMatrixPosition(M.matrixWorld)),Xt.logarithmicDepthBuffer&&ge.setValue(D,"logDepthBufFC",2/(Math.log(M.far+1)/Math.LN2)),(B.isMeshPhongMaterial||B.isMeshToonMaterial||B.isMeshLambertMaterial||B.isMeshBasicMaterial||B.isMeshStandardMaterial||B.isShaderMaterial)&&ge.setValue(D,"isOrthographic",M.isOrthographicCamera===!0),b!==M&&(b=M,Je=!0,ps=!0)}if(k.isSkinnedMesh){ge.setOptional(D,k,"bindMatrix"),ge.setOptional(D,k,"bindMatrixInverse");const on=k.skeleton;on&&(on.boneTexture===null&&on.computeBoneTexture(),ge.setValue(D,"boneTexture",on.boneTexture,A))}k.isBatchedMesh&&(ge.setOptional(D,k,"batchingTexture"),ge.setValue(D,"batchingTexture",k._matricesTexture,A),ge.setOptional(D,k,"batchingIdTexture"),ge.setValue(D,"batchingIdTexture",k._indirectTexture,A),ge.setOptional(D,k,"batchingColorTexture"),k._colorsTexture!==null&&ge.setValue(D,"batchingColorTexture",k._colorsTexture,A));const fs=F.morphAttributes;if((fs.position!==void 0||fs.normal!==void 0||fs.color!==void 0)&&Pt.update(k,F,un),(Je||bt.receiveShadow!==k.receiveShadow)&&(bt.receiveShadow=k.receiveShadow,ge.setValue(D,"receiveShadow",k.receiveShadow)),B.isMeshGouraudMaterial&&B.envMap!==null&&(bn.envMap.value=xt,bn.flipEnvMap.value=xt.isCubeTexture&&xt.isRenderTargetTexture===!1?-1:1),B.isMeshStandardMaterial&&B.envMap===null&&L.environment!==null&&(bn.envMapIntensity.value=L.environmentIntensity),Je&&(ge.setValue(D,"toneMappingExposure",x.toneMappingExposure),bt.needsLights&&Pc(bn,ps),et&&B.fog===!0&&ot.refreshFogUniforms(bn,et),ot.refreshMaterialUniforms(bn,B,W,Q,f.state.transmissionRenderTarget[M.id]),dr.upload(D,yo(bt),bn,A)),B.isShaderMaterial&&B.uniformsNeedUpdate===!0&&(dr.upload(D,yo(bt),bn,A),B.uniformsNeedUpdate=!1),B.isSpriteMaterial&&ge.setValue(D,"center",k.center),ge.setValue(D,"modelViewMatrix",k.modelViewMatrix),ge.setValue(D,"normalMatrix",k.normalMatrix),ge.setValue(D,"modelMatrix",k.matrixWorld),B.isShaderMaterial||B.isRawShaderMaterial){const on=B.uniformsGroups;for(let $n=0,qn=on.length;$n<qn;$n++){const bo=on[$n];I.update(bo,un),I.bind(bo,un)}}return un}function Pc(M,L){M.ambientLightColor.needsUpdate=L,M.lightProbe.needsUpdate=L,M.directionalLights.needsUpdate=L,M.directionalLightShadows.needsUpdate=L,M.pointLights.needsUpdate=L,M.pointLightShadows.needsUpdate=L,M.spotLights.needsUpdate=L,M.spotLightShadows.needsUpdate=L,M.rectAreaLights.needsUpdate=L,M.hemisphereLights.needsUpdate=L}function Ic(M){return M.isMeshLambertMaterial||M.isMeshToonMaterial||M.isMeshPhongMaterial||M.isMeshStandardMaterial||M.isShadowMaterial||M.isShaderMaterial&&M.lights===!0}this.getActiveCubeFace=function(){return E},this.getActiveMipmapLevel=function(){return R},this.getRenderTarget=function(){return C},this.setRenderTargetTextures=function(M,L,F){Et.get(M.texture).__webglTexture=L,Et.get(M.depthTexture).__webglTexture=F;const B=Et.get(M);B.__hasExternalTextures=!0,B.__autoAllocateDepthBuffer=F===void 0,B.__autoAllocateDepthBuffer||Wt.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),B.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(M,L){const F=Et.get(M);F.__webglFramebuffer=L,F.__useDefaultFramebuffer=L===void 0},this.setRenderTarget=function(M,L=0,F=0){C=M,E=L,R=F;let B=!0,k=null,et=!1,ct=!1;if(M){const xt=Et.get(M);if(xt.__useDefaultFramebuffer!==void 0)wt.bindFramebuffer(D.FRAMEBUFFER,null),B=!1;else if(xt.__webglFramebuffer===void 0)A.setupRenderTarget(M);else if(xt.__hasExternalTextures)A.rebindTextures(M,Et.get(M.texture).__webglTexture,Et.get(M.depthTexture).__webglTexture);else if(M.depthBuffer){const vt=M.depthTexture;if(xt.__boundDepthTexture!==vt){if(vt!==null&&Et.has(vt)&&(M.width!==vt.image.width||M.height!==vt.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");A.setupDepthRenderbuffer(M)}}const It=M.texture;(It.isData3DTexture||It.isDataArrayTexture||It.isCompressedArrayTexture)&&(ct=!0);const Dt=Et.get(M).__webglFramebuffer;M.isWebGLCubeRenderTarget?(Array.isArray(Dt[L])?k=Dt[L][F]:k=Dt[L],et=!0):M.samples>0&&A.useMultisampledRTT(M)===!1?k=Et.get(M).__webglMultisampledFramebuffer:Array.isArray(Dt)?k=Dt[F]:k=Dt,P.copy(M.viewport),z.copy(M.scissor),N=M.scissorTest}else P.copy(Tt).multiplyScalar(W).floor(),z.copy(Ht).multiplyScalar(W).floor(),N=he;if(wt.bindFramebuffer(D.FRAMEBUFFER,k)&&B&&wt.drawBuffers(M,k),wt.viewport(P),wt.scissor(z),wt.setScissorTest(N),et){const xt=Et.get(M.texture);D.framebufferTexture2D(D.FRAMEBUFFER,D.COLOR_ATTACHMENT0,D.TEXTURE_CUBE_MAP_POSITIVE_X+L,xt.__webglTexture,F)}else if(ct){const xt=Et.get(M.texture),It=L||0;D.framebufferTextureLayer(D.FRAMEBUFFER,D.COLOR_ATTACHMENT0,xt.__webglTexture,F||0,It)}T=-1},this.readRenderTargetPixels=function(M,L,F,B,k,et,ct){if(!(M&&M.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let _t=Et.get(M).__webglFramebuffer;if(M.isWebGLCubeRenderTarget&&ct!==void 0&&(_t=_t[ct]),_t){wt.bindFramebuffer(D.FRAMEBUFFER,_t);try{const xt=M.texture,It=xt.format,Dt=xt.type;if(!Xt.textureFormatReadable(It)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!Xt.textureTypeReadable(Dt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}L>=0&&L<=M.width-B&&F>=0&&F<=M.height-k&&D.readPixels(L,F,B,k,Ot.convert(It),Ot.convert(Dt),et)}finally{const xt=C!==null?Et.get(C).__webglFramebuffer:null;wt.bindFramebuffer(D.FRAMEBUFFER,xt)}}},this.readRenderTargetPixelsAsync=async function(M,L,F,B,k,et,ct){if(!(M&&M.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let _t=Et.get(M).__webglFramebuffer;if(M.isWebGLCubeRenderTarget&&ct!==void 0&&(_t=_t[ct]),_t){const xt=M.texture,It=xt.format,Dt=xt.type;if(!Xt.textureFormatReadable(It))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!Xt.textureTypeReadable(Dt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(L>=0&&L<=M.width-B&&F>=0&&F<=M.height-k){wt.bindFramebuffer(D.FRAMEBUFFER,_t);const vt=D.createBuffer();D.bindBuffer(D.PIXEL_PACK_BUFFER,vt),D.bufferData(D.PIXEL_PACK_BUFFER,et.byteLength,D.STREAM_READ),D.readPixels(L,F,B,k,Ot.convert(It),Ot.convert(Dt),0);const Qt=C!==null?Et.get(C).__webglFramebuffer:null;wt.bindFramebuffer(D.FRAMEBUFFER,Qt);const pe=D.fenceSync(D.SYNC_GPU_COMMANDS_COMPLETE,0);return D.flush(),await Fh(D,pe,4),D.bindBuffer(D.PIXEL_PACK_BUFFER,vt),D.getBufferSubData(D.PIXEL_PACK_BUFFER,0,et),D.deleteBuffer(vt),D.deleteSync(pe),et}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(M,L=null,F=0){M.isTexture!==!0&&(Ms("WebGLRenderer: copyFramebufferToTexture function signature has changed."),L=arguments[0]||null,M=arguments[1]);const B=Math.pow(2,-F),k=Math.floor(M.image.width*B),et=Math.floor(M.image.height*B),ct=L!==null?L.x:0,_t=L!==null?L.y:0;A.setTexture2D(M,0),D.copyTexSubImage2D(D.TEXTURE_2D,F,0,0,ct,_t,k,et),wt.unbindTexture()},this.copyTextureToTexture=function(M,L,F=null,B=null,k=0){M.isTexture!==!0&&(Ms("WebGLRenderer: copyTextureToTexture function signature has changed."),B=arguments[0]||null,M=arguments[1],L=arguments[2],k=arguments[3]||0,F=null);let et,ct,_t,xt,It,Dt,vt,Qt,pe;const me=M.isCompressedTexture?M.mipmaps[k]:M.image;F!==null?(et=F.max.x-F.min.x,ct=F.max.y-F.min.y,_t=F.isBox3?F.max.z-F.min.z:1,xt=F.min.x,It=F.min.y,Dt=F.isBox3?F.min.z:0):(et=me.width,ct=me.height,_t=me.depth||1,xt=0,It=0,Dt=0),B!==null?(vt=B.x,Qt=B.y,pe=B.z):(vt=0,Qt=0,pe=0);const Ke=Ot.convert(L.format),ee=Ot.convert(L.type);let bt;L.isData3DTexture?(A.setTexture3D(L,0),bt=D.TEXTURE_3D):L.isDataArrayTexture||L.isCompressedArrayTexture?(A.setTexture2DArray(L,0),bt=D.TEXTURE_2D_ARRAY):(A.setTexture2D(L,0),bt=D.TEXTURE_2D),D.pixelStorei(D.UNPACK_FLIP_Y_WEBGL,L.flipY),D.pixelStorei(D.UNPACK_PREMULTIPLY_ALPHA_WEBGL,L.premultiplyAlpha),D.pixelStorei(D.UNPACK_ALIGNMENT,L.unpackAlignment);const kn=D.getParameter(D.UNPACK_ROW_LENGTH),ne=D.getParameter(D.UNPACK_IMAGE_HEIGHT),un=D.getParameter(D.UNPACK_SKIP_PIXELS),Ri=D.getParameter(D.UNPACK_SKIP_ROWS),Je=D.getParameter(D.UNPACK_SKIP_IMAGES);D.pixelStorei(D.UNPACK_ROW_LENGTH,me.width),D.pixelStorei(D.UNPACK_IMAGE_HEIGHT,me.height),D.pixelStorei(D.UNPACK_SKIP_PIXELS,xt),D.pixelStorei(D.UNPACK_SKIP_ROWS,It),D.pixelStorei(D.UNPACK_SKIP_IMAGES,Dt);const ps=M.isDataArrayTexture||M.isData3DTexture,ge=L.isDataArrayTexture||L.isData3DTexture;if(M.isRenderTargetTexture||M.isDepthTexture){const bn=Et.get(M),fs=Et.get(L),on=Et.get(bn.__renderTarget),$n=Et.get(fs.__renderTarget);wt.bindFramebuffer(D.READ_FRAMEBUFFER,on.__webglFramebuffer),wt.bindFramebuffer(D.DRAW_FRAMEBUFFER,$n.__webglFramebuffer);for(let qn=0;qn<_t;qn++)ps&&D.framebufferTextureLayer(D.READ_FRAMEBUFFER,D.COLOR_ATTACHMENT0,Et.get(M).__webglTexture,k,Dt+qn),M.isDepthTexture?(ge&&D.framebufferTextureLayer(D.DRAW_FRAMEBUFFER,D.COLOR_ATTACHMENT0,Et.get(L).__webglTexture,k,pe+qn),D.blitFramebuffer(xt,It,et,ct,vt,Qt,et,ct,D.DEPTH_BUFFER_BIT,D.NEAREST)):ge?D.copyTexSubImage3D(bt,k,vt,Qt,pe+qn,xt,It,et,ct):D.copyTexSubImage2D(bt,k,vt,Qt,pe+qn,xt,It,et,ct);wt.bindFramebuffer(D.READ_FRAMEBUFFER,null),wt.bindFramebuffer(D.DRAW_FRAMEBUFFER,null)}else ge?M.isDataTexture||M.isData3DTexture?D.texSubImage3D(bt,k,vt,Qt,pe,et,ct,_t,Ke,ee,me.data):L.isCompressedArrayTexture?D.compressedTexSubImage3D(bt,k,vt,Qt,pe,et,ct,_t,Ke,me.data):D.texSubImage3D(bt,k,vt,Qt,pe,et,ct,_t,Ke,ee,me):M.isDataTexture?D.texSubImage2D(D.TEXTURE_2D,k,vt,Qt,et,ct,Ke,ee,me.data):M.isCompressedTexture?D.compressedTexSubImage2D(D.TEXTURE_2D,k,vt,Qt,me.width,me.height,Ke,me.data):D.texSubImage2D(D.TEXTURE_2D,k,vt,Qt,et,ct,Ke,ee,me);D.pixelStorei(D.UNPACK_ROW_LENGTH,kn),D.pixelStorei(D.UNPACK_IMAGE_HEIGHT,ne),D.pixelStorei(D.UNPACK_SKIP_PIXELS,un),D.pixelStorei(D.UNPACK_SKIP_ROWS,Ri),D.pixelStorei(D.UNPACK_SKIP_IMAGES,Je),k===0&&L.generateMipmaps&&D.generateMipmap(bt),wt.unbindTexture()},this.copyTextureToTexture3D=function(M,L,F=null,B=null,k=0){return M.isTexture!==!0&&(Ms("WebGLRenderer: copyTextureToTexture3D function signature has changed."),F=arguments[0]||null,B=arguments[1]||null,M=arguments[2],L=arguments[3],k=arguments[4]||0),Ms('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(M,L,F,B,k)},this.initRenderTarget=function(M){Et.get(M).__webglFramebuffer===void 0&&A.setupRenderTarget(M)},this.initTexture=function(M){M.isCubeTexture?A.setTextureCube(M,0):M.isData3DTexture?A.setTexture3D(M,0):M.isDataArrayTexture||M.isCompressedArrayTexture?A.setTexture2DArray(M,0):A.setTexture2D(M,0),wt.unbindTexture()},this.resetState=function(){E=0,R=0,C=null,wt.reset(),ue.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Gn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;const e=this.getContext();e.drawingBufferColorspace=Kt._getDrawingBufferColorSpace(t),e.unpackColorSpace=Kt._getUnpackColorSpace()}}class ao{constructor(t,e=1,n=1e3){this.isFog=!0,this.name="",this.color=new Nt(t),this.near=e,this.far=n}clone(){return new ao(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}}class yl extends Pe{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Pn,this.environmentIntensity=1,this.environmentRotation=new Pn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){const e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}}class Zm extends Ve{constructor(t=null,e=1,n=1,i,r,a,o,l,c=nn,h=nn,u,d){super(null,a,o,l,c,h,i,r,u,d),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Sl extends sn{constructor(t,e,n,i=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=i}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){const t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}}const Gi=new _e,bl=new _e,nr=[],Ml=new wi,Qm=new _e,vs=new ft,ys=new Is;class t0 extends ft{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new Sl(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let i=0;i<n;i++)this.setMatrixAt(i,Qm)}computeBoundingBox(){const t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new wi),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Gi),Ml.copy(t.boundingBox).applyMatrix4(Gi),this.boundingBox.union(Ml)}computeBoundingSphere(){const t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new Is),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Gi),ys.copy(t.boundingSphere).applyMatrix4(Gi),this.boundingSphere.union(ys)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),t.morphTexture!==null&&(this.morphTexture=t.morphTexture.clone()),t.instanceColor!==null&&(this.instanceColor=t.instanceColor.clone()),this.count=t.count,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}getColorAt(t,e){e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){const n=e.morphTargetInfluences,i=this.morphTexture.source.data.data,r=n.length+1,a=t*r+1;for(let o=0;o<n.length;o++)n[o]=i[a+o]}raycast(t,e){const n=this.matrixWorld,i=this.count;if(vs.geometry=this.geometry,vs.material=this.material,vs.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),ys.copy(this.boundingSphere),ys.applyMatrix4(n),t.ray.intersectsSphere(ys)!==!1))for(let r=0;r<i;r++){this.getMatrixAt(r,Gi),bl.multiplyMatrices(n,Gi),vs.matrixWorld=bl,vs.raycast(t,nr);for(let a=0,o=nr.length;a<o;a++){const l=nr[a];l.instanceId=r,l.object=this,e.push(l)}nr.length=0}}setColorAt(t,e){this.instanceColor===null&&(this.instanceColor=new Sl(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3)}setMatrixAt(t,e){e.toArray(this.instanceMatrix.array,t*16)}setMorphAt(t,e){const n=e.morphTargetInfluences,i=n.length+1;this.morphTexture===null&&(this.morphTexture=new Zm(new Float32Array(i*this.count),i,this.count,Za,wn));const r=this.morphTexture.source.data.data;let a=0;for(let c=0;c<n.length;c++)a+=n[c];const o=this.geometry.morphTargetsRelative?1:1-a,l=i*t;r[l]=o,r.set(n,l+1)}updateMorphTargets(){}dispose(){return this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this}}class ws extends Ve{constructor(t,e,n,i,r,a,o,l,c){super(t,e,n,i,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}}class Mr extends rn{constructor(t=1,e=32,n=0,i=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:n,thetaLength:i},e=Math.max(3,e);const r=[],a=[],o=[],l=[],c=new U,h=new Zt;a.push(0,0,0),o.push(0,0,1),l.push(.5,.5);for(let u=0,d=3;u<=e;u++,d+=3){const p=n+u/e*i;c.x=t*Math.cos(p),c.y=t*Math.sin(p),a.push(c.x,c.y,c.z),o.push(0,0,1),h.x=(a[d]/t+1)/2,h.y=(a[d+1]/t+1)/2,l.push(h.x,h.y)}for(let u=1;u<=e;u++)r.push(u,u+1,0);this.setIndex(r),this.setAttribute("position",new Te(a,3)),this.setAttribute("normal",new Te(o,3)),this.setAttribute("uv",new Te(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Mr(t.radius,t.segments,t.thetaStart,t.thetaLength)}}class Se extends rn{constructor(t=1,e=1,n=1,i=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:i,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};const c=this;i=Math.floor(i),r=Math.floor(r);const h=[],u=[],d=[],p=[];let m=0;const _=[],g=n/2;let f=0;y(),a===!1&&(t>0&&v(!0),e>0&&v(!1)),this.setIndex(h),this.setAttribute("position",new Te(u,3)),this.setAttribute("normal",new Te(d,3)),this.setAttribute("uv",new Te(p,2));function y(){const x=new U,w=new U;let E=0;const R=(e-t)/n;for(let C=0;C<=r;C++){const T=[],b=C/r,P=b*(e-t)+t;for(let z=0;z<=i;z++){const N=z/i,V=N*l+o,Y=Math.sin(V),G=Math.cos(V);w.x=P*Y,w.y=-b*n+g,w.z=P*G,u.push(w.x,w.y,w.z),x.set(Y,R,G).normalize(),d.push(x.x,x.y,x.z),p.push(N,1-b),T.push(m++)}_.push(T)}for(let C=0;C<i;C++)for(let T=0;T<r;T++){const b=_[T][C],P=_[T+1][C],z=_[T+1][C+1],N=_[T][C+1];(t>0||T!==0)&&(h.push(b,P,N),E+=3),(e>0||T!==r-1)&&(h.push(P,z,N),E+=3)}c.addGroup(f,E,0),f+=E}function v(x){const w=m,E=new Zt,R=new U;let C=0;const T=x===!0?t:e,b=x===!0?1:-1;for(let z=1;z<=i;z++)u.push(0,g*b,0),d.push(0,b,0),p.push(.5,.5),m++;const P=m;for(let z=0;z<=i;z++){const V=z/i*l+o,Y=Math.cos(V),G=Math.sin(V);R.x=T*G,R.y=g*b,R.z=T*Y,u.push(R.x,R.y,R.z),d.push(0,b,0),E.x=Y*.5+.5,E.y=G*.5*b+.5,p.push(E.x,E.y),m++}for(let z=0;z<i;z++){const N=w+z,V=P+z;x===!0?h.push(V,V+1,N):h.push(V+1,V,N),C+=3}c.addGroup(f,C,x===!0?1:2),f+=C}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Se(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class oo extends Se{constructor(t=1,e=1,n=32,i=1,r=!1,a=0,o=Math.PI*2){super(0,t,e,n,i,r,a,o),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:n,heightSegments:i,openEnded:r,thetaStart:a,thetaLength:o}}static fromJSON(t){return new oo(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class Cn extends rn{constructor(t=.5,e=1,n=32,i=1,r=0,a=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:t,outerRadius:e,thetaSegments:n,phiSegments:i,thetaStart:r,thetaLength:a},n=Math.max(3,n),i=Math.max(1,i);const o=[],l=[],c=[],h=[];let u=t;const d=(e-t)/i,p=new U,m=new Zt;for(let _=0;_<=i;_++){for(let g=0;g<=n;g++){const f=r+g/n*a;p.x=u*Math.cos(f),p.y=u*Math.sin(f),l.push(p.x,p.y,p.z),c.push(0,0,1),m.x=(p.x/e+1)/2,m.y=(p.y/e+1)/2,h.push(m.x,m.y)}u+=d}for(let _=0;_<i;_++){const g=_*(n+1);for(let f=0;f<n;f++){const y=f+g,v=y,x=y+n+1,w=y+n+2,E=y+1;o.push(v,x,E),o.push(x,w,E)}}this.setIndex(o),this.setAttribute("position",new Te(l,3)),this.setAttribute("normal",new Te(c,3)),this.setAttribute("uv",new Te(h,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Cn(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}}class tn extends rn{constructor(t=1,e=32,n=16,i=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:i,phiLength:r,thetaStart:a,thetaLength:o},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));const l=Math.min(a+o,Math.PI);let c=0;const h=[],u=new U,d=new U,p=[],m=[],_=[],g=[];for(let f=0;f<=n;f++){const y=[],v=f/n;let x=0;f===0&&a===0?x=.5/e:f===n&&l===Math.PI&&(x=-.5/e);for(let w=0;w<=e;w++){const E=w/e;u.x=-t*Math.cos(i+E*r)*Math.sin(a+v*o),u.y=t*Math.cos(a+v*o),u.z=t*Math.sin(i+E*r)*Math.sin(a+v*o),m.push(u.x,u.y,u.z),d.copy(u).normalize(),_.push(d.x,d.y,d.z),g.push(E+x,1-v),y.push(c++)}h.push(y)}for(let f=0;f<n;f++)for(let y=0;y<e;y++){const v=h[f][y+1],x=h[f][y],w=h[f+1][y],E=h[f+1][y+1];(f!==0||a>0)&&p.push(v,x,E),(f!==n-1||l<Math.PI)&&p.push(x,w,E)}this.setIndex(p),this.setAttribute("position",new Te(m,3)),this.setAttribute("normal",new Te(_,3)),this.setAttribute("uv",new Te(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new tn(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}}class lo extends rn{constructor(t=1,e=.4,n=12,i=48,r=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:n,tubularSegments:i,arc:r},n=Math.floor(n),i=Math.floor(i);const a=[],o=[],l=[],c=[],h=new U,u=new U,d=new U;for(let p=0;p<=n;p++)for(let m=0;m<=i;m++){const _=m/i*r,g=p/n*Math.PI*2;u.x=(t+e*Math.cos(g))*Math.cos(_),u.y=(t+e*Math.cos(g))*Math.sin(_),u.z=e*Math.sin(g),o.push(u.x,u.y,u.z),h.x=t*Math.cos(_),h.y=t*Math.sin(_),d.subVectors(u,h).normalize(),l.push(d.x,d.y,d.z),c.push(m/i),c.push(p/n)}for(let p=1;p<=n;p++)for(let m=1;m<=i;m++){const _=(i+1)*p+m-1,g=(i+1)*(p-1)+m-1,f=(i+1)*(p-1)+m,y=(i+1)*p+m;a.push(_,g,y),a.push(g,f,y)}this.setIndex(a),this.setAttribute("position",new Te(o,3)),this.setAttribute("normal",new Te(l,3)),this.setAttribute("uv",new Te(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new lo(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc)}}class ie extends Ls{static get type(){return"MeshStandardMaterial"}constructor(t){super(),this.isMeshStandardMaterial=!0,this.defines={STANDARD:""},this.color=new Nt(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Nt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Ql,this.normalScale=new Zt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Pn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}}function ir(s,t,e){return!s||!e&&s.constructor===t?s:typeof t.BYTES_PER_ELEMENT=="number"?new t(s):Array.prototype.slice.call(s)}function e0(s){return ArrayBuffer.isView(s)&&!(s instanceof DataView)}function n0(s){function t(i,r){return s[i]-s[r]}const e=s.length,n=new Array(e);for(let i=0;i!==e;++i)n[i]=i;return n.sort(t),n}function Tl(s,t,e){const n=s.length,i=new s.constructor(n);for(let r=0,a=0;a!==n;++r){const o=e[r]*t;for(let l=0;l!==t;++l)i[a++]=s[o+l]}return i}function xc(s,t,e,n){let i=1,r=s[0];for(;r!==void 0&&r[n]===void 0;)r=s[i++];if(r===void 0)return;let a=r[n];if(a!==void 0)if(Array.isArray(a))do a=r[n],a!==void 0&&(t.push(r.time),e.push.apply(e,a)),r=s[i++];while(r!==void 0);else if(a.toArray!==void 0)do a=r[n],a!==void 0&&(t.push(r.time),a.toArray(e,e.length)),r=s[i++];while(r!==void 0);else do a=r[n],a!==void 0&&(t.push(r.time),e.push(a)),r=s[i++];while(r!==void 0)}class Tr{constructor(t,e,n,i){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=i!==void 0?i:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){const e=this.parameterPositions;let n=this._cachedIndex,i=e[n],r=e[n-1];t:{e:{let a;n:{i:if(!(t<i)){for(let o=n+2;;){if(i===void 0){if(t<r)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=i,i=e[++n],t<i)break e}a=e.length;break n}if(!(t>=r)){const o=e[1];t<o&&(n=2,r=o);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(i=r,r=e[--n-1],t>=r)break e}a=n,n=0;break n}break t}for(;n<a;){const o=n+a>>>1;t<e[o]?a=o:n=o+1}if(i=e[n],r=e[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,i)}return this.interpolate_(n,r,t,i)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){const e=this.resultBuffer,n=this.sampleValues,i=this.valueSize,r=t*i;for(let a=0;a!==i;++a)e[a]=n[r+a];return e}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}}class i0 extends Tr{constructor(t,e,n,i){super(t,e,n,i),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:qi,endingEnd:qi}}intervalChanged_(t,e,n){const i=this.parameterPositions;let r=t-2,a=t+1,o=i[r],l=i[a];if(o===void 0)switch(this.getSettings_().endingStart){case ji:r=t,o=2*e-n;break;case fr:r=i.length-2,o=e+i[r]-i[r+1];break;default:r=t,o=n}if(l===void 0)switch(this.getSettings_().endingEnd){case ji:a=t,l=2*n-e;break;case fr:a=1,l=n+i[1]-i[0];break;default:a=t-1,l=e}const c=(n-e)*.5,h=this.valueSize;this._weightPrev=c/(e-o),this._weightNext=c/(l-n),this._offsetPrev=r*h,this._offsetNext=a*h}interpolate_(t,e,n,i){const r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,p=this._weightNext,m=(n-e)/(i-e),_=m*m,g=_*m,f=-d*g+2*d*_-d*m,y=(1+d)*g+(-1.5-2*d)*_+(-.5+d)*m+1,v=(-1-p)*g+(1.5+p)*_+.5*m,x=p*g-p*_;for(let w=0;w!==o;++w)r[w]=f*a[h+w]+y*a[c+w]+v*a[l+w]+x*a[u+w];return r}}class vc extends Tr{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t,e,n,i){const r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=(n-e)/(i-e),u=1-h;for(let d=0;d!==o;++d)r[d]=a[c+d]*u+a[l+d]*h;return r}}class s0 extends Tr{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t){return this.copySampleValue_(t-1)}}class In{constructor(t,e,n,i){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=ir(e,this.TimeBufferType),this.values=ir(n,this.ValueBufferType),this.setInterpolation(i||this.DefaultInterpolation)}static toJSON(t){const e=t.constructor;let n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:ir(t.times,Array),values:ir(t.values,Array)};const i=t.getInterpolation();i!==t.DefaultInterpolation&&(n.interpolation=i)}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new s0(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new vc(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new i0(this.times,this.values,this.getValueSize(),t)}setInterpolation(t){let e;switch(t){case pr:e=this.InterpolantFactoryMethodDiscrete;break;case Wa:e=this.InterpolantFactoryMethodLinear;break;case Rr:e=this.InterpolantFactoryMethodSmooth;break}if(e===void 0){const n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return pr;case this.InterpolantFactoryMethodLinear:return Wa;case this.InterpolantFactoryMethodSmooth:return Rr}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){const e=this.times;for(let n=0,i=e.length;n!==i;++n)e[n]+=t}return this}scale(t){if(t!==1){const e=this.times;for(let n=0,i=e.length;n!==i;++n)e[n]*=t}return this}trim(t,e){const n=this.times,i=n.length;let r=0,a=i-1;for(;r!==i&&n[r]<t;)++r;for(;a!==-1&&n[a]>e;)--a;if(++a,r!==0||a!==i){r>=a&&(a=Math.max(a,1),r=a-1);const o=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let t=!0;const e=this.getValueSize();e-Math.floor(e)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),t=!1);const n=this.times,i=this.values,r=n.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),t=!1);let a=null;for(let o=0;o!==r;o++){const l=n[o];if(typeof l=="number"&&isNaN(l)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,o,l),t=!1;break}if(a!==null&&a>l){console.error("THREE.KeyframeTrack: Out of order keys.",this,o,l,a),t=!1;break}a=l}if(i!==void 0&&e0(i))for(let o=0,l=i.length;o!==l;++o){const c=i[o];if(isNaN(c)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,o,c),t=!1;break}}return t}optimize(){const t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),i=this.getInterpolation()===Rr,r=t.length-1;let a=1;for(let o=1;o<r;++o){let l=!1;const c=t[o],h=t[o+1];if(c!==h&&(o!==1||c!==t[0]))if(i)l=!0;else{const u=o*n,d=u-n,p=u+n;for(let m=0;m!==n;++m){const _=e[u+m];if(_!==e[d+m]||_!==e[p+m]){l=!0;break}}}if(l){if(o!==a){t[a]=t[o];const u=o*n,d=a*n;for(let p=0;p!==n;++p)e[d+p]=e[u+p]}++a}}if(r>0){t[a]=t[r];for(let o=r*n,l=a*n,c=0;c!==n;++c)e[l+c]=e[o+c];++a}return a!==t.length?(this.times=t.slice(0,a),this.values=e.slice(0,a*n)):(this.times=t,this.values=e),this}clone(){const t=this.times.slice(),e=this.values.slice(),n=this.constructor,i=new n(this.name,t,e);return i.createInterpolant=this.createInterpolant,i}}In.prototype.TimeBufferType=Float32Array;In.prototype.ValueBufferType=Float32Array;In.prototype.DefaultInterpolation=Wa;class ds extends In{constructor(t,e,n){super(t,e,n)}}ds.prototype.ValueTypeName="bool";ds.prototype.ValueBufferType=Array;ds.prototype.DefaultInterpolation=pr;ds.prototype.InterpolantFactoryMethodLinear=void 0;ds.prototype.InterpolantFactoryMethodSmooth=void 0;class yc extends In{}yc.prototype.ValueTypeName="color";class _r extends In{}_r.prototype.ValueTypeName="number";class r0 extends Tr{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t,e,n,i){const r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(n-e)/(i-e);let c=t*o;for(let h=c+o;c!==h;c+=4)Rn.slerpFlat(r,0,a,c-o,a,c,l);return r}}class Er extends In{InterpolantFactoryMethodLinear(t){return new r0(this.times,this.values,this.getValueSize(),t)}}Er.prototype.ValueTypeName="quaternion";Er.prototype.InterpolantFactoryMethodSmooth=void 0;class us extends In{constructor(t,e,n){super(t,e,n)}}us.prototype.ValueTypeName="string";us.prototype.ValueBufferType=Array;us.prototype.DefaultInterpolation=pr;us.prototype.InterpolantFactoryMethodLinear=void 0;us.prototype.InterpolantFactoryMethodSmooth=void 0;class xr extends In{}xr.prototype.ValueTypeName="vector";class El{constructor(t="",e=-1,n=[],i=no){this.name=t,this.tracks=n,this.duration=e,this.blendMode=i,this.uuid=Ai(),this.duration<0&&this.resetDuration()}static parse(t){const e=[],n=t.tracks,i=1/(t.fps||1);for(let a=0,o=n.length;a!==o;++a)e.push(o0(n[a]).scale(i));const r=new this(t.name,t.duration,e,t.blendMode);return r.uuid=t.uuid,r}static toJSON(t){const e=[],n=t.tracks,i={name:t.name,duration:t.duration,tracks:e,uuid:t.uuid,blendMode:t.blendMode};for(let r=0,a=n.length;r!==a;++r)e.push(In.toJSON(n[r]));return i}static CreateFromMorphTargetSequence(t,e,n,i){const r=e.length,a=[];for(let o=0;o<r;o++){let l=[],c=[];l.push((o+r-1)%r,o,(o+1)%r),c.push(0,1,0);const h=n0(l);l=Tl(l,1,h),c=Tl(c,1,h),!i&&l[0]===0&&(l.push(r),c.push(c[0])),a.push(new _r(".morphTargetInfluences["+e[o].name+"]",l,c).scale(1/n))}return new this(t,-1,a)}static findByName(t,e){let n=t;if(!Array.isArray(t)){const i=t;n=i.geometry&&i.geometry.animations||i.animations}for(let i=0;i<n.length;i++)if(n[i].name===e)return n[i];return null}static CreateClipsFromMorphTargetSequences(t,e,n){const i={},r=/^([\w-]*?)([\d]+)$/;for(let o=0,l=t.length;o<l;o++){const c=t[o],h=c.name.match(r);if(h&&h.length>1){const u=h[1];let d=i[u];d||(i[u]=d=[]),d.push(c)}}const a=[];for(const o in i)a.push(this.CreateFromMorphTargetSequence(o,i[o],e,n));return a}static parseAnimation(t,e){if(!t)return console.error("THREE.AnimationClip: No animation in JSONLoader data."),null;const n=function(u,d,p,m,_){if(p.length!==0){const g=[],f=[];xc(p,g,f,m),g.length!==0&&_.push(new u(d,g,f))}},i=[],r=t.name||"default",a=t.fps||30,o=t.blendMode;let l=t.length||-1;const c=t.hierarchy||[];for(let u=0;u<c.length;u++){const d=c[u].keys;if(!(!d||d.length===0))if(d[0].morphTargets){const p={};let m;for(m=0;m<d.length;m++)if(d[m].morphTargets)for(let _=0;_<d[m].morphTargets.length;_++)p[d[m].morphTargets[_]]=-1;for(const _ in p){const g=[],f=[];for(let y=0;y!==d[m].morphTargets.length;++y){const v=d[m];g.push(v.time),f.push(v.morphTarget===_?1:0)}i.push(new _r(".morphTargetInfluence["+_+"]",g,f))}l=p.length*a}else{const p=".bones["+e[u].name+"]";n(xr,p+".position",d,"pos",i),n(Er,p+".quaternion",d,"rot",i),n(xr,p+".scale",d,"scl",i)}}return i.length===0?null:new this(r,l,i,o)}resetDuration(){const t=this.tracks;let e=0;for(let n=0,i=t.length;n!==i;++n){const r=this.tracks[n];e=Math.max(e,r.times[r.times.length-1])}return this.duration=e,this}trim(){for(let t=0;t<this.tracks.length;t++)this.tracks[t].trim(0,this.duration);return this}validate(){let t=!0;for(let e=0;e<this.tracks.length;e++)t=t&&this.tracks[e].validate();return t}optimize(){for(let t=0;t<this.tracks.length;t++)this.tracks[t].optimize();return this}clone(){const t=[];for(let e=0;e<this.tracks.length;e++)t.push(this.tracks[e].clone());return new this.constructor(this.name,this.duration,t,this.blendMode)}toJSON(){return this.constructor.toJSON(this)}}function a0(s){switch(s.toLowerCase()){case"scalar":case"double":case"float":case"number":case"integer":return _r;case"vector":case"vector2":case"vector3":case"vector4":return xr;case"color":return yc;case"quaternion":return Er;case"bool":case"boolean":return ds;case"string":return us}throw new Error("THREE.KeyframeTrack: Unsupported typeName: "+s)}function o0(s){if(s.type===void 0)throw new Error("THREE.KeyframeTrack: track type undefined, can not parse");const t=a0(s.type);if(s.times===void 0){const e=[],n=[];xc(s.keys,e,n,"value"),s.times=e,s.values=n}return t.parse!==void 0?t.parse(s):new t(s.name,s.times,s.values,s.interpolation)}class co extends Pe{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new Nt(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){const e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0&&(e.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(e.object.distance=this.distance),this.angle!==void 0&&(e.object.angle=this.angle),this.decay!==void 0&&(e.object.decay=this.decay),this.penumbra!==void 0&&(e.object.penumbra=this.penumbra),this.shadow!==void 0&&(e.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(e.object.target=this.target.uuid),e}}class l0 extends co{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Pe.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Nt(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}}const na=new _e,Al=new U,wl=new U;class Sc{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Zt(512,512),this.map=null,this.mapPass=null,this.matrix=new _e,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new so,this._frameExtents=new Zt(1,1),this._viewportCount=1,this._viewports=[new Me(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){const e=this.camera,n=this.matrix;Al.setFromMatrixPosition(t.matrixWorld),e.position.copy(Al),wl.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(wl),e.updateMatrixWorld(),na.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(na),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(na)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const t={};return this.intensity!==1&&(t.intensity=this.intensity),this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}}class c0 extends Sc{constructor(){super(new en(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1}updateMatrices(t){const e=this.camera,n=os*2*t.angle*this.focus,i=this.mapSize.width/this.mapSize.height,r=t.distance||e.far;(n!==e.fov||i!==e.aspect||r!==e.far)&&(e.fov=n,e.aspect=i,e.far=r,e.updateProjectionMatrix()),super.updateMatrices(t)}copy(t){return super.copy(t),this.focus=t.focus,this}}class h0 extends co{constructor(t,e,n=0,i=Math.PI/3,r=0,a=2){super(t,e),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(Pe.DEFAULT_UP),this.updateMatrix(),this.target=new Pe,this.distance=n,this.angle=i,this.penumbra=r,this.decay=a,this.map=null,this.shadow=new c0}get power(){return this.intensity*Math.PI}set power(t){this.intensity=t/Math.PI}dispose(){this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.angle=t.angle,this.penumbra=t.penumbra,this.decay=t.decay,this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}}class d0 extends Sc{constructor(){super(new uc(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class Rl extends co{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Pe.DEFAULT_UP),this.updateMatrix(),this.target=new Pe,this.shadow=new d0}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}}class u0{constructor(t=!0){this.autoStart=t,this.startTime=0,this.oldTime=0,this.elapsedTime=0,this.running=!1}start(){this.startTime=Cl(),this.oldTime=this.startTime,this.elapsedTime=0,this.running=!0}stop(){this.getElapsedTime(),this.running=!1,this.autoStart=!1}getElapsedTime(){return this.getDelta(),this.elapsedTime}getDelta(){let t=0;if(this.autoStart&&!this.running)return this.start(),0;if(this.running){const e=Cl();t=(e-this.oldTime)/1e3,this.oldTime=e,this.elapsedTime+=t}return t}}function Cl(){return performance.now()}class p0{constructor(t,e,n){this.binding=t,this.valueSize=n;let i,r,a;switch(e){case"quaternion":i=this._slerp,r=this._slerpAdditive,a=this._setAdditiveIdentityQuaternion,this.buffer=new Float64Array(n*6),this._workIndex=5;break;case"string":case"bool":i=this._select,r=this._select,a=this._setAdditiveIdentityOther,this.buffer=new Array(n*5);break;default:i=this._lerp,r=this._lerpAdditive,a=this._setAdditiveIdentityNumeric,this.buffer=new Float64Array(n*5)}this._mixBufferRegion=i,this._mixBufferRegionAdditive=r,this._setIdentity=a,this._origIndex=3,this._addIndex=4,this.cumulativeWeight=0,this.cumulativeWeightAdditive=0,this.useCount=0,this.referenceCount=0}accumulate(t,e){const n=this.buffer,i=this.valueSize,r=t*i+i;let a=this.cumulativeWeight;if(a===0){for(let o=0;o!==i;++o)n[r+o]=n[o];a=e}else{a+=e;const o=e/a;this._mixBufferRegion(n,r,0,o,i)}this.cumulativeWeight=a}accumulateAdditive(t){const e=this.buffer,n=this.valueSize,i=n*this._addIndex;this.cumulativeWeightAdditive===0&&this._setIdentity(),this._mixBufferRegionAdditive(e,i,0,t,n),this.cumulativeWeightAdditive+=t}apply(t){const e=this.valueSize,n=this.buffer,i=t*e+e,r=this.cumulativeWeight,a=this.cumulativeWeightAdditive,o=this.binding;if(this.cumulativeWeight=0,this.cumulativeWeightAdditive=0,r<1){const l=e*this._origIndex;this._mixBufferRegion(n,i,l,1-r,e)}a>0&&this._mixBufferRegionAdditive(n,i,this._addIndex*e,1,e);for(let l=e,c=e+e;l!==c;++l)if(n[l]!==n[l+e]){o.setValue(n,i);break}}saveOriginalState(){const t=this.binding,e=this.buffer,n=this.valueSize,i=n*this._origIndex;t.getValue(e,i);for(let r=n,a=i;r!==a;++r)e[r]=e[i+r%n];this._setIdentity(),this.cumulativeWeight=0,this.cumulativeWeightAdditive=0}restoreOriginalState(){const t=this.valueSize*3;this.binding.setValue(this.buffer,t)}_setAdditiveIdentityNumeric(){const t=this._addIndex*this.valueSize,e=t+this.valueSize;for(let n=t;n<e;n++)this.buffer[n]=0}_setAdditiveIdentityQuaternion(){this._setAdditiveIdentityNumeric(),this.buffer[this._addIndex*this.valueSize+3]=1}_setAdditiveIdentityOther(){const t=this._origIndex*this.valueSize,e=this._addIndex*this.valueSize;for(let n=0;n<this.valueSize;n++)this.buffer[e+n]=this.buffer[t+n]}_select(t,e,n,i,r){if(i>=.5)for(let a=0;a!==r;++a)t[e+a]=t[n+a]}_slerp(t,e,n,i){Rn.slerpFlat(t,e,t,e,t,n,i)}_slerpAdditive(t,e,n,i,r){const a=this._workIndex*r;Rn.multiplyQuaternionsFlat(t,a,t,e,t,n),Rn.slerpFlat(t,e,t,e,t,a,i)}_lerp(t,e,n,i,r){const a=1-i;for(let o=0;o!==r;++o){const l=e+o;t[l]=t[l]*a+t[n+o]*i}}_lerpAdditive(t,e,n,i,r){for(let a=0;a!==r;++a){const o=e+a;t[o]=t[o]+t[n+a]*i}}}const ho="\\[\\]\\.:\\/",f0=new RegExp("["+ho+"]","g"),uo="[^"+ho+"]",m0="[^"+ho.replace("\\.","")+"]",g0=/((?:WC+[\/:])*)/.source.replace("WC",uo),_0=/(WCOD+)?/.source.replace("WCOD",m0),x0=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",uo),v0=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",uo),y0=new RegExp("^"+g0+_0+x0+v0+"$"),S0=["material","materials","bones","map"];class b0{constructor(t,e,n){const i=n||oe.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,i)}getValue(t,e){this.bind();const n=this._targetGroup.nCachedObjects_,i=this._bindings[n];i!==void 0&&i.getValue(t,e)}setValue(t,e){const n=this._bindings;for(let i=this._targetGroup.nCachedObjects_,r=n.length;i!==r;++i)n[i].setValue(t,e)}bind(){const t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){const t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}}class oe{constructor(t,e,n){this.path=e,this.parsedPath=n||oe.parseTrackName(e),this.node=oe.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new oe.Composite(t,e,n):new oe(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(f0,"")}static parseTrackName(t){const e=y0.exec(t);if(e===null)throw new Error("PropertyBinding: Cannot parse trackName: "+t);const n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},i=n.nodeName&&n.nodeName.lastIndexOf(".");if(i!==void 0&&i!==-1){const r=n.nodeName.substring(i+1);S0.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,i),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){const n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){const n=function(r){for(let a=0;a<r.length;a++){const o=r[a];if(o.name===e||o.uuid===e)return o;const l=n(o.children);if(l)return l}return null},i=n(t.children);if(i)return i}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){const n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)t[e++]=n[i]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){const n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=t[e++]}_setValue_array_setNeedsUpdate(t,e){const n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){const n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node;const e=this.parsedPath,n=e.objectName,i=e.propertyName;let r=e.propertyIndex;if(t||(t=oe.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let c=e.objectIndex;switch(n){case"materials":if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===c){c=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(c!==void 0){if(t[c]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[c]}}const a=t[i];if(a===void 0){const c=e.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+c+"."+i+" but it wasn't found.",t);return}let o=this.Versioning.None;this.targetObject=t,t.needsUpdate!==void 0?o=this.Versioning.NeedsUpdate:t.matrixWorldNeedsUpdate!==void 0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(i==="morphTargetInfluences"){if(!t.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=i;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}}oe.Composite=b0;oe.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};oe.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};oe.prototype.GetterByBindingType=[oe.prototype._getValue_direct,oe.prototype._getValue_array,oe.prototype._getValue_arrayElement,oe.prototype._getValue_toArray];oe.prototype.SetterByBindingTypeAndVersioning=[[oe.prototype._setValue_direct,oe.prototype._setValue_direct_setNeedsUpdate,oe.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[oe.prototype._setValue_array,oe.prototype._setValue_array_setNeedsUpdate,oe.prototype._setValue_array_setMatrixWorldNeedsUpdate],[oe.prototype._setValue_arrayElement,oe.prototype._setValue_arrayElement_setNeedsUpdate,oe.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[oe.prototype._setValue_fromArray,oe.prototype._setValue_fromArray_setNeedsUpdate,oe.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];class M0{constructor(t,e,n=null,i=e.blendMode){this._mixer=t,this._clip=e,this._localRoot=n,this.blendMode=i;const r=e.tracks,a=r.length,o=new Array(a),l={endingStart:qi,endingEnd:qi};for(let c=0;c!==a;++c){const h=r[c].createInterpolant(null);o[c]=h,h.settings=l}this._interpolantSettings=l,this._interpolants=o,this._propertyBindings=new Array(a),this._cacheIndex=null,this._byClipCacheIndex=null,this._timeScaleInterpolant=null,this._weightInterpolant=null,this.loop=lh,this._loopCount=-1,this._startTime=null,this.time=0,this.timeScale=1,this._effectiveTimeScale=1,this.weight=1,this._effectiveWeight=1,this.repetitions=1/0,this.paused=!1,this.enabled=!0,this.clampWhenFinished=!1,this.zeroSlopeAtStart=!0,this.zeroSlopeAtEnd=!0}play(){return this._mixer._activateAction(this),this}stop(){return this._mixer._deactivateAction(this),this.reset()}reset(){return this.paused=!1,this.enabled=!0,this.time=0,this._loopCount=-1,this._startTime=null,this.stopFading().stopWarping()}isRunning(){return this.enabled&&!this.paused&&this.timeScale!==0&&this._startTime===null&&this._mixer._isActiveAction(this)}isScheduled(){return this._mixer._isActiveAction(this)}startAt(t){return this._startTime=t,this}setLoop(t,e){return this.loop=t,this.repetitions=e,this}setEffectiveWeight(t){return this.weight=t,this._effectiveWeight=this.enabled?t:0,this.stopFading()}getEffectiveWeight(){return this._effectiveWeight}fadeIn(t){return this._scheduleFading(t,0,1)}fadeOut(t){return this._scheduleFading(t,1,0)}crossFadeFrom(t,e,n){if(t.fadeOut(e),this.fadeIn(e),n){const i=this._clip.duration,r=t._clip.duration,a=r/i,o=i/r;t.warp(1,a,e),this.warp(o,1,e)}return this}crossFadeTo(t,e,n){return t.crossFadeFrom(this,e,n)}stopFading(){const t=this._weightInterpolant;return t!==null&&(this._weightInterpolant=null,this._mixer._takeBackControlInterpolant(t)),this}setEffectiveTimeScale(t){return this.timeScale=t,this._effectiveTimeScale=this.paused?0:t,this.stopWarping()}getEffectiveTimeScale(){return this._effectiveTimeScale}setDuration(t){return this.timeScale=this._clip.duration/t,this.stopWarping()}syncWith(t){return this.time=t.time,this.timeScale=t.timeScale,this.stopWarping()}halt(t){return this.warp(this._effectiveTimeScale,0,t)}warp(t,e,n){const i=this._mixer,r=i.time,a=this.timeScale;let o=this._timeScaleInterpolant;o===null&&(o=i._lendControlInterpolant(),this._timeScaleInterpolant=o);const l=o.parameterPositions,c=o.sampleValues;return l[0]=r,l[1]=r+n,c[0]=t/a,c[1]=e/a,this}stopWarping(){const t=this._timeScaleInterpolant;return t!==null&&(this._timeScaleInterpolant=null,this._mixer._takeBackControlInterpolant(t)),this}getMixer(){return this._mixer}getClip(){return this._clip}getRoot(){return this._localRoot||this._mixer._root}_update(t,e,n,i){if(!this.enabled){this._updateWeight(t);return}const r=this._startTime;if(r!==null){const l=(t-r)*n;l<0||n===0?e=0:(this._startTime=null,e=n*l)}e*=this._updateTimeScale(t);const a=this._updateTime(e),o=this._updateWeight(t);if(o>0){const l=this._interpolants,c=this._propertyBindings;switch(this.blendMode){case hh:for(let h=0,u=l.length;h!==u;++h)l[h].evaluate(a),c[h].accumulateAdditive(o);break;case no:default:for(let h=0,u=l.length;h!==u;++h)l[h].evaluate(a),c[h].accumulate(i,o)}}}_updateWeight(t){let e=0;if(this.enabled){e=this.weight;const n=this._weightInterpolant;if(n!==null){const i=n.evaluate(t)[0];e*=i,t>n.parameterPositions[1]&&(this.stopFading(),i===0&&(this.enabled=!1))}}return this._effectiveWeight=e,e}_updateTimeScale(t){let e=0;if(!this.paused){e=this.timeScale;const n=this._timeScaleInterpolant;if(n!==null){const i=n.evaluate(t)[0];e*=i,t>n.parameterPositions[1]&&(this.stopWarping(),e===0?this.paused=!0:this.timeScale=e)}}return this._effectiveTimeScale=e,e}_updateTime(t){const e=this._clip.duration,n=this.loop;let i=this.time+t,r=this._loopCount;const a=n===ch;if(t===0)return r===-1?i:a&&(r&1)===1?e-i:i;if(n===oh){r===-1&&(this._loopCount=0,this._setEndings(!0,!0,!1));t:{if(i>=e)i=e;else if(i<0)i=0;else{this.time=i;break t}this.clampWhenFinished?this.paused=!0:this.enabled=!1,this.time=i,this._mixer.dispatchEvent({type:"finished",action:this,direction:t<0?-1:1})}}else{if(r===-1&&(t>=0?(r=0,this._setEndings(!0,this.repetitions===0,a)):this._setEndings(this.repetitions===0,!0,a)),i>=e||i<0){const o=Math.floor(i/e);i-=e*o,r+=Math.abs(o);const l=this.repetitions-r;if(l<=0)this.clampWhenFinished?this.paused=!0:this.enabled=!1,i=t>0?e:0,this.time=i,this._mixer.dispatchEvent({type:"finished",action:this,direction:t>0?1:-1});else{if(l===1){const c=t<0;this._setEndings(c,!c,a)}else this._setEndings(!1,!1,a);this._loopCount=r,this.time=i,this._mixer.dispatchEvent({type:"loop",action:this,loopDelta:o})}}else this.time=i;if(a&&(r&1)===1)return e-i}return i}_setEndings(t,e,n){const i=this._interpolantSettings;n?(i.endingStart=ji,i.endingEnd=ji):(t?i.endingStart=this.zeroSlopeAtStart?ji:qi:i.endingStart=fr,e?i.endingEnd=this.zeroSlopeAtEnd?ji:qi:i.endingEnd=fr)}_scheduleFading(t,e,n){const i=this._mixer,r=i.time;let a=this._weightInterpolant;a===null&&(a=i._lendControlInterpolant(),this._weightInterpolant=a);const o=a.parameterPositions,l=a.sampleValues;return o[0]=r,l[0]=e,o[1]=r+t,l[1]=n,this}}const T0=new Float32Array(1);class E0 extends Ei{constructor(t){super(),this._root=t,this._initMemoryManager(),this._accuIndex=0,this.time=0,this.timeScale=1}_bindAction(t,e){const n=t._localRoot||this._root,i=t._clip.tracks,r=i.length,a=t._propertyBindings,o=t._interpolants,l=n.uuid,c=this._bindingsByRootAndName;let h=c[l];h===void 0&&(h={},c[l]=h);for(let u=0;u!==r;++u){const d=i[u],p=d.name;let m=h[p];if(m!==void 0)++m.referenceCount,a[u]=m;else{if(m=a[u],m!==void 0){m._cacheIndex===null&&(++m.referenceCount,this._addInactiveBinding(m,l,p));continue}const _=e&&e._propertyBindings[u].binding.parsedPath;m=new p0(oe.create(n,p,_),d.ValueTypeName,d.getValueSize()),++m.referenceCount,this._addInactiveBinding(m,l,p),a[u]=m}o[u].resultBuffer=m.buffer}}_activateAction(t){if(!this._isActiveAction(t)){if(t._cacheIndex===null){const n=(t._localRoot||this._root).uuid,i=t._clip.uuid,r=this._actionsByClip[i];this._bindAction(t,r&&r.knownActions[0]),this._addInactiveAction(t,i,n)}const e=t._propertyBindings;for(let n=0,i=e.length;n!==i;++n){const r=e[n];r.useCount++===0&&(this._lendBinding(r),r.saveOriginalState())}this._lendAction(t)}}_deactivateAction(t){if(this._isActiveAction(t)){const e=t._propertyBindings;for(let n=0,i=e.length;n!==i;++n){const r=e[n];--r.useCount===0&&(r.restoreOriginalState(),this._takeBackBinding(r))}this._takeBackAction(t)}}_initMemoryManager(){this._actions=[],this._nActiveActions=0,this._actionsByClip={},this._bindings=[],this._nActiveBindings=0,this._bindingsByRootAndName={},this._controlInterpolants=[],this._nActiveControlInterpolants=0;const t=this;this.stats={actions:{get total(){return t._actions.length},get inUse(){return t._nActiveActions}},bindings:{get total(){return t._bindings.length},get inUse(){return t._nActiveBindings}},controlInterpolants:{get total(){return t._controlInterpolants.length},get inUse(){return t._nActiveControlInterpolants}}}}_isActiveAction(t){const e=t._cacheIndex;return e!==null&&e<this._nActiveActions}_addInactiveAction(t,e,n){const i=this._actions,r=this._actionsByClip;let a=r[e];if(a===void 0)a={knownActions:[t],actionByRoot:{}},t._byClipCacheIndex=0,r[e]=a;else{const o=a.knownActions;t._byClipCacheIndex=o.length,o.push(t)}t._cacheIndex=i.length,i.push(t),a.actionByRoot[n]=t}_removeInactiveAction(t){const e=this._actions,n=e[e.length-1],i=t._cacheIndex;n._cacheIndex=i,e[i]=n,e.pop(),t._cacheIndex=null;const r=t._clip.uuid,a=this._actionsByClip,o=a[r],l=o.knownActions,c=l[l.length-1],h=t._byClipCacheIndex;c._byClipCacheIndex=h,l[h]=c,l.pop(),t._byClipCacheIndex=null;const u=o.actionByRoot,d=(t._localRoot||this._root).uuid;delete u[d],l.length===0&&delete a[r],this._removeInactiveBindingsForAction(t)}_removeInactiveBindingsForAction(t){const e=t._propertyBindings;for(let n=0,i=e.length;n!==i;++n){const r=e[n];--r.referenceCount===0&&this._removeInactiveBinding(r)}}_lendAction(t){const e=this._actions,n=t._cacheIndex,i=this._nActiveActions++,r=e[i];t._cacheIndex=i,e[i]=t,r._cacheIndex=n,e[n]=r}_takeBackAction(t){const e=this._actions,n=t._cacheIndex,i=--this._nActiveActions,r=e[i];t._cacheIndex=i,e[i]=t,r._cacheIndex=n,e[n]=r}_addInactiveBinding(t,e,n){const i=this._bindingsByRootAndName,r=this._bindings;let a=i[e];a===void 0&&(a={},i[e]=a),a[n]=t,t._cacheIndex=r.length,r.push(t)}_removeInactiveBinding(t){const e=this._bindings,n=t.binding,i=n.rootNode.uuid,r=n.path,a=this._bindingsByRootAndName,o=a[i],l=e[e.length-1],c=t._cacheIndex;l._cacheIndex=c,e[c]=l,e.pop(),delete o[r],Object.keys(o).length===0&&delete a[i]}_lendBinding(t){const e=this._bindings,n=t._cacheIndex,i=this._nActiveBindings++,r=e[i];t._cacheIndex=i,e[i]=t,r._cacheIndex=n,e[n]=r}_takeBackBinding(t){const e=this._bindings,n=t._cacheIndex,i=--this._nActiveBindings,r=e[i];t._cacheIndex=i,e[i]=t,r._cacheIndex=n,e[n]=r}_lendControlInterpolant(){const t=this._controlInterpolants,e=this._nActiveControlInterpolants++;let n=t[e];return n===void 0&&(n=new vc(new Float32Array(2),new Float32Array(2),1,T0),n.__cacheIndex=e,t[e]=n),n}_takeBackControlInterpolant(t){const e=this._controlInterpolants,n=t.__cacheIndex,i=--this._nActiveControlInterpolants,r=e[i];t.__cacheIndex=i,e[i]=t,r.__cacheIndex=n,e[n]=r}clipAction(t,e,n){const i=e||this._root,r=i.uuid;let a=typeof t=="string"?El.findByName(i,t):t;const o=a!==null?a.uuid:t,l=this._actionsByClip[o];let c=null;if(n===void 0&&(a!==null?n=a.blendMode:n=no),l!==void 0){const u=l.actionByRoot[r];if(u!==void 0&&u.blendMode===n)return u;c=l.knownActions[0],a===null&&(a=c._clip)}if(a===null)return null;const h=new M0(this,a,e,n);return this._bindAction(h,c),this._addInactiveAction(h,o,r),h}existingAction(t,e){const n=e||this._root,i=n.uuid,r=typeof t=="string"?El.findByName(n,t):t,a=r?r.uuid:t,o=this._actionsByClip[a];return o!==void 0&&o.actionByRoot[i]||null}stopAllAction(){const t=this._actions,e=this._nActiveActions;for(let n=e-1;n>=0;--n)t[n].stop();return this}update(t){t*=this.timeScale;const e=this._actions,n=this._nActiveActions,i=this.time+=t,r=Math.sign(t),a=this._accuIndex^=1;for(let c=0;c!==n;++c)e[c]._update(i,t,r,a);const o=this._bindings,l=this._nActiveBindings;for(let c=0;c!==l;++c)o[c].apply(a);return this}setTime(t){this.time=0;for(let e=0;e<this._actions.length;e++)this._actions[e].time=0;return this.update(t)}getRoot(){return this._root}uncacheClip(t){const e=this._actions,n=t.uuid,i=this._actionsByClip,r=i[n];if(r!==void 0){const a=r.knownActions;for(let o=0,l=a.length;o!==l;++o){const c=a[o];this._deactivateAction(c);const h=c._cacheIndex,u=e[e.length-1];c._cacheIndex=null,c._byClipCacheIndex=null,u._cacheIndex=h,e[h]=u,e.pop(),this._removeInactiveBindingsForAction(c)}delete i[n]}}uncacheRoot(t){const e=t.uuid,n=this._actionsByClip;for(const a in n){const o=n[a].actionByRoot,l=o[e];l!==void 0&&(this._deactivateAction(l),this._removeInactiveAction(l))}const i=this._bindingsByRootAndName,r=i[e];if(r!==void 0)for(const a in r){const o=r[a];o.restoreOriginalState(),this._removeInactiveBinding(o)}}uncacheAction(t,e){const n=this.existingAction(t,e);n!==null&&(this._deactivateAction(n),this._removeInactiveAction(n))}}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:ja}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=ja);const Bt=Object.freeze({LENGTH:13.4,WIDTH:6.1,HALF_LENGTH:6.7,HALF_WIDTH:3.05,LINE_WIDTH:.04,CENTER_LINE_WIDTH:.025,SERVICE_CIRCLE_Z:4.25,SERVICE_CIRCLE_RADIUS:.3,QUARTER_CIRCLE_RADIUS:.9,RUNOFF_X:3.6,RUNOFF_Z:3.8}),de=Object.freeze({HEIGHT:1.52,BAND_HEIGHT:.7,BOTTOM_Y:.82,TOP_TAPE_HEIGHT:.05,BOTTOM_TAPE_HEIGHT:.04,SIDE_TAPE_WIDTH:.05,POST_OFFSET:.3,POST_HEIGHT:1.55,POST_RADIUS:.04}),Ee=Object.freeze({GRAVITY:14,BALL_RADIUS:.085,NET_HIT_THRESHOLD:de.HEIGHT+.085,BLOCK_ZONE_Z:1.3,BLOCK_RANGE_X:.75}),gn=Object.freeze({MAX_DPR:2,SHADOW_MAP_SIZE:1024,FOV:48,NEAR:.1,FAR:110,BG_COLOR:724759,FOG_COLOR:724759,FOG_NEAR:20,FOG_FAR:52}),Cs=Object.freeze({TPS_OFFSET_Y:3.2,TPS_OFFSET_Z:5.2,HITSTOP_DURATION:.08}),Hn=Object.freeze({QUICK_TIME:.75,QUICK_PEAK_Y:2.3,LOB_TIME:1.55,LOB_PEAK_Y:4.2,TARGET_X_MIN:-2.2,TARGET_X_MAX:2.2}),ts=Object.freeze({SCISSORS:{minHeight:1.45,maxHeight:3.85,flightTime:.6},ROLLING:{minHeight:2.5,maxHeight:4.95,flightTime:.44}}),Ue=Object.freeze({FLX_BASE_STAT:65,MIN_WINDOW_SCALE:.72,MAX_WINDOW_SCALE:1.42}),Mt=Object.freeze({IDLE:"Idle",RUN:"Run",RECEIVE:"Receive",TOSS:"Toss",JUMP:"Jump",SCISSORS:"Scissors",ROLLING:"Rolling",BLOCK:"Block",SERVE:"Serve",TAP:"Tap"});class A0{constructor(t){this.container=t,this.scene=new yl,this.scene.background=new Nt(gn.BG_COLOR),this.scene.fog=new ao(gn.FOG_COLOR,gn.FOG_NEAR,gn.FOG_FAR);const e=t.clientWidth||window.innerWidth,n=t.clientHeight||window.innerHeight;this.camera=new en(gn.FOV,e/Math.max(n,1),gn.NEAR,gn.FAR),this.renderer=new Jm({antialias:!0,powerPreference:"high-performance",stencil:!1}),this.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,gn.MAX_DPR)),this.renderer.setSize(e,n),this.renderer.outputColorSpace=He,this.renderer.toneMapping=Vl,this.renderer.toneMappingExposure=1.1,this.renderer.shadowMap.enabled=!0,this.renderer.shadowMap.type=zl,this.container.appendChild(this.renderer.domElement),this._envRT=null,this._setupEnvironment(),this._setupLights(),this._hitstopTimer=0,this._shakeTimer=0,this._shakeDuration=0,this._shakeIntensity=0,this._shakeOffset=new U,this._effects=[],this._vfxRingGeo=new Cn(.14,.25,24),this._vfxFlashGeo=new tn(.15,12,10),this._vfxSparkGeo=new se(.032,.032,.22),this._onResize=this.handleResize.bind(this),window.addEventListener("resize",this._onResize,{passive:!0}),window.addEventListener("orientationchange",this._onResize,{passive:!0})}_setupEnvironment(){const t=new Xa(this.renderer);t.compileEquirectangularShader();const e=new yl;e.background=new Nt(790811);const n=new se(30,14,38),i=new Ce({color:1581102,side:je}),r=new ft(n,i);r.position.y=7,e.add(r);const a=new ze(24,32),o=new Ce({color:6045476}),l=new ft(a,o);l.rotation.x=-Math.PI/2,l.position.y=.05,e.add(l);const c=new ze(2.4,1),h=new Ce({color:new Nt(3.6,3.45,3.15)}),u=[-4.2,4.2],d=[-8.5,-3,3,8.5];for(const p of u)for(const m of d){const _=new ft(c,h);_.rotation.x=Math.PI/2,_.position.set(p,12.2,m),e.add(_)}this._envRT=t.fromScene(e,.04),this.scene.environment=this._envRT.texture,this.scene.environmentIntensity=.65,n.dispose(),i.dispose(),a.dispose(),o.dispose(),c.dispose(),h.dispose(),t.dispose()}_setupLights(){const t=new l0(14477567,4928802,.72);t.position.set(0,14,0),this.scene.add(t);const e=new Rl(16774888,1.75);e.position.set(4.5,14,5.5),e.castShadow=!0,e.shadow.mapSize.set(gn.SHADOW_MAP_SIZE,gn.SHADOW_MAP_SIZE),e.shadow.camera.near=2,e.shadow.camera.far=32,e.shadow.camera.left=-8.5,e.shadow.camera.right=8.5,e.shadow.camera.top=10.5,e.shadow.camera.bottom=-10.5,e.shadow.bias=-4e-4,e.shadow.normalBias=.025,e.shadow.radius=2.2,this.scene.add(e);const n=r=>{const a=new h0(16775664,55,24,Math.PI*.34,.72,1.45);return a.position.set(0,10.2,r),a.target.position.set(0,0,r),a.castShadow=!1,this.scene.add(a),this.scene.add(a.target),a};this.playerHalfSpot=n(3.4),this.opponentHalfSpot=n(-3.4);const i=new Rl(9417960,.42);i.position.set(-6,7.5,-10),this.scene.add(i),this.lights={hemiLight:t,dirLight:e,rimLight:i,playerHalfSpot:this.playerHalfSpot,opponentHalfSpot:this.opponentHalfSpot}}triggerHitstop(t=.05){!Number.isFinite(t)||t<=0||(this._hitstopTimer=Math.max(this._hitstopTimer,t))}triggerCameraShake(t=.1,e=.15){!Number.isFinite(t)||t<=0||!Number.isFinite(e)||e<=0||(t>=this._shakeIntensity||this._shakeTimer<=.02)&&(this._shakeIntensity=t,this._shakeDuration=e,this._shakeTimer=e)}spawnImpactEffect(t,e={}){if(!t)return;const n=H.clamp(e.intensity??1,.35,2.2),i=e.color??16707722,r=e.secondaryColor??16347926,a=.24+n*.14,o=new ce;o.position.set(t.x||0,t.y||0,t.z||0);const l=new Ce({color:i,transparent:!0,opacity:.92,side:De,blending:Ji,depthWrite:!1}),c=new ft(this._vfxRingGeo,l),h=e.direction?new U(e.direction.x,e.direction.y,e.direction.z):null;h&&h.lengthSq()>1e-4?(h.normalize(),c.lookAt(h)):c.lookAt(this.camera.position.x-o.position.x,this.camera.position.y-o.position.y,this.camera.position.z-o.position.z),o.add(c);const u=new Ce({color:i,transparent:!0,opacity:.95,blending:Ji,depthWrite:!1}),d=new ft(this._vfxFlashGeo,u);d.scale.setScalar(.55*n),o.add(d);const p=Math.round(6+n*6),m=new Ce({color:r,transparent:!0,opacity:.95,blending:Ji,depthWrite:!1}),_=[];for(let g=0;g<p;g++){const f=new ft(this._vfxSparkGeo,m),y=new U(H.randFloatSpread(2),H.randFloatSpread(2),H.randFloatSpread(2)).normalize();h&&y.addScaledVector(h,H.randFloat(.25,.95)).normalize();const v=(2.4+Math.random()*3.8)*Math.sqrt(n);y.multiplyScalar(v),f.lookAt(y),f.scale.set(.85,.85,.7+n*.45),o.add(f),_.push({mesh:f,vel:y})}this.scene.add(o),this._effects.push({group:o,ring:c,ringMat:l,flash:d,flashMat:u,sparks:_,sparkMat:m,age:0,duration:a,intensity:n})}stepFrame(t){const e=Math.max(0,Number.isFinite(t)?t:0);return this._updateEffects(e),this._updateShake(e),this._hitstopTimer>0?(this._hitstopTimer=Math.max(0,this._hitstopTimer-e),{simDt:0,rawDt:e,isHitstop:!0}):{simDt:e,rawDt:e,isHitstop:!1}}_updateShake(t){if(this._shakeTimer>0&&this._shakeDuration>0){this._shakeTimer=Math.max(0,this._shakeTimer-t);const e=this._shakeTimer/this._shakeDuration,n=this._shakeIntensity*e*e;this._shakeOffset.set(H.randFloatSpread(2)*n,H.randFloatSpread(2)*n,H.randFloatSpread(1.2)*n),this._shakeTimer===0&&(this._shakeIntensity=0,this._shakeOffset.set(0,0,0))}else this._shakeOffset.set(0,0,0)}_updateEffects(t){for(let e=this._effects.length-1;e>=0;e--){const n=this._effects[e];n.age+=t;const i=H.clamp(n.age/n.duration,0,1),r=.6+i*(2.6+n.intensity*1.4);n.ring.scale.setScalar(r),n.ringMat.opacity=(1-i)*(1-i)*.9;const a=H.clamp(i*2.4,0,1);n.flash.scale.setScalar((.55+a*1.1)*n.intensity),n.flashMat.opacity=(1-a)*.92;const o=Math.exp(-5.5*t);for(const l of n.sparks)l.mesh.position.addScaledVector(l.vel,t),l.vel.multiplyScalar(o),l.vel.y-=4.2*t;n.sparkMat.opacity=(1-i)*.95,n.age>=n.duration&&(this.scene.remove(n.group),n.ringMat.dispose(),n.flashMat.dispose(),n.sparkMat.dispose(),this._effects.splice(e,1))}}handleResize(){const t=this.container.clientWidth||window.innerWidth,e=this.container.clientHeight||window.innerHeight;t<=0||e<=0||(this.camera.aspect=t/e,this.camera.updateProjectionMatrix(),this.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,gn.MAX_DPR)),this.renderer.setSize(t,e))}render(){this._shakeOffset.lengthSq()>1e-8?(this.camera.position.add(this._shakeOffset),this.renderer.render(this.scene,this.camera),this.camera.position.sub(this._shakeOffset)):this.renderer.render(this.scene,this.camera)}dispose(){window.removeEventListener("resize",this._onResize),window.removeEventListener("orientationchange",this._onResize);for(const t of this._effects)this.scene.remove(t.group),t.ringMat.dispose(),t.flashMat.dispose(),t.sparkMat.dispose();this._effects=[],this._vfxRingGeo.dispose(),this._vfxFlashGeo.dispose(),this._vfxSparkGeo.dispose(),this._envRT&&this._envRT.dispose(),this.renderer.dispose(),this.renderer.domElement.parentNode===this.container&&this.container.removeChild(this.renderer.domElement)}}class w0{constructor(t,e){this.scene=t,this.maxAnisotropy=Math.min(8,e.capabilities.getMaxAnisotropy()),this.root=new ce,this.root.name="GymnasiumAndCourt"}build(){return this._buildFloor(),this._buildCourtLines(),this._buildNetAndPosts(),this._buildGymnasiumArchitecture(),this._buildSpectatorStands(),this._buildCeilingAndFixtures(),this.scene.add(this.root),this.root}_createWoodFloorTextures(){const e=document.createElement("canvas"),n=document.createElement("canvas"),i=document.createElement("canvas");e.width=n.width=i.width=1024,e.height=n.height=i.height=1024;const r=e.getContext("2d"),a=n.getContext("2d"),o=i.getContext("2d");r.fillStyle="#5e3c1e",r.fillRect(0,0,1024,1024),a.fillStyle="rgb(215, 215, 215)",a.fillRect(0,0,1024,1024),o.fillStyle="rgb(40, 40, 40)",o.fillRect(0,0,1024,1024);let l=4219;const c=()=>(l=l*16807%2147483647,(l-1)/2147483646),h=16,u=1024/h,d=4,p=1024/d,m=1.5;for(let v=0;v<h;v++){const x=v*u,w=Math.floor(c()*p);for(let E=-1;E<=d;E++){const R=E*p+w,C=p,T=31+(c()-.5)*5,b=46+(c()-.5)*14,P=50+(c()-.5)*11;r.save(),r.beginPath(),r.rect(x+m*.5,R+m*.5,u-m,C-m),r.clip();const z=r.createLinearGradient(x,R,x,R+C);z.addColorStop(0,`hsl(${T}, ${b}%, ${P+2.5}%)`),z.addColorStop(.5,`hsl(${T}, ${b}%, ${P}%)`),z.addColorStop(1,`hsl(${T}, ${b}%, ${P-2.5}%)`),r.fillStyle=z,r.fillRect(x,R,u,C);const N=14+Math.floor(c()*10);for(let G=0;G<N;G++){const Q=x+c()*u,W=.04+c()*.07;r.strokeStyle=c()>.4?`rgba(88, 48, 16, ${W})`:`rgba(255, 224, 175, ${W*.8})`,r.lineWidth=.7+c()*1.6,r.beginPath(),r.moveTo(Q,R),r.bezierCurveTo(Q+(c()-.5)*5,R+C*.33,Q+(c()-.5)*5,R+C*.66,Q+(c()-.5)*3,R+C),r.stroke()}r.restore();const V=Math.floor(66+c()*28);a.fillStyle=`rgb(${V}, ${V}, ${V})`,a.fillRect(x+m*.5,R+m*.5,u-m,C-m),a.fillStyle=`rgba(255, 255, 255, ${.03+c()*.04})`,a.fillRect(x+m,R+m,(u-m*2)*(.3+c()*.5),C-m*2);const Y=Math.floor(205+c()*20);o.fillStyle=`rgb(${Y}, ${Y}, ${Y})`,o.fillRect(x+m*.6,R+m*.6,u-m*1.2,C-m*1.2)}}const _=(v,x)=>{const w=new ws(v);return w.wrapS=vn,w.wrapT=vn,w.anisotropy=this.maxAnisotropy,x&&(w.colorSpace=He),w},g=_(e,!0),f=_(n,!1),y=_(i,!1);return{map:g,roughnessMap:f,bumpMap:y}}_buildFloor(){const t=Bt.WIDTH+Bt.RUNOFF_X*2,e=Bt.LENGTH+Bt.RUNOFF_Z*2,{map:n,roughnessMap:i,bumpMap:r}=this._createWoodFloorTextures(),a=t/2.6,o=e/2.6;[n,i,r].forEach(R=>{R.repeat.set(a,o)});const l=new ze(t,e),c=new ie({map:n,roughnessMap:i,bumpMap:r,bumpScale:.008,roughness:.92,metalness:.04}),h=new ft(l,c);h.rotation.x=-Math.PI/2,h.position.y=0,h.receiveShadow=!0,h.name="WoodCourtFloor",this.root.add(h);const u=new ze(36,44),d=new ie({color:1448998,roughness:.85,metalness:.05}),p=new ft(u,d);p.rotation.x=-Math.PI/2,p.position.y=-.006,p.receiveShadow=!0,this.root.add(p);const m=new ie({color:2238774,roughness:.65,metalness:.1}),_=.14,g=.012,f=new se(t+_*2,g,_),y=new se(_,g,e),v=new ft(f,m);v.position.set(0,g*.5-.006,-e*.5-_*.5);const x=v.clone();x.position.z=e*.5+_*.5;const w=new ft(y,m);w.position.set(-t*.5-_*.5,g*.5-.006,0);const E=w.clone();E.position.x=t*.5+_*.5,this.root.add(v,x,w,E)}_buildCourtLines(){const t=new ce;t.name="CourtLines";const e=.004,n=Bt.LINE_WIDTH,i=Bt.HALF_WIDTH,r=Bt.HALF_LENGTH,a=new ie({color:16054008,roughness:.36,metalness:.02,polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-1}),o=(d,p,m,_)=>{const g=new ze(d,p),f=new ft(g,a);f.rotation.x=-Math.PI/2,f.position.set(m,e,_),f.receiveShadow=!0,t.add(f)};o(n,Bt.LENGTH,-i+n*.5,0),o(n,Bt.LENGTH,i-n*.5,0),o(Bt.WIDTH,n,0,-r+n*.5),o(Bt.WIDTH,n,0,r-n*.5),o(Bt.WIDTH,Bt.CENTER_LINE_WIDTH,0,0);const l=new Cn(Bt.SERVICE_CIRCLE_RADIUS,Bt.SERVICE_CIRCLE_RADIUS+n,48);for(const d of[1,-1]){const p=new ft(l,a);p.rotation.x=-Math.PI/2,p.position.set(0,e,d*Bt.SERVICE_CIRCLE_Z),p.receiveShadow=!0,t.add(p)}const c=Bt.QUARTER_CIRCLE_RADIUS,h=c+n,u=[{x:-i,thetaStart:0},{x:i,thetaStart:Math.PI*.5},{x:i,thetaStart:Math.PI},{x:-i,thetaStart:Math.PI*1.5}];for(const d of u){const p=new Cn(c,h,32,1,d.thetaStart,Math.PI*.5),m=new ft(p,a);m.rotation.x=-Math.PI/2,m.position.set(d.x,e,0),m.receiveShadow=!0,t.add(m)}this.root.add(t)}_createNetTexture(){const e=document.createElement("canvas");e.width=256,e.height=256;const n=e.getContext("2d");n.clearRect(0,0,256,256);const i=4,r=256/i;n.strokeStyle="rgba(34, 28, 26, 0.96)",n.lineWidth=5.5;for(let o=0;o<=i;o++){const l=o*r;n.beginPath(),n.moveTo(l,0),n.lineTo(l,256),n.stroke(),n.beginPath(),n.moveTo(0,l),n.lineTo(256,l),n.stroke()}n.strokeStyle="rgba(135, 118, 108, 0.55)",n.lineWidth=1.6;for(let o=0;o<=i;o++){const l=o*r-.8;n.beginPath(),n.moveTo(l,0),n.lineTo(l,256),n.stroke(),n.beginPath(),n.moveTo(0,l),n.lineTo(256,l),n.stroke()}n.fillStyle="rgba(22, 18, 16, 0.98)";for(let o=0;o<=i;o++)for(let l=0;l<=i;l++)n.beginPath(),n.arc(o*r,l*r,3.6,0,Math.PI*2),n.fill();const a=new ws(e);return a.wrapS=vn,a.wrapT=vn,a.colorSpace=He,a.anisotropy=this.maxAnisotropy,a.repeat.set(22,2.5),a}_buildNetAndPosts(){const t=new ce;t.name="NetAssembly";const e=de.BOTTOM_Y+de.BAND_HEIGHT*.5,n=Bt.HALF_WIDTH+de.POST_OFFSET,i=this._createNetTexture(),r=new ze(Bt.WIDTH,de.BAND_HEIGHT),a=new ie({map:i,transparent:!0,alphaTest:.3,side:De,roughness:.85,metalness:0}),o=new ft(r,a);o.position.set(0,e,0),o.castShadow=!0,t.add(o);const l=new ie({color:16119802,roughness:.58,metalness:.02}),c=new se(Bt.WIDTH+.04,de.TOP_TAPE_HEIGHT,.014),h=new ft(c,l);h.position.set(0,de.HEIGHT-de.TOP_TAPE_HEIGHT*.5,0),h.castShadow=!0,t.add(h);const u=new se(Bt.WIDTH+.04,de.BOTTOM_TAPE_HEIGHT,.012),d=new ft(u,l);d.position.set(0,de.BOTTOM_Y+de.BOTTOM_TAPE_HEIGHT*.5,0),d.castShadow=!0,t.add(d);const p=new se(de.SIDE_TAPE_WIDTH,de.BAND_HEIGHT,.014);for(const z of[-1,1]){const N=new ft(p,l);N.position.set(z*Bt.HALF_WIDTH,e,0),N.castShadow=!0,t.add(N)}const m=new ie({color:12107980,roughness:.35,metalness:.8}),_=n*2,g=new Se(.004,.004,_,8);g.rotateZ(Math.PI/2);const f=new ft(g,m);f.position.set(0,de.HEIGHT-.015,0);const y=new ft(g,m);y.position.set(0,de.BOTTOM_Y+.015,0),t.add(f,y);const v=new ie({color:13686754,roughness:.28,metalness:.82}),x=new ie({color:1451067,roughness:.62,metalness:.05}),w=new ie({color:2765117,roughness:.42,metalness:.72}),E=new Se(de.POST_RADIUS,de.POST_RADIUS,de.POST_HEIGHT,16),R=new Se(de.POST_RADIUS*1.15,de.POST_RADIUS*1.15,.03,16),C=new Se(.095,.11,.03,16),T=new Se(.058,.058,.92,16);for(const z of[-1,1]){const N=z*n,V=new ft(E,v);V.position.set(N,de.POST_HEIGHT*.5,0),V.castShadow=!0,V.receiveShadow=!0,t.add(V);const Y=new ft(R,w);Y.position.set(N,de.POST_HEIGHT+.01,0),t.add(Y);const G=new ft(C,w);G.position.set(N,.015,0),G.receiveShadow=!0,t.add(G);const Q=new ft(T,x);Q.position.set(N,.5,0),Q.castShadow=!0,t.add(Q)}const b=new se(.08,.12,.1),P=new ft(b,w);P.position.set(n+.06,1.12,0),t.add(P),this.root.add(t)}_buildGymnasiumArchitecture(){const t=new ce;t.name="GymnasiumWalls";const e=30,n=38,i=11.2,r=new ie({color:1449257,roughness:.9,metalness:.04}),a=new ie({color:2892315,roughness:.72,metalness:.04}),o=new ie({color:2041653,roughness:.65,metalness:.28}),l=(m,_,g,f,y,v)=>{const x=new ft(new ze(m,_),r);x.position.set(g,f,y),x.rotation.y=v,t.add(x)};l(e,i,0,i*.5,-n*.5,0),l(e,i,0,i*.5,n*.5,Math.PI),l(n,i,-e*.5,i*.5,0,Math.PI*.5),l(n,i,e*.5,i*.5,0,-Math.PI*.5);const c=2.2,h=(m,_,g,f)=>{const y=new ft(new ze(m,c),a);y.position.set(_,c*.5,g),y.rotation.y=f,t.add(y)};h(e,0,-n*.5+.02,0),h(e,0,n*.5-.02,Math.PI),h(n,-e*.5+.02,0,Math.PI*.5),h(n,e*.5-.02,0,-Math.PI*.5);const u=new se(.45,i,.45);for(let m=-15;m<=15;m+=6)for(const _ of[-1,1]){const g=new ft(u,o);g.position.set(_*(e*.5-.25),i*.5,m),t.add(g)}for(let m=-10;m<=10;m+=5)for(const _ of[-1,1]){const g=new ft(u,o);g.position.set(m,i*.5,_*(n*.5-.25)),t.add(g)}const d=new ft(new se(5.2,2,.16),new ie({color:922396,roughness:.5,metalness:.35}));d.position.set(0,6.2,-n*.5+.12),t.add(d);const p=new ft(new se(5.32,.08,.2),new ie({color:2767701,emissive:1057340,emissiveIntensity:.7,roughness:.4}));p.position.set(0,7.22,-n*.5+.12),t.add(p),this.root.add(t)}_buildSpectatorStands(){const t=new ce;t.name="SpectatorStands";const e=new ie({color:1383206,roughness:.88,metalness:.05}),n=new ie({color:3884892,roughness:.4,metalness:.65}),i=new ie({color:1977412,roughness:.58,metalness:.08}),r=5,a=.58,o=.88,l=1.1,c=[],h=new Pe,u=22;for(const f of[-1,1]){const y=new ft(new se(.22,l+.35,u),e);y.position.set(f*9.5,(l+.35)*.5,0),t.add(y);const v=new ft(new se(.05,.05,u),n);v.position.set(f*9.45,l+.72,0),t.add(v);for(let x=0;x<r;x++){const w=f*(10+x*o),E=l+(x+1)*a,R=new ft(new se(o+.04,E,u),e);R.position.set(w,E*.5,0),t.add(R);for(let C=-u*.45;C<=u*.45;C+=.72)h.position.set(w-f*.12,E+.2,C),h.rotation.set(0,f>0?-Math.PI*.5:Math.PI*.5,0),h.updateMatrix(),c.push(h.matrix.clone())}}const d=17,p=new ft(new se(d,l+.35,.22),e);p.position.set(0,(l+.35)*.5,-13.1),t.add(p);const m=new ft(new se(d,.05,.05),n);m.position.set(0,l+.72,-13.05),t.add(m);for(let f=0;f<4;f++){const y=-13.6-f*o,v=l+(f+1)*a,x=new ft(new se(d,v,o+.04),e);x.position.set(0,v*.5,y),t.add(x);for(let w=-d*.45;w<=d*.45;w+=.72)h.position.set(w,v+.2,y+.12),h.rotation.set(0,0,0),h.updateMatrix(),c.push(h.matrix.clone())}const _=new se(.46,.38,.36),g=new t0(_,i,c.length);c.forEach((f,y)=>g.setMatrixAt(y,f)),g.instanceMatrix.needsUpdate=!0,t.add(g),this.root.add(t)}_buildCeilingAndFixtures(){const t=new ce;t.name="CeilingAndLights";const e=11.1,n=new ie({color:1185826,roughness:.7,metalness:.45}),i=new ie({color:2107187,roughness:.5,metalness:.5}),r=new Ce({color:16775402}),a=new ft(new ze(30,38),new Ce({color:658966}));a.rotation.x=Math.PI/2,a.position.y=e,t.add(a);const o=new se(29.6,.36,.22);for(let p=-15;p<=15;p+=5){const m=new ft(o,n);m.position.set(0,e-.55,p),t.add(m)}const l=new se(.18,.22,36);for(const p of[-8.5,0,8.5]){const m=new ft(l,n);m.position.set(p,e-.35,0),t.add(m)}const c=new se(1.4,.12,.72),h=new ze(1.26,.58),u=[-3.6,3.6],d=[-7.5,-2.5,2.5,7.5];for(const p of u)for(const m of d){const _=new ft(c,i);_.position.set(p,e-.85,m),t.add(_);const g=new ft(h,r);g.rotation.x=Math.PI/2,g.position.set(p,e-.915,m),t.add(g)}this.root.add(t)}}class R0{constructor(t){this.camera=t,this.baseOffsetY=Cs.TPS_OFFSET_Y,this.baseOffsetZ=Cs.TPS_OFFSET_Z,this.diagonalShoulderX=.52,this.posSmoothX=6.2,this.posSmoothY=6,this.posSmoothZ=7.4,this.lookSmooth=8.5,this.mode="follow",this._attackFocus={tossTargetX:0,tossTargetZ:.85,ballY:2},this._currentPos=new U(.5,this.baseOffsetY,Bt.SERVICE_CIRCLE_Z+this.baseOffsetZ),this._currentLook=new U(0,1.15,0),this._desiredPos=new U,this._desiredLook=new U,this._shakeOffset=new U,this._initialized=!1,this._shakeTimeLeft=0,this._shakeDuration=0,this._shakeIntensity=0}setMode(t,e=null){this.mode=t,e&&(typeof e.tossTargetX=="number"&&(this._attackFocus.tossTargetX=e.tossTargetX),typeof e.tossTargetZ=="number"&&(this._attackFocus.tossTargetZ=e.tossTargetZ),typeof e.ballY=="number"&&(this._attackFocus.ballY=e.ballY))}updateAttackBallHint(t){t&&(this._attackFocus.ballY=t.y)}snapTo(t){this._computeFollowTargets(t,null),this._currentPos.copy(this._desiredPos),this._currentLook.copy(this._desiredLook),this.camera.position.copy(this._currentPos),this.camera.lookAt(this._currentLook),this._initialized=!0}triggerShake(t=.14,e=.18){this._shakeIntensity=t,this._shakeDuration=e,this._shakeTimeLeft=e}update(t,e,n=null){if(!this._initialized){this.snapTo(t);return}this.mode==="attack"?this._computeAttackTargets(t,n):this._computeFollowTargets(t,n);const i=this.mode==="attack",r=i?.78:1,a=1-Math.exp(-this.posSmoothX*r*e),o=1-Math.exp(-this.posSmoothY*r*e),c=(n&&n.z>.3?this.posSmoothZ*1.45:this.posSmoothZ)*r,h=1-Math.exp(-c*e),u=1-Math.exp(-this.lookSmooth*(i?.85:1)*e);if(this._currentPos.x+=(this._desiredPos.x-this._currentPos.x)*a,this._currentPos.y+=(this._desiredPos.y-this._currentPos.y)*o,this._currentPos.z+=(this._desiredPos.z-this._currentPos.z)*h,this._currentLook.lerp(this._desiredLook,u),this._shakeOffset.set(0,0,0),this._shakeTimeLeft>0){this._shakeTimeLeft=Math.max(0,this._shakeTimeLeft-e);const d=this._shakeDuration>0?this._shakeTimeLeft/this._shakeDuration:0,p=this._shakeIntensity*d;this._shakeOffset.set((Math.random()-.5)*2*p,(Math.random()-.5)*2*p,0)}this.camera.position.copy(this._currentPos).add(this._shakeOffset),this.camera.lookAt(this._currentLook)}_computeFollowTargets(t,e){const n=t.x,i=t.z,r=e?e.x:0,a=e?e.z:0,o=Math.abs(n)<.8?this.diagonalShoulderX:H.lerp(this.diagonalShoulderX,-Math.sign(n)*.65,Math.min((Math.abs(n)-.8)/2.2,1)),l=n*.72+o+r*.1,c=H.clamp(l,-3.15,3.15),h=1-H.clamp(i/Bt.HALF_LENGTH,0,1),u=this.baseOffsetY-h*.28,d=i+this.baseOffsetZ+Math.max(0,a)*.14,p=H.clamp(d,5.2,12.6);this._desiredPos.set(c,u,p);const m=H.clamp(n*.48+r*.12,-1.8,1.8),_=1.18+h*.14,g=H.clamp(i-4,-2.4,2.2);this._desiredLook.set(m,_,g)}_computeAttackTargets(t,e){const n=t.x,i=t.z,r=this._attackFocus.tossTargetX,a=e?e.x:0,o=Math.abs(r)>.25?Math.sign(r)*.58:-.48,l=H.lerp(n,r,.35),c=H.clamp(l*.82+o+a*.08,-3.35,3.35),u=2.75+H.clamp((this._attackFocus.ballY-2)*.12,0,.38),d=H.clamp(Math.max(i+4.35,5.15),5.15,9.8);this._desiredPos.set(c,u,d);const p=H.clamp(r*.48+n*.15,-1.5,1.5),m=1.48+H.clamp((this._attackFocus.ballY-1.8)*.18,0,.55);this._desiredLook.set(p,m,-2.35)}}class C0{constructor(t,e){this.scene=t,this.maxAnisotropy=Math.min(8,e.capabilities.getMaxAnisotropy()),this.root=new ce,this.root.name="BallVisualRoot",this.scene.add(this.root),this._spinAxis=new U,this._spinQuat=new Rn,this._tmpDir=new U,this._tmpRight=new U,this._up=new U(0,1,0),this._ringColor=new Nt,this._ballRadius=Ee.BALL_RADIUS,this._trailMaxPoints=22,this._trailPoints=[],this._trailSpeeds=[],this._buildBallMesh(),this._buildDropShadow(),this._buildTrailRibbon(),this._buildLandingRing(),this.hideLandingRing()}_createRattanBallTextures(){const e=document.createElement("canvas"),n=document.createElement("canvas");e.width=n.width=512,e.height=n.height=512;const i=e.getContext("2d"),r=n.getContext("2d");i.fillStyle="#3b2410",i.fillRect(0,0,512,512),r.fillStyle="rgb(20, 20, 20)",r.fillRect(0,0,512,512);const a=(d,p,m,_,g,f,y,v)=>{d.save(),d.lineCap="butt",v?(d.strokeStyle="rgb(225, 225, 225)",d.lineWidth=f,d.beginPath(),d.moveTo(p,m),d.lineTo(_,g),d.stroke(),d.strokeStyle="rgb(160, 160, 160)",d.lineWidth=2,d.beginPath(),d.moveTo(p,m),d.lineTo(_,g),d.stroke()):(d.strokeStyle="#6d4418",d.lineWidth=f+4,d.beginPath(),d.moveTo(p,m),d.lineTo(_,g),d.stroke(),d.strokeStyle=y,d.lineWidth=f,d.beginPath(),d.moveTo(p,m),d.lineTo(_,g),d.stroke(),d.strokeStyle="rgba(255, 250, 232, 0.45)",d.lineWidth=f*.28,d.beginPath(),d.moveTo(p,m),d.lineTo(_,g),d.stroke()),d.restore()},o=["#f0c665","#e4b14b","#f2cf78","#c8342d","#f0c665","#e4b14b"],l=64;let c=0;for(let d=-512;d<=512*2;d+=l){const p=o[c%o.length],m=o[(c+2)%o.length];c++,a(i,d,0,d+512,512,24,p,!1),a(r,d,0,d+512,512,24,"",!0),a(i,d,512,d+512,0,24,m,!1),a(r,d,512,d+512,0,24,"",!0)}for(let d=32;d<512;d+=64)a(i,0,d,512,d,16,d===224||d===288?"#1f4e99":"#e8bb58",!1),a(r,0,d,512,d,16,"",!0);for(let d=32;d<512;d+=64)for(let p=0;p<=512;p+=64){const m=(_,g)=>{i.fillStyle="#241407",i.beginPath(),i.arc(_,g,10.5,0,Math.PI*2),i.fill(),i.strokeStyle="rgba(255, 226, 155, 0.35)",i.lineWidth=1.6,i.stroke(),r.fillStyle="rgb(12, 12, 12)",r.beginPath(),r.arc(_,g,11.5,0,Math.PI*2),r.fill()};m(d,p),m((d+32)%512,p+32)}const h=new ws(e);h.wrapS=vn,h.wrapT=vn,h.colorSpace=He,h.anisotropy=this.maxAnisotropy;const u=new ws(n);return u.wrapS=vn,u.wrapT=vn,u.anisotropy=this.maxAnisotropy,{map:h,bumpMap:u}}_buildBallMesh(){const{map:t,bumpMap:e}=this._createRattanBallTextures(),n=new tn(this._ballRadius,24,20),i=new ie({map:t,bumpMap:e,bumpScale:.012,roughness:.42,metalness:.06,emissive:new Nt(3810824),emissiveIntensity:.16});this.ballMesh=new ft(n,i),this.ballMesh.castShadow=!0,this.ballMesh.receiveShadow=!1,this.ballMesh.name="SepakTakrawBall",this.root.add(this.ballMesh)}_buildDropShadow(){const e=document.createElement("canvas");e.width=e.height=128;const n=e.getContext("2d"),i=n.createRadialGradient(128*.5,128*.5,128*.06,128*.5,128*.5,128*.48);i.addColorStop(0,"rgba(6, 10, 18, 0.55)"),i.addColorStop(.55,"rgba(6, 10, 18, 0.22)"),i.addColorStop(1,"rgba(6, 10, 18, 0)"),n.fillStyle=i,n.fillRect(0,0,128,128);const r=new ws(e),a=new Ce({map:r,transparent:!0,depthWrite:!1}),o=new ze(.42,.42);this.dropShadow=new ft(o,a),this.dropShadow.rotation.x=-Math.PI/2,this.dropShadow.position.y=.012,this.root.add(this.dropShadow)}_buildTrailRibbon(){const t=this._trailMaxPoints,e=t*2,n=new Float32Array(e*3),i=new Float32Array(e*4),r=[];for(let l=0;l<t-1;l++){const c=l*2,h=c+1,u=c+2,d=c+3;r.push(c,h,u,h,d,u)}const a=new rn;a.setAttribute("position",new sn(n,3)),a.setAttribute("color",new sn(i,4)),a.setIndex(r),a.setDrawRange(0,0);const o=new Ce({vertexColors:!0,transparent:!0,depthWrite:!1,side:De,blending:Ji});this.trailMesh=new ft(a,o),this.trailMesh.frustumCulled=!1,this.trailMesh.name="BallTrailRibbon",this.root.add(this.trailMesh)}_buildLandingRing(){this.landingGroup=new ce,this.landingGroup.name="LandingPredictionRing",this.landingGroup.position.set(0,.02,0);const t=new Cn(.46,.5,48);this.outerRingMat=new Ce({color:14870768,transparent:!0,opacity:.32,depthWrite:!1,side:De}),this.outerRingMesh=new ft(t,this.outerRingMat),this.outerRingMesh.rotation.x=-Math.PI/2,this.landingGroup.add(this.outerRingMesh);const e=new Cn(.41,.49,48);this.shrinkRingMat=new Ce({color:3718648,transparent:!0,opacity:.92,depthWrite:!1,side:De}),this.shrinkRingMesh=new ft(e,this.shrinkRingMat),this.shrinkRingMesh.rotation.x=-Math.PI/2,this.shrinkRingMesh.position.y=.002,this.landingGroup.add(this.shrinkRingMesh);const n=new Mr(.09,24);this.coreDiscMat=new Ce({color:3718648,transparent:!0,opacity:.55,depthWrite:!1}),this.coreDiscMesh=new ft(n,this.coreDiscMat),this.coreDiscMesh.rotation.x=-Math.PI/2,this.coreDiscMesh.position.y=.001,this.landingGroup.add(this.coreDiscMesh);const i=new Cn(.14,.2,36);this.pulseRingMat=new Ce({color:16777215,transparent:!0,opacity:0,depthWrite:!1,side:De}),this.pulseRingMesh=new ft(i,this.pulseRingMat),this.pulseRingMesh.rotation.x=-Math.PI/2,this.pulseRingMesh.position.y=.004,this.landingGroup.add(this.pulseRingMesh),this._pulseTimer=0,this._pulseDuration=.38,this.root.add(this.landingGroup)}updateBall(t,e,n,i){const r=Math.max(this._ballRadius,t.y);this.ballMesh.position.set(t.x,r,t.z),this.ballMesh.visible=!0;const a=Math.hypot(e.vx,e.vy,e.vz);if(a>.15&&(this._spinAxis.set(e.vz,.25*e.vx,-e.vx),this._spinAxis.lengthSq()>1e-5)){this._spinAxis.normalize();const h=4+a*2.1;this._spinQuat.setFromAxisAngle(this._spinAxis,h*n),this.ballMesh.quaternion.premultiply(this._spinQuat)}const o=Math.max(0,r-this._ballRadius),l=.85+Math.min(o*.35,1.8),c=H.clamp(.9-o*.16,.18,.9);this.dropShadow.visible=!0,this.dropShadow.position.set(t.x,.012,t.z),this.dropShadow.scale.set(l,l,1),this.dropShadow.material.opacity=c,this._pushTrailPoint(this.ballMesh.position,a),this._rebuildTrailGeometry(i),this._updateImpactPulse(n)}clearTrail(){this._trailPoints.length=0,this._trailSpeeds.length=0,this.trailMesh.geometry.setDrawRange(0,0)}_pushTrailPoint(t,e){if(!(this._trailPoints.length>0&&this._trailPoints[this._trailPoints.length-1].distanceToSquared(t)<.0018))if(this._trailPoints.length>=this._trailMaxPoints){const n=this._trailPoints.shift();n.copy(t),this._trailPoints.push(n),this._trailSpeeds.shift(),this._trailSpeeds.push(e)}else this._trailPoints.push(t.clone()),this._trailSpeeds.push(e)}_rebuildTrailGeometry(t){const e=this._trailPoints.length;if(e<2){this.trailMesh.geometry.setDrawRange(0,0);return}const n=this.trailMesh.geometry.getAttribute("position"),i=this.trailMesh.geometry.getAttribute("color"),r=n.array,a=i.array,o=this._trailSpeeds[e-1],l=H.clamp((o-2.5)/11.5,.15,1),c=this._ballRadius*(.48+l*.55),h=H.lerp(.95,1,l),u=H.lerp(.95,.68,l),d=H.lerp(.88,.22,l);for(let p=0;p<e;p++){const m=this._trailPoints[p],_=p/(e-1);p<e-1?this._tmpDir.subVectors(this._trailPoints[p+1],m):this._tmpDir.subVectors(m,this._trailPoints[p-1]),this._tmpDir.lengthSq()<1e-6?this._tmpDir.set(0,0,1):this._tmpDir.normalize(),t?this._tmpRight.subVectors(t.position,m).cross(this._tmpDir):this._tmpRight.crossVectors(this._up,this._tmpDir),this._tmpRight.lengthSq()<1e-6?this._tmpRight.set(1,0,0):this._tmpRight.normalize();const g=c*Math.pow(_,1.35),f=Math.pow(_,2)*(.2+.52*l),y=p*2,v=y*3,x=y*4;r[v]=m.x+this._tmpRight.x*g,r[v+1]=m.y+this._tmpRight.y*g,r[v+2]=m.z+this._tmpRight.z*g,r[v+3]=m.x-this._tmpRight.x*g,r[v+4]=m.y-this._tmpRight.y*g,r[v+5]=m.z-this._tmpRight.z*g,a[x]=h,a[x+1]=u,a[x+2]=d,a[x+3]=f,a[x+4]=h,a[x+5]=u,a[x+6]=d,a[x+7]=f}n.needsUpdate=!0,i.needsUpdate=!0,this.trailMesh.geometry.setDrawRange(0,(e-1)*6)}updateLandingRing(t,e,n,i,r=!0){this.landingGroup.visible=!0,this.landingGroup.position.set(t,.02,e);const a=H.clamp(n/Math.max(i,.05),0,1),o=.18+a*.82;if(this.shrinkRingMesh.scale.set(o,o,1),!r)this._ringColor.setHex(9741240).lerp(new Nt(12616956),1-a),this.outerRingMat.color.setHex(6583435),this.outerRingMat.opacity=.24;else if(a>.5){const c=(1-a)/.5;this._ringColor.setHex(3718648).lerp(new Nt(16498468),c),this.outerRingMat.color.setHex(14870768),this.outerRingMat.opacity=.34}else{const c=(.5-a)/.5;this._ringColor.setHex(16498468).lerp(new Nt(15680580),c),this.outerRingMat.color.copy(this._ringColor),this.outerRingMat.opacity=.35+c*.35}this.shrinkRingMat.color.copy(this._ringColor),this.shrinkRingMat.opacity=.65+(1-a)*.35,this.coreDiscMat.color.copy(this._ringColor);const l=.85+(1-a)*.45;this.coreDiscMesh.scale.set(l,l,1),this.coreDiscMat.opacity=.38+(1-a)*.48}triggerLandingImpact(t,e,n=!0){this.landingGroup.visible=!0,this.landingGroup.position.set(t,.02,e),this.pulseRingMat.color.setHex(n?16707722:12616956),this._pulseTimer=this._pulseDuration,this.shrinkRingMesh.visible=!1,this.outerRingMesh.visible=!1,this.coreDiscMesh.visible=!1,this.pulseRingMesh.visible=!0}showLandingRingParts(){this.shrinkRingMesh.visible=!0,this.outerRingMesh.visible=!0,this.coreDiscMesh.visible=!0}hideLandingRing(){this.landingGroup.visible=!1,this._pulseTimer=0}_updateImpactPulse(t){if(this._pulseTimer<=0){this.pulseRingMesh.visible=!1;return}this._pulseTimer=Math.max(0,this._pulseTimer-t);const e=1-this._pulseTimer/this._pulseDuration,n=.9+e*3.2;this.pulseRingMesh.visible=!0,this.pulseRingMesh.scale.set(n,n,1),this.pulseRingMat.opacity=(1-e)*.78,this._pulseTimer===0&&!this.shrinkRingMesh.visible&&(this.landingGroup.visible=!1)}}class P0{constructor(t){this.target=t,this.maxRadius=56,this.deadzone=.1,this.leftPointerId=null,this.rightPointerId=null,this.stickOrigin={x:0,y:0},this.stickVector={x:0,z:0},this.gestureMode="toss",this.swipeState={active:!1,modeAtStart:"toss",startX:0,startY:0,currX:0,currY:0,startTime:0,minUpDist:28},this.keys=new Set,this.onTossSwipe=null,this.onTossSwipePreview=null,this.onServeSwipe=null,this.onServeTap=null,this.onReceiveTap=null,this._createJoystickUI(),this._createSwipeGuideUI(),this._bindEvents()}setGestureMode(t){this.gestureMode!==t&&(this.gestureMode=t,t!=="toss"&&t!=="serve"&&this.swipeState.active&&(this._clearSwipeVisuals(),this.swipeState.active=!1,this.rightPointerId=null))}_createJoystickUI(){this.uiLayer=document.createElement("div"),this.uiLayer.id="input-overlay-layer",Object.assign(this.uiLayer.style,{position:"fixed",inset:"0",pointerEvents:"none",zIndex:"20",overflow:"hidden",touchAction:"none"}),this.baseEl=document.createElement("div");const t=this.maxRadius*2;Object.assign(this.baseEl.style,{position:"absolute",left:"0px",top:"0px",width:`${t}px`,height:`${t}px`,borderRadius:"50%",background:"rgba(15, 23, 42, 0.28)",border:"2px solid rgba(248, 250, 252, 0.36)",boxShadow:"0 4px 20px rgba(0, 0, 0, 0.25), inset 0 0 12px rgba(255, 255, 255, 0.08)",backdropFilter:"blur(4px)",webkitBackdropFilter:"blur(4px)",transform:"translate3d(-999px, -999px, 0)",opacity:"0",transition:"opacity 140ms ease-out",willChange:"transform, opacity"}),this.knobEl=document.createElement("div");const e=46;Object.assign(this.knobEl.style,{position:"absolute",left:"50%",top:"50%",width:`${e}px`,height:`${e}px`,marginLeft:`${-e/2}px`,marginTop:`${-e/2}px`,borderRadius:"50%",background:"radial-gradient(circle at 35% 35%, rgba(255,255,255,0.88), rgba(203,213,225,0.58))",border:"1.5px solid rgba(255, 255, 255, 0.72)",boxShadow:"0 4px 12px rgba(0, 0, 0, 0.35)",transform:"translate3d(0px, 0px, 0)",willChange:"transform"}),this.baseEl.appendChild(this.knobEl),this.uiLayer.appendChild(this.baseEl),document.body.appendChild(this.uiLayer),this._positionIdleHint()}_createSwipeGuideUI(){const t="http://www.w3.org/2000/svg";this.swipeSvg=document.createElementNS(t,"svg"),Object.assign(this.swipeSvg.style,{position:"absolute",inset:"0",width:"100%",height:"100%",display:"none",overflow:"visible"}),this.swipeOriginCircle=document.createElementNS(t,"circle"),this.swipeOriginCircle.setAttribute("r","16"),this.swipeOriginCircle.setAttribute("fill","rgba(255, 255, 255, 0.14)"),this.swipeOriginCircle.setAttribute("stroke","rgba(255, 255, 255, 0.7)"),this.swipeOriginCircle.setAttribute("stroke-width","2"),this.swipeLine=document.createElementNS(t,"line"),this.swipeLine.setAttribute("stroke","#38bdf8"),this.swipeLine.setAttribute("stroke-width","5"),this.swipeLine.setAttribute("stroke-linecap","round"),this.swipeArrowHead=document.createElementNS(t,"polygon"),this.swipeArrowHead.setAttribute("fill","#38bdf8"),this.swipeArcPath=document.createElementNS(t,"path"),this.swipeArcPath.setAttribute("fill","none"),this.swipeArcPath.setAttribute("stroke","rgba(255, 255, 255, 0.45)"),this.swipeArcPath.setAttribute("stroke-width","2"),this.swipeArcPath.setAttribute("stroke-dasharray","5 5"),this.swipeSvg.appendChild(this.swipeArcPath),this.swipeSvg.appendChild(this.swipeLine),this.swipeSvg.appendChild(this.swipeArrowHead),this.swipeSvg.appendChild(this.swipeOriginCircle),this.uiLayer.appendChild(this.swipeSvg),this.swipeBadge=document.createElement("div"),Object.assign(this.swipeBadge.style,{position:"absolute",left:"0px",top:"0px",display:"none",padding:"7px 11px",borderRadius:"10px",background:"rgba(11, 15, 23, 0.86)",border:"1.5px solid rgba(56, 189, 248, 0.85)",boxShadow:"0 6px 20px rgba(0, 0, 0, 0.45)",color:"#f8fafc",fontSize:"12px",fontWeight:"700",lineHeight:"1.35",whiteSpace:"nowrap",transform:"translate(-50%, -100%)",willChange:"transform"}),this.swipeBadgeLabel=document.createElement("div"),this.swipeBadgeSub=document.createElement("div"),Object.assign(this.swipeBadgeSub.style,{fontSize:"11px",fontWeight:"500",color:"#cbd5e1",marginTop:"2px"}),this.swipeGaugeTrack=document.createElement("div"),Object.assign(this.swipeGaugeTrack.style,{marginTop:"5px",width:"132px",height:"5px",borderRadius:"999px",background:"rgba(148, 163, 184, 0.28)",overflow:"hidden"}),this.swipeGaugeFill=document.createElement("div"),Object.assign(this.swipeGaugeFill.style,{width:"0%",height:"100%",borderRadius:"999px",background:"#38bdf8"}),this.swipeGaugeTrack.appendChild(this.swipeGaugeFill),this.swipeBadge.appendChild(this.swipeBadgeLabel),this.swipeBadge.appendChild(this.swipeBadgeSub),this.swipeBadge.appendChild(this.swipeGaugeTrack),this.uiLayer.appendChild(this.swipeBadge),this.tossPromptEl=document.createElement("div"),Object.assign(this.tossPromptEl.style,{position:"absolute",right:"24px",bottom:"26px",display:"none",padding:"10px 14px",borderRadius:"12px",background:"rgba(245, 158, 11, 0.18)",border:"1.5px solid rgba(251, 191, 36, 0.72)",color:"#fef3c7",fontSize:"12px",fontWeight:"700",letterSpacing:"0.03em",textAlign:"center",backdropFilter:"blur(6px)",webkitBackdropFilter:"blur(6px)",boxShadow:"0 4px 18px rgba(0, 0, 0, 0.35)"}),this.tossPromptEl.innerHTML='▲ 右半面を上スワイプでトス<br><span style="font-size:10px;font-weight:500;color:#fde68a;">小/速=クイック ・ 大/長=ハイロブ ・ 左右=コース (PC:右ドラッグ)</span>',this.uiLayer.appendChild(this.tossPromptEl)}spawnTapRipple(t,e,n="#38bdf8"){const i=document.createElement("div");Object.assign(i.style,{position:"absolute",left:`${t}px`,top:`${e}px`,width:"28px",height:"28px",marginLeft:"-14px",marginTop:"-14px",borderRadius:"50%",border:`2.5px solid ${n}`,background:"rgba(56, 189, 248, 0.18)",boxShadow:`0 0 18px ${n}`,transform:"scale(0.6)",opacity:"0.95",transition:"transform 260ms cubic-bezier(0.16, 1, 0.3, 1), opacity 260ms ease-out",pointerEvents:"none"}),this.uiLayer.appendChild(i),requestAnimationFrame(()=>{i.style.transform="scale(3.1)",i.style.opacity="0"}),setTimeout(()=>{i.parentNode&&i.parentNode.removeChild(i)},280)}setTossPromptVisible(t){this.tossPromptEl.style.display=t?"block":"none"}_positionIdleHint(){if(!("ontouchstart"in window||navigator.maxTouchPoints>0)){this.baseEl.style.opacity="0";return}const e=Math.max(this.maxRadius+28,window.innerWidth*.14),n=window.innerHeight-(this.maxRadius+32);this._setBaseTransform(e,n),this._setKnobTransform(0,0),this.baseEl.style.opacity="0.26"}_setBaseTransform(t,e){const n=t-this.maxRadius,i=e-this.maxRadius;this.baseEl.style.transform=`translate3d(${n}px, ${i}px, 0)`}_setKnobTransform(t,e){this.knobEl.style.transform=`translate3d(${t}px, ${e}px, 0)`}_bindEvents(){this._onPointerDown=this._handlePointerDown.bind(this),this._onPointerMove=this._handlePointerMove.bind(this),this._onPointerUp=this._handlePointerUp.bind(this),this._onKeyDown=this._handleKeyDown.bind(this),this._onKeyUp=this._handleKeyUp.bind(this),this._onBlur=this._handleResetAll.bind(this),this._onResize=()=>{this.leftPointerId===null&&this._positionIdleHint()},this.target.addEventListener("pointerdown",this._onPointerDown,{passive:!1}),window.addEventListener("pointermove",this._onPointerMove,{passive:!1}),window.addEventListener("pointerup",this._onPointerUp,{passive:!1}),window.addEventListener("pointercancel",this._onPointerUp,{passive:!1}),window.addEventListener("keydown",this._onKeyDown),window.addEventListener("keyup",this._onKeyUp),window.addEventListener("blur",this._onBlur),window.addEventListener("resize",this._onResize,{passive:!0})}_handlePointerDown(t){const e=window.innerWidth,n=window.innerHeight,i=e*.5,r=t.pointerType==="mouse"&&t.button===2,a=t.pointerType==="mouse"&&t.button===0;if(this.gestureMode==="receive_tap"&&!(t.clientX<e*.24&&t.clientY>n*.52)&&(t.pointerType!=="mouse"||a||r)){t.preventDefault(),this.spawnTapRipple(t.clientX,t.clientY,"#38bdf8"),this.onReceiveTap&&this.onReceiveTap({clientX:t.clientX,clientY:t.clientY,normX:t.clientX/Math.max(e,1)*2-1,normY:-(t.clientY/Math.max(n,1)*2-1),timestamp:performance.now()});return}if(this.gestureMode==="serve"&&(t.pointerType!=="mouse"||a||r)){if(this.rightPointerId!==null)return;t.preventDefault(),this._beginRightSwipe(t,"serve");return}if(r){if(this.rightPointerId!==null)return;t.preventDefault(),this._beginRightSwipe(t,this.gestureMode==="serve"?"serve":"toss");return}if(!(t.pointerType==="mouse"&&!a)){if(t.clientX<i){if(this.leftPointerId!==null)return;t.preventDefault(),this.leftPointerId=t.pointerId;const o=this.maxRadius+10,l=Math.min(Math.max(t.clientX,o),i-16),c=Math.min(Math.max(t.clientY,o),n-o);this.stickOrigin.x=l,this.stickOrigin.y=c,this.stickVector.x=0,this.stickVector.z=0,this._setBaseTransform(l,c),this._setKnobTransform(0,0),this.baseEl.style.opacity="0.92";return}this.rightPointerId===null&&(t.preventDefault(),this._beginRightSwipe(t,"toss"))}}_beginRightSwipe(t,e){this.rightPointerId=t.pointerId,this.swipeState.active=!0,this.swipeState.modeAtStart=e,this.swipeState.startX=t.clientX,this.swipeState.startY=t.clientY,this.swipeState.currX=t.clientX,this.swipeState.currY=t.clientY,this.swipeState.startTime=performance.now(),this._updateSwipeVisuals(null)}_handlePointerMove(t){if(t.pointerId===this.leftPointerId){t.preventDefault();let e=t.clientX-this.stickOrigin.x,n=t.clientY-this.stickOrigin.y;const i=Math.hypot(e,n),r=this.maxRadius*1.25;if(i>r){const c=i-r,h=e/i,u=n/i,d=window.innerWidth*.5,p=this.maxRadius+10;this.stickOrigin.x=Math.min(Math.max(this.stickOrigin.x+h*c,p),d-16),this.stickOrigin.y=Math.min(Math.max(this.stickOrigin.y+u*c,p),window.innerHeight-p),this._setBaseTransform(this.stickOrigin.x,this.stickOrigin.y),e=t.clientX-this.stickOrigin.x,n=t.clientY-this.stickOrigin.y}const a=Math.min(Math.hypot(e,n),this.maxRadius),o=Math.atan2(n,e);this._setKnobTransform(Math.cos(o)*a,Math.sin(o)*a);const l=a/this.maxRadius;if(l<this.deadzone)this.stickVector.x=0,this.stickVector.z=0;else{const c=(l-this.deadzone)/(1-this.deadzone);this.stickVector.x=Math.cos(o)*c,this.stickVector.z=Math.sin(o)*c}return}if(t.pointerId===this.rightPointerId&&this.swipeState.active){t.preventDefault(),this.swipeState.currX=t.clientX,this.swipeState.currY=t.clientY;const e=this.swipeState.modeAtStart==="serve",n=e?this._evaluateServeSwipe():this._evaluateTossSwipe();this._updateSwipeVisuals(n),!e&&this.onTossSwipePreview&&this.onTossSwipePreview(n)}}_handlePointerUp(t){if(t.pointerId===this.leftPointerId){this.leftPointerId=null,this.stickVector.x=0,this.stickVector.z=0,this._setKnobTransform(0,0),this._positionIdleHint();return}if(t.pointerId===this.rightPointerId)if(this.swipeState.active){this.swipeState.currX=t.clientX,this.swipeState.currY=t.clientY;const e=this.swipeState.modeAtStart==="serve",n=Math.hypot(this.swipeState.currX-this.swipeState.startX,this.swipeState.currY-this.swipeState.startY),i=e?this._evaluateServeSwipe():this._evaluateTossSwipe();this._clearSwipeVisuals(),this.swipeState.active=!1,this.rightPointerId=null,e?i&&this.onServeSwipe?this.onServeSwipe(i):n<22&&this.onServeTap&&(this.spawnTapRipple(t.clientX,t.clientY,"#fde047"),this.onServeTap()):(this.onTossSwipePreview&&this.onTossSwipePreview(null),i&&this.onTossSwipe&&this.onTossSwipe(i))}else this.rightPointerId=null}_evaluateServeSwipe(){const t=this.swipeState.currX-this.swipeState.startX,n=-(this.swipeState.currY-this.swipeState.startY);if(n<this.swipeState.minUpDist)return null;const i=Math.max(performance.now()-this.swipeState.startTime,35),r=n/i,a=Math.max(36,window.innerHeight*.08),o=Math.max(150,window.innerHeight*.34),l=Math.min(Math.max((n-a)/(o-a),0),1),c=Math.min(Math.max((r-.25)/1.35,0),1),h=Math.min(Math.max(.5+(l*.6+c*.4)*.5,.5),1),u=Math.min(Math.max(window.innerWidth*.18,100),185),d=Math.min(Math.max(t/u,-1),1),p=d<-.28?"LEFT":d>.28?"RIGHT":"CENTER",m=h>=.86?"MAX HORSE SERVE":h>=.68?"DRIVE SERVE":"CONTROL SERVE";return{kind:"serve",aimX:d,powerRatio:h,courseLabel:p,typeLabel:m,heightRatio:(h-.5)/.5,upDist:n,speedPxPerMs:r}}_evaluateTossSwipe(){const t=this.swipeState.currX-this.swipeState.startX,n=-(this.swipeState.currY-this.swipeState.startY);if(n<this.swipeState.minUpDist)return null;const i=Math.max(performance.now()-this.swipeState.startTime,40),r=n/i,a=Math.max(38,window.innerHeight*.08),o=Math.max(155,window.innerHeight*.36),l=Math.min(Math.max((n-a)/(o-a),0),1),c=Math.min(Math.max(1-(r-.28)/1.15,0),1),h=l*.74+c*.26,u=Math.min(Math.max((h-.06)/.86,0),1),d=Hn.QUICK_TIME+(Hn.LOB_TIME-Hn.QUICK_TIME)*u,p=Hn.QUICK_PEAK_Y+(Hn.LOB_PEAK_Y-Hn.QUICK_PEAK_Y)*u,m=Math.min(Math.max(window.innerWidth*.16,95),165),g=Math.min(Math.max(t/m,-1),1)*Hn.TARGET_X_MAX,f=.76+u*.2,y=u<.33?"QUICK TOSS":u>.67?"HIGH LOB":"MID TOSS",v=g<-.65?"LEFT":g>.65?"RIGHT":"CENTER";return{kind:"toss",flightTime:d,peakY:p,heightRatio:u,targetX:g,targetZ:f,typeLabel:y,courseLabel:v,upDist:n,speedPxPerMs:r}}_updateSwipeVisuals(t){const e=this.swipeState.startX,n=this.swipeState.startY,i=this.swipeState.currX,r=this.swipeState.currY;this.swipeSvg.style.display="block",this.swipeOriginCircle.setAttribute("cx",`${e}`),this.swipeOriginCircle.setAttribute("cy",`${n}`);const a=i-e,o=r-n;if(Math.hypot(a,o)<10){this.swipeLine.style.display="none",this.swipeArrowHead.style.display="none",this.swipeArcPath.style.display="none",this.swipeBadge.style.display="none";return}const c=(t==null?void 0:t.kind)==="serve";let h="#94a3b8";t&&(c?h=t.powerRatio>=.86?"#f43f5e":t.powerRatio>=.68?"#fde047":"#38bdf8":t.heightRatio<.33?h="#22d3ee":t.heightRatio>.67?h="#fb923c":h="#fbbf24"),this.swipeLine.style.display="block",this.swipeArrowHead.style.display="block",this.swipeLine.setAttribute("x1",`${e}`),this.swipeLine.setAttribute("y1",`${n}`),this.swipeLine.setAttribute("x2",`${i}`),this.swipeLine.setAttribute("y2",`${r}`),this.swipeLine.setAttribute("stroke",h);const u=Math.atan2(o,a),d=16,p=9,m=i+Math.cos(u)*4,_=r+Math.sin(u)*4,g=i-Math.cos(u)*d+Math.cos(u+Math.PI/2)*p,f=r-Math.sin(u)*d+Math.sin(u+Math.PI/2)*p,y=i-Math.cos(u)*d+Math.cos(u-Math.PI/2)*p,v=r-Math.sin(u)*d+Math.sin(u-Math.PI/2)*p;if(this.swipeArrowHead.setAttribute("points",`${m},${_} ${g},${f} ${y},${v}`),this.swipeArrowHead.setAttribute("fill",h),t){const x=(e+i)*.5,w=c?18+t.heightRatio*42:26+t.heightRatio*88,E=Math.min(n,r)-w;this.swipeArcPath.style.display="block",this.swipeArcPath.setAttribute("d",`M ${e} ${n} Q ${x} ${E} ${i} ${r}`),this.swipeArcPath.setAttribute("stroke",h);const R=Math.min(Math.max(i,92),window.innerWidth-92),C=Math.max(r-22,68);if(this.swipeBadge.style.display="block",this.swipeBadge.style.left=`${R}px`,this.swipeBadge.style.top=`${C}px`,this.swipeBadge.style.borderColor=h,this.swipeBadgeLabel.style.color=h,c){const T=Math.round(t.powerRatio*100);this.swipeBadgeLabel.textContent=`${t.typeLabel}  (${T}%)`,this.swipeBadgeSub.textContent=`コース: ${t.courseLabel} / 上に離してキック！`,this.swipeGaugeFill.style.width=`${T}%`}else{const T=t.targetX>=0?"+":"";this.swipeBadgeLabel.textContent=`${t.typeLabel}  (${t.flightTime.toFixed(2)}s)`,this.swipeBadgeSub.textContent=`コース: ${t.courseLabel} (${T}${t.targetX.toFixed(1)}m) / 最高約${t.peakY.toFixed(1)}m`,this.swipeGaugeFill.style.width=`${Math.round(14+t.heightRatio*86)}%`}this.swipeGaugeFill.style.background=h}else this.swipeArcPath.style.display="none",this.swipeBadge.style.display="none"}_clearSwipeVisuals(){this.swipeSvg.style.display="none",this.swipeBadge.style.display="none"}_handleKeyDown(t){const e=t.code;(e==="KeyW"||e==="KeyA"||e==="KeyS"||e==="KeyD"||e==="ArrowUp"||e==="ArrowDown"||e==="ArrowLeft"||e==="ArrowRight")&&this.keys.add(e)}_handleKeyUp(t){this.keys.delete(t.code)}_handleResetAll(){this.keys.clear(),this.leftPointerId=null,this.rightPointerId=null,this.swipeState.active=!1,this._clearSwipeVisuals(),this.stickVector.x=0,this.stickVector.z=0,this._setKnobTransform(0,0),this._positionIdleHint()}getMoveVector(){if(this.leftPointerId!==null){const i=Math.hypot(this.stickVector.x,this.stickVector.z);return{x:this.stickVector.x,z:this.stickVector.z,magnitude:Math.min(i,1)}}let t=0,e=0;(this.keys.has("KeyA")||this.keys.has("ArrowLeft"))&&(t-=1),(this.keys.has("KeyD")||this.keys.has("ArrowRight"))&&(t+=1),(this.keys.has("KeyW")||this.keys.has("ArrowUp"))&&(e-=1),(this.keys.has("KeyS")||this.keys.has("ArrowDown"))&&(e+=1);const n=Math.hypot(t,e);return n>0?{x:t/n,z:e/n,magnitude:1}:{x:0,z:0,magnitude:0}}dispose(){this.target.removeEventListener("pointerdown",this._onPointerDown),window.removeEventListener("pointermove",this._onPointerMove),window.removeEventListener("pointerup",this._onPointerUp),window.removeEventListener("pointercancel",this._onPointerUp),window.removeEventListener("keydown",this._onKeyDown),window.removeEventListener("keyup",this._onKeyUp),window.removeEventListener("blur",this._onBlur),window.removeEventListener("resize",this._onResize),this.uiLayer&&this.uiLayer.parentNode&&this.uiLayer.parentNode.removeChild(this.uiLayer)}}class te{constructor(t={}){this.options={jerseyColor:1920728,jerseyTrimColor:16317180,shortsColor:988970,skinColor:14197372,hairColor:1973016,sockColor:15857145,shoeColor:16317180,shoeAccentColor:15680580,...t},this.root=new ce,this.root.name="AthleteModelRoot",this._glbModel=null,this._mixer=null,this._actions=new Map,this._currentGlbAction=null,this.baseHipHeight=.91,this.currentState=Mt.IDLE,this._lastUpdateMs=performance.now(),this._blendInitialized=!1,this.bones={},this._proxyRoot=new ce,this._proxyRoot.name="ProceduralAthleteProxy",this.root.add(this._proxyRoot),this._buildProxyRig(),this._applyPoseImmediate(this._computePose(Mt.IDLE,0))}getJumpElevation(){return this.bones.hips?Math.max(0,this.bones.hips.position.y-this.baseHipHeight):0}attachGLB(t){if(this._glbModel&&this.root.remove(this._glbModel),this._proxyRoot.visible=!1,this._glbModel=t.scene,this._glbModel.traverse(e=>{e.isMesh&&(e.castShadow=!0,e.receiveShadow=!0)}),this.root.add(this._glbModel),this._mixer=new E0(this._glbModel),this._actions.clear(),Array.isArray(t.animations))for(const e of t.animations)this._actions.set(e.name,this._mixer.clipAction(e));this._currentGlbAction=null}setAnimation(t,e=0){const n=performance.now(),i=Math.min(Math.max((n-this._lastUpdateMs)*.001,.001),.05);this._lastUpdateMs=n;const r=t===Mt.IDLE||t===Mt.RUN,a=r?(e%1+1)%1:H.clamp(e,0,1),o=t!==this.currentState;if(this.currentState=t,this._mixer&&this._actions.size>0){this._updateGLBAnimation(t,a);return}o&&this.bones.hips&&(this.bones.hips.rotation.x=te._wrapAngle(this.bones.hips.rotation.x),this.bones.hips.rotation.y=te._wrapAngle(this.bones.hips.rotation.y),this.bones.hips.rotation.z=te._wrapAngle(this.bones.hips.rotation.z));const l=this._computePose(t,a);if(!this._blendInitialized){this._applyPoseImmediate(l),this._blendInitialized=!0;return}const u=1-Math.exp(-(!r?38:18)*i),d=t===Mt.ROLLING||t===Mt.SCISSORS||t===Mt.SERVE||t===Mt.BLOCK;this._lerpPose(l,u,d)}_updateGLBAnimation(t,e){const n=this._actions.get(t)||this._actions.get(Mt.IDLE);if(!n)return;this._currentGlbAction!==n&&(this._currentGlbAction&&this._currentGlbAction.fadeOut(.1),n.reset().fadeIn(.1).play(),this._currentGlbAction=n);const i=n.getClip().duration||1;n.time=e*i,this._mixer.update(0)}_buildProxyRig(){const t=this.options,e={jersey:new ie({color:t.jerseyColor,roughness:.68,metalness:.04}),trim:new ie({color:t.jerseyTrimColor,roughness:.55,metalness:.04}),shorts:new ie({color:t.shortsColor,roughness:.72,metalness:.04}),skin:new ie({color:t.skinColor,roughness:.62,metalness:.02}),hair:new ie({color:t.hairColor,roughness:.78,metalness:.05}),sock:new ie({color:t.sockColor,roughness:.8,metalness:.02}),shoe:new ie({color:t.shoeColor,roughness:.45,metalness:.06}),shoeAccent:new ie({color:t.shoeAccentColor,roughness:.42,metalness:.08}),sole:new ie({color:10249768,roughness:.75,metalness:.02})},n=(y,v,x=[0,0,0],w=[1,1,1])=>{const E=new ft(y,v);return E.position.set(x[0],x[1],x[2]),E.scale.set(w[0],w[1],w[2]),E.castShadow=!0,E.receiveShadow=!0,E},i=new ce;i.name="Hips",i.rotation.order="YXZ",i.position.set(0,this.baseHipHeight,0),this._proxyRoot.add(i),i.add(n(new Se(.145,.155,.16,16),e.shorts,[0,.02,0],[1.08,1,.74])),i.add(n(new Se(.142,.146,.032,16),e.trim,[0,.095,0],[1.08,1,.74]));const r=new ce;r.name="Spine",r.position.set(0,.09,0),i.add(r),r.add(n(new Se(.15,.135,.21,16),e.jersey,[0,.11,0],[1.06,1,.72]));const a=new ce;a.name="Chest",a.position.set(0,.21,0),r.add(a),a.add(n(new Se(.185,.148,.26,16),e.jersey,[0,.13,0],[1.1,1,.68])),a.add(n(new Se(.183,.172,.045,16),e.trim,[0,.19,0],[1.11,1,.7])),a.add(n(new se(.13,.14,.015),e.trim,[0,.14,-.118])),a.add(n(new tn(.175,16,12),e.jersey,[0,.24,0],[1.14,.36,.68]));const o=n(new lo(.068,.014,8,16),e.trim,[0,.265,.01]);o.rotation.x=Math.PI*.5+.15,a.add(o);const l=new ce;l.name="Neck",l.position.set(0,.26,.008),a.add(l),l.add(n(new Se(.048,.056,.095,12),e.skin,[0,.042,0]));const c=new ce;c.name="Head",c.position.set(0,.085,.005),l.add(c),c.add(n(new tn(.105,18,16),e.skin,[0,.1,0],[.82,1.04,.94])),c.add(n(new Se(.068,.045,.075,12),e.skin,[0,.032,.024],[.95,1,.9]));const h=n(new oo(.014,.034,8),e.skin,[0,.085,.098]);h.rotation.x=Math.PI*.35,c.add(h);const u=n(new tn(.109,16,14,0,Math.PI*2,0,Math.PI*.58),e.hair,[0,.112,-.008],[.85,1.02,.98]);u.rotation.x=-.22,c.add(u),c.add(n(new tn(.095,14,12),e.hair,[0,.082,-.035],[.86,.88,.78]));const d=(y,v)=>{const x=new ce;x.name=`Shoulder${v}`,x.position.set(y*.215,.215,0),a.add(x),x.add(n(new tn(.062,12,10),e.jersey,[0,0,0],[.92,1,.95])),x.add(n(new Se(.056,.049,.13,12),e.jersey,[0,-.065,0])),x.add(n(new Se(.05,.049,.018,12),e.trim,[0,-.125,0])),x.add(n(new Se(.044,.038,.18,12),e.skin,[0,-.2,0]));const w=new ce;return w.name=`Elbow${v}`,w.position.set(0,-.29,0),x.add(w),w.add(n(new tn(.037,10,10),e.skin)),w.add(n(new Se(.038,.028,.255,12),e.skin,[0,-.13,0])),w.add(n(new tn(.034,10,10),e.skin,[0,-.285,.008],[.72,1.35,.95])),{shoulder:x,elbow:w}},p=d(1,"L"),m=d(-1,"R"),_=(y,v)=>{const x=new ce;x.name=`Hip${v}`,x.position.set(y*.102,0,0),i.add(x),x.add(n(new Se(.088,.076,.2,14),e.shorts,[0,-.095,0],[.98,1,1.02])),x.add(n(new Se(.068,.052,.25,14),e.skin,[0,-.295,0]));const w=new ce;w.name=`Knee${v}`,w.position.set(0,-.42,0),x.add(w),w.add(n(new tn(.051,12,10),e.skin)),w.add(n(new Se(.054,.047,.21,14),e.skin,[0,-.105,-.005])),w.add(n(new Se(.047,.036,.2,12),e.sock,[0,-.305,0]));const E=new ce;return E.name=`Ankle${v}`,E.position.set(0,-.405,0),w.add(E),E.add(n(new se(.094,.062,.245),e.shoe,[0,-.036,.058])),E.add(n(new tn(.047,12,10),e.shoe,[0,-.042,.175],[1,.62,1.05])),E.add(n(new se(.098,.022,.12),e.shoeAccent,[0,-.036,.045])),E.add(n(new se(.098,.018,.265),e.sole,[0,-.076,.062])),{hip:x,knee:w,ankle:E}},g=_(1,"L"),f=_(-1,"R");this.bones={hips:i,spine:r,chest:a,neck:l,head:c,shoulderL:p.shoulder,elbowL:p.elbow,shoulderR:m.shoulder,elbowR:m.elbow,hipL:g.hip,kneeL:g.knee,ankleL:g.ankle,hipR:f.hip,kneeR:f.knee,ankleR:f.ankle}}_computePose(t,e){switch(t){case Mt.RUN:return this._computeRunPose(e*Math.PI*2);case Mt.RECEIVE:return this._computeReceivePose(e);case Mt.TOSS:return this._computeTossPose(e);case Mt.SERVE_THROW:return this._computeServeThrowPose(e);case Mt.TAP:return this._computeTapPose(e);case Mt.SCISSORS:return this._computeScissorsPose(e);case Mt.ROLLING:return this._computeRollingPose(e);case Mt.BLOCK:return this._computeBlockPose(e);case Mt.SERVE:return this._computeServePose(e);case Mt.IDLE:default:return this._computeIdlePose(e*Math.PI*2)}}_computeIdlePose(t){const e=Math.sin(t),n=Math.sin(t*.5),i=.26+e*.025,r=-i*.52,a=-i*.48;return{hipsPos:[n*.008,.892-e*.008,0],hipsRot:[0,n*.03,0],spineRot:[.11+e*.015,0,0],chestRot:[.02+e*.02,-n*.03,0],neckRot:[-.08,0,0],headRot:[-.03,0,0],shoulderL:[-.18+e*.025,.08,.16+e*.02],elbowL:[-.62-e*.03,0,0],shoulderR:[-.18+e*.025,-.08,-.16-e*.02],elbowR:[-.62-e*.03,0,0],hipL:[r,.06,.05],kneeL:[i,0,0],ankleL:[a,0,-.04],hipR:[r,-.06,-.05],kneeR:[i,0,0],ankleR:[a,0,.04]}}_computeRunPose(t){const e=t,n=t+Math.PI,i=u=>{const d=Math.sin(u),p=-.7*d-.12,m=Math.max(0,Math.cos(u-.18)),_=.22+.42*(.5+.5*Math.cos(u-.25))+.72*m*m,g=-.28*d-.1*Math.cos(u);return{hipX:p,kneeX:_,ankleX:g}},r=i(e),a=i(n),o=Math.sin(n),l=Math.sin(e),c=Math.cos(2*t),h=Math.sin(t);return{hipsPos:[h*.022,.865-.052*c,0],hipsRot:[0,-.14*h,.055*h],spineRot:[.22+.028*c,0,-.03*h],chestRot:[.04,.26*h,-.025*h],neckRot:[-.15,-.08*h,0],headRot:[-.06,-.06*h,0],shoulderL:[-.76*o+.08,-.14*Math.max(0,o),.14-.04*o],elbowL:[-1.42-.26*o,0,0],shoulderR:[-.76*l+.08,.14*Math.max(0,l),-.14+.04*l],elbowR:[-1.42-.26*l,0,0],hipL:[r.hipX,.02,.025],kneeL:[r.kneeX,0,0],ankleL:[r.ankleX,0,0],hipR:[a.hipX,-.02,-.025],kneeR:[a.kneeX,0,0],ankleR:[a.ankleX,0,0]}}_computeReceivePose(t){const e=te._bell(t,0,.16,.34),n=te._bell(t,.14,.4,.94),i=te._bell(t,.34,.56,.95);return{hipsPos:[.04*n,.87-.11*e+.13*n,.04*n],hipsRot:[-.12*n,-.18*n,-.1*n],spineRot:[.14-.26*n,.1*n,-.08*n],chestRot:[-.04-.14*n,.12*n,-.06*n],neckRot:[-.16-.24*n-.12*i,0,0],headRot:[-.1-.24*n-.14*i,0,0],shoulderL:[-.3-.36*n,.16,.24+.55*n],elbowL:[-.75-.25*n,0,0],shoulderR:[-.28+.22*n,-.14,-.24-.52*n],elbowR:[-.72-.22*n,0,0],hipL:[-.28-.35*e+.18*n,.08,.06],kneeL:[.42+.52*e-.3*n,0,0],ankleL:[-.18-.18*e+.24*n,0,-.04],hipR:[.16*e-1.48*n,-.56*n,-.24*n],kneeR:[.35+.55*e+.36*n,0,0],ankleR:[-.1+.42*n,.12*n,-.26*n]}}_computeTossPose(t){const e=te._bell(t,0,.16,.34),n=te._bell(t,.14,.44,.92),i=te._bell(t,.34,.56,.96);return{hipsPos:[.06*n,.87-.09*e+.09*n,.02*n],hipsRot:[-.14*n,-.18*n,-.14*n],spineRot:[.14*e-.16*n,.12*n,-.1*n],chestRot:[.05*e-.1*n,.14*n,-.06*n],neckRot:[-.08-.24*n-.1*i,-.06*n,0],headRot:[-.06-.22*n-.12*i,-.05*n,0],shoulderL:[-.2-.22*n,.14,.24+.68*n],elbowL:[-.55-.2*n,0,0],shoulderR:[-.2+.18*n,-.14,-.24-.58*n],elbowR:[-.52-.18*n,0,0],hipL:[-.26-.28*e+.16*n,.08,.06],kneeL:[.38+.44*e-.26*n,0,0],ankleL:[-.14-.14*e+.18*n,0,-.04],hipR:[-.14*e-1.64*n,-1.32*n,-.18*n],kneeR:[.3+.32*e+1.32*n,0,0],ankleR:[-.08+.06*n,.28*n,-.58*n]}}_computeServeThrowPose(t){const e=te._bell(t,0,.22,.48),n=te._bell(t,.2,.52,.96);return{hipsPos:[0,.89-.1*e+.05*n,.04*n],hipsRot:[.08*e-.06*n,-.08*n,0],spineRot:[.38*e-.14*n,.08*n,0],chestRot:[.22*e-.1*n,.1*n,0],neckRot:[-.28*e-.22*n,0,0],headRot:[-.24*e-.18*n,0,0],shoulderL:[.16*e-.58*n,.1,.18+.16*n],elbowL:[-.52-.22*n,0,0],shoulderR:[.34*e-1.68*n,-.08,-.14-.1*n],elbowR:[-.45*e-.28*n,0,0],hipL:[-.24-.34*e+.16*n,.06,.05],kneeL:[.34+.48*e-.26*n,0,0],ankleL:[-.14-.16*e+.12*n,0,-.04],hipR:[-.24-.34*e+.14*n,-.06,-.05],kneeR:[.34+.48*e-.24*n,0,0],ankleR:[-.14-.16*e+.12*n,0,.04]}}_computeTapPose(t){const e=te._bell(t,0,.08,.2),n=Math.sin(H.clamp((t-.08)/.68,0,1)*Math.PI),i=te._bell(t,.12,.32,.72),r=te._bell(t,.72,.84,1);return{hipsPos:[.03*i,.88-.12*e+.52*n-.08*r,.12*i],hipsRot:[-.28*i,-.22*i,-.12*i],spineRot:[.18*e-.26*i+.12*r,.12*i,-.08*i],chestRot:[.06-.18*i,.16*i,-.06*i],neckRot:[.12*i,-.1*i,0],headRot:[.08*i,-.06*i,0],shoulderL:[-.35-.85*n,.14,.24+.55*i],elbowL:[-.85-.25*n,0,0],shoulderR:[-.35+.55*i,-.14,-.24-.62*i],elbowR:[-.7-.2*n,0,0],hipL:[-.32*e-.42*n-.25*r,.06,.06],kneeL:[.55*e+1.15*n+.48*r,0,0],ankleL:[.35*n-.22*r,0,0],hipR:[-.25*e-1.92*i-.22*r,-.18*i,-.14*i],kneeR:[.42*e+.12*i+.42*r,0,0],ankleR:[.68*i-.18*r,0,-.1*i]}}_computeScissorsPose(t){const e=te._bell(t,0,.08,.16),n=H.clamp((t-.11)/.55,0,1),i=Math.sin(n*Math.PI),r=te._bell(t,.12,.24,.37),a=te._bell(t,.26,.38,.52),o=te._bell(t,.13,.37,.54),l=te._bell(t,.44,.64,.88),c=te._bell(t,.61,.76,.98);let h=0,u=0,d=0;if(t<.14){const _=t/.14,g=_*_*(3-2*_);h=Math.PI*g,u=.12*g}else if(t<.42){const _=(t-.14)/.28,g=_*_*(3-2*_);h=H.lerp(Math.PI,Math.PI*.5,g),u=H.lerp(.12,-1.36,g),d=0}else if(t<.56){const _=(t-.42)/.14,g=_*_*(3-2*_);h=H.lerp(Math.PI*.5,0,g),u=H.lerp(-1.36,0,g),d=H.lerp(0,Math.PI*.5,g)}else if(t<.72){const _=(t-.56)/.16,g=_*_*(3-2*_);h=H.lerp(0,-1.22,g),u=H.lerp(0,1.24,g),d=H.lerp(Math.PI*.5,.34,g)}else if(t<.86)h=-1.22,u=1.24,d=.34;else{const _=(t-.86)/.14,g=_*_*(3-2*_);h=H.lerp(-1.22,0,g),u=H.lerp(1.24,0,g),d=H.lerp(.34,0,g)}const p=.89-.2*e+1.12*i-.45*c,m=Math.max(l,c);return{hipsPos:[-.14*c,Math.max(.42,p),.08*o],hipsRot:[u,h,d],spineRot:[.26*e+.24*o+.2*c,.22*a,-.14*m],chestRot:[.18*o+.14*c,.32*a-.18*r,-.1*m],neckRot:[.28*o-.34*m,-.16*a,0],headRot:[.2*o-.26*m,-.1*a,0],shoulderL:[-.72*r+.45*a-1.48*m,.16,.4+.68*o-.2*m],elbowL:[-.6-.26*a-.24*c,0,0],shoulderR:[-.62*r+.55*a-1.56*m,-.16,-.4-.68*o+.18*m],elbowR:[-.58-.24*r-.34*c,0,0],hipL:[-.36*e-1.54*r+.52*a-1.16*m,.08,.16*o+.22*m],kneeL:[.72*e+.32*r+.46*a+1.38*m,0,0],ankleL:[.3*o+.24*m,0,0],hipR:[-.32*e+.28*r-1.72*a-1.28*m,-.18*a,-.16*a-.26*m],kneeR:[.64*e+.9*r+.06*a+1.48*m,0,0],ankleR:[.54*a+.24*m,0,-.1*a]}}_computeRollingPose(t){const e=te._bell(t,0,.08,.15),n=H.clamp((t-.11)/.55,0,1),i=Math.sin(n*Math.PI),r=te._bell(t,.13,.25,.36),a=te._bell(t,.24,.4,.54),o=te._bell(t,.46,.68,.88),l=te._bell(t,.61,.76,.98);let c=0,h=0,u=0;if(t<.14){const m=t/.14,_=m*m*(3-2*m);c=Math.PI*_,h=.1*_}else if(t<.42){const m=(t-.14)/.28,_=m*m*(3-2*m);c=H.lerp(Math.PI,Math.PI*2,_),h=-.1*r-.06*a,u=-Math.PI*.52*_}else if(t<.66){const m=(t-.42)/.24,_=m*m*(3-2*m);c=H.lerp(Math.PI*2,Math.PI*2.5,_),h=H.lerp(-.06,1.38,_),u=H.lerp(-Math.PI*.52,0,_)}else if(t<.86)c=Math.PI*2.5,h=1.38,u=0;else{const m=(t-.86)/.14,_=m*m*(3-2*m);c=H.lerp(Math.PI*2.5,Math.PI*2,_),h=H.lerp(1.38,0,_),u=0}const d=.89-.21*e+1.11*i-.44*l,p=Math.max(o,l);return{hipsPos:[.08*a+.14*l,Math.max(.43,d),.08*a],hipsRot:[h,c,u],spineRot:[.28*e+.18*r-.14*a+.18*l,-.16*a,.22*a],chestRot:[.14*r-.12*a+.12*l,-.18*a,.16*a],neckRot:[-.14*a-.42*p,0,.18*a],headRot:[-.1*a-.34*p,0,.12*a],shoulderL:[-.55*r-1.52*p,.16,.35+.92*a-.2*p],elbowL:[-.55-.35*r-.28*l,0,0],shoulderR:[-.45*r-1.52*p,-.16,-.35-.92*a+.2*p],elbowR:[-.55-.35*r-.28*l,0,0],hipL:[-.42*e-.95*r-.38*a+.28*p,.08,.18*a+.12*p],kneeL:[.82*e+1.25*r+.96*a+.42*p,0,0],ankleL:[.35*a+.32*p,0,0],hipR:[-.38*e+.34*r-.42*a-1.38*p,.14*a,-.18*r-1.52*a-.14*p],kneeR:[.78*e+1.08*r+.05*a+1.52*p,0,0],ankleR:[.58*a+.26*p,0,-.18*a]}}_computeServePose(t){let e=0;if(t<.28){const d=t/.28;e=d*d*(3-2*d)}else if(t<.58)e=1;else{const d=(t-.58)/.42;e=1-d*d*(3-2*d)}const n=1.4*e,i=-n;let r=0,a=0,o=.22*(1-e);if(t<.28){const d=t/.28,p=d*d*(3-2*d);r=-1.74*p,a=-.38*p,o=.22*(1-p)+.32*Math.sin(d*Math.PI)}else if(t<.52){const d=(t-.28)/.24,p=1-Math.pow(1-d,2.2);r=H.lerp(-1.74,-1.28,p),a=H.lerp(-.38,.56,p),o=.05}else{const d=H.clamp((t-.52)/.48,0,1),p=d*d*(3-2*d);r=H.lerp(-1.28,0,p),a=H.lerp(.56,0,p),o=H.lerp(.05,.22,p)}const l=.102,c=.08*e,h=l*(1-Math.cos(n)),u=.902+l*Math.sin(n)-.015*c;return{hipsPos:[h,u,.03*e],hipsRot:[0,0,i],spineRot:[.06*e,0,-.17*e],chestRot:[.04*e,0,-.08*e],neckRot:[-.05*e,0,.42*e],headRot:[-.04*e,0,.32*e],shoulderL:[-.22*e,0,.24+.42*e],elbowL:[-.35-.25*e,0,0],shoulderR:[-.35*e,0,-.24-1.15*e],elbowR:[-.45-.2*e,0,0],hipL:[-c*.5,0,n],kneeL:[c,0,0],ankleL:[-c*.5,0,0],hipR:[0,a,r],kneeR:[o,0,0],ankleR:[.86*e,0,0]}}_computeBlockPose(t){const e=te._bell(t,0,.08,.18),n=H.clamp((t-.1)/.74,0,1),i=Math.sin(n*Math.PI),r=te._bell(t,.14,.46,.82),a=te._bell(t,.8,.9,1);let o=0;if(t<.18){const l=H.clamp(t/.18,0,1);o=Math.PI*(l*l*(3-2*l))}else if(t<=.78)o=Math.PI;else{const l=H.clamp((t-.78)/.22,0,1);o=Math.PI*(1-l*l*(3-2*l))}return{hipsPos:[0,.89-.18*e+.82*i-.12*a,0],hipsRot:[.14*r,o,-.08*r],spineRot:[.24*e-.22*r+.14*a,0,0],chestRot:[-.14*r,0,0],neckRot:[.16*r,0,0],headRot:[.12*r,0,0],shoulderL:[.28*r-.22*e,.18*r,.06],elbowL:[-1.58*r-.55*(1-r),0,0],shoulderR:[.28*r-.22*e,-.18*r,-.06],elbowR:[-1.58*r-.55*(1-r),0,0],hipL:[-.38*e-.58*r-.3*a,.24*r,.32*r],kneeL:[.76*e+.62*r+.62*a,0,0],ankleL:[.35*r-.22*a,0,0],hipR:[-.38*e-1.68*r-.28*a,-.35*r,-.46*r],kneeR:[.76*e+.24*r+.58*a,0,0],ankleR:[.46*r-.2*a,0,-.16*r]}}static _bell(t,e,n,i){if(t<=e||t>=i)return 0;if(t<=n){const a=(t-e)/Math.max(n-e,1e-4);return a*a*(3-2*a)}const r=(i-t)/Math.max(i-n,1e-4);return r*r*(3-2*r)}static _wrapAngle(t){let e=(t+Math.PI)%(Math.PI*2);return e<0&&(e+=Math.PI*2),e-Math.PI}_applyPoseImmediate(t){const e=this.bones;e.hips.position.set(t.hipsPos[0],t.hipsPos[1],t.hipsPos[2]),e.hips.rotation.set(t.hipsRot[0],t.hipsRot[1],t.hipsRot[2]),e.spine.rotation.set(t.spineRot[0],t.spineRot[1],t.spineRot[2]),e.chest.rotation.set(t.chestRot[0],t.chestRot[1],t.chestRot[2]),e.neck.rotation.set(t.neckRot[0],t.neckRot[1],t.neckRot[2]),e.head.rotation.set(t.headRot[0],t.headRot[1],t.headRot[2]),e.shoulderL.rotation.set(t.shoulderL[0],t.shoulderL[1],t.shoulderL[2]),e.elbowL.rotation.set(t.elbowL[0],t.elbowL[1],t.elbowL[2]),e.shoulderR.rotation.set(t.shoulderR[0],t.shoulderR[1],t.shoulderR[2]),e.elbowR.rotation.set(t.elbowR[0],t.elbowR[1],t.elbowR[2]),e.hipL.rotation.set(t.hipL[0],t.hipL[1],t.hipL[2]),e.kneeL.rotation.set(t.kneeL[0],t.kneeL[1],t.kneeL[2]),e.ankleL.rotation.set(t.ankleL[0],t.ankleL[1],t.ankleL[2]),e.hipR.rotation.set(t.hipR[0],t.hipR[1],t.hipR[2]),e.kneeR.rotation.set(t.kneeR[0],t.kneeR[1],t.kneeR[2]),e.ankleR.rotation.set(t.ankleR[0],t.ankleR[1],t.ankleR[2])}_lerpPose(t,e,n=!1){const i=this.bones,r=(a,o)=>{a.x+=(o[0]-a.x)*e,a.y+=(o[1]-a.y)*e,a.z+=(o[2]-a.z)*e};r(i.hips.position,t.hipsPos),n?i.hips.rotation.set(t.hipsRot[0],t.hipsRot[1],t.hipsRot[2]):r(i.hips.rotation,t.hipsRot),r(i.spine.rotation,t.spineRot),r(i.chest.rotation,t.chestRot),r(i.neck.rotation,t.neckRot),r(i.head.rotation,t.headRot),r(i.shoulderL.rotation,t.shoulderL),r(i.elbowL.rotation,t.elbowL),r(i.shoulderR.rotation,t.shoulderR),r(i.elbowR.rotation,t.elbowR),r(i.hipL.rotation,t.hipL),r(i.kneeL.rotation,t.kneeL),r(i.ankleL.rotation,t.ankleL),r(i.hipR.rotation,t.hipR),r(i.kneeR.rotation,t.kneeR),r(i.ankleR.rotation,t.ankleR)}}const bc=Object.freeze({POW:65,JMP:65,SPD:65,FLX:65});function ti(s,t){if(typeof s=="number"&&Number.isFinite(s))return s;if(typeof s=="string"){const e=s.trim();if(e.startsWith("#")){const n=parseInt(e.slice(1),16);if(Number.isFinite(n))return n}}return t}function Pl(s={},t=bc){const e=s.FLX??(s.TEC!=null&&s.SRV!=null?Math.round((s.TEC+s.SRV)/2):s.TEC??s.SRV??t.FLX??65);return{POW:H.clamp(Number(s.POW??t.POW??65)||65,1,99),JMP:H.clamp(Number(s.JMP??t.JMP??65)||65,1,99),SPD:H.clamp(Number(s.SPD??t.SPD??65)||65,1,99),FLX:H.clamp(Number(e)||65,1,99)}}function Il(s={}){return{jerseyColor:ti(s.jerseyColor,1920728),jerseyTrimColor:ti(s.jerseyTrimColor,16317180),shortsColor:ti(s.shortsColor,988970),skinColor:ti(s.skinColor,14197372),hairColor:ti(s.hairColor,1973016),sockColor:ti(s.sockColor,15857145),shoeColor:ti(s.shoeColor,16317180),shoeAccentColor:ti(s.shoeAccentColor,15680580)}}class es{constructor(t){var e,n;this.id=t.id||"athlete",this.name=t.name||this.id.toUpperCase(),this.role=t.role||"tekong",this.teamSide=t.teamSide||"player",this.homePosition=new U(((e=t.homePosition)==null?void 0:e.x)??0,0,((n=t.homePosition)==null?void 0:n.z)??(this.teamSide==="player"?3.5:-3.5)),this.stats=Pl(t.stats||{},bc),this.appearance=Il(t.appearance),this.root=new ce,this.root.name=`Athlete_${this.id}`,this.model=new te(this.appearance),this.root.add(this.model.root),this.position=this.homePosition.clone(),this.velocity=new U,this.yaw=this.teamSide==="player"?Math.PI:0,this.animCycle=Math.random(),this.action=null,this._customJumpElev=0,this._syncTransform()}applyCharacterData(t){t&&(t.id&&(this.id=t.id),t.name&&(this.name=t.name),t.stats&&this.setStats(t.stats),t.appearance&&this.setAppearance(t.appearance))}setStats(t){this.stats=Pl(t||{},this.stats)}setAppearance(t){this.appearance=Il({...this.appearance,...t||{}}),this.model&&this.model.root&&this.root.remove(this.model.root),this.model=new te(this.appearance),this.root.add(this.model.root),this._syncTransform()}getMoveSpeed(){return 2.75+H.clamp(this.stats.SPD||65,30,100)/100*3.2}getAccelerationRate(){return 7.5+H.clamp(this.stats.SPD||65,30,100)/100*9.5}getJumpLiftBonus(){const t=H.clamp(this.stats.JMP||65,30,100);return H.clamp((t-58)/42*.34,-.08,.36)}getBlockPeakHeight(){return 2.22+H.clamp((this.stats.JMP||65)/100,.3,1)*.98}getQteWindowScale(){const e=1+(H.clamp(this.stats.FLX||Ue.FLX_BASE_STAT,30,99)-Ue.FLX_BASE_STAT)/34*.36;return H.clamp(e,Ue.MIN_WINDOW_SCALE,Ue.MAX_WINDOW_SCALE)}getReceiveReachBonus(){const t=H.clamp(this.stats.FLX||65,30,100);return H.clamp((t-60)/40*.28,-.14,.3)}getTossScatterRadius(){const t=H.clamp(this.stats.FLX||65,30,100);return H.clamp((1-t/100)*.6,.03,.44)}isAirborne(){return this.action?this.action.state===Mt.JUMP||this.action.state===Mt.BLOCK||this.action.state===Mt.SCISSORS||this.action.state===Mt.ROLLING:!1}getTotalJumpElevation(){const t=this.model?this.model.getJumpElevation():0,e=Math.max(t,this._customJumpElev),n=H.clamp(e/.85,0,1.25);return Math.max(0,e+this.getJumpLiftBonus()*n)}getAttackStrikeHeight(){return 1.35+this.getTotalJumpElevation()*2.55}setPosition(t,e){this.position.set(t,0,e),this.velocity.set(0,0,0),this.action=null,this._customJumpElev=0,this._syncTransform()}triggerAction(t,e=.55,n=0,i=0,r={}){const a=!!r.fromJump&&(t===Mt.SCISSORS||t===Mt.ROLLING),o=a?Math.max(.35,this.getTotalJumpElevation()):0,l=r.impactDuration??null,c=r.followDuration??null,h=l!=null&&c!=null?l+c:Math.max(.12,e);this.action={state:t,duration:Math.max(.12,h),elapsed:0,moveX:n,moveZ:i,fromJump:a,startElev:o,startProgress:a?H.clamp(r.startProgress??.24,0,.5):0,impactProgress:H.clamp(r.impactProgress??.5,.2,.85),impactDuration:l,followDuration:c},t===Mt.JUMP||(a?this._customJumpElev=o:this._customJumpElev=0)}updateByPlayerInput(t,e,n=null){this.update(e,t,n)}update(t,e,n=null){if(t<=0)return;const i=this.getMoveSpeed(),r=this.getAccelerationRate(),a=(e==null?void 0:e.x)??0,o=(e==null?void 0:e.z)??0,l=Math.hypot(a,o),c=l>1?a/l:a,h=l>1?o/l:o;if(this.action)this._stepAction(t);else{this._customJumpElev=0;const u=c*i,d=h*i,p=1-Math.exp(-r*t);this.velocity.x+=(u-this.velocity.x)*p,this.velocity.z+=(d-this.velocity.z)*p,this.position.x+=this.velocity.x*t,this.position.z+=this.velocity.z*t,this._clampToCourt(),this._updateLocomotionAnimAndYaw(t,n,i)}this._syncTransform()}updateTowardsTarget(t,e,n,i=1,r=null){if(n<=0)return;const a=this.getMoveSpeed()*H.clamp(i,.15,1.35),o=this.getAccelerationRate();if(this.action)this._stepAction(n);else{this._customJumpElev=0;const l=t-this.position.x,c=e-this.position.z,h=Math.hypot(l,c);let u=0,d=0;if(h>.06){const m=Math.min(a,h*6.5);u=l/h*m,d=c/h*m}const p=1-Math.exp(-o*n);this.velocity.x+=(u-this.velocity.x)*p,this.velocity.z+=(d-this.velocity.z)*p,this.position.x+=this.velocity.x*n,this.position.z+=this.velocity.z*n,this._clampToCourt(),this._updateLocomotionAnimAndYaw(n,r,Math.max(a,3.5))}this._syncTransform()}_stepAction(t){var i;const e=this.action;e.elapsed+=t;const n=H.clamp(e.elapsed/e.duration,0,1);if((Math.abs(e.moveX)>.001||Math.abs(e.moveZ)>.001)&&(this.position.x+=e.moveX*t,this.position.z+=e.moveZ*t,this._clampToCourt()),this.velocity.multiplyScalar(Math.exp(-8*t)),e.state===Mt.JUMP&&Mt.JUMP!=null){const r=Math.pow(Math.sin(n*Math.PI),.78);if(this._customJumpElev=r*.92,typeof((i=this.model)==null?void 0:i.hasAnimation)=="function"?this.model.hasAnimation(Mt.JUMP):!1)this.model.setAnimation(Mt.JUMP,n);else{const o=.08+Math.sin(n*Math.PI)*.24;this.model.setAnimation(Mt.SCISSORS,o)}}else if(e.fromJump){let r;if(e.impactDuration!=null&&e.followDuration!=null)if(e.elapsed<=e.impactDuration){const a=H.clamp(e.elapsed/Math.max(e.impactDuration,.01),0,1);r=e.startProgress+(e.impactProgress-e.startProgress)*a,this._customJumpElev=e.startElev+Math.sin(a*Math.PI*.5)*.1}else{const a=H.clamp((e.elapsed-e.impactDuration)/Math.max(e.followDuration,.01),0,1);r=e.impactProgress+(1-e.impactProgress)*a,this._customJumpElev=e.startElev*Math.pow(1-a,1.35)}else{const a=e.impactProgress;if(n<=a){const o=n/Math.max(a,.01);this._customJumpElev=e.startElev+Math.sin(o*Math.PI*.85)*.12}else{const o=(n-a)/Math.max(1-a,.01);this._customJumpElev=e.startElev*Math.pow(1-o,1.45)}r=e.startProgress+(1-e.startProgress)*n}this.model.setAnimation(e.state,r)}else this._customJumpElev=0,this.model.setAnimation(e.state,n);e.elapsed>=e.duration&&(this.action=null,this._customJumpElev=0)}_updateLocomotionAnimAndYaw(t,e,n){const i=Math.hypot(this.velocity.x,this.velocity.z);if(i>.25){const c=1.45+i/Math.max(n,3.5)*1.15;this.animCycle=(this.animCycle+t*c)%1,this.model.setAnimation(Mt.RUN,this.animCycle)}else this.animCycle=(this.animCycle+t*.45)%1,this.model.setAnimation(Mt.IDLE,this.animCycle);let a=this.teamSide==="player"?Math.PI:0;if(i>1.4)a=Math.atan2(this.velocity.x,this.velocity.z);else if(e){const c=e.x-this.position.x,h=e.z-this.position.z;c*c+h*h>.04&&(a=Math.atan2(c,h))}const o=es._shortestAngleDiff(this.yaw,a),l=10+this.stats.SPD/100*6;this.yaw+=o*(1-Math.exp(-l*t))}_clampToCourt(){const t=Bt.HALF_WIDTH+.65,e=.44,n=Bt.HALF_LENGTH+.65;this.position.x=H.clamp(this.position.x,-t,t),this.teamSide==="player"?this.position.z=H.clamp(this.position.z,e,n):this.position.z=H.clamp(this.position.z,-n,-e)}_syncTransform(){const t=this.model?this.model.getJumpElevation():0,e=this.action&&(this.action.state===Mt.JUMP||this.action.fromJump);let n=0;if(e){const i=H.clamp(this._customJumpElev/.8,0,1.25);n=Math.max(0,this._customJumpElev+this.getJumpLiftBonus()*i)-t}else{const i=H.clamp(t/.8,0,1.25);n=Math.max(0,this.getJumpLiftBonus()*i)}this.root.position.set(this.position.x,this.position.y+n,this.position.z),this.root.rotation.set(0,this.yaw,0)}static _shortestAngleDiff(t,e){let n=(e-t+Math.PI)%(Math.PI*2);return n<0&&(n+=Math.PI*2),n-Math.PI}}class I0{constructor(t,e="player"){this.scene=t,this.teamSide=e,this.sign=e==="player"?1:-1,this.athletes={},this.athleteList=[],this.activeRole="tekong",this._switchPulseTimer=0,this._markerElapsed=0,this._buildTeam(),this._buildActiveMarker(),this._syncActiveMarker(0)}_buildTeam(){const t=this.teamSide==="player",e=t?1920728:12131356,n=t?988970:1579035,i=this.sign,r=[{id:`${this.teamSide}_tekong`,role:"tekong",homePosition:{x:0,z:i*Bt.SERVICE_CIRCLE_Z},stats:{POW:64,JMP:56,SPD:58,FLX:66},appearance:{jerseyColor:e,jerseyTrimColor:16317180,shortsColor:n,skinColor:14065528,hairColor:1841431,shoeColor:16317180,shoeAccentColor:15680580}},{id:`${this.teamSide}_feeder`,role:"feeder",homePosition:{x:-i*1.45,z:i*2.25},stats:{POW:52,JMP:54,SPD:64,FLX:74},appearance:{jerseyColor:e,jerseyTrimColor:16707722,shortsColor:n,skinColor:14461315,hairColor:2498587,shoeColor:16317180,shoeAccentColor:16096779}},{id:`${this.teamSide}_killer`,role:"killer",homePosition:{x:i*1.65,z:i*2.45},stats:{POW:74,JMP:76,SPD:64,FLX:62},appearance:{jerseyColor:e,jerseyTrimColor:3718648,shortsColor:n,skinColor:13604205,hairColor:1512466,shoeColor:16317180,shoeAccentColor:440020}}];for(const a of r){const o=new es({...a,teamSide:this.teamSide});this.athletes[a.role]=o,this.athleteList.push(o),this.scene.add(o.root)}}_buildActiveMarker(){this.markerGroup=new ce,this.markerGroup.name=`ActiveMarker_${this.teamSide}`,this.markerGroup.position.y=.024;const t=new Cn(.42,.49,40);this.markerRingMat=new Ce({color:3718648,transparent:!0,opacity:.9,depthWrite:!1,side:De}),this.markerRing=new ft(t,this.markerRingMat),this.markerRing.rotation.x=-Math.PI/2,this.markerGroup.add(this.markerRing);const e=new Mr(.42,32);this.markerFillMat=new Ce({color:3718648,transparent:!0,opacity:.16,depthWrite:!1});const n=new ft(e,this.markerFillMat);n.rotation.x=-Math.PI/2,n.position.y=-.002,this.markerGroup.add(n),this.notchGroup=new ce;const i=new ze(.08,.16);this.notchMat=new Ce({color:16777215,transparent:!0,opacity:.88,depthWrite:!1,side:De});for(let a=0;a<4;a++){const o=a*Math.PI/2,l=new ft(i,this.notchMat);l.rotation.x=-Math.PI/2,l.rotation.z=-o,l.position.set(Math.sin(o)*.56,.002,Math.cos(o)*.56),this.notchGroup.add(l)}this.markerGroup.add(this.notchGroup);const r=new Cn(.46,.52,40);this.switchPulseMat=new Ce({color:16707722,transparent:!0,opacity:0,depthWrite:!1,side:De}),this.switchPulseMesh=new ft(r,this.switchPulseMat),this.switchPulseMesh.rotation.x=-Math.PI/2,this.switchPulseMesh.position.y=.004,this.markerGroup.add(this.switchPulseMesh),this.scene.add(this.markerGroup)}getActiveAthlete(){return this.athletes[this.activeRole]}getAthlete(t){return this.athletes[t]}setActiveRole(t){if(!this.athletes[t])return;const e=this.activeRole!==t;this.activeRole=t;const i={tekong:3718648,feeder:16498468,killer:16007006}[t]||3718648;this.markerRingMat.color.setHex(i),this.markerFillMat.color.setHex(i),e&&(this._switchPulseTimer=.36)}findNearestAthlete(t,e){let n=this.athleteList[0],i=1/0;for(const r of this.athleteList){const a=r.position.x-t,o=r.position.z-e,l=a*a+o*o;l<i&&(i=l,n=r)}return n}autoSelectForTouch(t,e=null){if(t===0&&e){const n=this.findNearestAthlete(e.x,e.z);return this.setActiveRole(n.role),n}return t===1?(this.setActiveRole("feeder"),this.athletes.feeder):t>=2?(this.setActiveRole("killer"),this.athletes.killer):this.getActiveAthlete()}update(t,e,n){const i=this.getActiveAthlete(),r=n.ballPos?{x:n.ballPos.x,z:n.ballPos.z}:{x:0,z:0};i.updateByPlayerInput(e,t,r);for(const a of this.athleteList){if(a===i)continue;const o=this._computeFormationTarget(a,n);this._applyTeammateSeparation(a,o);const l=n.phase==="to_feeder"&&a.role==="killer"?.9:.8;a.updateTowardsTarget(o.x,o.z,t,l,r)}this._syncActiveMarker(t)}_computeFormationTarget(t,e){var o;const n=this.sign,i=e.ballTarget?e.ballTarget.x:e.ballPos?e.ballPos.x:0,r=e.ballTarget?e.ballTarget.z:e.ballPos?e.ballPos.z:n*2.5,a=t.role;if(e.phase==="serve_hold"&&((o=e.serveFormation)!=null&&o[a]))return{x:e.serveFormation[a].x,z:e.serveFormation[a].z};if(e.phase==="incoming")return a==="feeder"?{x:H.clamp(-n*1.25+i*.18,-2.2,2.1),z:n*2.15}:a==="killer"?{x:n*1.72,z:n*2.55}:{x:H.clamp(i*.35,-1.5,1.5),z:n*H.clamp(4.45+(r*n-3.5)*.15,3.85,5.25)};if(e.phase==="to_feeder")return a==="killer"?{x:n*1.45,z:n*2.25}:a==="tekong"?{x:H.clamp(-i*.25,-1.1,1.1),z:n*4.55}:{x:t.homePosition.x,z:t.homePosition.z};if(e.phase==="to_killer"){const l=e.tossTarget?e.tossTarget.x:0;return a==="feeder"?{x:l>=0?-1.55:1.45,z:n*3.15}:a==="tekong"?{x:H.clamp(l*.35,-1.6,1.6),z:n*4.95}:{x:t.homePosition.x,z:t.homePosition.z}}return{x:t.homePosition.x,z:t.homePosition.z}}_applyTeammateSeparation(t,e){for(const i of this.athleteList){if(i===t)continue;const r=e.x-i.position.x,a=e.z-i.position.z,o=Math.hypot(r,a);if(o>.001&&o<1.05){const l=(1.05-o)*.75;e.x+=r/o*l,e.z+=a/o*l}}}_syncActiveMarker(t){this._markerElapsed+=t;const e=this.getActiveAthlete();this.markerGroup.position.set(e.position.x,.024,e.position.z),this.notchGroup.rotation.y=this._markerElapsed*1.9;const n=1+Math.sin(this._markerElapsed*5)*.035;if(this.markerRing.scale.set(n,n,1),this._switchPulseTimer>0){this._switchPulseTimer=Math.max(0,this._switchPulseTimer-t);const i=1-this._switchPulseTimer/.36,r=1+i*1.15;this.switchPulseMesh.visible=!0,this.switchPulseMesh.scale.set(r,r,1),this.switchPulseMat.opacity=(1-i)*.85}else this.switchPulseMesh.visible=!1}}function Jt(s,t,e){return Math.max(t,Math.min(e,s))}function hn(s,t,e=65){if(!s)return Jt(e/100,.3,1);if(Number.isFinite(s[t]))return Jt(s[t]/100,.3,1);if(t==="FLX"){const n=s.TEC??s.SRV??e;return Jt(n/100,.3,1)}return Jt(e/100,.3,1)}function po(s,t,e,n=Ee.GRAVITY,i=0){const r=Math.max(.08,e),a=(t.x-s.x-.5*i*r*r)/r,o=(t.y-s.y+.5*n*r*r)/r,l=(t.z-s.z)/r;return{vx:a,vy:o,vz:l}}function L0(s,t){const e=Bt.HALF_WIDTH+Ee.BALL_RADIUS*.5,n=Bt.HALF_LENGTH+Ee.BALL_RADIUS*.5,i=Math.abs(s)<=e&&Math.abs(t)<=n,r=t>=0?"player":"opponent";return{inBounds:i,side:r}}function Sn(s,t,e,n={}){const i=Math.max(.12,e),r=Number.isFinite(n.extraGravity)?n.extraGravity:0,a=Ee.GRAVITY+r,o=Number.isFinite(n.curveAccelX)?n.curveAccelX:0,l=po(s,t,i,a,o),c=Jt(l.vy/a,0,i),h={t:c,x:s.x+l.vx*c+.5*o*c*c,y:s.y+l.vy*c-.5*a*c*c,z:s.z+l.vz*c},u=s.z>0&&t.z<0||s.z<0&&t.z>0;let d={crossesNet:!1,tNet:null,xAtNet:s.x,yAtNet:s.y,hitNet:!1,type:"clear"};if(u&&Math.abs(l.vz)>1e-4){const m=-s.z/l.vz;if(m>=0&&m<=i){const _=s.x+l.vx*m+.5*o*m*m,g=s.y+l.vy*m-.5*a*m*m,f=Math.abs(_)<=Bt.HALF_WIDTH+.35,y=de.HEIGHT+Ee.BALL_RADIUS,v=Ee.BALL_RADIUS*1.15;let x=!1,w="clear";f&&(g<y-v?(x=!0,w="net_fault"):g<y+v*.45&&(x=!0,w="net_cord")),d={crossesNet:!0,tNet:m,xAtNet:_,yAtNet:g,hitNet:x,type:w}}}const p=L0(t.x,t.z);return{origin:{x:s.x,y:s.y,z:s.z},target:{x:t.x,y:t.y,z:t.z},velocity:l,flightTime:i,gravity:a,extraGravity:r,curveAccelX:o,apex:h,netCheck:d,bounds:p,shotType:n.shotType||"BALL",attackType:n.attackType||null,power:Number.isFinite(n.power)?n.power:65,serveCurveX:o}}function Mn(s,t){const e=s.flightTime,n=Jt(t,0,e),{origin:i,velocity:r,gravity:a,curveAccelX:o=0}=s,l=i.x+r.vx*n+.5*o*n*n,c=i.y+r.vy*n-.5*a*n*n,h=Math.max(0,c),u=i.z+r.vz*n,d=r.vx+o*n,p=r.vy-a*n,m=r.vz;return{x:l,y:h,z:u,vx:d,vy:p,vz:m,t:n,remainingTime:Math.max(0,e-n),progress:e>0?n/e:1,landed:t>=e}}function fo(s,t=null){const e=Number.isFinite(s)?s:0,n=hn(t,"JMP",65),i=Math.max(0,(n-.6)*.85),r=1.45,a=Math.max(ts.SCISSORS.maxHeight,3.85)+i*.7,o=Math.max(2.38,ts.ROLLING.minHeight-Math.max(0,(n-.75)*.35)),l=Math.max(ts.ROLLING.maxHeight,4.95)+i;return{ballHeight:e,tap:!1,scissors:e>=r&&e<=a,rolling:e>=o&&e<=l}}function k0(s,t,e=null,n=1){const i=hn(e,"FLX",65),r=Jt((1-i)*.54,.03,.4),a=(Math.random()*2-1)*r,o=(Math.random()*2-1)*r*.45,l=Jt(((t==null?void 0:t.targetX)??0)+a,Hn.TARGET_X_MIN,Hn.TARGET_X_MAX),c=n*Jt(Math.abs((t==null?void 0:t.targetZ)??.92)+o,.62,1.55),h=Jt((t==null?void 0:t.heightRatio)??.85,0,1),u=(Math.random()*2-1)*(1-i)*.14,d=Jt(((t==null?void 0:t.flightTime)??1.44)+u,.78,1.88),p=Ee.GRAVITY,m=1.42+(0-1.42)*Math.pow(h,.75),_=po(s,{x:l,y:m,z:c},d,p),g=_.vy*_.vy+2*p*Math.max(s.y,.1),f=(_.vy+Math.sqrt(g))/p,y={x:s.x+_.vx*f,y:0,z:s.z+_.vz*f};return{trajectory:Sn(s,y,f,{shotType:(t==null?void 0:t.typeLabel)||"TOSS"}),attackSpot:{x:l,z:c}}}function D0(s,t={}){const{aimX:e=0,powerRatio:n=.82,timingQuality:i=.85,targetSide:r="opponent",serverStats:a=null}=t,o=r==="opponent"?-1:1,l=hn(a,"POW",65),c=hn(a,"FLX",65),h=l*.55+c*.45,u=Jt(e,-1,1),d=Jt(n,.45,1),p=Jt(i,.45,1),m=(1-c*.55)*(1.1-p)*.55,_=(Math.random()*2-1)*m,g=Bt.HALF_WIDTH+.38,f=Jt(u*g+_,-(Bt.HALF_WIDTH+.9),Bt.HALF_WIDTH+.9),y=Math.max(0,d-.88)*5.2,v=(1-p)*.95,x=3.35+d*2.95+l*.45+y+v,w=o*Jt(x,2.8,Bt.HALF_LENGTH+.95);let E=1.12-(h*.28+l*.08+d*.24+(p-.5)*.12);E=Jt(E,.48,1.08);const R=Jt((h-.42)/.58,0,1)*(.65+p*.35),C=R*(2.2+d*3),b=(Math.abs(u)>.15?Math.sign(u):Math.random()<.5?1:-1)*R*(1.45+d*2.2);return Sn(s,{x:f,y:0,z:w},E,{shotType:"HORSE_SERVE",power:Math.round(((a==null?void 0:a.POW)??65)*(.85+p*.2)),extraGravity:C,curveAccelX:b})}function U0(s,t,e={}){const n=s==="rolling"?"rolling":"scissors",{aimX:i=0,timingQuality:r=.85,targetSide:a="opponent",attackerStats:o=null}=e,l=a==="opponent"?-1:1,c=hn(o,"POW",68),h=hn(o,"JMP",68),u=hn(o,"FLX",64),d=Jt(r,.5,1),p=t.y+Math.max(0,(h-.65)*.45),m={x:t.x,y:p,z:t.z};let _=0,g=l*4,f=.62,y="SCISSORS",v=0;if(n==="scissors"){const R=2.35+u*.52,C=t.x>=0?-1.6:1.6;_=Jt(Math.abs(i)>.12?i*R:C,-2.85,2.85);const T=Jt((p-2)/1.5,0,1),b=4.35-T*.85+c*.78;g=l*Jt(b,3,5.75),f=ts.SCISSORS.flightTime-(c-.55)*.15-T*.06-(d-.7)*.09,v=c*1.45*(.8+d*.25),y="SCISSORS"}else{const R=2.25+u*.55;_=Jt(i*R,-2.85,2.85);const C=Jt((p-2.4)/1.4,0,1),T=4.15-C*.95+c*.65;g=l*Jt(T,2.7,5.45),f=ts.ROLLING.flightTime-(c-.55)*.18-C*.05-(d-.7)*.08,v=(1.6+c*2.4)*(.85+d*.25),y="ROLLING"}f=Jt(f,.32,1.1);const x=Math.round(((o==null?void 0:o.POW)??68)*(.84+d*.22));let w=Sn(m,{x:_,y:0,z:g},f,{shotType:y,attackType:n,power:x,extraGravity:v});const E=de.HEIGHT+Ee.BALL_RADIUS+.08;for(let R=0;R<5&&!(!w.netCheck.crossesNet||w.netCheck.yAtNet>=E);R++)f+=.05,w=Sn(m,{x:_,y:0,z:g},f,{shotType:y,attackType:n,power:x,extraGravity:v});return w}function N0(s,t,e=null){var T;const n=s==null?void 0:s.netCheck;if(!n||!n.crossesNet||!t)return{collided:!1,outcome:"clear",reboundTrajectory:null};if(Math.abs(t.z)>=Ee.BLOCK_ZONE_Z)return{collided:!1,outcome:"clear",reboundTrajectory:null};const i=hn(t.stats,"JMP",65),r=hn(t.stats,"POW",65),a=hn(t.stats,"FLX",65),o=hn(e,"POW",(s.power||68)/100),l=hn(e,"JMP",68),c=Math.max(0,t.jumpElevation||0),h=t.isJumping?2.02+c*.72+i*.58:1.78+i*.14,u=t.isJumping?.52+i*.24+a*.1:.34,d=Math.abs(n.xAtNet-t.x),p=h-n.yAtNet;if(d>u||p<-.1)return{collided:!1,outcome:"clear",reboundTrajectory:null,blockPeakY:h,netY:n.yAtNet,dx:d};const m=d<=u*.55&&p>=.1,_=s.attackType,g=_==="rolling"?16:_==="scissors"?6:0,f=o*100+l*14+g,y=r*46+i*58+(t.isJumping?14:-22)+(m?16:-12)+Jt(p*26,-10,18),v=f-y,x=s.origin.z>=0?1:-1,w=-x,E={x:n.xAtNet,y:Math.max(de.HEIGHT+.12,n.yAtNet),z:0};let R,C;if(t.isJumping&&m&&v<14){R="stuff_block";const b={x:Jt(n.xAtNet+(n.xAtNet-t.x)*1.4,-2.55,2.55),y:0,z:x*Jt(2.15+(1-i)*.9,1.65,3.25)};C=Sn(E,b,.58-r*.1,{shotType:"STUFF_BLOCK",power:((T=t.stats)==null?void 0:T.POW)??68})}else if(v>=11){R="blast_through";const b={x:Jt(s.target.x+(Math.random()*2-1)*.7,-2.75,2.75),y:0,z:w*Jt(Math.abs(s.target.z)+.65,3.8,6.2)};C=Sn(E,b,.54,{shotType:"BLAST_THROUGH",attackType:_,power:(e==null?void 0:e.POW)??80})}else{R="one_touch";const b={x:Jt(n.xAtNet*.65+(Math.random()*2-1)*.9,-2.4,2.4),y:0,z:w*Jt(3.3+Math.random()*1.6,2.8,5.2)};C=Sn(E,b,1.38,{shotType:"ONE_TOUCH",power:45})}return{collided:!0,outcome:R,reboundTrajectory:C,blockPeakY:h,netY:n.yAtNet,dx:d,forceDiff:v}}const At=Object.freeze({SERVE_WAIT:"SERVE_WAIT",SERVE_TOSS:"SERVE_TOSS",RALLY:"RALLY",POINT_SCORED:"POINT_SCORED",SET_END:"SET_END",MATCH_END:"MATCH_END"}),_n=Object.freeze({POINTS_TO_WIN_SET:15,DEUCE_START:14,MAX_SET_POINTS:17,SETS_TO_WIN_MATCH:2,SERVE_ROTATION_COUNT:1,SERVE_MODE:"alternate_1",MAX_TOUCHES:3,POINT_DISPLAY_TIME:1.85,SET_END_DISPLAY_TIME:2.35,SERVE_TOSS_FLIGHT_TIME:1.24}),Ll=Object.freeze({ROLLING_SPIKE:{title:"ROLLING SPIKE!",color:"#fde047"},SCISSORS_SPIKE:{title:"SCISSORS SPIKE!",color:"#38bdf8"},BLAST_THROUGH:{title:"BLAST THROUGH!",color:"#fb7185"},SHUTOUT_BLOCK:{title:"SHUTOUT BLOCK!",color:"#f97316"},SERVICE_ACE:{title:"SERVICE ACE!",color:"#facc15"},OUT:{title:"OUT!",color:"#f87171"},NET_FAULT:{title:"NET FAULT!",color:"#f87171"},FOUR_TOUCH:{title:"4 TOUCHES!",color:"#fb923c"},SERVE_FAULT:{title:"SERVE FAULT!",color:"#f87171"},POINT:{title:"POINT!",color:"#38bdf8"}}),Bn=Object.freeze({SCISSORS_IMPACT_TIME:.12,SCISSORS_FOLLOW_TIME:.56,SCISSORS_IMPACT_RATIO:.48,ROLLING_IMPACT_TIME:.2,ROLLING_FOLLOW_TIME:.68,ROLLING_IMPACT_RATIO:.52,PERFECT_HEIGHT_DIFF:.33,GOOD_HEIGHT_DIFF:.66,WHIFF_HEIGHT_DIFF:1.1});function ei(s){const t=(s==null?void 0:s.POW)??65,e=(s==null?void 0:s.JMP)??65,n=(s==null?void 0:s.SPD)??65,i=(s==null?void 0:s.FLX)??(s==null?void 0:s.TEC)??(s==null?void 0:s.SRV)??65;return{POW:t,JMP:e,SPD:n,FLX:i}}function kl(s){const e=1+(Math.max(30,Math.min(99,(s==null?void 0:s.FLX)??Ue.FLX_BASE_STAT))-Ue.FLX_BASE_STAT)/34*.36;return Math.max(Ue.MIN_WINDOW_SCALE,Math.min(Ue.MAX_WINDOW_SCALE,e))}class Xe{constructor(t={}){this.onEvent=t.onEvent||null,this.initialServingTeam=t.initialServingTeam||"player",this.state=At.SERVE_WAIT,this.stateTimer=0,this.currentSet=1,this.setStartingServer=this.initialServingTeam,this.servingTeam=this.initialServingTeam,this.scores={player:0,opponent:0},this.sets={player:0,opponent:0},this.setHistory=[],this.matchWinner=null,this.stats={player:{points:0,rolling:0,scissors:0,tap:0,block:0,ace:0},opponent:{points:0,rolling:0,scissors:0,tap:0,block:0,ace:0}},this.rallyId=0,this._scoredRallyId=-1,this.rallyTouchTeam=null,this.touchCount=0,this.lastTouchTeam=null,this.lastShotTag="POINT",this.isServeBallInFlight=!1,this.trajectory=null,this.elapsed=0,this.netEvaluated=!1,this.tossTarget=null,this.lastBlockResult=null,this.lastPointInfo=null,this.serveTossTarget=null,this.queuedServeKick=null,this.pendingServe=null,this.pendingJump=null,this.pendingAttack=null,this.commandLog=[],this._enterServeWait(!0)}static opposite(t){return t==="player"?"opponent":"player"}getServeFormation(t){const e=t==="player"?1:-1;if(this.servingTeam===t){const i=Bt.HALF_WIDTH-.42,r=.48;return{tekong:{x:0,z:e*Bt.SERVICE_CIRCLE_Z},killer:{x:e*i,z:e*r},feeder:{x:-e*i,z:e*r}}}return{tekong:{x:0,z:e*4.75},killer:{x:e*1.55,z:e*3.3},feeder:{x:-e*1.55,z:e*4}}}getServesRemaining(){return 1}isDeuce(){return this.scores.player>=_n.DEUCE_START&&this.scores.opponent>=_n.DEUCE_START}getBallSample(){return this.trajectory?Mn(this.trajectory,this.elapsed):null}getSnapshot(){const t=this.getBallSample();return{state:this.state,stateTimer:this.stateTimer,currentSet:this.currentSet,scores:{...this.scores},sets:{...this.sets},setHistory:this.setHistory.map(e=>({...e})),servingTeam:this.servingTeam,servesRemaining:this.getServesRemaining(),isDeuce:this.isDeuce(),matchWinner:this.matchWinner,rallyId:this.rallyId,rallyTouchTeam:this.rallyTouchTeam,elapsed:this.elapsed,touchCount:this.touchCount,lastTouchTeam:this.lastTouchTeam,isServeBallInFlight:this.isServeBallInFlight,trajectory:this.trajectory,ball:t,tossTarget:this.tossTarget?{...this.tossTarget}:null,pendingJump:this.pendingJump?{...this.pendingJump}:null,pendingAttack:this.pendingAttack?{...this.pendingAttack}:null,pendingServe:this.pendingServe?{...this.pendingServe}:null,lastBlockResult:this.lastBlockResult,lastPointInfo:this.lastPointInfo,stats:{player:{...this.stats.player},opponent:{...this.stats.opponent}}}}dispatchAction(t,e=null){if(!t||!t.type)return!1;switch(this.commandLog.push({rallyId:this.rallyId,state:this.state,t:Number(this.elapsed.toFixed(3)),type:t.type,team:t.team||null}),this.commandLog.length>200&&this.commandLog.shift(),t.type){case"START_MATCH":case"REMATCH":return this._resetMatch(t.initialServingTeam||this.initialServingTeam),!0;case"REQUEST_SERVE_TOSS":return this._handleRequestServeToss(t,e);case"SERVE_KICK":return this._handleServeKick(t,e);case"RECEIVE":return this._handleReceive(t,e);case"TOSS":return this._handleToss(t,e);case"ATTACK_JUMP":return this._handleAttackJump(t,e);case"ATTACK":return this._handleAttack(t,e);case"BLOCK_JUMP":return this._handleBlockJump(t);case"SWITCH_ROLE":return this._emit({type:"ROLE_SWITCHED",team:t.team||"player",role:t.role||null}),!0;default:return!1}}update(t,e){var n,i;if(!(t<=0)){if(this.state===At.POINT_SCORED){this.stateTimer-=t,this.stateTimer<=0&&this._advanceAfterPoint();return}if(this.state===At.SET_END){this.stateTimer-=t,this.stateTimer<=0&&this._startNextSet();return}if(this.state===At.MATCH_END||this.state===At.SERVE_WAIT){this.stateTimer+=t;return}if(this.state===At.SERVE_TOSS){if(!this.trajectory)return;this.elapsed+=t;const r=Mn(this.trajectory,this.elapsed);if(this.pendingServe){if(this.pendingServe.timer-=t,this.pendingServe.timer<=0||r.landed){const a=this.pendingServe;this.pendingServe=null,this._executeServeKickNow(a,r,e)}return}if(this.queuedServeKick&&this.elapsed>=.3&&r.vy<=1.8&&r.y<=2.5){const a=this.queuedServeKick;this.queuedServeKick=null,this._beginServeSwing(a,r,e);return}if(r.landed){const a=Xe.opposite(this.servingTeam);this._awardPoint(a,"SERVE_FAULT",{x:r.x,y:0,z:r.z,inBounds:!1})}return}if(this.state===At.RALLY){if(!this.trajectory)return;this.elapsed+=t;const r=Mn(this.trajectory,this.elapsed);if(this.pendingJump&&(this.pendingJump.elapsed+=t,this.pendingJump.elapsed>=this.pendingJump.duration)){const o=this.pendingJump;this.pendingJump=null,this._emit({type:"ATTACK_JUMP_ENDED",team:o.team,role:o.role})}if(this.pendingAttack){if(this.pendingAttack.timer-=t,this.pendingAttack.timer<=0||r.landed||r.y<=.65){const o=this.pendingAttack;this.pendingAttack=null,this._launchPendingAttack(o,r,e);return}return}const a=this.trajectory.netCheck;if(!this.netEvaluated&&a.crossesNet&&a.tNet!==null&&this.elapsed>=a.tNet){if(this.netEvaluated=!0,a.hitNet){if(a.type==="net_fault"){const u=this.lastTouchTeam||this.servingTeam,d=u==="player"?1:-1,p={x:a.xAtNet,y:Math.max(.4,a.yAtNet),z:d*.12};this._emit({type:"NET_HIT",netType:"net_fault",position:p,faultTeam:u}),this._awardPoint(Xe.opposite(u),"NET_FAULT",{x:p.x,y:p.y,z:p.z,inBounds:!1});return}if(a.type==="net_cord"){const u=this.trajectory.velocity.vz<0?-1:1,d={x:a.xAtNet,y:de.HEIGHT+Ee.BALL_RADIUS+.05,z:u*.14},p={x:Math.max(-2.7,Math.min(2.7,a.xAtNet*.9)),y:0,z:u*1.45};this.trajectory=Sn(d,p,.92,{shotType:"NET_CORD"}),this.elapsed=0,this.netEvaluated=!0,this._emit({type:"NET_HIT",netType:"net_cord",position:d,trajectory:this.trajectory});return}}const o=this.trajectory.velocity.vz<0?"opponent":"player",l=Xe.opposite(o),c=this._pickActiveBlocker(o,a.xAtNet,e),h=ei(((i=(n=e==null?void 0:e[l])==null?void 0:n.killer)==null?void 0:i.stats)||{POW:this.trajectory.power||70,JMP:70,SPD:65,FLX:65});if(c){const u={...c,stats:ei(c.stats)},d=N0(this.trajectory,u,h);if(this.lastBlockResult=d,d.collided&&d.reboundTrajectory){const p={x:a.xAtNet,y:Math.max(de.HEIGHT+.08,a.yAtNet),z:0};this.trajectory=d.reboundTrajectory,this.elapsed=0,this.netEvaluated=!0,this.isServeBallInFlight=!1,this.pendingJump=null,d.outcome==="stuff_block"?(this.lastTouchTeam=o,this.rallyTouchTeam=l,this.touchCount=0,this.lastShotTag="SHUTOUT_BLOCK"):d.outcome==="one_touch"?(this.lastTouchTeam=o,this.rallyTouchTeam=o,this.touchCount=1,this.lastShotTag="POINT"):d.outcome==="blast_through"&&(this.lastTouchTeam=o,this.rallyTouchTeam=o,this.touchCount=1,this.lastShotTag="BLAST_THROUGH"),this._emit({type:"BLOCK_COLLISION",outcome:d.outcome,blockingTeam:o,attackingTeam:l,touchCount:this.touchCount,position:p,result:d,trajectory:this.trajectory,snapshot:this.getSnapshot()});return}else this._emit({type:"NET_CLEARED",attackingTeam:l,defendingTeam:o,attackType:this.trajectory.attackType,blockResult:d})}}r.landed&&this._resolveFloorLanding(r)}}}_resetMatch(t){this.currentSet=1,this.setStartingServer=t,this.servingTeam=t,this.scores={player:0,opponent:0},this.sets={player:0,opponent:0},this.setHistory=[],this.matchWinner=null,this.stats={player:{points:0,rolling:0,scissors:0,tap:0,block:0,ace:0},opponent:{points:0,rolling:0,scissors:0,tap:0,block:0,ace:0}},this.lastPointInfo=null,this.lastBlockResult=null,this._emit({type:"MATCH_STARTED",snapshot:this.getSnapshot()}),this._enterServeWait(!0)}_enterServeWait(t=!0){t&&(this.rallyId+=1),this.state=At.SERVE_WAIT,this.stateTimer=0,this.trajectory=null,this.elapsed=0,this.netEvaluated=!1,this.tossTarget=null,this.pendingJump=null,this.pendingAttack=null,this.queuedServeKick=null,this.pendingServe=null,this.rallyTouchTeam=this.servingTeam,this.touchCount=0,this.lastTouchTeam=this.servingTeam,this.lastShotTag="SERVICE_ACE",this.isServeBallInFlight=!1,this._emit({type:"SERVE_WAIT_ENTERED",servingTeam:this.servingTeam,servesRemaining:this.getServesRemaining(),formation:{player:this.getServeFormation("player"),opponent:this.getServeFormation("opponent")},snapshot:this.getSnapshot()})}_handleRequestServeToss(t,e){var g,f;if(this.state!==At.SERVE_WAIT||t.team&&t.team!==this.servingTeam)return!1;const n=this.servingTeam,i=n==="player"?1:-1,r=this.getServeFormation(n),a=((g=e==null?void 0:e[n])==null?void 0:g.killer)||r.killer,o=((f=e==null?void 0:e[n])==null?void 0:f.tekong)||r.tekong,l={x:a.x,y:1.18,z:a.z},c={x:o.x+(n==="player"?.14:-.14),y:1.55,z:o.z-i*.28},h=Ee.GRAVITY,d=po(l,c,.88,h),p=d.vy*d.vy+2*h*Math.max(l.y,.1),m=(d.vy+Math.sqrt(p))/h,_={x:l.x+d.vx*m,y:0,z:l.z+d.vz*m};return this.trajectory=Sn(l,_,m,{shotType:"SERVE_TOSS"}),this.elapsed=0,this.netEvaluated=!1,this.serveTossTarget=c,this.queuedServeKick=null,this.state=At.SERVE_TOSS,this.stateTimer=0,this._emit({type:"SERVE_TOSS_LAUNCHED",team:n,throwerRole:"killer",origin:l,hitPoint:c,trajectory:this.trajectory}),!0}_handleServeKick(t,e){if(this.state!==At.SERVE_TOSS||!this.trajectory||t.team&&t.team!==this.servingTeam||this.pendingServe)return!1;const n=Mn(this.trajectory,this.elapsed),i={team:this.servingTeam,aimX:t.aimX??0,powerRatio:t.powerRatio??.85,fromSwipe:!!t.fromSwipe};return this.elapsed<.3||n.vy>1.8&&n.y>2.45?(this.queuedServeKick=i,this._emit({type:"SERVE_KICK_QUEUED",team:this.servingTeam}),!0):(this._beginServeSwing(i,n,e),!0)}_beginServeSwing(t,e,n){var p,m;const i=ei((m=(p=n==null?void 0:n[t.team])==null?void 0:p.tekong)==null?void 0:m.stats),r=kl(i),a=1.75,o=Math.abs(((e==null?void 0:e.y)??a)-a),l=.24*r,c=.54*r;let h="NORMAL",u=.68;o<=l?(h="PERFECT",u=1):o<=c&&(h="GOOD",u=.86);const d=t.fromSwipe?.18:.22;this.pendingServe={...t,timingGrade:h,timingQuality:u,timer:d},this._emit({type:"SERVE_SWING_STARTED",team:t.team,timingGrade:h,impactDelay:d})}_executeServeKickNow(t,e,n){var p,m;const i=this.servingTeam,r=Xe.opposite(i),a=ei(((m=(p=n==null?void 0:n[i])==null?void 0:p.tekong)==null?void 0:m.stats)||{POW:68,JMP:64,SPD:62,FLX:68}),o=Math.max(-1,Math.min(1,t.aimX??0)),l=t.timingQuality??.82,c=t.timingGrade||"GOOD",h=Math.max(.45,Math.min(1,t.powerRatio??l)),u={x:e.x,y:Math.max(1.55,Math.min(e.y,2.35)),z:e.z},d=D0(u,{aimX:o,powerRatio:h,timingQuality:l,targetSide:r,serverStats:a});return this.state=At.RALLY,this.stateTimer=0,this.trajectory=d,this.elapsed=0,this.netEvaluated=!1,this.lastTouchTeam=i,this.rallyTouchTeam=r,this.touchCount=0,this.lastShotTag="SERVICE_ACE",this.isServeBallInFlight=!0,this.tossTarget=null,this.pendingJump=null,this.pendingAttack=null,this._emit({type:"SERVE_KICKED",team:i,origin:u,trajectory:d,timingQuality:l,timingGrade:c,snapshot:this.getSnapshot()}),!0}_handleReceive(t,e){var x;if(this.state!==At.RALLY||!this.trajectory||this.pendingAttack)return!1;const n=t.team;if(!n)return!1;const i=this.rallyTouchTeam===n?this.touchCount+1:1;if(i>_n.MAX_TOUCHES){const w=Mn(this.trajectory,this.elapsed);return this._awardPoint(Xe.opposite(n),"FOUR_TOUCH",{x:w.x,y:w.y,z:w.z,inBounds:!0}),!0}const r=Mn(this.trajectory,this.elapsed),a=n==="player"?1:-1,o=((x=e==null?void 0:e[n])==null?void 0:x.feeder)||{x:-a*1.15,z:a*2.15},l=t.role||"tekong",c=Math.max(.45,Math.min(1,t.timingQuality??.85)),h=t.timingGrade||"GOOD",u=(1-c)*.85,d=(Math.random()*2-1)*u,p=(Math.random()*2-1)*u*.6,m=l==="feeder"?{x:Math.max(-1.6,Math.min(1.6,o.x*.55-a*.3)),z:a*Math.max(1.65,Math.min(2.65,Math.abs(o.z)-.25))}:{x:Math.max(-1.75,Math.min(1.75,o.x*.45-a*.6)),z:a*2.15},_={x:Math.max(-2.35,Math.min(2.35,m.x+d)),y:0,z:a*Math.max(1.4,Math.min(3.5,Math.abs(m.z)+p))},g={x:r.x,y:Math.max(.66,r.y),z:r.z},f=1.24+(1-c)*.24,y=Sn(g,_,f,{shotType:"RECEIVE"}),v=this.isServeBallInFlight;return this.trajectory=y,this.elapsed=0,this.netEvaluated=!1,this.lastTouchTeam=n,this.rallyTouchTeam=n,this.touchCount=i,this.isServeBallInFlight=!1,this.tossTarget=null,this.pendingJump=null,this.lastShotTag="POINT",this._emit({type:"BALL_RECEIVED",team:n,role:l,touchCount:this.touchCount,wasServeReceive:v,timingQuality:c,timingGrade:h,origin:g,trajectory:y,snapshot:this.getSnapshot()}),!0}_handleToss(t,e){var p,m;if(this.state!==At.RALLY||!this.trajectory||this.pendingAttack)return!1;const n=t.team;if(!n)return!1;const i=this.rallyTouchTeam===n?this.touchCount+1:1;if(i>_n.MAX_TOUCHES){const _=Mn(this.trajectory,this.elapsed);return this._awardPoint(Xe.opposite(n),"FOUR_TOUCH",{x:_.x,y:_.y,z:_.z,inBounds:!0}),!0}const r=Mn(this.trajectory,this.elapsed),a=n==="player"?1:-1,o=t.tossData||{flightTime:1.46,peakY:3.9,heightRatio:.88,targetX:0,targetZ:a*.92,typeLabel:"HIGH LOB",courseLabel:"CENTER"},l={x:r.x,y:Math.max(.92,Math.min(r.y,1.48)),z:r.z},c=t.role||"feeder",h=ei((m=(p=e==null?void 0:e[n])==null?void 0:p[c])==null?void 0:m.stats),{trajectory:u,attackSpot:d}=k0(l,o,h,a);return this.trajectory=u,this.elapsed=0,this.netEvaluated=!1,this.lastTouchTeam=n,this.rallyTouchTeam=n,this.touchCount=i,this.isServeBallInFlight=!1,this.tossTarget=d,this.pendingJump=null,this.lastShotTag="POINT",this._emit({type:"BALL_TOSSED",team:n,role:c,touchCount:this.touchCount,origin:l,attackSpot:{...this.tossTarget},tossData:o,trajectory:u,snapshot:this.getSnapshot()}),!0}_handleAttackJump(t,e){var l,c;if(this.state!==At.RALLY||!this.trajectory||this.pendingAttack)return!1;const n=t.team;if(!n||this.rallyTouchTeam!==n||this.touchCount!==2||this.pendingJump&&this.pendingJump.team===n)return!1;const i=t.role||"killer",r=ei((c=(l=e==null?void 0:e[n])==null?void 0:l[i])==null?void 0:c.stats),a=Math.max(.3,Math.min(1,r.JMP/100)),o=.64+(a-.5)*.22;return this.pendingJump={team:n,role:i,elapsed:0,duration:o,peakY:2.25+a*.85},this._emit({type:"ATTACK_JUMPED",team:n,role:i,duration:o,snapshot:this.getSnapshot()}),!0}_computeJumpReachHeight(t,e){if(!t)return 1.35;const n=Math.max(0,Math.min(1,t.elapsed/Math.max(t.duration,.1))),r=Math.pow(Math.sin(n*Math.PI),.78)*.92,a=Math.max(30,Math.min(100,(e==null?void 0:e.JMP)??65)),o=Math.max(-.08,Math.min(.36,(a-58)/42*.34)),l=Math.max(0,Math.min(1.25,r/.85));return 1.35+Math.max(0,r+o*l)*2.55}_handleAttack(t,e){var y,v,x,w;if(this.state!==At.RALLY||!this.trajectory||this.pendingAttack)return!1;const n=t.team,i=t.attackType==="rolling"?"rolling":"scissors";if(!n)return!1;const r=!!(this.pendingJump&&this.pendingJump.team===n);if(t.requireJump&&!r)return!1;const a=this.rallyTouchTeam===n?this.touchCount+1:1;if(a>_n.MAX_TOUCHES){const E=Mn(this.trajectory,this.elapsed);return this._awardPoint(Xe.opposite(n),"FOUR_TOUCH",{x:E.x,y:E.y,z:E.z,inBounds:!0}),!0}const o=Mn(this.trajectory,this.elapsed),l=t.role||"killer",c=ei((v=(y=e==null?void 0:e[n])==null?void 0:y[l])==null?void 0:v.stats);if(!fo(o.y,c)[i]&&!t.force)return!1;const u=i==="rolling"?Bn.ROLLING_IMPACT_TIME:Bn.SCISSORS_IMPACT_TIME,d=i==="rolling"?Bn.ROLLING_FOLLOW_TIME:Bn.SCISSORS_FOLLOW_TIME,p=i==="rolling"?Bn.ROLLING_IMPACT_RATIO:Bn.SCISSORS_IMPACT_RATIO;let m=.85,_="GOOD",g=o.y;if(r){const E=kl(c),R=((w=(x=e==null?void 0:e[n])==null?void 0:x[l])==null?void 0:w.strikeHeight)??this._computeJumpReachHeight(this.pendingJump,c),C=Math.abs(o.y-R),T=Bn.WHIFF_HEIGHT_DIFF*E;if(!t.force&&C>T)return this.pendingJump=null,this._emit({type:"ATTACK_WHIFFED",team:n,role:l,attackType:i,fromJump:!0,impactDuration:u,followDuration:d*.75,impactRatio:p,ballY:o.y,reachY:R,reason:o.y>R?"TOO_LOW":"TOO_HIGH"}),!1;C<=Bn.PERFECT_HEIGHT_DIFF*E?(m=1,_="PERFECT"):C<=Bn.GOOD_HEIGHT_DIFF*E?(m=.86,_="GOOD"):(m=.66,_="NORMAL"),g=Math.max(1.25,Math.min(o.y,R+.18)),this.pendingJump=null}const f=t.immediate?0:u;if(this.pendingAttack={team:n,role:l,attackType:i,aimX:Math.max(-1,Math.min(1,t.aimX??0)),aimZ:Math.max(-1,Math.min(1,t.aimZ??0)),timer:f,lockedHeight:g,touchCount:a,timingQuality:m,timingGrade:_,fromJump:r,intentionalOutBias:t.intentionalOutBias||0},this._emit({type:"ATTACK_STARTED",team:n,role:this.pendingAttack.role,attackType:i,fromJump:r,timingGrade:_,ballPos:{x:o.x,y:o.y,z:o.z},impactDelay:f,impactDuration:u,followDuration:d,impactRatio:p}),f<=0){const E=this.pendingAttack;this.pendingAttack=null,this._launchPendingAttack(E,o,e)}return!0}_launchPendingAttack(t,e,n){var d,p;const i=t.team,r=Xe.opposite(i),a=i==="player"?1:-1,o=t.role||"killer",l=ei(((p=(d=n==null?void 0:n[i])==null?void 0:d[o])==null?void 0:p.stats)||{POW:72,JMP:72,SPD:65,FLX:65}),c=Math.max(1.25,Math.min(e.y,t.lockedHeight)),h={x:e.x,y:c,z:a*Math.max(.46,Math.abs(e.z))};let u=U0(t.attackType,h,{aimX:t.aimX,aimZ:t.aimZ??0,timingQuality:t.timingQuality??.85,targetSide:r,attackerStats:l});if(t.intentionalOutBias!==0){const m=r==="opponent"?-1:1,_={x:Math.max(-3.55,Math.min(3.55,u.target.x+t.intentionalOutBias)),y:0,z:m*(Bt.HALF_LENGTH+.35)};u=Sn(h,_,u.flightTime,{shotType:u.shotType,attackType:t.attackType,power:l.POW})}this.trajectory=u,this.elapsed=0,this.netEvaluated=!1,this.lastTouchTeam=i,this.rallyTouchTeam=r,this.touchCount=0,this.isServeBallInFlight=!1,this.tossTarget=null,this.pendingJump=null,this.lastShotTag=t.attackType==="rolling"?"ROLLING_SPIKE":"SCISSORS_SPIKE",this._emit({type:"ATTACK_LAUNCHED",team:i,role:o,attackType:t.attackType,timingGrade:t.timingGrade,timingQuality:t.timingQuality,origin:h,trajectory:u,snapshot:this.getSnapshot()})}_handleBlockJump(t){return this.state!==At.RALLY?!1:(this._emit({type:"BLOCK_JUMPED",team:t.team||"player",role:t.role||"killer"}),!0)}_pickActiveBlocker(t,e,n){const i=n==null?void 0:n[t];if(!i)return null;let r=null,a=1/0;for(const o of["killer","feeder","tekong"]){const l=i[o];if(!l||Math.abs(l.z)>=Ee.BLOCK_ZONE_Z)continue;const c=Math.abs(l.x-e),h=l.isJumping?-.45:0,u=c+h;u<a&&(a=u,r=l)}return r}_resolveFloorLanding(t){const n=this.trajectory.bounds,i=t.z>=0?"player":"opponent",r=this.lastTouchTeam||this.servingTeam;let a,o;n.inBounds?i===r?(a=Xe.opposite(i),this.lastShotTag==="SHUTOUT_BLOCK"?o="SHUTOUT_BLOCK":this.lastShotTag==="BLAST_THROUGH"?o="BLAST_THROUGH":this.touchCount>=_n.MAX_TOUCHES?o="FOUR_TOUCH":o="POINT"):(a=r,this.isServeBallInFlight?o="SERVICE_ACE":o=this.lastShotTag||"POINT"):(a=Xe.opposite(r),o="OUT"),this._awardPoint(a,o,{x:t.x,y:0,z:t.z,inBounds:n.inBounds,vx:t.vx,vy:t.vy,vz:t.vz})}_awardPoint(t,e,n){if(this._scoredRallyId===this.rallyId||this.state!==At.RALLY&&this.state!==At.SERVE_TOSS)return;this._scoredRallyId=this.rallyId,this.scores[t]+=1,this.stats[t].points+=1,e==="ROLLING_SPIKE"||e==="BLAST_THROUGH"?this.stats[t].rolling+=1:e==="SCISSORS_SPIKE"?this.stats[t].scissors+=1:e==="SHUTOUT_BLOCK"?this.stats[t].block+=1:e==="SERVICE_ACE"&&(this.stats[t].ace+=1);const i=this.servingTeam;this._updateServingTeamAfterPoint(t);const r=i!==this.servingTeam,a=this.scores[t],o=this.scores[Xe.opposite(t)],l=a>=_n.POINTS_TO_WIN_SET&&(a-o>=2||a>=_n.MAX_SET_POINTS),c=Ll[e]||Ll.POINT;this.lastPointInfo={rallyId:this.rallyId,winner:t,reason:e,title:c.title,color:c.color,scores:{...this.scores},wonSet:l,serveChanged:r,nextServingTeam:this.servingTeam,landing:n},this.state=At.POINT_SCORED,this.stateTimer=_n.POINT_DISPLAY_TIME,this.pendingJump=null,this.pendingAttack=null,this.queuedServeKick=null,this.pendingServe=null,this._emit({type:"POINT_SCORED",...this.lastPointInfo,snapshot:this.getSnapshot()})}_updateServingTeamAfterPoint(){this.servingTeam=Xe.opposite(this.servingTeam)}_advanceAfterPoint(){if(this.lastPointInfo&&this.lastPointInfo.wonSet){const t=this.lastPointInfo.winner;if(this.sets[t]+=1,this.setHistory.push({set:this.currentSet,player:this.scores.player,opponent:this.scores.opponent,winner:t}),this.sets[t]>=_n.SETS_TO_WIN_MATCH){this.matchWinner=t,this.state=At.MATCH_END,this.stateTimer=0,this._emit({type:"MATCH_ENDED",winner:t,snapshot:this.getSnapshot()});return}this.state=At.SET_END,this.stateTimer=_n.SET_END_DISPLAY_TIME,this._emit({type:"SET_ENDED",setNumber:this.currentSet,winner:t,scores:{...this.scores},sets:{...this.sets},snapshot:this.getSnapshot()});return}this._enterServeWait(!0)}_startNextSet(){this.currentSet+=1,this.scores={player:0,opponent:0},this.setStartingServer=Xe.opposite(this.setStartingServer),this.servingTeam=this.setStartingServer,this.lastPointInfo=null,this._enterServeWait(!0)}_emit(t){this.onEvent&&this.onEvent(t)}}const vr=Object.freeze({rookie:{name:"ROOKIE",reactionDelay:.34,moveSpeedScale:.72,receiveReach:1.38,receiveMissRate:.24,highTossPreference:.48,openSpaceAwareness:.35,attackWeights:{rolling:.38,scissors:.62},attackErrorRate:.14,blockReadSkill:.35,blockReactionDelay:.36,blockJumpTimingSkill:.42,servePowerRange:[.55,.78],serveAimSkill:.3,serveWaitDelay:1.05},standard:{name:"STANDARD",reactionDelay:.2,moveSpeedScale:.85,receiveReach:1.58,receiveMissRate:.11,highTossPreference:.6,openSpaceAwareness:.68,attackWeights:{rolling:.54,scissors:.46},attackErrorRate:.06,blockReadSkill:.68,blockReactionDelay:.22,blockJumpTimingSkill:.68,servePowerRange:[.7,.92],serveAimSkill:.65,serveWaitDelay:.85},ace:{name:"ACE (THAILAND PRO)",reactionDelay:.11,moveSpeedScale:.96,receiveReach:1.72,receiveMissRate:.04,highTossPreference:.68,openSpaceAwareness:.9,attackWeights:{rolling:.64,scissors:.36},attackErrorRate:.025,blockReadSkill:.88,blockReactionDelay:.12,blockJumpTimingSkill:.86,servePowerRange:[.82,1],serveAimSkill:.88,serveWaitDelay:.72}}),O0=vr.standard;function F0(s){const t=Math.max(0,Number((s==null?void 0:s.rolling)??.52)),e=Math.max(0,Number((s==null?void 0:s.tap)??0)),n=Math.max(0,Number((s==null?void 0:s.scissors)??.48))+e,i=t+n||1;return{rolling:t/i,scissors:n/i}}class B0{constructor({teamSide:t="opponent",athletes:e,matchEngine:n,aiProfile:i={}}){this.teamSide=t,this.enemySide=t==="opponent"?"player":"opponent",this.sideSign=t==="opponent"?-1:1,this.athletes=e,this.matchEngine=n,this.profile=this._mergeProfile(i),this._patrolTime=0,this._resetShotMemory()}_mergeProfile(t){const e={...O0,...t||{}};return e.attackWeights=F0(e.attackWeights),e}setProfile(t){this.profile=this._mergeProfile(t)}_resetShotMemory(){this._reactionTimer=0,this._blockReactionTimer=0,this._blockJumpUsed=!1,this._blockTargetX=0,this._blockAnticipatedHeight=0,this._serveTossRequested=!1,this._serveKickSent=!1,this._evaluatedTrajRef=null,this._receiveRole="tekong",this._receiveWillMiss=!1,this._receiveMissOffset={x:0,z:0},this._tossPlan=null,this._attackPlan=null,this._jumpInitiated=!1}onMatchEvent(t){var e,n,i,r,a;if(!(!t||!t.type))switch(t.type){case"SERVE_WAIT_ENTERED":case"POINT_SCORED":case"MATCH_STARTED":this._resetShotMemory();break;case"SERVE_TOSS_LAUNCHED":t.team===this.teamSide&&(this._serveKickSent=!1);break;case"SERVE_KICKED":this._reactionTimer=this.profile.reactionDelay*H.randFloat(.75,1.15),this._evaluatedTrajRef=null,this._tossPlan=null,this._attackPlan=null,this._jumpInitiated=!1;break;case"BALL_RECEIVED":this._reactionTimer=this.profile.reactionDelay*.65,this._evaluatedTrajRef=null,t.team===this.teamSide&&(this._tossPlan=null);break;case"BALL_TOSSED":if(this._evaluatedTrajRef=null,this._jumpInitiated=!1,t.team===this.enemySide){this._blockJumpUsed=!1,this._blockReactionTimer=this.profile.blockReactionDelay*H.randFloat(.8,1.25),this._blockAnticipatedHeight=((n=(e=t.trajectory)==null?void 0:e.apex)==null?void 0:n.y)??2.6;const o=((i=t.attackSpot)==null?void 0:i.x)??((a=(r=t.trajectory)==null?void 0:r.target)==null?void 0:a.x)??0,l=(1-this.profile.blockReadSkill)*H.randFloat(-.95,.95);this._blockTargetX=H.clamp(o+l,-2.55,2.55)}else this._attackPlan=null;break;case"ATTACK_JUMPED":if(t.team===this.enemySide&&!this._blockJumpUsed){const o=this.matchEngine.getBallSample();o&&Math.random()<this.profile.blockReadSkill*.55&&this._tryReactiveBlockJump(o.y>=2.5?"rolling":"scissors",o)}break;case"ATTACK_STARTED":t.team===this.enemySide&&!this._blockJumpUsed&&this._tryReactiveBlockJump(t.attackType,t.ballPos);break;case"BLOCK_COLLISION":this._reactionTimer=this.profile.reactionDelay*(t.blockingTeam===this.teamSide?.45:.9),this._evaluatedTrajRef=null,this._tossPlan=null,this._attackPlan=null,this._jumpInitiated=!1;break;case"ATTACK_LAUNCHED":case"NET_HIT":this._reactionTimer=this.profile.reactionDelay*H.randFloat(.8,1.2),this._evaluatedTrajRef=null,this._tossPlan=null,this._attackPlan=null,this._jumpInitiated=!1;break}}update(t,e,n){var c,h;if(!e||t<=0)return;this._patrolTime+=t,this._reactionTimer>0&&(this._reactionTimer=Math.max(0,this._reactionTimer-t)),this._blockReactionTimer>0&&(this._blockReactionTimer=Math.max(0,this._blockReactionTimer-t));const i=e.ball,r=i?{x:i.x,z:i.z}:{x:0,z:-this.sideSign*3};if(e.state===At.SERVE_WAIT){e.servingTeam===this.teamSide&&!this._serveTossRequested&&e.stateTimer>=this.profile.serveWaitDelay&&(this._serveTossRequested=!0,this.matchEngine.dispatchAction({type:"REQUEST_SERVE_TOSS",team:this.teamSide},n)),this._holdCurrentPositions(t,r);return}if(e.state===At.SERVE_TOSS){if(e.servingTeam===this.teamSide&&!this._serveKickSent&&!e.pendingServe&&e.ball&&e.elapsed>=.45){this._serveKickSent=!0;const u=this._decideServePlan(n);this.matchEngine.dispatchAction({type:"SERVE_KICK",team:this.teamSide,aimX:u.aimX,powerRatio:u.powerRatio},n)}this._holdCurrentPositions(t,r);return}if(e.state!==At.RALLY||!e.trajectory||!e.ball){this._holdCurrentPositions(t,r);return}const a=this.profile.moveSpeedScale,o={tekong:{x:0,z:this.sideSign*4.65,speed:.72*a},feeder:{x:-this.sideSign*1.4,z:this.sideSign*2.35,speed:.76*a},killer:{x:Math.sin(this._patrolTime*1.15)*.65,z:this.sideSign*.76,speed:.72*a}};if(e.rallyTouchTeam===this.enemySide?this._updateDefenseTactics(t,e,n,o):e.rallyTouchTeam===this.teamSide&&this._updateOffenseTactics(t,e,n,o),e.pendingAttack&&e.pendingAttack.team===this.teamSide||e.pendingJump&&e.pendingJump.team===this.teamSide){const u=((c=e.pendingAttack)==null?void 0:c.role)||((h=e.pendingJump)==null?void 0:h.role)||"killer",d=this.athletes[u];if(d){const p=e.pendingAttack?10:6,m=1-Math.exp(-p*t);d.position.x=H.lerp(d.position.x,e.ball.x,m),d.position.z=H.lerp(d.position.z,this.sideSign*Math.max(.58,Math.abs(e.ball.z)+.16),m),d.yaw=this.teamSide==="opponent"?0:Math.PI}}for(const u of["tekong","feeder","killer"]){const d=o[u];this.athletes[u].updateTowardsTarget(d.x,d.z,t,d.speed,r)}}_decideServePlan(t){const e=t==null?void 0:t[this.enemySide],n=this._findBestOpenLaneX(e,"deep"),i=this.profile.serveAimSkill,r=(1-i)*H.randFloat(-.65,.65),a=H.clamp(n/2.45*i+r,-.92,.92),[o,l]=this.profile.servePowerRange,c=H.randFloat(o,l);return{aimX:a,powerRatio:c}}_updateDefenseTactics(t,e,n,i){var l;const r=this.profile.moveSpeedScale,a=n==null?void 0:n[this.enemySide],o=((l=a==null?void 0:a.killer)==null?void 0:l.x)??0;if(e.touchCount===0||e.touchCount===1){i.killer={x:H.clamp(o*.55,-1.75,1.75),z:this.sideSign*.74,speed:.72*r},i.feeder={x:-this.sideSign*1.35,z:this.sideSign*2.55,speed:.72*r},i.tekong={x:-H.clamp(o*.25,-.85,.85),z:this.sideSign*4.85,speed:.72*r};return}if(e.touchCount===2){const c=e.ball,h=this._blockAnticipatedHeight>=2.65;this._blockReactionTimer<=0?i.killer={x:this._blockTargetX,z:this.sideSign*.64,speed:(h?.94:.84)*r}:i.killer={x:this.athletes.killer.position.x,z:this.sideSign*.74,speed:.4*r};const u=this._blockTargetX>=0?-1:1;if(i.tekong={x:H.clamp(u*1.15,-1.9,1.9),z:this.sideSign*(h?5.15:4.6),speed:.84*r},i.feeder={x:H.clamp(this._blockTargetX*.45+u*.35,-1.9,1.9),z:this.sideSign*(h?2.9:2.3),speed:.84*r},!this._blockJumpUsed&&!e.pendingAttack&&this._blockReactionTimer<=0&&c.vy<0&&c.y<=3.1&&c.y>=2.35){const d=this.athletes.killer,p=Math.abs(d.position.x-c.x);Math.abs(d.position.z)<Ee.BLOCK_ZONE_Z&&p<=.58&&Math.random()<this.profile.blockJumpTimingSkill*t*4.5&&(this._blockJumpUsed=!0,this.matchEngine.dispatchAction({type:"BLOCK_JUMP",team:this.teamSide,role:"killer"},n))}}}_tryReactiveBlockJump(t,e){if(!e)return;const n=this.athletes.killer;if(Math.abs(n.position.z)>=Ee.BLOCK_ZONE_Z)return;const i=t==="rolling"?1.12:.92,r=(t==="rolling"?1.42:1.18)*(.65+.45*this.profile.blockReadSkill);if(Math.abs(n.position.x-e.x)>r)return;const a=Math.min(.95,this.profile.blockJumpTimingSkill*i);Math.random()<=a&&(this._blockJumpUsed=!0,this.matchEngine.dispatchAction({type:"BLOCK_JUMP",team:this.teamSide,role:"killer"},null))}_updateOffenseTactics(t,e,n,i){var c;const r=this.profile.moveSpeedScale,a=e.ball,o=e.trajectory,l=o.target;if(e.touchCount===0){this._evaluatedTrajRef!==o&&this._prepareReceivePlan(o);const h=H.clamp(l.x,-2.95,2.95),u=this.sideSign*H.clamp(Math.abs(l.z),.62,Bt.HALF_LENGTH-.2);if(this._reactionTimer<=0){const p=H.clamp(h+(this._receiveWillMiss?this._receiveMissOffset.x:0),-3.05,3.05),m=this.sideSign*H.clamp(Math.abs(u+(this._receiveWillMiss?this._receiveMissOffset.z:0)),.55,Bt.HALF_LENGTH-.15);i[this._receiveRole]={x:p,z:m,speed:(this._receiveWillMiss?.66:.96)*r}}else{const p=this.athletes[this._receiveRole].position;i[this._receiveRole]={x:p.x,z:p.z,speed:.35*r}}this._receiveRole!=="feeder"&&(i.feeder={x:H.clamp(h*.25-this.sideSign*.75,-1.75,1.75),z:this.sideSign*2.15,speed:.84*r}),this._receiveRole!=="killer"&&(i.killer={x:H.clamp(-h*.35,-1.65,1.65),z:this.sideSign*1.45,speed:.82*r});const d=a.z*this.sideSign>.12;if(!this._receiveWillMiss&&d&&a.vy<0&&a.y<=1.16){const p=this.athletes[this._receiveRole],m=Math.hypot(p.position.x-a.x,p.position.z-a.z),_=Math.hypot(p.position.x-l.x,p.position.z-l.z),g=this.profile.receiveReach+p.getReceiveReachBonus();Math.min(m,_)<=g&&this.matchEngine.dispatchAction({type:"RECEIVE",team:this.teamSide,role:this._receiveRole},n)}return}if(e.touchCount===1){this._tossPlan||(this._tossPlan=this._decideTossPlan(n,l));const h=this._tossPlan.setterRole,u=this._tossPlan.attackerRole;i[h]={x:H.clamp(l.x,-2.55,2.55),z:this.sideSign*H.clamp(Math.abs(l.z),.9,4.8),speed:.98*r},i[u]={x:H.clamp(this._tossPlan.tossData.targetX,-2.2,2.2),z:this.sideSign*1.55,speed:.9*r};const d=this.athletes[h],p=Math.hypot(d.position.x-a.x,d.position.z-a.z);a.vy<0&&a.y<=1.38&&p<=1.9+d.getReceiveReachBonus()&&this.matchEngine.dispatchAction({type:"TOSS",team:this.teamSide,role:h,tossData:this._tossPlan.tossData},n);return}if(e.touchCount===2&&!e.pendingAttack){const h=((c=this._tossPlan)==null?void 0:c.attackerRole)||"killer",u=e.tossTarget||{x:l.x,z:this.sideSign*.98};i[h]={x:H.clamp(u.x,-2.45,2.45),z:this.sideSign*H.clamp(Math.abs(u.z)+.16,.65,2.3),speed:.98*r};for(const y of["tekong","feeder","killer"])y!==h&&(i[y]={x:y==="tekong"?0:-Math.sign(u.x||1)*1.15,z:this.sideSign*(y==="tekong"?4.35:2.55),speed:.78*r});this._attackPlan||(this._attackPlan=this._decideAttackPlan(n,u));const d=this.athletes[h],p=Math.hypot(d.position.x-a.x,d.position.z-a.z),m=fo(a.y,d.stats),_=!!(e.pendingJump&&e.pendingJump.team===this.teamSide);if(!_&&!this._jumpInitiated&&p<=2.35&&a.vy<=2.4&&a.y>=1.85&&a.y<=4.35){this._jumpInitiated=!0,this.matchEngine.dispatchAction({type:"ATTACK_JUMP",team:this.teamSide,role:h},n);return}const g=_&&e.pendingJump.elapsed>=.18&&a.vy<=1.25,f=!_&&a.vy<0&&a.y<=2.15;if(p<=2.35&&(g||f)){const y=this._pickExecutableAttackType(this._attackPlan.preferredType,m,a.y);y&&(this.matchEngine.dispatchAction({type:"ATTACK",team:this.teamSide,role:h,attackType:y,aimX:this._attackPlan.aimX,intentionalOutBias:this._attackPlan.intentionalOutBias},n),this._attackPlan=null)}}}_prepareReceivePlan(t){this._evaluatedTrajRef=t;const e=t.target;let n="tekong",i=1/0;for(const o of["tekong","feeder","killer"]){const l=this.athletes[o],c=Math.hypot(l.position.x-e.x,l.position.z-e.z),h=Math.abs(e.z);let u=0;o==="tekong"&&h>=3.2&&(u=-.45),o==="feeder"&&h>=1.7&&h<3.6&&(u=-.35),o==="killer"&&h<1.9&&(u=-.35);const d=c+u;d<i&&(i=d,n=o)}this._receiveRole=n;const r=t.shotType==="ROLLING"||t.shotType==="BLAST_THROUGH"||t.shotType==="STUFF_BLOCK"||t.flightTime<.72,a=this.profile.receiveMissRate*(r?1.65:.7);if(this._receiveWillMiss=Math.random()<a,this._receiveWillMiss){const o=H.randFloat(0,Math.PI*2);this._receiveMissOffset={x:Math.cos(o)*1.15,z:Math.sin(o)*.95}}else this._receiveMissOffset={x:0,z:0}}_decideTossPlan(t,e){const n=t==null?void 0:t[this.enemySide];let i="feeder";const r=Math.hypot(this.athletes.feeder.position.x-e.x,this.athletes.feeder.position.z-e.z);r>2.8&&Math.hypot(this.athletes.tekong.position.x-e.x,this.athletes.tekong.position.z-e.z)+.6<r&&(i="tekong");const a=i==="killer"?"feeder":"killer";let o=null;if(n){let d=1/0;for(const p of["killer","feeder","tekong"]){const m=n[p];if(!m)continue;const _=Math.abs(m.z);_<2.2&&_<d&&(d=_,o=m.x)}}let l;o!==null&&Math.random()<this.profile.openSpaceAwareness?l=(o>=0?-1:1)*H.randFloat(1.05,1.95):l=H.randFloat(-1.65,1.65);let c=this.profile.highTossPreference;o!==null&&Math.abs(o-l)<1?c-=.24*this.profile.openSpaceAwareness:c+=.14*this.profile.openSpaceAwareness;const h=Math.random()<H.clamp(c,.22,.88),u=h?{flightTime:H.randFloat(1.42,1.56),peakY:H.randFloat(3.75,4.18),heightRatio:H.randFloat(.84,.94),targetX:l,targetZ:this.sideSign*.94,typeLabel:"CPU HIGH LOB",courseLabel:l<-.5?"LEFT":l>.5?"RIGHT":"CENTER"}:{flightTime:H.randFloat(.96,1.12),peakY:H.randFloat(2.25,2.65),heightRatio:H.randFloat(.28,.46),targetX:l,targetZ:this.sideSign*.88,typeLabel:"CPU QUICK TOSS",courseLabel:l<-.5?"LEFT":l>.5?"RIGHT":"CENTER"};return{setterRole:i,attackerRole:a,chooseHighLob:h,tossData:u}}_decideAttackPlan(t,e){const n=t==null?void 0:t[this.enemySide],i=this._tossPlan?this._tossPlan.chooseHighLob:!0;let r=!1;if(n)for(const m of["killer","feeder","tekong"]){const _=n[m];if(_&&Math.abs(_.z)<Ee.BLOCK_ZONE_Z+.35&&Math.abs(_.x-e.x)<.82){r=!0;break}}const a={...this.profile.attackWeights};i?r&&Math.random()<this.profile.openSpaceAwareness&&(a.scissors*=1.35):(a.rolling=0,a.scissors=1);const o=a.rolling+a.scissors||1,l=Math.random()*o<a.rolling?"rolling":"scissors",c=this._findBestOpenLaneX(n,"deep"),h=this.profile.openSpaceAwareness,u=H.randFloat(-.85,.85),d=H.clamp(H.lerp(u,c/2.65,h),-.94,.94),p=Math.random()<this.profile.attackErrorRate?Math.random()<.5?.82:-.82:0;return{preferredType:l,aimX:d,intentionalOutBias:p}}_pickExecutableAttackType(t,e,n){return t==="rolling"?e.rolling&&n>=2.55?"rolling":e.scissors&&n<=2.48?"scissors":null:e.scissors&&n<=3.15&&n>=1.5?"scissors":e.rolling&&n>=2.65?"rolling":null}_findBestOpenLaneX(t,e="deep"){const n=[-2.35,-1.25,0,1.25,2.35];if(!t)return n[Math.floor(Math.random()*n.length)];const r=(this.enemySide==="player"?1:-1)*(e==="front"?2.1:4.55);let a=0,o=-1/0;for(const l of n){let c=1/0;for(const h of["tekong","feeder","killer"]){const u=t[h];if(!u)continue;const d=Math.hypot(u.x-l,(u.z-r)*.75);d<c&&(c=d)}c>o&&(o=c,a=l)}return a}_holdCurrentPositions(t,e){for(const n of["tekong","feeder","killer"]){const i=this.athletes[n];i.updateTowardsTarget(i.position.x,i.position.z,t,.4,e)}}}class z0{constructor(t={}){this.callbacks={onAttack:t.onAttack||null,onJump:t.onJump||null,onReceive:t.onReceive||null,onBlock:t.onBlock||null,onSwitchRole:t.onSwitchRole||null,onServeAction:t.onServeAction||null,onRematch:t.onRematch||null},this.mode="idle",this.availability={tap:!1,scissors:!1,rolling:!1,ballHeight:0},this.inAttackReach=!1,this.isAirborne=!1,this.inBlockZone=!1,this._serveCanTrigger=!1,this._calloutTimeout=null,this._cutinTimeout=null,this._injectStyles(),this._buildDOM(),this._bindKeyboard(),this.setMode("idle")}_injectStyles(){if(document.getElementById("landscape-hud-styles"))return;const t=document.createElement("style");t.id="landscape-hud-styles",t.textContent=`
      #landscape-hud {
        position: fixed;
        inset: 0;
        z-index: 40;
        pointer-events: none;
        user-select: none;
        -webkit-user-select: none;
        touch-action: none;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Hiragino Sans", "Noto Sans JP", sans-serif;
      }

      /* 左上ロール＆フェーズ表示 */
      .hud-top-left {
        position: absolute;
        top: max(10px, env(safe-area-inset-top));
        left: max(14px, env(safe-area-inset-left));
        display: flex;
        align-items: center;
        gap: 8px;
      }

      .hud-pill {
        padding: 5px 11px;
        border-radius: 999px;
        background: rgba(11, 15, 23, 0.78);
        border: 1px solid rgba(148, 163, 184, 0.3);
        backdrop-filter: blur(8px);
        -webkit-backdrop-filter: blur(8px);
        color: #f8fafc;
        font-size: 11px;
        font-weight: 700;
        letter-spacing: 0.04em;
        display: flex;
        align-items: center;
        gap: 6px;
      }

      .hud-role-dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: #38bdf8;
        box-shadow: 0 0 8px currentColor;
      }

      /* ===== 画面上部中央：コンパクト・スコアボード ===== */
      .hud-scoreboard {
        position: absolute;
        top: max(8px, env(safe-area-inset-top));
        left: 50%;
        transform: translateX(-50%);
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 4px;
      }

      .hud-score-main {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 5px 14px;
        border-radius: 14px;
        background: rgba(9, 13, 21, 0.86);
        border: 1px solid rgba(148, 163, 184, 0.32);
        box-shadow: 0 6px 20px rgba(0, 0, 0, 0.42);
        backdrop-filter: blur(10px);
        -webkit-backdrop-filter: blur(10px);
      }

      .hud-team-col {
        display: flex;
        align-items: center;
        gap: 7px;
      }

      .hud-team-tag {
        font-size: 11px;
        font-weight: 800;
        letter-spacing: 0.06em;
        padding: 2px 6px;
        border-radius: 6px;
      }

      .hud-team-tag.player {
        background: rgba(56, 189, 248, 0.22);
        color: #7dd3fc;
        border: 1px solid rgba(56, 189, 248, 0.45);
      }

      .hud-team-tag.opponent {
        background: rgba(239, 68, 68, 0.22);
        color: #fca5a5;
        border: 1px solid rgba(239, 68, 68, 0.45);
      }

      .hud-set-dots {
        display: flex;
        gap: 3px;
      }

      .hud-set-dot {
        width: 7px;
        height: 7px;
        border-radius: 50%;
        border: 1.5px solid rgba(148, 163, 184, 0.5);
        background: transparent;
      }

      .hud-set-dot.won-player {
        background: #38bdf8;
        border-color: #bae6fd;
        box-shadow: 0 0 6px #38bdf8;
      }

      .hud-set-dot.won-opponent {
        background: #ef4444;
        border-color: #fecaca;
        box-shadow: 0 0 6px #ef4444;
      }

      .hud-score-num {
        font-size: 22px;
        font-weight: 900;
        min-width: 28px;
        text-align: center;
        line-height: 1;
        color: #ffffff;
        font-variant-numeric: tabular-nums;
      }

      .hud-score-center {
        display: flex;
        flex-direction: column;
        align-items: center;
        min-width: 54px;
      }

      .hud-set-label {
        font-size: 9px;
        font-weight: 800;
        color: #94a3b8;
        letter-spacing: 0.08em;
      }

      .hud-deuce-badge {
        display: none;
        margin-top: 1px;
        padding: 1px 6px;
        border-radius: 999px;
        background: rgba(244, 63, 94, 0.28);
        border: 1px solid #fb7185;
        color: #ffe4e6;
        font-size: 8px;
        font-weight: 900;
        letter-spacing: 0.08em;
      }

      .hud-deuce-badge.is-active {
        display: inline-block;
      }

      .hud-serve-icon {
        width: 14px;
        height: 14px;
        border-radius: 50%;
        background: radial-gradient(circle at 35% 30%, #fef08a, #d97706);
        border: 1.5px solid #fffbeb;
        box-shadow: 0 0 9px rgba(250, 204, 21, 0.85);
        opacity: 0;
        transform: scale(0.5);
        transition: opacity 160ms ease, transform 160ms ease;
      }

      .hud-serve-icon.is-serving {
        opacity: 1;
        transform: scale(1);
      }

      .hud-score-sub {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 3px 11px;
        border-radius: 999px;
        background: rgba(11, 15, 23, 0.74);
        border: 1px solid rgba(148, 163, 184, 0.22);
        font-size: 10px;
        font-weight: 700;
        color: #cbd5e1;
      }

      .hud-sub-group {
        display: flex;
        align-items: center;
        gap: 4px;
      }

      .hud-pip {
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: rgba(148, 163, 184, 0.26);
        transition: background 120ms ease, box-shadow 120ms ease;
      }

      .hud-pip.serve-on {
        background: #facc15;
        box-shadow: 0 0 6px rgba(250, 204, 21, 0.8);
      }

      .hud-pip.touch-player {
        background: #38bdf8;
        box-shadow: 0 0 6px #38bdf8;
      }

      .hud-pip.touch-opponent {
        background: #f87171;
        box-shadow: 0 0 6px #f87171;
      }

      .hud-pip.touch-danger {
        background: #facc15;
        box-shadow: 0 0 8px #facc15;
      }

      /* ===== 得点時・セット決着時の大型カットイン ===== */
      .hud-cutin {
        position: absolute;
        left: 0;
        right: 0;
        top: 34%;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 16px 24px;
        background: linear-gradient(
          90deg,
          rgba(9, 13, 21, 0) 0%,
          rgba(9, 13, 21, 0.92) 18%,
          rgba(9, 13, 21, 0.92) 82%,
          rgba(9, 13, 21, 0) 100%
        );
        border-top: 2px solid #fde047;
        border-bottom: 2px solid #fde047;
        opacity: 0;
        transform: skewX(-10deg) translateX(-48px) scale(0.9);
        transition: opacity 180ms ease-out, transform 240ms cubic-bezier(0.16, 1, 0.3, 1);
      }

      .hud-cutin.is-visible {
        opacity: 1;
        transform: skewX(-10deg) translateX(0) scale(1);
      }

      .hud-cutin-title {
        font-size: clamp(28px, 5vw, 44px);
        font-weight: 950;
        font-style: italic;
        letter-spacing: 0.08em;
        line-height: 1.05;
        color: #fde047;
        text-shadow: 0 4px 18px rgba(0, 0, 0, 0.78), 0 0 22px rgba(253, 224, 71, 0.45);
      }

      .hud-cutin-sub {
        margin-top: 4px;
        font-size: 13px;
        font-weight: 800;
        letter-spacing: 0.08em;
        color: #f8fafc;
        transform: skewX(10deg);
      }

      /* 中央上部の小型コールアウト */
      .hud-callout {
        position: absolute;
        top: 17%;
        left: 50%;
        transform: translate(-50%, -10px) scale(0.92);
        padding: 8px 18px;
        border-radius: 12px;
        background: rgba(9, 13, 21, 0.86);
        border: 1.5px solid #38bdf8;
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.5);
        text-align: center;
        opacity: 0;
        transition: opacity 140ms ease-out, transform 170ms cubic-bezier(0.22, 1, 0.36, 1);
      }

      .hud-callout.is-visible {
        opacity: 1;
        transform: translate(-50%, 0) scale(1);
      }

      .hud-callout-title {
        font-size: 16px;
        font-weight: 900;
        letter-spacing: 0.05em;
        color: #ffffff;
      }

      .hud-callout-sub {
        margin-top: 2px;
        font-size: 10px;
        font-weight: 600;
        color: #cbd5e1;
      }

      /* ===== 右下アクションドック ===== */
      .hud-action-dock {
        position: absolute;
        right: max(16px, env(safe-area-inset-right));
        bottom: max(16px, env(safe-area-inset-bottom));
        display: flex;
        align-items: flex-end;
        gap: 12px;
      }

      .hud-cluster {
        display: none;
        align-items: flex-end;
        gap: 10px;
      }

      .hud-cluster.is-active {
        display: flex;
      }

      /* ボール高さインジケーター（2.5m ROLLING解禁ライン） */
      .hud-height-meter {
        width: 42px;
        height: 118px;
        padding: 5px 4px;
        border-radius: 12px;
        background: rgba(11, 15, 23, 0.8);
        border: 1px solid rgba(148, 163, 184, 0.28);
        backdrop-filter: blur(6px);
        -webkit-backdrop-filter: blur(6px);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: space-between;
      }

      .hud-height-track {
        position: relative;
        width: 11px;
        height: 78px;
        border-radius: 999px;
        background: rgba(30, 41, 59, 0.9);
        overflow: hidden;
        border: 1px solid rgba(148, 163, 184, 0.25);
      }

      .hud-height-fill {
        position: absolute;
        left: 0;
        right: 0;
        bottom: 0;
        height: 0%;
        background: linear-gradient(to top, #38bdf8 0%, #fbbf24 55%, #f43f5e 100%);
        transition: height 40ms linear;
      }

      .hud-height-threshold {
        position: absolute;
        left: -2px;
        right: -2px;
        bottom: 59.5%;
        height: 2px;
        background: #fb7185;
        box-shadow: 0 0 6px #f43f5e;
      }

      .hud-height-val {
        font-size: 10px;
        font-weight: 800;
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        color: #e2e8f0;
      }

      .hud-height-tag {
        font-size: 8px;
        font-weight: 700;
        color: #fb7185;
      }

      /* 横3連ボタンコンテナ（アタック・守備共通） */
      .hud-attack-col {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 7px;
      }

      .hud-air-status {
        width: 100%;
        padding: 4px 10px;
        border-radius: 999px;
        background: rgba(11, 15, 23, 0.82);
        border: 1px solid rgba(148, 163, 184, 0.3);
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 10px;
        font-weight: 800;
        color: #cbd5e1;
      }

      .hud-air-status.is-airborne {
        border-color: #fde047;
        color: #fef08a;
        box-shadow: 0 0 12px rgba(250, 204, 21, 0.35);
      }

      .hud-air-track {
        position: relative;
        flex: 1;
        height: 6px;
        border-radius: 999px;
        background: rgba(30, 41, 59, 0.9);
        overflow: hidden;
      }

      .hud-air-sweet {
        position: absolute;
        left: 32%;
        width: 36%;
        top: 0;
        bottom: 0;
        background: rgba(250, 204, 21, 0.35);
      }

      .hud-air-fill {
        position: relative;
        width: 0%;
        height: 100%;
        border-radius: 999px;
        background: linear-gradient(90deg, #38bdf8, #fde047, #f43f5e);
        transition: width 30ms linear;
      }

      .hud-btn-row {
        display: flex;
        flex-direction: row;
        align-items: flex-end;
        gap: 10px;
      }

      .hud-btn {
        pointer-events: auto;
        position: relative;
        width: 78px;
        height: 78px;
        border-radius: 50%;
        border: 2px solid rgba(148, 163, 184, 0.28);
        background: rgba(15, 23, 42, 0.72);
        color: rgba(226, 232, 240, 0.45);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 1px;
        cursor: pointer;
        touch-action: none;
        backdrop-filter: blur(6px);
        -webkit-backdrop-filter: blur(6px);
        transition: transform 90ms ease, box-shadow 130ms ease, border-color 130ms ease,
          background 130ms ease, opacity 130ms ease, color 130ms ease;
        opacity: 0.42;
        filter: saturate(0.35);
      }

      .hud-btn:active {
        transform: scale(0.92);
      }

      .hud-btn.btn-jump {
        width: 84px;
        height: 84px;
        margin-bottom: 6px;
      }

      .hud-btn-key {
        font-size: 9px;
        font-weight: 700;
        opacity: 0.76;
      }

      .hud-btn-name {
        font-size: 13px;
        font-weight: 900;
        letter-spacing: 0.02em;
        line-height: 1.1;
      }

      .hud-btn-sub {
        font-size: 9px;
        font-weight: 700;
        opacity: 0.88;
      }

      .hud-btn.is-ready {
        opacity: 1;
        filter: saturate(1.15);
        color: #ffffff;
      }

      .hud-btn.btn-jump.is-ready {
        background: radial-gradient(circle at 35% 30%, rgba(16, 185, 129, 0.95), rgba(4, 120, 87, 0.9));
        border-color: #6ee7b7;
        box-shadow: 0 0 22px rgba(16, 185, 129, 0.72), inset 0 0 12px rgba(255, 255, 255, 0.28);
      }

      .hud-btn.btn-jump.is-airborne {
        opacity: 0.92;
        filter: saturate(1.1);
        color: #fef08a;
        background: radial-gradient(circle at 35% 30%, rgba(234, 179, 8, 0.45), rgba(113, 63, 18, 0.65));
        border-color: #fde047;
        box-shadow: 0 0 16px rgba(250, 204, 21, 0.45);
      }

      .hud-btn.btn-scissors.is-ready {
        background: radial-gradient(circle at 35% 30%, rgba(14, 165, 233, 0.96), rgba(29, 78, 216, 0.9));
        border-color: #7dd3fc;
        box-shadow: 0 0 24px rgba(56, 189, 248, 0.78), inset 0 0 12px rgba(255, 255, 255, 0.28);
        animation: atk-pulse 0.7s ease-in-out infinite;
      }

      .hud-btn.btn-rolling.is-ready {
        background: radial-gradient(circle at 35% 30%, rgba(244, 63, 94, 0.96), rgba(180, 83, 9, 0.92));
        border-color: #fde047;
        box-shadow: 0 0 26px rgba(244, 63, 94, 0.88), 0 0 12px rgba(253, 224, 71, 0.7),
          inset 0 0 14px rgba(255, 255, 255, 0.3);
        animation: atk-pulse 0.65s ease-in-out infinite;
      }

      @keyframes atk-pulse {
        0%, 100% { transform: scale(1); }
        50% { transform: scale(1.06); }
      }

      .hud-btn.btn-receive.is-ready {
        background: radial-gradient(circle at 35% 30%, rgba(56, 189, 248, 0.9), rgba(3, 105, 161, 0.86));
        border-color: #bae6fd;
        box-shadow: 0 0 18px rgba(56, 189, 248, 0.55);
      }

      .hud-btn.btn-block.is-ready {
        background: radial-gradient(circle at 35% 30%, rgba(249, 115, 22, 0.92), rgba(154, 52, 18, 0.88));
        border-color: #fed7aa;
        box-shadow: 0 0 20px rgba(249, 115, 22, 0.65);
      }

      .hud-btn.btn-switch.is-ready {
        background: radial-gradient(circle at 35% 30%, rgba(99, 102, 241, 0.88), rgba(49, 46, 129, 0.88));
        border-color: #c7d2fe;
        box-shadow: 0 0 16px rgba(99, 102, 241, 0.5);
      }

      /* サーブクラスター */
      .hud-serve-box {
        display: flex;
        flex-direction: column;
        align-items: flex-end;
        gap: 8px;
      }

      .hud-serve-guide {
        padding: 7px 13px;
        border-radius: 12px;
        background: rgba(11, 15, 23, 0.82);
        border: 1.5px solid rgba(250, 204, 21, 0.55);
        color: #fef08a;
        font-size: 11px;
        font-weight: 800;
        text-align: right;
        line-height: 1.4;
        backdrop-filter: blur(6px);
        -webkit-backdrop-filter: blur(6px);
      }

      .hud-serve-btn {
        pointer-events: auto;
        width: 96px;
        height: 96px;
        border-radius: 50%;
        border: 2.5px solid #fde047;
        background: radial-gradient(circle at 35% 30%, rgba(250, 204, 21, 0.95), rgba(180, 83, 9, 0.92));
        color: #ffffff;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 2px;
        cursor: pointer;
        touch-action: none;
        box-shadow: 0 0 24px rgba(250, 204, 21, 0.68), inset 0 0 14px rgba(255, 255, 255, 0.3);
        transition: transform 90ms ease, opacity 130ms ease;
      }

      .hud-serve-btn:active {
        transform: scale(0.92);
      }

      .hud-serve-btn.is-disabled {
        opacity: 0.38;
        filter: saturate(0.3);
        box-shadow: none;
      }

      .hud-serve-btn.is-compact {
        width: 72px;
        height: 72px;
        opacity: 0.85;
      }

      /* 画面タップ式サーブレシーブプロンプト */
      .hud-receive-tap-hint {
        display: none;
        padding: 12px 18px;
        border-radius: 14px;
        background: rgba(14, 165, 233, 0.22);
        border: 2px solid rgba(56, 189, 248, 0.88);
        color: #e0f2fe;
        font-size: 13px;
        font-weight: 900;
        text-align: center;
        line-height: 1.4;
        backdrop-filter: blur(6px);
        -webkit-backdrop-filter: blur(6px);
        box-shadow: 0 0 24px rgba(56, 189, 248, 0.45);
        animation: atk-pulse 0.85s ease-in-out infinite;
      }

      .hud-receive-tap-hint.is-active {
        display: block;
      }

      .hud-receive-tap-hint span {
        display: block;
        font-size: 10px;
        font-weight: 700;
        color: #bae6fd;
        margin-top: 2px;
      }

      /* トスモード時プロンプト */
      .hud-toss-hint {
        display: none;
        padding: 11px 16px;
        border-radius: 14px;
        background: rgba(245, 158, 11, 0.2);
        border: 1.5px solid rgba(251, 191, 36, 0.78);
        color: #fef3c7;
        font-size: 12px;
        font-weight: 800;
        text-align: center;
        line-height: 1.45;
        backdrop-filter: blur(6px);
        -webkit-backdrop-filter: blur(6px);
        box-shadow: 0 4px 18px rgba(0, 0, 0, 0.35);
      }

      .hud-toss-hint.is-active {
        display: block;
      }

      .hud-toss-hint span {
        display: block;
        font-size: 10px;
        font-weight: 600;
        color: #fde68a;
        margin-top: 2px;
      }

      /* ===== 試合終了リザルトオーバーレイ ===== */
      .hud-result-overlay {
        position: absolute;
        inset: 0;
        display: none;
        align-items: center;
        justify-content: center;
        background: rgba(6, 10, 18, 0.78);
        backdrop-filter: blur(8px);
        -webkit-backdrop-filter: blur(8px);
        pointer-events: auto;
      }

      .hud-result-overlay.is-visible {
        display: flex;
      }

      .hud-result-card {
        width: min(440px, 90vw);
        padding: 20px 24px;
        border-radius: 18px;
        background: linear-gradient(160deg, rgba(15, 23, 42, 0.96), rgba(9, 13, 21, 0.98));
        border: 1.5px solid rgba(148, 163, 184, 0.38);
        box-shadow: 0 20px 50px rgba(0, 0, 0, 0.65);
        color: #f8fafc;
        text-align: center;
      }

      .hud-result-banner {
        font-size: 30px;
        font-weight: 950;
        font-style: italic;
        letter-spacing: 0.08em;
      }

      .hud-result-sets {
        margin-top: 6px;
        font-size: 22px;
        font-weight: 900;
        letter-spacing: 0.08em;
        color: #e2e8f0;
      }

      .hud-result-history {
        margin-top: 10px;
        display: flex;
        justify-content: center;
        gap: 8px;
        flex-wrap: wrap;
      }

      .hud-result-set-chip {
        padding: 4px 10px;
        border-radius: 8px;
        background: rgba(30, 41, 59, 0.85);
        border: 1px solid rgba(148, 163, 184, 0.25);
        font-size: 11px;
        font-weight: 700;
        color: #cbd5e1;
      }

      .hud-result-stats {
        margin-top: 14px;
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 8px;
      }

      .hud-stat-cell {
        padding: 8px 6px;
        border-radius: 10px;
        background: rgba(15, 23, 42, 0.72);
        border: 1px solid rgba(148, 163, 184, 0.2);
      }

      .hud-stat-label {
        font-size: 9px;
        font-weight: 700;
        color: #94a3b8;
        letter-spacing: 0.05em;
      }

      .hud-stat-val {
        margin-top: 3px;
        font-size: 16px;
        font-weight: 900;
        color: #f8fafc;
      }

      .hud-rematch-btn {
        margin-top: 16px;
        width: 100%;
        padding: 12px 16px;
        border: none;
        border-radius: 12px;
        background: linear-gradient(135deg, #0ea5e9, #2563eb);
        color: #ffffff;
        font-size: 14px;
        font-weight: 900;
        letter-spacing: 0.08em;
        cursor: pointer;
        box-shadow: 0 8px 20px rgba(37, 99, 235, 0.45);
      }

      .hud-rematch-btn:active {
        transform: scale(0.97);
      }
    `,document.head.appendChild(t)}_buildDOM(){this.root=document.createElement("div"),this.root.id="landscape-hud",this.topLeft=document.createElement("div"),this.topLeft.className="hud-top-left",this.phasePill=document.createElement("div"),this.phasePill.className="hud-pill",this.roleDot=document.createElement("span"),this.roleDot.className="hud-role-dot",this.phaseText=document.createElement("span"),this.phaseText.textContent="READY",this.phasePill.append(this.roleDot,this.phaseText),this.topLeft.appendChild(this.phasePill),this.root.appendChild(this.topLeft),this.scoreboard=document.createElement("div"),this.scoreboard.className="hud-scoreboard";const t=document.createElement("div");t.className="hud-score-main";const e=document.createElement("div");e.className="hud-team-col",this.playerServeIcon=document.createElement("span"),this.playerServeIcon.className="hud-serve-icon";const n=document.createElement("span");n.className="hud-team-tag player",n.textContent="YOU",this.playerSetDots=[this._makeEl("span","hud-set-dot"),this._makeEl("span","hud-set-dot")];const i=this._makeEl("div","hud-set-dots");i.append(...this.playerSetDots),this.playerScoreEl=this._makeEl("span","hud-score-num","0"),e.append(this.playerServeIcon,n,i,this.playerScoreEl);const r=document.createElement("div");r.className="hud-score-center",this.setLabelEl=this._makeEl("span","hud-set-label","SET 1"),this.deuceBadgeEl=this._makeEl("span","hud-deuce-badge","DEUCE"),r.append(this.setLabelEl,this.deuceBadgeEl);const a=document.createElement("div");a.className="hud-team-col",this.oppScoreEl=this._makeEl("span","hud-score-num","0"),this.oppSetDots=[this._makeEl("span","hud-set-dot"),this._makeEl("span","hud-set-dot")];const o=this._makeEl("div","hud-set-dots");o.append(...this.oppSetDots);const l=document.createElement("span");l.className="hud-team-tag opponent",l.textContent="CPU",this.oppServeIcon=document.createElement("span"),this.oppServeIcon.className="hud-serve-icon",a.append(this.oppScoreEl,o,l,this.oppServeIcon),t.append(e,r,a);const c=this._makeEl("div","hud-score-sub"),h=this._makeEl("div","hud-sub-group");this.serveLabelEl=this._makeEl("span","","YOU SRV"),this.servePip=this._makeEl("span","hud-pip serve-on"),h.append(this.servePip,this.serveLabelEl);const u=this._makeEl("span","","|");u.style.opacity="0.35";const d=this._makeEl("div","hud-sub-group");this.touchLabelEl=this._makeEl("span","","TOUCH 0/3"),this.touchPips=[this._makeEl("span","hud-pip"),this._makeEl("span","hud-pip"),this._makeEl("span","hud-pip")],d.append(this.touchLabelEl,...this.touchPips),c.append(h,u,d),this.scoreboard.append(t,c),this.root.appendChild(this.scoreboard),this.cutinEl=this._makeEl("div","hud-cutin"),this.cutinTitle=this._makeEl("div","hud-cutin-title"),this.cutinSub=this._makeEl("div","hud-cutin-sub"),this.cutinEl.append(this.cutinTitle,this.cutinSub),this.root.appendChild(this.cutinEl),this.calloutEl=this._makeEl("div","hud-callout"),this.calloutTitle=this._makeEl("div","hud-callout-title"),this.calloutSub=this._makeEl("div","hud-callout-sub"),this.calloutEl.append(this.calloutTitle,this.calloutSub),this.root.appendChild(this.calloutEl),this.actionDock=this._makeEl("div","hud-action-dock"),this.attackCluster=this._makeEl("div","hud-cluster");const p=this._makeEl("div","hud-height-meter"),m=this._makeEl("div","hud-height-tag","2.5m+"),_=this._makeEl("div","hud-height-track");this.heightFill=this._makeEl("div","hud-height-fill");const g=this._makeEl("div","hud-height-threshold");_.append(this.heightFill,g),this.heightVal=this._makeEl("div","hud-height-val","0.0m"),p.append(m,_,this.heightVal);const f=this._makeEl("div","hud-attack-col");this.airStatusEl=this._makeEl("div","hud-air-status"),this.airStatusLabel=this._makeEl("span","","1st ジャンプ");const y=this._makeEl("div","hud-air-track"),v=this._makeEl("div","hud-air-sweet");this.airFill=this._makeEl("div","hud-air-fill"),y.append(v,this.airFill),this.airStatusEl.append(this.airStatusLabel,y);const x=this._makeEl("div","hud-btn-row");this.btnScissors=this._createButton({className:"hud-btn btn-scissors",keyHint:"J",label:"シザース",sub:"跳んで発動",onPress:()=>this._triggerAttack("scissors")}),this.btnJump=this._createButton({className:"hud-btn btn-jump is-ready",keyHint:"K / SPC",label:"ジャンプ",sub:"1st 跳躍",onPress:()=>this._triggerJump()}),this.btnRolling=this._createButton({className:"hud-btn btn-rolling",keyHint:"L",label:"ローリング",sub:"2.5m+跳躍",onPress:()=>this._triggerAttack("rolling")}),x.append(this.btnScissors,this.btnJump,this.btnRolling),f.append(this.airStatusEl,x),this.attackCluster.append(p,f),this.defenseCluster=this._makeEl("div","hud-cluster");const w=this._makeEl("div","hud-btn-row");this.btnReceive=this._createButton({className:"hud-btn btn-receive is-ready",keyHint:"J",label:"RECEIVE",sub:"レシーブ",onPress:()=>this.callbacks.onReceive&&this.callbacks.onReceive()}),this.btnBlock=this._createButton({className:"hud-btn btn-block is-ready",keyHint:"K",label:"BLOCK",sub:"ネット際",onPress:()=>this.callbacks.onBlock&&this.callbacks.onBlock()}),this.btnSwitch=this._createButton({className:"hud-btn btn-switch is-ready",keyHint:"SPACE",label:"切替",sub:"前衛⇔後衛",onPress:()=>this.callbacks.onSwitchRole&&this.callbacks.onSwitchRole()}),w.append(this.btnReceive,this.btnBlock,this.btnSwitch),this.defenseCluster.appendChild(w),this.serveCluster=this._makeEl("div","hud-cluster");const E=this._makeEl("div","hud-serve-box");this.serveGuideEl=this._makeEl("div","hud-serve-guide","タップまたはボタンでトス要求"),this.btnServe=document.createElement("button"),this.btnServe.type="button",this.btnServe.className="hud-serve-btn",this.btnServeKey=this._makeEl("span","hud-btn-key","[SPACE / J]"),this.btnServeLabel=this._makeEl("span","hud-btn-name","SERVE TOSS"),this.btnServeLabel.style.fontSize="12px",this.btnServeSub=this._makeEl("span","hud-btn-sub","トス要求"),this.btnServe.append(this.btnServeKey,this.btnServeLabel,this.btnServeSub),this.btnServe.addEventListener("pointerdown",C=>{C.preventDefault(),C.stopPropagation(),this._triggerServeAction()},{passive:!1}),E.append(this.serveGuideEl,this.btnServe),this.serveCluster.appendChild(E),this.receiveTapHintEl=this._makeEl("div","hud-receive-tap-hint"),this.receiveTapHintEl.innerHTML="TAP TO RECEIVE!<span>タイミングよく画面タップでレシーブ（PC: SPACE / J）</span>",this.tossHintEl=this._makeEl("div","hud-toss-hint"),this.tossHintEl.innerHTML="▲ 右半面を上スワイプでトス<span>小/速=クイック ・ 大/長=高ロブ(2.5m+ローリング) ・ 左右=コース</span>",this.actionDock.append(this.attackCluster,this.defenseCluster,this.serveCluster,this.receiveTapHintEl,this.tossHintEl),this.root.appendChild(this.actionDock),this.resultOverlay=this._makeEl("div","hud-result-overlay");const R=this._makeEl("div","hud-result-card");this.resultBannerEl=this._makeEl("div","hud-result-banner","VICTORY!"),this.resultSetsEl=this._makeEl("div","hud-result-sets","2 - 0"),this.resultHistoryEl=this._makeEl("div","hud-result-history"),this.resultStatsEl=this._makeEl("div","hud-result-stats"),this.rematchBtn=document.createElement("button"),this.rematchBtn.type="button",this.rematchBtn.className="hud-rematch-btn",this.rematchBtn.textContent="PLAY AGAIN (再戦)",this.rematchBtn.addEventListener("pointerdown",C=>{C.preventDefault(),C.stopPropagation(),this.hideMatchResult(),this.callbacks.onRematch&&this.callbacks.onRematch()}),R.append(this.resultBannerEl,this.resultSetsEl,this.resultHistoryEl,this.resultStatsEl,this.rematchBtn),this.resultOverlay.appendChild(R),this.root.appendChild(this.resultOverlay),document.body.appendChild(this.root)}_makeEl(t,e="",n=""){const i=document.createElement(t);return e&&(i.className=e),n&&(i.textContent=n),i}_createButton({className:t,keyHint:e,label:n,sub:i,onPress:r}){const a=document.createElement("button");return a.type="button",a.className=t,a.append(this._makeEl("span","hud-btn-key",`[${e}]`),this._makeEl("span","hud-btn-name",n),this._makeEl("span","hud-btn-sub",i)),a.addEventListener("pointerdown",o=>{o.preventDefault(),o.stopPropagation(),r()},{passive:!1}),a}_triggerJump(){this.mode!=="attack"||this.isAirborne||this.callbacks.onJump&&this.callbacks.onJump()}_triggerAttack(t){this.mode==="attack"&&this.isAirborne&&this.availability[t]&&this.callbacks.onAttack&&this.callbacks.onAttack(t)}_triggerServeAction(){this.mode!=="serve"||!this._serveCanTrigger||this.callbacks.onServeAction&&this.callbacks.onServeAction()}_bindKeyboard(){this._onKeyDown=t=>{if(!t.repeat){if(this.mode==="serve"){(t.code==="Space"||t.code==="KeyJ"||t.code==="KeyK")&&(t.preventDefault(),this._triggerServeAction());return}if(this.mode==="receive_tap"){(t.code==="Space"||t.code==="KeyJ")&&(t.preventDefault(),this.callbacks.onReceive&&this.callbacks.onReceive());return}if(this.mode==="attack"){t.code==="KeyJ"?(t.preventDefault(),this._triggerAttack("scissors")):t.code==="KeyK"||t.code==="Space"?(t.preventDefault(),this._triggerJump()):t.code==="KeyL"&&(t.preventDefault(),this._triggerAttack("rolling"));return}this.mode==="defense"&&(t.code==="KeyJ"?(t.preventDefault(),this.callbacks.onReceive&&this.callbacks.onReceive()):t.code==="KeyK"?(t.preventDefault(),this.callbacks.onBlock&&this.callbacks.onBlock()):t.code==="Space"&&(t.preventDefault(),this.callbacks.onSwitchRole&&this.callbacks.onSwitchRole()))}},window.addEventListener("keydown",this._onKeyDown)}setMode(t){this.mode=t,this.attackCluster.classList.toggle("is-active",t==="attack"),this.defenseCluster.classList.toggle("is-active",t==="defense"),this.serveCluster.classList.toggle("is-active",t==="serve"),this.receiveTapHintEl.classList.toggle("is-active",t==="receive_tap"),this.tossHintEl.classList.toggle("is-active",t==="toss")}setStatus(t,e){const i={tekong:"#38bdf8",feeder:"#fbbf24",killer:"#f43f5e"}[e]||"#38bdf8";this.roleDot.style.background=i,this.roleDot.style.color=i,this.phaseText.textContent=`${t}  |  ${e.toUpperCase()}`}updateScoreboard(t){if(!t)return;this.playerScoreEl.textContent=String(t.scores.player),this.oppScoreEl.textContent=String(t.scores.opponent),this.setLabelEl.textContent=`SET ${t.currentSet}`,this.deuceBadgeEl.classList.toggle("is-active",!!t.isDeuce),this.playerSetDots.forEach((r,a)=>{r.className=a<t.sets.player?"hud-set-dot won-player":"hud-set-dot"}),this.oppSetDots.forEach((r,a)=>{r.className=a<t.sets.opponent?"hud-set-dot won-opponent":"hud-set-dot"});const e=t.servingTeam==="player";this.playerServeIcon.classList.toggle("is-serving",e),this.oppServeIcon.classList.toggle("is-serving",!e),this.serveLabelEl.textContent=e?"YOU SRV":"CPU SRV",this.servePip.className="hud-pip serve-on";const n=t.rallyTouchTeam,i=t.touchCount||0;this.touchLabelEl.textContent=n==="player"?`YOU ${i}/3`:n==="opponent"?`CPU ${i}/3`:"TOUCH 0/3",this.touchPips.forEach((r,a)=>{a>=i?r.className="hud-pip":i>=3?r.className="hud-pip touch-danger":r.className=n==="player"?"hud-pip touch-player":"hud-pip touch-opponent"})}updateServeState({phase:t,isPlayerServing:e}){if(this._serveCanTrigger=!!e,this.btnServe.classList.toggle("is-disabled",!e),this.btnServe.classList.toggle("is-compact",!!(e&&t!=="wait")),!e){this.btnServe.style.display="none",this.serveGuideEl.innerHTML="CPU SERVE<br>飛来したら画面タップでレシーブ！";return}this.btnServe.style.display="flex",t==="wait"?(this.btnServeLabel.textContent="SERVE TOSS",this.btnServeSub.textContent="トス要求",this.serveGuideEl.innerHTML="画面タップ or ボタンで右前衛からトス！"):(this.btnServeLabel.textContent="KICK",this.btnServeSub.textContent="PC補助",this.serveGuideEl.innerHTML="▲ 画面を上スワイプでホースサーブ！<br>左右=コース ・ 速さ/距離=威力")}updateAttackState(t,e=!0,n={}){const i=!!n.isAirborne,r=Math.max(0,Math.min(1,n.jumpProgress??0)),a=fo(t,n.attackerStats||null);this.inAttackReach=e,this.isAirborne=i,this.availability={ballHeight:a.ballHeight,tap:!1,scissors:i&&e&&a.scissors,rolling:i&&e&&a.rolling},this.btnJump.classList.toggle("is-ready",!i),this.btnJump.classList.toggle("is-airborne",i);const o=this.btnJump.querySelector(".hud-btn-sub");o&&(o.textContent=i?"滞空中！":e?"今だ跳べ！":"1st 跳躍"),this.btnScissors.classList.toggle("is-ready",this.availability.scissors),this.btnRolling.classList.toggle("is-ready",this.availability.rolling);const l=this.btnScissors.querySelector(".hud-btn-sub");l&&(l.textContent=this.availability.scissors?"発動OK!":i?"打点待ち":"跳んで発動");const c=this.btnRolling.querySelector(".hud-btn-sub");c&&(c.textContent=this.availability.rolling?"発動OK!":i?"2.5m+待ち":"2.5m+跳躍"),this.airStatusEl.classList.toggle("is-airborne",i),this.airStatusLabel.textContent=i?"AIRBORNE → 技選択!":"1st ジャンプ → 技",this.airFill.style.width=i?`${Math.round(r*100)}%`:"0%";const h=Math.max(0,Math.min(4.2,a.ballHeight));this.heightFill.style.height=`${(h/4.2*100).toFixed(1)}%`,this.heightVal.textContent=`${a.ballHeight.toFixed(1)}m`,this.heightVal.style.color=a.ballHeight>=ts.ROLLING.minHeight?"#fde047":"#e2e8f0"}updateDefenseState(t,e){this.inBlockZone=t,this.btnReceive.classList.add("is-ready"),this.btnBlock.classList.toggle("is-ready",t),this.btnSwitch.classList.add("is-ready");const n=this.btnSwitch.querySelector(".hud-btn-sub");n&&(n.textContent=e==="killer"?"→ 後方守備":"→ ネット際")}showCutIn(t,e="",n="#fde047",i=1550){this.cutinTitle.textContent=t,this.cutinSub.textContent=e,this.cutinTitle.style.color=n,this.cutinEl.style.borderTopColor=n,this.cutinEl.style.borderBottomColor=n,this.cutinEl.classList.add("is-visible"),this._cutinTimeout&&clearTimeout(this._cutinTimeout),this._cutinTimeout=setTimeout(()=>{this.cutinEl.classList.remove("is-visible")},i)}showCallout(t,e="",n="#38bdf8",i=1150){this.calloutTitle.textContent=t,this.calloutSub.textContent=e,this.calloutEl.style.borderColor=n,this.calloutTitle.style.color=n,this.calloutEl.classList.add("is-visible"),this._calloutTimeout&&clearTimeout(this._calloutTimeout),this._calloutTimeout=setTimeout(()=>{this.calloutEl.classList.remove("is-visible")},i)}showMatchResult(t){const e=t.matchWinner==="player";this.resultBannerEl.textContent=e?"VICTORY!":"DEFEAT",this.resultBannerEl.style.color=e?"#fde047":"#f87171",this.resultSetsEl.textContent=`YOU  ${t.sets.player}  -  ${t.sets.opponent}  CPU`,this.resultHistoryEl.innerHTML="";for(const a of t.setHistory){const o=this._makeEl("span","hud-result-set-chip",`SET ${a.set}: ${a.player} - ${a.opponent}`);this.resultHistoryEl.appendChild(o)}const n=t.stats.player,i=t.stats.opponent,r=[{label:"ROLLING",val:n.rolling},{label:"SCISSORS",val:n.scissors},{label:"SHUTOUT BLOCK",val:n.block},{label:"SERVICE ACE",val:n.ace},{label:"YOU PTS",val:n.points},{label:"CPU PTS",val:i.points}];this.resultStatsEl.innerHTML="";for(const a of r){const o=this._makeEl("div","hud-stat-cell");o.append(this._makeEl("div","hud-stat-label",a.label),this._makeEl("div","hud-stat-val",String(a.val))),this.resultStatsEl.appendChild(o)}this.resultOverlay.classList.add("is-visible")}hideMatchResult(){this.resultOverlay.classList.remove("is-visible")}dispose(){window.removeEventListener("keydown",this._onKeyDown),this._calloutTimeout&&clearTimeout(this._calloutTimeout),this._cutinTimeout&&clearTimeout(this._cutinTimeout),this.root&&this.root.parentNode&&this.root.parentNode.removeChild(this.root)}}const ia="sepak_takraw_3d_save_v1",$e=["POW","JMP","SPD","FLX"],Wi=["tekong","feeder","killer"],Ss=99,H0=150,cn=Object.freeze({tekong:{label:"TEKONG",short:"TK",ja:"サーバー / 後衛",color:"#E8B931"},feeder:{label:"FEEDER",short:"FD",ja:"トサー / 左前衛",color:"#38D9A9"},killer:{label:"KILLER",short:"KL",ja:"アタッカー / 右前衛",color:"#FF4D4F"}}),V0=Object.freeze({POW:{label:"POW",desc:"球速・サーブ・ブロック突破",color:"#FF4D4F"},JMP:{label:"JMP",desc:"最高打点・ブロック高",color:"#E8B931"},SPD:{label:"SPD",desc:"移動・ブロック寄せ",color:"#38D9A9"},FLX:{label:"FLX",desc:"反射・QTE許容幅・精度",color:"#60A5FA"}}),Dl=Object.freeze([180,280,380,500,640,850]);function Tn(s,t="#2A2F3A"){return typeof s=="string"&&s.trim()?s:typeof s=="number"&&Number.isFinite(s)?`#${Math.max(0,Math.min(16777215,Math.floor(s))).toString(16).padStart(6,"0")}`:t}function G0(s=28){return`
    <svg width="${s}" height="${s}" viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <circle cx="20" cy="20" r="17" stroke="currentColor" stroke-width="2.2"/>
      <ellipse cx="20" cy="20" rx="17" ry="6.8" stroke="currentColor" stroke-width="1.6"/>
      <ellipse cx="20" cy="20" rx="17" ry="6.8" transform="rotate(60 20 20)" stroke="currentColor" stroke-width="1.6"/>
      <ellipse cx="20" cy="20" rx="17" ry="6.8" transform="rotate(120 20 20)" stroke="currentColor" stroke-width="1.6"/>
      <circle cx="20" cy="20" r="3.4" fill="currentColor"/>
    </svg>
  `}function sr(s=13){return`
    <svg width="${s}" height="${s}" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <rect x="3" y="7" width="10" height="7.5" rx="1.2" stroke="currentColor" stroke-width="1.6"/>
      <path d="M5.2 7V5a2.8 2.8 0 0 1 5.6 0v2" stroke="currentColor" stroke-width="1.6"/>
    </svg>
  `}function Ul(s=12){return`
    <svg width="${s}" height="${s}" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M3 8.5L6.4 11.8L13.2 4.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="square"/>
    </svg>
  `}function Xi(s=15){return`
    <svg width="${s}" height="${s}" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M2.5 8H13M9 3.5L13.5 8L9 12.5" stroke="currentColor" stroke-width="1.9" stroke-linecap="square"/>
    </svg>
  `}function Nl(s=14){return`
    <svg width="${s}" height="${s}" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M13.5 8H3M7 3.5L2.5 8L7 12.5" stroke="currentColor" stroke-width="1.9" stroke-linecap="square"/>
    </svg>
  `}function W0(s=15){return`
    <svg width="${s}" height="${s}" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M2.5 14.5L4 6.5L8.2 10L10 4.5L11.8 10L16 6.5L17.5 14.5H2.5Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="miter"/>
      <path d="M3 16.8H17" stroke="currentColor" stroke-width="1.7"/>
    </svg>
  `}function sa(s,t,e){const n=String(s||"").toUpperCase(),i=Tn(t,"#E8B931"),r=Tn(e,"#F4F3EE");return n==="JPN"||n==="JP"?`
      <svg class="st-flag-svg" viewBox="0 0 36 24" aria-hidden="true">
        <rect width="36" height="24" fill="#F4F3EE"/>
        <circle cx="18" cy="12" r="6.4" fill="#BC002D"/>
      </svg>`:n==="IDN"||n==="INA"||n==="ID"?`
      <svg class="st-flag-svg" viewBox="0 0 36 24" aria-hidden="true">
        <rect width="36" height="12" fill="#CE1126"/>
        <rect y="12" width="36" height="12" fill="#F4F3EE"/>
      </svg>`:n==="KOR"||n==="KR"?`
      <svg class="st-flag-svg" viewBox="0 0 36 24" aria-hidden="true">
        <rect width="36" height="24" fill="#F4F3EE"/>
        <path d="M18 6.5A5.5 5.5 0 0 1 23.5 12H12.5A5.5 5.5 0 0 1 18 6.5Z" fill="#CD2E3A"/>
        <path d="M18 17.5A5.5 5.5 0 0 1 12.5 12H23.5A5.5 5.5 0 0 1 18 17.5Z" fill="#0047A0"/>
        <path d="M6 5L10 9M6 19L10 15M30 5L26 9M30 19L26 15" stroke="#111827" stroke-width="1.6"/>
      </svg>`:n==="MYS"||n==="MAS"||n==="MY"?`
      <svg class="st-flag-svg" viewBox="0 0 36 24" aria-hidden="true">
        <rect width="36" height="24" fill="#F4F3EE"/>
        <rect y="0" width="36" height="3.4" fill="#CC0001"/>
        <rect y="6.8" width="36" height="3.4" fill="#CC0001"/>
        <rect y="13.6" width="36" height="3.4" fill="#CC0001"/>
        <rect y="20.4" width="36" height="3.6" fill="#CC0001"/>
        <rect width="17" height="13.6" fill="#010066"/>
        <circle cx="7.4" cy="6.8" r="3.8" fill="#FFCC00"/>
        <circle cx="8.9" cy="6.8" r="3.1" fill="#010066"/>
        <circle cx="12.2" cy="6.8" r="1.5" fill="#FFCC00"/>
      </svg>`:n==="THA"||n==="TH"?`
      <svg class="st-flag-svg" viewBox="0 0 36 24" aria-hidden="true">
        <rect width="36" height="24" fill="#A51931"/>
        <rect y="4" width="36" height="16" fill="#F4F3EE"/>
        <rect y="8" width="36" height="8" fill="#2D2A4A"/>
      </svg>`:`
    <svg class="st-flag-svg" viewBox="0 0 36 24" aria-hidden="true">
      <rect width="36" height="24" fill="#141820"/>
      <polygon points="0,24 14,0 24,0 10,24" fill="${i}"/>
      <polygon points="22,24 36,0 36,10 28,24" fill="${r}" opacity="0.85"/>
    </svg>`}function X0(s,t,e){const a=360/$e.length,o=(g,f)=>{const y=(-90+g*a)*Math.PI/180;return[+(110+Math.cos(y)*64*f).toFixed(1),+(96+Math.sin(y)*64*f).toFixed(1)]},l=g=>$e.map((f,y)=>{const v=Math.max(.15,Math.min(1,(g[f]||50)/99));return o(y,v).join(",")}).join(" "),c=[.25,.5,.75,1].map(g=>`<polygon points="${$e.map((y,v)=>o(v,g).join(",")).join(" ")}" fill="none" stroke="rgba(244,243,238,${g===1?"0.26":"0.11"})" stroke-width="1"/>`).join(""),h=$e.map((g,f)=>{const[y,v]=o(f,1);return`<line x1="110" y1="96" x2="${y}" y2="${v}" stroke="rgba(244,243,238,0.12)" stroke-width="1"/>`}).join(""),u=l(s),d=l(t),p=$e.map((g,f)=>{const[y,v]=o(f,Math.max(.15,Math.min(1,(s[g]||50)/99)));return`<circle cx="${y}" cy="${v}" r="2.8" fill="#E8B931"/>`}).join(""),m=e?$e.map((g,f)=>{if((t[g]||0)<=(s[g]||0))return"";const[y,v]=o(f,Math.max(.15,Math.min(1,(t[g]||50)/99)));return`<circle cx="${y}" cy="${v}" r="3.5" fill="#C6F91F" stroke="#090B0E" stroke-width="1.2"/>`}).join(""):"",_=$e.map((g,f)=>{const[y,v]=o(f,1.27),x=t[g],w=x-s[g];return`
      <g class="st-radar-label">
        <text x="${y}" y="${v-2}" text-anchor="middle" fill="rgba(244,243,238,0.68)" font-size="9.5" font-weight="800" letter-spacing="0.08em">${g}</text>
        <text x="${y}" y="${v+9}" text-anchor="middle" fill="${w>0?"#C6F91F":"#F4F3EE"}" font-size="11.5" font-weight="800">${x}</text>
      </g>
    `}).join("");return`
    <svg class="st-radar-svg" viewBox="0 0 220 192" aria-label="選手能力4軸レーダーチャート">
      ${c}
      ${h}
      ${e?`<polygon class="st-radar-poly" points="${d}" fill="rgba(198,249,31,0.22)" stroke="#C6F91F" stroke-width="2" stroke-linejoin="miter"/>`:""}
      <polygon class="st-radar-poly" points="${u}" fill="rgba(232,185,49,0.26)" stroke="#E8B931" stroke-width="2" stroke-linejoin="miter"/>
      ${p}
      ${m}
      ${_}
    </svg>
  `}class $0{constructor({characters:t=[],stages:e=[],onStartMatch:n,onLineupChanged:i=null,onReturnToMenu:r=null,onScreenChanged:a=null}){this.characters=t,this.stages=e,this.charMap=new Map(t.map(o=>[o.id,o])),this.stageMap=new Map(e.map(o=>[o.id,o])),this.onStartMatch=n,this.onLineupChanged=i,this.onReturnToMenu=r,this.onScreenChanged=a,this.saveData=this._loadSave(),this.currentScreen="title",this.selectedStageIndex=Math.min(this.saveData.highestUnlockedStageIndex,Math.max(0,this.stages.length-1)),this.selectedRole="killer",this.pendingDeltas=this._emptyStatBlock(),this.lastResultData=null,this._toastTimer=null,this._injectStyles(),this._mountDOM(),this.showScreen("title")}_emptyStatBlock(){return{POW:0,JMP:0,SPD:0,FLX:0}}_createDefaultSave(){const t=this.characters.filter(n=>n.unlockedByDefault).map(n=>n.id),e=n=>{var r;const i=this.characters.find(a=>a.unlockedByDefault&&a.role===n);return i?i.id:((r=this.characters[0])==null?void 0:r.id)||""};return{version:2,exp:H0,highestUnlockedStageIndex:0,clearedStageIds:[],unlockedCharacterIds:t,lineup:{tekong:e("tekong"),feeder:e("feeder"),killer:e("killer")},statUpgrades:{},customUniform:{enabled:!1,jerseyColor:"#1d4ed8",jerseyTrimColor:"#f8fafc",shortsColor:"#0f172a",sockColor:"#f1f5f9",shoeColor:"#f8fafc"},records:{wins:0,losses:0}}}_loadSave(){var e,n,i;const t=this._createDefaultSave();try{const r=window.localStorage.getItem(ia);if(!r)return t;const a=JSON.parse(r);if(!a||typeof a!="object")return t;const o=new Set([...t.unlockedCharacterIds,...Array.isArray(a.unlockedCharacterIds)?a.unlockedCharacterIds:[]]),l=[...o].filter(m=>this.charMap.has(m)),c={...t.lineup};for(const m of Wi){const _=(e=a.lineup)==null?void 0:e[m],g=this.charMap.get(_);g&&g.role===m&&o.has(_)&&(c[m]=_)}const h=Array.isArray(a.clearedStageIds)?a.clearedStageIds.filter(m=>this.stageMap.has(m)):[],u=Math.max(0,this.stages.length-1),d=Math.max(0,Math.min(u,Number.isFinite(a.highestUnlockedStageIndex)?a.highestUnlockedStageIndex:0)),p={};if(a.statUpgrades&&typeof a.statUpgrades=="object")for(const[m,_]of Object.entries(a.statUpgrades))!this.charMap.has(m)||!_||typeof _!="object"||(p[m]={POW:Math.max(0,Number(_.POW)||0),JMP:Math.max(0,Number(_.JMP)||0),SPD:Math.max(0,Number(_.SPD)||0),FLX:Math.max(0,Number(_.FLX)||Math.round(((Number(_.TEC)||0)+(Number(_.SRV)||0))*.5))});return{version:2,exp:Math.max(0,Math.floor(Number(a.exp)||0)),highestUnlockedStageIndex:d,clearedStageIds:h,unlockedCharacterIds:l,lineup:c,statUpgrades:p,customUniform:{...t.customUniform,...a.customUniform&&typeof a.customUniform=="object"?a.customUniform:{}},records:{wins:Math.max(0,Number((n=a.records)==null?void 0:n.wins)||0),losses:Math.max(0,Number((i=a.records)==null?void 0:i.losses)||0)}}}catch{return t}}_persistSave(){try{window.localStorage.setItem(ia,JSON.stringify(this.saveData))}catch{}}resetSaveData(){try{window.localStorage.removeItem(ia)}catch{}this.saveData=this._createDefaultSave(),this.selectedStageIndex=0,this.pendingDeltas=this._emptyStatBlock(),this._persistSave(),this.onLineupChanged&&this.onLineupChanged(this.getActiveLineupCharacters()),this._renderCurrentScreen(),this.showToast("SAVE DATA RESET COMPLETE","#FF4D4F")}getUpgradeCostForSinglePoint(t){return t>=Ss?1/0:Math.round(30+Math.max(0,t-50)*2.6)}getCharacterEffectiveStats(t,e=null){const n=this.charMap.get(t);if(!n)return{POW:65,JMP:65,SPD:65,FLX:65};const i=this.saveData.statUpgrades[t]||this._emptyStatBlock(),r={};for(const a of $e){const o=(i[a]||0)+(e&&e[a]||0);r[a]=Math.min(Ss,(n.stats[a]||60)+o)}return r}getPendingUpgradeCost(t){const e=this.getCharacterEffectiveStats(t);let n=0;for(const i of $e){const r=this.pendingDeltas[i]||0;for(let a=0;a<r;a++)n+=this.getUpgradeCostForSinglePoint(e[i]+a)}return n}getActiveLineupCharacters(){const t=this.saveData.customUniform,e={};for(const n of Wi){const i=this.saveData.lineup[n],r=this.charMap.get(i);r&&(e[n]={...r,appearance:{...r.appearance,...t!=null&&t.enabled?{jerseyColor:t.jerseyColor,jerseyTrimColor:t.jerseyTrimColor,shortsColor:t.shortsColor,sockColor:t.sockColor,shoeColor:t.shoeColor,shoeAccentColor:t.jerseyTrimColor}:{}},stats:this.getCharacterEffectiveStats(i)})}return e}calcOvr(t){if(!t)return 60;const e=$e.reduce((n,i)=>n+(t[i]??60),0);return Math.round(e/$e.length)}getTeamAverageOvr(){let t=0,e=0;for(const n of Wi){const i=this.getCharacterEffectiveStats(this.saveData.lineup[n]);t+=this.calcOvr(i),e+=1}return e?Math.round(t/e):65}getStageByIndex(t){return this.stages[t]||this.stages[0]||null}recordAndShowMatchResult({stage:t,snapshot:e}){var f,y;const n=v=>{var R,C;if(!v||v.type==="stage_clear")return!0;const x=(e.setHistory||[]).reduce((T,b)=>T+(b.opponent||0),0),w=(((R=e.sets)==null?void 0:R.opponent)||0)===0,E=((C=e.stats)==null?void 0:C.player)||{};switch(v.type){case"max_conceded":return x<=(v.value??5);case"straight_win":return w;case"min_scissors":return(E.scissors||0)>=(v.value??5);case"min_block":return(E.block||0)>=(v.value??2);case"min_ace":return(E.ace||0)>=(v.value??2);case"royal_dominance":return w&&x<=(v.maxConceded??10);default:return!1}},i=e.matchWinner==="player",r=Math.max(0,this.stages.findIndex(v=>v.id===t.id)),a=Dl[r]??220,o=((f=e.stats)==null?void 0:f.player)||{points:0,rolling:0,scissors:0,block:0,ace:0},l=this.saveData.clearedStageIds.includes(t.id);let c=0,h=0,u=0,d=0,p=null;const m=[];if(i){this.saveData.records.wins+=1,c=a,h=(o.rolling||0)*18+(o.scissors||0)*14+(o.block||0)*22+(o.ace||0)*20,((y=e.sets)==null?void 0:y.opponent)===0&&(d=60),l||(this.saveData.clearedStageIds.push(t.id),u=100*(t.difficulty||1)),r+1<this.stages.length&&this.saveData.highestUnlockedStageIndex<r+1&&(this.saveData.highestUnlockedStageIndex=r+1,p=this.stages[r+1]);const v=this.characters.filter(x=>x.unlockStageId===t.id||x.id===t.unlockCharacterId);for(const x of v)this.saveData.unlockedCharacterIds.includes(x.id)||n(x.unlockCondition)&&(this.saveData.unlockedCharacterIds.push(x.id),m.push(x))}else this.saveData.records.losses+=1,c=Math.round(a*.35),h=(o.points||0)*3;const _=c+h+u+d;this.saveData.exp+=_,this._persistSave();const g=r+1<this.stages.length&&r+1<=this.saveData.highestUnlockedStageIndex?this.stages[r+1]:null;this.lastResultData={isWin:i,stage:t,stageIdx:r,nextStage:g,snapshot:e,expBreakdown:{earnedBase:c,techBonus:h,firstClearBonus:u,straightBonus:d,totalExp:_,newBalance:this.saveData.exp},newlyUnlockedStage:p,newlyUnlockedChars:m,isAllCleared:i&&r===this.stages.length-1},this.showScreen("result")}showScreen(t){this.currentScreen=t,this.pendingDeltas=this._emptyStatBlock(),t===null?(this.overlayEl.classList.add("is-hidden"),this.overlayEl.dataset.screen="",this.inMatchMenuBtn.classList.remove("is-hidden")):(this.overlayEl.classList.remove("is-hidden"),this.overlayEl.dataset.screen=t,this.inMatchMenuBtn.classList.add("is-hidden"),this._renderCurrentScreen()),this.onScreenChanged&&this.onScreenChanged(t)}hideForMatch(){this.showScreen(null)}isMenuOpen(){return this.currentScreen!==null}_mountDOM(){this.overlayEl=document.createElement("div"),this.overlayEl.id="st-menu-overlay",document.body.appendChild(this.overlayEl),this.inMatchMenuBtn=document.createElement("button"),this.inMatchMenuBtn.id="st-inmatch-menu-btn",this.inMatchMenuBtn.type="button",this.inMatchMenuBtn.className="is-hidden",this.inMatchMenuBtn.innerHTML='<span class="st-burger"></span><span>MENU</span>',this.inMatchMenuBtn.addEventListener("click",()=>{this._showConfirmModal("MATCH PAUSE","現在の試合を中断してタイトル画面へ戻りますか？進行中のスコアは破棄されます。","タイトルへ戻る",()=>{this.onReturnToMenu&&this.onReturnToMenu(),this.showScreen("title")})}),document.body.appendChild(this.inMatchMenuBtn),this.modalEl=document.createElement("div"),this.modalEl.id="st-modal-backdrop",this.modalEl.className="is-hidden",document.body.appendChild(this.modalEl),this.toastEl=document.createElement("div"),this.toastEl.id="st-menu-toast",document.body.appendChild(this.toastEl)}showToast(t,e="#E8B931"){this.toastEl.innerHTML=`<span class="st-toast-bar" style="background:${e}"></span><span>${t}</span>`,this.toastEl.classList.add("is-visible"),this._toastTimer&&clearTimeout(this._toastTimer),this._toastTimer=setTimeout(()=>{this.toastEl.classList.remove("is-visible")},2400)}_showConfirmModal(t,e,n,i){this.modalEl.innerHTML=`
      <div class="st-modal-card">
        <div class="st-modal-kicker">CONFIRMATION</div>
        <div class="st-modal-title">${t}</div>
        <div class="st-modal-desc">${e}</div>
        <div class="st-modal-actions">
          <button type="button" class="st-btn st-btn-ghost" data-action="cancel">CANCEL</button>
          <button type="button" class="st-btn st-btn-danger" data-action="confirm">${n}</button>
        </div>
      </div>
    `,this.modalEl.classList.remove("is-hidden"),this.modalEl.querySelector('[data-action="cancel"]').onclick=()=>{this.modalEl.classList.add("is-hidden")},this.modalEl.querySelector('[data-action="confirm"]').onclick=()=>{this.modalEl.classList.add("is-hidden"),i()}}_showControlsModal(){this.modalEl.innerHTML=`
      <div class="st-modal-card st-controls-card">
        <div class="st-modal-kicker" style="color:#C6F91F">MATCH CONTROLS // HOW TO PLAY</div>
        <div class="st-modal-title">操作ガイド</div>
        <div class="st-ctrl-list">
          <div class="st-ctrl-row">
            <strong>SERVE（上スワイプ）</strong>
            <span>画面タップで右前衛からトス要求 → ボールが来たら<strong>上へスワイプ</strong>してコース＆威力指定で発射。</span>
          </div>
          <div class="st-ctrl-row">
            <strong>SERVE RECEIVE（画面タップ）</strong>
            <span>相手サーブ飛来中に<strong>タイミングよく画面タップ</strong>（PC: SPACE / J）。FLXが高いほど許容幅が拡大。</span>
          </div>
          <div class="st-ctrl-row">
            <strong>2nd TOSS（スワイプ）</strong>
            <span>右画面を<strong>上へスワイプ</strong>（短＝速攻 / 長＝高トス、左右でコース振り分け）。</span>
          </div>
          <div class="st-ctrl-row">
            <strong>3rd ATTACK（2段階ジャンプ）</strong>
            <span>中央の<strong>「ジャンプ」</strong>（K / SPACE）で跳躍 → 滞空中に<strong>「シザース」</strong>（J）または2.5m以上で<strong>「ローリング」</strong>（L）。</span>
          </div>
          <div class="st-ctrl-row">
            <strong>DEFENSE &amp; BLOCK</strong>
            <span>左スティック（WASD）で移動。ネット際で<strong>ブロック</strong>（L）。ワンタッチは自陣1タッチ消費として即2ndトスへ移行。</span>
          </div>
        </div>
        <div class="st-modal-actions">
          <button type="button" class="st-btn st-btn-volt st-btn-sm" data-action="close">OK</button>
        </div>
      </div>
    `,this.modalEl.classList.remove("is-hidden"),this.modalEl.querySelector('[data-action="close"]').onclick=()=>{this.modalEl.classList.add("is-hidden")}}_showUniformModal(){const t=this.saveData.customUniform,e=()=>{const n=[{key:"jerseyColor",label:"上ユニフォーム"},{key:"jerseyTrimColor",label:"胸ライン・襟（上と同色で非表示風）"},{key:"shortsColor",label:"下ユニフォーム（パンツ）"},{key:"sockColor",label:"靴下"},{key:"shoeColor",label:"靴"}];this.modalEl.innerHTML=`
        <div class="st-modal-card st-controls-card">
          <div class="st-modal-kicker" style="color:#C6F91F">TEAM KIT CUSTOMIZER</div>
          <div class="st-modal-title">ユニフォームカラー変更</div>

          <label class="st-kit-toggle">
            <input type="checkbox" data-kit-enabled ${t.enabled?"checked":""} />
            <span>カスタムユニフォームをチーム全員に適用する</span>
          </label>

          <div class="st-kit-grid ${t.enabled?"":"is-disabled"}">
            ${n.map(r=>`
              <label class="st-kit-row">
                <span>${r.label}</span>
                <span class="st-kit-input-wrap">
                  <code>${t[r.key].toUpperCase()}</code>
                  <input type="color" data-kit-color="${r.key}" value="${t[r.key]}" ${t.enabled?"":"disabled"} />
                </span>
              </label>
            `).join("")}
          </div>

          <div class="st-modal-actions">
            <button type="button" class="st-btn st-btn-ghost st-btn-sm" data-action="reset-kit">初期色</button>
            <button type="button" class="st-btn st-btn-volt st-btn-sm" data-action="close">OK</button>
          </div>
        </div>
      `;const i=()=>{this._persistSave(),this.onLineupChanged&&this.onLineupChanged(this.getActiveLineupCharacters())};this.modalEl.querySelector("[data-kit-enabled]").onchange=r=>{t.enabled=r.target.checked,i(),e()},this.modalEl.querySelectorAll("[data-kit-color]").forEach(r=>{r.oninput=a=>{const o=a.target.dataset.kitColor;t[o]=a.target.value,a.target.previousElementSibling.textContent=a.target.value.toUpperCase(),i()}}),this.modalEl.querySelector('[data-action="reset-kit"]').onclick=()=>{Object.assign(t,{jerseyColor:"#1d4ed8",jerseyTrimColor:"#f8fafc",shortsColor:"#0f172a",sockColor:"#f1f5f9",shoeColor:"#f8fafc"}),i(),e()},this.modalEl.querySelector('[data-action="close"]').onclick=()=>{this.modalEl.classList.add("is-hidden")}};this.modalEl.classList.remove("is-hidden"),e()}_renderCurrentScreen(){switch(this.currentScreen){case"title":this._renderTitleScreen();break;case"tour":this._renderTourScreen();break;case"team":this._renderTeamScreen();break;case"result":this._renderResultScreen();break}}_renderTitleScreen(){const t=this.saveData.clearedStageIds.length,e=this.stages.length,n=this.getStageByIndex(Math.min(this.saveData.highestUnlockedStageIndex,Math.max(0,e-1))),i=this.getActiveLineupCharacters(),r=this.getTeamAverageOvr(),a=Wi.map(o=>{const l=i[o],c=l?l.stats:null,h=this.calcOvr(c),u=cn[o];return`
        <div class="st-regu-row">
          <span class="st-regu-tag" style="color:${u.color}">${u.short}</span>
          <span class="st-regu-name">${l?l.name:"-"}</span>
          <span class="st-regu-ovr">${h}</span>
        </div>
      `}).join("");this.overlayEl.innerHTML=`
      <div class="st-title-stage">
        <div class="st-title-rail st-enter">
          <div class="st-title-brand">
            <div class="st-emblem-box">${G0(30)}</div>
            <div>
              <div class="st-kicker">ISTAF PRO SERIES // 3v3 REGU</div>
              <h1 class="st-wordmark">SEPAK TAKRAW <span>3D</span></h1>
            </div>
          </div>

          <nav class="st-nav-stack" aria-label="メインメニュー">
            <button type="button" class="st-nav-item st-nav-primary" data-action="go-tour">
              <span class="st-nav-index">01</span>
              <span class="st-nav-body">
                <span class="st-nav-label">WORLD TOUR</span>
                <span class="st-nav-sub">NEXT: ST.${n?n.stageNumber:1} ${n?n.nameJa:""}</span>
              </span>
              <span class="st-nav-right">
                <span class="st-nav-stat">${t}/${e}</span>
                ${Xi(16)}
              </span>
            </button>

            <button type="button" class="st-nav-item" data-action="go-team">
              <span class="st-nav-index">02</span>
              <span class="st-nav-body">
                <span class="st-nav-label">REGU &amp; TRAINING</span>
                <span class="st-nav-sub">選手入替・EXP能力強化</span>
              </span>
              <span class="st-nav-right">
                <span class="st-nav-stat">OVR ${r}</span>
                ${Xi(16)}
              </span>
            </button>

            <button type="button" class="st-nav-item is-locked" data-action="go-online">
              <span class="st-nav-index">03</span>
              <span class="st-nav-body">
                <span class="st-nav-label">ONLINE MATCH</span>
                <span class="st-nav-sub">STEP 12 リアルタイム通信対戦</span>
              </span>
              <span class="st-nav-right">
                <span class="st-nav-lock">${sr(14)}</span>
              </span>
            </button>
          </nav>

          <div class="st-title-foot-actions">
            <div class="st-record-line">
              <span>RECORD</span>
              <strong>${this.saveData.records.wins}W - ${this.saveData.records.losses}L</strong>
            </div>
            <div class="st-foot-links">
              <button type="button" class="st-link-info" data-action="show-controls">
                CONTROLS
              </button>
              <button type="button" class="st-link-danger" data-action="reset-save">
                RESET SAVE
              </button>
            </div>
          </div>
        </div>

        <aside class="st-title-live-hud st-enter">
          <div class="st-live-badge">
            <span class="st-live-dot"></span>
            <span>LIVE COURT PREVIEW</span>
          </div>
          <div class="st-regu-card">
            <div class="st-regu-card-head">
              <span>ACTIVE REGU</span>
              <strong>TEAM OVR ${r}</strong>
            </div>
            ${a}
          </div>
        </aside>

        <footer class="st-broadcast-ticker">
          <div class="st-ticker-tag">WORLD CIRCUIT</div>
          <div class="st-ticker-metrics">
            <span>EXP <strong>${this.saveData.exp.toLocaleString()}</strong></span>
            <span class="st-sep">/</span>
            <span>STAGES <strong>${t}/${e}</strong></span>
            <span class="st-sep">/</span>
            <span>ROSTER <strong>${this.saveData.unlockedCharacterIds.length}/${this.characters.length}</strong></span>
          </div>
          <div class="st-ticker-right">AUTO-SAVE ENABLED</div>
        </footer>
      </div>
    `,this.overlayEl.querySelector('[data-action="go-tour"]').onclick=()=>this.showScreen("tour"),this.overlayEl.querySelector('[data-action="go-team"]').onclick=()=>this.showScreen("team"),this.overlayEl.querySelector('[data-action="go-online"]').onclick=()=>{this.showToast("ONLINE MATCH — To Be Continued...","#E8B931")},this.overlayEl.querySelector('[data-action="show-controls"]').onclick=()=>{this._showControlsModal()},this.overlayEl.querySelector('[data-action="reset-save"]').onclick=()=>{this._showConfirmModal("RESET SAVE DATA","解放済みステージ・選手・所持EXP・能力強化をすべて初期状態に戻します。","完全に初期化",()=>this.resetSaveData())}}_renderTourScreen(){var u,d;const t=this.getStageByIndex(this.selectedStageIndex),e=this.selectedStageIndex<=this.saveData.highestUnlockedStageIndex,n=t&&this.saveData.clearedStageIds.includes(t.id),i=Dl[this.selectedStageIndex]??220,r=t?this.characters.filter(p=>p.unlockStageId===t.id||p.id===t.unlockCharacterId):[],a=this.stages.map((p,m)=>{var w,E;const _=m<=this.saveData.highestUnlockedStageIndex,g=this.saveData.clearedStageIds.includes(p.id),f=m===this.selectedStageIndex,y=Tn((w=p.uniform)==null?void 0:w.jerseyColor,"#E8B931"),v=Tn((E=p.uniform)==null?void 0:E.jerseyTrimColor,"#F4F3EE"),x=Array.from({length:6},(R,C)=>`<i class="${C<p.difficulty?"is-on":""}"></i>`).join("");return`
          <button
            type="button"
            class="st-nation-card ${f?"is-selected":""} ${_?"":"is-locked"}"
            data-stage-index="${m}"
            style="--team-accent:${y};"
          >
            <div class="st-nation-top">
              <div class="st-nation-flag-wrap">
                ${sa(p.countryCode,y,v)}
                <span class="st-nation-num">ST.0${p.stageNumber}</span>
              </div>
              <span class="st-nation-status ${g?"is-clear":_?"is-open":"is-lock"}">
                ${g?`${Ul(11)} CLEARED`:_?"OPEN":`${sr(11)} LOCKED`}
              </span>
            </div>
            <div class="st-nation-name">${p.nameJa}</div>
            <div class="st-nation-tag">${p.styleTag}</div>
            <div class="st-nation-foot">
              <span class="st-nation-code">${p.countryCode}</span>
              <span class="st-diff-bars" aria-label="難易度 ${p.difficulty}/6">${x}</span>
            </div>
          </button>
        `}).join(""),o=t?Wi.map(p=>{var f;const m=(f=t.roster)==null?void 0:f[p];if(!m)return"";const _=this.calcOvr(m.stats),g=$e.reduce((y,v)=>(m.stats[v]||0)>(m.stats[y]||0)?v:y,"POW");return`
            <div class="st-scout-row">
              <span class="st-scout-role" style="color:${cn[p].color}">${cn[p].short}</span>
              <span class="st-scout-name">${m.name}</span>
              <span class="st-scout-peak">${g} <b>${m.stats[g]}</b></span>
              <span class="st-scout-ovr">${_}</span>
            </div>
          `}).join(""):"",l=Tn((u=t==null?void 0:t.uniform)==null?void 0:u.jerseyColor,"#E8B931"),c=Tn((d=t==null?void 0:t.uniform)==null?void 0:d.jerseyTrimColor,"#F4F3EE");this.overlayEl.innerHTML=`
      <div class="st-page-shell st-enter">
        <header class="st-header">
          <div class="st-header-left">
            <button type="button" class="st-back-btn" data-action="back">
              ${Nl(14)}<span>TITLE</span>
            </button>
            <div class="st-header-title">
              <span class="st-header-kicker">CHAMPIONSHIP CIRCUIT</span>
              <h2>WORLD TOUR <em>${this.saveData.clearedStageIds.length}/${this.stages.length}</em></h2>
            </div>
          </div>
          <div class="st-header-right">
            <div class="st-exp-chip">
              <span>EXP</span><strong>${this.saveData.exp.toLocaleString()}</strong>
            </div>
            <button type="button" class="st-btn st-btn-outline st-btn-sm" data-action="go-team">
              REGU &amp; TRAINING
            </button>
          </div>
        </header>

        <main class="st-tour-layout">
          <section class="st-nation-grid">${a}</section>

          <aside class="st-scout-panel">
            ${t?`
              <div class="st-scout-head" style="--team-accent:${l}">
                <div class="st-scout-flag-lg">
                  ${sa(t.countryCode,l,c)}
                </div>
                <div class="st-scout-head-txt">
                  <div class="st-scout-kicker">STAGE 0${t.stageNumber} // ${t.teamName}</div>
                  <div class="st-scout-title">${t.nameJa}</div>
                  <div class="st-scout-style">${t.styleTag}</div>
                </div>
              </div>

              <p class="st-scout-desc">${t.description}</p>

              <div class="st-scout-hint">
                <span class="st-hint-tag">SCOUT NOTE</span>
                <span>${t.tacticalHint}</span>
              </div>

              <div class="st-scout-block">
                <div class="st-block-label">OPPONENT REGU</div>
                <div class="st-scout-list">${o}</div>
              </div>

              <div class="st-reward-strip">
                <div class="st-reward-item">
                  <span>WIN REWARD</span>
                  <strong>+${i} EXP${n?"":" + FIRST"}</strong>
                </div>
                ${r.map(p=>{var g;const m=this.saveData.unlockedCharacterIds.includes(p.id),_=((g=p.unlockCondition)==null?void 0:g.label)||"ステージクリア";return`
                  <div class="st-reward-item is-unlock">
                    <span>${m?"UNLOCKED":_}</span>
                    <strong>${p.name} (${cn[p.role].short})${m?" ✓":""}</strong>
                  </div>`}).join("")}
              </div>

              <div class="st-scout-cta">
                ${e?`
                  <button type="button" class="st-btn st-btn-volt st-btn-kickoff" data-action="start-match">
                    <span>KICK OFF</span>
                    ${Xi(17)}
                  </button>`:`
                  <button type="button" class="st-btn st-btn-locked-lg" disabled>
                    ${sr(14)}
                    <span>STAGE 0${t.stageNumber-1} クリアで解放</span>
                  </button>`}
              </div>
            `:""}
          </aside>
        </main>
      </div>
    `,this.overlayEl.querySelector('[data-action="back"]').onclick=()=>this.showScreen("title"),this.overlayEl.querySelector('[data-action="go-team"]').onclick=()=>this.showScreen("team"),this.overlayEl.querySelectorAll(".st-nation-card").forEach(p=>{p.onclick=()=>{this.selectedStageIndex=Number(p.dataset.stageIndex),this._renderTourScreen()}});const h=this.overlayEl.querySelector('[data-action="start-match"]');h&&t&&e&&(h.onclick=()=>{this.hideForMatch(),this.onStartMatch&&this.onStartMatch({stage:t,lineupCharacters:this.getActiveLineupCharacters()})})}_renderTeamScreen(){const t=this.selectedRole,e=this.saveData.lineup[t],n=this.charMap.get(e),i=this.getCharacterEffectiveStats(e),r=this.getCharacterEffectiveStats(e,this.pendingDeltas),a=this.getPendingUpgradeCost(e),o=this.saveData.exp-a,l=$e.some(f=>this.pendingDeltas[f]>0),c=this.calcOvr(i),h=this.calcOvr(r),u=Wi.map(f=>{const y=this.saveData.lineup[f],v=this.charMap.get(y),x=this.getCharacterEffectiveStats(y),w=this.calcOvr(x),E=cn[f];return`
        <button
          type="button"
          class="st-court-node st-node-${f} ${f===t?"is-selected":""}"
          data-role="${f}"
          style="--role-color:${E.color}"
        >
          <span class="st-node-badge">${E.short}</span>
          <span class="st-node-info">
            <strong>${v?v.name:"-"}</strong>
            <em>OVR ${w}</em>
          </span>
        </button>
      `}).join(""),p=this.characters.filter(f=>f.role===t).map(f=>{var T,b,P;const y=this.saveData.unlockedCharacterIds.includes(f.id),v=f.id===e,x=f.unlockStageId?this.stageMap.get(f.unlockStageId):null,w=this.getCharacterEffectiveStats(f.id),E=this.calcOvr(w),R=Tn((T=f.appearance)==null?void 0:T.jerseyColor,"#2563EB"),C=Tn((b=f.appearance)==null?void 0:b.jerseyTrimColor,"#F4F3EE");return`
          <button
            type="button"
            class="st-roster-item ${v?"is-equipped":""} ${y?"":"is-locked"}"
            data-char-id="${f.id}"
            ${y?"":"disabled"}
          >
            <span class="st-kit-chip" style="background:${R}; border-bottom-color:${C}"></span>
            <span class="st-roster-main">
              <span class="st-roster-name">
                ${f.name} <small>${f.nameJa}</small>
                ${v?'<span class="st-in-badge">ACTIVE</span>':""}
              </span>
              <span class="st-roster-sub">
                ${y?f.title:`${sr(10)} ${((P=f.unlockCondition)==null?void 0:P.label)||`${x?x.nameJa:"ツアー進行"} 撃破で解放`}`}
              </span>
            </span>
            <span class="st-roster-ovr">${y?E:"--"}</span>
          </button>
        `}).join(""),m=$e.map(f=>{const y=V0[f],v=i[f],x=this.pendingDeltas[f]||0,w=r[f],E=this.getUpgradeCostForSinglePoint(w),R=w<Ss&&o>=E,C=x>0;return`
        <div class="st-train-row">
          <div class="st-train-key-col">
            <span class="st-train-key" style="color:${y.color}">${y.label}</span>
            <span class="st-train-desc">${y.desc}</span>
          </div>
          <div class="st-train-bar">
            <div class="st-train-bar-cur" style="width:${v}%; background:${y.color}"></div>
            ${x>0?`<div class="st-train-bar-add" style="left:${v}%; width:${w-v}%"></div>`:""}
          </div>
          <div class="st-train-val">
            <span>${v}</span>
            ${x>0?`<em class="st-train-next">+${x}</em>`:""}
          </div>
          <div class="st-train-btns">
            <button type="button" class="st-qty-btn" data-stat-sub="${f}" ${C?"":"disabled"}>−</button>
            <button type="button" class="st-qty-btn is-add" data-stat-add="${f}" ${R?"":"disabled"}>
              ${w<Ss?`+1<small>${E}</small>`:"MAX"}
            </button>
          </div>
        </div>
      `}).join("");this.overlayEl.innerHTML=`
      <div class="st-page-shell st-enter">
        <header class="st-header">
          <div class="st-header-left">
            <button type="button" class="st-back-btn" data-action="back">
              ${Nl(14)}<span>TITLE</span>
            </button>
            <div class="st-header-title">
              <span class="st-header-kicker">SQUAD MANAGEMENT &amp; LEVELING</span>
              <h2>REGU &amp; TRAINING</h2>
            </div>
          </div>
          <div class="st-header-right">
            <div class="st-exp-chip ${l?"is-spending":""}">
              <span>EXP</span>
              <strong>${this.saveData.exp.toLocaleString()}</strong>
              ${l?`<em class="st-exp-delta">→ ${o.toLocaleString()}</em>`:""}
            </div>
            <button type="button" class="st-btn st-btn-outline st-btn-sm" data-action="open-uniform">
              UNIFORM
            </button>
            <button type="button" class="st-btn st-btn-volt st-btn-sm" data-action="go-tour">
              WORLD TOUR ${Xi(13)}
            </button>
          </div>
        </header>

        <main class="st-team-layout">
          <section class="st-team-col-left">
            <div class="st-court-box">
              <div class="st-court-label">FORMATION // TAP ROLE TO EDIT</div>
              <svg class="st-court-svg" viewBox="0 0 240 128" aria-hidden="true">
                <rect x="12" y="12" width="216" height="106" fill="rgba(232,185,49,0.05)" stroke="rgba(244,243,238,0.28)" stroke-width="1.4"/>
                <line x1="12" y1="12" x2="228" y2="12" stroke="#E8B931" stroke-width="3"/>
                <line x1="120" y1="12" x2="120" y2="118" stroke="rgba(244,243,238,0.16)" stroke-width="1" stroke-dasharray="3 3"/>
                <path d="M12 38 A26 26 0 0 0 38 12" fill="none" stroke="rgba(244,243,238,0.28)" stroke-width="1.2"/>
                <path d="M228 38 A26 26 0 0 1 202 12" fill="none" stroke="rgba(244,243,238,0.28)" stroke-width="1.2"/>
                <circle cx="120" cy="86" r="14" fill="none" stroke="rgba(244,243,238,0.28)" stroke-width="1.2"/>
              </svg>
              ${u}
            </div>

            <div class="st-roster-wrap">
              <div class="st-block-label">
                SELECT ${cn[t].label} <span>(${cn[t].ja})</span>
              </div>
              <div class="st-roster-list">${p}</div>
            </div>
          </section>

          <section class="st-team-col-right">
            ${n?`
              <div class="st-profile-head">
                <div class="st-profile-id">
                  <div class="st-profile-role" style="color:${cn[n.role].color}">
                    ${cn[n.role].label} // ${n.archetype}
                  </div>
                  <div class="st-profile-name">
                    ${n.name} <span>${n.nameJa}</span>
                  </div>
                  <div class="st-profile-bio">${n.title} — ${n.description}</div>
                </div>
                <div class="st-ovr-box">
                  <span>OVR</span>
                  <strong>${c}${h>c?`<em>→${h}</em>`:""}</strong>
                </div>
              </div>

              <div class="st-training-grid">
                <div class="st-radar-wrap">
                  ${X0(i,r,l)}
                </div>
                <div class="st-train-list">${m}</div>
              </div>

              <div class="st-train-footer">
                <div class="st-train-cost">
                  ${l?`COST <strong>-${a.toLocaleString()} EXP</strong> <span>(残り ${o.toLocaleString()})</span>`:"＋1 で能力強化をプレビュー（レーダーチャート連動）"}
                </div>
                <div class="st-train-actions">
                  <button type="button" class="st-btn st-btn-ghost st-btn-sm" data-action="clear-preview" ${l?"":"disabled"}>
                    CANCEL
                  </button>
                  <button type="button" class="st-btn st-btn-volt st-btn-sm" data-action="apply-upgrade" ${l?"":"disabled"}>
                    APPLY UPGRADE
                  </button>
                </div>
              </div>
            `:""}
          </section>
        </main>
      </div>
    `,this.overlayEl.querySelector('[data-action="back"]').onclick=()=>this.showScreen("title"),this.overlayEl.querySelector('[data-action="go-tour"]').onclick=()=>this.showScreen("tour"),this.overlayEl.querySelectorAll(".st-court-node").forEach(f=>{f.onclick=()=>{this.selectedRole=f.dataset.role,this.pendingDeltas=this._emptyStatBlock(),this._renderTeamScreen()}}),this.overlayEl.querySelector('[data-action="open-uniform"]').onclick=()=>{this._showUniformModal()},this.overlayEl.querySelectorAll(".st-roster-item:not([disabled])").forEach(f=>{f.onclick=()=>{const y=f.dataset.charId;if(this.saveData.lineup[t]===y)return;this.saveData.lineup[t]=y,this.pendingDeltas=this._emptyStatBlock(),this._persistSave(),this.onLineupChanged&&this.onLineupChanged(this.getActiveLineupCharacters());const v=this.charMap.get(y);this.showToast(`${cn[t].label} → ${v==null?void 0:v.name}`,cn[t].color),this._renderTeamScreen()}}),this.overlayEl.querySelectorAll("[data-stat-add]").forEach(f=>{f.onclick=()=>{const y=f.dataset.statAdd,v=this.getCharacterEffectiveStats(e,this.pendingDeltas)[y],x=this.getUpgradeCostForSinglePoint(v),w=this.getPendingUpgradeCost(e);v<Ss&&this.saveData.exp-w>=x&&(this.pendingDeltas[y]+=1,this._renderTeamScreen())}}),this.overlayEl.querySelectorAll("[data-stat-sub]").forEach(f=>{f.onclick=()=>{const y=f.dataset.statSub;this.pendingDeltas[y]>0&&(this.pendingDeltas[y]-=1,this._renderTeamScreen())}});const _=this.overlayEl.querySelector('[data-action="clear-preview"]');_&&(_.onclick=()=>{this.pendingDeltas=this._emptyStatBlock(),this._renderTeamScreen()});const g=this.overlayEl.querySelector('[data-action="apply-upgrade"]');g&&(g.onclick=()=>{const f=this.getPendingUpgradeCost(e);if(!(f<=0||f>this.saveData.exp)){this.saveData.statUpgrades[e]||(this.saveData.statUpgrades[e]=this._emptyStatBlock());for(const y of $e)this.saveData.statUpgrades[e][y]+=this.pendingDeltas[y];this.saveData.exp-=f,this.pendingDeltas=this._emptyStatBlock(),this._persistSave(),this.onLineupChanged&&this.onLineupChanged(this.getActiveLineupCharacters()),this.showToast(`${n==null?void 0:n.name} UPGRADE SAVED`,"#C6F91F"),this._renderTeamScreen()}})}_renderResultScreen(){var g,f,y,v,x;const t=this.lastResultData;if(!t){this.showScreen("title");return}const{isWin:e,stage:n,nextStage:i,snapshot:r,expBreakdown:a,newlyUnlockedStage:o,newlyUnlockedChars:l=[],isAllCleared:c}=t,h=((g=r.stats)==null?void 0:g.player)||{},u=Tn((f=n.uniform)==null?void 0:f.jerseyColor,"#E8B931"),d=Tn((y=n.uniform)==null?void 0:y.jerseyTrimColor,"#F4F3EE"),p=(r.setHistory||[]).map(w=>`<span class="st-set-pill">S${w.set} <b>${w.player}-${w.opponent}</b></span>`).join(""),m=[];o&&m.push(`
        <div class="st-unlock-row is-stage">
          <span class="st-unlock-icon">${Xi(13)}</span>
          <span>NEXT STAGE UNLOCKED // <strong>ST.0${o.stageNumber} ${o.nameJa}</strong></span>
        </div>
      `);for(const w of l){const E=w.unlockCondition&&w.unlockCondition.type!=="stage_clear";m.push(`
        <div class="st-unlock-row is-char">
          <span class="st-unlock-icon">${Ul(13)}</span>
          <span>${E?"SPECIAL UNLOCK":"NEW PLAYER JOINED"} // <strong>${w.name} (${w.nameJa} / ${cn[w.role].label})</strong></span>
        </div>
      `)}c&&m.push(`
        <div class="st-unlock-row is-champ">
          <span class="st-unlock-icon">${W0(14)}</span>
          <span>WORLD CIRCUIT CHAMPION // <strong>全6カ国完全制覇</strong></span>
        </div>
      `),this.overlayEl.innerHTML=`
      <div class="st-result-stage st-enter">
        <div class="st-result-board ${e?"is-win":"is-lose"}">
          <div class="st-res-banner">
            <div class="st-res-banner-left">
              <div class="st-res-kicker">
                ${sa(n.countryCode,u,d)}
                <span>FULL TIME // STAGE 0${n.stageNumber} ${n.nameJa}</span>
              </div>
              <div class="st-res-verdict">${e?"VICTORY":"DEFEAT"}</div>
            </div>
            <div class="st-res-scorebox">
              <div class="st-res-sets">${((v=r.sets)==null?void 0:v.player)??0}<span>-</span>${((x=r.sets)==null?void 0:x.opponent)??0}</div>
              <div class="st-res-setlist">${p}</div>
            </div>
          </div>

          ${m.length>0?`<div class="st-unlock-stack">${m.join("")}</div>`:""}

          <div class="st-res-columns">
            <div class="st-res-panel">
              <div class="st-block-label">MATCH STATISTICS</div>
              <div class="st-kv"><span>TOTAL POINTS</span><strong>${h.points??0}</strong></div>
              <div class="st-kv"><span>ROLLING / SCISSORS</span><strong>${h.rolling??0} / ${h.scissors??0}</strong></div>
              <div class="st-kv"><span>STUFF BLOCK</span><strong>${h.block??0}</strong></div>
              <div class="st-kv"><span>SERVE ACE</span><strong>${h.ace??0}</strong></div>
            </div>

            <div class="st-res-panel">
              <div class="st-block-label">EXP SETTLEMENT</div>
              <div class="st-kv"><span>${e?"STAGE VICTORY":"MATCH PARTICIPATION"}</span><strong>+${a.earnedBase}</strong></div>
              <div class="st-kv"><span>TECHNICAL BONUS</span><strong>+${a.techBonus}</strong></div>
              ${a.straightBonus>0?`<div class="st-kv"><span>STRAIGHT SETS</span><strong>+${a.straightBonus}</strong></div>`:""}
              ${a.firstClearBonus>0?`<div class="st-kv is-gold"><span>FIRST CLEAR BONUS</span><strong>+${a.firstClearBonus}</strong></div>`:""}
              <div class="st-res-total-line">
                <span>TOTAL EXP</span>
                <strong>+${a.totalExp.toLocaleString()}</strong>
              </div>
              <div class="st-res-wallet">BALANCE: ${a.newBalance.toLocaleString()} EXP</div>
            </div>
          </div>

          <div class="st-res-actions">
            <button type="button" class="st-btn st-btn-ghost" data-action="to-menu">メニューへ</button>
            <button type="button" class="st-btn st-btn-outline" data-action="to-team">育成へ</button>
            <button type="button" class="st-btn st-btn-gold" data-action="rematch">再戦</button>
            ${i?`<button type="button" class="st-btn st-btn-volt" data-action="next-stage">
                    次へ (${i.countryCode}) ${Xi(14)}
                  </button>`:""}
          </div>
        </div>
      </div>
    `,this.overlayEl.querySelector('[data-action="to-menu"]').onclick=()=>{this.onReturnToMenu&&this.onReturnToMenu(),this.showScreen("title")},this.overlayEl.querySelector('[data-action="to-team"]').onclick=()=>{this.onReturnToMenu&&this.onReturnToMenu(),this.showScreen("team")},this.overlayEl.querySelector('[data-action="rematch"]').onclick=()=>{this.hideForMatch(),this.onStartMatch&&this.onStartMatch({stage:n,lineupCharacters:this.getActiveLineupCharacters()})};const _=this.overlayEl.querySelector('[data-action="next-stage"]');_&&i&&(_.onclick=()=>{this.selectedStageIndex=t.stageIdx+1,this.hideForMatch(),this.onStartMatch&&this.onStartMatch({stage:i,lineupCharacters:this.getActiveLineupCharacters()})})}_injectStyles(){if(!document.getElementById("st-menu-fonts")){const e=document.createElement("link");e.id="st-menu-fonts",e.rel="stylesheet",e.href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:ital,wght@0,600;0,700;0,800;1,700;1,800&family=Noto+Sans+JP:wght@500;700;900&display=swap",document.head.appendChild(e)}if(document.getElementById("st-menu-flow-styles"))return;const t=document.createElement("style");t.id="st-menu-flow-styles",t.textContent=`
      :root {
        --st-bg: #090B0E;
        --st-panel: #11151C;
        --st-panel-2: #171C26;
        --st-ink: #F4F3EE;
        --st-muted: #939AA8;
        --st-line: rgba(244, 243, 238, 0.14);
        --st-line-strong: rgba(244, 243, 238, 0.28);
        --st-gold: #E8B931;
        --st-volt: #C6F91F;
        --st-red: #FF4D4F;
        --st-font-display: 'Barlow Condensed', 'Arial Narrow', 'Noto Sans JP', sans-serif;
        --st-font-body: 'Noto Sans JP', -apple-system, BlinkMacSystemFont, sans-serif;
      }

      #st-menu-overlay {
        position: fixed;
        inset: 0;
        z-index: 3000;
        color: var(--st-ink);
        font-family: var(--st-font-body);
        user-select: none;
        -webkit-user-select: none;
        box-sizing: border-box;
        overflow: hidden;
        background:
          repeating-linear-gradient(
            -45deg,
            rgba(244, 243, 238, 0.015) 0px,
            rgba(244, 243, 238, 0.015) 1px,
            transparent 1px,
            transparent 16px
          ),
          rgba(8, 10, 14, 0.9);
      }

      #st-menu-overlay[data-screen="title"] {
        background:
          linear-gradient(
            98deg,
            rgba(8, 10, 14, 0.94) 0%,
            rgba(8, 10, 14, 0.84) 38%,
            rgba(8, 10, 14, 0.28) 64%,
            rgba(8, 10, 14, 0.08) 100%
          );
      }

      #st-menu-overlay.is-hidden,
      #st-inmatch-menu-btn.is-hidden,
      #st-modal-backdrop.is-hidden {
        display: none !important;
      }

      @keyframes stSlideIn {
        from { opacity: 0; transform: translateY(8px); }
        to { opacity: 1; transform: translateY(0); }
      }
      .st-enter { animation: stSlideIn 0.22s cubic-bezier(0.22, 1, 0.36, 1) both; }

      .st-btn {
        appearance: none;
        border: 1px solid transparent;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 7px;
        font-family: var(--st-font-display);
        font-weight: 800;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        cursor: pointer;
        padding: 9px 18px;
        font-size: 15px;
        clip-path: polygon(8px 0, 100% 0, calc(100% - 8px) 100%, 0 100%);
        transition: transform 0.1s ease, filter 0.12s ease, background 0.12s ease;
      }
      .st-btn:active:not(:disabled) { transform: scale(0.97); }
      .st-btn:disabled { opacity: 0.36; cursor: not-allowed; }
      .st-btn-sm { padding: 6px 14px; font-size: 13px; }
      .st-btn-volt { background: var(--st-volt); color: #090B0E; }
      .st-btn-volt:hover:not(:disabled) { filter: brightness(1.06); }
      .st-btn-gold { background: var(--st-gold); color: #090B0E; }
      .st-btn-danger { background: var(--st-red); color: #F4F3EE; }
      .st-btn-outline {
        background: rgba(17, 21, 28, 0.85);
        color: var(--st-ink);
        border-color: var(--st-line-strong);
        clip-path: none;
      }
      .st-btn-outline:hover:not(:disabled) { border-color: var(--st-gold); color: var(--st-gold); }
      .st-btn-ghost {
        background: rgba(244, 243, 238, 0.08);
        color: var(--st-ink);
        clip-path: none;
      }
      .st-btn-locked-lg {
        width: 100%;
        background: rgba(255, 255, 255, 0.06);
        color: var(--st-muted);
        border: 1px solid var(--st-line);
        clip-path: none;
        padding: 11px 16px;
      }
      .st-btn-kickoff {
        width: 100%;
        padding: 11px 20px;
        font-size: 19px;
        letter-spacing: 0.12em;
      }

      .st-flag-svg {
        width: 28px;
        height: 19px;
        display: block;
        border: 1px solid rgba(255, 255, 255, 0.25);
        flex-shrink: 0;
      }

      /* 1. TITLE SCREEN */
      .st-title-stage {
        position: relative;
        width: 100%;
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding:
          max(14px, env(safe-area-inset-top))
          max(22px, env(safe-area-inset-right))
          max(44px, calc(env(safe-area-inset-bottom) + 34px))
          max(24px, env(safe-area-inset-left));
        box-sizing: border-box;
      }

      .st-title-rail {
        width: min(410px, 50vw);
        display: flex;
        flex-direction: column;
        gap: 16px;
        z-index: 2;
      }

      .st-title-brand {
        display: flex;
        align-items: center;
        gap: 12px;
        border-left: 4px solid var(--st-gold);
        padding-left: 12px;
      }
      .st-emblem-box {
        color: var(--st-gold);
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .st-kicker {
        font-family: var(--st-font-display);
        font-size: 12px;
        font-weight: 700;
        letter-spacing: 0.22em;
        color: var(--st-gold);
      }
      .st-wordmark {
        margin: 0;
        font-family: var(--st-font-display);
        font-size: clamp(32px, 5.2vw, 52px);
        font-weight: 800;
        font-style: italic;
        line-height: 0.92;
        letter-spacing: 0.02em;
        color: var(--st-ink);
      }
      .st-wordmark span { color: var(--st-volt); }

      .st-nav-stack {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .st-nav-item {
        position: relative;
        display: flex;
        align-items: center;
        gap: 12px;
        width: 100%;
        text-align: left;
        padding: 11px 16px 11px 14px;
        background: rgba(17, 21, 28, 0.86);
        border: 1px solid var(--st-line);
        border-left: 3px solid var(--st-line-strong);
        color: var(--st-ink);
        cursor: pointer;
        clip-path: polygon(0 0, 100% 0, calc(100% - 10px) 100%, 0 100%);
        transition: transform 0.14s ease, border-color 0.14s ease, background 0.14s ease;
      }
      .st-nav-item:hover {
        transform: translateX(6px);
        border-left-color: var(--st-gold);
        background: rgba(25, 31, 42, 0.95);
      }
      .st-nav-primary {
        background: linear-gradient(95deg, #E8B931 0%, #D49B1A 100%);
        border-color: #F6D365;
        border-left-color: #090B0E;
        color: #090B0E;
      }
      .st-nav-primary:hover {
        background: linear-gradient(95deg, #F2C94C 0%, #E8B931 100%);
        border-left-color: #090B0E;
      }
      .st-nav-primary .st-nav-index,
      .st-nav-primary .st-nav-sub,
      .st-nav-primary .st-nav-stat { color: rgba(9, 11, 14, 0.78); }
      .st-nav-item.is-locked { opacity: 0.56; }
      .st-nav-index {
        font-family: var(--st-font-display);
        font-size: 14px;
        font-weight: 800;
        color: var(--st-gold);
        width: 20px;
      }
      .st-nav-body {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
      }
      .st-nav-label {
        font-family: var(--st-font-display);
        font-size: clamp(19px, 2.5vw, 24px);
        font-weight: 800;
        font-style: italic;
        letter-spacing: 0.04em;
        line-height: 1.05;
      }
      .st-nav-sub {
        font-size: 10.5px;
        color: var(--st-muted);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        margin-top: 2px;
      }
      .st-nav-right {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-shrink: 0;
      }
      .st-nav-stat {
        font-family: var(--st-font-display);
        font-size: 13px;
        font-weight: 800;
        letter-spacing: 0.08em;
        color: var(--st-volt);
      }

      .st-title-foot-actions {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding-top: 4px;
        border-top: 1px solid var(--st-line);
      }
      .st-foot-links {
        display: flex;
        align-items: center;
        gap: 14px;
      }
      .st-record-line {
        display: flex;
        align-items: baseline;
        gap: 8px;
        font-family: var(--st-font-display);
        font-size: 12px;
        letter-spacing: 0.14em;
        color: var(--st-muted);
      }
      .st-record-line strong { font-size: 16px; color: var(--st-ink); }
      .st-link-info, .st-link-danger {
        background: none;
        border: none;
        padding: 3px 0;
        font-family: var(--st-font-display);
        font-size: 12px;
        font-weight: 700;
        letter-spacing: 0.14em;
        cursor: pointer;
      }
      .st-link-info { color: var(--st-gold); }
      .st-link-info:hover { color: var(--st-volt); }
      .st-link-danger { color: var(--st-muted); }
      .st-link-danger:hover { color: var(--st-red); }

      .st-title-live-hud {
        align-self: flex-start;
        display: flex;
        flex-direction: column;
        align-items: flex-end;
        gap: 8px;
      }
      .st-live-badge {
        display: inline-flex;
        align-items: center;
        gap: 7px;
        padding: 4px 10px;
        background: rgba(9, 11, 14, 0.78);
        border: 1px solid var(--st-line);
        font-family: var(--st-font-display);
        font-size: 11px;
        font-weight: 700;
        letter-spacing: 0.16em;
        color: var(--st-ink);
      }
      .st-live-dot {
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: var(--st-red);
      }
      .st-regu-card {
        width: 210px;
        background: rgba(9, 11, 14, 0.76);
        border: 1px solid var(--st-line);
        border-top: 2px solid var(--st-gold);
        padding: 8px 10px;
        display: flex;
        flex-direction: column;
        gap: 5px;
      }
      .st-regu-card-head {
        display: flex;
        justify-content: space-between;
        font-family: var(--st-font-display);
        font-size: 11px;
        letter-spacing: 0.12em;
        color: var(--st-muted);
        padding-bottom: 4px;
        border-bottom: 1px solid var(--st-line);
      }
      .st-regu-card-head strong { color: var(--st-volt); }
      .st-regu-row {
        display: grid;
        grid-template-columns: 24px 1fr auto;
        align-items: center;
        gap: 6px;
        font-size: 11.5px;
      }
      .st-regu-tag { font-family: var(--st-font-display); font-weight: 800; font-size: 12px; }
      .st-regu-name { font-weight: 700; }
      .st-regu-ovr {
        font-family: var(--st-font-display);
        font-size: 13px;
        font-weight: 800;
        color: var(--st-ink);
      }

      .st-broadcast-ticker {
        position: absolute;
        left: 0;
        right: 0;
        bottom: 0;
        height: 30px;
        background: rgba(9, 11, 14, 0.94);
        border-top: 1px solid var(--st-line);
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 0 max(16px, env(safe-area-inset-right)) 0 0;
        font-family: var(--st-font-display);
        font-size: 12px;
        letter-spacing: 0.12em;
      }
      .st-ticker-tag {
        height: 100%;
        display: flex;
        align-items: center;
        padding: 0 18px 0 max(16px, env(safe-area-inset-left));
        background: var(--st-gold);
        color: #090B0E;
        font-weight: 800;
        clip-path: polygon(0 0, 100% 0, calc(100% - 10px) 100%, 0 100%);
      }
      .st-ticker-metrics {
        display: flex;
        align-items: center;
        gap: 10px;
        color: var(--st-muted);
      }
      .st-ticker-metrics strong { color: var(--st-ink); font-size: 14px; }
      .st-sep { opacity: 0.35; }
      .st-ticker-right { color: var(--st-muted); font-size: 11px; }

      /* 共通サブ画面ヘッダー・シェル */
      .st-page-shell {
        width: 100%;
        max-width: 1120px;
        height: 100%;
        margin: 0 auto;
        display: flex;
        flex-direction: column;
        gap: 10px;
        padding:
          max(10px, env(safe-area-inset-top))
          max(16px, env(safe-area-inset-right))
          max(10px, env(safe-area-inset-bottom))
          max(16px, env(safe-area-inset-left));
        box-sizing: border-box;
      }

      .st-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding-bottom: 8px;
        border-bottom: 1px solid var(--st-line);
        flex-shrink: 0;
      }
      .st-header-left, .st-header-right {
        display: flex;
        align-items: center;
        gap: 10px;
      }
      .st-back-btn {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 6px 11px;
        background: var(--st-panel);
        border: 1px solid var(--st-line-strong);
        color: var(--st-ink);
        font-family: var(--st-font-display);
        font-size: 13px;
        font-weight: 800;
        letter-spacing: 0.1em;
        cursor: pointer;
      }
      .st-back-btn:hover { border-color: var(--st-gold); color: var(--st-gold); }
      .st-header-kicker {
        display: block;
        font-family: var(--st-font-display);
        font-size: 10px;
        font-weight: 700;
        letter-spacing: 0.18em;
        color: var(--st-gold);
      }
      .st-header-title h2 {
        margin: 0;
        font-family: var(--st-font-display);
        font-size: clamp(19px, 2.8vw, 26px);
        font-weight: 800;
        font-style: italic;
        line-height: 1;
        letter-spacing: 0.04em;
      }
      .st-header-title h2 em {
        font-style: normal;
        color: var(--st-volt);
        font-size: 16px;
        margin-left: 6px;
      }
      .st-exp-chip {
        display: inline-flex;
        align-items: baseline;
        gap: 7px;
        padding: 4px 12px;
        background: var(--st-panel);
        border: 1px solid rgba(232, 185, 49, 0.45);
        font-family: var(--st-font-display);
      }
      .st-exp-chip span { font-size: 11px; font-weight: 700; letter-spacing: 0.12em; color: var(--st-gold); }
      .st-exp-chip strong { font-size: 17px; font-weight: 800; font-variant-numeric: tabular-nums; }
      .st-exp-delta { font-style: normal; font-size: 13px; font-weight: 800; color: var(--st-volt); }

      .st-block-label {
        font-family: var(--st-font-display);
        font-size: 11px;
        font-weight: 800;
        letter-spacing: 0.16em;
        color: var(--st-muted);
      }
      .st-block-label span { font-family: var(--st-font-body); font-size: 10px; font-weight: 500; }

      /* 2. WORLD TOUR SCREEN */
      .st-tour-layout {
        flex: 1;
        min-height: 0;
        display: grid;
        grid-template-columns: 1.35fr 1fr;
        gap: 12px;
      }
      .st-nation-grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        grid-template-rows: repeat(2, 1fr);
        gap: 8px;
        min-height: 0;
      }
      .st-nation-card {
        position: relative;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        text-align: left;
        padding: 10px 11px;
        background: var(--st-panel);
        border: 1px solid var(--st-line);
        border-top: 3px solid var(--team-accent);
        color: var(--st-ink);
        cursor: pointer;
        transition: border-color 0.12s ease, transform 0.12s ease, background 0.12s ease;
      }
      .st-nation-card:hover { background: var(--st-panel-2); }
      .st-nation-card.is-selected {
        background: #1A202C;
        border-color: var(--st-volt);
        box-shadow: inset 0 0 0 1px var(--st-volt);
      }
      .st-nation-card.is-locked { opacity: 0.45; filter: saturate(0.35); }
      .st-nation-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 4px;
      }
      .st-nation-flag-wrap { display: flex; align-items: center; gap: 6px; }
      .st-nation-num {
        font-family: var(--st-font-display);
        font-size: 12px;
        font-weight: 800;
        color: var(--st-muted);
      }
      .st-nation-status {
        display: inline-flex;
        align-items: center;
        gap: 3px;
        font-family: var(--st-font-display);
        font-size: 10px;
        font-weight: 800;
        letter-spacing: 0.08em;
      }
      .st-nation-status.is-clear { color: var(--st-volt); }
      .st-nation-status.is-open { color: var(--st-gold); }
      .st-nation-status.is-lock { color: var(--st-muted); }

      .st-nation-name {
        font-size: clamp(13px, 1.6vw, 16px);
        font-weight: 900;
        margin-top: 4px;
      }
      .st-nation-tag {
        font-size: 10px;
        color: var(--st-muted);
        line-height: 1.3;
      }
      .st-nation-foot {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-top: 6px;
        padding-top: 5px;
        border-top: 1px solid var(--st-line);
      }
      .st-nation-code {
        font-family: var(--st-font-display);
        font-size: 12px;
        font-weight: 800;
        letter-spacing: 0.1em;
        color: var(--st-ink);
      }
      .st-diff-bars { display: inline-flex; gap: 2px; }
      .st-diff-bars i {
        display: block;
        width: 7px;
        height: 4px;
        background: rgba(244, 243, 238, 0.14);
        transform: skewX(-18deg);
      }
      .st-diff-bars i.is-on { background: var(--st-gold); }

      .st-scout-panel {
        background: var(--st-panel);
        border: 1px solid var(--st-line);
        padding: 12px 14px;
        display: flex;
        flex-direction: column;
        gap: 8px;
        overflow-y: auto;
        min-height: 0;
      }
      .st-scout-head {
        display: flex;
        align-items: center;
        gap: 10px;
        padding-left: 10px;
        border-left: 4px solid var(--team-accent);
      }
      .st-scout-flag-lg .st-flag-svg { width: 42px; height: 28px; }
      .st-scout-kicker {
        font-family: var(--st-font-display);
        font-size: 11px;
        font-weight: 700;
        letter-spacing: 0.14em;
        color: var(--st-muted);
      }
      .st-scout-title { font-size: 18px; font-weight: 900; line-height: 1.1; }
      .st-scout-style { font-size: 11px; font-weight: 700; color: var(--st-gold); margin-top: 1px; }
      .st-scout-desc { margin: 0; font-size: 11.5px; line-height: 1.48; color: #CDD2DC; }
      .st-scout-hint {
        display: flex;
        flex-direction: column;
        gap: 2px;
        padding: 7px 9px;
        background: rgba(232, 185, 49, 0.08);
        border-left: 2px solid var(--st-gold);
        font-size: 11px;
        color: var(--st-ink);
      }
      .st-hint-tag {
        font-family: var(--st-font-display);
        font-size: 10px;
        font-weight: 800;
        letter-spacing: 0.14em;
        color: var(--st-gold);
      }
      .st-scout-block { display: flex; flex-direction: column; gap: 4px; }
      .st-scout-list { display: flex; flex-direction: column; gap: 4px; }
      .st-scout-row {
        display: grid;
        grid-template-columns: 26px 1fr auto 32px;
        align-items: center;
        gap: 8px;
        padding: 4px 8px;
        background: var(--st-panel-2);
        font-size: 11.5px;
      }
      .st-scout-role { font-family: var(--st-font-display); font-weight: 800; font-size: 12px; }
      .st-scout-name { font-weight: 700; }
      .st-scout-peak { font-family: var(--st-font-display); font-size: 12px; color: var(--st-muted); }
      .st-scout-peak b { color: var(--st-gold); }
      .st-scout-ovr {
        text-align: right;
        font-family: var(--st-font-display);
        font-size: 14px;
        font-weight: 800;
      }
      .st-reward-strip {
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
        padding-top: 4px;
        border-top: 1px solid var(--st-line);
      }
      .st-reward-item {
        flex: 1;
        min-width: 110px;
        display: flex;
        flex-direction: column;
        background: var(--st-panel-2);
        padding: 5px 8px;
      }
      .st-reward-item span {
        font-family: var(--st-font-display);
        font-size: 9.5px;
        font-weight: 700;
        letter-spacing: 0.12em;
        color: var(--st-muted);
      }
      .st-reward-item strong { font-size: 11.5px; color: var(--st-gold); }
      .st-reward-item.is-unlock strong { color: var(--st-volt); }
      .st-scout-cta { margin-top: auto; padding-top: 4px; }

      /* 3. TEAM & TRAINING SCREEN */
      .st-team-layout {
        flex: 1;
        min-height: 0;
        display: grid;
        grid-template-columns: 0.96fr 1.44fr;
        gap: 12px;
      }
      .st-team-col-left, .st-team-col-right {
        background: var(--st-panel);
        border: 1px solid var(--st-line);
        padding: 10px 12px;
        display: flex;
        flex-direction: column;
        gap: 8px;
        min-height: 0;
      }

      .st-court-box {
        position: relative;
        height: 128px;
        flex-shrink: 0;
        background: #0D1117;
        border: 1px solid var(--st-line);
      }
      .st-court-label {
        position: absolute;
        top: 3px;
        left: 7px;
        font-family: var(--st-font-display);
        font-size: 9.5px;
        font-weight: 700;
        letter-spacing: 0.14em;
        color: var(--st-muted);
        pointer-events: none;
      }
      .st-court-svg { width: 100%; height: 100%; display: block; }
      .st-court-node {
        position: absolute;
        transform: translate(-50%, -50%);
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 4px 8px 4px 5px;
        background: rgba(17, 21, 28, 0.94);
        border: 1px solid var(--st-line-strong);
        color: var(--st-ink);
        cursor: pointer;
        transition: border-color 0.12s ease, transform 0.12s ease;
      }
      .st-court-node:hover { border-color: var(--role-color); }
      .st-court-node.is-selected {
        border-color: var(--role-color);
        background: #1B2230;
        box-shadow: 0 0 0 1px var(--role-color);
        transform: translate(-50%, -50%) scale(1.04);
      }
      .st-node-feeder { left: 26%; top: 38%; }
      .st-node-killer { left: 74%; top: 38%; }
      .st-node-tekong { left: 50%; top: 76%; }
      .st-node-badge {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 22px;
        height: 22px;
        background: var(--role-color);
        color: #090B0E;
        font-family: var(--st-font-display);
        font-size: 12px;
        font-weight: 800;
      }
      .st-node-info {
        display: flex;
        flex-direction: column;
        text-align: left;
        line-height: 1.05;
      }
      .st-node-info strong { font-size: 11px; font-weight: 900; }
      .st-node-info em {
        font-style: normal;
        font-family: var(--st-font-display);
        font-size: 10px;
        font-weight: 700;
        color: var(--st-gold);
      }

      .st-roster-wrap {
        flex: 1;
        min-height: 0;
        display: flex;
        flex-direction: column;
        gap: 5px;
      }
      .st-roster-list {
        flex: 1;
        min-height: 0;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        gap: 5px;
      }
      .st-roster-item {
        display: flex;
        align-items: center;
        gap: 9px;
        text-align: left;
        padding: 7px 9px;
        background: var(--st-panel-2);
        border: 1px solid var(--st-line);
        color: var(--st-ink);
        cursor: pointer;
      }
      .st-roster-item.is-equipped {
        border-color: var(--st-volt);
        background: rgba(198, 249, 31, 0.08);
      }
      .st-roster-item.is-locked { opacity: 0.45; cursor: not-allowed; }
      .st-kit-chip {
        width: 14px;
        height: 28px;
        border-bottom: 5px solid #fff;
        flex-shrink: 0;
      }
      .st-roster-main { flex: 1; min-width: 0; display: flex; flex-direction: column; }
      .st-roster-name { font-size: 12.5px; font-weight: 900; display: flex; align-items: center; gap: 5px; }
      .st-roster-name small { font-size: 10px; font-weight: 500; color: var(--st-muted); }
      .st-in-badge {
        padding: 1px 5px;
        background: var(--st-volt);
        color: #090B0E;
        font-family: var(--st-font-display);
        font-size: 9.5px;
        font-weight: 800;
        letter-spacing: 0.08em;
      }
      .st-roster-sub {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        font-size: 10px;
        color: var(--st-muted);
        margin-top: 2px;
      }
      .st-roster-ovr {
        font-family: var(--st-font-display);
        font-size: 18px;
        font-weight: 800;
        color: var(--st-gold);
      }

      .st-profile-head {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 10px;
        padding-bottom: 7px;
        border-bottom: 1px solid var(--st-line);
      }
      .st-profile-role {
        font-family: var(--st-font-display);
        font-size: 11px;
        font-weight: 800;
        letter-spacing: 0.14em;
      }
      .st-profile-name {
        font-family: var(--st-font-display);
        font-size: 24px;
        font-weight: 800;
        line-height: 1.05;
        letter-spacing: 0.03em;
      }
      .st-profile-name span {
        font-family: var(--st-font-body);
        font-size: 12px;
        font-weight: 700;
        color: var(--st-muted);
        margin-left: 6px;
      }
      .st-profile-bio { font-size: 10.5px; color: #C2C7D1; margin-top: 2px; }
      .st-ovr-box {
        display: flex;
        flex-direction: column;
        align-items: flex-end;
        padding: 3px 10px;
        background: var(--st-panel-2);
        border-right: 3px solid var(--st-gold);
        flex-shrink: 0;
      }
      .st-ovr-box span {
        font-family: var(--st-font-display);
        font-size: 10px;
        font-weight: 700;
        letter-spacing: 0.14em;
        color: var(--st-muted);
      }
      .st-ovr-box strong {
        font-family: var(--st-font-display);
        font-size: 26px;
        font-weight: 800;
        line-height: 0.95;
      }
      .st-ovr-box strong em {
        font-style: normal;
        font-size: 15px;
        color: var(--st-volt);
        margin-left: 2px;
      }

      .st-training-grid {
        flex: 1;
        min-height: 0;
        display: grid;
        grid-template-columns: 185px 1fr;
        gap: 10px;
        align-items: center;
      }
      .st-radar-wrap {
        display: flex;
        align-items: center;
        justify-content: center;
        height: 100%;
        background: #0D1117;
        border: 1px solid var(--st-line);
      }
      .st-radar-svg { width: 100%; max-height: 178px; display: block; }
      .st-radar-poly { transition: all 0.2s cubic-bezier(0.22, 1, 0.36, 1); }

      .st-train-list {
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        gap: 9px;
      }
      .st-train-row {
        display: grid;
        grid-template-columns: 82px 1fr 48px 86px;
        align-items: center;
        gap: 7px;
      }
      .st-train-key-col { display: flex; flex-direction: column; line-height: 1.1; }
      .st-train-key {
        font-family: var(--st-font-display);
        font-size: 14px;
        font-weight: 800;
        letter-spacing: 0.06em;
      }
      .st-train-desc { font-size: 9px; color: var(--st-muted); }
      .st-train-bar {
        position: relative;
        height: 7px;
        background: rgba(244, 243, 238, 0.1);
        overflow: hidden;
      }
      .st-train-bar-cur { position: absolute; left: 0; top: 0; bottom: 0; }
      .st-train-bar-add { position: absolute; top: 0; bottom: 0; background: var(--st-volt); }
      .st-train-val {
        text-align: right;
        font-family: var(--st-font-display);
        font-size: 16px;
        font-weight: 800;
        font-variant-numeric: tabular-nums;
      }
      .st-train-next { font-style: normal; font-size: 12px; color: var(--st-volt); margin-left: 2px; }
      .st-train-btns { display: flex; justify-content: flex-end; gap: 4px; }
      .st-qty-btn {
        background: var(--st-panel-2);
        border: 1px solid var(--st-line-strong);
        color: var(--st-ink);
        font-family: var(--st-font-display);
        font-size: 13px;
        font-weight: 800;
        padding: 3px 7px;
        min-width: 26px;
        cursor: pointer;
      }
      .st-qty-btn.is-add {
        border-color: rgba(198, 249, 31, 0.5);
        color: var(--st-volt);
        min-width: 52px;
      }
      .st-qty-btn.is-add small { font-size: 10px; opacity: 0.85; margin-left: 3px; color: var(--st-ink); }
      .st-qty-btn:disabled { opacity: 0.28; cursor: not-allowed; }

      .st-train-footer {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding-top: 7px;
        border-top: 1px solid var(--st-line);
      }
      .st-train-cost { font-size: 11px; color: var(--st-muted); }
      .st-train-cost strong { color: var(--st-gold); font-family: var(--st-font-display); font-size: 14px; }
      .st-train-actions { display: flex; gap: 6px; }

      /* 4. RESULT SCREEN */
      .st-result-stage {
        width: 100%;
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 12px;
        box-sizing: border-box;
      }
      .st-result-board {
        width: 100%;
        max-width: 760px;
        max-height: 100%;
        overflow-y: auto;
        background: var(--st-panel);
        border: 1px solid var(--st-line-strong);
        border-top: 4px solid var(--st-volt);
        padding: 16px 20px;
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      .st-result-board.is-lose { border-top-color: var(--st-red); }
      .st-res-banner {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding-bottom: 10px;
        border-bottom: 1px solid var(--st-line);
      }
      .st-res-kicker {
        display: flex;
        align-items: center;
        gap: 8px;
        font-family: var(--st-font-display);
        font-size: 12px;
        font-weight: 700;
        letter-spacing: 0.14em;
        color: var(--st-muted);
      }
      .st-res-verdict {
        font-family: var(--st-font-display);
        font-size: clamp(32px, 5vw, 48px);
        font-weight: 800;
        font-style: italic;
        line-height: 0.94;
        color: var(--st-volt);
        margin-top: 4px;
      }
      .st-result-board.is-lose .st-res-verdict { color: var(--st-red); }
      .st-res-scorebox { text-align: right; }
      .st-res-sets {
        font-family: var(--st-font-display);
        font-size: 38px;
        font-weight: 800;
        line-height: 1;
      }
      .st-res-sets span { color: var(--st-muted); margin: 0 5px; }
      .st-res-setlist { display: flex; gap: 6px; justify-content: flex-end; margin-top: 4px; }
      .st-set-pill {
        padding: 2px 7px;
        background: var(--st-panel-2);
        font-family: var(--st-font-display);
        font-size: 11px;
        color: var(--st-muted);
      }
      .st-set-pill b { color: var(--st-ink); }

      .st-unlock-stack { display: flex; flex-direction: column; gap: 5px; }
      .st-unlock-row {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 6px 10px;
        background: rgba(198, 249, 31, 0.1);
        border-left: 3px solid var(--st-volt);
        font-size: 12px;
      }
      .st-unlock-row.is-champ {
        background: rgba(232, 185, 49, 0.14);
        border-left-color: var(--st-gold);
      }
      .st-unlock-icon { color: var(--st-volt); display: flex; }
      .st-unlock-row.is-champ .st-unlock-icon { color: var(--st-gold); }

      .st-res-columns {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 10px;
      }
      .st-res-panel {
        background: var(--st-panel-2);
        border: 1px solid var(--st-line);
        padding: 10px 12px;
        display: flex;
        flex-direction: column;
        gap: 5px;
      }
      .st-kv {
        display: flex;
        justify-content: space-between;
        font-size: 12px;
        color: #CBD1DC;
      }
      .st-kv strong { font-family: var(--st-font-display); font-size: 15px; color: var(--st-ink); }
      .st-kv.is-gold strong { color: var(--st-gold); }
      .st-res-total-line {
        margin-top: 4px;
        padding-top: 6px;
        border-top: 1px solid var(--st-line-strong);
        display: flex;
        justify-content: space-between;
        align-items: baseline;
        font-family: var(--st-font-display);
        font-size: 14px;
        font-weight: 800;
        color: var(--st-volt);
      }
      .st-res-total-line strong { font-size: 20px; }
      .st-res-wallet {
        text-align: right;
        font-family: var(--st-font-display);
        font-size: 11px;
        letter-spacing: 0.1em;
        color: var(--st-muted);
      }
      .st-res-actions {
        display: flex;
        justify-content: flex-end;
        gap: 8px;
        flex-wrap: wrap;
      }

      /* 試合中コンパクトMENUボタン */
      #st-inmatch-menu-btn {
        position: fixed;
        top: max(10px, env(safe-area-inset-top));
        left: max(12px, env(safe-area-inset-left));
        z-index: 2400;
        display: inline-flex;
        align-items: center;
        gap: 7px;
        padding: 6px 12px;
        background: rgba(9, 11, 14, 0.82);
        border: 1px solid var(--st-line-strong);
        border-left: 3px solid var(--st-gold);
        color: var(--st-ink);
        font-family: var(--st-font-display);
        font-size: 13px;
        font-weight: 800;
        letter-spacing: 0.12em;
        cursor: pointer;
      }
      .st-burger {
        width: 11px;
        height: 7px;
        border-top: 2px solid var(--st-gold);
        border-bottom: 2px solid var(--st-gold);
      }

      /* モーダル・操作ガイド・トースト */
      #st-modal-backdrop {
        position: fixed;
        inset: 0;
        z-index: 4000;
        background: rgba(5, 7, 10, 0.8);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
      }
      .st-modal-card {
        width: 100%;
        max-width: 390px;
        padding: 18px 20px;
        background: var(--st-panel);
        border: 1px solid var(--st-line-strong);
        border-top: 3px solid var(--st-red);
        color: var(--st-ink);
      }
      .st-controls-card {
        max-width: 520px;
        max-height: 90vh;
        overflow-y: auto;
        border-top-color: var(--st-volt);
      }
      .st-ctrl-list {
        display: flex;
        flex-direction: column;
        gap: 7px;
        margin: 8px 0 14px;
      }
      .st-ctrl-row {
        display: flex;
        flex-direction: column;
        gap: 2px;
        padding: 6px 9px;
        background: var(--st-panel-2);
        border-left: 2px solid var(--st-gold);
        font-size: 11px;
        line-height: 1.45;
        color: #CBD1DC;
      }
      .st-ctrl-row strong {
        font-family: var(--st-font-display);
        font-size: 12.5px;
        letter-spacing: 0.08em;
        color: var(--st-gold);
      }
      .st-ctrl-row span strong {
        font-family: var(--st-font-body);
        font-size: 11px;
        color: var(--st-ink);
      }
      .st-modal-kicker {
        font-family: var(--st-font-display);
        font-size: 10.5px;
        font-weight: 800;
        letter-spacing: 0.18em;
        color: var(--st-red);
      }
      .st-modal-title {
        font-family: var(--st-font-display);
        font-size: 22px;
        font-weight: 800;
        margin: 2px 0 6px;
      }
      .st-modal-desc { font-size: 12px; line-height: 1.5; color: #C2C7D1; margin-bottom: 16px; }
      .st-modal-actions { display: flex; justify-content: flex-end; gap: 8px; }

      #st-menu-toast {
        position: fixed;
        bottom: 38px;
        right: 20px;
        z-index: 4500;
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 9px 16px 9px 12px;
        background: var(--st-panel);
        border: 1px solid var(--st-line-strong);
        color: var(--st-ink);
        font-family: var(--st-font-display);
        font-size: 14px;
        font-weight: 800;
        letter-spacing: 0.08em;
        opacity: 0;
        pointer-events: none;
        transform: translateX(16px);
        transition: opacity 0.18s ease, transform 0.18s ease;
      }
      #st-menu-toast.is-visible { opacity: 1; transform: translateX(0); }
      .st-toast-bar { width: 4px; height: 16px; display: block; }

      .st-kit-toggle {
        display: flex;
        align-items: center;
        gap: 8px;
        margin: 8px 0 10px;
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
      }
      .st-kit-grid {
        display: flex;
        flex-direction: column;
        gap: 6px;
        margin-bottom: 14px;
      }
      .st-kit-grid.is-disabled { opacity: 0.45; }
      .st-kit-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 6px 10px;
        background: var(--st-panel-2);
        border: 1px solid var(--st-line);
        font-size: 12px;
      }
      .st-kit-input-wrap {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .st-kit-input-wrap code {
        font-family: var(--st-font-display);
        font-size: 12px;
        color: var(--st-muted);
      }
      .st-kit-input-wrap input[type="color"] {
        width: 34px;
        height: 24px;
        border: 1px solid var(--st-line-strong);
        background: none;
        padding: 0;
        cursor: pointer;
      }

      @media (max-height: 430px) {
        .st-title-rail { gap: 10px; }
        .st-nav-item { padding: 8px 12px; }
        .st-page-shell { gap: 6px; padding-top: 6px; padding-bottom: 6px; }
        .st-header { padding-bottom: 5px; }
        .st-nation-card { padding: 7px 8px; }
        .st-scout-panel { padding: 9px 11px; gap: 5px; }
        .st-court-box { height: 102px; }
        .st-training-grid { grid-template-columns: 150px 1fr; gap: 8px; }
        .st-radar-svg { max-height: 148px; }
        .st-train-row { grid-template-columns: 74px 1fr 44px 80px; gap: 5px; }
        .st-result-board { padding: 12px 14px; gap: 8px; }
      }
    `,document.head.appendChild(t)}}const Ol="sepak_takraw_3d_audio_v1";class q0{constructor(){this.ctx=null,this.masterGain=null,this.compressor=null,this.reverbNode=null,this.reverbSend=null,this.noiseBuffer=null,this.unlocked=!1,this.muted=this._loadMutedState(),this.masterVolume=.85,this._uiListenersAttached=!1,this._lastUiTapTime=0,this._bindUnlockListeners()}_loadMutedState(){try{const t=window.localStorage.getItem(Ol);if(!t)return!1;const e=JSON.parse(t);return!!(e!=null&&e.muted)}catch{return!1}}_saveMutedState(){try{window.localStorage.setItem(Ol,JSON.stringify({muted:this.muted}))}catch{}}_bindUnlockListeners(){const t=()=>{this.unlock(),this.unlocked&&this.ctx&&this.ctx.state==="running"&&(window.removeEventListener("pointerdown",t,!0),window.removeEventListener("touchstart",t,!0),window.removeEventListener("mousedown",t,!0),window.removeEventListener("keydown",t,!0),window.removeEventListener("click",t,!0))};window.addEventListener("pointerdown",t,{capture:!0,passive:!0}),window.addEventListener("touchstart",t,{capture:!0,passive:!0}),window.addEventListener("mousedown",t,{capture:!0,passive:!0}),window.addEventListener("keydown",t,{capture:!0,passive:!0}),window.addEventListener("click",t,{capture:!0,passive:!0}),document.addEventListener("visibilitychange",()=>{document.visibilityState==="visible"&&this.ctx&&this.ctx.state==="suspended"&&this.ctx.resume().catch(()=>{})})}unlock(){const t=window.AudioContext||window.webkitAudioContext;if(!t)return!1;try{if(this.ctx||(this.ctx=new t({latencyHint:"interactive"}),this._buildMasterBus()),this.ctx.state==="suspended"&&this.ctx.resume().catch(()=>{}),!this.unlocked){const e=this.ctx.createBuffer(1,1,22050),n=this.ctx.createBufferSource();n.buffer=e,n.connect(this.ctx.destination),n.start(0),n.onended=()=>n.disconnect(),this.unlocked=!0}return!0}catch{return!1}}_ensureReady(){return this.muted||(this.ctx||this.unlock(),!this.ctx)?!1:(this.ctx.state==="suspended"&&this.ctx.resume().catch(()=>{}),this.ctx.state==="running")}_buildMasterBus(){const t=this.ctx;this.compressor=t.createDynamicsCompressor(),this.compressor.threshold.value=-10,this.compressor.knee.value=14,this.compressor.ratio.value=6,this.compressor.attack.value=.003,this.compressor.release.value=.16,this.masterGain=t.createGain(),this.masterGain.gain.value=this.muted?0:this.masterVolume,this.reverbNode=t.createConvolver(),this.reverbNode.buffer=this._createGymImpulseResponse(.52,3.2),this.reverbSend=t.createGain(),this.reverbSend.gain.value=.24;const e=t.createBiquadFilter();e.type="lowpass",e.frequency.value=3400,this.reverbSend.connect(this.reverbNode),this.reverbNode.connect(e),e.connect(this.compressor),this.compressor.connect(this.masterGain),this.masterGain.connect(t.destination),this.noiseBuffer=this._createNoiseBuffer(2)}_createNoiseBuffer(t){const e=this.ctx,n=Math.floor(e.sampleRate*t),i=e.createBuffer(1,n,e.sampleRate),r=i.getChannelData(0);for(let a=0;a<n;a++)r[a]=Math.random()*2-1;return i}_createGymImpulseResponse(t,e){const n=this.ctx,i=Math.floor(n.sampleRate*t),r=n.createBuffer(2,i,n.sampleRate);for(let a=0;a<2;a++){const o=r.getChannelData(a);for(let h=0;h<i;h++){const u=h/i,d=Math.pow(1-u,e);o[h]=(Math.random()*2-1)*d*.55}const l=Math.floor(n.sampleRate*(.014+a*.003)),c=Math.floor(n.sampleRate*(.031+a*.004));l<i&&(o[l]+=.42),c<i&&(o[c]+=.28)}return r}_connectOutput(t,e=.25){if(t.connect(this.compressor),e>0&&this.reverbSend){const n=this.ctx.createGain();n.gain.value=e,t.connect(n),n.connect(this.reverbSend)}}setMuted(t){if(this.muted=!!t,this._saveMutedState(),this.masterGain&&this.ctx){const e=this.ctx.currentTime;this.masterGain.gain.cancelScheduledValues(e),this.masterGain.gain.setTargetAtTime(this.muted?0:this.masterVolume,e,.015)}return this.muted}toggleMute(){const t=this.setMuted(!this.muted);return t||(this.unlock(),this.playUiTap("confirm")),t}isMuted(){return this.muted}setMasterVolume(t){this.masterVolume=Math.max(0,Math.min(1,t)),this.masterGain&&this.ctx&&!this.muted&&this.masterGain.gain.setTargetAtTime(this.masterVolume,this.ctx.currentTime,.02)}playBallHit(t="serve",e=1){if(!this._ensureReady())return;const n=this.ctx,i=n.currentTime,r=Math.max(.35,Math.min(1.4,e)),a={receive:{bodyF:430,overF:940,snapF:2300,snapQ:2.2,thumpF:155,bodyLen:.075,gain:.56,rev:.24},toss:{bodyF:520,overF:1120,snapF:2650,snapQ:2.4,thumpF:170,bodyLen:.07,gain:.48,rev:.22},tap:{bodyF:590,overF:1280,snapF:3100,snapQ:2,thumpF:185,bodyLen:.085,gain:.72,rev:.28},serve:{bodyF:545,overF:1210,snapF:3350,snapQ:1.8,thumpF:205,bodyLen:.115,gain:.94,rev:.42},scissors:{bodyF:575,overF:1320,snapF:3600,snapQ:1.7,thumpF:220,bodyLen:.12,gain:.98,rev:.46},rolling:{bodyF:600,overF:1380,snapF:3850,snapQ:1.5,thumpF:240,bodyLen:.135,gain:1.05,rev:.52}},o=a[t]||a.serve,l=n.createGain();l.gain.value=o.gain*r,this._connectOutput(l,o.rev);const c=.96+Math.random()*.08,h=n.createOscillator();h.type="triangle",h.frequency.setValueAtTime(o.bodyF*1.38*c,i),h.frequency.exponentialRampToValueAtTime(o.bodyF*.86*c,i+o.bodyLen);const u=n.createBiquadFilter();u.type="bandpass",u.frequency.setValueAtTime(o.bodyF*1.15*c,i),u.Q.value=3.2;const d=n.createGain();d.gain.setValueAtTime(1e-4,i),d.gain.linearRampToValueAtTime(.9,i+.003),d.gain.exponentialRampToValueAtTime(8e-4,i+o.bodyLen),h.connect(u),u.connect(d),d.connect(l),h.start(i),h.stop(i+o.bodyLen+.02);const p=n.createOscillator();p.type="sine",p.frequency.setValueAtTime(o.overF*1.14*c,i),p.frequency.exponentialRampToValueAtTime(o.overF*.92*c,i+o.bodyLen*.85);const m=n.createGain();m.gain.setValueAtTime(1e-4,i),m.gain.linearRampToValueAtTime(.42,i+.002),m.gain.exponentialRampToValueAtTime(8e-4,i+o.bodyLen*.85),p.connect(m),m.connect(l),p.start(i),p.stop(i+o.bodyLen);const _=n.createBufferSource();_.buffer=this.noiseBuffer;const g=n.createBiquadFilter();g.type="bandpass",g.frequency.setValueAtTime(o.snapF*c,i),g.Q.value=o.snapQ;const f=n.createGain();f.gain.setValueAtTime(1e-4,i),f.gain.linearRampToValueAtTime(1.15,i+.0018),f.gain.exponentialRampToValueAtTime(8e-4,i+.028),_.connect(g),g.connect(f),f.connect(l),_.start(i,Math.random()*.8,.04);const y=n.createOscillator();y.type="sine",y.frequency.setValueAtTime(o.thumpF*c,i),y.frequency.exponentialRampToValueAtTime(58,i+.065);const v=n.createGain();v.gain.setValueAtTime(1e-4,i),v.gain.linearRampToValueAtTime(.65,i+.003),v.gain.exponentialRampToValueAtTime(8e-4,i+.07),y.connect(v),v.connect(l),y.start(i),y.stop(i+.08)}playRollingWindup(){if(!this._ensureReady())return;const t=this.ctx,e=t.currentTime,n=.34,i=t.createGain();i.gain.value=.72,this._connectOutput(i,.28);const r=t.createBufferSource();r.buffer=this.noiseBuffer;const a=t.createBiquadFilter();a.type="bandpass",a.Q.value=2.6,a.frequency.setValueAtTime(280,e),a.frequency.exponentialRampToValueAtTime(2150,e+n*.62),a.frequency.exponentialRampToValueAtTime(620,e+n);const o=t.createGain();o.gain.setValueAtTime(1e-4,e),o.gain.linearRampToValueAtTime(.88,e+n*.45),o.gain.exponentialRampToValueAtTime(8e-4,e+n),r.connect(a),a.connect(o),o.connect(i),r.start(e,Math.random()*.5,n+.05);const l=t.createOscillator();l.type="sine",l.frequency.setValueAtTime(95,e),l.frequency.exponentialRampToValueAtTime(210,e+n*.75);const c=t.createGain();c.gain.setValueAtTime(1e-4,e),c.gain.linearRampToValueAtTime(.28,e+n*.5),c.gain.exponentialRampToValueAtTime(8e-4,e+n),l.connect(c),c.connect(i),l.start(e),l.stop(e+n+.02)}playRollingImpact(){if(!this._ensureReady())return;this.playBallHit("rolling",1.15);const t=this.ctx,e=t.currentTime,n=t.createGain();n.gain.value=.92,this._connectOutput(n,.42);const i=t.createOscillator();i.type="sine",i.frequency.setValueAtTime(142,e),i.frequency.exponentialRampToValueAtTime(34,e+.34);const r=t.createGain();r.gain.setValueAtTime(1e-4,e),r.gain.linearRampToValueAtTime(1,e+.006),r.gain.exponentialRampToValueAtTime(8e-4,e+.38),i.connect(r),r.connect(n),i.start(e),i.stop(e+.4);const a=t.createOscillator();a.type="triangle",a.frequency.setValueAtTime(240,e),a.frequency.exponentialRampToValueAtTime(68,e+.16);const o=t.createBiquadFilter();o.type="lowpass",o.frequency.value=420;const l=t.createGain();l.gain.setValueAtTime(1e-4,e),l.gain.linearRampToValueAtTime(.52,e+.004),l.gain.exponentialRampToValueAtTime(8e-4,e+.19),a.connect(o),o.connect(l),l.connect(n),a.start(e),a.stop(e+.21);const c=t.createBufferSource();c.buffer=this.noiseBuffer;const h=t.createBiquadFilter();h.type="bandpass",h.Q.value=1.4,h.frequency.setValueAtTime(2600,e),h.frequency.exponentialRampToValueAtTime(520,e+.24);const u=t.createGain();u.gain.setValueAtTime(1e-4,e),u.gain.linearRampToValueAtTime(.46,e+.012),u.gain.exponentialRampToValueAtTime(8e-4,e+.25),c.connect(h),h.connect(u),u.connect(n),c.start(e,Math.random()*.7,.28)}playWhoosh(t=.65){if(!this._ensureReady())return;const e=this.ctx,n=e.currentTime,i=.16+t*.1,r=e.createBufferSource();r.buffer=this.noiseBuffer;const a=e.createBiquadFilter();a.type="bandpass",a.Q.value=2,a.frequency.setValueAtTime(420,n),a.frequency.exponentialRampToValueAtTime(1650+t*700,n+i*.55),a.frequency.exponentialRampToValueAtTime(480,n+i);const o=e.createGain();o.gain.setValueAtTime(1e-4,n),o.gain.linearRampToValueAtTime(.32*t,n+i*.35),o.gain.exponentialRampToValueAtTime(8e-4,n+i),r.connect(a),a.connect(o),this._connectOutput(o,.16),r.start(n,Math.random()*.8,i+.04)}playJump(t=.7){if(!this._ensureReady())return;const e=this.ctx,n=e.currentTime,i=e.createOscillator();i.type="sine",i.frequency.setValueAtTime(2150,n),i.frequency.exponentialRampToValueAtTime(2750,n+.045);const r=e.createGain();r.gain.setValueAtTime(1e-4,n),r.gain.linearRampToValueAtTime(.075*t,n+.008),r.gain.exponentialRampToValueAtTime(8e-4,n+.055),i.connect(r),this._connectOutput(r,.25),i.start(n),i.stop(n+.065);const a=e.createOscillator();a.type="sine",a.frequency.setValueAtTime(110,n),a.frequency.exponentialRampToValueAtTime(52,n+.07);const o=e.createGain();o.gain.setValueAtTime(1e-4,n),o.gain.linearRampToValueAtTime(.24*t,n+.005),o.gain.exponentialRampToValueAtTime(8e-4,n+.08),a.connect(o),this._connectOutput(o,.2),a.start(n),a.stop(n+.09)}playBlockCollision(t="stuff_block"){if(!this._ensureReady())return;const e=this.ctx,n=e.currentTime,i=e.createGain();if(i.gain.value=t==="one_touch"?.65:1,this._connectOutput(i,.45),t==="one_touch"){this.playBallHit("tap",.65);const d=e.createOscillator();d.type="triangle",d.frequency.setValueAtTime(980,n),d.frequency.exponentialRampToValueAtTime(640,n+.09);const p=e.createGain();p.gain.setValueAtTime(1e-4,n),p.gain.linearRampToValueAtTime(.32,n+.004),p.gain.exponentialRampToValueAtTime(8e-4,n+.1),d.connect(p),p.connect(i),d.start(n),d.stop(n+.11);return}const r=e.createOscillator();r.type="sine",r.frequency.setValueAtTime(t==="blast_through"?165:130,n),r.frequency.exponentialRampToValueAtTime(36,n+.26);const a=e.createGain();a.gain.setValueAtTime(1e-4,n),a.gain.linearRampToValueAtTime(.95,n+.004),a.gain.exponentialRampToValueAtTime(8e-4,n+.28),r.connect(a),a.connect(i),r.start(n),r.stop(n+.3);const o=e.createBufferSource();o.buffer=this.noiseBuffer;const l=e.createBiquadFilter();l.type="bandpass",l.frequency.setValueAtTime(t==="blast_through"?2400:1450,n),l.Q.value=1.2;const c=e.createGain();c.gain.setValueAtTime(1e-4,n),c.gain.linearRampToValueAtTime(.9,n+.003),c.gain.exponentialRampToValueAtTime(8e-4,n+.095),o.connect(l),l.connect(c),c.connect(i),o.start(n,Math.random()*.5,.12);const h=e.createOscillator();h.type="triangle",h.frequency.setValueAtTime(t==="blast_through"?760:520,n+.016),h.frequency.exponentialRampToValueAtTime(320,n+.14);const u=e.createGain();u.gain.setValueAtTime(1e-4,n+.016),u.gain.linearRampToValueAtTime(.62,n+.02),u.gain.exponentialRampToValueAtTime(8e-4,n+.15),h.connect(u),u.connect(i),h.start(n+.016),h.stop(n+.17)}playNetHit(t="net_fault"){if(!this._ensureReady())return;const e=this.ctx,n=e.currentTime,i=t==="net_cord",r=e.createOscillator();r.type="triangle",r.frequency.setValueAtTime(i?420:195,n),r.frequency.exponentialRampToValueAtTime(i?240:88,n+.18);const a=e.createGain();a.gain.setValueAtTime(1e-4,n),a.gain.linearRampToValueAtTime(i?.52:.62,n+.004),a.gain.exponentialRampToValueAtTime(8e-4,n+.2),r.connect(a),this._connectOutput(a,.3),r.start(n),r.stop(n+.22);const o=e.createBufferSource();o.buffer=this.noiseBuffer;const l=e.createBiquadFilter();l.type="bandpass",l.frequency.value=i?1900:820,l.Q.value=1.6;const c=e.createGain();c.gain.setValueAtTime(1e-4,n),c.gain.linearRampToValueAtTime(.45,n+.006),c.gain.exponentialRampToValueAtTime(8e-4,n+.16),o.connect(l),l.connect(c),this._connectOutput(c,.25),o.start(n,Math.random()*.5,.19)}playFloorBounce(t=.8){if(!this._ensureReady())return;const e=this.ctx,n=e.currentTime,i=Math.max(.15,Math.min(1,t)),r=e.createOscillator();r.type="triangle",r.frequency.setValueAtTime(480*(.95+Math.random()*.1),n),r.frequency.exponentialRampToValueAtTime(210,n+.055);const a=e.createGain();a.gain.setValueAtTime(1e-4,n),a.gain.linearRampToValueAtTime(.45*i,n+.002),a.gain.exponentialRampToValueAtTime(8e-4,n+.065),r.connect(a),this._connectOutput(a,.35),r.start(n),r.stop(n+.075)}playWhistle(t="point"){if(!this._ensureReady())return;const e=this.ctx.currentTime;if(t==="serve_ready"){this._scheduleWhistleBlast(e,.13,3020,.36);return}if(t==="point"){this._scheduleWhistleBlast(e+.05,.34,2960,.46);return}if(t==="set_end"){this._scheduleWhistleBlast(e+.04,.16,2980,.46),this._scheduleWhistleBlast(e+.28,.48,3040,.5);return}t==="match_end"&&(this._scheduleWhistleBlast(e+.04,.14,2960,.48),this._scheduleWhistleBlast(e+.24,.14,2980,.48),this._scheduleWhistleBlast(e+.46,.68,3060,.52))}_scheduleWhistleBlast(t,e,n,i){const r=this.ctx,a=t+e,o=r.createGain();o.gain.setValueAtTime(1e-4,t),o.gain.linearRampToValueAtTime(i,t+.018),o.gain.setValueAtTime(i*.94,Math.max(t+.025,a-.045)),o.gain.exponentialRampToValueAtTime(8e-4,a+.03),this._connectOutput(o,.5);const l=r.createOscillator();l.type="sine",l.frequency.setValueAtTime(n*.96,t),l.frequency.linearRampToValueAtTime(n,t+.03);const c=r.createOscillator();c.type="sine",c.frequency.setValueAtTime(n*1.035,t);const h=r.createOscillator();h.type="sine",h.frequency.value=36;const u=r.createGain();u.gain.value=78,h.connect(u),u.connect(l.frequency),u.connect(c.frequency);const d=r.createGain();d.gain.value=.85;const p=r.createGain();p.gain.value=.16,h.connect(p),p.connect(d.gain);const m=r.createBufferSource();m.buffer=this.noiseBuffer;const _=r.createBiquadFilter();_.type="bandpass",_.frequency.value=n*1.1,_.Q.value=5;const g=r.createGain();g.gain.value=.22;const f=r.createGain();f.gain.value=.35,l.connect(d),c.connect(f),f.connect(d),m.connect(_),_.connect(g),g.connect(d),d.connect(o),l.start(t),c.start(t),h.start(t),m.start(t,Math.random()*.6,e+.04),l.stop(a+.04),c.stop(a+.04),h.stop(a+.04)}playCrowdCheer(t=.85,e=!0){if(!this._ensureReady())return;const n=this.ctx,i=n.currentTime+.08,r=Math.max(.4,Math.min(1.3,t)),a=e?1.15+r*.45:.72,o=n.createGain();o.gain.setValueAtTime(1e-4,i),o.gain.linearRampToValueAtTime((e?.52:.3)*r,i+.16),o.gain.setValueAtTime((e?.46:.24)*r,i+a*.5),o.gain.exponentialRampToValueAtTime(8e-4,i+a),this._connectOutput(o,.58);const l=e?[{fStart:420,fEnd:560,q:2.2,g:.42},{fStart:880,fEnd:1180,q:2.8,g:.48},{fStart:1650,fEnd:2150,q:3,g:.34},{fStart:2700,fEnd:3100,q:2.5,g:.2}]:[{fStart:360,fEnd:290,q:2.4,g:.48},{fStart:760,fEnd:610,q:3,g:.42},{fStart:1350,fEnd:1050,q:2.8,g:.22}];for(const c of l){const h=n.createBufferSource();h.buffer=this.noiseBuffer,h.loop=!0;const u=n.createBiquadFilter();u.type="bandpass",u.Q.value=c.q,u.frequency.setValueAtTime(c.fStart,i),u.frequency.exponentialRampToValueAtTime(c.fEnd,i+a*.65);const d=n.createGain();d.gain.value=c.g,h.connect(u),u.connect(d),d.connect(o),h.start(i,Math.random()*1.2),h.stop(i+a+.06)}if(e){const c=Math.round(7+r*6);for(let h=0;h<c;h++){const u=i+.06+Math.random()*(a*.72),d=n.createBufferSource();d.buffer=this.noiseBuffer;const p=n.createBiquadFilter();p.type="bandpass",p.frequency.value=1350+Math.random()*1200,p.Q.value=2.4;const m=n.createGain();m.gain.setValueAtTime(1e-4,u),m.gain.linearRampToValueAtTime(.18*r,u+.004),m.gain.exponentialRampToValueAtTime(8e-4,u+.042),d.connect(p),p.connect(m),m.connect(o),d.start(u,Math.random()*1,.055)}}}playUiTap(t="tap"){if(!this._ensureReady())return;const n=this.ctx.currentTime;if(t==="error"){this._playToneBlip(n,190,140,.065,.24,"triangle"),this._playToneBlip(n+.075,165,120,.075,.22,"triangle");return}if(t==="cancel"){this._playToneBlip(n,540,340,.055,.2,"triangle");return}if(t==="switch"){this._playToneBlip(n,640,960,.05,.22,"sine");return}if(t==="confirm"){this._playToneBlip(n,720,920,.045,.22,"triangle"),this._playToneBlip(n+.048,1080,1280,.085,.24,"sine");return}if(t==="upgrade"){this._playToneBlip(n,660,660,.06,.22,"triangle"),this._playToneBlip(n+.055,880,880,.07,.24,"triangle"),this._playToneBlip(n+.115,1320,1340,.13,.26,"sine");return}this._playToneBlip(n,880,560,.036,.2,"triangle")}_playToneBlip(t,e,n,i,r,a="triangle"){const o=this.ctx,l=o.createOscillator();l.type=a,l.frequency.setValueAtTime(e,t),l.frequency.exponentialRampToValueAtTime(Math.max(40,n),t+i);const c=o.createGain();c.gain.setValueAtTime(1e-4,t),c.gain.linearRampToValueAtTime(r,t+.004),c.gain.exponentialRampToValueAtTime(8e-4,t+i),l.connect(c),this._connectOutput(c,.06),l.start(t),l.stop(t+i+.015)}attachGlobalUiListeners(){this._uiListenersAttached||(this._uiListenersAttached=!0,document.addEventListener("pointerdown",t=>{const e=t.target;if(!(e instanceof Element))return;const n=e.closest("button");if(!n)return;this.unlock();const i=performance.now();if(i-this._lastUiTapTime<45)return;if(this._lastUiTapTime=i,n.disabled||n.classList.contains("is-locked")){this.playUiTap("error");return}const r=n.dataset.action||"";r==="apply-upgrade"?this.playUiTap("upgrade"):r==="start-match"||r==="next-stage"||r==="rematch"?this.playUiTap("confirm"):r==="back"||r==="cancel"||r==="clear-preview"?this.playUiTap("cancel"):n.id!=="st-audio-toggle-btn"&&this.playUiTap("tap")},{capture:!0,passive:!0}))}}window.addEventListener("contextmenu",s=>s.preventDefault());document.addEventListener("gesturestart",s=>s.preventDefault(),{passive:!1});const Mc=document.getElementById("app"),Ne=1,Gt=new q0;Gt.attachGlobalUiListeners();window.soundFX=Gt;function j0(){if(document.getElementById("st-audio-toggle-btn"))return;const s=document.createElement("button");s.id="st-audio-toggle-btn",s.type="button",s.title="効果音 ON / OFF",Object.assign(s.style,{position:"fixed",top:"max(10px, env(safe-area-inset-top))",right:"max(12px, env(safe-area-inset-right))",zIndex:"3600",padding:"6px 11px",background:"rgba(9, 11, 14, 0.82)",border:"1px solid rgba(244, 243, 238, 0.28)",borderLeft:"3px solid #E8B931",color:"#F4F3EE",fontFamily:"'Barlow Condensed', 'Arial Narrow', sans-serif",fontSize:"12px",fontWeight:"800",letterSpacing:"0.12em",cursor:"pointer",userSelect:"none",WebkitUserSelect:"none"});const t=()=>{const e=Gt.isMuted();s.textContent=e?"SFX OFF":"SFX ON",s.style.borderLeftColor=e?"#939AA8":"#C6F91F",s.style.color=e?"#939AA8":"#F4F3EE"};t(),s.addEventListener("click",()=>{Gt.toggleMute(),t()}),document.body.appendChild(s)}j0();const qt=new A0(Mc),Y0=new w0(qt.scene,qt.renderer);Y0.build();const xe=new P0(Mc);xe.setTossPromptVisible(!1);xe.setGestureMode("idle");const Vn=new R0(qt.camera),ye=new C0(qt.scene,qt.renderer),zt=new I0(qt.scene,"player");Vn.snapTo(zt.getActiveAthlete().position);const ur={jerseyColor:12131356,jerseyTrimColor:16707722,shortsColor:1579035,skinColor:14065528,hairColor:1579035,shoeColor:16317180,shoeAccentColor:16436245},we={tekong:new es({id:"opp_tekong",role:"tekong",teamSide:"opponent",homePosition:{x:0,z:-Bt.SERVICE_CIRCLE_Z},stats:{POW:62,JMP:60,SPD:58,FLX:64},appearance:ur}),feeder:new es({id:"opp_feeder",role:"feeder",teamSide:"opponent",homePosition:{x:1.45,z:-2.25},stats:{POW:56,JMP:56,SPD:62,FLX:70},appearance:ur}),killer:new es({id:"opp_killer",role:"killer",teamSide:"opponent",homePosition:{x:-1.65,z:-2.45},stats:{POW:68,JMP:72,SPD:60,FLX:62},appearance:ur})};Object.values(we).forEach(s=>qt.scene.add(s.root));const bi=Object.freeze({RECEIVE:1,SERVE_RECEIVE_TAP:1.55,TOSS:1,ATTACK:1.75}),rr=Object.freeze({HIT_RADIUS_PX:76,PERFECT_RADIUS_PX:36,IMMEDIATE_WINDOW:.34,MIN_BALL_Z:.15,AUTO_CHASE_SPEED:.92}),bs=new U;function K0(s,t,e){bs.set(s,t,e).project(qt.camera);const n=qt.renderer.domElement.getBoundingClientRect();return{x:n.left+(bs.x*.5+.5)*n.width,y:n.top+(-bs.y*.5+.5)*n.height,inFront:bs.z>=-1&&bs.z<=1}}const ra=Object.freeze({ATTACK_IMMEDIATE:.28,ATTACK_QUEUE:.44,ATTACK_QUEUE_TTL:.2,SERVE_IMMEDIATE:.28,SERVE_QUEUE:.44,SERVE_QUEUE_TTL:.2}),Fl=Object.freeze({scissors:{animState:Mt.SCISSORS,duration:1.04*Ne,vfx:{intensity:1.08,color:8246268,secondaryColor:3718648},hitstop:.06,shake:{intensity:.13,duration:.16}},rolling:{animState:Mt.ROLLING,duration:1.08*Ne,vfx:{intensity:1.55,color:16707722,secondaryColor:16007006},hitstop:Cs.HITSTOP_DURATION,shake:{intensity:.22,duration:.22}}}),j={appMode:"menu",activeStage:null,menuCameraAngle:0,lastScoringAttackType:null,pendingPlayerToss:null,queuedAttackReceive:null,queuedServeReceive:null,lastAimInput:{x:0,z:0,holdTimer:0},bounceActive:!1,bouncePos:new U,bounceVel:new U};function Tc(s){const t=(Ue==null?void 0:Ue.FLX_BASE_STAT)??65,e=(Ue==null?void 0:Ue.MIN_WINDOW_SCALE)??.72,n=(Ue==null?void 0:Ue.MAX_WINDOW_SCALE)??1.42,r=1+(Math.max(30,Math.min(99,(s==null?void 0:s.FLX)??(s==null?void 0:s.TEC)??t))-t)/34*.36;return Math.max(e,Math.min(n,r))}function Ye(){const s=t=>({x:t.position.x,y:t.position.y,z:t.position.z,isJumping:!!(t.action&&t.action.state===Mt.BLOCK),jumpElevation:t.getTotalJumpElevation(),strikeHeight:typeof t.getAttackStrikeHeight=="function"?t.getAttackStrikeHeight():1.35+t.getTotalJumpElevation()*2.55,stats:t.stats});return{player:{tekong:s(zt.getAthlete("tekong")),feeder:s(zt.getAthlete("feeder")),killer:s(zt.getAthlete("killer"))},opponent:{tekong:s(we.tekong),feeder:s(we.feeder),killer:s(we.killer)}}}function qa(s){if(s)for(const t of["tekong","feeder","killer"]){const e=s[t],n=zt.getAthlete(t);e&&n&&n.applyCharacterData({id:e.id,name:e.name,stats:e.stats,appearance:e.appearance})}}function Ec(s){var t;if(s){j.activeStage=s;for(const e of["tekong","feeder","killer"]){const n=we[e],i=(t=s.roster)==null?void 0:t[e];n&&n.applyCharacterData({id:`${s.id}_${e}`,name:(i==null?void 0:i.name)||e.toUpperCase(),stats:i==null?void 0:i.stats,appearance:s.uniform||ur})}li&&s.aiProfile&&li.setProfile(s.aiProfile)}}function Ac({stage:s,lineupCharacters:t}){Gt.unlock(),qa(t),Ec(s),j.appMode="match",j.bounceActive=!1,j.pendingPlayerToss=null,j.manualReceiveBoost=0,j.queuedServeReceive=null,j.queuedAttackReceive=null,j.lastScoringAttackType=null,dt.hideMatchResult(),re.dispatchAction({type:"START_MATCH",initialServingTeam:"player"},Ye()),Vn.snapTo(zt.getActiveAthlete().position),dt.showCallout(`STAGE ${s.stageNumber}`,`${s.nameJa}  (${s.styleTag})`,"#38bdf8",1600)}const dt=new z0({onServeAction:()=>J0(),onJump:()=>Z0(),onAttack:s=>Q0(s),onReceive:()=>tg(),onBlock:()=>eg(),onSwitchRole:()=>ng(),onRematch:()=>{j.activeStage&&ii?Ac({stage:j.activeStage,lineupCharacters:ii.getActiveLineupCharacters()}):re.dispatchAction({type:"REMATCH",initialServingTeam:"player"},Ye())}});let li=null,ii=null;const re=new Xe({initialServingTeam:"player",onEvent:s=>ig(s)});li=new B0({teamSide:"opponent",athletes:we,matchEngine:re,aiProfile:vr.standard});window.setCpuProfile=s=>{const t=typeof s=="string"?vr[s]||vr.standard:s;li.setProfile(t),dt.showCallout("CPU AI",`PROFILE: ${li.profile.name}`,"#facc15",1100)};xe.onServeTap=()=>{if(j.appMode!=="match")return;const s=re.getSnapshot();s.servingTeam==="player"&&s.state===At.SERVE_WAIT&&re.dispatchAction({type:"REQUEST_SERVE_TOSS",team:"player"},Ye())};xe.onServeSwipe=s=>{if(j.appMode!=="match")return;const t=re.getSnapshot();if(t.servingTeam==="player"){if(t.state===At.SERVE_WAIT){re.dispatchAction({type:"REQUEST_SERVE_TOSS",team:"player"},Ye());return}t.state===At.SERVE_TOSS&&re.dispatchAction({type:"SERVE_KICK",team:"player",aimX:s.aimX,powerRatio:s.powerRatio,fromSwipe:!0},Ye())}};xe.onReceiveTap=s=>{wc(s)};xe.onTossSwipe=s=>{if(j.appMode!=="match")return;const t=re.getSnapshot();if(!(t.state!==At.RALLY||t.rallyTouchTeam!=="player"||t.touchCount!==1)&&(j.pendingPlayerToss=s,t.ball)){const e=zt.getAthlete("feeder"),n=Math.hypot(e.position.x-t.ball.x,e.position.z-t.ball.z);t.ball.remainingTime<=.36&&t.ball.y<=2.35&&n<=bi.TOSS&&(re.dispatchAction({type:"TOSS",team:"player",role:"feeder",tossData:s},Ye()),j.pendingPlayerToss=null)}};function J0(){if(j.appMode!=="match")return;const s=re.getSnapshot();if(s.servingTeam==="player"){if(s.state===At.SERVE_WAIT)re.dispatchAction({type:"REQUEST_SERVE_TOSS",team:"player"},Ye());else if(s.state===At.SERVE_TOSS){const t=xe.getMoveVector();re.dispatchAction({type:"SERVE_KICK",team:"player",aimX:t.x,powerRatio:.84,fromSwipe:!1},Ye())}}}function wc(s=null){if(j.appMode!=="match")return;const t=re.getSnapshot();if(t.state!==At.RALLY||t.rallyTouchTeam!=="player"||t.touchCount!==0||!t.isServeBallInFlight||!t.ball||!t.trajectory)return;const e=zt.getActiveAthlete(),n=t.ball,i=Tc(e.stats);let r=1;if(s&&Number.isFinite(s.clientX)&&Number.isFinite(s.clientY)){const _=K0(n.x,n.y,n.z),g=Math.hypot(s.clientX-_.x,s.clientY-_.y),f=rr.HIT_RADIUS_PX*(.85+.15*i);if(!_.inFront||g>f){e.triggerAction(Mt.RECEIVE,.46*Ne,0,0),Gt.playWhoosh(.32),dt.showCallout("MISS TAP!","ボールの位置を狙ってタップ！","#f87171",650);return}r=g<=rr.PERFECT_RADIUS_PX?1:H.clamp(1-g/f*.35,.65,1)}const a=n.remainingTime,o=rr.IMMEDIATE_WINDOW*i;if(n.z<rr.MIN_BALL_Z||a>o){e.triggerAction(Mt.RECEIVE,.48*Ne,0,0),Gt.playWhoosh(.35),dt.showCallout("EARLY!","引きつけてボールをタップ！","#fbbf24",650);return}const l=Math.hypot(e.position.x-n.x,e.position.z-n.z),c=Math.hypot(e.position.x-t.trajectory.target.x,e.position.z-t.trajectory.target.z),h=bi.SERVE_RECEIVE_TAP+e.getReceiveReachBonus();if(Math.min(l,c)>h){e.triggerAction(Mt.RECEIVE,.54*Ne,0,0),Gt.playWhoosh(.42),dt.showCallout("TOO FAR!","コースに届かず！","#f87171",750);return}const u=Math.abs(a-.12);let d=.65;u<=.08*i?d=1:u<=.18*i&&(d=.85);const p=H.clamp(d*.65+r*.35,.55,1),m=p>=.92?"PERFECT":p>=.78?"GOOD":"NORMAL";j.queuedServeReceive=null,re.dispatchAction({type:"RECEIVE",team:"player",role:e.role,timingQuality:p,timingGrade:m},Ye())}function Z0(){if(j.appMode!=="match")return;const s=re.getSnapshot();s.state!==At.RALLY||s.rallyTouchTeam!=="player"||s.touchCount!==2||s.pendingAttack||s.pendingJump||!s.ball||re.dispatchAction({type:"ATTACK_JUMP",team:"player",role:"killer"},Ye())}function Q0(s){if(j.appMode!=="match")return;const t=re.getSnapshot();if(t.state!==At.RALLY||t.rallyTouchTeam!=="player"||t.touchCount!==2||t.pendingAttack||!t.ball)return;if(!t.pendingJump||t.pendingJump.team!=="player"){dt.showCallout("JUMP FIRST!","まず中央の「ジャンプ」で跳躍！","#34d399",750);return}const e=zt.getAthlete("killer"),n=Math.hypot(e.position.x-t.ball.x,e.position.z-t.ball.z),i=t.tossTarget?Math.hypot(e.position.x-t.tossTarget.x,e.position.z-t.tossTarget.z):n;if(Math.min(n,i)>bi.ATTACK)return;const r=xe.getMoveVector(),a=r.magnitude<=.15&&j.lastAimInput.holdTimer>0,o=a?j.lastAimInput.x:r.x,l=-(a?j.lastAimInput.z:r.z);re.dispatchAction({type:"ATTACK",team:"player",role:"killer",attackType:s,aimX:o,aimZ:l,requireJump:!0},Ye())}function tg(){if(j.appMode!=="match")return;const s=re.getSnapshot();if(s.state!==At.RALLY||!s.ball||!s.trajectory)return;if(s.rallyTouchTeam==="player"&&s.touchCount===0&&s.isServeBallInFlight){wc();return}const t=zt.getActiveAthlete();if(s.rallyTouchTeam!=="player"||s.touchCount!==0){t.triggerAction(Mt.RECEIVE,.54*Ne,0,0),Gt.playWhoosh(.42);return}const e=s.ball,n=Math.hypot(t.position.x-e.x,t.position.z-e.z),i=Math.hypot(t.position.x-s.trajectory.target.x,t.position.z-s.trajectory.target.z),r=bi.RECEIVE+t.getReceiveReachBonus();if(Math.min(n,i)>r){t.triggerAction(Mt.RECEIVE,.54*Ne,0,0),Gt.playWhoosh(.4),dt.showCallout("OUT OF REACH!","落下点に入ってレシーブ！","#f87171",700);return}const a=Tc(t.stats),o=e.remainingTime,l=ra.ATTACK_IMMEDIATE*a,c=ra.ATTACK_QUEUE*a;if((o<=l||e.vy<0&&e.y<=1.35)&&e.z>.05){const h=Math.abs(o-.12);let u="NORMAL",d=.65;h<=.07*a?(u="PERFECT",d=1):h<=.16*a&&(u="GOOD",d=.85),j.queuedAttackReceive=null,re.dispatchAction({type:"RECEIVE",team:"player",role:t.role,timingQuality:d,timingGrade:u},Ye());return}if(o<=c){j.queuedAttackReceive={timer:ra.ATTACK_QUEUE_TTL,role:t.role,timingQuality:.72,timingGrade:"GOOD"},t.triggerAction(Mt.RECEIVE,.52*Ne,0,0),Gt.playWhoosh(.45);return}t.triggerAction(Mt.RECEIVE,.5*Ne,0,0),Gt.playWhoosh(.35),dt.showCallout("EARLY!","引きつけてボタンを押せ！","#fbbf24",650)}function eg(){if(j.appMode!=="match"||re.getSnapshot().state!==At.RALLY)return;const t=zt.getActiveAthlete();if(Math.abs(t.position.z)>=Ee.BLOCK_ZONE_Z){Gt.playUiTap("error"),dt.showCallout("NET ZONE ONLY","ネット際 (Z < 1.3m) でブロック可能","#94a3b8",850);return}re.dispatchAction({type:"BLOCK_JUMP",team:"player",role:t.role},Ye())}function ng(){if(j.appMode!=="match")return;const s=zt.activeRole==="killer"?"tekong":"killer";re.dispatchAction({type:"SWITCH_ROLE",team:"player",role:s},Ye())}function ig(s){li&&li.onMatchEvent(s);const t=j.appMode==="match";switch(s.type){case"MATCH_STARTED":{dt.hideMatchResult(),dt.updateScoreboard(s.snapshot),t&&Gt.playWhistle("serve_ready");break}case"SERVE_WAIT_ENTERED":{j.bounceActive=!1,j.pendingPlayerToss=null,j.manualReceiveBoost=0,j.queuedServeReceive=null,j.queuedAttackReceive=null,j.lastScoringAttackType=null;for(const n of["tekong","feeder","killer"]){const i=s.formation.player[n],r=s.formation.opponent[n],a=zt.getAthlete(n);a.setPosition(i.x,i.z),a.yaw=Math.PI,we[n].setPosition(r.x,r.z),we[n].yaw=0}zt.setActiveRole("tekong"),Vn.setMode("follow"),ye.clearTrail(),ye.hideLandingRing();const e=s.servingTeam==="player";xe.setGestureMode(e?"serve":"idle"),dt.updateScoreboard(s.snapshot),dt.setMode("serve"),dt.updateServeState({phase:"wait",isPlayerServing:e}),dt.setStatus(e?"YOUR SERVE":"CPU SERVE","tekong");break}case"SERVE_TOSS_LAUNCHED":{const e=s.throwerRole||"killer",n=s.team==="player"?zt.getAthlete(e):we[e],i=s.team==="player"?zt.getAthlete("tekong"):we.tekong;n&&(i&&(n.yaw=Math.atan2(i.position.x-n.position.x,i.position.z-n.position.z),n._syncTransform()),n.triggerAction(Mt.SERVE_THROW,.56*Ne,0,0)),t&&Gt.playBallHit("toss",.68),ye.clearTrail(),ye.showLandingRingParts(),s.team==="player"&&(xe.setGestureMode("serve"),dt.setMode("serve"),dt.updateServeState({phase:"toss",isPlayerServing:!0}),dt.setStatus("SWIPE UP TO SERVE!","tekong"));break}case"SERVE_SWING_STARTED":{const e=s.team==="player"?zt.getAthlete("tekong"):we.tekong;e.yaw=s.team==="player"?Math.PI:0,e.triggerAction(Mt.SERVE,.86*Ne,0,0),t&&Gt.playWhoosh(.65);break}case"SERVE_KICKED":{j.lastScoringAttackType="serve",j.queuedServeReceive=null,t&&Gt.playBallHit("serve",1);const e=new U(s.trajectory.velocity.vx,s.trajectory.velocity.vy,s.trajectory.velocity.vz).normalize();if(qt.spawnImpactEffect(s.origin,{intensity:s.timingGrade==="PERFECT"?1.25:.98,color:16638023,secondaryColor:16347926,direction:e}),qt.triggerCameraShake(s.timingGrade==="PERFECT"?.13:.09,.15),ye.clearTrail(),ye.showLandingRingParts(),dt.updateScoreboard(s.snapshot),s.team==="opponent"){const n=zt.autoSelectForTouch(0,s.trajectory.target);xe.setGestureMode("receive_tap"),dt.setMode("receive_tap"),dt.setStatus("TAP RECEIVE!",n.role)}else xe.setGestureMode("idle"),dt.setMode("defense"),dt.setStatus("DEFENSE",zt.activeRole),s.timingGrade==="PERFECT"&&dt.showCallout("PERFECT SERVE!","剛速ホースサーブ炸裂！","#fde047",950);break}case"BALL_RECEIVED":{j.lastScoringAttackType=null,j.queuedServeReceive=null;const e=s.team==="player"?zt.getAthlete(s.role):we[s.role];if(e&&e.triggerAction(Mt.RECEIVE,.54*Ne,0,0),t&&Gt.playBallHit("receive",.78),qt.spawnImpactEffect(s.origin,{intensity:s.timingGrade==="PERFECT"?.68:.45,color:12248829,secondaryColor:3718648}),ye.clearTrail(),ye.showLandingRingParts(),dt.updateScoreboard(s.snapshot),s.team==="player"&&(j.pendingPlayerToss=null,zt.autoSelectForTouch(1,s.trajectory.target),xe.setGestureMode("toss"),dt.setMode("toss"),dt.setStatus("2nd SWIPE TOSS","feeder"),s.wasServeReceive)){const n=s.timingGrade==="PERFECT"?"PERFECT RECEIVE!":s.timingGrade==="GOOD"?"GOOD RECEIVE!":"NICE DIG!",i=s.timingGrade==="PERFECT"?"#fde047":"#38bdf8";dt.showCallout(n,"トサーへ安定返球！",i,800)}break}case"BALL_TOSSED":{const e=s.team==="player"?zt.getAthlete(s.role):we[s.role];e&&e.triggerAction(Mt.TOSS,.58*Ne,0,0),t&&Gt.playBallHit("toss",.72),qt.spawnImpactEffect(s.origin,{intensity:.42,color:16707722,secondaryColor:16096779}),ye.clearTrail(),ye.showLandingRingParts(),dt.updateScoreboard(s.snapshot),s.team==="player"?(zt.autoSelectForTouch(2,s.trajectory.target),Vn.setMode("attack",{tossTargetX:s.attackSpot.x,tossTargetZ:s.attackSpot.z,ballY:s.trajectory.apex.y}),xe.setGestureMode("idle"),dt.setMode("attack"),dt.setStatus("3rd JUMP → ATTACK","killer")):(xe.setGestureMode("idle"),dt.setMode("defense"),dt.setStatus("BLOCK / DIG",zt.activeRole));break}case"ATTACK_JUMPED":{const e=s.team==="player"?zt.getAthlete(s.role):we[s.role];e&&(e.yaw=s.team==="player"?Math.PI:0,e.triggerAction(Mt.JUMP||Mt.BLOCK,s.duration*Ne,0,0)),t&&Gt.playJump(.92),s.team==="player"&&dt.setStatus("AIRBORNE! 技を選択","killer");break}case"ATTACK_JUMP_ENDED":{s.team==="player"&&dt.setStatus("3rd JUMP → ATTACK","killer");break}case"ATTACK_STARTED":{const e=s.role||"killer",n=s.team==="player"?zt.getAthlete(e):we[e];if(n){n.yaw=s.team==="player"?Math.PI:0;const i=s.attackType==="rolling"?Mt.ROLLING:Mt.SCISSORS;n.triggerAction(i,(s.animDuration??.9)*Ne,0,0,{fromJump:s.fromJump,startProgress:s.attackType==="rolling"?.18:.22,impactProgress:s.impactRatio??.5})}t&&Gt.playWhoosh(s.attackType==="rolling"?.85:.65);break}case"ATTACK_WHIFFED":{const e=s.role||"killer",n=s.team==="player"?zt.getAthlete(e):we[e];if(n){n.yaw=s.team==="player"?Math.PI:0;const i=s.attackType==="rolling"?Mt.ROLLING:Mt.SCISSORS;n.triggerAction(i,(s.animDuration??.65)*Ne,0,0,{fromJump:s.fromJump,startProgress:.22,impactProgress:s.impactRatio??.5})}if(t&&Gt.playWhoosh(.35),s.team==="player"){const i=s.reason==="TOO_LOW"?"ボールが高すぎる！遅めに飛べ！":"跳びすぎた！早めに打て！";dt.showCallout("WHIFF!",i,"#f87171",750)}break}case"ATTACK_LAUNCHED":{j.lastScoringAttackType=s.attackType;const e=Fl[s.attackType]||Fl.scissors,n=new U(s.trajectory.velocity.vx,s.trajectory.velocity.vy,s.trajectory.velocity.vz).normalize();if(t&&(s.attackType==="rolling"?Gt.playRollingImpact():Gt.playBallHit("scissors",1.05)),qt.spawnImpactEffect(s.origin,{...e.vfx,intensity:s.timingGrade==="PERFECT"?e.vfx.intensity*1.18:e.vfx.intensity,direction:n}),qt.triggerHitstop(e.hitstop),qt.triggerCameraShake(e.shake.intensity,e.shake.duration),ye.clearTrail(),ye.showLandingRingParts(),dt.updateScoreboard(s.snapshot),s.team==="player")xe.setGestureMode("idle"),dt.setMode("defense"),dt.setStatus(`ATTACK: ${s.attackType.toUpperCase()}`,"killer"),s.timingGrade==="PERFECT"&&dt.showCallout(`PERFECT ${s.attackType.toUpperCase()}!`,"最高打点でジャストミート！",s.attackType==="rolling"?"#fde047":"#38bdf8",850);else{const i=zt.autoSelectForTouch(0,s.trajectory.target);Vn.setMode("follow"),xe.setGestureMode("idle"),dt.setMode("defense"),dt.setStatus("DEFEND SPIKE!",i.role)}break}case"BLOCK_JUMPED":{const e=s.team==="player"?zt.getAthlete(s.role):we[s.role];e&&(e.yaw=s.team==="player"?Math.PI:0,e.triggerAction(Mt.BLOCK,.74*Ne,0,0)),t&&Gt.playJump(.82),s.team==="player"&&dt.showCallout("BLOCK WALL!","背面ジャンプブロック！","#f97316",750);break}case"ROLE_SWITCHED":{if(s.team==="player"&&s.role){zt.setActiveRole(s.role),t&&Gt.playUiTap("switch");const e=s.role==="killer"?"ネット際ブロッカーへ切替":"後方レシーバーへ切替";dt.showCallout(s.role.toUpperCase(),e,"#818cf8",700)}break}case"NET_HIT":{t&&Gt.playNetHit(s.netType),qt.spawnImpactEffect(s.position,{intensity:s.netType==="net_fault"?.85:.5,color:16557477,secondaryColor:15680580}),s.netType==="net_cord"&&(ye.clearTrail(),ye.showLandingRingParts(),dt.showCallout("NET CORD!","ネット上端をかすめてイン！","#fde047",950));break}case"BLOCK_COLLISION":{j.lastScoringAttackType=s.outcome,t&&Gt.playBlockCollision(s.outcome);const e=new U(s.trajectory.velocity.vx,s.trajectory.velocity.vy,s.trajectory.velocity.vz).normalize();ye.clearTrail(),ye.showLandingRingParts(),s.outcome==="stuff_block"?(qt.spawnImpactEffect(s.position,{intensity:1.65,color:16557477,secondaryColor:15680580,direction:e}),qt.triggerHitstop(Cs.HITSTOP_DURATION),qt.triggerCameraShake(.25,.24),Vn.setMode("follow"),xe.setGestureMode("idle"),dt.setMode("defense"),dt.showCallout("STUFF BLOCK!",s.blockingTeam==="player"?"相手の強打を完全ブロック！":"正面ブロックに跳ね返された！",s.blockingTeam==="player"?"#38bdf8":"#ef4444",1200)):s.outcome==="one_touch"?(qt.spawnImpactEffect(s.position,{intensity:.92,color:16707722,secondaryColor:16096779,direction:e}),qt.triggerHitstop(.045),qt.triggerCameraShake(.11,.14),dt.showCallout("ONE TOUCH!","ブロックで減速上昇","#fbbf24",1e3)):s.outcome==="blast_through"&&(qt.spawnImpactEffect(s.position,{intensity:1.6,color:16638023,secondaryColor:16007006,direction:e}),qt.triggerHitstop(Cs.HITSTOP_DURATION),qt.triggerCameraShake(.23,.22),dt.showCallout("BLAST THROUGH!","POW差で浅いブロックを粉砕！","#f43f5e",1200)),(s.outcome==="one_touch"||s.outcome==="blast_through")&&s.blockingTeam==="player"&&(j.pendingPlayerToss=null,zt.autoSelectForTouch(1,s.trajectory.target),xe.setGestureMode("toss"),dt.setMode("toss"),dt.setStatus("BLOCK 1st → 2nd TOSS","feeder"));break}case"POINT_SCORED":{if(j.queuedServeReceive=null,j.queuedAttackReceive=null,xe.setGestureMode("idle"),dt.updateScoreboard(s.snapshot),dt.setMode("idle"),Vn.setMode("follow"),s.landing&&sg(s.landing),t){Gt.playWhistle("point");const r=j.lastScoringAttackType==="rolling"||j.lastScoringAttackType==="stuff_block"||j.lastScoringAttackType==="blast_through"?1.1:.8;Gt.playCrowdCheer(r,s.winner==="player")}const n=`${s.winner==="player"?"YOU POINT!":"CPU POINT"}   ${s.scores.player} - ${s.scores.opponent}`;dt.showCutIn(s.title,n,s.color,1650);break}case"SET_ENDED":{dt.updateScoreboard(s.snapshot),t&&(Gt.playWhistle("set_end"),Gt.playCrowdCheer(1.15,s.winner==="player"));const e=s.winner==="player"?"YOU WIN SET!":"CPU TAKES SET";dt.showCutIn(`SET ${s.setNumber} CLEAR`,`${e}  (${s.scores.player} - ${s.scores.opponent})`,s.winner==="player"?"#38bdf8":"#f87171",2150);break}case"MATCH_ENDED":{xe.setGestureMode("idle"),dt.updateScoreboard(s.snapshot),dt.setMode("idle"),dt.hideMatchResult(),j.appMode="menu",Gt.playWhistle("match_end"),Gt.playCrowdCheer(1.28,s.snapshot.matchWinner==="player"),ii&&j.activeStage?ii.recordAndShowMatchResult({stage:j.activeStage,snapshot:s.snapshot}):dt.showMatchResult(s.snapshot);break}}}function sg(s){if(ye.triggerLandingImpact(s.x,s.z,!!s.inBounds),j.appMode==="match"){const t=Math.hypot(s.vx||0,s.vy||3.5,s.vz||0);Gt.playFloorBounce(Math.min(1,.35+t*.045))}j.bounceActive=!0,j.bouncePos.set(s.x,Math.max(Ee.BALL_RADIUS,s.y||0),s.z),j.bounceVel.set((s.vx||0)*.45,Math.max(1.8,Math.abs(s.vy||3.5)*.42),(s.vz||0)*.45)}function rg(s){j.bounceActive&&(j.bounceVel.y-=Ee.GRAVITY*s,j.bouncePos.x+=j.bounceVel.x*s,j.bouncePos.y+=j.bounceVel.y*s,j.bouncePos.z+=j.bounceVel.z*s,j.bouncePos.y<=Ee.BALL_RADIUS&&(j.bouncePos.y=Ee.BALL_RADIUS,Math.abs(j.bounceVel.y)>.75?(j.appMode==="match"&&Gt.playFloorBounce(Math.min(.65,Math.abs(j.bounceVel.y)*.14)),j.bounceVel.y=-j.bounceVel.y*.44,j.bounceVel.x*=.72,j.bounceVel.z*=.72):(j.bounceVel.y=0,j.bounceVel.x*=Math.exp(-3.5*s),j.bounceVel.z*=Math.exp(-3.5*s))),ye.updateBall(j.bouncePos,{vx:j.bounceVel.x,vy:j.bounceVel.y,vz:j.bounceVel.z},s,qt.camera))}function ag(s,t,e){if(j.manualReceiveBoost>0&&(j.manualReceiveBoost=Math.max(0,j.manualReceiveBoost-s)),t.state===At.SERVE_WAIT||t.state===At.SERVE_TOSS){dt.updateServeState({phase:t.state===At.SERVE_WAIT?"wait":"toss",isPlayerServing:t.servingTeam==="player"});return}if(t.state!==At.RALLY||!t.ball||!t.trajectory)return;const n=t.ball;if(t.rallyTouchTeam==="player"&&t.touchCount===0){if(t.isServeBallInFlight){if(j.queuedServeReceive){if(j.queuedServeReceive.timer-=s,n.remainingTime<=.28&&n.z>.1){const a=j.queuedServeReceive;j.queuedServeReceive=null,re.dispatchAction({type:"RECEIVE",team:"player",role:a.role,timingQuality:a.timingQuality,timingGrade:a.timingGrade},e);return}j.queuedServeReceive.timer<=0&&(j.queuedServeReceive=null)}return}const r=zt.getActiveAthlete();if(dt.updateDefenseState(Math.abs(r.position.z)<Ee.BLOCK_ZONE_Z,r.role),j.queuedAttackReceive){j.queuedAttackReceive.timer-=s;const a=bi.RECEIVE+r.getReceiveReachBonus(),o=Math.hypot(r.position.x-n.x,r.position.z-n.z),l=Math.hypot(r.position.x-t.trajectory.target.x,r.position.z-t.trajectory.target.z);if(n.z>.1&&n.vy<0&&n.y<=1.25&&Math.min(o,l)<=a){const c=j.queuedAttackReceive;j.queuedAttackReceive=null,re.dispatchAction({type:"RECEIVE",team:"player",role:c.role,timingQuality:c.timingQuality,timingGrade:c.timingGrade},e);return}j.queuedAttackReceive.timer<=0&&(j.queuedAttackReceive=null)}return}if(t.rallyTouchTeam==="player"&&t.touchCount===1){if(!j.pendingPlayerToss)return;const r=zt.getAthlete("feeder"),a=Math.hypot(r.position.x-n.x,r.position.z-n.z);if(n.vy<0&&n.y<=1.45&&a<=bi.TOSS){const o=j.pendingPlayerToss;j.pendingPlayerToss=null,re.dispatchAction({type:"TOSS",team:"player",role:"feeder",tossData:o},e)}return}const i=xe.getMoveVector();if(i.magnitude>.15?(j.lastAimInput.x=i.x,j.lastAimInput.z=i.z,j.lastAimInput.holdTimer=.45):j.lastAimInput.holdTimer>0&&(j.lastAimInput.holdTimer=Math.max(0,j.lastAimInput.holdTimer-s)),t.rallyTouchTeam==="player"&&t.touchCount===2){Vn.updateAttackBallHint(n);const r=zt.getAthlete("killer"),a=Math.hypot(r.position.x-n.x,r.position.z-n.z),o=t.tossTarget?Math.hypot(r.position.x-t.tossTarget.x,r.position.z-t.tossTarget.z):a,l=Math.min(a,o)<=bi.ATTACK,c=!!(t.pendingJump&&t.pendingJump.team==="player"),h=c?t.pendingJump.elapsed/Math.max(t.pendingJump.duration,.01):0;if(dt.updateAttackState(n.y,l&&!t.pendingAttack,{isAirborne:c,jumpProgress:h,attackerStats:r.stats}),t.pendingAttack&&t.pendingAttack.team==="player"){const u=1-Math.exp(-5*s);r.position.x=H.lerp(r.position.x,n.x,u),r.position.z=H.lerp(r.position.z,Math.max(.58,n.z+.16),u),r.yaw=Math.PI}}}function og(s){j.menuCameraAngle+=s*.14;const t=8.4,e=.55+Math.sin(j.menuCameraAngle)*.42;qt.camera.position.set(Math.sin(e)*t,3.45,Math.cos(e)*t+1.6),qt.camera.lookAt(-1.6,1.35,1.4);const n={x:0,z:0,magnitude:0};zt.update(s,n,{phase:"idle",touchCount:0,ballPos:{x:0,y:1.5,z:0},ballTarget:null,tossTarget:null});for(const i of["tekong","feeder","killer"]){const r=we[i];r.updateTowardsTarget(r.position.x,r.position.z,s,.3,{x:0,z:2.5})}}async function lg(){const[s,t]=await Promise.all([fetch(new URL(""+new URL("characters-B_ONNUSk.json",import.meta.url).href,import.meta.url)),fetch(new URL(""+new URL("stages-D8zpjQ3E.json",import.meta.url).href,import.meta.url))]),e=await s.json(),n=await t.json();ii=new $0({characters:e.characters||[],stages:n.stages||[],onStartMatch:r=>Ac(r),onLineupChanged:r=>qa(r),onReturnToMenu:()=>{j.appMode="menu",xe.setGestureMode("idle"),dt.setMode("idle"),dt.hideMatchResult(),ye.clearTrail(),ye.hideLandingRing()}}),qa(ii.getActiveLineupCharacters());const i=ii.getStageByIndex(ii.selectedStageIndex);i&&Ec(i),dt.setMode("idle")}lg().catch(s=>{console.error("Failed to load game data:",s),j.appMode="match"});const cg=new u0;function Rc(){requestAnimationFrame(Rc);const s=Math.min(cg.getDelta(),.05),{simDt:t}=qt.stepFrame(s);if(j.appMode!=="match"){og(s),qt.render();return}if(t>0){const e=Ye();re.update(t,e);const n=re.getSnapshot();let i=null;if((n.state===At.RALLY||n.state===At.SERVE_TOSS)&&n.ball&&n.trajectory)i=n.ball,ye.updateBall({x:n.ball.x,y:n.ball.y,z:n.ball.z},{vx:n.ball.vx,vy:n.ball.vy,vz:n.ball.vz},t,qt.camera),n.ball.landed||ye.updateLandingRing(n.trajectory.target.x,n.trajectory.target.z,n.ball.remainingTime,n.trajectory.flightTime,n.trajectory.bounds.inBounds);else if(n.state===At.SERVE_WAIT){const u=n.servingTeam==="player"?zt.getAthlete("killer"):we.killer;i={x:u.position.x,y:1.05,z:u.position.z},ye.updateBall(i,{vx:0,vy:0,vz:0},t,qt.camera)}else j.bounceActive&&(rg(t),i=j.bouncePos);ag(t,n,e);const r=(n.state===At.SERVE_WAIT||n.state===At.SERVE_TOSS)&&n.servingTeam==="player",a=!!(n.pendingAttack&&n.pendingAttack.team==="player"||n.pendingJump&&n.pendingJump.team==="player"),o=r||a?{x:0,z:0,magnitude:0}:xe.getMoveVector(),l=n.state===At.SERVE_WAIT||n.state===At.SERVE_TOSS;let c=l?"serve_hold":"idle";if(n.state===At.RALLY&&(n.rallyTouchTeam==="player"?c=n.touchCount===0?"incoming":n.touchCount===1?"to_feeder":"to_killer":c="attack_flight"),zt.update(t,o,{phase:c,touchCount:n.rallyTouchTeam==="player"?n.touchCount:0,ballPos:i,ballTarget:n.trajectory?n.trajectory.target:null,tossTarget:n.tossTarget,serveFormation:l?re.getServeFormation("player"):null}),li.update(t,n,e),n.state===At.SERVE_WAIT||n.state===At.SERVE_TOSS){const u=n.servingTeam==="player"?zt.getAthlete("killer"):we.killer,d=n.servingTeam==="player"?zt.getAthlete("tekong"):we.tekong;u&&d&&(u.yaw=Math.atan2(d.position.x-u.position.x,d.position.z-u.position.z),u._syncTransform())}const h=zt.getActiveAthlete();Vn.update(h.position,t,h.velocity)}qt.render()}Rc();
