/* Nagoribi. Includes three.js r172 (MIT); see THREE-LICENSE.txt. */
(()=>{var Fa="172";var wh=0,Xl=1,Th=2;var Yl=1,za=2,Dn=3,wn=0,Oe=1,Be=2,jn=0,Li=1,Vi=2,$l=3,Kl=4,xr=5,fi=100,Eh=101,Ah=102,Rh=103,Ch=104,Ha=200,bs=201,Ph=202,Ih=203,la=204,Di=205,Lh=206,Dh=207,Uh=208,Nh=209,kh=210,Oh=211,Bh=212,Fh=213,zh=214,Va=0,Ga=1,Wa=2,Ui=3,qa=4,Xa=5,Ya=6,$a=7,Zl=0,Hh=1,Vh=2,ti=0,Gh=1,Wh=2,qh=3,Xh=4,Yh=5,$h=6,Kh=7,kl="attached",Zh="detached",Jl=300,Gi=301,Wi=302,Ka=303,Za=304,_r=306,ca=1e3,ui=1001,ha=1002,Je=1003,Jh=1004;var yr=1005;var Qe=1006,Ja=1007;var Un=1008;var Nn=1009,Ql=1010,jl=1011,Ss=1012,Qa=1013,xi=1014,vn=1015,_i=1016,ja=1017,to=1018,qi=1020,tc=35902,ec=1021,nc=1022,rn=1023,ic=1024,sc=1025,Ii=1026,Ni=1027,eo=1028,no=1029,rc=1030,io=1031;var so=1033,Mr=33776,br=33777,Sr=33778,wr=33779,ro=35840,ao=35841,oo=35842,lo=35843,co=36196,ho=37492,uo=37496,fo=37808,po=37809,mo=37810,go=37811,vo=37812,xo=37813,_o=37814,yo=37815,Mo=37816,bo=37817,So=37818,wo=37819,To=37820,Eo=37821,Tr=36492,Ao=36494,Ro=36495,ac=36283,Co=36284,Po=36285,Io=36286;var Xs=2300,ua=2301,oa=2302,Ol=2400,Bl=2401,Fl=2402;var Qh=3200,jh=3201;var t0=0,e0=1,Rn="",nn="srgb",$n="srgb-linear",Ys="linear",he="srgb";var Pi=7680;var zl=519,n0=512,i0=513,s0=514,oc=515,r0=516,a0=517,o0=518,l0=519,Hl=35044,Xi=35048;var lc="300 es",Ln=2e3,$s=2001,Kn=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){if(this._listeners===void 0)return!1;let n=this._listeners;return n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){if(this._listeners===void 0)return;let i=this._listeners[t];if(i!==void 0){let r=i.indexOf(e);r!==-1&&i.splice(r,1)}}dispatchEvent(t){if(this._listeners===void 0)return;let n=this._listeners[t.type];if(n!==void 0){t.target=this;let i=n.slice(0);for(let r=0,a=i.length;r<a;r++)i[r].call(this,t);t.target=null}}},Ve=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var ll=Math.PI/180,fa=180/Math.PI;function ws(){let s=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Ve[s&255]+Ve[s>>8&255]+Ve[s>>16&255]+Ve[s>>24&255]+"-"+Ve[t&255]+Ve[t>>8&255]+"-"+Ve[t>>16&15|64]+Ve[t>>24&255]+"-"+Ve[e&63|128]+Ve[e>>8&255]+"-"+Ve[e>>16&255]+Ve[e>>24&255]+Ve[n&255]+Ve[n>>8&255]+Ve[n>>16&255]+Ve[n>>24&255]).toLowerCase()}function Xt(s,t,e){return Math.max(t,Math.min(e,s))}function Du(s,t){return(s%t+t)%t}function cl(s,t,e){return(1-e)*s+e*t}function Os(s,t){switch(t.constructor){case Float32Array:return s;case Uint32Array:return s/4294967295;case Uint16Array:return s/65535;case Uint8Array:return s/255;case Int32Array:return Math.max(s/2147483647,-1);case Int16Array:return Math.max(s/32767,-1);case Int8Array:return Math.max(s/127,-1);default:throw new Error("Invalid component type.")}}function Ze(s,t){switch(t.constructor){case Float32Array:return s;case Uint32Array:return Math.round(s*4294967295);case Uint16Array:return Math.round(s*65535);case Uint8Array:return Math.round(s*255);case Int32Array:return Math.round(s*2147483647);case Int16Array:return Math.round(s*32767);case Int8Array:return Math.round(s*127);default:throw new Error("Invalid component type.")}}var vt=class s{constructor(t=0,e=0){s.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,i=t.elements;return this.x=i[0]*e+i[3]*n+i[6],this.y=i[1]*e+i[4]*n+i[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Xt(this.x,t.x,e.x),this.y=Xt(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=Xt(this.x,t,e),this.y=Xt(this.y,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Xt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(Xt(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),i=Math.sin(e),r=this.x-t.x,a=this.y-t.y;return this.x=r*n-a*i+t.x,this.y=r*i+a*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Lt=class s{constructor(t,e,n,i,r,a,o,l,c){s.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,i,r,a,o,l,c)}set(t,e,n,i,r,a,o,l,c){let h=this.elements;return h[0]=t,h[1]=i,h[2]=o,h[3]=e,h[4]=r,h[5]=l,h[6]=n,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,i=e.elements,r=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],h=n[4],u=n[7],f=n[2],d=n[5],g=n[8],v=i[0],m=i[3],p=i[6],y=i[1],_=i[4],x=i[7],E=i[2],w=i[5],A=i[8];return r[0]=a*v+o*y+l*E,r[3]=a*m+o*_+l*w,r[6]=a*p+o*x+l*A,r[1]=c*v+h*y+u*E,r[4]=c*m+h*_+u*w,r[7]=c*p+h*x+u*A,r[2]=f*v+d*y+g*E,r[5]=f*m+d*_+g*w,r[8]=f*p+d*x+g*A,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8];return e*a*h-e*o*c-n*r*h+n*o*l+i*r*c-i*a*l}invert(){let t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],u=h*a-o*c,f=o*l-h*r,d=c*r-a*l,g=e*u+n*f+i*d;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);let v=1/g;return t[0]=u*v,t[1]=(i*c-h*n)*v,t[2]=(o*n-i*a)*v,t[3]=f*v,t[4]=(h*e-i*l)*v,t[5]=(i*r-o*e)*v,t[6]=d*v,t[7]=(n*l-c*e)*v,t[8]=(a*e-n*r)*v,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,i,r,a,o){let l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*a+c*o)+a+t,-i*c,i*l,-i*(-c*a+l*o)+o+e,0,0,1),this}scale(t,e){return this.premultiply(hl.makeScale(t,e)),this}rotate(t){return this.premultiply(hl.makeRotation(-t)),this}translate(t,e){return this.premultiply(hl.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let i=0;i<9;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}},hl=new Lt;function cc(s){for(let t=s.length-1;t>=0;--t)if(s[t]>=65535)return!0;return!1}function Ks(s){return document.createElementNS("http://www.w3.org/1999/xhtml",s)}function c0(){let s=Ks("canvas");return s.style.display="block",s}var $c={};function Yi(s){s in $c||($c[s]=!0,console.warn(s))}function h0(s,t,e){return new Promise(function(n,i){function r(){switch(s.clientWaitSync(t,s.SYNC_FLUSH_COMMANDS_BIT,0)){case s.WAIT_FAILED:i();break;case s.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}function u0(s){let t=s.elements;t[2]=.5*t[2]+.5*t[3],t[6]=.5*t[6]+.5*t[7],t[10]=.5*t[10]+.5*t[11],t[14]=.5*t[14]+.5*t[15]}function f0(s){let t=s.elements;t[11]===-1?(t[10]=-t[10]-1,t[14]=-t[14]):(t[10]=-t[10],t[14]=-t[14]+1)}var Kc=new Lt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Zc=new Lt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Uu(){let s={enabled:!0,workingColorSpace:$n,spaces:{},convert:function(i,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===he&&(i.r=Yn(i.r),i.g=Yn(i.g),i.b=Yn(i.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(i.applyMatrix3(this.spaces[r].toXYZ),i.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===he&&(i.r=vs(i.r),i.g=vs(i.g),i.b=vs(i.b))),i},fromWorkingColorSpace:function(i,r){return this.convert(i,this.workingColorSpace,r)},toWorkingColorSpace:function(i,r){return this.convert(i,r,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===Rn?Ys:this.spaces[i].transfer},getLuminanceCoefficients:function(i,r=this.workingColorSpace){return i.fromArray(this.spaces[r].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,r,a){return i.copy(this.spaces[r].toXYZ).multiply(this.spaces[a].fromXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return s.define({[$n]:{primaries:t,whitePoint:n,transfer:Ys,toXYZ:Kc,fromXYZ:Zc,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:nn},outputColorSpaceConfig:{drawingBufferColorSpace:nn}},[nn]:{primaries:t,whitePoint:n,transfer:he,toXYZ:Kc,fromXYZ:Zc,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:nn}}}),s}var ne=Uu();function Yn(s){return s<.04045?s*.0773993808:Math.pow(s*.9478672986+.0521327014,2.4)}function vs(s){return s<.0031308?s*12.92:1.055*Math.pow(s,.41666)-.055}var ss,da=class{static getDataURL(t){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let e;if(t instanceof HTMLCanvasElement)e=t;else{ss===void 0&&(ss=Ks("canvas")),ss.width=t.width,ss.height=t.height;let n=ss.getContext("2d");t instanceof ImageData?n.putImageData(t,0,0):n.drawImage(t,0,0,t.width,t.height),e=ss}return e.width>2048||e.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",t),e.toDataURL("image/jpeg",.6)):e.toDataURL("image/png")}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=Ks("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let i=n.getImageData(0,0,t.width,t.height),r=i.data;for(let a=0;a<r.length;a++)r[a]=Yn(r[a]/255)*255;return n.putImageData(i,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(Yn(e[n]/255)*255):e[n]=Yn(e[n]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},Nu=0,Zs=class{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Nu++}),this.uuid=ws(),this.data=t,this.dataReady=!0,this.version=0}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let r;if(Array.isArray(i)){r=[];for(let a=0,o=i.length;a<o;a++)i[a].isDataTexture?r.push(ul(i[a].image)):r.push(ul(i[a]))}else r=ul(i);n.url=r}return e||(t.images[this.uuid]=n),n}};function ul(s){return typeof HTMLImageElement<"u"&&s instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&s instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&s instanceof ImageBitmap?da.getDataURL(s):s.data?{data:Array.from(s.data),width:s.width,height:s.height,type:s.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var ku=0,$e=class s extends Kn{constructor(t=s.DEFAULT_IMAGE,e=s.DEFAULT_MAPPING,n=ui,i=ui,r=Qe,a=Un,o=rn,l=Nn,c=s.DEFAULT_ANISOTROPY,h=Rn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:ku++}),this.uuid=ws(),this.name="",this.source=new Zs(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new vt(0,0),this.repeat=new vt(1,1),this.center=new vt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Lt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Jl)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case ca:t.x=t.x-Math.floor(t.x);break;case ui:t.x=t.x<0?0:1;break;case ha:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case ca:t.y=t.y-Math.floor(t.y);break;case ui:t.y=t.y<0?0:1;break;case ha:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};$e.DEFAULT_IMAGE=null;$e.DEFAULT_MAPPING=Jl;$e.DEFAULT_ANISOTROPY=1;var re=class s{constructor(t=0,e=0,n=0,i=1){s.prototype.isVector4=!0,this.x=t,this.y=e,this.z=n,this.w=i}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,i){return this.x=t,this.y=e,this.z=n,this.w=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,i=this.z,r=this.w,a=t.elements;return this.x=a[0]*e+a[4]*n+a[8]*i+a[12]*r,this.y=a[1]*e+a[5]*n+a[9]*i+a[13]*r,this.z=a[2]*e+a[6]*n+a[10]*i+a[14]*r,this.w=a[3]*e+a[7]*n+a[11]*i+a[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,i,r,l=t.elements,c=l[0],h=l[4],u=l[8],f=l[1],d=l[5],g=l[9],v=l[2],m=l[6],p=l[10];if(Math.abs(h-f)<.01&&Math.abs(u-v)<.01&&Math.abs(g-m)<.01){if(Math.abs(h+f)<.1&&Math.abs(u+v)<.1&&Math.abs(g+m)<.1&&Math.abs(c+d+p-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let _=(c+1)/2,x=(d+1)/2,E=(p+1)/2,w=(h+f)/4,A=(u+v)/4,R=(g+m)/4;return _>x&&_>E?_<.01?(n=0,i=.707106781,r=.707106781):(n=Math.sqrt(_),i=w/n,r=A/n):x>E?x<.01?(n=.707106781,i=0,r=.707106781):(i=Math.sqrt(x),n=w/i,r=R/i):E<.01?(n=.707106781,i=.707106781,r=0):(r=Math.sqrt(E),n=A/r,i=R/r),this.set(n,i,r,e),this}let y=Math.sqrt((m-g)*(m-g)+(u-v)*(u-v)+(f-h)*(f-h));return Math.abs(y)<.001&&(y=1),this.x=(m-g)/y,this.y=(u-v)/y,this.z=(f-h)/y,this.w=Math.acos((c+d+p-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Xt(this.x,t.x,e.x),this.y=Xt(this.y,t.y,e.y),this.z=Xt(this.z,t.z,e.z),this.w=Xt(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=Xt(this.x,t,e),this.y=Xt(this.y,t,e),this.z=Xt(this.z,t,e),this.w=Xt(this.w,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Xt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},pa=class extends Kn{constructor(t=1,e=1,n={}){super(),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=1,this.scissor=new re(0,0,t,e),this.scissorTest=!1,this.viewport=new re(0,0,t,e);let i={width:t,height:e,depth:1};n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Qe,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},n);let r=new $e(i,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace);r.flipY=!1,r.generateMipmaps=n.generateMipmaps,r.internalFormat=n.internalFormat,this.textures=[];let a=n.count;for(let o=0;o<a;o++)this.textures[o]=r.clone(),this.textures[o].isRenderTargetTexture=!0,this.textures[o].renderTarget=this;this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),t!==null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let i=0,r=this.textures.length;i<r;i++)this.textures[i].image.width=t,this.textures[i].image.height=e,this.textures[i].image.depth=n;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let n=0,i=t.textures.length;n<i;n++)this.textures[n]=t.textures[n].clone(),this.textures[n].isRenderTargetTexture=!0,this.textures[n].renderTarget=this;let e=Object.assign({},t.texture.image);return this.texture.source=new Zs(e),this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},dn=class extends pa{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}},Js=class extends $e{constructor(t=null,e=1,n=1,i=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=Je,this.minFilter=Je,this.wrapR=ui,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var ma=class extends $e{constructor(t=null,e=1,n=1,i=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=Je,this.minFilter=Je,this.wrapR=ui,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Tn=class{constructor(t=0,e=0,n=0,i=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=i}static slerpFlat(t,e,n,i,r,a,o){let l=n[i+0],c=n[i+1],h=n[i+2],u=n[i+3],f=r[a+0],d=r[a+1],g=r[a+2],v=r[a+3];if(o===0){t[e+0]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u;return}if(o===1){t[e+0]=f,t[e+1]=d,t[e+2]=g,t[e+3]=v;return}if(u!==v||l!==f||c!==d||h!==g){let m=1-o,p=l*f+c*d+h*g+u*v,y=p>=0?1:-1,_=1-p*p;if(_>Number.EPSILON){let E=Math.sqrt(_),w=Math.atan2(E,p*y);m=Math.sin(m*w)/E,o=Math.sin(o*w)/E}let x=o*y;if(l=l*m+f*x,c=c*m+d*x,h=h*m+g*x,u=u*m+v*x,m===1-o){let E=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=E,c*=E,h*=E,u*=E}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u}static multiplyQuaternionsFlat(t,e,n,i,r,a){let o=n[i],l=n[i+1],c=n[i+2],h=n[i+3],u=r[a],f=r[a+1],d=r[a+2],g=r[a+3];return t[e]=o*g+h*u+l*d-c*f,t[e+1]=l*g+h*f+c*u-o*d,t[e+2]=c*g+h*d+o*f-l*u,t[e+3]=h*g-o*u-l*f-c*d,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,i){return this._x=t,this._y=e,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,i=t._y,r=t._z,a=t._order,o=Math.cos,l=Math.sin,c=o(n/2),h=o(i/2),u=o(r/2),f=l(n/2),d=l(i/2),g=l(r/2);switch(a){case"XYZ":this._x=f*h*u+c*d*g,this._y=c*d*u-f*h*g,this._z=c*h*g+f*d*u,this._w=c*h*u-f*d*g;break;case"YXZ":this._x=f*h*u+c*d*g,this._y=c*d*u-f*h*g,this._z=c*h*g-f*d*u,this._w=c*h*u+f*d*g;break;case"ZXY":this._x=f*h*u-c*d*g,this._y=c*d*u+f*h*g,this._z=c*h*g+f*d*u,this._w=c*h*u-f*d*g;break;case"ZYX":this._x=f*h*u-c*d*g,this._y=c*d*u+f*h*g,this._z=c*h*g-f*d*u,this._w=c*h*u+f*d*g;break;case"YZX":this._x=f*h*u+c*d*g,this._y=c*d*u+f*h*g,this._z=c*h*g-f*d*u,this._w=c*h*u-f*d*g;break;case"XZY":this._x=f*h*u-c*d*g,this._y=c*d*u-f*h*g,this._z=c*h*g+f*d*u,this._w=c*h*u+f*d*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,i=Math.sin(n);return this._x=t.x*i,this._y=t.y*i,this._z=t.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],i=e[4],r=e[8],a=e[1],o=e[5],l=e[9],c=e[2],h=e[6],u=e[10],f=n+o+u;if(f>0){let d=.5/Math.sqrt(f+1);this._w=.25/d,this._x=(h-l)*d,this._y=(r-c)*d,this._z=(a-i)*d}else if(n>o&&n>u){let d=2*Math.sqrt(1+n-o-u);this._w=(h-l)/d,this._x=.25*d,this._y=(i+a)/d,this._z=(r+c)/d}else if(o>u){let d=2*Math.sqrt(1+o-n-u);this._w=(r-c)/d,this._x=(i+a)/d,this._y=.25*d,this._z=(l+h)/d}else{let d=2*Math.sqrt(1+u-n-o);this._w=(a-i)/d,this._x=(r+c)/d,this._y=(l+h)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<Number.EPSILON?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(Xt(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let i=Math.min(1,e/n);return this.slerp(t,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,i=t._y,r=t._z,a=t._w,o=e._x,l=e._y,c=e._z,h=e._w;return this._x=n*h+a*o+i*c-r*l,this._y=i*h+a*l+r*o-n*c,this._z=r*h+a*c+n*l-i*o,this._w=a*h-n*o-i*l-r*c,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);let n=this._x,i=this._y,r=this._z,a=this._w,o=a*t._w+n*t._x+i*t._y+r*t._z;if(o<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,o=-o):this.copy(t),o>=1)return this._w=a,this._x=n,this._y=i,this._z=r,this;let l=1-o*o;if(l<=Number.EPSILON){let d=1-e;return this._w=d*a+e*this._w,this._x=d*n+e*this._x,this._y=d*i+e*this._y,this._z=d*r+e*this._z,this.normalize(),this}let c=Math.sqrt(l),h=Math.atan2(c,o),u=Math.sin((1-e)*h)/c,f=Math.sin(e*h)/c;return this._w=a*u+this._w*f,this._x=n*u+this._x*f,this._y=i*u+this._y*f,this._z=r*u+this._z*f,this._onChangeCallback(),this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(i*Math.sin(t),i*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},D=class s{constructor(t=0,e=0,n=0){s.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Jc.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Jc.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,i=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*i,this.y=r[1]*e+r[4]*n+r[7]*i,this.z=r[2]*e+r[5]*n+r[8]*i,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,i=this.z,r=t.elements,a=1/(r[3]*e+r[7]*n+r[11]*i+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*i+r[12])*a,this.y=(r[1]*e+r[5]*n+r[9]*i+r[13])*a,this.z=(r[2]*e+r[6]*n+r[10]*i+r[14])*a,this}applyQuaternion(t){let e=this.x,n=this.y,i=this.z,r=t.x,a=t.y,o=t.z,l=t.w,c=2*(a*i-o*n),h=2*(o*e-r*i),u=2*(r*n-a*e);return this.x=e+l*c+a*u-o*h,this.y=n+l*h+o*c-r*u,this.z=i+l*u+r*h-a*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,i=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*i,this.y=r[1]*e+r[5]*n+r[9]*i,this.z=r[2]*e+r[6]*n+r[10]*i,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Xt(this.x,t.x,e.x),this.y=Xt(this.y,t.y,e.y),this.z=Xt(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=Xt(this.x,t,e),this.y=Xt(this.y,t,e),this.z=Xt(this.z,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Xt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,i=t.y,r=t.z,a=e.x,o=e.y,l=e.z;return this.x=i*l-r*o,this.y=r*a-n*l,this.z=n*o-i*a,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return fl.copy(this).projectOnVector(t),this.sub(fl)}reflect(t){return this.sub(fl.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(Xt(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,i=this.z-t.z;return e*e+n*n+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let i=Math.sin(e)*t;return this.x=i*Math.sin(n),this.y=Math.cos(e)*t,this.z=i*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),i=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=i,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},fl=new D,Jc=new Tn,En=class{constructor(t=new D(1/0,1/0,1/0),e=new D(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(Mn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(Mn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=Mn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,Mn):Mn.fromBufferAttribute(r,a),Mn.applyMatrix4(t.matrixWorld),this.expandByPoint(Mn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Br.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Br.copy(n.boundingBox)),Br.applyMatrix4(t.matrixWorld),this.union(Br)}let i=t.children;for(let r=0,a=i.length;r<a;r++)this.expandByObject(i[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,Mn),Mn.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(Bs),Fr.subVectors(this.max,Bs),rs.subVectors(t.a,Bs),as.subVectors(t.b,Bs),os.subVectors(t.c,Bs),si.subVectors(as,rs),ri.subVectors(os,as),Ei.subVectors(rs,os);let e=[0,-si.z,si.y,0,-ri.z,ri.y,0,-Ei.z,Ei.y,si.z,0,-si.x,ri.z,0,-ri.x,Ei.z,0,-Ei.x,-si.y,si.x,0,-ri.y,ri.x,0,-Ei.y,Ei.x,0];return!dl(e,rs,as,os,Fr)||(e=[1,0,0,0,1,0,0,0,1],!dl(e,rs,as,os,Fr))?!1:(zr.crossVectors(si,ri),e=[zr.x,zr.y,zr.z],dl(e,rs,as,os,Fr))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Mn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Mn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Vn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Vn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Vn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Vn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Vn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Vn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Vn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Vn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Vn),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}},Vn=[new D,new D,new D,new D,new D,new D,new D,new D],Mn=new D,Br=new En,rs=new D,as=new D,os=new D,si=new D,ri=new D,Ei=new D,Bs=new D,Fr=new D,zr=new D,Ai=new D;function dl(s,t,e,n,i){for(let r=0,a=s.length-3;r<=a;r+=3){Ai.fromArray(s,r);let o=i.x*Math.abs(Ai.x)+i.y*Math.abs(Ai.y)+i.z*Math.abs(Ai.z),l=t.dot(Ai),c=e.dot(Ai),h=n.dot(Ai);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}var Ou=new En,Fs=new D,pl=new D,sn=class{constructor(t=new D,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):Ou.setFromPoints(t).getCenter(n);let i=0;for(let r=0,a=t.length;r<a;r++)i=Math.max(i,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(i),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Fs.subVectors(t,this.center);let e=Fs.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),i=(n-this.radius)*.5;this.center.addScaledVector(Fs,i/n),this.radius+=i}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(pl.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Fs.copy(t.center).add(pl)),this.expandByPoint(Fs.copy(t.center).sub(pl))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}},Gn=new D,ml=new D,Hr=new D,ai=new D,gl=new D,Vr=new D,vl=new D,xs=class{constructor(t=new D,e=new D(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Gn)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=Gn.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Gn.copy(this.origin).addScaledVector(this.direction,e),Gn.distanceToSquared(t))}distanceSqToSegment(t,e,n,i){ml.copy(t).add(e).multiplyScalar(.5),Hr.copy(e).sub(t).normalize(),ai.copy(this.origin).sub(ml);let r=t.distanceTo(e)*.5,a=-this.direction.dot(Hr),o=ai.dot(this.direction),l=-ai.dot(Hr),c=ai.lengthSq(),h=Math.abs(1-a*a),u,f,d,g;if(h>0)if(u=a*l-o,f=a*o-l,g=r*h,u>=0)if(f>=-g)if(f<=g){let v=1/h;u*=v,f*=v,d=u*(u+a*f+2*o)+f*(a*u+f+2*l)+c}else f=r,u=Math.max(0,-(a*f+o)),d=-u*u+f*(f+2*l)+c;else f=-r,u=Math.max(0,-(a*f+o)),d=-u*u+f*(f+2*l)+c;else f<=-g?(u=Math.max(0,-(-a*r+o)),f=u>0?-r:Math.min(Math.max(-r,-l),r),d=-u*u+f*(f+2*l)+c):f<=g?(u=0,f=Math.min(Math.max(-r,-l),r),d=f*(f+2*l)+c):(u=Math.max(0,-(a*r+o)),f=u>0?r:Math.min(Math.max(-r,-l),r),d=-u*u+f*(f+2*l)+c);else f=a>0?-r:r,u=Math.max(0,-(a*f+o)),d=-u*u+f*(f+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),i&&i.copy(ml).addScaledVector(Hr,f),d}intersectSphere(t,e){Gn.subVectors(t.center,this.origin);let n=Gn.dot(this.direction),i=Gn.dot(Gn)-n*n,r=t.radius*t.radius;if(i>r)return null;let a=Math.sqrt(r-i),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,e):this.at(o,e)}intersectsSphere(t){return this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,i,r,a,o,l,c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,f=this.origin;return c>=0?(n=(t.min.x-f.x)*c,i=(t.max.x-f.x)*c):(n=(t.max.x-f.x)*c,i=(t.min.x-f.x)*c),h>=0?(r=(t.min.y-f.y)*h,a=(t.max.y-f.y)*h):(r=(t.max.y-f.y)*h,a=(t.min.y-f.y)*h),n>a||r>i||((r>n||isNaN(n))&&(n=r),(a<i||isNaN(i))&&(i=a),u>=0?(o=(t.min.z-f.z)*u,l=(t.max.z-f.z)*u):(o=(t.max.z-f.z)*u,l=(t.min.z-f.z)*u),n>l||o>i)||((o>n||n!==n)&&(n=o),(l<i||i!==i)&&(i=l),i<0)?null:this.at(n>=0?n:i,e)}intersectsBox(t){return this.intersectBox(t,Gn)!==null}intersectTriangle(t,e,n,i,r){gl.subVectors(e,t),Vr.subVectors(n,t),vl.crossVectors(gl,Vr);let a=this.direction.dot(vl),o;if(a>0){if(i)return null;o=1}else if(a<0)o=-1,a=-a;else return null;ai.subVectors(this.origin,t);let l=o*this.direction.dot(Vr.crossVectors(ai,Vr));if(l<0)return null;let c=o*this.direction.dot(gl.cross(ai));if(c<0||l+c>a)return null;let h=-o*ai.dot(vl);return h<0?null:this.at(h/a,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Ot=class s{constructor(t,e,n,i,r,a,o,l,c,h,u,f,d,g,v,m){s.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,i,r,a,o,l,c,h,u,f,d,g,v,m)}set(t,e,n,i,r,a,o,l,c,h,u,f,d,g,v,m){let p=this.elements;return p[0]=t,p[4]=e,p[8]=n,p[12]=i,p[1]=r,p[5]=a,p[9]=o,p[13]=l,p[2]=c,p[6]=h,p[10]=u,p[14]=f,p[3]=d,p[7]=g,p[11]=v,p[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new s().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){let e=this.elements,n=t.elements,i=1/ls.setFromMatrixColumn(t,0).length(),r=1/ls.setFromMatrixColumn(t,1).length(),a=1/ls.setFromMatrixColumn(t,2).length();return e[0]=n[0]*i,e[1]=n[1]*i,e[2]=n[2]*i,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*a,e[9]=n[9]*a,e[10]=n[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,i=t.y,r=t.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(i),c=Math.sin(i),h=Math.cos(r),u=Math.sin(r);if(t.order==="XYZ"){let f=a*h,d=a*u,g=o*h,v=o*u;e[0]=l*h,e[4]=-l*u,e[8]=c,e[1]=d+g*c,e[5]=f-v*c,e[9]=-o*l,e[2]=v-f*c,e[6]=g+d*c,e[10]=a*l}else if(t.order==="YXZ"){let f=l*h,d=l*u,g=c*h,v=c*u;e[0]=f+v*o,e[4]=g*o-d,e[8]=a*c,e[1]=a*u,e[5]=a*h,e[9]=-o,e[2]=d*o-g,e[6]=v+f*o,e[10]=a*l}else if(t.order==="ZXY"){let f=l*h,d=l*u,g=c*h,v=c*u;e[0]=f-v*o,e[4]=-a*u,e[8]=g+d*o,e[1]=d+g*o,e[5]=a*h,e[9]=v-f*o,e[2]=-a*c,e[6]=o,e[10]=a*l}else if(t.order==="ZYX"){let f=a*h,d=a*u,g=o*h,v=o*u;e[0]=l*h,e[4]=g*c-d,e[8]=f*c+v,e[1]=l*u,e[5]=v*c+f,e[9]=d*c-g,e[2]=-c,e[6]=o*l,e[10]=a*l}else if(t.order==="YZX"){let f=a*l,d=a*c,g=o*l,v=o*c;e[0]=l*h,e[4]=v-f*u,e[8]=g*u+d,e[1]=u,e[5]=a*h,e[9]=-o*h,e[2]=-c*h,e[6]=d*u+g,e[10]=f-v*u}else if(t.order==="XZY"){let f=a*l,d=a*c,g=o*l,v=o*c;e[0]=l*h,e[4]=-u,e[8]=c*h,e[1]=f*u+v,e[5]=a*h,e[9]=d*u-g,e[2]=g*u-d,e[6]=o*h,e[10]=v*u+f}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(Bu,t,Fu)}lookAt(t,e,n){let i=this.elements;return tn.subVectors(t,e),tn.lengthSq()===0&&(tn.z=1),tn.normalize(),oi.crossVectors(n,tn),oi.lengthSq()===0&&(Math.abs(n.z)===1?tn.x+=1e-4:tn.z+=1e-4,tn.normalize(),oi.crossVectors(n,tn)),oi.normalize(),Gr.crossVectors(tn,oi),i[0]=oi.x,i[4]=Gr.x,i[8]=tn.x,i[1]=oi.y,i[5]=Gr.y,i[9]=tn.y,i[2]=oi.z,i[6]=Gr.z,i[10]=tn.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,i=e.elements,r=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],h=n[1],u=n[5],f=n[9],d=n[13],g=n[2],v=n[6],m=n[10],p=n[14],y=n[3],_=n[7],x=n[11],E=n[15],w=i[0],A=i[4],R=i[8],M=i[12],b=i[1],I=i[5],P=i[9],L=i[13],N=i[2],z=i[6],F=i[10],q=i[14],H=i[3],Q=i[7],ot=i[11],nt=i[15];return r[0]=a*w+o*b+l*N+c*H,r[4]=a*A+o*I+l*z+c*Q,r[8]=a*R+o*P+l*F+c*ot,r[12]=a*M+o*L+l*q+c*nt,r[1]=h*w+u*b+f*N+d*H,r[5]=h*A+u*I+f*z+d*Q,r[9]=h*R+u*P+f*F+d*ot,r[13]=h*M+u*L+f*q+d*nt,r[2]=g*w+v*b+m*N+p*H,r[6]=g*A+v*I+m*z+p*Q,r[10]=g*R+v*P+m*F+p*ot,r[14]=g*M+v*L+m*q+p*nt,r[3]=y*w+_*b+x*N+E*H,r[7]=y*A+_*I+x*z+E*Q,r[11]=y*R+_*P+x*F+E*ot,r[15]=y*M+_*L+x*q+E*nt,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],i=t[8],r=t[12],a=t[1],o=t[5],l=t[9],c=t[13],h=t[2],u=t[6],f=t[10],d=t[14],g=t[3],v=t[7],m=t[11],p=t[15];return g*(+r*l*u-i*c*u-r*o*f+n*c*f+i*o*d-n*l*d)+v*(+e*l*d-e*c*f+r*a*f-i*a*d+i*c*h-r*l*h)+m*(+e*c*u-e*o*d-r*a*u+n*a*d+r*o*h-n*c*h)+p*(-i*o*h-e*l*u+e*o*f+i*a*u-n*a*f+n*l*h)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let i=this.elements;return t.isVector3?(i[12]=t.x,i[13]=t.y,i[14]=t.z):(i[12]=t,i[13]=e,i[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],u=t[9],f=t[10],d=t[11],g=t[12],v=t[13],m=t[14],p=t[15],y=u*m*c-v*f*c+v*l*d-o*m*d-u*l*p+o*f*p,_=g*f*c-h*m*c-g*l*d+a*m*d+h*l*p-a*f*p,x=h*v*c-g*u*c+g*o*d-a*v*d-h*o*p+a*u*p,E=g*u*l-h*v*l-g*o*f+a*v*f+h*o*m-a*u*m,w=e*y+n*_+i*x+r*E;if(w===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let A=1/w;return t[0]=y*A,t[1]=(v*f*r-u*m*r-v*i*d+n*m*d+u*i*p-n*f*p)*A,t[2]=(o*m*r-v*l*r+v*i*c-n*m*c-o*i*p+n*l*p)*A,t[3]=(u*l*r-o*f*r-u*i*c+n*f*c+o*i*d-n*l*d)*A,t[4]=_*A,t[5]=(h*m*r-g*f*r+g*i*d-e*m*d-h*i*p+e*f*p)*A,t[6]=(g*l*r-a*m*r-g*i*c+e*m*c+a*i*p-e*l*p)*A,t[7]=(a*f*r-h*l*r+h*i*c-e*f*c-a*i*d+e*l*d)*A,t[8]=x*A,t[9]=(g*u*r-h*v*r-g*n*d+e*v*d+h*n*p-e*u*p)*A,t[10]=(a*v*r-g*o*r+g*n*c-e*v*c-a*n*p+e*o*p)*A,t[11]=(h*o*r-a*u*r-h*n*c+e*u*c+a*n*d-e*o*d)*A,t[12]=E*A,t[13]=(h*v*i-g*u*i+g*n*f-e*v*f-h*n*m+e*u*m)*A,t[14]=(g*o*i-a*v*i-g*n*l+e*v*l+a*n*m-e*o*m)*A,t[15]=(a*u*i-h*o*i+h*n*l-e*u*l-a*n*f+e*o*f)*A,this}scale(t){let e=this.elements,n=t.x,i=t.y,r=t.z;return e[0]*=n,e[4]*=i,e[8]*=r,e[1]*=n,e[5]*=i,e[9]*=r,e[2]*=n,e[6]*=i,e[10]*=r,e[3]*=n,e[7]*=i,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],i=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,i))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),i=Math.sin(e),r=1-n,a=t.x,o=t.y,l=t.z,c=r*a,h=r*o;return this.set(c*a+n,c*o-i*l,c*l+i*o,0,c*o+i*l,h*o+n,h*l-i*a,0,c*l-i*o,h*l+i*a,r*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,i,r,a){return this.set(1,n,r,0,t,1,a,0,e,i,1,0,0,0,0,1),this}compose(t,e,n){let i=this.elements,r=e._x,a=e._y,o=e._z,l=e._w,c=r+r,h=a+a,u=o+o,f=r*c,d=r*h,g=r*u,v=a*h,m=a*u,p=o*u,y=l*c,_=l*h,x=l*u,E=n.x,w=n.y,A=n.z;return i[0]=(1-(v+p))*E,i[1]=(d+x)*E,i[2]=(g-_)*E,i[3]=0,i[4]=(d-x)*w,i[5]=(1-(f+p))*w,i[6]=(m+y)*w,i[7]=0,i[8]=(g+_)*A,i[9]=(m-y)*A,i[10]=(1-(f+v))*A,i[11]=0,i[12]=t.x,i[13]=t.y,i[14]=t.z,i[15]=1,this}decompose(t,e,n){let i=this.elements,r=ls.set(i[0],i[1],i[2]).length(),a=ls.set(i[4],i[5],i[6]).length(),o=ls.set(i[8],i[9],i[10]).length();this.determinant()<0&&(r=-r),t.x=i[12],t.y=i[13],t.z=i[14],bn.copy(this);let c=1/r,h=1/a,u=1/o;return bn.elements[0]*=c,bn.elements[1]*=c,bn.elements[2]*=c,bn.elements[4]*=h,bn.elements[5]*=h,bn.elements[6]*=h,bn.elements[8]*=u,bn.elements[9]*=u,bn.elements[10]*=u,e.setFromRotationMatrix(bn),n.x=r,n.y=a,n.z=o,this}makePerspective(t,e,n,i,r,a,o=Ln){let l=this.elements,c=2*r/(e-t),h=2*r/(n-i),u=(e+t)/(e-t),f=(n+i)/(n-i),d,g;if(o===Ln)d=-(a+r)/(a-r),g=-2*a*r/(a-r);else if(o===$s)d=-a/(a-r),g=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=c,l[4]=0,l[8]=u,l[12]=0,l[1]=0,l[5]=h,l[9]=f,l[13]=0,l[2]=0,l[6]=0,l[10]=d,l[14]=g,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(t,e,n,i,r,a,o=Ln){let l=this.elements,c=1/(e-t),h=1/(n-i),u=1/(a-r),f=(e+t)*c,d=(n+i)*h,g,v;if(o===Ln)g=(a+r)*u,v=-2*u;else if(o===$s)g=r*u,v=-1*u;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=2*c,l[4]=0,l[8]=0,l[12]=-f,l[1]=0,l[5]=2*h,l[9]=0,l[13]=-d,l[2]=0,l[6]=0,l[10]=v,l[14]=-g,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let i=0;i<16;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}},ls=new D,bn=new Ot,Bu=new D(0,0,0),Fu=new D(1,1,1),oi=new D,Gr=new D,tn=new D,Qc=new Ot,jc=new Tn,pn=class s{constructor(t=0,e=0,n=0,i=s.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=i}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,i=this._order){return this._x=t,this._y=e,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let i=t.elements,r=i[0],a=i[4],o=i[8],l=i[1],c=i[5],h=i[9],u=i[2],f=i[6],d=i[10];switch(e){case"XYZ":this._y=Math.asin(Xt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,d),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(f,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Xt(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,d),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(Xt(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-u,d),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-Xt(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(f,d),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(Xt(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(o,d));break;case"XZY":this._z=Math.asin(-Xt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(f,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,d),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return Qc.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Qc,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return jc.setFromEuler(this),this.setFromQuaternion(jc,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};pn.DEFAULT_ORDER="XYZ";var Qs=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},zu=0,th=new D,cs=new Tn,Wn=new Ot,Wr=new D,zs=new D,Hu=new D,Vu=new Tn,eh=new D(1,0,0),nh=new D(0,1,0),ih=new D(0,0,1),sh={type:"added"},Gu={type:"removed"},hs={type:"childadded",child:null},xl={type:"childremoved",child:null},ke=class s extends Kn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:zu++}),this.uuid=ws(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=s.DEFAULT_UP.clone();let t=new D,e=new pn,n=new Tn,i=new D(1,1,1);function r(){n.setFromEuler(e,!1)}function a(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new Ot},normalMatrix:{value:new Lt}}),this.matrix=new Ot,this.matrixWorld=new Ot,this.matrixAutoUpdate=s.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=s.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Qs,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return cs.setFromAxisAngle(t,e),this.quaternion.multiply(cs),this}rotateOnWorldAxis(t,e){return cs.setFromAxisAngle(t,e),this.quaternion.premultiply(cs),this}rotateX(t){return this.rotateOnAxis(eh,t)}rotateY(t){return this.rotateOnAxis(nh,t)}rotateZ(t){return this.rotateOnAxis(ih,t)}translateOnAxis(t,e){return th.copy(t).applyQuaternion(this.quaternion),this.position.add(th.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(eh,t)}translateY(t){return this.translateOnAxis(nh,t)}translateZ(t){return this.translateOnAxis(ih,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Wn.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?Wr.copy(t):Wr.set(t,e,n);let i=this.parent;this.updateWorldMatrix(!0,!1),zs.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Wn.lookAt(zs,Wr,this.up):Wn.lookAt(Wr,zs,this.up),this.quaternion.setFromRotationMatrix(Wn),i&&(Wn.extractRotation(i.matrixWorld),cs.setFromRotationMatrix(Wn),this.quaternion.premultiply(cs.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(sh),hs.child=t,this.dispatchEvent(hs),hs.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(Gu),xl.child=t,this.dispatchEvent(xl),xl.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Wn.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Wn.multiply(t.parent.matrixWorld)),t.applyMatrix4(Wn),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(sh),hs.child=t,this.dispatchEvent(hs),hs.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,i=this.children.length;n<i;n++){let a=this.children[n].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let i=this.children;for(let r=0,a=i.length;r<a;r++)i[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(zs,t,Hu),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(zs,Vu,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e){let n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){let i=this.children;for(let r=0,a=i.length;r<a;r++)i[r].updateWorldMatrix(!1,!0)}}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});let i={};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.castShadow===!0&&(i.castShadow=!0),this.receiveShadow===!0&&(i.receiveShadow=!0),this.visible===!1&&(i.visible=!1),this.frustumCulled===!1&&(i.frustumCulled=!1),this.renderOrder!==0&&(i.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(i.matrixAutoUpdate=!1),this.isInstancedMesh&&(i.type="InstancedMesh",i.count=this.count,i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.visibility=this._visibility,i.active=this._active,i.bounds=this._bounds.map(o=>({boxInitialized:o.boxInitialized,boxMin:o.box.min.toArray(),boxMax:o.box.max.toArray(),sphereInitialized:o.sphereInitialized,sphereRadius:o.sphere.radius,sphereCenter:o.sphere.center.toArray()})),i.maxInstanceCount=this._maxInstanceCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.geometryCount=this._geometryCount,i.matricesTexture=this._matricesTexture.toJSON(t),this._colorsTexture!==null&&(i.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(i.boundingSphere={center:i.boundingSphere.center.toArray(),radius:i.boundingSphere.radius}),this.boundingBox!==null&&(i.boundingBox={min:i.boundingBox.min.toArray(),max:i.boundingBox.max.toArray()}));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=r(t.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let u=l[c];r(t.shapes,u)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(t.materials,this.material[l]));i.material=o}else i.material=r(t.materials,this.material);if(this.children.length>0){i.children=[];for(let o=0;o<this.children.length;o++)i.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){i.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];i.animations.push(r(t.animations,l))}}if(e){let o=a(t.geometries),l=a(t.materials),c=a(t.textures),h=a(t.images),u=a(t.shapes),f=a(t.skeletons),d=a(t.animations),g=a(t.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),f.length>0&&(n.skeletons=f),d.length>0&&(n.animations=d),g.length>0&&(n.nodes=g)}return n.object=i,n;function a(o){let l=[];for(let c in o){let h=o[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let i=t.children[n];this.add(i.clone())}return this}};ke.DEFAULT_UP=new D(0,1,0);ke.DEFAULT_MATRIX_AUTO_UPDATE=!0;ke.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Sn=new D,qn=new D,_l=new D,Xn=new D,us=new D,fs=new D,rh=new D,yl=new D,Ml=new D,bl=new D,Sl=new re,wl=new re,Tl=new re,hi=class s{constructor(t=new D,e=new D,n=new D){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,i){i.subVectors(n,e),Sn.subVectors(t,e),i.cross(Sn);let r=i.lengthSq();return r>0?i.multiplyScalar(1/Math.sqrt(r)):i.set(0,0,0)}static getBarycoord(t,e,n,i,r){Sn.subVectors(i,e),qn.subVectors(n,e),_l.subVectors(t,e);let a=Sn.dot(Sn),o=Sn.dot(qn),l=Sn.dot(_l),c=qn.dot(qn),h=qn.dot(_l),u=a*c-o*o;if(u===0)return r.set(0,0,0),null;let f=1/u,d=(c*l-o*h)*f,g=(a*h-o*l)*f;return r.set(1-d-g,g,d)}static containsPoint(t,e,n,i){return this.getBarycoord(t,e,n,i,Xn)===null?!1:Xn.x>=0&&Xn.y>=0&&Xn.x+Xn.y<=1}static getInterpolation(t,e,n,i,r,a,o,l){return this.getBarycoord(t,e,n,i,Xn)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,Xn.x),l.addScaledVector(a,Xn.y),l.addScaledVector(o,Xn.z),l)}static getInterpolatedAttribute(t,e,n,i,r,a){return Sl.setScalar(0),wl.setScalar(0),Tl.setScalar(0),Sl.fromBufferAttribute(t,e),wl.fromBufferAttribute(t,n),Tl.fromBufferAttribute(t,i),a.setScalar(0),a.addScaledVector(Sl,r.x),a.addScaledVector(wl,r.y),a.addScaledVector(Tl,r.z),a}static isFrontFacing(t,e,n,i){return Sn.subVectors(n,e),qn.subVectors(t,e),Sn.cross(qn).dot(i)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,i){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[i]),this}setFromAttributeAndIndices(t,e,n,i){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,i),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return Sn.subVectors(this.c,this.b),qn.subVectors(this.a,this.b),Sn.cross(qn).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return s.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return s.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,i,r){return s.getInterpolation(t,this.a,this.b,this.c,e,n,i,r)}containsPoint(t){return s.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return s.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,i=this.b,r=this.c,a,o;us.subVectors(i,n),fs.subVectors(r,n),yl.subVectors(t,n);let l=us.dot(yl),c=fs.dot(yl);if(l<=0&&c<=0)return e.copy(n);Ml.subVectors(t,i);let h=us.dot(Ml),u=fs.dot(Ml);if(h>=0&&u<=h)return e.copy(i);let f=l*u-h*c;if(f<=0&&l>=0&&h<=0)return a=l/(l-h),e.copy(n).addScaledVector(us,a);bl.subVectors(t,r);let d=us.dot(bl),g=fs.dot(bl);if(g>=0&&d<=g)return e.copy(r);let v=d*c-l*g;if(v<=0&&c>=0&&g<=0)return o=c/(c-g),e.copy(n).addScaledVector(fs,o);let m=h*g-d*u;if(m<=0&&u-h>=0&&d-g>=0)return rh.subVectors(r,i),o=(u-h)/(u-h+(d-g)),e.copy(i).addScaledVector(rh,o);let p=1/(m+v+f);return a=v*p,o=f*p,e.copy(n).addScaledVector(us,a).addScaledVector(fs,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},d0={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},li={h:0,s:0,l:0},qr={h:0,s:0,l:0};function El(s,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?s+(t-s)*6*e:e<1/2?t:e<2/3?s+(t-s)*6*(2/3-e):s}var Pt=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let i=t;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=nn){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,ne.toWorkingColorSpace(this,e),this}setRGB(t,e,n,i=ne.workingColorSpace){return this.r=t,this.g=e,this.b=n,ne.toWorkingColorSpace(this,i),this}setHSL(t,e,n,i=ne.workingColorSpace){if(t=Du(t,1),e=Xt(e,0,1),n=Xt(n,0,1),e===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+e):n+e-n*e,a=2*n-r;this.r=El(a,r,t+1/3),this.g=El(a,r,t),this.b=El(a,r,t-1/3)}return ne.toWorkingColorSpace(this,i),this}setStyle(t,e=nn){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,a=i[1],o=i[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=i[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(r,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=nn){let n=d0[t.toLowerCase()];return n!==void 0?this.setHex(n,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Yn(t.r),this.g=Yn(t.g),this.b=Yn(t.b),this}copyLinearToSRGB(t){return this.r=vs(t.r),this.g=vs(t.g),this.b=vs(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=nn){return ne.fromWorkingColorSpace(Ge.copy(this),t),Math.round(Xt(Ge.r*255,0,255))*65536+Math.round(Xt(Ge.g*255,0,255))*256+Math.round(Xt(Ge.b*255,0,255))}getHexString(t=nn){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=ne.workingColorSpace){ne.fromWorkingColorSpace(Ge.copy(this),e);let n=Ge.r,i=Ge.g,r=Ge.b,a=Math.max(n,i,r),o=Math.min(n,i,r),l,c,h=(o+a)/2;if(o===a)l=0,c=0;else{let u=a-o;switch(c=h<=.5?u/(a+o):u/(2-a-o),a){case n:l=(i-r)/u+(i<r?6:0);break;case i:l=(r-n)/u+2;break;case r:l=(n-i)/u+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=ne.workingColorSpace){return ne.fromWorkingColorSpace(Ge.copy(this),e),t.r=Ge.r,t.g=Ge.g,t.b=Ge.b,t}getStyle(t=nn){ne.fromWorkingColorSpace(Ge.copy(this),t);let e=Ge.r,n=Ge.g,i=Ge.b;return t!==nn?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(t,e,n){return this.getHSL(li),this.setHSL(li.h+t,li.s+e,li.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(li),t.getHSL(qr);let n=cl(li.h,qr.h,e),i=cl(li.s,qr.s,e),r=cl(li.l,qr.l,e);return this.setHSL(n,i,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,i=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*i,this.g=r[1]*e+r[4]*n+r[7]*i,this.b=r[2]*e+r[5]*n+r[8]*i,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Ge=new Pt;Pt.NAMES=d0;var Wu=0,di=class extends Kn{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Wu++}),this.uuid=ws(),this.name="",this.type="Material",this.blending=Li,this.side=wn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=la,this.blendDst=Di,this.blendEquation=fi,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Pt(0,0,0),this.blendAlpha=0,this.depthFunc=Ui,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=zl,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Pi,this.stencilZFail=Pi,this.stencilZPass=Pi,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}let i=this[e];if(i===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}i&&i.isColor?i.set(n):i&&i.isVector3&&n&&n.isVector3?i.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==Li&&(n.blending=this.blending),this.side!==wn&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==la&&(n.blendSrc=this.blendSrc),this.blendDst!==Di&&(n.blendDst=this.blendDst),this.blendEquation!==fi&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==Ui&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==zl&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Pi&&(n.stencilFail=this.stencilFail),this.stencilZFail!==Pi&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==Pi&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function i(r){let a=[];for(let o in r){let l=r[o];delete l.metadata,a.push(l)}return a}if(e){let r=i(t.textures),a=i(t.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let i=e.length;n=new Array(i);for(let r=0;r!==i;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}},js=class extends di{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Pt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new pn,this.combine=Zl,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}};var Re=new D,Xr=new vt,se=class{constructor(t,e,n=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=Hl,this.updateRanges=[],this.gpuType=vn,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let i=0,r=this.itemSize;i<r;i++)this.array[t+i]=e.array[n+i];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)Xr.fromBufferAttribute(this,e),Xr.applyMatrix3(t),this.setXY(e,Xr.x,Xr.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)Re.fromBufferAttribute(this,e),Re.applyMatrix3(t),this.setXYZ(e,Re.x,Re.y,Re.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)Re.fromBufferAttribute(this,e),Re.applyMatrix4(t),this.setXYZ(e,Re.x,Re.y,Re.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)Re.fromBufferAttribute(this,e),Re.applyNormalMatrix(t),this.setXYZ(e,Re.x,Re.y,Re.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)Re.fromBufferAttribute(this,e),Re.transformDirection(t),this.setXYZ(e,Re.x,Re.y,Re.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=Os(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=Ze(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=Os(e,this.array)),e}setX(t,e){return this.normalized&&(e=Ze(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=Os(e,this.array)),e}setY(t,e){return this.normalized&&(e=Ze(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=Os(e,this.array)),e}setZ(t,e){return this.normalized&&(e=Ze(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=Os(e,this.array)),e}setW(t,e){return this.normalized&&(e=Ze(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=Ze(e,this.array),n=Ze(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,i){return t*=this.itemSize,this.normalized&&(e=Ze(e,this.array),n=Ze(n,this.array),i=Ze(i,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this}setXYZW(t,e,n,i,r){return t*=this.itemSize,this.normalized&&(e=Ze(e,this.array),n=Ze(n,this.array),i=Ze(i,this.array),r=Ze(r,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==Hl&&(t.usage=this.usage),t}};var tr=class extends se{constructor(t,e,n){super(new Uint16Array(t),e,n)}};var er=class extends se{constructor(t,e,n){super(new Uint32Array(t),e,n)}};var Qt=class extends se{constructor(t,e,n){super(new Float32Array(t),e,n)}},qu=0,fn=new Ot,Al=new ke,ds=new D,en=new En,Hs=new En,Ue=new D,Me=class s extends Kn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:qu++}),this.uuid=ws(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(cc(t)?er:tr)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new Lt().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}let i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(t),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return fn.makeRotationFromQuaternion(t),this.applyMatrix4(fn),this}rotateX(t){return fn.makeRotationX(t),this.applyMatrix4(fn),this}rotateY(t){return fn.makeRotationY(t),this.applyMatrix4(fn),this}rotateZ(t){return fn.makeRotationZ(t),this.applyMatrix4(fn),this}translate(t,e,n){return fn.makeTranslation(t,e,n),this.applyMatrix4(fn),this}scale(t,e,n){return fn.makeScale(t,e,n),this.applyMatrix4(fn),this}lookAt(t){return Al.lookAt(t),Al.updateMatrix(),this.applyMatrix4(Al.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(ds).negate(),this.translate(ds.x,ds.y,ds.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let n=[];for(let i=0,r=t.length;i<r;i++){let a=t[i];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new Qt(n,3))}else{let n=Math.min(t.length,e.count);for(let i=0;i<n;i++){let r=t[i];e.setXYZ(i,r.x,r.y,r.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new En);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new D(-1/0,-1/0,-1/0),new D(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,i=e.length;n<i;n++){let r=e[n];en.setFromBufferAttribute(r),this.morphTargetsRelative?(Ue.addVectors(this.boundingBox.min,en.min),this.boundingBox.expandByPoint(Ue),Ue.addVectors(this.boundingBox.max,en.max),this.boundingBox.expandByPoint(Ue)):(this.boundingBox.expandByPoint(en.min),this.boundingBox.expandByPoint(en.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new sn);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new D,1/0);return}if(t){let n=this.boundingSphere.center;if(en.setFromBufferAttribute(t),e)for(let r=0,a=e.length;r<a;r++){let o=e[r];Hs.setFromBufferAttribute(o),this.morphTargetsRelative?(Ue.addVectors(en.min,Hs.min),en.expandByPoint(Ue),Ue.addVectors(en.max,Hs.max),en.expandByPoint(Ue)):(en.expandByPoint(Hs.min),en.expandByPoint(Hs.max))}en.getCenter(n);let i=0;for(let r=0,a=t.count;r<a;r++)Ue.fromBufferAttribute(t,r),i=Math.max(i,n.distanceToSquared(Ue));if(e)for(let r=0,a=e.length;r<a;r++){let o=e[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)Ue.fromBufferAttribute(o,c),l&&(ds.fromBufferAttribute(t,c),Ue.add(ds)),i=Math.max(i,n.distanceToSquared(Ue))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.position,i=e.normal,r=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new se(new Float32Array(4*n.count),4));let a=this.getAttribute("tangent"),o=[],l=[];for(let R=0;R<n.count;R++)o[R]=new D,l[R]=new D;let c=new D,h=new D,u=new D,f=new vt,d=new vt,g=new vt,v=new D,m=new D;function p(R,M,b){c.fromBufferAttribute(n,R),h.fromBufferAttribute(n,M),u.fromBufferAttribute(n,b),f.fromBufferAttribute(r,R),d.fromBufferAttribute(r,M),g.fromBufferAttribute(r,b),h.sub(c),u.sub(c),d.sub(f),g.sub(f);let I=1/(d.x*g.y-g.x*d.y);isFinite(I)&&(v.copy(h).multiplyScalar(g.y).addScaledVector(u,-d.y).multiplyScalar(I),m.copy(u).multiplyScalar(d.x).addScaledVector(h,-g.x).multiplyScalar(I),o[R].add(v),o[M].add(v),o[b].add(v),l[R].add(m),l[M].add(m),l[b].add(m))}let y=this.groups;y.length===0&&(y=[{start:0,count:t.count}]);for(let R=0,M=y.length;R<M;++R){let b=y[R],I=b.start,P=b.count;for(let L=I,N=I+P;L<N;L+=3)p(t.getX(L+0),t.getX(L+1),t.getX(L+2))}let _=new D,x=new D,E=new D,w=new D;function A(R){E.fromBufferAttribute(i,R),w.copy(E);let M=o[R];_.copy(M),_.sub(E.multiplyScalar(E.dot(M))).normalize(),x.crossVectors(w,M);let I=x.dot(l[R])<0?-1:1;a.setXYZW(R,_.x,_.y,_.z,I)}for(let R=0,M=y.length;R<M;++R){let b=y[R],I=b.start,P=b.count;for(let L=I,N=I+P;L<N;L+=3)A(t.getX(L+0)),A(t.getX(L+1)),A(t.getX(L+2))}}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new se(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let f=0,d=n.count;f<d;f++)n.setXYZ(f,0,0,0);let i=new D,r=new D,a=new D,o=new D,l=new D,c=new D,h=new D,u=new D;if(t)for(let f=0,d=t.count;f<d;f+=3){let g=t.getX(f+0),v=t.getX(f+1),m=t.getX(f+2);i.fromBufferAttribute(e,g),r.fromBufferAttribute(e,v),a.fromBufferAttribute(e,m),h.subVectors(a,r),u.subVectors(i,r),h.cross(u),o.fromBufferAttribute(n,g),l.fromBufferAttribute(n,v),c.fromBufferAttribute(n,m),o.add(h),l.add(h),c.add(h),n.setXYZ(g,o.x,o.y,o.z),n.setXYZ(v,l.x,l.y,l.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let f=0,d=e.count;f<d;f+=3)i.fromBufferAttribute(e,f+0),r.fromBufferAttribute(e,f+1),a.fromBufferAttribute(e,f+2),h.subVectors(a,r),u.subVectors(i,r),h.cross(u),n.setXYZ(f+0,h.x,h.y,h.z),n.setXYZ(f+1,h.x,h.y,h.z),n.setXYZ(f+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)Ue.fromBufferAttribute(t,e),Ue.normalize(),t.setXYZ(e,Ue.x,Ue.y,Ue.z)}toNonIndexed(){function t(o,l){let c=o.array,h=o.itemSize,u=o.normalized,f=new c.constructor(l.length*h),d=0,g=0;for(let v=0,m=l.length;v<m;v++){o.isInterleavedBufferAttribute?d=l[v]*o.data.stride+o.offset:d=l[v]*h;for(let p=0;p<h;p++)f[g++]=c[d++]}return new se(f,h,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new s,n=this.index.array,i=this.attributes;for(let o in i){let l=i[o],c=t(l,n);e.setAttribute(o,c)}let r=this.morphAttributes;for(let o in r){let l=[],c=r[o];for(let h=0,u=c.length;h<u;h++){let f=c[h],d=t(f,n);l.push(d)}e.morphAttributes[o]=l}e.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){let t={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let l in n){let c=n[l];t.data.attributes[l]=c.toJSON(t.data)}let i={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let u=0,f=c.length;u<f;u++){let d=c[u];h.push(d.toJSON(t.data))}h.length>0&&(i[l]=h,r=!0)}r&&(t.data.morphAttributes=i,t.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(t.data.boundingSphere={center:o.center.toArray(),radius:o.radius}),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone(e));let i=t.attributes;for(let c in i){let h=i[c];this.setAttribute(c,h.clone(e))}let r=t.morphAttributes;for(let c in r){let h=[],u=r[c];for(let f=0,d=u.length;f<d;f++)h.push(u[f].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;let a=t.groups;for(let c=0,h=a.length;c<h;c++){let u=a[c];this.addGroup(u.start,u.count,u.materialIndex)}let o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},ah=new Ot,Ri=new xs,Yr=new sn,oh=new D,$r=new D,Kr=new D,Zr=new D,Rl=new D,Jr=new D,lh=new D,Qr=new D,ue=class extends ke{constructor(t=new Me,e=new js){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=i.length;r<a;r++){let o=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(t,e){let n=this.geometry,i=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;e.fromBufferAttribute(i,t);let o=this.morphTargetInfluences;if(r&&o){Jr.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let h=o[l],u=r[l];h!==0&&(Rl.fromBufferAttribute(u,t),a?Jr.addScaledVector(Rl,h):Jr.addScaledVector(Rl.sub(e),h))}e.add(Jr)}return e}raycast(t,e){let n=this.geometry,i=this.material,r=this.matrixWorld;i!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Yr.copy(n.boundingSphere),Yr.applyMatrix4(r),Ri.copy(t.ray).recast(t.near),!(Yr.containsPoint(Ri.origin)===!1&&(Ri.intersectSphere(Yr,oh)===null||Ri.origin.distanceToSquared(oh)>(t.far-t.near)**2))&&(ah.copy(r).invert(),Ri.copy(t.ray).applyMatrix4(ah),!(n.boundingBox!==null&&Ri.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,Ri)))}_computeIntersections(t,e,n){let i,r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,f=r.groups,d=r.drawRange;if(o!==null)if(Array.isArray(a))for(let g=0,v=f.length;g<v;g++){let m=f[g],p=a[m.materialIndex],y=Math.max(m.start,d.start),_=Math.min(o.count,Math.min(m.start+m.count,d.start+d.count));for(let x=y,E=_;x<E;x+=3){let w=o.getX(x),A=o.getX(x+1),R=o.getX(x+2);i=jr(this,p,t,n,c,h,u,w,A,R),i&&(i.faceIndex=Math.floor(x/3),i.face.materialIndex=m.materialIndex,e.push(i))}}else{let g=Math.max(0,d.start),v=Math.min(o.count,d.start+d.count);for(let m=g,p=v;m<p;m+=3){let y=o.getX(m),_=o.getX(m+1),x=o.getX(m+2);i=jr(this,a,t,n,c,h,u,y,_,x),i&&(i.faceIndex=Math.floor(m/3),e.push(i))}}else if(l!==void 0)if(Array.isArray(a))for(let g=0,v=f.length;g<v;g++){let m=f[g],p=a[m.materialIndex],y=Math.max(m.start,d.start),_=Math.min(l.count,Math.min(m.start+m.count,d.start+d.count));for(let x=y,E=_;x<E;x+=3){let w=x,A=x+1,R=x+2;i=jr(this,p,t,n,c,h,u,w,A,R),i&&(i.faceIndex=Math.floor(x/3),i.face.materialIndex=m.materialIndex,e.push(i))}}else{let g=Math.max(0,d.start),v=Math.min(l.count,d.start+d.count);for(let m=g,p=v;m<p;m+=3){let y=m,_=m+1,x=m+2;i=jr(this,a,t,n,c,h,u,y,_,x),i&&(i.faceIndex=Math.floor(m/3),e.push(i))}}}};function Xu(s,t,e,n,i,r,a,o){let l;if(t.side===Oe?l=n.intersectTriangle(a,r,i,!0,o):l=n.intersectTriangle(i,r,a,t.side===wn,o),l===null)return null;Qr.copy(o),Qr.applyMatrix4(s.matrixWorld);let c=e.ray.origin.distanceTo(Qr);return c<e.near||c>e.far?null:{distance:c,point:Qr.clone(),object:s}}function jr(s,t,e,n,i,r,a,o,l,c){s.getVertexPosition(o,$r),s.getVertexPosition(l,Kr),s.getVertexPosition(c,Zr);let h=Xu(s,t,e,n,$r,Kr,Zr,lh);if(h){let u=new D;hi.getBarycoord(lh,$r,Kr,Zr,u),i&&(h.uv=hi.getInterpolatedAttribute(i,o,l,c,u,new vt)),r&&(h.uv1=hi.getInterpolatedAttribute(r,o,l,c,u,new vt)),a&&(h.normal=hi.getInterpolatedAttribute(a,o,l,c,u,new D),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let f={a:o,b:l,c,normal:new D,materialIndex:0};hi.getNormal($r,Kr,Zr,f.normal),h.face=f,h.barycoord=u}return h}var pi=class s extends Me{constructor(t=1,e=1,n=1,i=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:i,heightSegments:r,depthSegments:a};let o=this;i=Math.floor(i),r=Math.floor(r),a=Math.floor(a);let l=[],c=[],h=[],u=[],f=0,d=0;g("z","y","x",-1,-1,n,e,t,a,r,0),g("z","y","x",1,-1,n,e,-t,a,r,1),g("x","z","y",1,1,t,n,e,i,a,2),g("x","z","y",1,-1,t,n,-e,i,a,3),g("x","y","z",1,-1,t,e,n,i,r,4),g("x","y","z",-1,-1,t,e,-n,i,r,5),this.setIndex(l),this.setAttribute("position",new Qt(c,3)),this.setAttribute("normal",new Qt(h,3)),this.setAttribute("uv",new Qt(u,2));function g(v,m,p,y,_,x,E,w,A,R,M){let b=x/A,I=E/R,P=x/2,L=E/2,N=w/2,z=A+1,F=R+1,q=0,H=0,Q=new D;for(let ot=0;ot<F;ot++){let nt=ot*I-L;for(let Dt=0;Dt<z;Dt++){let qt=Dt*b-P;Q[v]=qt*y,Q[m]=nt*_,Q[p]=N,c.push(Q.x,Q.y,Q.z),Q[v]=0,Q[m]=0,Q[p]=w>0?1:-1,h.push(Q.x,Q.y,Q.z),u.push(Dt/A),u.push(1-ot/R),q+=1}}for(let ot=0;ot<R;ot++)for(let nt=0;nt<A;nt++){let Dt=f+nt+z*ot,qt=f+nt+z*(ot+1),X=f+(nt+1)+z*(ot+1),j=f+(nt+1)+z*ot;l.push(Dt,qt,j),l.push(qt,X,j),H+=6}o.addGroup(d,H,M),d+=H,f+=q}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};function $i(s){let t={};for(let e in s){t[e]={};for(let n in s[e]){let i=s[e][n];i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)?i.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=i.clone():Array.isArray(i)?t[e][n]=i.slice():t[e][n]=i}}return t}function qe(s){let t={};for(let e=0;e<s.length;e++){let n=$i(s[e]);for(let i in n)t[i]=n[i]}return t}function Yu(s){let t=[];for(let e=0;e<s.length;e++)t.push(s[e].clone());return t}function hc(s){let t=s.getRenderTarget();return t===null?s.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:ne.workingColorSpace}var Ki={clone:$i,merge:qe},$u=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Ku=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,de=class extends di{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=$u,this.fragmentShader=Ku,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=$i(t.uniforms),this.uniformsGroups=Yu(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let i in this.uniforms){let a=this.uniforms[i].value;a&&a.isTexture?e.uniforms[i]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[i]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[i]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[i]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[i]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[i]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[i]={type:"m4",value:a.toArray()}:e.uniforms[i]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let n={};for(let i in this.extensions)this.extensions[i]===!0&&(n[i]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}},nr=class extends ke{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Ot,this.projectionMatrix=new Ot,this.projectionMatrixInverse=new Ot,this.coordinateSystem=Ln}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},ci=new D,ch=new vt,hh=new vt,We=class extends nr{constructor(t=50,e=1,n=.1,i=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=i,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=fa*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(ll*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return fa*2*Math.atan(Math.tan(ll*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){ci.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(ci.x,ci.y).multiplyScalar(-t/ci.z),ci.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(ci.x,ci.y).multiplyScalar(-t/ci.z)}getViewSize(t,e){return this.getViewBounds(t,ch,hh),e.subVectors(hh,ch)}setViewOffset(t,e,n,i,r,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(ll*.5*this.fov)/this.zoom,n=2*e,i=this.aspect*n,r=-.5*i,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*i/l,e-=a.offsetY*n/c,i*=a.width/l,n*=a.height/c}let o=this.filmOffset;o!==0&&(r+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+i,e,e-n,t,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}},ps=-90,ms=1,ga=class extends ke{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let i=new We(ps,ms,t,e);i.layers=this.layers,this.add(i);let r=new We(ps,ms,t,e);r.layers=this.layers,this.add(r);let a=new We(ps,ms,t,e);a.layers=this.layers,this.add(a);let o=new We(ps,ms,t,e);o.layers=this.layers,this.add(o);let l=new We(ps,ms,t,e);l.layers=this.layers,this.add(l);let c=new We(ps,ms,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[n,i,r,a,o,l]=e;for(let c of e)this.remove(c);if(t===Ln)n.up.set(0,1,0),n.lookAt(1,0,0),i.up.set(0,1,0),i.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===$s)n.up.set(0,-1,0),n.lookAt(-1,0,0),i.up.set(0,-1,0),i.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:i}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,l,c,h]=this.children,u=t.getRenderTarget(),f=t.getActiveCubeFace(),d=t.getActiveMipmapLevel(),g=t.xr.enabled;t.xr.enabled=!1;let v=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,t.setRenderTarget(n,0,i),t.render(e,r),t.setRenderTarget(n,1,i),t.render(e,a),t.setRenderTarget(n,2,i),t.render(e,o),t.setRenderTarget(n,3,i),t.render(e,l),t.setRenderTarget(n,4,i),t.render(e,c),n.texture.generateMipmaps=v,t.setRenderTarget(n,5,i),t.render(e,h),t.setRenderTarget(u,f,d),t.xr.enabled=g,n.texture.needsPMREMUpdate=!0}},ir=class extends $e{constructor(t,e,n,i,r,a,o,l,c,h){t=t!==void 0?t:[],e=e!==void 0?e:Gi,super(t,e,n,i,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},va=class extends dn{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let n={width:t,height:t,depth:1},i=[n,n,n,n,n,n];this.texture=new ir(i,e.mapping,e.wrapS,e.wrapT,e.magFilter,e.minFilter,e.format,e.type,e.anisotropy,e.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=e.generateMipmaps!==void 0?e.generateMipmaps:!1,this.texture.minFilter=e.minFilter!==void 0?e.minFilter:Qe}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},i=new pi(5,5,5),r=new de({name:"CubemapFromEquirect",uniforms:$i(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Oe,blending:jn});r.uniforms.tEquirect.value=e;let a=new ue(i,r),o=e.minFilter;return e.minFilter===Un&&(e.minFilter=Qe),new ga(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e,n,i){let r=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,n,i);t.setRenderTarget(r)}};var mi=class extends ke{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new pn,this.environmentIntensity=1,this.environmentRotation=new pn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}};var uh=new D,fh=new re,dh=new re,Zu=new D,ph=new Ot,ta=new D,Cl=new sn,mh=new Ot,Pl=new xs,sr=class extends ue{constructor(t,e){super(t,e),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=kl,this.bindMatrix=new Ot,this.bindMatrixInverse=new Ot,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let t=this.geometry;this.boundingBox===null&&(this.boundingBox=new En),this.boundingBox.makeEmpty();let e=t.getAttribute("position");for(let n=0;n<e.count;n++)this.getVertexPosition(n,ta),this.boundingBox.expandByPoint(ta)}computeBoundingSphere(){let t=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new sn),this.boundingSphere.makeEmpty();let e=t.getAttribute("position");for(let n=0;n<e.count;n++)this.getVertexPosition(n,ta),this.boundingSphere.expandByPoint(ta)}copy(t,e){return super.copy(t,e),this.bindMode=t.bindMode,this.bindMatrix.copy(t.bindMatrix),this.bindMatrixInverse.copy(t.bindMatrixInverse),this.skeleton=t.skeleton,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}raycast(t,e){let n=this.material,i=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Cl.copy(this.boundingSphere),Cl.applyMatrix4(i),t.ray.intersectsSphere(Cl)!==!1&&(mh.copy(i).invert(),Pl.copy(t.ray).applyMatrix4(mh),!(this.boundingBox!==null&&Pl.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(t,e,Pl)))}getVertexPosition(t,e){return super.getVertexPosition(t,e),this.applyBoneTransform(t,e),e}bind(t,e){this.skeleton=t,e===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),e=this.matrixWorld),this.bindMatrix.copy(e),this.bindMatrixInverse.copy(e).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let t=new re,e=this.geometry.attributes.skinWeight;for(let n=0,i=e.count;n<i;n++){t.fromBufferAttribute(e,n);let r=1/t.manhattanLength();r!==1/0?t.multiplyScalar(r):t.set(1,0,0,0),e.setXYZW(n,t.x,t.y,t.z,t.w)}}updateMatrixWorld(t){super.updateMatrixWorld(t),this.bindMode===kl?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===Zh?this.bindMatrixInverse.copy(this.bindMatrix).invert():console.warn("THREE.SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(t,e){let n=this.skeleton,i=this.geometry;fh.fromBufferAttribute(i.attributes.skinIndex,t),dh.fromBufferAttribute(i.attributes.skinWeight,t),uh.copy(e).applyMatrix4(this.bindMatrix),e.set(0,0,0);for(let r=0;r<4;r++){let a=dh.getComponent(r);if(a!==0){let o=fh.getComponent(r);ph.multiplyMatrices(n.bones[o].matrixWorld,n.boneInverses[o]),e.addScaledVector(Zu.copy(uh).applyMatrix4(ph),a)}}return e.applyMatrix4(this.bindMatrixInverse)}},_s=class extends ke{constructor(){super(),this.isBone=!0,this.type="Bone"}},rr=class extends $e{constructor(t=null,e=1,n=1,i,r,a,o,l,c=Je,h=Je,u,f){super(null,a,o,l,c,h,i,r,u,f),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},gh=new Ot,Ju=new Ot,ar=class s{constructor(t=[],e=[]){this.uuid=ws(),this.bones=t.slice(0),this.boneInverses=e,this.boneMatrices=null,this.boneTexture=null,this.init()}init(){let t=this.bones,e=this.boneInverses;if(this.boneMatrices=new Float32Array(t.length*16),e.length===0)this.calculateInverses();else if(t.length!==e.length){console.warn("THREE.Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let n=0,i=this.bones.length;n<i;n++)this.boneInverses.push(new Ot)}}calculateInverses(){this.boneInverses.length=0;for(let t=0,e=this.bones.length;t<e;t++){let n=new Ot;this.bones[t]&&n.copy(this.bones[t].matrixWorld).invert(),this.boneInverses.push(n)}}pose(){for(let t=0,e=this.bones.length;t<e;t++){let n=this.bones[t];n&&n.matrixWorld.copy(this.boneInverses[t]).invert()}for(let t=0,e=this.bones.length;t<e;t++){let n=this.bones[t];n&&(n.parent&&n.parent.isBone?(n.matrix.copy(n.parent.matrixWorld).invert(),n.matrix.multiply(n.matrixWorld)):n.matrix.copy(n.matrixWorld),n.matrix.decompose(n.position,n.quaternion,n.scale))}}update(){let t=this.bones,e=this.boneInverses,n=this.boneMatrices,i=this.boneTexture;for(let r=0,a=t.length;r<a;r++){let o=t[r]?t[r].matrixWorld:Ju;gh.multiplyMatrices(o,e[r]),gh.toArray(n,r*16)}i!==null&&(i.needsUpdate=!0)}clone(){return new s(this.bones,this.boneInverses)}computeBoneTexture(){let t=Math.sqrt(this.bones.length*4);t=Math.ceil(t/4)*4,t=Math.max(t,4);let e=new Float32Array(t*t*4);e.set(this.boneMatrices);let n=new rr(e,t,t,rn,vn);return n.needsUpdate=!0,this.boneMatrices=e,this.boneTexture=n,this}getBoneByName(t){for(let e=0,n=this.bones.length;e<n;e++){let i=this.bones[e];if(i.name===t)return i}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null)}fromJSON(t,e){this.uuid=t.uuid;for(let n=0,i=t.bones.length;n<i;n++){let r=t.bones[n],a=e[r];a===void 0&&(console.warn("THREE.Skeleton: No bone found with UUID:",r),a=new _s),this.bones.push(a),this.boneInverses.push(new Ot().fromArray(t.boneInverses[n]))}return this.init(),this}toJSON(){let t={metadata:{version:4.6,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};t.uuid=this.uuid;let e=this.bones,n=this.boneInverses;for(let i=0,r=e.length;i<r;i++){let a=e[i];t.bones.push(a.uuid);let o=n[i];t.boneInverses.push(o.toArray())}return t}},Zn=class extends se{constructor(t,e,n,i=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=i}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}},gs=new Ot,vh=new Ot,ea=[],xh=new En,Qu=new Ot,Vs=new ue,Gs=new sn,or=class extends ue{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new Zn(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let i=0;i<n;i++)this.setMatrixAt(i,Qu)}computeBoundingBox(){let t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new En),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,gs),xh.copy(t.boundingBox).applyMatrix4(gs),this.boundingBox.union(xh)}computeBoundingSphere(){let t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new sn),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,gs),Gs.copy(t.boundingSphere).applyMatrix4(gs),this.boundingSphere.union(Gs)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),t.morphTexture!==null&&(this.morphTexture=t.morphTexture.clone()),t.instanceColor!==null&&(this.instanceColor=t.instanceColor.clone()),this.count=t.count,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}getColorAt(t,e){e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){let n=e.morphTargetInfluences,i=this.morphTexture.source.data.data,r=n.length+1,a=t*r+1;for(let o=0;o<n.length;o++)n[o]=i[a+o]}raycast(t,e){let n=this.matrixWorld,i=this.count;if(Vs.geometry=this.geometry,Vs.material=this.material,Vs.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Gs.copy(this.boundingSphere),Gs.applyMatrix4(n),t.ray.intersectsSphere(Gs)!==!1))for(let r=0;r<i;r++){this.getMatrixAt(r,gs),vh.multiplyMatrices(n,gs),Vs.matrixWorld=vh,Vs.raycast(t,ea);for(let a=0,o=ea.length;a<o;a++){let l=ea[a];l.instanceId=r,l.object=this,e.push(l)}ea.length=0}}setColorAt(t,e){this.instanceColor===null&&(this.instanceColor=new Zn(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3)}setMatrixAt(t,e){e.toArray(this.instanceMatrix.array,t*16)}setMorphAt(t,e){let n=e.morphTargetInfluences,i=n.length+1;this.morphTexture===null&&(this.morphTexture=new rr(new Float32Array(i*this.count),i,this.count,eo,vn));let r=this.morphTexture.source.data.data,a=0;for(let c=0;c<n.length;c++)a+=n[c];let o=this.geometry.morphTargetsRelative?1:1-a,l=i*t;r[l]=o,r.set(n,l+1)}updateMorphTargets(){}dispose(){return this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this}},Il=new D,ju=new D,tf=new Lt,In=class{constructor(t=new D(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,i){return this.normal.set(t,e,n),this.constant=i,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let i=Il.subVectors(n,e).cross(ju.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(i,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){let n=t.delta(Il),i=this.normal.dot(n);if(i===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let r=-(t.start.dot(this.normal)+this.constant)/i;return r<0||r>1?null:e.copy(t.start).addScaledVector(n,r)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||tf.getNormalMatrix(t),i=this.coplanarPoint(Il).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-i.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}},Ci=new sn,na=new D,ys=class{constructor(t=new In,e=new In,n=new In,i=new In,r=new In,a=new In){this.planes=[t,e,n,i,r,a]}set(t,e,n,i,r,a){let o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(n),o[3].copy(i),o[4].copy(r),o[5].copy(a),this}copy(t){let e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=Ln){let n=this.planes,i=t.elements,r=i[0],a=i[1],o=i[2],l=i[3],c=i[4],h=i[5],u=i[6],f=i[7],d=i[8],g=i[9],v=i[10],m=i[11],p=i[12],y=i[13],_=i[14],x=i[15];if(n[0].setComponents(l-r,f-c,m-d,x-p).normalize(),n[1].setComponents(l+r,f+c,m+d,x+p).normalize(),n[2].setComponents(l+a,f+h,m+g,x+y).normalize(),n[3].setComponents(l-a,f-h,m-g,x-y).normalize(),n[4].setComponents(l-o,f-u,m-v,x-_).normalize(),e===Ln)n[5].setComponents(l+o,f+u,m+v,x+_).normalize();else if(e===$s)n[5].setComponents(o,u,v,_).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Ci.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Ci.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Ci)}intersectsSprite(t){return Ci.center.set(0,0,0),Ci.radius=.7071067811865476,Ci.applyMatrix4(t.matrixWorld),this.intersectsSphere(Ci)}intersectsSphere(t){let e=this.planes,n=t.center,i=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<i)return!1;return!0}intersectsBox(t){let e=this.planes;for(let n=0;n<6;n++){let i=e[n];if(na.x=i.normal.x>0?t.max.x:t.min.x,na.y=i.normal.y>0?t.max.y:t.min.y,na.z=i.normal.z>0?t.max.z:t.min.z,i.distanceToPoint(na)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};var xa=class extends di{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Pt(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},_h=new Ot,Vl=new xs,ia=new sn,sa=new D,lr=class extends ke{constructor(t=new Me,e=new xa){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}raycast(t,e){let n=this.geometry,i=this.matrixWorld,r=t.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),ia.copy(n.boundingSphere),ia.applyMatrix4(i),ia.radius+=r,t.ray.intersectsSphere(ia)===!1)return;_h.copy(i).invert(),Vl.copy(t.ray).applyMatrix4(_h);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=n.index,u=n.attributes.position;if(c!==null){let f=Math.max(0,a.start),d=Math.min(c.count,a.start+a.count);for(let g=f,v=d;g<v;g++){let m=c.getX(g);sa.fromBufferAttribute(u,m),yh(sa,m,l,i,t,e,this)}}else{let f=Math.max(0,a.start),d=Math.min(u.count,a.start+a.count);for(let g=f,v=d;g<v;g++)sa.fromBufferAttribute(u,g),yh(sa,g,l,i,t,e,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=i.length;r<a;r++){let o=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function yh(s,t,e,n,i,r,a){let o=Vl.distanceSqToPoint(s);if(o<e){let l=new D;Vl.closestPointToPoint(s,l),l.applyMatrix4(n);let c=i.ray.origin.distanceTo(l);if(c<i.near||c>i.far)return;r.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:t,face:null,faceIndex:null,barycoord:null,object:a})}}var An=class extends ke{constructor(){super(),this.isGroup=!0,this.type="Group"}};var cr=class extends $e{constructor(t,e,n,i,r,a,o,l,c){super(t,e,n,i,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},hr=class extends $e{constructor(t,e,n,i,r,a,o,l,c,h=Ii){if(h!==Ii&&h!==Ni)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&h===Ii&&(n=xi),n===void 0&&h===Ni&&(n=qi),super(null,i,r,a,o,l,h,n,c),this.isDepthTexture=!0,this.image={width:t,height:e},this.magFilter=o!==void 0?o:Je,this.minFilter=l!==void 0?l:Je,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}},mn=class{constructor(){this.type="Curve",this.arcLengthDivisions=200}getPoint(){return console.warn("THREE.Curve: .getPoint() not implemented."),null}getPointAt(t,e){let n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){let t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let e=[],n,i=this.getPoint(0),r=0;e.push(0);for(let a=1;a<=t;a++)n=this.getPoint(a/t),r+=n.distanceTo(i),e.push(r),i=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e){let n=this.getLengths(),i=0,r=n.length,a;e?a=e:a=t*n[r-1];let o=0,l=r-1,c;for(;o<=l;)if(i=Math.floor(o+(l-o)/2),c=n[i]-a,c<0)o=i+1;else if(c>0)l=i-1;else{l=i;break}if(i=l,n[i]===a)return i/(r-1);let h=n[i],f=n[i+1]-h,d=(a-h)/f;return(i+d)/(r-1)}getTangent(t,e){let i=t-1e-4,r=t+1e-4;i<0&&(i=0),r>1&&(r=1);let a=this.getPoint(i),o=this.getPoint(r),l=e||(a.isVector2?new vt:new D);return l.copy(o).sub(a).normalize(),l}getTangentAt(t,e){let n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e){let n=new D,i=[],r=[],a=[],o=new D,l=new Ot;for(let d=0;d<=t;d++){let g=d/t;i[d]=this.getTangentAt(g,new D)}r[0]=new D,a[0]=new D;let c=Number.MAX_VALUE,h=Math.abs(i[0].x),u=Math.abs(i[0].y),f=Math.abs(i[0].z);h<=c&&(c=h,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),f<=c&&n.set(0,0,1),o.crossVectors(i[0],n).normalize(),r[0].crossVectors(i[0],o),a[0].crossVectors(i[0],r[0]);for(let d=1;d<=t;d++){if(r[d]=r[d-1].clone(),a[d]=a[d-1].clone(),o.crossVectors(i[d-1],i[d]),o.length()>Number.EPSILON){o.normalize();let g=Math.acos(Xt(i[d-1].dot(i[d]),-1,1));r[d].applyMatrix4(l.makeRotationAxis(o,g))}a[d].crossVectors(i[d],r[d])}if(e===!0){let d=Math.acos(Xt(r[0].dot(r[t]),-1,1));d/=t,i[0].dot(o.crossVectors(r[0],r[t]))>0&&(d=-d);for(let g=1;g<=t;g++)r[g].applyMatrix4(l.makeRotationAxis(i[g],d*g)),a[g].crossVectors(i[g],r[g])}return{tangents:i,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}toJSON(){let t={metadata:{version:4.6,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}},ur=class extends mn{constructor(t=0,e=0,n=1,i=1,r=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=n,this.yRadius=i,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(t,e=new vt){let n=e,i=Math.PI*2,r=this.aEndAngle-this.aStartAngle,a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=i;for(;r>i;)r-=i;r<Number.EPSILON&&(a?r=0:r=i),this.aClockwise===!0&&!a&&(r===i?r=-i:r=r-i);let o=this.aStartAngle+t*r,l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),f=l-this.aX,d=c-this.aY;l=f*h-d*u+this.aX,c=f*u+d*h+this.aY}return n.set(l,c)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){let t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}},_a=class extends ur{constructor(t,e,n,i,r,a){super(t,e,n,n,i,r,a),this.isArcCurve=!0,this.type="ArcCurve"}};function uc(){let s=0,t=0,e=0,n=0;function i(r,a,o,l){s=r,t=o,e=-3*r+3*a-2*o-l,n=2*r-2*a+o+l}return{initCatmullRom:function(r,a,o,l,c){i(a,o,c*(o-r),c*(l-a))},initNonuniformCatmullRom:function(r,a,o,l,c,h,u){let f=(a-r)/c-(o-r)/(c+h)+(o-a)/h,d=(o-a)/h-(l-a)/(h+u)+(l-o)/u;f*=h,d*=h,i(a,o,f,d)},calc:function(r){let a=r*r,o=a*r;return s+t*r+e*a+n*o}}}var ra=new D,Ll=new uc,Dl=new uc,Ul=new uc,ki=class extends mn{constructor(t=[],e=!1,n="centripetal",i=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=i}getPoint(t,e=new D){let n=e,i=this.points,r=i.length,a=(r-(this.closed?0:1))*t,o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:l===0&&o===r-1&&(o=r-2,l=1);let c,h;this.closed||o>0?c=i[(o-1)%r]:(ra.subVectors(i[0],i[1]).add(i[0]),c=ra);let u=i[o%r],f=i[(o+1)%r];if(this.closed||o+2<r?h=i[(o+2)%r]:(ra.subVectors(i[r-1],i[r-2]).add(i[r-1]),h=ra),this.curveType==="centripetal"||this.curveType==="chordal"){let d=this.curveType==="chordal"?.5:.25,g=Math.pow(c.distanceToSquared(u),d),v=Math.pow(u.distanceToSquared(f),d),m=Math.pow(f.distanceToSquared(h),d);v<1e-4&&(v=1),g<1e-4&&(g=v),m<1e-4&&(m=v),Ll.initNonuniformCatmullRom(c.x,u.x,f.x,h.x,g,v,m),Dl.initNonuniformCatmullRom(c.y,u.y,f.y,h.y,g,v,m),Ul.initNonuniformCatmullRom(c.z,u.z,f.z,h.z,g,v,m)}else this.curveType==="catmullrom"&&(Ll.initCatmullRom(c.x,u.x,f.x,h.x,this.tension),Dl.initCatmullRom(c.y,u.y,f.y,h.y,this.tension),Ul.initCatmullRom(c.z,u.z,f.z,h.z,this.tension));return n.set(Ll.calc(l),Dl.calc(l),Ul.calc(l)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let i=t.points[e];this.points.push(i.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let i=this.points[e];t.points.push(i.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let i=t.points[e];this.points.push(new D().fromArray(i))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}};function Mh(s,t,e,n,i){let r=(n-t)*.5,a=(i-e)*.5,o=s*s,l=s*o;return(2*e-2*n+r+a)*l+(-3*e+3*n-2*r-a)*o+r*s+e}function ef(s,t){let e=1-s;return e*e*t}function nf(s,t){return 2*(1-s)*s*t}function sf(s,t){return s*s*t}function Ws(s,t,e,n){return ef(s,t)+nf(s,e)+sf(s,n)}function rf(s,t){let e=1-s;return e*e*e*t}function af(s,t){let e=1-s;return 3*e*e*s*t}function of(s,t){return 3*(1-s)*s*s*t}function lf(s,t){return s*s*s*t}function qs(s,t,e,n,i){return rf(s,t)+af(s,e)+of(s,n)+lf(s,i)}var ya=class extends mn{constructor(t=new vt,e=new vt,n=new vt,i=new vt){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=n,this.v3=i}getPoint(t,e=new vt){let n=e,i=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(qs(t,i.x,r.x,a.x,o.x),qs(t,i.y,r.y,a.y,o.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},Ma=class extends mn{constructor(t=new D,e=new D,n=new D,i=new D){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=n,this.v3=i}getPoint(t,e=new D){let n=e,i=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(qs(t,i.x,r.x,a.x,o.x),qs(t,i.y,r.y,a.y,o.y),qs(t,i.z,r.z,a.z,o.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},ba=class extends mn{constructor(t=new vt,e=new vt){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new vt){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new vt){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Sa=class extends mn{constructor(t=new D,e=new D){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new D){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new D){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},wa=class extends mn{constructor(t=new vt,e=new vt,n=new vt){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new vt){let n=e,i=this.v0,r=this.v1,a=this.v2;return n.set(Ws(t,i.x,r.x,a.x),Ws(t,i.y,r.y,a.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},fr=class extends mn{constructor(t=new D,e=new D,n=new D){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new D){let n=e,i=this.v0,r=this.v1,a=this.v2;return n.set(Ws(t,i.x,r.x,a.x),Ws(t,i.y,r.y,a.y),Ws(t,i.z,r.z,a.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Ta=class extends mn{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new vt){let n=e,i=this.points,r=(i.length-1)*t,a=Math.floor(r),o=r-a,l=i[a===0?a:a-1],c=i[a],h=i[a>i.length-2?i.length-1:a+1],u=i[a>i.length-3?i.length-1:a+2];return n.set(Mh(o,l.x,c.x,h.x,u.x),Mh(o,l.y,c.y,h.y,u.y)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let i=t.points[e];this.points.push(i.clone())}return this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let i=this.points[e];t.points.push(i.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let i=t.points[e];this.points.push(new vt().fromArray(i))}return this}},cf=Object.freeze({__proto__:null,ArcCurve:_a,CatmullRomCurve3:ki,CubicBezierCurve:ya,CubicBezierCurve3:Ma,EllipseCurve:ur,LineCurve:ba,LineCurve3:Sa,QuadraticBezierCurve:wa,QuadraticBezierCurve3:fr,SplineCurve:Ta});var dr=class s extends Me{constructor(t=[new vt(0,-.5),new vt(.5,0),new vt(0,.5)],e=12,n=0,i=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:t,segments:e,phiStart:n,phiLength:i},e=Math.floor(e),i=Xt(i,0,Math.PI*2);let r=[],a=[],o=[],l=[],c=[],h=1/e,u=new D,f=new vt,d=new D,g=new D,v=new D,m=0,p=0;for(let y=0;y<=t.length-1;y++)switch(y){case 0:m=t[y+1].x-t[y].x,p=t[y+1].y-t[y].y,d.x=p*1,d.y=-m,d.z=p*0,v.copy(d),d.normalize(),l.push(d.x,d.y,d.z);break;case t.length-1:l.push(v.x,v.y,v.z);break;default:m=t[y+1].x-t[y].x,p=t[y+1].y-t[y].y,d.x=p*1,d.y=-m,d.z=p*0,g.copy(d),d.x+=v.x,d.y+=v.y,d.z+=v.z,d.normalize(),l.push(d.x,d.y,d.z),v.copy(g)}for(let y=0;y<=e;y++){let _=n+y*h*i,x=Math.sin(_),E=Math.cos(_);for(let w=0;w<=t.length-1;w++){u.x=t[w].x*x,u.y=t[w].y,u.z=t[w].x*E,a.push(u.x,u.y,u.z),f.x=y/e,f.y=w/(t.length-1),o.push(f.x,f.y);let A=l[3*w+0]*x,R=l[3*w+1],M=l[3*w+0]*E;c.push(A,R,M)}}for(let y=0;y<e;y++)for(let _=0;_<t.length-1;_++){let x=_+y*t.length,E=x,w=x+t.length,A=x+t.length+1,R=x+1;r.push(E,w,R),r.push(A,R,w)}this.setIndex(r),this.setAttribute("position",new Qt(a,3)),this.setAttribute("uv",new Qt(o,2)),this.setAttribute("normal",new Qt(c,3))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.points,t.segments,t.phiStart,t.phiLength)}};var pr=class s extends Me{constructor(t=1,e=32,n=0,i=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:n,thetaLength:i},e=Math.max(3,e);let r=[],a=[],o=[],l=[],c=new D,h=new vt;a.push(0,0,0),o.push(0,0,1),l.push(.5,.5);for(let u=0,f=3;u<=e;u++,f+=3){let d=n+u/e*i;c.x=t*Math.cos(d),c.y=t*Math.sin(d),a.push(c.x,c.y,c.z),o.push(0,0,1),h.x=(a[f]/t+1)/2,h.y=(a[f+1]/t+1)/2,l.push(h.x,h.y)}for(let u=1;u<=e;u++)r.push(u,u+1,0);this.setIndex(r),this.setAttribute("position",new Qt(a,3)),this.setAttribute("normal",new Qt(o,3)),this.setAttribute("uv",new Qt(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radius,t.segments,t.thetaStart,t.thetaLength)}},Oi=class s extends Me{constructor(t=1,e=1,n=1,i=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:i,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};let c=this;i=Math.floor(i),r=Math.floor(r);let h=[],u=[],f=[],d=[],g=0,v=[],m=n/2,p=0;y(),a===!1&&(t>0&&_(!0),e>0&&_(!1)),this.setIndex(h),this.setAttribute("position",new Qt(u,3)),this.setAttribute("normal",new Qt(f,3)),this.setAttribute("uv",new Qt(d,2));function y(){let x=new D,E=new D,w=0,A=(e-t)/n;for(let R=0;R<=r;R++){let M=[],b=R/r,I=b*(e-t)+t;for(let P=0;P<=i;P++){let L=P/i,N=L*l+o,z=Math.sin(N),F=Math.cos(N);E.x=I*z,E.y=-b*n+m,E.z=I*F,u.push(E.x,E.y,E.z),x.set(z,A,F).normalize(),f.push(x.x,x.y,x.z),d.push(L,1-b),M.push(g++)}v.push(M)}for(let R=0;R<i;R++)for(let M=0;M<r;M++){let b=v[M][R],I=v[M+1][R],P=v[M+1][R+1],L=v[M][R+1];(t>0||M!==0)&&(h.push(b,I,L),w+=3),(e>0||M!==r-1)&&(h.push(I,P,L),w+=3)}c.addGroup(p,w,0),p+=w}function _(x){let E=g,w=new vt,A=new D,R=0,M=x===!0?t:e,b=x===!0?1:-1;for(let P=1;P<=i;P++)u.push(0,m*b,0),f.push(0,b,0),d.push(.5,.5),g++;let I=g;for(let P=0;P<=i;P++){let N=P/i*l+o,z=Math.cos(N),F=Math.sin(N);A.x=M*F,A.y=m*b,A.z=M*z,u.push(A.x,A.y,A.z),f.push(0,b,0),w.x=z*.5+.5,w.y=F*.5*b+.5,d.push(w.x,w.y),g++}for(let P=0;P<i;P++){let L=E+P,N=I+P;x===!0?h.push(N,N+1,L):h.push(N+1,N,L),R+=3}c.addGroup(p,R,x===!0?1:2),p+=R}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},Bi=class s extends Oi{constructor(t=1,e=1,n=32,i=1,r=!1,a=0,o=Math.PI*2){super(0,t,e,n,i,r,a,o),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:n,heightSegments:i,openEnded:r,thetaStart:a,thetaLength:o}}static fromJSON(t){return new s(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}};var Jn=class s extends Me{constructor(t=1,e=1,n=1,i=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:i};let r=t/2,a=e/2,o=Math.floor(n),l=Math.floor(i),c=o+1,h=l+1,u=t/o,f=e/l,d=[],g=[],v=[],m=[];for(let p=0;p<h;p++){let y=p*f-a;for(let _=0;_<c;_++){let x=_*u-r;g.push(x,-y,0),v.push(0,0,1),m.push(_/o),m.push(1-p/l)}}for(let p=0;p<l;p++)for(let y=0;y<o;y++){let _=y+c*p,x=y+c*(p+1),E=y+1+c*(p+1),w=y+1+c*p;d.push(_,x,w),d.push(x,E,w)}this.setIndex(d),this.setAttribute("position",new Qt(g,3)),this.setAttribute("normal",new Qt(v,3)),this.setAttribute("uv",new Qt(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.width,t.height,t.widthSegments,t.heightSegments)}};var Qn=class s extends Me{constructor(t=1,e=32,n=16,i=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:i,phiLength:r,thetaStart:a,thetaLength:o},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));let l=Math.min(a+o,Math.PI),c=0,h=[],u=new D,f=new D,d=[],g=[],v=[],m=[];for(let p=0;p<=n;p++){let y=[],_=p/n,x=0;p===0&&a===0?x=.5/e:p===n&&l===Math.PI&&(x=-.5/e);for(let E=0;E<=e;E++){let w=E/e;u.x=-t*Math.cos(i+w*r)*Math.sin(a+_*o),u.y=t*Math.cos(a+_*o),u.z=t*Math.sin(i+w*r)*Math.sin(a+_*o),g.push(u.x,u.y,u.z),f.copy(u).normalize(),v.push(f.x,f.y,f.z),m.push(w+x,1-_),y.push(c++)}h.push(y)}for(let p=0;p<n;p++)for(let y=0;y<e;y++){let _=h[p][y+1],x=h[p][y],E=h[p+1][y],w=h[p+1][y+1];(p!==0||a>0)&&d.push(_,x,w),(p!==n-1||l<Math.PI)&&d.push(x,E,w)}this.setIndex(d),this.setAttribute("position",new Qt(g,3)),this.setAttribute("normal",new Qt(v,3)),this.setAttribute("uv",new Qt(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};var Fi=class s extends Me{constructor(t=1,e=.4,n=12,i=48,r=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:n,tubularSegments:i,arc:r},n=Math.floor(n),i=Math.floor(i);let a=[],o=[],l=[],c=[],h=new D,u=new D,f=new D;for(let d=0;d<=n;d++)for(let g=0;g<=i;g++){let v=g/i*r,m=d/n*Math.PI*2;u.x=(t+e*Math.cos(m))*Math.cos(v),u.y=(t+e*Math.cos(m))*Math.sin(v),u.z=e*Math.sin(m),o.push(u.x,u.y,u.z),h.x=t*Math.cos(v),h.y=t*Math.sin(v),f.subVectors(u,h).normalize(),l.push(f.x,f.y,f.z),c.push(g/i),c.push(d/n)}for(let d=1;d<=n;d++)for(let g=1;g<=i;g++){let v=(i+1)*d+g-1,m=(i+1)*(d-1)+g-1,p=(i+1)*(d-1)+g,y=(i+1)*d+g;a.push(v,m,y),a.push(m,p,y)}this.setIndex(a),this.setAttribute("position",new Qt(o,3)),this.setAttribute("normal",new Qt(l,3)),this.setAttribute("uv",new Qt(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc)}};var Ms=class s extends Me{constructor(t=new fr(new D(-1,-1,0),new D(-1,1,0),new D(1,1,0)),e=64,n=1,i=8,r=!1){super(),this.type="TubeGeometry",this.parameters={path:t,tubularSegments:e,radius:n,radialSegments:i,closed:r};let a=t.computeFrenetFrames(e,r);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;let o=new D,l=new D,c=new vt,h=new D,u=[],f=[],d=[],g=[];v(),this.setIndex(g),this.setAttribute("position",new Qt(u,3)),this.setAttribute("normal",new Qt(f,3)),this.setAttribute("uv",new Qt(d,2));function v(){for(let _=0;_<e;_++)m(_);m(r===!1?e:0),y(),p()}function m(_){h=t.getPointAt(_/e,h);let x=a.normals[_],E=a.binormals[_];for(let w=0;w<=i;w++){let A=w/i*Math.PI*2,R=Math.sin(A),M=-Math.cos(A);l.x=M*x.x+R*E.x,l.y=M*x.y+R*E.y,l.z=M*x.z+R*E.z,l.normalize(),f.push(l.x,l.y,l.z),o.x=h.x+n*l.x,o.y=h.y+n*l.y,o.z=h.z+n*l.z,u.push(o.x,o.y,o.z)}}function p(){for(let _=1;_<=e;_++)for(let x=1;x<=i;x++){let E=(i+1)*(_-1)+(x-1),w=(i+1)*_+(x-1),A=(i+1)*_+x,R=(i+1)*(_-1)+x;g.push(E,w,R),g.push(w,A,R)}}function y(){for(let _=0;_<=e;_++)for(let x=0;x<=i;x++)c.x=_/e,c.y=x/i,d.push(c.x,c.y)}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON();return t.path=this.parameters.path.toJSON(),t}static fromJSON(t){return new s(new cf[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}};var Ea=class extends di{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Qh,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},Aa=class extends di{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}};function aa(s,t,e){return!s||!e&&s.constructor===t?s:typeof t.BYTES_PER_ELEMENT=="number"?new t(s):Array.prototype.slice.call(s)}function hf(s){return ArrayBuffer.isView(s)&&!(s instanceof DataView)}var zi=class{constructor(t,e,n,i){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=i!==void 0?i:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,i=e[n],r=e[n-1];n:{t:{let a;e:{i:if(!(t<i)){for(let o=n+2;;){if(i===void 0){if(t<r)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=i,i=e[++n],t<i)break t}a=e.length;break e}if(!(t>=r)){let o=e[1];t<o&&(n=2,r=o);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(i=r,r=e[--n-1],t>=r)break t}a=n,n=0;break e}break n}for(;n<a;){let o=n+a>>>1;t<e[o]?a=o:n=o+1}if(i=e[n],r=e[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,i)}return this.interpolate_(n,r,t,i)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,i=this.valueSize,r=t*i;for(let a=0;a!==i;++a)e[a]=n[r+a];return e}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},Ra=class extends zi{constructor(t,e,n,i){super(t,e,n,i),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Ol,endingEnd:Ol}}intervalChanged_(t,e,n){let i=this.parameterPositions,r=t-2,a=t+1,o=i[r],l=i[a];if(o===void 0)switch(this.getSettings_().endingStart){case Bl:r=t,o=2*e-n;break;case Fl:r=i.length-2,o=e+i[r]-i[r+1];break;default:r=t,o=n}if(l===void 0)switch(this.getSettings_().endingEnd){case Bl:a=t,l=2*n-e;break;case Fl:a=1,l=n+i[1]-i[0];break;default:a=t-1,l=e}let c=(n-e)*.5,h=this.valueSize;this._weightPrev=c/(e-o),this._weightNext=c/(l-n),this._offsetPrev=r*h,this._offsetNext=a*h}interpolate_(t,e,n,i){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=this._offsetPrev,u=this._offsetNext,f=this._weightPrev,d=this._weightNext,g=(n-e)/(i-e),v=g*g,m=v*g,p=-f*m+2*f*v-f*g,y=(1+f)*m+(-1.5-2*f)*v+(-.5+f)*g+1,_=(-1-d)*m+(1.5+d)*v+.5*g,x=d*m-d*v;for(let E=0;E!==o;++E)r[E]=p*a[h+E]+y*a[c+E]+_*a[l+E]+x*a[u+E];return r}},Ca=class extends zi{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t,e,n,i){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=(n-e)/(i-e),u=1-h;for(let f=0;f!==o;++f)r[f]=a[c+f]*u+a[l+f]*h;return r}},Pa=class extends zi{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t){return this.copySampleValue_(t-1)}},gn=class{constructor(t,e,n,i){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=aa(e,this.TimeBufferType),this.values=aa(n,this.ValueBufferType),this.setInterpolation(i||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:aa(t.times,Array),values:aa(t.values,Array)};let i=t.getInterpolation();i!==t.DefaultInterpolation&&(n.interpolation=i)}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new Pa(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new Ca(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new Ra(this.times,this.values,this.getValueSize(),t)}setInterpolation(t){let e;switch(t){case Xs:e=this.InterpolantFactoryMethodDiscrete;break;case ua:e=this.InterpolantFactoryMethodLinear;break;case oa:e=this.InterpolantFactoryMethodSmooth;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Xs;case this.InterpolantFactoryMethodLinear:return ua;case this.InterpolantFactoryMethodSmooth:return oa}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,i=e.length;n!==i;++n)e[n]+=t}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,i=e.length;n!==i;++n)e[n]*=t}return this}trim(t,e){let n=this.times,i=n.length,r=0,a=i-1;for(;r!==i&&n[r]<t;)++r;for(;a!==-1&&n[a]>e;)--a;if(++a,r!==0||a!==i){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,i=this.values,r=n.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),t=!1);let a=null;for(let o=0;o!==r;o++){let l=n[o];if(typeof l=="number"&&isNaN(l)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,o,l),t=!1;break}if(a!==null&&a>l){console.error("THREE.KeyframeTrack: Out of order keys.",this,o,l,a),t=!1;break}a=l}if(i!==void 0&&hf(i))for(let o=0,l=i.length;o!==l;++o){let c=i[o];if(isNaN(c)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,o,c),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),i=this.getInterpolation()===oa,r=t.length-1,a=1;for(let o=1;o<r;++o){let l=!1,c=t[o],h=t[o+1];if(c!==h&&(o!==1||c!==t[0]))if(i)l=!0;else{let u=o*n,f=u-n,d=u+n;for(let g=0;g!==n;++g){let v=e[u+g];if(v!==e[f+g]||v!==e[d+g]){l=!0;break}}}if(l){if(o!==a){t[a]=t[o];let u=o*n,f=a*n;for(let d=0;d!==n;++d)e[f+d]=e[u+d]}++a}}if(r>0){t[a]=t[r];for(let o=r*n,l=a*n,c=0;c!==n;++c)e[l+c]=e[o+c];++a}return a!==t.length?(this.times=t.slice(0,a),this.values=e.slice(0,a*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,i=new n(this.name,t,e);return i.createInterpolant=this.createInterpolant,i}};gn.prototype.TimeBufferType=Float32Array;gn.prototype.ValueBufferType=Float32Array;gn.prototype.DefaultInterpolation=ua;var gi=class extends gn{constructor(t,e,n){super(t,e,n)}};gi.prototype.ValueTypeName="bool";gi.prototype.ValueBufferType=Array;gi.prototype.DefaultInterpolation=Xs;gi.prototype.InterpolantFactoryMethodLinear=void 0;gi.prototype.InterpolantFactoryMethodSmooth=void 0;var Ia=class extends gn{};Ia.prototype.ValueTypeName="color";var La=class extends gn{};La.prototype.ValueTypeName="number";var Da=class extends zi{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t,e,n,i){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(n-e)/(i-e),c=t*o;for(let h=c+o;c!==h;c+=4)Tn.slerpFlat(r,0,a,c-o,a,c,l);return r}},mr=class extends gn{InterpolantFactoryMethodLinear(t){return new Da(this.times,this.values,this.getValueSize(),t)}};mr.prototype.ValueTypeName="quaternion";mr.prototype.InterpolantFactoryMethodSmooth=void 0;var vi=class extends gn{constructor(t,e,n){super(t,e,n)}};vi.prototype.ValueTypeName="string";vi.prototype.ValueBufferType=Array;vi.prototype.DefaultInterpolation=Xs;vi.prototype.InterpolantFactoryMethodLinear=void 0;vi.prototype.InterpolantFactoryMethodSmooth=void 0;var Ua=class extends gn{};Ua.prototype.ValueTypeName="vector";var Na=class{constructor(t,e,n){let i=this,r=!1,a=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this.itemStart=function(h){o++,r===!1&&i.onStart!==void 0&&i.onStart(h,a,o),r=!0},this.itemEnd=function(h){a++,i.onProgress!==void 0&&i.onProgress(h,a,o),a===o&&(r=!1,i.onLoad!==void 0&&i.onLoad())},this.itemError=function(h){i.onError!==void 0&&i.onError(h)},this.resolveURL=function(h){return l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,u){return c.push(h,u),this},this.removeHandler=function(h){let u=c.indexOf(h);return u!==-1&&c.splice(u,2),this},this.getHandler=function(h){for(let u=0,f=c.length;u<f;u+=2){let d=c[u],g=c[u+1];if(d.global&&(d.lastIndex=0),d.test(h))return g}return null}}},p0=new Na,ka=class{constructor(t){this.manager=t!==void 0?t:p0,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(t,e){let n=this;return new Promise(function(i,r){n.load(t,i,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}};ka.DEFAULT_MATERIAL_NAME="__DEFAULT";var Oa=class extends ke{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new Pt(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0&&(e.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(e.object.distance=this.distance),this.angle!==void 0&&(e.object.angle=this.angle),this.decay!==void 0&&(e.object.decay=this.decay),this.penumbra!==void 0&&(e.object.penumbra=this.penumbra),this.shadow!==void 0&&(e.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(e.object.target=this.target.uuid),e}};var Nl=new Ot,bh=new D,Sh=new D,Gl=class{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new vt(512,512),this.map=null,this.mapPass=null,this.matrix=new Ot,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new ys,this._frameExtents=new vt(1,1),this._viewportCount=1,this._viewports=[new re(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera,n=this.matrix;bh.setFromMatrixPosition(t.matrixWorld),e.position.copy(bh),Sh.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(Sh),e.updateMatrixWorld(),Nl.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Nl),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(Nl)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return this.intensity!==1&&(t.intensity=this.intensity),this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}};var Hi=class extends nr{constructor(t=-1,e=1,n=1,i=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=i,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,i,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,i=(this.top+this.bottom)/2,r=n-t,a=n+t,o=i+e,l=i-e;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},Wl=class extends Gl{constructor(){super(new Hi(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},gr=class extends Oa{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(ke.DEFAULT_UP),this.updateMatrix(),this.target=new ke,this.shadow=new Wl}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}};var vr=class extends Me{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type="InstancedBufferGeometry",this.instanceCount=1/0}copy(t){return super.copy(t),this.instanceCount=t.instanceCount,this}toJSON(){let t=super.toJSON();return t.instanceCount=this.instanceCount,t.isInstancedBufferGeometry=!0,t}};var Ba=class extends We{constructor(t=[]){super(),this.isArrayCamera=!0,this.cameras=t}};var fc="\\[\\]\\.:\\/",uf=new RegExp("["+fc+"]","g"),dc="[^"+fc+"]",ff="[^"+fc.replace("\\.","")+"]",df=/((?:WC+[\/:])*)/.source.replace("WC",dc),pf=/(WCOD+)?/.source.replace("WCOD",ff),mf=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",dc),gf=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",dc),vf=new RegExp("^"+df+pf+mf+gf+"$"),xf=["material","materials","bones","map"],ql=class{constructor(t,e,n){let i=n||ge.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,i)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,i=this._bindings[n];i!==void 0&&i.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let i=this._targetGroup.nCachedObjects_,r=n.length;i!==r;++i)n[i].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},ge=class s{constructor(t,e,n){this.path=e,this.parsedPath=n||s.parseTrackName(e),this.node=s.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new s.Composite(t,e,n):new s(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(uf,"")}static parseTrackName(t){let e=vf.exec(t);if(e===null)throw new Error("PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},i=n.nodeName&&n.nodeName.lastIndexOf(".");if(i!==void 0&&i!==-1){let r=n.nodeName.substring(i+1);xf.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,i),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===e||o.uuid===e)return o;let l=n(o.children);if(l)return l}return null},i=n(t.children);if(i)return i}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)t[e++]=n[i]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,i=e.propertyName,r=e.propertyIndex;if(t||(t=s.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let c=e.objectIndex;switch(n){case"materials":if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===c){c=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(c!==void 0){if(t[c]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[c]}}let a=t[i];if(a===void 0){let c=e.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+c+"."+i+" but it wasn't found.",t);return}let o=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?o=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(i==="morphTargetInfluences"){if(!t.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=i;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};ge.Composite=ql;ge.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};ge.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};ge.prototype.GetterByBindingType=[ge.prototype._getValue_direct,ge.prototype._getValue_array,ge.prototype._getValue_arrayElement,ge.prototype._getValue_toArray];ge.prototype.SetterByBindingTypeAndVersioning=[[ge.prototype._setValue_direct,ge.prototype._setValue_direct_setNeedsUpdate,ge.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[ge.prototype._setValue_array,ge.prototype._setValue_array_setNeedsUpdate,ge.prototype._setValue_array_setMatrixWorldNeedsUpdate],[ge.prototype._setValue_arrayElement,ge.prototype._setValue_arrayElement_setNeedsUpdate,ge.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[ge.prototype._setValue_fromArray,ge.prototype._setValue_fromArray_setNeedsUpdate,ge.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var wg=new Float32Array(1);function pc(s,t,e,n){let i=_f(n);switch(e){case ec:return s*t;case ic:return s*t;case sc:return s*t*2;case eo:return s*t/i.components*i.byteLength;case no:return s*t/i.components*i.byteLength;case rc:return s*t*2/i.components*i.byteLength;case io:return s*t*2/i.components*i.byteLength;case nc:return s*t*3/i.components*i.byteLength;case rn:return s*t*4/i.components*i.byteLength;case so:return s*t*4/i.components*i.byteLength;case Mr:case br:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case Sr:case wr:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case ao:case lo:return Math.max(s,16)*Math.max(t,8)/4;case ro:case oo:return Math.max(s,8)*Math.max(t,8)/2;case co:case ho:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case uo:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case fo:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case po:return Math.floor((s+4)/5)*Math.floor((t+3)/4)*16;case mo:return Math.floor((s+4)/5)*Math.floor((t+4)/5)*16;case go:return Math.floor((s+5)/6)*Math.floor((t+4)/5)*16;case vo:return Math.floor((s+5)/6)*Math.floor((t+5)/6)*16;case xo:return Math.floor((s+7)/8)*Math.floor((t+4)/5)*16;case _o:return Math.floor((s+7)/8)*Math.floor((t+5)/6)*16;case yo:return Math.floor((s+7)/8)*Math.floor((t+7)/8)*16;case Mo:return Math.floor((s+9)/10)*Math.floor((t+4)/5)*16;case bo:return Math.floor((s+9)/10)*Math.floor((t+5)/6)*16;case So:return Math.floor((s+9)/10)*Math.floor((t+7)/8)*16;case wo:return Math.floor((s+9)/10)*Math.floor((t+9)/10)*16;case To:return Math.floor((s+11)/12)*Math.floor((t+9)/10)*16;case Eo:return Math.floor((s+11)/12)*Math.floor((t+11)/12)*16;case Tr:case Ao:case Ro:return Math.ceil(s/4)*Math.ceil(t/4)*16;case ac:case Co:return Math.ceil(s/4)*Math.ceil(t/4)*8;case Po:case Io:return Math.ceil(s/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function _f(s){switch(s){case Nn:case Ql:return{byteLength:1,components:1};case Ss:case jl:case _i:return{byteLength:2,components:1};case ja:case to:return{byteLength:2,components:4};case xi:case Qa:case vn:return{byteLength:4,components:1};case tc:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${s}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Fa}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Fa);function B0(){let s=null,t=!1,e=null,n=null;function i(r,a){e(r,a),n=s.requestAnimationFrame(i)}return{start:function(){t!==!0&&e!==null&&(n=s.requestAnimationFrame(i),t=!0)},stop:function(){s.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){s=r}}}function yf(s){let t=new WeakMap;function e(o,l){let c=o.array,h=o.usage,u=c.byteLength,f=s.createBuffer();s.bindBuffer(l,f),s.bufferData(l,c,h),o.onUploadCallback();let d;if(c instanceof Float32Array)d=s.FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?d=s.HALF_FLOAT:d=s.UNSIGNED_SHORT;else if(c instanceof Int16Array)d=s.SHORT;else if(c instanceof Uint32Array)d=s.UNSIGNED_INT;else if(c instanceof Int32Array)d=s.INT;else if(c instanceof Int8Array)d=s.BYTE;else if(c instanceof Uint8Array)d=s.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)d=s.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:f,type:d,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:u}}function n(o,l,c){let h=l.array,u=l.updateRanges;if(s.bindBuffer(c,o),u.length===0)s.bufferSubData(c,0,h);else{u.sort((d,g)=>d.start-g.start);let f=0;for(let d=1;d<u.length;d++){let g=u[f],v=u[d];v.start<=g.start+g.count+1?g.count=Math.max(g.count,v.start+v.count-g.start):(++f,u[f]=v)}u.length=f+1;for(let d=0,g=u.length;d<g;d++){let v=u[d];s.bufferSubData(c,v.start*h.BYTES_PER_ELEMENT,h,v.start,v.count)}l.clearUpdateRanges()}l.onUploadCallback()}function i(o){return o.isInterleavedBufferAttribute&&(o=o.data),t.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);let l=t.get(o);l&&(s.deleteBuffer(l.buffer),t.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let h=t.get(o);(!h||h.version<o.version)&&t.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let c=t.get(o);if(c===void 0)t.set(o,e(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,o,l),c.version=o.version}}return{get:i,remove:r,update:a}}var Mf=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,bf=`#ifdef USE_ALPHAHASH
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
#endif`,Sf=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,wf=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Tf=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Ef=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Af=`#ifdef USE_AOMAP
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
#endif`,Rf=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Cf=`#ifdef USE_BATCHING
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
#endif`,Pf=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,If=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Lf=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Df=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Uf=`#ifdef USE_IRIDESCENCE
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
#endif`,Nf=`#ifdef USE_BUMPMAP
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
#endif`,kf=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Of=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Bf=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Ff=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,zf=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Hf=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Vf=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Gf=`#if defined( USE_COLOR_ALPHA )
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
#endif`,Wf=`#define PI 3.141592653589793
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
} // validated`,qf=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,Xf=`vec3 transformedNormal = objectNormal;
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
#endif`,Yf=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,$f=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Kf=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Zf=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Jf="gl_FragColor = linearToOutputTexel( gl_FragColor );",Qf=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,jf=`#ifdef USE_ENVMAP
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
#endif`,td=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,ed=`#ifdef USE_ENVMAP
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
#endif`,nd=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,id=`#ifdef USE_ENVMAP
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
#endif`,sd=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,rd=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,ad=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,od=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,ld=`#ifdef USE_GRADIENTMAP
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
}`,cd=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,hd=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,ud=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,fd=`uniform bool receiveShadow;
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
#endif`,dd=`#ifdef USE_ENVMAP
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
#endif`,pd=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,md=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,gd=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,vd=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,xd=`PhysicalMaterial material;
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
#endif`,_d=`struct PhysicalMaterial {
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
}`,yd=`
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
#endif`,Md=`#if defined( RE_IndirectDiffuse )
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
#endif`,bd=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Sd=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,wd=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Td=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Ed=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Ad=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Rd=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Cd=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,Pd=`#if defined( USE_POINTS_UV )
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
#endif`,Id=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Ld=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Dd=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Ud=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Nd=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,kd=`#ifdef USE_MORPHTARGETS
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
#endif`,Od=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Bd=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,Fd=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,zd=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Hd=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Vd=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Gd=`#ifdef USE_NORMALMAP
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
#endif`,Wd=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,qd=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Xd=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Yd=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,$d=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Kd=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,Zd=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Jd=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Qd=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,jd=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,tp=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,ep=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,np=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,ip=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,sp=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,rp=`float getShadowMask() {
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
}`,ap=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,op=`#ifdef USE_SKINNING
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
#endif`,lp=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,cp=`#ifdef USE_SKINNING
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
#endif`,hp=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,up=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,fp=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,dp=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,pp=`#ifdef USE_TRANSMISSION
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
#endif`,mp=`#ifdef USE_TRANSMISSION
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
#endif`,gp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,vp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,xp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,_p=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,yp=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Mp=`uniform sampler2D t2D;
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
}`,bp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Sp=`#ifdef ENVMAP_TYPE_CUBE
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
}`,wp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Tp=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Ep=`#include <common>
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
}`,Ap=`#if DEPTH_PACKING == 3200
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
}`,Rp=`#define DISTANCE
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
}`,Cp=`#define DISTANCE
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
}`,Pp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Ip=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Lp=`uniform float scale;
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
}`,Dp=`uniform vec3 diffuse;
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
}`,Up=`#include <common>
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
}`,Np=`uniform vec3 diffuse;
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
}`,kp=`#define LAMBERT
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
}`,Op=`#define LAMBERT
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
}`,Bp=`#define MATCAP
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
}`,Fp=`#define MATCAP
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
}`,zp=`#define NORMAL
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
}`,Hp=`#define NORMAL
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
}`,Vp=`#define PHONG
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
}`,Gp=`#define PHONG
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
}`,Wp=`#define STANDARD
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
}`,qp=`#define STANDARD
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
}`,Xp=`#define TOON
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
}`,Yp=`#define TOON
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
}`,$p=`uniform float size;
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
}`,Kp=`uniform vec3 diffuse;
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
}`,Zp=`#include <common>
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
}`,Jp=`uniform vec3 color;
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
}`,Qp=`uniform float rotation;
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
}`,jp=`uniform vec3 diffuse;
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
}`,Vt={alphahash_fragment:Mf,alphahash_pars_fragment:bf,alphamap_fragment:Sf,alphamap_pars_fragment:wf,alphatest_fragment:Tf,alphatest_pars_fragment:Ef,aomap_fragment:Af,aomap_pars_fragment:Rf,batching_pars_vertex:Cf,batching_vertex:Pf,begin_vertex:If,beginnormal_vertex:Lf,bsdfs:Df,iridescence_fragment:Uf,bumpmap_pars_fragment:Nf,clipping_planes_fragment:kf,clipping_planes_pars_fragment:Of,clipping_planes_pars_vertex:Bf,clipping_planes_vertex:Ff,color_fragment:zf,color_pars_fragment:Hf,color_pars_vertex:Vf,color_vertex:Gf,common:Wf,cube_uv_reflection_fragment:qf,defaultnormal_vertex:Xf,displacementmap_pars_vertex:Yf,displacementmap_vertex:$f,emissivemap_fragment:Kf,emissivemap_pars_fragment:Zf,colorspace_fragment:Jf,colorspace_pars_fragment:Qf,envmap_fragment:jf,envmap_common_pars_fragment:td,envmap_pars_fragment:ed,envmap_pars_vertex:nd,envmap_physical_pars_fragment:dd,envmap_vertex:id,fog_vertex:sd,fog_pars_vertex:rd,fog_fragment:ad,fog_pars_fragment:od,gradientmap_pars_fragment:ld,lightmap_pars_fragment:cd,lights_lambert_fragment:hd,lights_lambert_pars_fragment:ud,lights_pars_begin:fd,lights_toon_fragment:pd,lights_toon_pars_fragment:md,lights_phong_fragment:gd,lights_phong_pars_fragment:vd,lights_physical_fragment:xd,lights_physical_pars_fragment:_d,lights_fragment_begin:yd,lights_fragment_maps:Md,lights_fragment_end:bd,logdepthbuf_fragment:Sd,logdepthbuf_pars_fragment:wd,logdepthbuf_pars_vertex:Td,logdepthbuf_vertex:Ed,map_fragment:Ad,map_pars_fragment:Rd,map_particle_fragment:Cd,map_particle_pars_fragment:Pd,metalnessmap_fragment:Id,metalnessmap_pars_fragment:Ld,morphinstance_vertex:Dd,morphcolor_vertex:Ud,morphnormal_vertex:Nd,morphtarget_pars_vertex:kd,morphtarget_vertex:Od,normal_fragment_begin:Bd,normal_fragment_maps:Fd,normal_pars_fragment:zd,normal_pars_vertex:Hd,normal_vertex:Vd,normalmap_pars_fragment:Gd,clearcoat_normal_fragment_begin:Wd,clearcoat_normal_fragment_maps:qd,clearcoat_pars_fragment:Xd,iridescence_pars_fragment:Yd,opaque_fragment:$d,packing:Kd,premultiplied_alpha_fragment:Zd,project_vertex:Jd,dithering_fragment:Qd,dithering_pars_fragment:jd,roughnessmap_fragment:tp,roughnessmap_pars_fragment:ep,shadowmap_pars_fragment:np,shadowmap_pars_vertex:ip,shadowmap_vertex:sp,shadowmask_pars_fragment:rp,skinbase_vertex:ap,skinning_pars_vertex:op,skinning_vertex:lp,skinnormal_vertex:cp,specularmap_fragment:hp,specularmap_pars_fragment:up,tonemapping_fragment:fp,tonemapping_pars_fragment:dp,transmission_fragment:pp,transmission_pars_fragment:mp,uv_pars_fragment:gp,uv_pars_vertex:vp,uv_vertex:xp,worldpos_vertex:_p,background_vert:yp,background_frag:Mp,backgroundCube_vert:bp,backgroundCube_frag:Sp,cube_vert:wp,cube_frag:Tp,depth_vert:Ep,depth_frag:Ap,distanceRGBA_vert:Rp,distanceRGBA_frag:Cp,equirect_vert:Pp,equirect_frag:Ip,linedashed_vert:Lp,linedashed_frag:Dp,meshbasic_vert:Up,meshbasic_frag:Np,meshlambert_vert:kp,meshlambert_frag:Op,meshmatcap_vert:Bp,meshmatcap_frag:Fp,meshnormal_vert:zp,meshnormal_frag:Hp,meshphong_vert:Vp,meshphong_frag:Gp,meshphysical_vert:Wp,meshphysical_frag:qp,meshtoon_vert:Xp,meshtoon_frag:Yp,points_vert:$p,points_frag:Kp,shadow_vert:Zp,shadow_frag:Jp,sprite_vert:Qp,sprite_frag:jp},it={common:{diffuse:{value:new Pt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Lt},alphaMap:{value:null},alphaMapTransform:{value:new Lt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Lt}},envmap:{envMap:{value:null},envMapRotation:{value:new Lt},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Lt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Lt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Lt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Lt},normalScale:{value:new vt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Lt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Lt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Lt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Lt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Pt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Pt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Lt},alphaTest:{value:0},uvTransform:{value:new Lt}},sprite:{diffuse:{value:new Pt(16777215)},opacity:{value:1},center:{value:new vt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Lt},alphaMap:{value:null},alphaMapTransform:{value:new Lt},alphaTest:{value:0}}},kn={basic:{uniforms:qe([it.common,it.specularmap,it.envmap,it.aomap,it.lightmap,it.fog]),vertexShader:Vt.meshbasic_vert,fragmentShader:Vt.meshbasic_frag},lambert:{uniforms:qe([it.common,it.specularmap,it.envmap,it.aomap,it.lightmap,it.emissivemap,it.bumpmap,it.normalmap,it.displacementmap,it.fog,it.lights,{emissive:{value:new Pt(0)}}]),vertexShader:Vt.meshlambert_vert,fragmentShader:Vt.meshlambert_frag},phong:{uniforms:qe([it.common,it.specularmap,it.envmap,it.aomap,it.lightmap,it.emissivemap,it.bumpmap,it.normalmap,it.displacementmap,it.fog,it.lights,{emissive:{value:new Pt(0)},specular:{value:new Pt(1118481)},shininess:{value:30}}]),vertexShader:Vt.meshphong_vert,fragmentShader:Vt.meshphong_frag},standard:{uniforms:qe([it.common,it.envmap,it.aomap,it.lightmap,it.emissivemap,it.bumpmap,it.normalmap,it.displacementmap,it.roughnessmap,it.metalnessmap,it.fog,it.lights,{emissive:{value:new Pt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Vt.meshphysical_vert,fragmentShader:Vt.meshphysical_frag},toon:{uniforms:qe([it.common,it.aomap,it.lightmap,it.emissivemap,it.bumpmap,it.normalmap,it.displacementmap,it.gradientmap,it.fog,it.lights,{emissive:{value:new Pt(0)}}]),vertexShader:Vt.meshtoon_vert,fragmentShader:Vt.meshtoon_frag},matcap:{uniforms:qe([it.common,it.bumpmap,it.normalmap,it.displacementmap,it.fog,{matcap:{value:null}}]),vertexShader:Vt.meshmatcap_vert,fragmentShader:Vt.meshmatcap_frag},points:{uniforms:qe([it.points,it.fog]),vertexShader:Vt.points_vert,fragmentShader:Vt.points_frag},dashed:{uniforms:qe([it.common,it.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Vt.linedashed_vert,fragmentShader:Vt.linedashed_frag},depth:{uniforms:qe([it.common,it.displacementmap]),vertexShader:Vt.depth_vert,fragmentShader:Vt.depth_frag},normal:{uniforms:qe([it.common,it.bumpmap,it.normalmap,it.displacementmap,{opacity:{value:1}}]),vertexShader:Vt.meshnormal_vert,fragmentShader:Vt.meshnormal_frag},sprite:{uniforms:qe([it.sprite,it.fog]),vertexShader:Vt.sprite_vert,fragmentShader:Vt.sprite_frag},background:{uniforms:{uvTransform:{value:new Lt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Vt.background_vert,fragmentShader:Vt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Lt}},vertexShader:Vt.backgroundCube_vert,fragmentShader:Vt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Vt.cube_vert,fragmentShader:Vt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Vt.equirect_vert,fragmentShader:Vt.equirect_frag},distanceRGBA:{uniforms:qe([it.common,it.displacementmap,{referencePosition:{value:new D},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Vt.distanceRGBA_vert,fragmentShader:Vt.distanceRGBA_frag},shadow:{uniforms:qe([it.lights,it.fog,{color:{value:new Pt(0)},opacity:{value:1}}]),vertexShader:Vt.shadow_vert,fragmentShader:Vt.shadow_frag}};kn.physical={uniforms:qe([kn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Lt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Lt},clearcoatNormalScale:{value:new vt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Lt},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Lt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Lt},sheen:{value:0},sheenColor:{value:new Pt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Lt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Lt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Lt},transmissionSamplerSize:{value:new vt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Lt},attenuationDistance:{value:0},attenuationColor:{value:new Pt(0)},specularColor:{value:new Pt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Lt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Lt},anisotropyVector:{value:new vt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Lt}}]),vertexShader:Vt.meshphysical_vert,fragmentShader:Vt.meshphysical_frag};var Lo={r:0,b:0,g:0},Zi=new pn,tm=new Ot;function em(s,t,e,n,i,r,a){let o=new Pt(0),l=r===!0?0:1,c,h,u=null,f=0,d=null;function g(_){let x=_.isScene===!0?_.background:null;return x&&x.isTexture&&(x=(_.backgroundBlurriness>0?e:t).get(x)),x}function v(_){let x=!1,E=g(_);E===null?p(o,l):E&&E.isColor&&(p(E,1),x=!0);let w=s.xr.getEnvironmentBlendMode();w==="additive"?n.buffers.color.setClear(0,0,0,1,a):w==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,a),(s.autoClear||x)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),s.clear(s.autoClearColor,s.autoClearDepth,s.autoClearStencil))}function m(_,x){let E=g(x);E&&(E.isCubeTexture||E.mapping===_r)?(h===void 0&&(h=new ue(new pi(1,1,1),new de({name:"BackgroundCubeMaterial",uniforms:$i(kn.backgroundCube.uniforms),vertexShader:kn.backgroundCube.vertexShader,fragmentShader:kn.backgroundCube.fragmentShader,side:Oe,depthTest:!1,depthWrite:!1,fog:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(w,A,R){this.matrixWorld.copyPosition(R.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(h)),Zi.copy(x.backgroundRotation),Zi.x*=-1,Zi.y*=-1,Zi.z*=-1,E.isCubeTexture&&E.isRenderTargetTexture===!1&&(Zi.y*=-1,Zi.z*=-1),h.material.uniforms.envMap.value=E,h.material.uniforms.flipEnvMap.value=E.isCubeTexture&&E.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=x.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=x.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(tm.makeRotationFromEuler(Zi)),h.material.toneMapped=ne.getTransfer(E.colorSpace)!==he,(u!==E||f!==E.version||d!==s.toneMapping)&&(h.material.needsUpdate=!0,u=E,f=E.version,d=s.toneMapping),h.layers.enableAll(),_.unshift(h,h.geometry,h.material,0,0,null)):E&&E.isTexture&&(c===void 0&&(c=new ue(new Jn(2,2),new de({name:"BackgroundMaterial",uniforms:$i(kn.background.uniforms),vertexShader:kn.background.vertexShader,fragmentShader:kn.background.fragmentShader,side:wn,depthTest:!1,depthWrite:!1,fog:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(c)),c.material.uniforms.t2D.value=E,c.material.uniforms.backgroundIntensity.value=x.backgroundIntensity,c.material.toneMapped=ne.getTransfer(E.colorSpace)!==he,E.matrixAutoUpdate===!0&&E.updateMatrix(),c.material.uniforms.uvTransform.value.copy(E.matrix),(u!==E||f!==E.version||d!==s.toneMapping)&&(c.material.needsUpdate=!0,u=E,f=E.version,d=s.toneMapping),c.layers.enableAll(),_.unshift(c,c.geometry,c.material,0,0,null))}function p(_,x){_.getRGB(Lo,hc(s)),n.buffers.color.setClear(Lo.r,Lo.g,Lo.b,x,a)}function y(){h!==void 0&&(h.geometry.dispose(),h.material.dispose()),c!==void 0&&(c.geometry.dispose(),c.material.dispose())}return{getClearColor:function(){return o},setClearColor:function(_,x=1){o.set(_),l=x,p(o,l)},getClearAlpha:function(){return l},setClearAlpha:function(_){l=_,p(o,l)},render:v,addToRenderList:m,dispose:y}}function nm(s,t){let e=s.getParameter(s.MAX_VERTEX_ATTRIBS),n={},i=f(null),r=i,a=!1;function o(b,I,P,L,N){let z=!1,F=u(L,P,I);r!==F&&(r=F,c(r.object)),z=d(b,L,P,N),z&&g(b,L,P,N),N!==null&&t.update(N,s.ELEMENT_ARRAY_BUFFER),(z||a)&&(a=!1,x(b,I,P,L),N!==null&&s.bindBuffer(s.ELEMENT_ARRAY_BUFFER,t.get(N).buffer))}function l(){return s.createVertexArray()}function c(b){return s.bindVertexArray(b)}function h(b){return s.deleteVertexArray(b)}function u(b,I,P){let L=P.wireframe===!0,N=n[b.id];N===void 0&&(N={},n[b.id]=N);let z=N[I.id];z===void 0&&(z={},N[I.id]=z);let F=z[L];return F===void 0&&(F=f(l()),z[L]=F),F}function f(b){let I=[],P=[],L=[];for(let N=0;N<e;N++)I[N]=0,P[N]=0,L[N]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:I,enabledAttributes:P,attributeDivisors:L,object:b,attributes:{},index:null}}function d(b,I,P,L){let N=r.attributes,z=I.attributes,F=0,q=P.getAttributes();for(let H in q)if(q[H].location>=0){let ot=N[H],nt=z[H];if(nt===void 0&&(H==="instanceMatrix"&&b.instanceMatrix&&(nt=b.instanceMatrix),H==="instanceColor"&&b.instanceColor&&(nt=b.instanceColor)),ot===void 0||ot.attribute!==nt||nt&&ot.data!==nt.data)return!0;F++}return r.attributesNum!==F||r.index!==L}function g(b,I,P,L){let N={},z=I.attributes,F=0,q=P.getAttributes();for(let H in q)if(q[H].location>=0){let ot=z[H];ot===void 0&&(H==="instanceMatrix"&&b.instanceMatrix&&(ot=b.instanceMatrix),H==="instanceColor"&&b.instanceColor&&(ot=b.instanceColor));let nt={};nt.attribute=ot,ot&&ot.data&&(nt.data=ot.data),N[H]=nt,F++}r.attributes=N,r.attributesNum=F,r.index=L}function v(){let b=r.newAttributes;for(let I=0,P=b.length;I<P;I++)b[I]=0}function m(b){p(b,0)}function p(b,I){let P=r.newAttributes,L=r.enabledAttributes,N=r.attributeDivisors;P[b]=1,L[b]===0&&(s.enableVertexAttribArray(b),L[b]=1),N[b]!==I&&(s.vertexAttribDivisor(b,I),N[b]=I)}function y(){let b=r.newAttributes,I=r.enabledAttributes;for(let P=0,L=I.length;P<L;P++)I[P]!==b[P]&&(s.disableVertexAttribArray(P),I[P]=0)}function _(b,I,P,L,N,z,F){F===!0?s.vertexAttribIPointer(b,I,P,N,z):s.vertexAttribPointer(b,I,P,L,N,z)}function x(b,I,P,L){v();let N=L.attributes,z=P.getAttributes(),F=I.defaultAttributeValues;for(let q in z){let H=z[q];if(H.location>=0){let Q=N[q];if(Q===void 0&&(q==="instanceMatrix"&&b.instanceMatrix&&(Q=b.instanceMatrix),q==="instanceColor"&&b.instanceColor&&(Q=b.instanceColor)),Q!==void 0){let ot=Q.normalized,nt=Q.itemSize,Dt=t.get(Q);if(Dt===void 0)continue;let qt=Dt.buffer,X=Dt.type,j=Dt.bytesPerElement,gt=X===s.INT||X===s.UNSIGNED_INT||Q.gpuType===Qa;if(Q.isInterleavedBufferAttribute){let st=Q.data,bt=st.stride,Ct=Q.offset;if(st.isInstancedInterleavedBuffer){for(let $t=0;$t<H.locationSize;$t++)p(H.location+$t,st.meshPerAttribute);b.isInstancedMesh!==!0&&L._maxInstanceCount===void 0&&(L._maxInstanceCount=st.meshPerAttribute*st.count)}else for(let $t=0;$t<H.locationSize;$t++)m(H.location+$t);s.bindBuffer(s.ARRAY_BUFFER,qt);for(let $t=0;$t<H.locationSize;$t++)_(H.location+$t,nt/H.locationSize,X,ot,bt*j,(Ct+nt/H.locationSize*$t)*j,gt)}else{if(Q.isInstancedBufferAttribute){for(let st=0;st<H.locationSize;st++)p(H.location+st,Q.meshPerAttribute);b.isInstancedMesh!==!0&&L._maxInstanceCount===void 0&&(L._maxInstanceCount=Q.meshPerAttribute*Q.count)}else for(let st=0;st<H.locationSize;st++)m(H.location+st);s.bindBuffer(s.ARRAY_BUFFER,qt);for(let st=0;st<H.locationSize;st++)_(H.location+st,nt/H.locationSize,X,ot,nt*j,nt/H.locationSize*st*j,gt)}}else if(F!==void 0){let ot=F[q];if(ot!==void 0)switch(ot.length){case 2:s.vertexAttrib2fv(H.location,ot);break;case 3:s.vertexAttrib3fv(H.location,ot);break;case 4:s.vertexAttrib4fv(H.location,ot);break;default:s.vertexAttrib1fv(H.location,ot)}}}}y()}function E(){R();for(let b in n){let I=n[b];for(let P in I){let L=I[P];for(let N in L)h(L[N].object),delete L[N];delete I[P]}delete n[b]}}function w(b){if(n[b.id]===void 0)return;let I=n[b.id];for(let P in I){let L=I[P];for(let N in L)h(L[N].object),delete L[N];delete I[P]}delete n[b.id]}function A(b){for(let I in n){let P=n[I];if(P[b.id]===void 0)continue;let L=P[b.id];for(let N in L)h(L[N].object),delete L[N];delete P[b.id]}}function R(){M(),a=!0,r!==i&&(r=i,c(r.object))}function M(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:o,reset:R,resetDefaultState:M,dispose:E,releaseStatesOfGeometry:w,releaseStatesOfProgram:A,initAttributes:v,enableAttribute:m,disableUnusedAttributes:y}}function im(s,t,e){let n;function i(c){n=c}function r(c,h){s.drawArrays(n,c,h),e.update(h,n,1)}function a(c,h,u){u!==0&&(s.drawArraysInstanced(n,c,h,u),e.update(h,n,u))}function o(c,h,u){if(u===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,h,0,u);let d=0;for(let g=0;g<u;g++)d+=h[g];e.update(d,n,1)}function l(c,h,u,f){if(u===0)return;let d=t.get("WEBGL_multi_draw");if(d===null)for(let g=0;g<c.length;g++)a(c[g],h[g],f[g]);else{d.multiDrawArraysInstancedWEBGL(n,c,0,h,0,f,0,u);let g=0;for(let v=0;v<u;v++)g+=h[v]*f[v];e.update(g,n,1)}}this.setMode=i,this.render=r,this.renderInstances=a,this.renderMultiDraw=o,this.renderMultiDrawInstances=l}function sm(s,t,e,n){let i;function r(){if(i!==void 0)return i;if(t.has("EXT_texture_filter_anisotropic")===!0){let A=t.get("EXT_texture_filter_anisotropic");i=s.getParameter(A.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function a(A){return!(A!==rn&&n.convert(A)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(A){let R=A===_i&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(A!==Nn&&n.convert(A)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_TYPE)&&A!==vn&&!R)}function l(A){if(A==="highp"){if(s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.HIGH_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.HIGH_FLOAT).precision>0)return"highp";A="mediump"}return A==="mediump"&&s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.MEDIUM_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp",h=l(c);h!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let u=e.logarithmicDepthBuffer===!0,f=e.reverseDepthBuffer===!0&&t.has("EXT_clip_control"),d=s.getParameter(s.MAX_TEXTURE_IMAGE_UNITS),g=s.getParameter(s.MAX_VERTEX_TEXTURE_IMAGE_UNITS),v=s.getParameter(s.MAX_TEXTURE_SIZE),m=s.getParameter(s.MAX_CUBE_MAP_TEXTURE_SIZE),p=s.getParameter(s.MAX_VERTEX_ATTRIBS),y=s.getParameter(s.MAX_VERTEX_UNIFORM_VECTORS),_=s.getParameter(s.MAX_VARYING_VECTORS),x=s.getParameter(s.MAX_FRAGMENT_UNIFORM_VECTORS),E=g>0,w=s.getParameter(s.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:u,reverseDepthBuffer:f,maxTextures:d,maxVertexTextures:g,maxTextureSize:v,maxCubemapSize:m,maxAttributes:p,maxVertexUniforms:y,maxVaryings:_,maxFragmentUniforms:x,vertexTextures:E,maxSamples:w}}function rm(s){let t=this,e=null,n=0,i=!1,r=!1,a=new In,o=new Lt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,f){let d=u.length!==0||f||n!==0||i;return i=f,n=u.length,d},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,f){e=h(u,f,0)},this.setState=function(u,f,d){let g=u.clippingPlanes,v=u.clipIntersection,m=u.clipShadows,p=s.get(u);if(!i||g===null||g.length===0||r&&!m)r?h(null):c();else{let y=r?0:n,_=y*4,x=p.clippingState||null;l.value=x,x=h(g,f,_,d);for(let E=0;E!==_;++E)x[E]=e[E];p.clippingState=x,this.numIntersection=v?this.numPlanes:0,this.numPlanes+=y}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(u,f,d,g){let v=u!==null?u.length:0,m=null;if(v!==0){if(m=l.value,g!==!0||m===null){let p=d+v*4,y=f.matrixWorldInverse;o.getNormalMatrix(y),(m===null||m.length<p)&&(m=new Float32Array(p));for(let _=0,x=d;_!==v;++_,x+=4)a.copy(u[_]).applyMatrix4(y,o),a.normal.toArray(m,x),m[x+3]=a.constant}l.value=m,l.needsUpdate=!0}return t.numPlanes=v,t.numIntersection=0,m}}function am(s){let t=new WeakMap;function e(a,o){return o===Ka?a.mapping=Gi:o===Za&&(a.mapping=Wi),a}function n(a){if(a&&a.isTexture){let o=a.mapping;if(o===Ka||o===Za)if(t.has(a)){let l=t.get(a).texture;return e(l,a.mapping)}else{let l=a.image;if(l&&l.height>0){let c=new va(l.height);return c.fromEquirectangularTexture(s,a),t.set(a,c),a.addEventListener("dispose",i),e(c.texture,a.mapping)}else return null}}return a}function i(a){let o=a.target;o.removeEventListener("dispose",i);let l=t.get(o);l!==void 0&&(t.delete(o),l.dispose())}function r(){t=new WeakMap}return{get:n,dispose:r}}var Es=4,m0=[.125,.215,.35,.446,.526,.582],ji=20,mc=new Hi,g0=new Pt,gc=null,vc=0,xc=0,_c=!1,Qi=(1+Math.sqrt(5))/2,Ts=1/Qi,v0=[new D(-Qi,Ts,0),new D(Qi,Ts,0),new D(-Ts,0,Qi),new D(Ts,0,Qi),new D(0,Qi,-Ts),new D(0,Qi,Ts),new D(-1,1,-1),new D(1,1,-1),new D(-1,1,1),new D(1,1,1)],No=class{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,n=.1,i=100){gc=this._renderer.getRenderTarget(),vc=this._renderer.getActiveCubeFace(),xc=this._renderer.getActiveMipmapLevel(),_c=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);let r=this._allocateTargets();return r.depthBuffer=!0,this._sceneToCubeUV(t,n,i,r),e>0&&this._blur(r,0,0,e),this._applyPMREM(r),this._cleanup(r),r}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=y0(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=_0(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(gc,vc,xc),this._renderer.xr.enabled=_c,t.scissorTest=!1,Do(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===Gi||t.mapping===Wi?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),gc=this._renderer.getRenderTarget(),vc=this._renderer.getActiveCubeFace(),xc=this._renderer.getActiveMipmapLevel(),_c=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=e||this._allocateTargets();return this._textureToCubeUV(t,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,n={magFilter:Qe,minFilter:Qe,generateMipmaps:!1,type:_i,format:rn,colorSpace:$n,depthBuffer:!1},i=x0(t,e,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=x0(t,e,n);let{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=om(r)),this._blurMaterial=lm(r,t,e)}return i}_compileMaterial(t){let e=new ue(this._lodPlanes[0],t);this._renderer.compile(e,mc)}_sceneToCubeUV(t,e,n,i){let o=new We(90,1,e,n),l=[1,-1,1,1,1,1],c=[1,1,1,-1,-1,-1],h=this._renderer,u=h.autoClear,f=h.toneMapping;h.getClearColor(g0),h.toneMapping=ti,h.autoClear=!1;let d=new js({name:"PMREM.Background",side:Oe,depthWrite:!1,depthTest:!1}),g=new ue(new pi,d),v=!1,m=t.background;m?m.isColor&&(d.color.copy(m),t.background=null,v=!0):(d.color.copy(g0),v=!0);for(let p=0;p<6;p++){let y=p%3;y===0?(o.up.set(0,l[p],0),o.lookAt(c[p],0,0)):y===1?(o.up.set(0,0,l[p]),o.lookAt(0,c[p],0)):(o.up.set(0,l[p],0),o.lookAt(0,0,c[p]));let _=this._cubeSize;Do(i,y*_,p>2?_:0,_,_),h.setRenderTarget(i),v&&h.render(g,o),h.render(t,o)}g.geometry.dispose(),g.material.dispose(),h.toneMapping=f,h.autoClear=u,t.background=m}_textureToCubeUV(t,e){let n=this._renderer,i=t.mapping===Gi||t.mapping===Wi;i?(this._cubemapMaterial===null&&(this._cubemapMaterial=y0()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=_0());let r=i?this._cubemapMaterial:this._equirectMaterial,a=new ue(this._lodPlanes[0],r),o=r.uniforms;o.envMap.value=t;let l=this._cubeSize;Do(e,0,0,3*l,2*l),n.setRenderTarget(e),n.render(a,mc)}_applyPMREM(t){let e=this._renderer,n=e.autoClear;e.autoClear=!1;let i=this._lodPlanes.length;for(let r=1;r<i;r++){let a=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),o=v0[(i-r-1)%v0.length];this._blur(t,r-1,r,a,o)}e.autoClear=n}_blur(t,e,n,i,r){let a=this._pingPongRenderTarget;this._halfBlur(t,a,e,n,i,"latitudinal",r),this._halfBlur(a,t,n,n,i,"longitudinal",r)}_halfBlur(t,e,n,i,r,a,o){let l=this._renderer,c=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let h=3,u=new ue(this._lodPlanes[i],c),f=c.uniforms,d=this._sizeLods[n]-1,g=isFinite(r)?Math.PI/(2*d):2*Math.PI/(2*ji-1),v=r/g,m=isFinite(r)?1+Math.floor(h*v):ji;m>ji&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${ji}`);let p=[],y=0;for(let A=0;A<ji;++A){let R=A/v,M=Math.exp(-R*R/2);p.push(M),A===0?y+=M:A<m&&(y+=2*M)}for(let A=0;A<p.length;A++)p[A]=p[A]/y;f.envMap.value=t.texture,f.samples.value=m,f.weights.value=p,f.latitudinal.value=a==="latitudinal",o&&(f.poleAxis.value=o);let{_lodMax:_}=this;f.dTheta.value=g,f.mipInt.value=_-n;let x=this._sizeLods[i],E=3*x*(i>_-Es?i-_+Es:0),w=4*(this._cubeSize-x);Do(e,E,w,3*x,2*x),l.setRenderTarget(e),l.render(u,mc)}};function om(s){let t=[],e=[],n=[],i=s,r=s-Es+1+m0.length;for(let a=0;a<r;a++){let o=Math.pow(2,i);e.push(o);let l=1/o;a>s-Es?l=m0[a-s+Es-1]:a===0&&(l=0),n.push(l);let c=1/(o-2),h=-c,u=1+c,f=[h,h,u,h,u,u,h,h,u,u,h,u],d=6,g=6,v=3,m=2,p=1,y=new Float32Array(v*g*d),_=new Float32Array(m*g*d),x=new Float32Array(p*g*d);for(let w=0;w<d;w++){let A=w%3*2/3-1,R=w>2?0:-1,M=[A,R,0,A+2/3,R,0,A+2/3,R+1,0,A,R,0,A+2/3,R+1,0,A,R+1,0];y.set(M,v*g*w),_.set(f,m*g*w);let b=[w,w,w,w,w,w];x.set(b,p*g*w)}let E=new Me;E.setAttribute("position",new se(y,v)),E.setAttribute("uv",new se(_,m)),E.setAttribute("faceIndex",new se(x,p)),t.push(E),i>Es&&i--}return{lodPlanes:t,sizeLods:e,sigmas:n}}function x0(s,t,e){let n=new dn(s,t,e);return n.texture.mapping=_r,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function Do(s,t,e,n,i){s.viewport.set(t,e,n,i),s.scissor.set(t,e,n,i)}function lm(s,t,e){let n=new Float32Array(ji),i=new D(0,1,0);return new de({name:"SphericalGaussianBlur",defines:{n:ji,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${s}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:i}},vertexShader:Cc(),fragmentShader:`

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
		`,blending:jn,depthTest:!1,depthWrite:!1})}function _0(){return new de({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Cc(),fragmentShader:`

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
		`,blending:jn,depthTest:!1,depthWrite:!1})}function y0(){return new de({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Cc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:jn,depthTest:!1,depthWrite:!1})}function Cc(){return`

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
	`}function cm(s){let t=new WeakMap,e=null;function n(o){if(o&&o.isTexture){let l=o.mapping,c=l===Ka||l===Za,h=l===Gi||l===Wi;if(c||h){let u=t.get(o),f=u!==void 0?u.texture.pmremVersion:0;if(o.isRenderTargetTexture&&o.pmremVersion!==f)return e===null&&(e=new No(s)),u=c?e.fromEquirectangular(o,u):e.fromCubemap(o,u),u.texture.pmremVersion=o.pmremVersion,t.set(o,u),u.texture;if(u!==void 0)return u.texture;{let d=o.image;return c&&d&&d.height>0||h&&d&&i(d)?(e===null&&(e=new No(s)),u=c?e.fromEquirectangular(o):e.fromCubemap(o),u.texture.pmremVersion=o.pmremVersion,t.set(o,u),o.addEventListener("dispose",r),u.texture):null}}}return o}function i(o){let l=0,c=6;for(let h=0;h<c;h++)o[h]!==void 0&&l++;return l===c}function r(o){let l=o.target;l.removeEventListener("dispose",r);let c=t.get(l);c!==void 0&&(t.delete(l),c.dispose())}function a(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:n,dispose:a}}function hm(s){let t={};function e(n){if(t[n]!==void 0)return t[n];let i;switch(n){case"WEBGL_depth_texture":i=s.getExtension("WEBGL_depth_texture")||s.getExtension("MOZ_WEBGL_depth_texture")||s.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":i=s.getExtension("EXT_texture_filter_anisotropic")||s.getExtension("MOZ_EXT_texture_filter_anisotropic")||s.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":i=s.getExtension("WEBGL_compressed_texture_s3tc")||s.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||s.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":i=s.getExtension("WEBGL_compressed_texture_pvrtc")||s.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:i=s.getExtension(n)}return t[n]=i,i}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){let i=e(n);return i===null&&Yi("THREE.WebGLRenderer: "+n+" extension not supported."),i}}}function um(s,t,e,n){let i={},r=new WeakMap;function a(u){let f=u.target;f.index!==null&&t.remove(f.index);for(let g in f.attributes)t.remove(f.attributes[g]);f.removeEventListener("dispose",a),delete i[f.id];let d=r.get(f);d&&(t.remove(d),r.delete(f)),n.releaseStatesOfGeometry(f),f.isInstancedBufferGeometry===!0&&delete f._maxInstanceCount,e.memory.geometries--}function o(u,f){return i[f.id]===!0||(f.addEventListener("dispose",a),i[f.id]=!0,e.memory.geometries++),f}function l(u){let f=u.attributes;for(let d in f)t.update(f[d],s.ARRAY_BUFFER)}function c(u){let f=[],d=u.index,g=u.attributes.position,v=0;if(d!==null){let y=d.array;v=d.version;for(let _=0,x=y.length;_<x;_+=3){let E=y[_+0],w=y[_+1],A=y[_+2];f.push(E,w,w,A,A,E)}}else if(g!==void 0){let y=g.array;v=g.version;for(let _=0,x=y.length/3-1;_<x;_+=3){let E=_+0,w=_+1,A=_+2;f.push(E,w,w,A,A,E)}}else return;let m=new(cc(f)?er:tr)(f,1);m.version=v;let p=r.get(u);p&&t.remove(p),r.set(u,m)}function h(u){let f=r.get(u);if(f){let d=u.index;d!==null&&f.version<d.version&&c(u)}else c(u);return r.get(u)}return{get:o,update:l,getWireframeAttribute:h}}function fm(s,t,e){let n;function i(f){n=f}let r,a;function o(f){r=f.type,a=f.bytesPerElement}function l(f,d){s.drawElements(n,d,r,f*a),e.update(d,n,1)}function c(f,d,g){g!==0&&(s.drawElementsInstanced(n,d,r,f*a,g),e.update(d,n,g))}function h(f,d,g){if(g===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,d,0,r,f,0,g);let m=0;for(let p=0;p<g;p++)m+=d[p];e.update(m,n,1)}function u(f,d,g,v){if(g===0)return;let m=t.get("WEBGL_multi_draw");if(m===null)for(let p=0;p<f.length;p++)c(f[p]/a,d[p],v[p]);else{m.multiDrawElementsInstancedWEBGL(n,d,0,r,f,0,v,0,g);let p=0;for(let y=0;y<g;y++)p+=d[y]*v[y];e.update(p,n,1)}}this.setMode=i,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h,this.renderMultiDrawInstances=u}function dm(s){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(e.calls++,a){case s.TRIANGLES:e.triangles+=o*(r/3);break;case s.LINES:e.lines+=o*(r/2);break;case s.LINE_STRIP:e.lines+=o*(r-1);break;case s.LINE_LOOP:e.lines+=o*r;break;case s.POINTS:e.points+=o*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",a);break}}function i(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:i,update:n}}function pm(s,t,e){let n=new WeakMap,i=new re;function r(a,o,l){let c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=h!==void 0?h.length:0,f=n.get(o);if(f===void 0||f.count!==u){let M=function(){A.dispose(),n.delete(o),o.removeEventListener("dispose",M)};f!==void 0&&f.texture.dispose();let d=o.morphAttributes.position!==void 0,g=o.morphAttributes.normal!==void 0,v=o.morphAttributes.color!==void 0,m=o.morphAttributes.position||[],p=o.morphAttributes.normal||[],y=o.morphAttributes.color||[],_=0;d===!0&&(_=1),g===!0&&(_=2),v===!0&&(_=3);let x=o.attributes.position.count*_,E=1;x>t.maxTextureSize&&(E=Math.ceil(x/t.maxTextureSize),x=t.maxTextureSize);let w=new Float32Array(x*E*4*u),A=new Js(w,x,E,u);A.type=vn,A.needsUpdate=!0;let R=_*4;for(let b=0;b<u;b++){let I=m[b],P=p[b],L=y[b],N=x*E*4*b;for(let z=0;z<I.count;z++){let F=z*R;d===!0&&(i.fromBufferAttribute(I,z),w[N+F+0]=i.x,w[N+F+1]=i.y,w[N+F+2]=i.z,w[N+F+3]=0),g===!0&&(i.fromBufferAttribute(P,z),w[N+F+4]=i.x,w[N+F+5]=i.y,w[N+F+6]=i.z,w[N+F+7]=0),v===!0&&(i.fromBufferAttribute(L,z),w[N+F+8]=i.x,w[N+F+9]=i.y,w[N+F+10]=i.z,w[N+F+11]=L.itemSize===4?i.w:1)}}f={count:u,texture:A,size:new vt(x,E)},n.set(o,f),o.addEventListener("dispose",M)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(s,"morphTexture",a.morphTexture,e);else{let d=0;for(let v=0;v<c.length;v++)d+=c[v];let g=o.morphTargetsRelative?1:1-d;l.getUniforms().setValue(s,"morphTargetBaseInfluence",g),l.getUniforms().setValue(s,"morphTargetInfluences",c)}l.getUniforms().setValue(s,"morphTargetsTexture",f.texture,e),l.getUniforms().setValue(s,"morphTargetsTextureSize",f.size)}return{update:r}}function mm(s,t,e,n){let i=new WeakMap;function r(l){let c=n.render.frame,h=l.geometry,u=t.get(l,h);if(i.get(u)!==c&&(t.update(u),i.set(u,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",o)===!1&&l.addEventListener("dispose",o),i.get(l)!==c&&(e.update(l.instanceMatrix,s.ARRAY_BUFFER),l.instanceColor!==null&&e.update(l.instanceColor,s.ARRAY_BUFFER),i.set(l,c))),l.isSkinnedMesh){let f=l.skeleton;i.get(f)!==c&&(f.update(),i.set(f,c))}return u}function a(){i=new WeakMap}function o(l){let c=l.target;c.removeEventListener("dispose",o),e.remove(c.instanceMatrix),c.instanceColor!==null&&e.remove(c.instanceColor)}return{update:r,dispose:a}}var F0=new $e,M0=new hr(1,1),z0=new Js,H0=new ma,V0=new ir,b0=[],S0=[],w0=new Float32Array(16),T0=new Float32Array(9),E0=new Float32Array(4);function Rs(s,t,e){let n=s[0];if(n<=0||n>0)return s;let i=t*e,r=b0[i];if(r===void 0&&(r=new Float32Array(i),b0[i]=r),t!==0){n.toArray(r,0);for(let a=1,o=0;a!==t;++a)o+=e,s[a].toArray(r,o)}return r}function Pe(s,t){if(s.length!==t.length)return!1;for(let e=0,n=s.length;e<n;e++)if(s[e]!==t[e])return!1;return!0}function Ie(s,t){for(let e=0,n=t.length;e<n;e++)s[e]=t[e]}function Oo(s,t){let e=S0[t];e===void 0&&(e=new Int32Array(t),S0[t]=e);for(let n=0;n!==t;++n)e[n]=s.allocateTextureUnit();return e}function gm(s,t){let e=this.cache;e[0]!==t&&(s.uniform1f(this.addr,t),e[0]=t)}function vm(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Pe(e,t))return;s.uniform2fv(this.addr,t),Ie(e,t)}}function xm(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(s.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Pe(e,t))return;s.uniform3fv(this.addr,t),Ie(e,t)}}function _m(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Pe(e,t))return;s.uniform4fv(this.addr,t),Ie(e,t)}}function ym(s,t){let e=this.cache,n=t.elements;if(n===void 0){if(Pe(e,t))return;s.uniformMatrix2fv(this.addr,!1,t),Ie(e,t)}else{if(Pe(e,n))return;E0.set(n),s.uniformMatrix2fv(this.addr,!1,E0),Ie(e,n)}}function Mm(s,t){let e=this.cache,n=t.elements;if(n===void 0){if(Pe(e,t))return;s.uniformMatrix3fv(this.addr,!1,t),Ie(e,t)}else{if(Pe(e,n))return;T0.set(n),s.uniformMatrix3fv(this.addr,!1,T0),Ie(e,n)}}function bm(s,t){let e=this.cache,n=t.elements;if(n===void 0){if(Pe(e,t))return;s.uniformMatrix4fv(this.addr,!1,t),Ie(e,t)}else{if(Pe(e,n))return;w0.set(n),s.uniformMatrix4fv(this.addr,!1,w0),Ie(e,n)}}function Sm(s,t){let e=this.cache;e[0]!==t&&(s.uniform1i(this.addr,t),e[0]=t)}function wm(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Pe(e,t))return;s.uniform2iv(this.addr,t),Ie(e,t)}}function Tm(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Pe(e,t))return;s.uniform3iv(this.addr,t),Ie(e,t)}}function Em(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Pe(e,t))return;s.uniform4iv(this.addr,t),Ie(e,t)}}function Am(s,t){let e=this.cache;e[0]!==t&&(s.uniform1ui(this.addr,t),e[0]=t)}function Rm(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Pe(e,t))return;s.uniform2uiv(this.addr,t),Ie(e,t)}}function Cm(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Pe(e,t))return;s.uniform3uiv(this.addr,t),Ie(e,t)}}function Pm(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Pe(e,t))return;s.uniform4uiv(this.addr,t),Ie(e,t)}}function Im(s,t,e){let n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i);let r;this.type===s.SAMPLER_2D_SHADOW?(M0.compareFunction=oc,r=M0):r=F0,e.setTexture2D(t||r,i)}function Lm(s,t,e){let n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTexture3D(t||H0,i)}function Dm(s,t,e){let n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTextureCube(t||V0,i)}function Um(s,t,e){let n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTexture2DArray(t||z0,i)}function Nm(s){switch(s){case 5126:return gm;case 35664:return vm;case 35665:return xm;case 35666:return _m;case 35674:return ym;case 35675:return Mm;case 35676:return bm;case 5124:case 35670:return Sm;case 35667:case 35671:return wm;case 35668:case 35672:return Tm;case 35669:case 35673:return Em;case 5125:return Am;case 36294:return Rm;case 36295:return Cm;case 36296:return Pm;case 35678:case 36198:case 36298:case 36306:case 35682:return Im;case 35679:case 36299:case 36307:return Lm;case 35680:case 36300:case 36308:case 36293:return Dm;case 36289:case 36303:case 36311:case 36292:return Um}}function km(s,t){s.uniform1fv(this.addr,t)}function Om(s,t){let e=Rs(t,this.size,2);s.uniform2fv(this.addr,e)}function Bm(s,t){let e=Rs(t,this.size,3);s.uniform3fv(this.addr,e)}function Fm(s,t){let e=Rs(t,this.size,4);s.uniform4fv(this.addr,e)}function zm(s,t){let e=Rs(t,this.size,4);s.uniformMatrix2fv(this.addr,!1,e)}function Hm(s,t){let e=Rs(t,this.size,9);s.uniformMatrix3fv(this.addr,!1,e)}function Vm(s,t){let e=Rs(t,this.size,16);s.uniformMatrix4fv(this.addr,!1,e)}function Gm(s,t){s.uniform1iv(this.addr,t)}function Wm(s,t){s.uniform2iv(this.addr,t)}function qm(s,t){s.uniform3iv(this.addr,t)}function Xm(s,t){s.uniform4iv(this.addr,t)}function Ym(s,t){s.uniform1uiv(this.addr,t)}function $m(s,t){s.uniform2uiv(this.addr,t)}function Km(s,t){s.uniform3uiv(this.addr,t)}function Zm(s,t){s.uniform4uiv(this.addr,t)}function Jm(s,t,e){let n=this.cache,i=t.length,r=Oo(e,i);Pe(n,r)||(s.uniform1iv(this.addr,r),Ie(n,r));for(let a=0;a!==i;++a)e.setTexture2D(t[a]||F0,r[a])}function Qm(s,t,e){let n=this.cache,i=t.length,r=Oo(e,i);Pe(n,r)||(s.uniform1iv(this.addr,r),Ie(n,r));for(let a=0;a!==i;++a)e.setTexture3D(t[a]||H0,r[a])}function jm(s,t,e){let n=this.cache,i=t.length,r=Oo(e,i);Pe(n,r)||(s.uniform1iv(this.addr,r),Ie(n,r));for(let a=0;a!==i;++a)e.setTextureCube(t[a]||V0,r[a])}function t1(s,t,e){let n=this.cache,i=t.length,r=Oo(e,i);Pe(n,r)||(s.uniform1iv(this.addr,r),Ie(n,r));for(let a=0;a!==i;++a)e.setTexture2DArray(t[a]||z0,r[a])}function e1(s){switch(s){case 5126:return km;case 35664:return Om;case 35665:return Bm;case 35666:return Fm;case 35674:return zm;case 35675:return Hm;case 35676:return Vm;case 5124:case 35670:return Gm;case 35667:case 35671:return Wm;case 35668:case 35672:return qm;case 35669:case 35673:return Xm;case 5125:return Ym;case 36294:return $m;case 36295:return Km;case 36296:return Zm;case 35678:case 36198:case 36298:case 36306:case 35682:return Jm;case 35679:case 36299:case 36307:return Qm;case 35680:case 36300:case 36308:case 36293:return jm;case 36289:case 36303:case 36311:case 36292:return t1}}var Mc=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=Nm(e.type)}},bc=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=e1(e.type)}},Sc=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){let i=this.seq;for(let r=0,a=i.length;r!==a;++r){let o=i[r];o.setValue(t,e[o.id],n)}}},yc=/(\w+)(\])?(\[|\.)?/g;function A0(s,t){s.seq.push(t),s.map[t.id]=t}function n1(s,t,e){let n=s.name,i=n.length;for(yc.lastIndex=0;;){let r=yc.exec(n),a=yc.lastIndex,o=r[1],l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===i){A0(e,c===void 0?new Mc(o,s,t):new bc(o,s,t));break}else{let u=e.map[o];u===void 0&&(u=new Sc(o),A0(e,u)),e=u}}}var As=class{constructor(t,e){this.seq=[],this.map={};let n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let i=0;i<n;++i){let r=t.getActiveUniform(e,i),a=t.getUniformLocation(e,r.name);n1(r,a,this)}}setValue(t,e,n,i){let r=this.map[e];r!==void 0&&r.setValue(t,n,i)}setOptional(t,e,n){let i=e[n];i!==void 0&&this.setValue(t,n,i)}static upload(t,e,n,i){for(let r=0,a=e.length;r!==a;++r){let o=e[r],l=n[o.id];l.needsUpdate!==!1&&o.setValue(t,l.value,i)}}static seqWithValue(t,e){let n=[];for(let i=0,r=t.length;i!==r;++i){let a=t[i];a.id in e&&n.push(a)}return n}};function R0(s,t,e){let n=s.createShader(t);return s.shaderSource(n,e),s.compileShader(n),n}var i1=37297,s1=0;function r1(s,t){let e=s.split(`
`),n=[],i=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let a=i;a<r;a++){let o=a+1;n.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return n.join(`
`)}var C0=new Lt;function a1(s){ne._getMatrix(C0,ne.workingColorSpace,s);let t=`mat3( ${C0.elements.map(e=>e.toFixed(4))} )`;switch(ne.getTransfer(s)){case Ys:return[t,"LinearTransferOETF"];case he:return[t,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",s),[t,"LinearTransferOETF"]}}function P0(s,t,e){let n=s.getShaderParameter(t,s.COMPILE_STATUS),i=s.getShaderInfoLog(t).trim();if(n&&i==="")return"";let r=/ERROR: 0:(\d+)/.exec(i);if(r){let a=parseInt(r[1]);return e.toUpperCase()+`

`+i+`

`+r1(s.getShaderSource(t),a)}else return i}function o1(s,t){let e=a1(t);return[`vec4 ${s}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}function l1(s,t){let e;switch(t){case Gh:e="Linear";break;case Wh:e="Reinhard";break;case qh:e="Cineon";break;case Xh:e="ACESFilmic";break;case $h:e="AgX";break;case Kh:e="Neutral";break;case Yh:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+s+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var Uo=new D;function c1(){ne.getLuminanceCoefficients(Uo);let s=Uo.x.toFixed(4),t=Uo.y.toFixed(4),e=Uo.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${s}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function h1(s){return[s.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",s.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Er).join(`
`)}function u1(s){let t=[];for(let e in s){let n=s[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function f1(s,t){let e={},n=s.getProgramParameter(t,s.ACTIVE_ATTRIBUTES);for(let i=0;i<n;i++){let r=s.getActiveAttrib(t,i),a=r.name,o=1;r.type===s.FLOAT_MAT2&&(o=2),r.type===s.FLOAT_MAT3&&(o=3),r.type===s.FLOAT_MAT4&&(o=4),e[a]={type:r.type,location:s.getAttribLocation(t,a),locationSize:o}}return e}function Er(s){return s!==""}function I0(s,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return s.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function L0(s,t){return s.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var d1=/^[ \t]*#include +<([\w\d./]+)>/gm;function wc(s){return s.replace(d1,m1)}var p1=new Map;function m1(s,t){let e=Vt[t];if(e===void 0){let n=p1.get(t);if(n!==void 0)e=Vt[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,n);else throw new Error("Can not resolve #include <"+t+">")}return wc(e)}var g1=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function D0(s){return s.replace(g1,v1)}function v1(s,t,e,n){let i="";for(let r=parseInt(t);r<parseInt(e);r++)i+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return i}function U0(s){let t=`precision ${s.precision} float;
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
#define LOW_PRECISION`),t}function x1(s){let t="SHADOWMAP_TYPE_BASIC";return s.shadowMapType===Yl?t="SHADOWMAP_TYPE_PCF":s.shadowMapType===za?t="SHADOWMAP_TYPE_PCF_SOFT":s.shadowMapType===Dn&&(t="SHADOWMAP_TYPE_VSM"),t}function _1(s){let t="ENVMAP_TYPE_CUBE";if(s.envMap)switch(s.envMapMode){case Gi:case Wi:t="ENVMAP_TYPE_CUBE";break;case _r:t="ENVMAP_TYPE_CUBE_UV";break}return t}function y1(s){let t="ENVMAP_MODE_REFLECTION";if(s.envMap)switch(s.envMapMode){case Wi:t="ENVMAP_MODE_REFRACTION";break}return t}function M1(s){let t="ENVMAP_BLENDING_NONE";if(s.envMap)switch(s.combine){case Zl:t="ENVMAP_BLENDING_MULTIPLY";break;case Hh:t="ENVMAP_BLENDING_MIX";break;case Vh:t="ENVMAP_BLENDING_ADD";break}return t}function b1(s){let t=s.envMapCubeUVHeight;if(t===null)return null;let e=Math.log2(t)-2,n=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),7*16)),texelHeight:n,maxMip:e}}function S1(s,t,e,n){let i=s.getContext(),r=e.defines,a=e.vertexShader,o=e.fragmentShader,l=x1(e),c=_1(e),h=y1(e),u=M1(e),f=b1(e),d=h1(e),g=u1(r),v=i.createProgram(),m,p,y=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(Er).join(`
`),m.length>0&&(m+=`
`),p=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(Er).join(`
`),p.length>0&&(p+=`
`)):(m=[U0(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Er).join(`
`),p=[U0(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+u:"",f?"#define CUBEUV_TEXEL_WIDTH "+f.texelWidth:"",f?"#define CUBEUV_TEXEL_HEIGHT "+f.texelHeight:"",f?"#define CUBEUV_MAX_MIP "+f.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==ti?"#define TONE_MAPPING":"",e.toneMapping!==ti?Vt.tonemapping_pars_fragment:"",e.toneMapping!==ti?l1("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Vt.colorspace_pars_fragment,o1("linearToOutputTexel",e.outputColorSpace),c1(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(Er).join(`
`)),a=wc(a),a=I0(a,e),a=L0(a,e),o=wc(o),o=I0(o,e),o=L0(o,e),a=D0(a),o=D0(o),e.isRawShaderMaterial!==!0&&(y=`#version 300 es
`,m=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,p=["#define varying in",e.glslVersion===lc?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===lc?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);let _=y+m+a,x=y+p+o,E=R0(i,i.VERTEX_SHADER,_),w=R0(i,i.FRAGMENT_SHADER,x);i.attachShader(v,E),i.attachShader(v,w),e.index0AttributeName!==void 0?i.bindAttribLocation(v,0,e.index0AttributeName):e.morphTargets===!0&&i.bindAttribLocation(v,0,"position"),i.linkProgram(v);function A(I){if(s.debug.checkShaderErrors){let P=i.getProgramInfoLog(v).trim(),L=i.getShaderInfoLog(E).trim(),N=i.getShaderInfoLog(w).trim(),z=!0,F=!0;if(i.getProgramParameter(v,i.LINK_STATUS)===!1)if(z=!1,typeof s.debug.onShaderError=="function")s.debug.onShaderError(i,v,E,w);else{let q=P0(i,E,"vertex"),H=P0(i,w,"fragment");console.error("THREE.WebGLProgram: Shader Error "+i.getError()+" - VALIDATE_STATUS "+i.getProgramParameter(v,i.VALIDATE_STATUS)+`

Material Name: `+I.name+`
Material Type: `+I.type+`

Program Info Log: `+P+`
`+q+`
`+H)}else P!==""?console.warn("THREE.WebGLProgram: Program Info Log:",P):(L===""||N==="")&&(F=!1);F&&(I.diagnostics={runnable:z,programLog:P,vertexShader:{log:L,prefix:m},fragmentShader:{log:N,prefix:p}})}i.deleteShader(E),i.deleteShader(w),R=new As(i,v),M=f1(i,v)}let R;this.getUniforms=function(){return R===void 0&&A(this),R};let M;this.getAttributes=function(){return M===void 0&&A(this),M};let b=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return b===!1&&(b=i.getProgramParameter(v,i1)),b},this.destroy=function(){n.releaseStatesOfProgram(this),i.deleteProgram(v),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=s1++,this.cacheKey=t,this.usedTimes=1,this.program=v,this.vertexShader=E,this.fragmentShader=w,this}var w1=0,Tc=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){let e=t.vertexShader,n=t.fragmentShader,i=this._getShaderStage(e),r=this._getShaderStage(n),a=this._getShaderCacheForMaterial(t);return a.has(i)===!1&&(a.add(i),i.usedTimes++),a.has(r)===!1&&(a.add(r),r.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){let e=this.shaderCache,n=e.get(t);return n===void 0&&(n=new Ec(t),e.set(t,n)),n}},Ec=class{constructor(t){this.id=w1++,this.code=t,this.usedTimes=0}};function T1(s,t,e,n,i,r,a){let o=new Qs,l=new Tc,c=new Set,h=[],u=i.logarithmicDepthBuffer,f=i.vertexTextures,d=i.precision,g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function v(M){return c.add(M),M===0?"uv":`uv${M}`}function m(M,b,I,P,L){let N=P.fog,z=L.geometry,F=M.isMeshStandardMaterial?P.environment:null,q=(M.isMeshStandardMaterial?e:t).get(M.envMap||F),H=q&&q.mapping===_r?q.image.height:null,Q=g[M.type];M.precision!==null&&(d=i.getMaxPrecision(M.precision),d!==M.precision&&console.warn("THREE.WebGLProgram.getParameters:",M.precision,"not supported, using",d,"instead."));let ot=z.morphAttributes.position||z.morphAttributes.normal||z.morphAttributes.color,nt=ot!==void 0?ot.length:0,Dt=0;z.morphAttributes.position!==void 0&&(Dt=1),z.morphAttributes.normal!==void 0&&(Dt=2),z.morphAttributes.color!==void 0&&(Dt=3);let qt,X,j,gt;if(Q){let ce=kn[Q];qt=ce.vertexShader,X=ce.fragmentShader}else qt=M.vertexShader,X=M.fragmentShader,l.update(M),j=l.getVertexShaderID(M),gt=l.getFragmentShaderID(M);let st=s.getRenderTarget(),bt=s.state.buffers.depth.getReversed(),Ct=L.isInstancedMesh===!0,$t=L.isBatchedMesh===!0,ye=!!M.map,jt=!!M.matcap,Te=!!q,U=!!M.aoMap,cn=!!M.lightMap,Kt=!!M.bumpMap,Zt=!!M.normalMap,St=!!M.displacementMap,me=!!M.emissiveMap,Mt=!!M.metalnessMap,C=!!M.roughnessMap,S=M.anisotropy>0,V=M.clearcoat>0,K=M.dispersion>0,J=M.iridescence>0,$=M.sheen>0,_t=M.transmission>0,lt=S&&!!M.anisotropyMap,ft=V&&!!M.clearcoatMap,te=V&&!!M.clearcoatNormalMap,et=V&&!!M.clearcoatRoughnessMap,dt=J&&!!M.iridescenceMap,At=J&&!!M.iridescenceThicknessMap,Ut=$&&!!M.sheenColorMap,pt=$&&!!M.sheenRoughnessMap,Jt=!!M.specularMap,Ht=!!M.specularColorMap,pe=!!M.specularIntensityMap,k=_t&&!!M.transmissionMap,rt=_t&&!!M.thicknessMap,Y=!!M.gradientMap,Z=!!M.alphaMap,ht=M.alphaTest>0,ct=!!M.alphaHash,Ft=!!M.extensions,be=ti;M.toneMapped&&(st===null||st.isXRRenderTarget===!0)&&(be=s.toneMapping);let He={shaderID:Q,shaderType:M.type,shaderName:M.name,vertexShader:qt,fragmentShader:X,defines:M.defines,customVertexShaderID:j,customFragmentShaderID:gt,isRawShaderMaterial:M.isRawShaderMaterial===!0,glslVersion:M.glslVersion,precision:d,batching:$t,batchingColor:$t&&L._colorsTexture!==null,instancing:Ct,instancingColor:Ct&&L.instanceColor!==null,instancingMorph:Ct&&L.morphTexture!==null,supportsVertexTextures:f,outputColorSpace:st===null?s.outputColorSpace:st.isXRRenderTarget===!0?st.texture.colorSpace:$n,alphaToCoverage:!!M.alphaToCoverage,map:ye,matcap:jt,envMap:Te,envMapMode:Te&&q.mapping,envMapCubeUVHeight:H,aoMap:U,lightMap:cn,bumpMap:Kt,normalMap:Zt,displacementMap:f&&St,emissiveMap:me,normalMapObjectSpace:Zt&&M.normalMapType===e0,normalMapTangentSpace:Zt&&M.normalMapType===t0,metalnessMap:Mt,roughnessMap:C,anisotropy:S,anisotropyMap:lt,clearcoat:V,clearcoatMap:ft,clearcoatNormalMap:te,clearcoatRoughnessMap:et,dispersion:K,iridescence:J,iridescenceMap:dt,iridescenceThicknessMap:At,sheen:$,sheenColorMap:Ut,sheenRoughnessMap:pt,specularMap:Jt,specularColorMap:Ht,specularIntensityMap:pe,transmission:_t,transmissionMap:k,thicknessMap:rt,gradientMap:Y,opaque:M.transparent===!1&&M.blending===Li&&M.alphaToCoverage===!1,alphaMap:Z,alphaTest:ht,alphaHash:ct,combine:M.combine,mapUv:ye&&v(M.map.channel),aoMapUv:U&&v(M.aoMap.channel),lightMapUv:cn&&v(M.lightMap.channel),bumpMapUv:Kt&&v(M.bumpMap.channel),normalMapUv:Zt&&v(M.normalMap.channel),displacementMapUv:St&&v(M.displacementMap.channel),emissiveMapUv:me&&v(M.emissiveMap.channel),metalnessMapUv:Mt&&v(M.metalnessMap.channel),roughnessMapUv:C&&v(M.roughnessMap.channel),anisotropyMapUv:lt&&v(M.anisotropyMap.channel),clearcoatMapUv:ft&&v(M.clearcoatMap.channel),clearcoatNormalMapUv:te&&v(M.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:et&&v(M.clearcoatRoughnessMap.channel),iridescenceMapUv:dt&&v(M.iridescenceMap.channel),iridescenceThicknessMapUv:At&&v(M.iridescenceThicknessMap.channel),sheenColorMapUv:Ut&&v(M.sheenColorMap.channel),sheenRoughnessMapUv:pt&&v(M.sheenRoughnessMap.channel),specularMapUv:Jt&&v(M.specularMap.channel),specularColorMapUv:Ht&&v(M.specularColorMap.channel),specularIntensityMapUv:pe&&v(M.specularIntensityMap.channel),transmissionMapUv:k&&v(M.transmissionMap.channel),thicknessMapUv:rt&&v(M.thicknessMap.channel),alphaMapUv:Z&&v(M.alphaMap.channel),vertexTangents:!!z.attributes.tangent&&(Zt||S),vertexColors:M.vertexColors,vertexAlphas:M.vertexColors===!0&&!!z.attributes.color&&z.attributes.color.itemSize===4,pointsUvs:L.isPoints===!0&&!!z.attributes.uv&&(ye||Z),fog:!!N,useFog:M.fog===!0,fogExp2:!!N&&N.isFogExp2,flatShading:M.flatShading===!0,sizeAttenuation:M.sizeAttenuation===!0,logarithmicDepthBuffer:u,reverseDepthBuffer:bt,skinning:L.isSkinnedMesh===!0,morphTargets:z.morphAttributes.position!==void 0,morphNormals:z.morphAttributes.normal!==void 0,morphColors:z.morphAttributes.color!==void 0,morphTargetsCount:nt,morphTextureStride:Dt,numDirLights:b.directional.length,numPointLights:b.point.length,numSpotLights:b.spot.length,numSpotLightMaps:b.spotLightMap.length,numRectAreaLights:b.rectArea.length,numHemiLights:b.hemi.length,numDirLightShadows:b.directionalShadowMap.length,numPointLightShadows:b.pointShadowMap.length,numSpotLightShadows:b.spotShadowMap.length,numSpotLightShadowsWithMaps:b.numSpotLightShadowsWithMaps,numLightProbes:b.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:M.dithering,shadowMapEnabled:s.shadowMap.enabled&&I.length>0,shadowMapType:s.shadowMap.type,toneMapping:be,decodeVideoTexture:ye&&M.map.isVideoTexture===!0&&ne.getTransfer(M.map.colorSpace)===he,decodeVideoTextureEmissive:me&&M.emissiveMap.isVideoTexture===!0&&ne.getTransfer(M.emissiveMap.colorSpace)===he,premultipliedAlpha:M.premultipliedAlpha,doubleSided:M.side===Be,flipSided:M.side===Oe,useDepthPacking:M.depthPacking>=0,depthPacking:M.depthPacking||0,index0AttributeName:M.index0AttributeName,extensionClipCullDistance:Ft&&M.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Ft&&M.extensions.multiDraw===!0||$t)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:M.customProgramCacheKey()};return He.vertexUv1s=c.has(1),He.vertexUv2s=c.has(2),He.vertexUv3s=c.has(3),c.clear(),He}function p(M){let b=[];if(M.shaderID?b.push(M.shaderID):(b.push(M.customVertexShaderID),b.push(M.customFragmentShaderID)),M.defines!==void 0)for(let I in M.defines)b.push(I),b.push(M.defines[I]);return M.isRawShaderMaterial===!1&&(y(b,M),_(b,M),b.push(s.outputColorSpace)),b.push(M.customProgramCacheKey),b.join()}function y(M,b){M.push(b.precision),M.push(b.outputColorSpace),M.push(b.envMapMode),M.push(b.envMapCubeUVHeight),M.push(b.mapUv),M.push(b.alphaMapUv),M.push(b.lightMapUv),M.push(b.aoMapUv),M.push(b.bumpMapUv),M.push(b.normalMapUv),M.push(b.displacementMapUv),M.push(b.emissiveMapUv),M.push(b.metalnessMapUv),M.push(b.roughnessMapUv),M.push(b.anisotropyMapUv),M.push(b.clearcoatMapUv),M.push(b.clearcoatNormalMapUv),M.push(b.clearcoatRoughnessMapUv),M.push(b.iridescenceMapUv),M.push(b.iridescenceThicknessMapUv),M.push(b.sheenColorMapUv),M.push(b.sheenRoughnessMapUv),M.push(b.specularMapUv),M.push(b.specularColorMapUv),M.push(b.specularIntensityMapUv),M.push(b.transmissionMapUv),M.push(b.thicknessMapUv),M.push(b.combine),M.push(b.fogExp2),M.push(b.sizeAttenuation),M.push(b.morphTargetsCount),M.push(b.morphAttributeCount),M.push(b.numDirLights),M.push(b.numPointLights),M.push(b.numSpotLights),M.push(b.numSpotLightMaps),M.push(b.numHemiLights),M.push(b.numRectAreaLights),M.push(b.numDirLightShadows),M.push(b.numPointLightShadows),M.push(b.numSpotLightShadows),M.push(b.numSpotLightShadowsWithMaps),M.push(b.numLightProbes),M.push(b.shadowMapType),M.push(b.toneMapping),M.push(b.numClippingPlanes),M.push(b.numClipIntersection),M.push(b.depthPacking)}function _(M,b){o.disableAll(),b.supportsVertexTextures&&o.enable(0),b.instancing&&o.enable(1),b.instancingColor&&o.enable(2),b.instancingMorph&&o.enable(3),b.matcap&&o.enable(4),b.envMap&&o.enable(5),b.normalMapObjectSpace&&o.enable(6),b.normalMapTangentSpace&&o.enable(7),b.clearcoat&&o.enable(8),b.iridescence&&o.enable(9),b.alphaTest&&o.enable(10),b.vertexColors&&o.enable(11),b.vertexAlphas&&o.enable(12),b.vertexUv1s&&o.enable(13),b.vertexUv2s&&o.enable(14),b.vertexUv3s&&o.enable(15),b.vertexTangents&&o.enable(16),b.anisotropy&&o.enable(17),b.alphaHash&&o.enable(18),b.batching&&o.enable(19),b.dispersion&&o.enable(20),b.batchingColor&&o.enable(21),M.push(o.mask),o.disableAll(),b.fog&&o.enable(0),b.useFog&&o.enable(1),b.flatShading&&o.enable(2),b.logarithmicDepthBuffer&&o.enable(3),b.reverseDepthBuffer&&o.enable(4),b.skinning&&o.enable(5),b.morphTargets&&o.enable(6),b.morphNormals&&o.enable(7),b.morphColors&&o.enable(8),b.premultipliedAlpha&&o.enable(9),b.shadowMapEnabled&&o.enable(10),b.doubleSided&&o.enable(11),b.flipSided&&o.enable(12),b.useDepthPacking&&o.enable(13),b.dithering&&o.enable(14),b.transmission&&o.enable(15),b.sheen&&o.enable(16),b.opaque&&o.enable(17),b.pointsUvs&&o.enable(18),b.decodeVideoTexture&&o.enable(19),b.decodeVideoTextureEmissive&&o.enable(20),b.alphaToCoverage&&o.enable(21),M.push(o.mask)}function x(M){let b=g[M.type],I;if(b){let P=kn[b];I=Ki.clone(P.uniforms)}else I=M.uniforms;return I}function E(M,b){let I;for(let P=0,L=h.length;P<L;P++){let N=h[P];if(N.cacheKey===b){I=N,++I.usedTimes;break}}return I===void 0&&(I=new S1(s,b,M,r),h.push(I)),I}function w(M){if(--M.usedTimes===0){let b=h.indexOf(M);h[b]=h[h.length-1],h.pop(),M.destroy()}}function A(M){l.remove(M)}function R(){l.dispose()}return{getParameters:m,getProgramCacheKey:p,getUniforms:x,acquireProgram:E,releaseProgram:w,releaseShaderCache:A,programs:h,dispose:R}}function E1(){let s=new WeakMap;function t(a){return s.has(a)}function e(a){let o=s.get(a);return o===void 0&&(o={},s.set(a,o)),o}function n(a){s.delete(a)}function i(a,o,l){s.get(a)[o]=l}function r(){s=new WeakMap}return{has:t,get:e,remove:n,update:i,dispose:r}}function A1(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.material.id!==t.material.id?s.material.id-t.material.id:s.z!==t.z?s.z-t.z:s.id-t.id}function N0(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.z!==t.z?t.z-s.z:s.id-t.id}function k0(){let s=[],t=0,e=[],n=[],i=[];function r(){t=0,e.length=0,n.length=0,i.length=0}function a(u,f,d,g,v,m){let p=s[t];return p===void 0?(p={id:u.id,object:u,geometry:f,material:d,groupOrder:g,renderOrder:u.renderOrder,z:v,group:m},s[t]=p):(p.id=u.id,p.object=u,p.geometry=f,p.material=d,p.groupOrder=g,p.renderOrder=u.renderOrder,p.z=v,p.group=m),t++,p}function o(u,f,d,g,v,m){let p=a(u,f,d,g,v,m);d.transmission>0?n.push(p):d.transparent===!0?i.push(p):e.push(p)}function l(u,f,d,g,v,m){let p=a(u,f,d,g,v,m);d.transmission>0?n.unshift(p):d.transparent===!0?i.unshift(p):e.unshift(p)}function c(u,f){e.length>1&&e.sort(u||A1),n.length>1&&n.sort(f||N0),i.length>1&&i.sort(f||N0)}function h(){for(let u=t,f=s.length;u<f;u++){let d=s[u];if(d.id===null)break;d.id=null,d.object=null,d.geometry=null,d.material=null,d.group=null}}return{opaque:e,transmissive:n,transparent:i,init:r,push:o,unshift:l,finish:h,sort:c}}function R1(){let s=new WeakMap;function t(n,i){let r=s.get(n),a;return r===void 0?(a=new k0,s.set(n,[a])):i>=r.length?(a=new k0,r.push(a)):a=r[i],a}function e(){s=new WeakMap}return{get:t,dispose:e}}function C1(){let s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new D,color:new Pt};break;case"SpotLight":e={position:new D,direction:new D,color:new Pt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new D,color:new Pt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new D,skyColor:new Pt,groundColor:new Pt};break;case"RectAreaLight":e={color:new Pt,position:new D,halfWidth:new D,halfHeight:new D};break}return s[t.id]=e,e}}}function P1(){let s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new vt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new vt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new vt,shadowCameraNear:1,shadowCameraFar:1e3};break}return s[t.id]=e,e}}}var I1=0;function L1(s,t){return(t.castShadow?2:0)-(s.castShadow?2:0)+(t.map?1:0)-(s.map?1:0)}function D1(s){let t=new C1,e=P1(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new D);let i=new D,r=new Ot,a=new Ot;function o(c){let h=0,u=0,f=0;for(let M=0;M<9;M++)n.probe[M].set(0,0,0);let d=0,g=0,v=0,m=0,p=0,y=0,_=0,x=0,E=0,w=0,A=0;c.sort(L1);for(let M=0,b=c.length;M<b;M++){let I=c[M],P=I.color,L=I.intensity,N=I.distance,z=I.shadow&&I.shadow.map?I.shadow.map.texture:null;if(I.isAmbientLight)h+=P.r*L,u+=P.g*L,f+=P.b*L;else if(I.isLightProbe){for(let F=0;F<9;F++)n.probe[F].addScaledVector(I.sh.coefficients[F],L);A++}else if(I.isDirectionalLight){let F=t.get(I);if(F.color.copy(I.color).multiplyScalar(I.intensity),I.castShadow){let q=I.shadow,H=e.get(I);H.shadowIntensity=q.intensity,H.shadowBias=q.bias,H.shadowNormalBias=q.normalBias,H.shadowRadius=q.radius,H.shadowMapSize=q.mapSize,n.directionalShadow[d]=H,n.directionalShadowMap[d]=z,n.directionalShadowMatrix[d]=I.shadow.matrix,y++}n.directional[d]=F,d++}else if(I.isSpotLight){let F=t.get(I);F.position.setFromMatrixPosition(I.matrixWorld),F.color.copy(P).multiplyScalar(L),F.distance=N,F.coneCos=Math.cos(I.angle),F.penumbraCos=Math.cos(I.angle*(1-I.penumbra)),F.decay=I.decay,n.spot[v]=F;let q=I.shadow;if(I.map&&(n.spotLightMap[E]=I.map,E++,q.updateMatrices(I),I.castShadow&&w++),n.spotLightMatrix[v]=q.matrix,I.castShadow){let H=e.get(I);H.shadowIntensity=q.intensity,H.shadowBias=q.bias,H.shadowNormalBias=q.normalBias,H.shadowRadius=q.radius,H.shadowMapSize=q.mapSize,n.spotShadow[v]=H,n.spotShadowMap[v]=z,x++}v++}else if(I.isRectAreaLight){let F=t.get(I);F.color.copy(P).multiplyScalar(L),F.halfWidth.set(I.width*.5,0,0),F.halfHeight.set(0,I.height*.5,0),n.rectArea[m]=F,m++}else if(I.isPointLight){let F=t.get(I);if(F.color.copy(I.color).multiplyScalar(I.intensity),F.distance=I.distance,F.decay=I.decay,I.castShadow){let q=I.shadow,H=e.get(I);H.shadowIntensity=q.intensity,H.shadowBias=q.bias,H.shadowNormalBias=q.normalBias,H.shadowRadius=q.radius,H.shadowMapSize=q.mapSize,H.shadowCameraNear=q.camera.near,H.shadowCameraFar=q.camera.far,n.pointShadow[g]=H,n.pointShadowMap[g]=z,n.pointShadowMatrix[g]=I.shadow.matrix,_++}n.point[g]=F,g++}else if(I.isHemisphereLight){let F=t.get(I);F.skyColor.copy(I.color).multiplyScalar(L),F.groundColor.copy(I.groundColor).multiplyScalar(L),n.hemi[p]=F,p++}}m>0&&(s.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=it.LTC_FLOAT_1,n.rectAreaLTC2=it.LTC_FLOAT_2):(n.rectAreaLTC1=it.LTC_HALF_1,n.rectAreaLTC2=it.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=f;let R=n.hash;(R.directionalLength!==d||R.pointLength!==g||R.spotLength!==v||R.rectAreaLength!==m||R.hemiLength!==p||R.numDirectionalShadows!==y||R.numPointShadows!==_||R.numSpotShadows!==x||R.numSpotMaps!==E||R.numLightProbes!==A)&&(n.directional.length=d,n.spot.length=v,n.rectArea.length=m,n.point.length=g,n.hemi.length=p,n.directionalShadow.length=y,n.directionalShadowMap.length=y,n.pointShadow.length=_,n.pointShadowMap.length=_,n.spotShadow.length=x,n.spotShadowMap.length=x,n.directionalShadowMatrix.length=y,n.pointShadowMatrix.length=_,n.spotLightMatrix.length=x+E-w,n.spotLightMap.length=E,n.numSpotLightShadowsWithMaps=w,n.numLightProbes=A,R.directionalLength=d,R.pointLength=g,R.spotLength=v,R.rectAreaLength=m,R.hemiLength=p,R.numDirectionalShadows=y,R.numPointShadows=_,R.numSpotShadows=x,R.numSpotMaps=E,R.numLightProbes=A,n.version=I1++)}function l(c,h){let u=0,f=0,d=0,g=0,v=0,m=h.matrixWorldInverse;for(let p=0,y=c.length;p<y;p++){let _=c[p];if(_.isDirectionalLight){let x=n.directional[u];x.direction.setFromMatrixPosition(_.matrixWorld),i.setFromMatrixPosition(_.target.matrixWorld),x.direction.sub(i),x.direction.transformDirection(m),u++}else if(_.isSpotLight){let x=n.spot[d];x.position.setFromMatrixPosition(_.matrixWorld),x.position.applyMatrix4(m),x.direction.setFromMatrixPosition(_.matrixWorld),i.setFromMatrixPosition(_.target.matrixWorld),x.direction.sub(i),x.direction.transformDirection(m),d++}else if(_.isRectAreaLight){let x=n.rectArea[g];x.position.setFromMatrixPosition(_.matrixWorld),x.position.applyMatrix4(m),a.identity(),r.copy(_.matrixWorld),r.premultiply(m),a.extractRotation(r),x.halfWidth.set(_.width*.5,0,0),x.halfHeight.set(0,_.height*.5,0),x.halfWidth.applyMatrix4(a),x.halfHeight.applyMatrix4(a),g++}else if(_.isPointLight){let x=n.point[f];x.position.setFromMatrixPosition(_.matrixWorld),x.position.applyMatrix4(m),f++}else if(_.isHemisphereLight){let x=n.hemi[v];x.direction.setFromMatrixPosition(_.matrixWorld),x.direction.transformDirection(m),v++}}}return{setup:o,setupView:l,state:n}}function O0(s){let t=new D1(s),e=[],n=[];function i(h){c.camera=h,e.length=0,n.length=0}function r(h){e.push(h)}function a(h){n.push(h)}function o(){t.setup(e)}function l(h){t.setupView(e,h)}let c={lightsArray:e,shadowsArray:n,camera:null,lights:t,transmissionRenderTarget:{}};return{init:i,state:c,setupLights:o,setupLightsView:l,pushLight:r,pushShadow:a}}function U1(s){let t=new WeakMap;function e(i,r=0){let a=t.get(i),o;return a===void 0?(o=new O0(s),t.set(i,[o])):r>=a.length?(o=new O0(s),a.push(o)):o=a[r],o}function n(){t=new WeakMap}return{get:e,dispose:n}}var N1=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,k1=`uniform sampler2D shadow_pass;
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
}`;function O1(s,t,e){let n=new ys,i=new vt,r=new vt,a=new re,o=new Ea({depthPacking:jh}),l=new Aa,c={},h=e.maxTextureSize,u={[wn]:Oe,[Oe]:wn,[Be]:Be},f=new de({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new vt},radius:{value:4}},vertexShader:N1,fragmentShader:k1}),d=f.clone();d.defines.HORIZONTAL_PASS=1;let g=new Me;g.setAttribute("position",new se(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let v=new ue(g,f),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Yl;let p=this.type;this.render=function(w,A,R){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||w.length===0)return;let M=s.getRenderTarget(),b=s.getActiveCubeFace(),I=s.getActiveMipmapLevel(),P=s.state;P.setBlending(jn),P.buffers.color.setClear(1,1,1,1),P.buffers.depth.setTest(!0),P.setScissorTest(!1);let L=p!==Dn&&this.type===Dn,N=p===Dn&&this.type!==Dn;for(let z=0,F=w.length;z<F;z++){let q=w[z],H=q.shadow;if(H===void 0){console.warn("THREE.WebGLShadowMap:",q,"has no shadow.");continue}if(H.autoUpdate===!1&&H.needsUpdate===!1)continue;i.copy(H.mapSize);let Q=H.getFrameExtents();if(i.multiply(Q),r.copy(H.mapSize),(i.x>h||i.y>h)&&(i.x>h&&(r.x=Math.floor(h/Q.x),i.x=r.x*Q.x,H.mapSize.x=r.x),i.y>h&&(r.y=Math.floor(h/Q.y),i.y=r.y*Q.y,H.mapSize.y=r.y)),H.map===null||L===!0||N===!0){let nt=this.type!==Dn?{minFilter:Je,magFilter:Je}:{};H.map!==null&&H.map.dispose(),H.map=new dn(i.x,i.y,nt),H.map.texture.name=q.name+".shadowMap",H.camera.updateProjectionMatrix()}s.setRenderTarget(H.map),s.clear();let ot=H.getViewportCount();for(let nt=0;nt<ot;nt++){let Dt=H.getViewport(nt);a.set(r.x*Dt.x,r.y*Dt.y,r.x*Dt.z,r.y*Dt.w),P.viewport(a),H.updateMatrices(q,nt),n=H.getFrustum(),x(A,R,H.camera,q,this.type)}H.isPointLightShadow!==!0&&this.type===Dn&&y(H,R),H.needsUpdate=!1}p=this.type,m.needsUpdate=!1,s.setRenderTarget(M,b,I)};function y(w,A){let R=t.update(v);f.defines.VSM_SAMPLES!==w.blurSamples&&(f.defines.VSM_SAMPLES=w.blurSamples,d.defines.VSM_SAMPLES=w.blurSamples,f.needsUpdate=!0,d.needsUpdate=!0),w.mapPass===null&&(w.mapPass=new dn(i.x,i.y)),f.uniforms.shadow_pass.value=w.map.texture,f.uniforms.resolution.value=w.mapSize,f.uniforms.radius.value=w.radius,s.setRenderTarget(w.mapPass),s.clear(),s.renderBufferDirect(A,null,R,f,v,null),d.uniforms.shadow_pass.value=w.mapPass.texture,d.uniforms.resolution.value=w.mapSize,d.uniforms.radius.value=w.radius,s.setRenderTarget(w.map),s.clear(),s.renderBufferDirect(A,null,R,d,v,null)}function _(w,A,R,M){let b=null,I=R.isPointLight===!0?w.customDistanceMaterial:w.customDepthMaterial;if(I!==void 0)b=I;else if(b=R.isPointLight===!0?l:o,s.localClippingEnabled&&A.clipShadows===!0&&Array.isArray(A.clippingPlanes)&&A.clippingPlanes.length!==0||A.displacementMap&&A.displacementScale!==0||A.alphaMap&&A.alphaTest>0||A.map&&A.alphaTest>0){let P=b.uuid,L=A.uuid,N=c[P];N===void 0&&(N={},c[P]=N);let z=N[L];z===void 0&&(z=b.clone(),N[L]=z,A.addEventListener("dispose",E)),b=z}if(b.visible=A.visible,b.wireframe=A.wireframe,M===Dn?b.side=A.shadowSide!==null?A.shadowSide:A.side:b.side=A.shadowSide!==null?A.shadowSide:u[A.side],b.alphaMap=A.alphaMap,b.alphaTest=A.alphaTest,b.map=A.map,b.clipShadows=A.clipShadows,b.clippingPlanes=A.clippingPlanes,b.clipIntersection=A.clipIntersection,b.displacementMap=A.displacementMap,b.displacementScale=A.displacementScale,b.displacementBias=A.displacementBias,b.wireframeLinewidth=A.wireframeLinewidth,b.linewidth=A.linewidth,R.isPointLight===!0&&b.isMeshDistanceMaterial===!0){let P=s.properties.get(b);P.light=R}return b}function x(w,A,R,M,b){if(w.visible===!1)return;if(w.layers.test(A.layers)&&(w.isMesh||w.isLine||w.isPoints)&&(w.castShadow||w.receiveShadow&&b===Dn)&&(!w.frustumCulled||n.intersectsObject(w))){w.modelViewMatrix.multiplyMatrices(R.matrixWorldInverse,w.matrixWorld);let L=t.update(w),N=w.material;if(Array.isArray(N)){let z=L.groups;for(let F=0,q=z.length;F<q;F++){let H=z[F],Q=N[H.materialIndex];if(Q&&Q.visible){let ot=_(w,Q,M,b);w.onBeforeShadow(s,w,A,R,L,ot,H),s.renderBufferDirect(R,null,L,ot,w,H),w.onAfterShadow(s,w,A,R,L,ot,H)}}}else if(N.visible){let z=_(w,N,M,b);w.onBeforeShadow(s,w,A,R,L,z,null),s.renderBufferDirect(R,null,L,z,w,null),w.onAfterShadow(s,w,A,R,L,z,null)}}let P=w.children;for(let L=0,N=P.length;L<N;L++)x(P[L],A,R,M,b)}function E(w){w.target.removeEventListener("dispose",E);for(let R in c){let M=c[R],b=w.target.uuid;b in M&&(M[b].dispose(),delete M[b])}}}var B1={[Va]:Ga,[Wa]:Ya,[qa]:$a,[Ui]:Xa,[Ga]:Va,[Ya]:Wa,[$a]:qa,[Xa]:Ui};function F1(s,t){function e(){let k=!1,rt=new re,Y=null,Z=new re(0,0,0,0);return{setMask:function(ht){Y!==ht&&!k&&(s.colorMask(ht,ht,ht,ht),Y=ht)},setLocked:function(ht){k=ht},setClear:function(ht,ct,Ft,be,He){He===!0&&(ht*=be,ct*=be,Ft*=be),rt.set(ht,ct,Ft,be),Z.equals(rt)===!1&&(s.clearColor(ht,ct,Ft,be),Z.copy(rt))},reset:function(){k=!1,Y=null,Z.set(-1,0,0,0)}}}function n(){let k=!1,rt=!1,Y=null,Z=null,ht=null;return{setReversed:function(ct){if(rt!==ct){let Ft=t.get("EXT_clip_control");rt?Ft.clipControlEXT(Ft.LOWER_LEFT_EXT,Ft.ZERO_TO_ONE_EXT):Ft.clipControlEXT(Ft.LOWER_LEFT_EXT,Ft.NEGATIVE_ONE_TO_ONE_EXT);let be=ht;ht=null,this.setClear(be)}rt=ct},getReversed:function(){return rt},setTest:function(ct){ct?st(s.DEPTH_TEST):bt(s.DEPTH_TEST)},setMask:function(ct){Y!==ct&&!k&&(s.depthMask(ct),Y=ct)},setFunc:function(ct){if(rt&&(ct=B1[ct]),Z!==ct){switch(ct){case Va:s.depthFunc(s.NEVER);break;case Ga:s.depthFunc(s.ALWAYS);break;case Wa:s.depthFunc(s.LESS);break;case Ui:s.depthFunc(s.LEQUAL);break;case qa:s.depthFunc(s.EQUAL);break;case Xa:s.depthFunc(s.GEQUAL);break;case Ya:s.depthFunc(s.GREATER);break;case $a:s.depthFunc(s.NOTEQUAL);break;default:s.depthFunc(s.LEQUAL)}Z=ct}},setLocked:function(ct){k=ct},setClear:function(ct){ht!==ct&&(rt&&(ct=1-ct),s.clearDepth(ct),ht=ct)},reset:function(){k=!1,Y=null,Z=null,ht=null,rt=!1}}}function i(){let k=!1,rt=null,Y=null,Z=null,ht=null,ct=null,Ft=null,be=null,He=null;return{setTest:function(ce){k||(ce?st(s.STENCIL_TEST):bt(s.STENCIL_TEST))},setMask:function(ce){rt!==ce&&!k&&(s.stencilMask(ce),rt=ce)},setFunc:function(ce,_n,Hn){(Y!==ce||Z!==_n||ht!==Hn)&&(s.stencilFunc(ce,_n,Hn),Y=ce,Z=_n,ht=Hn)},setOp:function(ce,_n,Hn){(ct!==ce||Ft!==_n||be!==Hn)&&(s.stencilOp(ce,_n,Hn),ct=ce,Ft=_n,be=Hn)},setLocked:function(ce){k=ce},setClear:function(ce){He!==ce&&(s.clearStencil(ce),He=ce)},reset:function(){k=!1,rt=null,Y=null,Z=null,ht=null,ct=null,Ft=null,be=null,He=null}}}let r=new e,a=new n,o=new i,l=new WeakMap,c=new WeakMap,h={},u={},f=new WeakMap,d=[],g=null,v=!1,m=null,p=null,y=null,_=null,x=null,E=null,w=null,A=new Pt(0,0,0),R=0,M=!1,b=null,I=null,P=null,L=null,N=null,z=s.getParameter(s.MAX_COMBINED_TEXTURE_IMAGE_UNITS),F=!1,q=0,H=s.getParameter(s.VERSION);H.indexOf("WebGL")!==-1?(q=parseFloat(/^WebGL (\d)/.exec(H)[1]),F=q>=1):H.indexOf("OpenGL ES")!==-1&&(q=parseFloat(/^OpenGL ES (\d)/.exec(H)[1]),F=q>=2);let Q=null,ot={},nt=s.getParameter(s.SCISSOR_BOX),Dt=s.getParameter(s.VIEWPORT),qt=new re().fromArray(nt),X=new re().fromArray(Dt);function j(k,rt,Y,Z){let ht=new Uint8Array(4),ct=s.createTexture();s.bindTexture(k,ct),s.texParameteri(k,s.TEXTURE_MIN_FILTER,s.NEAREST),s.texParameteri(k,s.TEXTURE_MAG_FILTER,s.NEAREST);for(let Ft=0;Ft<Y;Ft++)k===s.TEXTURE_3D||k===s.TEXTURE_2D_ARRAY?s.texImage3D(rt,0,s.RGBA,1,1,Z,0,s.RGBA,s.UNSIGNED_BYTE,ht):s.texImage2D(rt+Ft,0,s.RGBA,1,1,0,s.RGBA,s.UNSIGNED_BYTE,ht);return ct}let gt={};gt[s.TEXTURE_2D]=j(s.TEXTURE_2D,s.TEXTURE_2D,1),gt[s.TEXTURE_CUBE_MAP]=j(s.TEXTURE_CUBE_MAP,s.TEXTURE_CUBE_MAP_POSITIVE_X,6),gt[s.TEXTURE_2D_ARRAY]=j(s.TEXTURE_2D_ARRAY,s.TEXTURE_2D_ARRAY,1,1),gt[s.TEXTURE_3D]=j(s.TEXTURE_3D,s.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),st(s.DEPTH_TEST),a.setFunc(Ui),Kt(!1),Zt(Xl),st(s.CULL_FACE),U(jn);function st(k){h[k]!==!0&&(s.enable(k),h[k]=!0)}function bt(k){h[k]!==!1&&(s.disable(k),h[k]=!1)}function Ct(k,rt){return u[k]!==rt?(s.bindFramebuffer(k,rt),u[k]=rt,k===s.DRAW_FRAMEBUFFER&&(u[s.FRAMEBUFFER]=rt),k===s.FRAMEBUFFER&&(u[s.DRAW_FRAMEBUFFER]=rt),!0):!1}function $t(k,rt){let Y=d,Z=!1;if(k){Y=f.get(rt),Y===void 0&&(Y=[],f.set(rt,Y));let ht=k.textures;if(Y.length!==ht.length||Y[0]!==s.COLOR_ATTACHMENT0){for(let ct=0,Ft=ht.length;ct<Ft;ct++)Y[ct]=s.COLOR_ATTACHMENT0+ct;Y.length=ht.length,Z=!0}}else Y[0]!==s.BACK&&(Y[0]=s.BACK,Z=!0);Z&&s.drawBuffers(Y)}function ye(k){return g!==k?(s.useProgram(k),g=k,!0):!1}let jt={[fi]:s.FUNC_ADD,[Eh]:s.FUNC_SUBTRACT,[Ah]:s.FUNC_REVERSE_SUBTRACT};jt[Rh]=s.MIN,jt[Ch]=s.MAX;let Te={[Ha]:s.ZERO,[bs]:s.ONE,[Ph]:s.SRC_COLOR,[la]:s.SRC_ALPHA,[kh]:s.SRC_ALPHA_SATURATE,[Uh]:s.DST_COLOR,[Lh]:s.DST_ALPHA,[Ih]:s.ONE_MINUS_SRC_COLOR,[Di]:s.ONE_MINUS_SRC_ALPHA,[Nh]:s.ONE_MINUS_DST_COLOR,[Dh]:s.ONE_MINUS_DST_ALPHA,[Oh]:s.CONSTANT_COLOR,[Bh]:s.ONE_MINUS_CONSTANT_COLOR,[Fh]:s.CONSTANT_ALPHA,[zh]:s.ONE_MINUS_CONSTANT_ALPHA};function U(k,rt,Y,Z,ht,ct,Ft,be,He,ce){if(k===jn){v===!0&&(bt(s.BLEND),v=!1);return}if(v===!1&&(st(s.BLEND),v=!0),k!==xr){if(k!==m||ce!==M){if((p!==fi||x!==fi)&&(s.blendEquation(s.FUNC_ADD),p=fi,x=fi),ce)switch(k){case Li:s.blendFuncSeparate(s.ONE,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case Vi:s.blendFunc(s.ONE,s.ONE);break;case $l:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case Kl:s.blendFuncSeparate(s.ZERO,s.SRC_COLOR,s.ZERO,s.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",k);break}else switch(k){case Li:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case Vi:s.blendFunc(s.SRC_ALPHA,s.ONE);break;case $l:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case Kl:s.blendFunc(s.ZERO,s.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",k);break}y=null,_=null,E=null,w=null,A.set(0,0,0),R=0,m=k,M=ce}return}ht=ht||rt,ct=ct||Y,Ft=Ft||Z,(rt!==p||ht!==x)&&(s.blendEquationSeparate(jt[rt],jt[ht]),p=rt,x=ht),(Y!==y||Z!==_||ct!==E||Ft!==w)&&(s.blendFuncSeparate(Te[Y],Te[Z],Te[ct],Te[Ft]),y=Y,_=Z,E=ct,w=Ft),(be.equals(A)===!1||He!==R)&&(s.blendColor(be.r,be.g,be.b,He),A.copy(be),R=He),m=k,M=!1}function cn(k,rt){k.side===Be?bt(s.CULL_FACE):st(s.CULL_FACE);let Y=k.side===Oe;rt&&(Y=!Y),Kt(Y),k.blending===Li&&k.transparent===!1?U(jn):U(k.blending,k.blendEquation,k.blendSrc,k.blendDst,k.blendEquationAlpha,k.blendSrcAlpha,k.blendDstAlpha,k.blendColor,k.blendAlpha,k.premultipliedAlpha),a.setFunc(k.depthFunc),a.setTest(k.depthTest),a.setMask(k.depthWrite),r.setMask(k.colorWrite);let Z=k.stencilWrite;o.setTest(Z),Z&&(o.setMask(k.stencilWriteMask),o.setFunc(k.stencilFunc,k.stencilRef,k.stencilFuncMask),o.setOp(k.stencilFail,k.stencilZFail,k.stencilZPass)),me(k.polygonOffset,k.polygonOffsetFactor,k.polygonOffsetUnits),k.alphaToCoverage===!0?st(s.SAMPLE_ALPHA_TO_COVERAGE):bt(s.SAMPLE_ALPHA_TO_COVERAGE)}function Kt(k){b!==k&&(k?s.frontFace(s.CW):s.frontFace(s.CCW),b=k)}function Zt(k){k!==wh?(st(s.CULL_FACE),k!==I&&(k===Xl?s.cullFace(s.BACK):k===Th?s.cullFace(s.FRONT):s.cullFace(s.FRONT_AND_BACK))):bt(s.CULL_FACE),I=k}function St(k){k!==P&&(F&&s.lineWidth(k),P=k)}function me(k,rt,Y){k?(st(s.POLYGON_OFFSET_FILL),(L!==rt||N!==Y)&&(s.polygonOffset(rt,Y),L=rt,N=Y)):bt(s.POLYGON_OFFSET_FILL)}function Mt(k){k?st(s.SCISSOR_TEST):bt(s.SCISSOR_TEST)}function C(k){k===void 0&&(k=s.TEXTURE0+z-1),Q!==k&&(s.activeTexture(k),Q=k)}function S(k,rt,Y){Y===void 0&&(Q===null?Y=s.TEXTURE0+z-1:Y=Q);let Z=ot[Y];Z===void 0&&(Z={type:void 0,texture:void 0},ot[Y]=Z),(Z.type!==k||Z.texture!==rt)&&(Q!==Y&&(s.activeTexture(Y),Q=Y),s.bindTexture(k,rt||gt[k]),Z.type=k,Z.texture=rt)}function V(){let k=ot[Q];k!==void 0&&k.type!==void 0&&(s.bindTexture(k.type,null),k.type=void 0,k.texture=void 0)}function K(){try{s.compressedTexImage2D.apply(s,arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function J(){try{s.compressedTexImage3D.apply(s,arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function $(){try{s.texSubImage2D.apply(s,arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function _t(){try{s.texSubImage3D.apply(s,arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function lt(){try{s.compressedTexSubImage2D.apply(s,arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function ft(){try{s.compressedTexSubImage3D.apply(s,arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function te(){try{s.texStorage2D.apply(s,arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function et(){try{s.texStorage3D.apply(s,arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function dt(){try{s.texImage2D.apply(s,arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function At(){try{s.texImage3D.apply(s,arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function Ut(k){qt.equals(k)===!1&&(s.scissor(k.x,k.y,k.z,k.w),qt.copy(k))}function pt(k){X.equals(k)===!1&&(s.viewport(k.x,k.y,k.z,k.w),X.copy(k))}function Jt(k,rt){let Y=c.get(rt);Y===void 0&&(Y=new WeakMap,c.set(rt,Y));let Z=Y.get(k);Z===void 0&&(Z=s.getUniformBlockIndex(rt,k.name),Y.set(k,Z))}function Ht(k,rt){let Z=c.get(rt).get(k);l.get(rt)!==Z&&(s.uniformBlockBinding(rt,Z,k.__bindingPointIndex),l.set(rt,Z))}function pe(){s.disable(s.BLEND),s.disable(s.CULL_FACE),s.disable(s.DEPTH_TEST),s.disable(s.POLYGON_OFFSET_FILL),s.disable(s.SCISSOR_TEST),s.disable(s.STENCIL_TEST),s.disable(s.SAMPLE_ALPHA_TO_COVERAGE),s.blendEquation(s.FUNC_ADD),s.blendFunc(s.ONE,s.ZERO),s.blendFuncSeparate(s.ONE,s.ZERO,s.ONE,s.ZERO),s.blendColor(0,0,0,0),s.colorMask(!0,!0,!0,!0),s.clearColor(0,0,0,0),s.depthMask(!0),s.depthFunc(s.LESS),a.setReversed(!1),s.clearDepth(1),s.stencilMask(4294967295),s.stencilFunc(s.ALWAYS,0,4294967295),s.stencilOp(s.KEEP,s.KEEP,s.KEEP),s.clearStencil(0),s.cullFace(s.BACK),s.frontFace(s.CCW),s.polygonOffset(0,0),s.activeTexture(s.TEXTURE0),s.bindFramebuffer(s.FRAMEBUFFER,null),s.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),s.bindFramebuffer(s.READ_FRAMEBUFFER,null),s.useProgram(null),s.lineWidth(1),s.scissor(0,0,s.canvas.width,s.canvas.height),s.viewport(0,0,s.canvas.width,s.canvas.height),h={},Q=null,ot={},u={},f=new WeakMap,d=[],g=null,v=!1,m=null,p=null,y=null,_=null,x=null,E=null,w=null,A=new Pt(0,0,0),R=0,M=!1,b=null,I=null,P=null,L=null,N=null,qt.set(0,0,s.canvas.width,s.canvas.height),X.set(0,0,s.canvas.width,s.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:st,disable:bt,bindFramebuffer:Ct,drawBuffers:$t,useProgram:ye,setBlending:U,setMaterial:cn,setFlipSided:Kt,setCullFace:Zt,setLineWidth:St,setPolygonOffset:me,setScissorTest:Mt,activeTexture:C,bindTexture:S,unbindTexture:V,compressedTexImage2D:K,compressedTexImage3D:J,texImage2D:dt,texImage3D:At,updateUBOMapping:Jt,uniformBlockBinding:Ht,texStorage2D:te,texStorage3D:et,texSubImage2D:$,texSubImage3D:_t,compressedTexSubImage2D:lt,compressedTexSubImage3D:ft,scissor:Ut,viewport:pt,reset:pe}}function z1(s,t,e,n,i,r,a){let o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new vt,h=new WeakMap,u,f=new WeakMap,d=!1;try{d=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(C,S){return d?new OffscreenCanvas(C,S):Ks("canvas")}function v(C,S,V){let K=1,J=Mt(C);if((J.width>V||J.height>V)&&(K=V/Math.max(J.width,J.height)),K<1)if(typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&C instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&C instanceof ImageBitmap||typeof VideoFrame<"u"&&C instanceof VideoFrame){let $=Math.floor(K*J.width),_t=Math.floor(K*J.height);u===void 0&&(u=g($,_t));let lt=S?g($,_t):u;return lt.width=$,lt.height=_t,lt.getContext("2d").drawImage(C,0,0,$,_t),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+J.width+"x"+J.height+") to ("+$+"x"+_t+")."),lt}else return"data"in C&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+J.width+"x"+J.height+")."),C;return C}function m(C){return C.generateMipmaps}function p(C){s.generateMipmap(C)}function y(C){return C.isWebGLCubeRenderTarget?s.TEXTURE_CUBE_MAP:C.isWebGL3DRenderTarget?s.TEXTURE_3D:C.isWebGLArrayRenderTarget||C.isCompressedArrayTexture?s.TEXTURE_2D_ARRAY:s.TEXTURE_2D}function _(C,S,V,K,J=!1){if(C!==null){if(s[C]!==void 0)return s[C];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+C+"'")}let $=S;if(S===s.RED&&(V===s.FLOAT&&($=s.R32F),V===s.HALF_FLOAT&&($=s.R16F),V===s.UNSIGNED_BYTE&&($=s.R8)),S===s.RED_INTEGER&&(V===s.UNSIGNED_BYTE&&($=s.R8UI),V===s.UNSIGNED_SHORT&&($=s.R16UI),V===s.UNSIGNED_INT&&($=s.R32UI),V===s.BYTE&&($=s.R8I),V===s.SHORT&&($=s.R16I),V===s.INT&&($=s.R32I)),S===s.RG&&(V===s.FLOAT&&($=s.RG32F),V===s.HALF_FLOAT&&($=s.RG16F),V===s.UNSIGNED_BYTE&&($=s.RG8)),S===s.RG_INTEGER&&(V===s.UNSIGNED_BYTE&&($=s.RG8UI),V===s.UNSIGNED_SHORT&&($=s.RG16UI),V===s.UNSIGNED_INT&&($=s.RG32UI),V===s.BYTE&&($=s.RG8I),V===s.SHORT&&($=s.RG16I),V===s.INT&&($=s.RG32I)),S===s.RGB_INTEGER&&(V===s.UNSIGNED_BYTE&&($=s.RGB8UI),V===s.UNSIGNED_SHORT&&($=s.RGB16UI),V===s.UNSIGNED_INT&&($=s.RGB32UI),V===s.BYTE&&($=s.RGB8I),V===s.SHORT&&($=s.RGB16I),V===s.INT&&($=s.RGB32I)),S===s.RGBA_INTEGER&&(V===s.UNSIGNED_BYTE&&($=s.RGBA8UI),V===s.UNSIGNED_SHORT&&($=s.RGBA16UI),V===s.UNSIGNED_INT&&($=s.RGBA32UI),V===s.BYTE&&($=s.RGBA8I),V===s.SHORT&&($=s.RGBA16I),V===s.INT&&($=s.RGBA32I)),S===s.RGB&&V===s.UNSIGNED_INT_5_9_9_9_REV&&($=s.RGB9_E5),S===s.RGBA){let _t=J?Ys:ne.getTransfer(K);V===s.FLOAT&&($=s.RGBA32F),V===s.HALF_FLOAT&&($=s.RGBA16F),V===s.UNSIGNED_BYTE&&($=_t===he?s.SRGB8_ALPHA8:s.RGBA8),V===s.UNSIGNED_SHORT_4_4_4_4&&($=s.RGBA4),V===s.UNSIGNED_SHORT_5_5_5_1&&($=s.RGB5_A1)}return($===s.R16F||$===s.R32F||$===s.RG16F||$===s.RG32F||$===s.RGBA16F||$===s.RGBA32F)&&t.get("EXT_color_buffer_float"),$}function x(C,S){let V;return C?S===null||S===xi||S===qi?V=s.DEPTH24_STENCIL8:S===vn?V=s.DEPTH32F_STENCIL8:S===Ss&&(V=s.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):S===null||S===xi||S===qi?V=s.DEPTH_COMPONENT24:S===vn?V=s.DEPTH_COMPONENT32F:S===Ss&&(V=s.DEPTH_COMPONENT16),V}function E(C,S){return m(C)===!0||C.isFramebufferTexture&&C.minFilter!==Je&&C.minFilter!==Qe?Math.log2(Math.max(S.width,S.height))+1:C.mipmaps!==void 0&&C.mipmaps.length>0?C.mipmaps.length:C.isCompressedTexture&&Array.isArray(C.image)?S.mipmaps.length:1}function w(C){let S=C.target;S.removeEventListener("dispose",w),R(S),S.isVideoTexture&&h.delete(S)}function A(C){let S=C.target;S.removeEventListener("dispose",A),b(S)}function R(C){let S=n.get(C);if(S.__webglInit===void 0)return;let V=C.source,K=f.get(V);if(K){let J=K[S.__cacheKey];J.usedTimes--,J.usedTimes===0&&M(C),Object.keys(K).length===0&&f.delete(V)}n.remove(C)}function M(C){let S=n.get(C);s.deleteTexture(S.__webglTexture);let V=C.source,K=f.get(V);delete K[S.__cacheKey],a.memory.textures--}function b(C){let S=n.get(C);if(C.depthTexture&&(C.depthTexture.dispose(),n.remove(C.depthTexture)),C.isWebGLCubeRenderTarget)for(let K=0;K<6;K++){if(Array.isArray(S.__webglFramebuffer[K]))for(let J=0;J<S.__webglFramebuffer[K].length;J++)s.deleteFramebuffer(S.__webglFramebuffer[K][J]);else s.deleteFramebuffer(S.__webglFramebuffer[K]);S.__webglDepthbuffer&&s.deleteRenderbuffer(S.__webglDepthbuffer[K])}else{if(Array.isArray(S.__webglFramebuffer))for(let K=0;K<S.__webglFramebuffer.length;K++)s.deleteFramebuffer(S.__webglFramebuffer[K]);else s.deleteFramebuffer(S.__webglFramebuffer);if(S.__webglDepthbuffer&&s.deleteRenderbuffer(S.__webglDepthbuffer),S.__webglMultisampledFramebuffer&&s.deleteFramebuffer(S.__webglMultisampledFramebuffer),S.__webglColorRenderbuffer)for(let K=0;K<S.__webglColorRenderbuffer.length;K++)S.__webglColorRenderbuffer[K]&&s.deleteRenderbuffer(S.__webglColorRenderbuffer[K]);S.__webglDepthRenderbuffer&&s.deleteRenderbuffer(S.__webglDepthRenderbuffer)}let V=C.textures;for(let K=0,J=V.length;K<J;K++){let $=n.get(V[K]);$.__webglTexture&&(s.deleteTexture($.__webglTexture),a.memory.textures--),n.remove(V[K])}n.remove(C)}let I=0;function P(){I=0}function L(){let C=I;return C>=i.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+C+" texture units while this GPU supports only "+i.maxTextures),I+=1,C}function N(C){let S=[];return S.push(C.wrapS),S.push(C.wrapT),S.push(C.wrapR||0),S.push(C.magFilter),S.push(C.minFilter),S.push(C.anisotropy),S.push(C.internalFormat),S.push(C.format),S.push(C.type),S.push(C.generateMipmaps),S.push(C.premultiplyAlpha),S.push(C.flipY),S.push(C.unpackAlignment),S.push(C.colorSpace),S.join()}function z(C,S){let V=n.get(C);if(C.isVideoTexture&&St(C),C.isRenderTargetTexture===!1&&C.version>0&&V.__version!==C.version){let K=C.image;if(K===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(K.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{X(V,C,S);return}}e.bindTexture(s.TEXTURE_2D,V.__webglTexture,s.TEXTURE0+S)}function F(C,S){let V=n.get(C);if(C.version>0&&V.__version!==C.version){X(V,C,S);return}e.bindTexture(s.TEXTURE_2D_ARRAY,V.__webglTexture,s.TEXTURE0+S)}function q(C,S){let V=n.get(C);if(C.version>0&&V.__version!==C.version){X(V,C,S);return}e.bindTexture(s.TEXTURE_3D,V.__webglTexture,s.TEXTURE0+S)}function H(C,S){let V=n.get(C);if(C.version>0&&V.__version!==C.version){j(V,C,S);return}e.bindTexture(s.TEXTURE_CUBE_MAP,V.__webglTexture,s.TEXTURE0+S)}let Q={[ca]:s.REPEAT,[ui]:s.CLAMP_TO_EDGE,[ha]:s.MIRRORED_REPEAT},ot={[Je]:s.NEAREST,[Jh]:s.NEAREST_MIPMAP_NEAREST,[yr]:s.NEAREST_MIPMAP_LINEAR,[Qe]:s.LINEAR,[Ja]:s.LINEAR_MIPMAP_NEAREST,[Un]:s.LINEAR_MIPMAP_LINEAR},nt={[n0]:s.NEVER,[l0]:s.ALWAYS,[i0]:s.LESS,[oc]:s.LEQUAL,[s0]:s.EQUAL,[o0]:s.GEQUAL,[r0]:s.GREATER,[a0]:s.NOTEQUAL};function Dt(C,S){if(S.type===vn&&t.has("OES_texture_float_linear")===!1&&(S.magFilter===Qe||S.magFilter===Ja||S.magFilter===yr||S.magFilter===Un||S.minFilter===Qe||S.minFilter===Ja||S.minFilter===yr||S.minFilter===Un)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),s.texParameteri(C,s.TEXTURE_WRAP_S,Q[S.wrapS]),s.texParameteri(C,s.TEXTURE_WRAP_T,Q[S.wrapT]),(C===s.TEXTURE_3D||C===s.TEXTURE_2D_ARRAY)&&s.texParameteri(C,s.TEXTURE_WRAP_R,Q[S.wrapR]),s.texParameteri(C,s.TEXTURE_MAG_FILTER,ot[S.magFilter]),s.texParameteri(C,s.TEXTURE_MIN_FILTER,ot[S.minFilter]),S.compareFunction&&(s.texParameteri(C,s.TEXTURE_COMPARE_MODE,s.COMPARE_REF_TO_TEXTURE),s.texParameteri(C,s.TEXTURE_COMPARE_FUNC,nt[S.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(S.magFilter===Je||S.minFilter!==yr&&S.minFilter!==Un||S.type===vn&&t.has("OES_texture_float_linear")===!1)return;if(S.anisotropy>1||n.get(S).__currentAnisotropy){let V=t.get("EXT_texture_filter_anisotropic");s.texParameterf(C,V.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(S.anisotropy,i.getMaxAnisotropy())),n.get(S).__currentAnisotropy=S.anisotropy}}}function qt(C,S){let V=!1;C.__webglInit===void 0&&(C.__webglInit=!0,S.addEventListener("dispose",w));let K=S.source,J=f.get(K);J===void 0&&(J={},f.set(K,J));let $=N(S);if($!==C.__cacheKey){J[$]===void 0&&(J[$]={texture:s.createTexture(),usedTimes:0},a.memory.textures++,V=!0),J[$].usedTimes++;let _t=J[C.__cacheKey];_t!==void 0&&(J[C.__cacheKey].usedTimes--,_t.usedTimes===0&&M(S)),C.__cacheKey=$,C.__webglTexture=J[$].texture}return V}function X(C,S,V){let K=s.TEXTURE_2D;(S.isDataArrayTexture||S.isCompressedArrayTexture)&&(K=s.TEXTURE_2D_ARRAY),S.isData3DTexture&&(K=s.TEXTURE_3D);let J=qt(C,S),$=S.source;e.bindTexture(K,C.__webglTexture,s.TEXTURE0+V);let _t=n.get($);if($.version!==_t.__version||J===!0){e.activeTexture(s.TEXTURE0+V);let lt=ne.getPrimaries(ne.workingColorSpace),ft=S.colorSpace===Rn?null:ne.getPrimaries(S.colorSpace),te=S.colorSpace===Rn||lt===ft?s.NONE:s.BROWSER_DEFAULT_WEBGL;s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,S.flipY),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),s.pixelStorei(s.UNPACK_ALIGNMENT,S.unpackAlignment),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,te);let et=v(S.image,!1,i.maxTextureSize);et=me(S,et);let dt=r.convert(S.format,S.colorSpace),At=r.convert(S.type),Ut=_(S.internalFormat,dt,At,S.colorSpace,S.isVideoTexture);Dt(K,S);let pt,Jt=S.mipmaps,Ht=S.isVideoTexture!==!0,pe=_t.__version===void 0||J===!0,k=$.dataReady,rt=E(S,et);if(S.isDepthTexture)Ut=x(S.format===Ni,S.type),pe&&(Ht?e.texStorage2D(s.TEXTURE_2D,1,Ut,et.width,et.height):e.texImage2D(s.TEXTURE_2D,0,Ut,et.width,et.height,0,dt,At,null));else if(S.isDataTexture)if(Jt.length>0){Ht&&pe&&e.texStorage2D(s.TEXTURE_2D,rt,Ut,Jt[0].width,Jt[0].height);for(let Y=0,Z=Jt.length;Y<Z;Y++)pt=Jt[Y],Ht?k&&e.texSubImage2D(s.TEXTURE_2D,Y,0,0,pt.width,pt.height,dt,At,pt.data):e.texImage2D(s.TEXTURE_2D,Y,Ut,pt.width,pt.height,0,dt,At,pt.data);S.generateMipmaps=!1}else Ht?(pe&&e.texStorage2D(s.TEXTURE_2D,rt,Ut,et.width,et.height),k&&e.texSubImage2D(s.TEXTURE_2D,0,0,0,et.width,et.height,dt,At,et.data)):e.texImage2D(s.TEXTURE_2D,0,Ut,et.width,et.height,0,dt,At,et.data);else if(S.isCompressedTexture)if(S.isCompressedArrayTexture){Ht&&pe&&e.texStorage3D(s.TEXTURE_2D_ARRAY,rt,Ut,Jt[0].width,Jt[0].height,et.depth);for(let Y=0,Z=Jt.length;Y<Z;Y++)if(pt=Jt[Y],S.format!==rn)if(dt!==null)if(Ht){if(k)if(S.layerUpdates.size>0){let ht=pc(pt.width,pt.height,S.format,S.type);for(let ct of S.layerUpdates){let Ft=pt.data.subarray(ct*ht/pt.data.BYTES_PER_ELEMENT,(ct+1)*ht/pt.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,Y,0,0,ct,pt.width,pt.height,1,dt,Ft)}S.clearLayerUpdates()}else e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,Y,0,0,0,pt.width,pt.height,et.depth,dt,pt.data)}else e.compressedTexImage3D(s.TEXTURE_2D_ARRAY,Y,Ut,pt.width,pt.height,et.depth,0,pt.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Ht?k&&e.texSubImage3D(s.TEXTURE_2D_ARRAY,Y,0,0,0,pt.width,pt.height,et.depth,dt,At,pt.data):e.texImage3D(s.TEXTURE_2D_ARRAY,Y,Ut,pt.width,pt.height,et.depth,0,dt,At,pt.data)}else{Ht&&pe&&e.texStorage2D(s.TEXTURE_2D,rt,Ut,Jt[0].width,Jt[0].height);for(let Y=0,Z=Jt.length;Y<Z;Y++)pt=Jt[Y],S.format!==rn?dt!==null?Ht?k&&e.compressedTexSubImage2D(s.TEXTURE_2D,Y,0,0,pt.width,pt.height,dt,pt.data):e.compressedTexImage2D(s.TEXTURE_2D,Y,Ut,pt.width,pt.height,0,pt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Ht?k&&e.texSubImage2D(s.TEXTURE_2D,Y,0,0,pt.width,pt.height,dt,At,pt.data):e.texImage2D(s.TEXTURE_2D,Y,Ut,pt.width,pt.height,0,dt,At,pt.data)}else if(S.isDataArrayTexture)if(Ht){if(pe&&e.texStorage3D(s.TEXTURE_2D_ARRAY,rt,Ut,et.width,et.height,et.depth),k)if(S.layerUpdates.size>0){let Y=pc(et.width,et.height,S.format,S.type);for(let Z of S.layerUpdates){let ht=et.data.subarray(Z*Y/et.data.BYTES_PER_ELEMENT,(Z+1)*Y/et.data.BYTES_PER_ELEMENT);e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,Z,et.width,et.height,1,dt,At,ht)}S.clearLayerUpdates()}else e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,0,et.width,et.height,et.depth,dt,At,et.data)}else e.texImage3D(s.TEXTURE_2D_ARRAY,0,Ut,et.width,et.height,et.depth,0,dt,At,et.data);else if(S.isData3DTexture)Ht?(pe&&e.texStorage3D(s.TEXTURE_3D,rt,Ut,et.width,et.height,et.depth),k&&e.texSubImage3D(s.TEXTURE_3D,0,0,0,0,et.width,et.height,et.depth,dt,At,et.data)):e.texImage3D(s.TEXTURE_3D,0,Ut,et.width,et.height,et.depth,0,dt,At,et.data);else if(S.isFramebufferTexture){if(pe)if(Ht)e.texStorage2D(s.TEXTURE_2D,rt,Ut,et.width,et.height);else{let Y=et.width,Z=et.height;for(let ht=0;ht<rt;ht++)e.texImage2D(s.TEXTURE_2D,ht,Ut,Y,Z,0,dt,At,null),Y>>=1,Z>>=1}}else if(Jt.length>0){if(Ht&&pe){let Y=Mt(Jt[0]);e.texStorage2D(s.TEXTURE_2D,rt,Ut,Y.width,Y.height)}for(let Y=0,Z=Jt.length;Y<Z;Y++)pt=Jt[Y],Ht?k&&e.texSubImage2D(s.TEXTURE_2D,Y,0,0,dt,At,pt):e.texImage2D(s.TEXTURE_2D,Y,Ut,dt,At,pt);S.generateMipmaps=!1}else if(Ht){if(pe){let Y=Mt(et);e.texStorage2D(s.TEXTURE_2D,rt,Ut,Y.width,Y.height)}k&&e.texSubImage2D(s.TEXTURE_2D,0,0,0,dt,At,et)}else e.texImage2D(s.TEXTURE_2D,0,Ut,dt,At,et);m(S)&&p(K),_t.__version=$.version,S.onUpdate&&S.onUpdate(S)}C.__version=S.version}function j(C,S,V){if(S.image.length!==6)return;let K=qt(C,S),J=S.source;e.bindTexture(s.TEXTURE_CUBE_MAP,C.__webglTexture,s.TEXTURE0+V);let $=n.get(J);if(J.version!==$.__version||K===!0){e.activeTexture(s.TEXTURE0+V);let _t=ne.getPrimaries(ne.workingColorSpace),lt=S.colorSpace===Rn?null:ne.getPrimaries(S.colorSpace),ft=S.colorSpace===Rn||_t===lt?s.NONE:s.BROWSER_DEFAULT_WEBGL;s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,S.flipY),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),s.pixelStorei(s.UNPACK_ALIGNMENT,S.unpackAlignment),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,ft);let te=S.isCompressedTexture||S.image[0].isCompressedTexture,et=S.image[0]&&S.image[0].isDataTexture,dt=[];for(let Z=0;Z<6;Z++)!te&&!et?dt[Z]=v(S.image[Z],!0,i.maxCubemapSize):dt[Z]=et?S.image[Z].image:S.image[Z],dt[Z]=me(S,dt[Z]);let At=dt[0],Ut=r.convert(S.format,S.colorSpace),pt=r.convert(S.type),Jt=_(S.internalFormat,Ut,pt,S.colorSpace),Ht=S.isVideoTexture!==!0,pe=$.__version===void 0||K===!0,k=J.dataReady,rt=E(S,At);Dt(s.TEXTURE_CUBE_MAP,S);let Y;if(te){Ht&&pe&&e.texStorage2D(s.TEXTURE_CUBE_MAP,rt,Jt,At.width,At.height);for(let Z=0;Z<6;Z++){Y=dt[Z].mipmaps;for(let ht=0;ht<Y.length;ht++){let ct=Y[ht];S.format!==rn?Ut!==null?Ht?k&&e.compressedTexSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Z,ht,0,0,ct.width,ct.height,Ut,ct.data):e.compressedTexImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Z,ht,Jt,ct.width,ct.height,0,ct.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Ht?k&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Z,ht,0,0,ct.width,ct.height,Ut,pt,ct.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Z,ht,Jt,ct.width,ct.height,0,Ut,pt,ct.data)}}}else{if(Y=S.mipmaps,Ht&&pe){Y.length>0&&rt++;let Z=Mt(dt[0]);e.texStorage2D(s.TEXTURE_CUBE_MAP,rt,Jt,Z.width,Z.height)}for(let Z=0;Z<6;Z++)if(et){Ht?k&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Z,0,0,0,dt[Z].width,dt[Z].height,Ut,pt,dt[Z].data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Z,0,Jt,dt[Z].width,dt[Z].height,0,Ut,pt,dt[Z].data);for(let ht=0;ht<Y.length;ht++){let Ft=Y[ht].image[Z].image;Ht?k&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Z,ht+1,0,0,Ft.width,Ft.height,Ut,pt,Ft.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Z,ht+1,Jt,Ft.width,Ft.height,0,Ut,pt,Ft.data)}}else{Ht?k&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Z,0,0,0,Ut,pt,dt[Z]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Z,0,Jt,Ut,pt,dt[Z]);for(let ht=0;ht<Y.length;ht++){let ct=Y[ht];Ht?k&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Z,ht+1,0,0,Ut,pt,ct.image[Z]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Z,ht+1,Jt,Ut,pt,ct.image[Z])}}}m(S)&&p(s.TEXTURE_CUBE_MAP),$.__version=J.version,S.onUpdate&&S.onUpdate(S)}C.__version=S.version}function gt(C,S,V,K,J,$){let _t=r.convert(V.format,V.colorSpace),lt=r.convert(V.type),ft=_(V.internalFormat,_t,lt,V.colorSpace),te=n.get(S),et=n.get(V);if(et.__renderTarget=S,!te.__hasExternalTextures){let dt=Math.max(1,S.width>>$),At=Math.max(1,S.height>>$);J===s.TEXTURE_3D||J===s.TEXTURE_2D_ARRAY?e.texImage3D(J,$,ft,dt,At,S.depth,0,_t,lt,null):e.texImage2D(J,$,ft,dt,At,0,_t,lt,null)}e.bindFramebuffer(s.FRAMEBUFFER,C),Zt(S)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,K,J,et.__webglTexture,0,Kt(S)):(J===s.TEXTURE_2D||J>=s.TEXTURE_CUBE_MAP_POSITIVE_X&&J<=s.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&s.framebufferTexture2D(s.FRAMEBUFFER,K,J,et.__webglTexture,$),e.bindFramebuffer(s.FRAMEBUFFER,null)}function st(C,S,V){if(s.bindRenderbuffer(s.RENDERBUFFER,C),S.depthBuffer){let K=S.depthTexture,J=K&&K.isDepthTexture?K.type:null,$=x(S.stencilBuffer,J),_t=S.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,lt=Kt(S);Zt(S)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,lt,$,S.width,S.height):V?s.renderbufferStorageMultisample(s.RENDERBUFFER,lt,$,S.width,S.height):s.renderbufferStorage(s.RENDERBUFFER,$,S.width,S.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,_t,s.RENDERBUFFER,C)}else{let K=S.textures;for(let J=0;J<K.length;J++){let $=K[J],_t=r.convert($.format,$.colorSpace),lt=r.convert($.type),ft=_($.internalFormat,_t,lt,$.colorSpace),te=Kt(S);V&&Zt(S)===!1?s.renderbufferStorageMultisample(s.RENDERBUFFER,te,ft,S.width,S.height):Zt(S)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,te,ft,S.width,S.height):s.renderbufferStorage(s.RENDERBUFFER,ft,S.width,S.height)}}s.bindRenderbuffer(s.RENDERBUFFER,null)}function bt(C,S){if(S&&S.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(s.FRAMEBUFFER,C),!(S.depthTexture&&S.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let K=n.get(S.depthTexture);K.__renderTarget=S,(!K.__webglTexture||S.depthTexture.image.width!==S.width||S.depthTexture.image.height!==S.height)&&(S.depthTexture.image.width=S.width,S.depthTexture.image.height=S.height,S.depthTexture.needsUpdate=!0),z(S.depthTexture,0);let J=K.__webglTexture,$=Kt(S);if(S.depthTexture.format===Ii)Zt(S)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,s.DEPTH_ATTACHMENT,s.TEXTURE_2D,J,0,$):s.framebufferTexture2D(s.FRAMEBUFFER,s.DEPTH_ATTACHMENT,s.TEXTURE_2D,J,0);else if(S.depthTexture.format===Ni)Zt(S)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,s.DEPTH_STENCIL_ATTACHMENT,s.TEXTURE_2D,J,0,$):s.framebufferTexture2D(s.FRAMEBUFFER,s.DEPTH_STENCIL_ATTACHMENT,s.TEXTURE_2D,J,0);else throw new Error("Unknown depthTexture format")}function Ct(C){let S=n.get(C),V=C.isWebGLCubeRenderTarget===!0;if(S.__boundDepthTexture!==C.depthTexture){let K=C.depthTexture;if(S.__depthDisposeCallback&&S.__depthDisposeCallback(),K){let J=()=>{delete S.__boundDepthTexture,delete S.__depthDisposeCallback,K.removeEventListener("dispose",J)};K.addEventListener("dispose",J),S.__depthDisposeCallback=J}S.__boundDepthTexture=K}if(C.depthTexture&&!S.__autoAllocateDepthBuffer){if(V)throw new Error("target.depthTexture not supported in Cube render targets");bt(S.__webglFramebuffer,C)}else if(V){S.__webglDepthbuffer=[];for(let K=0;K<6;K++)if(e.bindFramebuffer(s.FRAMEBUFFER,S.__webglFramebuffer[K]),S.__webglDepthbuffer[K]===void 0)S.__webglDepthbuffer[K]=s.createRenderbuffer(),st(S.__webglDepthbuffer[K],C,!1);else{let J=C.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,$=S.__webglDepthbuffer[K];s.bindRenderbuffer(s.RENDERBUFFER,$),s.framebufferRenderbuffer(s.FRAMEBUFFER,J,s.RENDERBUFFER,$)}}else if(e.bindFramebuffer(s.FRAMEBUFFER,S.__webglFramebuffer),S.__webglDepthbuffer===void 0)S.__webglDepthbuffer=s.createRenderbuffer(),st(S.__webglDepthbuffer,C,!1);else{let K=C.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,J=S.__webglDepthbuffer;s.bindRenderbuffer(s.RENDERBUFFER,J),s.framebufferRenderbuffer(s.FRAMEBUFFER,K,s.RENDERBUFFER,J)}e.bindFramebuffer(s.FRAMEBUFFER,null)}function $t(C,S,V){let K=n.get(C);S!==void 0&&gt(K.__webglFramebuffer,C,C.texture,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,0),V!==void 0&&Ct(C)}function ye(C){let S=C.texture,V=n.get(C),K=n.get(S);C.addEventListener("dispose",A);let J=C.textures,$=C.isWebGLCubeRenderTarget===!0,_t=J.length>1;if(_t||(K.__webglTexture===void 0&&(K.__webglTexture=s.createTexture()),K.__version=S.version,a.memory.textures++),$){V.__webglFramebuffer=[];for(let lt=0;lt<6;lt++)if(S.mipmaps&&S.mipmaps.length>0){V.__webglFramebuffer[lt]=[];for(let ft=0;ft<S.mipmaps.length;ft++)V.__webglFramebuffer[lt][ft]=s.createFramebuffer()}else V.__webglFramebuffer[lt]=s.createFramebuffer()}else{if(S.mipmaps&&S.mipmaps.length>0){V.__webglFramebuffer=[];for(let lt=0;lt<S.mipmaps.length;lt++)V.__webglFramebuffer[lt]=s.createFramebuffer()}else V.__webglFramebuffer=s.createFramebuffer();if(_t)for(let lt=0,ft=J.length;lt<ft;lt++){let te=n.get(J[lt]);te.__webglTexture===void 0&&(te.__webglTexture=s.createTexture(),a.memory.textures++)}if(C.samples>0&&Zt(C)===!1){V.__webglMultisampledFramebuffer=s.createFramebuffer(),V.__webglColorRenderbuffer=[],e.bindFramebuffer(s.FRAMEBUFFER,V.__webglMultisampledFramebuffer);for(let lt=0;lt<J.length;lt++){let ft=J[lt];V.__webglColorRenderbuffer[lt]=s.createRenderbuffer(),s.bindRenderbuffer(s.RENDERBUFFER,V.__webglColorRenderbuffer[lt]);let te=r.convert(ft.format,ft.colorSpace),et=r.convert(ft.type),dt=_(ft.internalFormat,te,et,ft.colorSpace,C.isXRRenderTarget===!0),At=Kt(C);s.renderbufferStorageMultisample(s.RENDERBUFFER,At,dt,C.width,C.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+lt,s.RENDERBUFFER,V.__webglColorRenderbuffer[lt])}s.bindRenderbuffer(s.RENDERBUFFER,null),C.depthBuffer&&(V.__webglDepthRenderbuffer=s.createRenderbuffer(),st(V.__webglDepthRenderbuffer,C,!0)),e.bindFramebuffer(s.FRAMEBUFFER,null)}}if($){e.bindTexture(s.TEXTURE_CUBE_MAP,K.__webglTexture),Dt(s.TEXTURE_CUBE_MAP,S);for(let lt=0;lt<6;lt++)if(S.mipmaps&&S.mipmaps.length>0)for(let ft=0;ft<S.mipmaps.length;ft++)gt(V.__webglFramebuffer[lt][ft],C,S,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+lt,ft);else gt(V.__webglFramebuffer[lt],C,S,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+lt,0);m(S)&&p(s.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(_t){for(let lt=0,ft=J.length;lt<ft;lt++){let te=J[lt],et=n.get(te);e.bindTexture(s.TEXTURE_2D,et.__webglTexture),Dt(s.TEXTURE_2D,te),gt(V.__webglFramebuffer,C,te,s.COLOR_ATTACHMENT0+lt,s.TEXTURE_2D,0),m(te)&&p(s.TEXTURE_2D)}e.unbindTexture()}else{let lt=s.TEXTURE_2D;if((C.isWebGL3DRenderTarget||C.isWebGLArrayRenderTarget)&&(lt=C.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),e.bindTexture(lt,K.__webglTexture),Dt(lt,S),S.mipmaps&&S.mipmaps.length>0)for(let ft=0;ft<S.mipmaps.length;ft++)gt(V.__webglFramebuffer[ft],C,S,s.COLOR_ATTACHMENT0,lt,ft);else gt(V.__webglFramebuffer,C,S,s.COLOR_ATTACHMENT0,lt,0);m(S)&&p(lt),e.unbindTexture()}C.depthBuffer&&Ct(C)}function jt(C){let S=C.textures;for(let V=0,K=S.length;V<K;V++){let J=S[V];if(m(J)){let $=y(C),_t=n.get(J).__webglTexture;e.bindTexture($,_t),p($),e.unbindTexture()}}}let Te=[],U=[];function cn(C){if(C.samples>0){if(Zt(C)===!1){let S=C.textures,V=C.width,K=C.height,J=s.COLOR_BUFFER_BIT,$=C.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,_t=n.get(C),lt=S.length>1;if(lt)for(let ft=0;ft<S.length;ft++)e.bindFramebuffer(s.FRAMEBUFFER,_t.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+ft,s.RENDERBUFFER,null),e.bindFramebuffer(s.FRAMEBUFFER,_t.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+ft,s.TEXTURE_2D,null,0);e.bindFramebuffer(s.READ_FRAMEBUFFER,_t.__webglMultisampledFramebuffer),e.bindFramebuffer(s.DRAW_FRAMEBUFFER,_t.__webglFramebuffer);for(let ft=0;ft<S.length;ft++){if(C.resolveDepthBuffer&&(C.depthBuffer&&(J|=s.DEPTH_BUFFER_BIT),C.stencilBuffer&&C.resolveStencilBuffer&&(J|=s.STENCIL_BUFFER_BIT)),lt){s.framebufferRenderbuffer(s.READ_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.RENDERBUFFER,_t.__webglColorRenderbuffer[ft]);let te=n.get(S[ft]).__webglTexture;s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,te,0)}s.blitFramebuffer(0,0,V,K,0,0,V,K,J,s.NEAREST),l===!0&&(Te.length=0,U.length=0,Te.push(s.COLOR_ATTACHMENT0+ft),C.depthBuffer&&C.resolveDepthBuffer===!1&&(Te.push($),U.push($),s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,U)),s.invalidateFramebuffer(s.READ_FRAMEBUFFER,Te))}if(e.bindFramebuffer(s.READ_FRAMEBUFFER,null),e.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),lt)for(let ft=0;ft<S.length;ft++){e.bindFramebuffer(s.FRAMEBUFFER,_t.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+ft,s.RENDERBUFFER,_t.__webglColorRenderbuffer[ft]);let te=n.get(S[ft]).__webglTexture;e.bindFramebuffer(s.FRAMEBUFFER,_t.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+ft,s.TEXTURE_2D,te,0)}e.bindFramebuffer(s.DRAW_FRAMEBUFFER,_t.__webglMultisampledFramebuffer)}else if(C.depthBuffer&&C.resolveDepthBuffer===!1&&l){let S=C.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,[S])}}}function Kt(C){return Math.min(i.maxSamples,C.samples)}function Zt(C){let S=n.get(C);return C.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&S.__useRenderToTexture!==!1}function St(C){let S=a.render.frame;h.get(C)!==S&&(h.set(C,S),C.update())}function me(C,S){let V=C.colorSpace,K=C.format,J=C.type;return C.isCompressedTexture===!0||C.isVideoTexture===!0||V!==$n&&V!==Rn&&(ne.getTransfer(V)===he?(K!==rn||J!==Nn)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",V)),S}function Mt(C){return typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement?(c.width=C.naturalWidth||C.width,c.height=C.naturalHeight||C.height):typeof VideoFrame<"u"&&C instanceof VideoFrame?(c.width=C.displayWidth,c.height=C.displayHeight):(c.width=C.width,c.height=C.height),c}this.allocateTextureUnit=L,this.resetTextureUnits=P,this.setTexture2D=z,this.setTexture2DArray=F,this.setTexture3D=q,this.setTextureCube=H,this.rebindTextures=$t,this.setupRenderTarget=ye,this.updateRenderTargetMipmap=jt,this.updateMultisampleRenderTarget=cn,this.setupDepthRenderbuffer=Ct,this.setupFrameBufferTexture=gt,this.useMultisampledRTT=Zt}function H1(s,t){function e(n,i=Rn){let r,a=ne.getTransfer(i);if(n===Nn)return s.UNSIGNED_BYTE;if(n===ja)return s.UNSIGNED_SHORT_4_4_4_4;if(n===to)return s.UNSIGNED_SHORT_5_5_5_1;if(n===tc)return s.UNSIGNED_INT_5_9_9_9_REV;if(n===Ql)return s.BYTE;if(n===jl)return s.SHORT;if(n===Ss)return s.UNSIGNED_SHORT;if(n===Qa)return s.INT;if(n===xi)return s.UNSIGNED_INT;if(n===vn)return s.FLOAT;if(n===_i)return s.HALF_FLOAT;if(n===ec)return s.ALPHA;if(n===nc)return s.RGB;if(n===rn)return s.RGBA;if(n===ic)return s.LUMINANCE;if(n===sc)return s.LUMINANCE_ALPHA;if(n===Ii)return s.DEPTH_COMPONENT;if(n===Ni)return s.DEPTH_STENCIL;if(n===eo)return s.RED;if(n===no)return s.RED_INTEGER;if(n===rc)return s.RG;if(n===io)return s.RG_INTEGER;if(n===so)return s.RGBA_INTEGER;if(n===Mr||n===br||n===Sr||n===wr)if(a===he)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===Mr)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===br)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Sr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===wr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===Mr)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===br)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Sr)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===wr)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===ro||n===ao||n===oo||n===lo)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===ro)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===ao)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===oo)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===lo)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===co||n===ho||n===uo)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===co||n===ho)return a===he?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===uo)return a===he?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===fo||n===po||n===mo||n===go||n===vo||n===xo||n===_o||n===yo||n===Mo||n===bo||n===So||n===wo||n===To||n===Eo)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===fo)return a===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===po)return a===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===mo)return a===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===go)return a===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===vo)return a===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===xo)return a===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===_o)return a===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===yo)return a===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Mo)return a===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===bo)return a===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===So)return a===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===wo)return a===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===To)return a===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Eo)return a===he?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Tr||n===Ao||n===Ro)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===Tr)return a===he?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Ao)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Ro)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===ac||n===Co||n===Po||n===Io)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===Tr)return r.COMPRESSED_RED_RGTC1_EXT;if(n===Co)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Po)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Io)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===qi?s.UNSIGNED_INT_24_8:s[n]!==void 0?s[n]:null}return{convert:e}}var V1={type:"move"},Ar=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new An,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new An,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new D,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new D),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new An,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new D,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new D),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let i=null,r=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){a=!0;for(let v of t.hand.values()){let m=e.getJointPose(v,n),p=this._getHandJoint(c,v);m!==null&&(p.matrix.fromArray(m.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=m.radius),p.visible=m!==null}let h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],f=h.position.distanceTo(u.position),d=.02,g=.005;c.inputState.pinching&&f>d+g?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&f<=d-g&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));o!==null&&(i=e.getPose(t.targetRaySpace,n),i===null&&r!==null&&(i=r),i!==null&&(o.matrix.fromArray(i.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,i.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(i.linearVelocity)):o.hasLinearVelocity=!1,i.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(i.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(V1)))}return o!==null&&(o.visible=i!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let n=new An;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}},G1=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,W1=`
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

}`,Ac=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e,n){if(this.texture===null){let i=new $e,r=t.properties.get(i);r.__webglTexture=e.texture,(e.depthNear!==n.depthNear||e.depthFar!==n.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=i}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,n=new de({vertexShader:G1,fragmentShader:W1,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new ue(new Jn(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Rc=class extends Kn{constructor(t,e){super();let n=this,i=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,u=null,f=null,d=null,g=null,v=new Ac,m=e.getContextAttributes(),p=null,y=null,_=[],x=[],E=new vt,w=null,A=new We;A.viewport=new re;let R=new We;R.viewport=new re;let M=[A,R],b=new Ba,I=null,P=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(X){let j=_[X];return j===void 0&&(j=new Ar,_[X]=j),j.getTargetRaySpace()},this.getControllerGrip=function(X){let j=_[X];return j===void 0&&(j=new Ar,_[X]=j),j.getGripSpace()},this.getHand=function(X){let j=_[X];return j===void 0&&(j=new Ar,_[X]=j),j.getHandSpace()};function L(X){let j=x.indexOf(X.inputSource);if(j===-1)return;let gt=_[j];gt!==void 0&&(gt.update(X.inputSource,X.frame,c||a),gt.dispatchEvent({type:X.type,data:X.inputSource}))}function N(){i.removeEventListener("select",L),i.removeEventListener("selectstart",L),i.removeEventListener("selectend",L),i.removeEventListener("squeeze",L),i.removeEventListener("squeezestart",L),i.removeEventListener("squeezeend",L),i.removeEventListener("end",N),i.removeEventListener("inputsourceschange",z);for(let X=0;X<_.length;X++){let j=x[X];j!==null&&(x[X]=null,_[X].disconnect(j))}I=null,P=null,v.reset(),t.setRenderTarget(p),d=null,f=null,u=null,i=null,y=null,qt.stop(),n.isPresenting=!1,t.setPixelRatio(w),t.setSize(E.width,E.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(X){r=X,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(X){o=X,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(X){c=X},this.getBaseLayer=function(){return f!==null?f:d},this.getBinding=function(){return u},this.getFrame=function(){return g},this.getSession=function(){return i},this.setSession=async function(X){if(i=X,i!==null){if(p=t.getRenderTarget(),i.addEventListener("select",L),i.addEventListener("selectstart",L),i.addEventListener("selectend",L),i.addEventListener("squeeze",L),i.addEventListener("squeezestart",L),i.addEventListener("squeezeend",L),i.addEventListener("end",N),i.addEventListener("inputsourceschange",z),m.xrCompatible!==!0&&await e.makeXRCompatible(),w=t.getPixelRatio(),t.getSize(E),i.enabledFeatures!==void 0&&i.enabledFeatures.includes("layers")){let gt=null,st=null,bt=null;m.depth&&(bt=m.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,gt=m.stencil?Ni:Ii,st=m.stencil?qi:xi);let Ct={colorFormat:e.RGBA8,depthFormat:bt,scaleFactor:r};u=new XRWebGLBinding(i,e),f=u.createProjectionLayer(Ct),i.updateRenderState({layers:[f]}),t.setPixelRatio(1),t.setSize(f.textureWidth,f.textureHeight,!1),y=new dn(f.textureWidth,f.textureHeight,{format:rn,type:Nn,depthTexture:new hr(f.textureWidth,f.textureHeight,st,void 0,void 0,void 0,void 0,void 0,void 0,gt),stencilBuffer:m.stencil,colorSpace:t.outputColorSpace,samples:m.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1})}else{let gt={antialias:m.antialias,alpha:!0,depth:m.depth,stencil:m.stencil,framebufferScaleFactor:r};d=new XRWebGLLayer(i,e,gt),i.updateRenderState({baseLayer:d}),t.setPixelRatio(1),t.setSize(d.framebufferWidth,d.framebufferHeight,!1),y=new dn(d.framebufferWidth,d.framebufferHeight,{format:rn,type:Nn,colorSpace:t.outputColorSpace,stencilBuffer:m.stencil})}y.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await i.requestReferenceSpace(o),qt.setContext(i),qt.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(i!==null)return i.environmentBlendMode},this.getDepthTexture=function(){return v.getDepthTexture()};function z(X){for(let j=0;j<X.removed.length;j++){let gt=X.removed[j],st=x.indexOf(gt);st>=0&&(x[st]=null,_[st].disconnect(gt))}for(let j=0;j<X.added.length;j++){let gt=X.added[j],st=x.indexOf(gt);if(st===-1){for(let Ct=0;Ct<_.length;Ct++)if(Ct>=x.length){x.push(gt),st=Ct;break}else if(x[Ct]===null){x[Ct]=gt,st=Ct;break}if(st===-1)break}let bt=_[st];bt&&bt.connect(gt)}}let F=new D,q=new D;function H(X,j,gt){F.setFromMatrixPosition(j.matrixWorld),q.setFromMatrixPosition(gt.matrixWorld);let st=F.distanceTo(q),bt=j.projectionMatrix.elements,Ct=gt.projectionMatrix.elements,$t=bt[14]/(bt[10]-1),ye=bt[14]/(bt[10]+1),jt=(bt[9]+1)/bt[5],Te=(bt[9]-1)/bt[5],U=(bt[8]-1)/bt[0],cn=(Ct[8]+1)/Ct[0],Kt=$t*U,Zt=$t*cn,St=st/(-U+cn),me=St*-U;if(j.matrixWorld.decompose(X.position,X.quaternion,X.scale),X.translateX(me),X.translateZ(St),X.matrixWorld.compose(X.position,X.quaternion,X.scale),X.matrixWorldInverse.copy(X.matrixWorld).invert(),bt[10]===-1)X.projectionMatrix.copy(j.projectionMatrix),X.projectionMatrixInverse.copy(j.projectionMatrixInverse);else{let Mt=$t+St,C=ye+St,S=Kt-me,V=Zt+(st-me),K=jt*ye/C*Mt,J=Te*ye/C*Mt;X.projectionMatrix.makePerspective(S,V,K,J,Mt,C),X.projectionMatrixInverse.copy(X.projectionMatrix).invert()}}function Q(X,j){j===null?X.matrixWorld.copy(X.matrix):X.matrixWorld.multiplyMatrices(j.matrixWorld,X.matrix),X.matrixWorldInverse.copy(X.matrixWorld).invert()}this.updateCamera=function(X){if(i===null)return;let j=X.near,gt=X.far;v.texture!==null&&(v.depthNear>0&&(j=v.depthNear),v.depthFar>0&&(gt=v.depthFar)),b.near=R.near=A.near=j,b.far=R.far=A.far=gt,(I!==b.near||P!==b.far)&&(i.updateRenderState({depthNear:b.near,depthFar:b.far}),I=b.near,P=b.far),A.layers.mask=X.layers.mask|2,R.layers.mask=X.layers.mask|4,b.layers.mask=A.layers.mask|R.layers.mask;let st=X.parent,bt=b.cameras;Q(b,st);for(let Ct=0;Ct<bt.length;Ct++)Q(bt[Ct],st);bt.length===2?H(b,A,R):b.projectionMatrix.copy(A.projectionMatrix),ot(X,b,st)};function ot(X,j,gt){gt===null?X.matrix.copy(j.matrixWorld):(X.matrix.copy(gt.matrixWorld),X.matrix.invert(),X.matrix.multiply(j.matrixWorld)),X.matrix.decompose(X.position,X.quaternion,X.scale),X.updateMatrixWorld(!0),X.projectionMatrix.copy(j.projectionMatrix),X.projectionMatrixInverse.copy(j.projectionMatrixInverse),X.isPerspectiveCamera&&(X.fov=fa*2*Math.atan(1/X.projectionMatrix.elements[5]),X.zoom=1)}this.getCamera=function(){return b},this.getFoveation=function(){if(!(f===null&&d===null))return l},this.setFoveation=function(X){l=X,f!==null&&(f.fixedFoveation=X),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=X)},this.hasDepthSensing=function(){return v.texture!==null},this.getDepthSensingMesh=function(){return v.getMesh(b)};let nt=null;function Dt(X,j){if(h=j.getViewerPose(c||a),g=j,h!==null){let gt=h.views;d!==null&&(t.setRenderTargetFramebuffer(y,d.framebuffer),t.setRenderTarget(y));let st=!1;gt.length!==b.cameras.length&&(b.cameras.length=0,st=!0);for(let Ct=0;Ct<gt.length;Ct++){let $t=gt[Ct],ye=null;if(d!==null)ye=d.getViewport($t);else{let Te=u.getViewSubImage(f,$t);ye=Te.viewport,Ct===0&&(t.setRenderTargetTextures(y,Te.colorTexture,f.ignoreDepthValues?void 0:Te.depthStencilTexture),t.setRenderTarget(y))}let jt=M[Ct];jt===void 0&&(jt=new We,jt.layers.enable(Ct),jt.viewport=new re,M[Ct]=jt),jt.matrix.fromArray($t.transform.matrix),jt.matrix.decompose(jt.position,jt.quaternion,jt.scale),jt.projectionMatrix.fromArray($t.projectionMatrix),jt.projectionMatrixInverse.copy(jt.projectionMatrix).invert(),jt.viewport.set(ye.x,ye.y,ye.width,ye.height),Ct===0&&(b.matrix.copy(jt.matrix),b.matrix.decompose(b.position,b.quaternion,b.scale)),st===!0&&b.cameras.push(jt)}let bt=i.enabledFeatures;if(bt&&bt.includes("depth-sensing")){let Ct=u.getDepthInformation(gt[0]);Ct&&Ct.isValid&&Ct.texture&&v.init(t,Ct,i.renderState)}}for(let gt=0;gt<_.length;gt++){let st=x[gt],bt=_[gt];st!==null&&bt!==void 0&&bt.update(st,j,c||a)}nt&&nt(X,j),j.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:j}),g=null}let qt=new B0;qt.setAnimationLoop(Dt),this.setAnimationLoop=function(X){nt=X},this.dispose=function(){}}},Ji=new pn,q1=new Ot;function X1(s,t){function e(m,p){m.matrixAutoUpdate===!0&&m.updateMatrix(),p.value.copy(m.matrix)}function n(m,p){p.color.getRGB(m.fogColor.value,hc(s)),p.isFog?(m.fogNear.value=p.near,m.fogFar.value=p.far):p.isFogExp2&&(m.fogDensity.value=p.density)}function i(m,p,y,_,x){p.isMeshBasicMaterial||p.isMeshLambertMaterial?r(m,p):p.isMeshToonMaterial?(r(m,p),u(m,p)):p.isMeshPhongMaterial?(r(m,p),h(m,p)):p.isMeshStandardMaterial?(r(m,p),f(m,p),p.isMeshPhysicalMaterial&&d(m,p,x)):p.isMeshMatcapMaterial?(r(m,p),g(m,p)):p.isMeshDepthMaterial?r(m,p):p.isMeshDistanceMaterial?(r(m,p),v(m,p)):p.isMeshNormalMaterial?r(m,p):p.isLineBasicMaterial?(a(m,p),p.isLineDashedMaterial&&o(m,p)):p.isPointsMaterial?l(m,p,y,_):p.isSpriteMaterial?c(m,p):p.isShadowMaterial?(m.color.value.copy(p.color),m.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function r(m,p){m.opacity.value=p.opacity,p.color&&m.diffuse.value.copy(p.color),p.emissive&&m.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(m.map.value=p.map,e(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.bumpMap&&(m.bumpMap.value=p.bumpMap,e(p.bumpMap,m.bumpMapTransform),m.bumpScale.value=p.bumpScale,p.side===Oe&&(m.bumpScale.value*=-1)),p.normalMap&&(m.normalMap.value=p.normalMap,e(p.normalMap,m.normalMapTransform),m.normalScale.value.copy(p.normalScale),p.side===Oe&&m.normalScale.value.negate()),p.displacementMap&&(m.displacementMap.value=p.displacementMap,e(p.displacementMap,m.displacementMapTransform),m.displacementScale.value=p.displacementScale,m.displacementBias.value=p.displacementBias),p.emissiveMap&&(m.emissiveMap.value=p.emissiveMap,e(p.emissiveMap,m.emissiveMapTransform)),p.specularMap&&(m.specularMap.value=p.specularMap,e(p.specularMap,m.specularMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest);let y=t.get(p),_=y.envMap,x=y.envMapRotation;_&&(m.envMap.value=_,Ji.copy(x),Ji.x*=-1,Ji.y*=-1,Ji.z*=-1,_.isCubeTexture&&_.isRenderTargetTexture===!1&&(Ji.y*=-1,Ji.z*=-1),m.envMapRotation.value.setFromMatrix4(q1.makeRotationFromEuler(Ji)),m.flipEnvMap.value=_.isCubeTexture&&_.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=p.reflectivity,m.ior.value=p.ior,m.refractionRatio.value=p.refractionRatio),p.lightMap&&(m.lightMap.value=p.lightMap,m.lightMapIntensity.value=p.lightMapIntensity,e(p.lightMap,m.lightMapTransform)),p.aoMap&&(m.aoMap.value=p.aoMap,m.aoMapIntensity.value=p.aoMapIntensity,e(p.aoMap,m.aoMapTransform))}function a(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,p.map&&(m.map.value=p.map,e(p.map,m.mapTransform))}function o(m,p){m.dashSize.value=p.dashSize,m.totalSize.value=p.dashSize+p.gapSize,m.scale.value=p.scale}function l(m,p,y,_){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.size.value=p.size*y,m.scale.value=_*.5,p.map&&(m.map.value=p.map,e(p.map,m.uvTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function c(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.rotation.value=p.rotation,p.map&&(m.map.value=p.map,e(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function h(m,p){m.specular.value.copy(p.specular),m.shininess.value=Math.max(p.shininess,1e-4)}function u(m,p){p.gradientMap&&(m.gradientMap.value=p.gradientMap)}function f(m,p){m.metalness.value=p.metalness,p.metalnessMap&&(m.metalnessMap.value=p.metalnessMap,e(p.metalnessMap,m.metalnessMapTransform)),m.roughness.value=p.roughness,p.roughnessMap&&(m.roughnessMap.value=p.roughnessMap,e(p.roughnessMap,m.roughnessMapTransform)),p.envMap&&(m.envMapIntensity.value=p.envMapIntensity)}function d(m,p,y){m.ior.value=p.ior,p.sheen>0&&(m.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),m.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(m.sheenColorMap.value=p.sheenColorMap,e(p.sheenColorMap,m.sheenColorMapTransform)),p.sheenRoughnessMap&&(m.sheenRoughnessMap.value=p.sheenRoughnessMap,e(p.sheenRoughnessMap,m.sheenRoughnessMapTransform))),p.clearcoat>0&&(m.clearcoat.value=p.clearcoat,m.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(m.clearcoatMap.value=p.clearcoatMap,e(p.clearcoatMap,m.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,e(p.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(m.clearcoatNormalMap.value=p.clearcoatNormalMap,e(p.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===Oe&&m.clearcoatNormalScale.value.negate())),p.dispersion>0&&(m.dispersion.value=p.dispersion),p.iridescence>0&&(m.iridescence.value=p.iridescence,m.iridescenceIOR.value=p.iridescenceIOR,m.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(m.iridescenceMap.value=p.iridescenceMap,e(p.iridescenceMap,m.iridescenceMapTransform)),p.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=p.iridescenceThicknessMap,e(p.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),p.transmission>0&&(m.transmission.value=p.transmission,m.transmissionSamplerMap.value=y.texture,m.transmissionSamplerSize.value.set(y.width,y.height),p.transmissionMap&&(m.transmissionMap.value=p.transmissionMap,e(p.transmissionMap,m.transmissionMapTransform)),m.thickness.value=p.thickness,p.thicknessMap&&(m.thicknessMap.value=p.thicknessMap,e(p.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=p.attenuationDistance,m.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(m.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(m.anisotropyMap.value=p.anisotropyMap,e(p.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=p.specularIntensity,m.specularColor.value.copy(p.specularColor),p.specularColorMap&&(m.specularColorMap.value=p.specularColorMap,e(p.specularColorMap,m.specularColorMapTransform)),p.specularIntensityMap&&(m.specularIntensityMap.value=p.specularIntensityMap,e(p.specularIntensityMap,m.specularIntensityMapTransform))}function g(m,p){p.matcap&&(m.matcap.value=p.matcap)}function v(m,p){let y=t.get(p).light;m.referencePosition.value.setFromMatrixPosition(y.matrixWorld),m.nearDistance.value=y.shadow.camera.near,m.farDistance.value=y.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:i}}function Y1(s,t,e,n){let i={},r={},a=[],o=s.getParameter(s.MAX_UNIFORM_BUFFER_BINDINGS);function l(y,_){let x=_.program;n.uniformBlockBinding(y,x)}function c(y,_){let x=i[y.id];x===void 0&&(g(y),x=h(y),i[y.id]=x,y.addEventListener("dispose",m));let E=_.program;n.updateUBOMapping(y,E);let w=t.render.frame;r[y.id]!==w&&(f(y),r[y.id]=w)}function h(y){let _=u();y.__bindingPointIndex=_;let x=s.createBuffer(),E=y.__size,w=y.usage;return s.bindBuffer(s.UNIFORM_BUFFER,x),s.bufferData(s.UNIFORM_BUFFER,E,w),s.bindBuffer(s.UNIFORM_BUFFER,null),s.bindBufferBase(s.UNIFORM_BUFFER,_,x),x}function u(){for(let y=0;y<o;y++)if(a.indexOf(y)===-1)return a.push(y),y;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function f(y){let _=i[y.id],x=y.uniforms,E=y.__cache;s.bindBuffer(s.UNIFORM_BUFFER,_);for(let w=0,A=x.length;w<A;w++){let R=Array.isArray(x[w])?x[w]:[x[w]];for(let M=0,b=R.length;M<b;M++){let I=R[M];if(d(I,w,M,E)===!0){let P=I.__offset,L=Array.isArray(I.value)?I.value:[I.value],N=0;for(let z=0;z<L.length;z++){let F=L[z],q=v(F);typeof F=="number"||typeof F=="boolean"?(I.__data[0]=F,s.bufferSubData(s.UNIFORM_BUFFER,P+N,I.__data)):F.isMatrix3?(I.__data[0]=F.elements[0],I.__data[1]=F.elements[1],I.__data[2]=F.elements[2],I.__data[3]=0,I.__data[4]=F.elements[3],I.__data[5]=F.elements[4],I.__data[6]=F.elements[5],I.__data[7]=0,I.__data[8]=F.elements[6],I.__data[9]=F.elements[7],I.__data[10]=F.elements[8],I.__data[11]=0):(F.toArray(I.__data,N),N+=q.storage/Float32Array.BYTES_PER_ELEMENT)}s.bufferSubData(s.UNIFORM_BUFFER,P,I.__data)}}}s.bindBuffer(s.UNIFORM_BUFFER,null)}function d(y,_,x,E){let w=y.value,A=_+"_"+x;if(E[A]===void 0)return typeof w=="number"||typeof w=="boolean"?E[A]=w:E[A]=w.clone(),!0;{let R=E[A];if(typeof w=="number"||typeof w=="boolean"){if(R!==w)return E[A]=w,!0}else if(R.equals(w)===!1)return R.copy(w),!0}return!1}function g(y){let _=y.uniforms,x=0,E=16;for(let A=0,R=_.length;A<R;A++){let M=Array.isArray(_[A])?_[A]:[_[A]];for(let b=0,I=M.length;b<I;b++){let P=M[b],L=Array.isArray(P.value)?P.value:[P.value];for(let N=0,z=L.length;N<z;N++){let F=L[N],q=v(F),H=x%E,Q=H%q.boundary,ot=H+Q;x+=Q,ot!==0&&E-ot<q.storage&&(x+=E-ot),P.__data=new Float32Array(q.storage/Float32Array.BYTES_PER_ELEMENT),P.__offset=x,x+=q.storage}}}let w=x%E;return w>0&&(x+=E-w),y.__size=x,y.__cache={},this}function v(y){let _={boundary:0,storage:0};return typeof y=="number"||typeof y=="boolean"?(_.boundary=4,_.storage=4):y.isVector2?(_.boundary=8,_.storage=8):y.isVector3||y.isColor?(_.boundary=16,_.storage=12):y.isVector4?(_.boundary=16,_.storage=16):y.isMatrix3?(_.boundary=48,_.storage=48):y.isMatrix4?(_.boundary=64,_.storage=64):y.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",y),_}function m(y){let _=y.target;_.removeEventListener("dispose",m);let x=a.indexOf(_.__bindingPointIndex);a.splice(x,1),s.deleteBuffer(i[_.id]),delete i[_.id],delete r[_.id]}function p(){for(let y in i)s.deleteBuffer(i[y]);a=[],i={},r={}}return{bind:l,update:c,dispose:p}}var ko=class{constructor(t={}){let{canvas:e=c0(),context:n=null,depth:i=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reverseDepthBuffer:f=!1}=t;this.isWebGLRenderer=!0;let d;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");d=n.getContextAttributes().alpha}else d=a;let g=new Uint32Array(4),v=new Int32Array(4),m=null,p=null,y=[],_=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=nn,this.toneMapping=ti,this.toneMappingExposure=1;let x=this,E=!1,w=0,A=0,R=null,M=-1,b=null,I=new re,P=new re,L=null,N=new Pt(0),z=0,F=e.width,q=e.height,H=1,Q=null,ot=null,nt=new re(0,0,F,q),Dt=new re(0,0,F,q),qt=!1,X=new ys,j=!1,gt=!1;this.transmissionResolutionScale=1;let st=new Ot,bt=new Ot,Ct=new D,$t=new re,ye={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},jt=!1;function Te(){return R===null?H:1}let U=n;function cn(T,O){return e.getContext(T,O)}try{let T={alpha:!0,depth:i,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${Fa}`),e.addEventListener("webglcontextlost",Z,!1),e.addEventListener("webglcontextrestored",ht,!1),e.addEventListener("webglcontextcreationerror",ct,!1),U===null){let O="webgl2";if(U=cn(O,T),U===null)throw cn(O)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(T){throw console.error("THREE.WebGLRenderer: "+T.message),T}let Kt,Zt,St,me,Mt,C,S,V,K,J,$,_t,lt,ft,te,et,dt,At,Ut,pt,Jt,Ht,pe,k;function rt(){Kt=new hm(U),Kt.init(),Ht=new H1(U,Kt),Zt=new sm(U,Kt,t,Ht),St=new F1(U,Kt),Zt.reverseDepthBuffer&&f&&St.buffers.depth.setReversed(!0),me=new dm(U),Mt=new E1,C=new z1(U,Kt,St,Mt,Zt,Ht,me),S=new am(x),V=new cm(x),K=new yf(U),pe=new nm(U,K),J=new um(U,K,me,pe),$=new mm(U,J,K,me),Ut=new pm(U,Zt,C),et=new rm(Mt),_t=new T1(x,S,V,Kt,Zt,pe,et),lt=new X1(x,Mt),ft=new R1,te=new U1(Kt),At=new em(x,S,V,St,$,d,l),dt=new O1(x,$,Zt),k=new Y1(U,me,Zt,St),pt=new im(U,Kt,me),Jt=new fm(U,Kt,me),me.programs=_t.programs,x.capabilities=Zt,x.extensions=Kt,x.properties=Mt,x.renderLists=ft,x.shadowMap=dt,x.state=St,x.info=me}rt();let Y=new Rc(x,U);this.xr=Y,this.getContext=function(){return U},this.getContextAttributes=function(){return U.getContextAttributes()},this.forceContextLoss=function(){let T=Kt.get("WEBGL_lose_context");T&&T.loseContext()},this.forceContextRestore=function(){let T=Kt.get("WEBGL_lose_context");T&&T.restoreContext()},this.getPixelRatio=function(){return H},this.setPixelRatio=function(T){T!==void 0&&(H=T,this.setSize(F,q,!1))},this.getSize=function(T){return T.set(F,q)},this.setSize=function(T,O,G=!0){if(Y.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}F=T,q=O,e.width=Math.floor(T*H),e.height=Math.floor(O*H),G===!0&&(e.style.width=T+"px",e.style.height=O+"px"),this.setViewport(0,0,T,O)},this.getDrawingBufferSize=function(T){return T.set(F*H,q*H).floor()},this.setDrawingBufferSize=function(T,O,G){F=T,q=O,H=G,e.width=Math.floor(T*G),e.height=Math.floor(O*G),this.setViewport(0,0,T,O)},this.getCurrentViewport=function(T){return T.copy(I)},this.getViewport=function(T){return T.copy(nt)},this.setViewport=function(T,O,G,W){T.isVector4?nt.set(T.x,T.y,T.z,T.w):nt.set(T,O,G,W),St.viewport(I.copy(nt).multiplyScalar(H).round())},this.getScissor=function(T){return T.copy(Dt)},this.setScissor=function(T,O,G,W){T.isVector4?Dt.set(T.x,T.y,T.z,T.w):Dt.set(T,O,G,W),St.scissor(P.copy(Dt).multiplyScalar(H).round())},this.getScissorTest=function(){return qt},this.setScissorTest=function(T){St.setScissorTest(qt=T)},this.setOpaqueSort=function(T){Q=T},this.setTransparentSort=function(T){ot=T},this.getClearColor=function(T){return T.copy(At.getClearColor())},this.setClearColor=function(){At.setClearColor.apply(At,arguments)},this.getClearAlpha=function(){return At.getClearAlpha()},this.setClearAlpha=function(){At.setClearAlpha.apply(At,arguments)},this.clear=function(T=!0,O=!0,G=!0){let W=0;if(T){let B=!1;if(R!==null){let tt=R.texture.format;B=tt===so||tt===io||tt===no}if(B){let tt=R.texture.type,at=tt===Nn||tt===xi||tt===Ss||tt===qi||tt===ja||tt===to,ut=At.getClearColor(),mt=At.getClearAlpha(),Nt=ut.r,kt=ut.g,wt=ut.b;at?(g[0]=Nt,g[1]=kt,g[2]=wt,g[3]=mt,U.clearBufferuiv(U.COLOR,0,g)):(v[0]=Nt,v[1]=kt,v[2]=wt,v[3]=mt,U.clearBufferiv(U.COLOR,0,v))}else W|=U.COLOR_BUFFER_BIT}O&&(W|=U.DEPTH_BUFFER_BIT),G&&(W|=U.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),U.clear(W)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",Z,!1),e.removeEventListener("webglcontextrestored",ht,!1),e.removeEventListener("webglcontextcreationerror",ct,!1),At.dispose(),ft.dispose(),te.dispose(),Mt.dispose(),S.dispose(),V.dispose(),$.dispose(),pe.dispose(),k.dispose(),_t.dispose(),Y.dispose(),Y.removeEventListener("sessionstart",Hc),Y.removeEventListener("sessionend",Vc),wi.stop()};function Z(T){T.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),E=!0}function ht(){console.log("THREE.WebGLRenderer: Context Restored."),E=!1;let T=me.autoReset,O=dt.enabled,G=dt.autoUpdate,W=dt.needsUpdate,B=dt.type;rt(),me.autoReset=T,dt.enabled=O,dt.autoUpdate=G,dt.needsUpdate=W,dt.type=B}function ct(T){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",T.statusMessage)}function Ft(T){let O=T.target;O.removeEventListener("dispose",Ft),be(O)}function be(T){He(T),Mt.remove(T)}function He(T){let O=Mt.get(T).programs;O!==void 0&&(O.forEach(function(G){_t.releaseProgram(G)}),T.isShaderMaterial&&_t.releaseShaderCache(T))}this.renderBufferDirect=function(T,O,G,W,B,tt){O===null&&(O=ye);let at=B.isMesh&&B.matrixWorld.determinant()<0,ut=Au(T,O,G,W,B);St.setMaterial(W,at);let mt=G.index,Nt=1;if(W.wireframe===!0){if(mt=J.getWireframeAttribute(G),mt===void 0)return;Nt=2}let kt=G.drawRange,wt=G.attributes.position,ee=kt.start*Nt,ae=(kt.start+kt.count)*Nt;tt!==null&&(ee=Math.max(ee,tt.start*Nt),ae=Math.min(ae,(tt.start+tt.count)*Nt)),mt!==null?(ee=Math.max(ee,0),ae=Math.min(ae,mt.count)):wt!=null&&(ee=Math.max(ee,0),ae=Math.min(ae,wt.count));let Ae=ae-ee;if(Ae<0||Ae===1/0)return;pe.setup(B,W,ut,G,mt);let Se,ie=pt;if(mt!==null&&(Se=K.get(mt),ie=Jt,ie.setIndex(Se)),B.isMesh)W.wireframe===!0?(St.setLineWidth(W.wireframeLinewidth*Te()),ie.setMode(U.LINES)):ie.setMode(U.TRIANGLES);else if(B.isLine){let Et=W.linewidth;Et===void 0&&(Et=1),St.setLineWidth(Et*Te()),B.isLineSegments?ie.setMode(U.LINES):B.isLineLoop?ie.setMode(U.LINE_LOOP):ie.setMode(U.LINE_STRIP)}else B.isPoints?ie.setMode(U.POINTS):B.isSprite&&ie.setMode(U.TRIANGLES);if(B.isBatchedMesh)if(B._multiDrawInstances!==null)ie.renderMultiDrawInstances(B._multiDrawStarts,B._multiDrawCounts,B._multiDrawCount,B._multiDrawInstances);else if(Kt.get("WEBGL_multi_draw"))ie.renderMultiDraw(B._multiDrawStarts,B._multiDrawCounts,B._multiDrawCount);else{let Et=B._multiDrawStarts,Ne=B._multiDrawCounts,oe=B._multiDrawCount,yn=mt?K.get(mt).bytesPerElement:1,is=Mt.get(W).currentProgram.getUniforms();for(let je=0;je<oe;je++)is.setValue(U,"_gl_DrawID",je),ie.render(Et[je]/yn,Ne[je])}else if(B.isInstancedMesh)ie.renderInstances(ee,Ae,B.count);else if(G.isInstancedBufferGeometry){let Et=G._maxInstanceCount!==void 0?G._maxInstanceCount:1/0,Ne=Math.min(G.instanceCount,Et);ie.renderInstances(ee,Ae,Ne)}else ie.render(ee,Ae)};function ce(T,O,G){T.transparent===!0&&T.side===Be&&T.forceSinglePass===!1?(T.side=Oe,T.needsUpdate=!0,Or(T,O,G),T.side=wn,T.needsUpdate=!0,Or(T,O,G),T.side=Be):Or(T,O,G)}this.compile=function(T,O,G=null){G===null&&(G=T),p=te.get(G),p.init(O),_.push(p),G.traverseVisible(function(B){B.isLight&&B.layers.test(O.layers)&&(p.pushLight(B),B.castShadow&&p.pushShadow(B))}),T!==G&&T.traverseVisible(function(B){B.isLight&&B.layers.test(O.layers)&&(p.pushLight(B),B.castShadow&&p.pushShadow(B))}),p.setupLights();let W=new Set;return T.traverse(function(B){if(!(B.isMesh||B.isPoints||B.isLine||B.isSprite))return;let tt=B.material;if(tt)if(Array.isArray(tt))for(let at=0;at<tt.length;at++){let ut=tt[at];ce(ut,G,B),W.add(ut)}else ce(tt,G,B),W.add(tt)}),_.pop(),p=null,W},this.compileAsync=function(T,O,G=null){let W=this.compile(T,O,G);return new Promise(B=>{function tt(){if(W.forEach(function(at){Mt.get(at).currentProgram.isReady()&&W.delete(at)}),W.size===0){B(T);return}setTimeout(tt,10)}Kt.get("KHR_parallel_shader_compile")!==null?tt():setTimeout(tt,10)})};let _n=null;function Hn(T){_n&&_n(T)}function Hc(){wi.stop()}function Vc(){wi.start()}let wi=new B0;wi.setAnimationLoop(Hn),typeof self<"u"&&wi.setContext(self),this.setAnimationLoop=function(T){_n=T,Y.setAnimationLoop(T),T===null?wi.stop():wi.start()},Y.addEventListener("sessionstart",Hc),Y.addEventListener("sessionend",Vc),this.render=function(T,O){if(O!==void 0&&O.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(E===!0)return;if(T.matrixWorldAutoUpdate===!0&&T.updateMatrixWorld(),O.parent===null&&O.matrixWorldAutoUpdate===!0&&O.updateMatrixWorld(),Y.enabled===!0&&Y.isPresenting===!0&&(Y.cameraAutoUpdate===!0&&Y.updateCamera(O),O=Y.getCamera()),T.isScene===!0&&T.onBeforeRender(x,T,O,R),p=te.get(T,_.length),p.init(O),_.push(p),bt.multiplyMatrices(O.projectionMatrix,O.matrixWorldInverse),X.setFromProjectionMatrix(bt),gt=this.localClippingEnabled,j=et.init(this.clippingPlanes,gt),m=ft.get(T,y.length),m.init(),y.push(m),Y.enabled===!0&&Y.isPresenting===!0){let tt=x.xr.getDepthSensingMesh();tt!==null&&al(tt,O,-1/0,x.sortObjects)}al(T,O,0,x.sortObjects),m.finish(),x.sortObjects===!0&&m.sort(Q,ot),jt=Y.enabled===!1||Y.isPresenting===!1||Y.hasDepthSensing()===!1,jt&&At.addToRenderList(m,T),this.info.render.frame++,j===!0&&et.beginShadows();let G=p.state.shadowsArray;dt.render(G,T,O),j===!0&&et.endShadows(),this.info.autoReset===!0&&this.info.reset();let W=m.opaque,B=m.transmissive;if(p.setupLights(),O.isArrayCamera){let tt=O.cameras;if(B.length>0)for(let at=0,ut=tt.length;at<ut;at++){let mt=tt[at];Wc(W,B,T,mt)}jt&&At.render(T);for(let at=0,ut=tt.length;at<ut;at++){let mt=tt[at];Gc(m,T,mt,mt.viewport)}}else B.length>0&&Wc(W,B,T,O),jt&&At.render(T),Gc(m,T,O);R!==null&&A===0&&(C.updateMultisampleRenderTarget(R),C.updateRenderTargetMipmap(R)),T.isScene===!0&&T.onAfterRender(x,T,O),pe.resetDefaultState(),M=-1,b=null,_.pop(),_.length>0?(p=_[_.length-1],j===!0&&et.setGlobalState(x.clippingPlanes,p.state.camera)):p=null,y.pop(),y.length>0?m=y[y.length-1]:m=null};function al(T,O,G,W){if(T.visible===!1)return;if(T.layers.test(O.layers)){if(T.isGroup)G=T.renderOrder;else if(T.isLOD)T.autoUpdate===!0&&T.update(O);else if(T.isLight)p.pushLight(T),T.castShadow&&p.pushShadow(T);else if(T.isSprite){if(!T.frustumCulled||X.intersectsSprite(T)){W&&$t.setFromMatrixPosition(T.matrixWorld).applyMatrix4(bt);let at=$.update(T),ut=T.material;ut.visible&&m.push(T,at,ut,G,$t.z,null)}}else if((T.isMesh||T.isLine||T.isPoints)&&(!T.frustumCulled||X.intersectsObject(T))){let at=$.update(T),ut=T.material;if(W&&(T.boundingSphere!==void 0?(T.boundingSphere===null&&T.computeBoundingSphere(),$t.copy(T.boundingSphere.center)):(at.boundingSphere===null&&at.computeBoundingSphere(),$t.copy(at.boundingSphere.center)),$t.applyMatrix4(T.matrixWorld).applyMatrix4(bt)),Array.isArray(ut)){let mt=at.groups;for(let Nt=0,kt=mt.length;Nt<kt;Nt++){let wt=mt[Nt],ee=ut[wt.materialIndex];ee&&ee.visible&&m.push(T,at,ee,G,$t.z,wt)}}else ut.visible&&m.push(T,at,ut,G,$t.z,null)}}let tt=T.children;for(let at=0,ut=tt.length;at<ut;at++)al(tt[at],O,G,W)}function Gc(T,O,G,W){let B=T.opaque,tt=T.transmissive,at=T.transparent;p.setupLightsView(G),j===!0&&et.setGlobalState(x.clippingPlanes,G),W&&St.viewport(I.copy(W)),B.length>0&&kr(B,O,G),tt.length>0&&kr(tt,O,G),at.length>0&&kr(at,O,G),St.buffers.depth.setTest(!0),St.buffers.depth.setMask(!0),St.buffers.color.setMask(!0),St.setPolygonOffset(!1)}function Wc(T,O,G,W){if((G.isScene===!0?G.overrideMaterial:null)!==null)return;p.state.transmissionRenderTarget[W.id]===void 0&&(p.state.transmissionRenderTarget[W.id]=new dn(1,1,{generateMipmaps:!0,type:Kt.has("EXT_color_buffer_half_float")||Kt.has("EXT_color_buffer_float")?_i:Nn,minFilter:Un,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:ne.workingColorSpace}));let tt=p.state.transmissionRenderTarget[W.id],at=W.viewport||I;tt.setSize(at.z*x.transmissionResolutionScale,at.w*x.transmissionResolutionScale);let ut=x.getRenderTarget();x.setRenderTarget(tt),x.getClearColor(N),z=x.getClearAlpha(),z<1&&x.setClearColor(16777215,.5),x.clear(),jt&&At.render(G);let mt=x.toneMapping;x.toneMapping=ti;let Nt=W.viewport;if(W.viewport!==void 0&&(W.viewport=void 0),p.setupLightsView(W),j===!0&&et.setGlobalState(x.clippingPlanes,W),kr(T,G,W),C.updateMultisampleRenderTarget(tt),C.updateRenderTargetMipmap(tt),Kt.has("WEBGL_multisampled_render_to_texture")===!1){let kt=!1;for(let wt=0,ee=O.length;wt<ee;wt++){let ae=O[wt],Ae=ae.object,Se=ae.geometry,ie=ae.material,Et=ae.group;if(ie.side===Be&&Ae.layers.test(W.layers)){let Ne=ie.side;ie.side=Oe,ie.needsUpdate=!0,qc(Ae,G,W,Se,ie,Et),ie.side=Ne,ie.needsUpdate=!0,kt=!0}}kt===!0&&(C.updateMultisampleRenderTarget(tt),C.updateRenderTargetMipmap(tt))}x.setRenderTarget(ut),x.setClearColor(N,z),Nt!==void 0&&(W.viewport=Nt),x.toneMapping=mt}function kr(T,O,G){let W=O.isScene===!0?O.overrideMaterial:null;for(let B=0,tt=T.length;B<tt;B++){let at=T[B],ut=at.object,mt=at.geometry,Nt=W===null?at.material:W,kt=at.group;ut.layers.test(G.layers)&&qc(ut,O,G,mt,Nt,kt)}}function qc(T,O,G,W,B,tt){T.onBeforeRender(x,O,G,W,B,tt),T.modelViewMatrix.multiplyMatrices(G.matrixWorldInverse,T.matrixWorld),T.normalMatrix.getNormalMatrix(T.modelViewMatrix),B.onBeforeRender(x,O,G,W,T,tt),B.transparent===!0&&B.side===Be&&B.forceSinglePass===!1?(B.side=Oe,B.needsUpdate=!0,x.renderBufferDirect(G,O,W,B,T,tt),B.side=wn,B.needsUpdate=!0,x.renderBufferDirect(G,O,W,B,T,tt),B.side=Be):x.renderBufferDirect(G,O,W,B,T,tt),T.onAfterRender(x,O,G,W,B,tt)}function Or(T,O,G){O.isScene!==!0&&(O=ye);let W=Mt.get(T),B=p.state.lights,tt=p.state.shadowsArray,at=B.state.version,ut=_t.getParameters(T,B.state,tt,O,G),mt=_t.getProgramCacheKey(ut),Nt=W.programs;W.environment=T.isMeshStandardMaterial?O.environment:null,W.fog=O.fog,W.envMap=(T.isMeshStandardMaterial?V:S).get(T.envMap||W.environment),W.envMapRotation=W.environment!==null&&T.envMap===null?O.environmentRotation:T.envMapRotation,Nt===void 0&&(T.addEventListener("dispose",Ft),Nt=new Map,W.programs=Nt);let kt=Nt.get(mt);if(kt!==void 0){if(W.currentProgram===kt&&W.lightsStateVersion===at)return Yc(T,ut),kt}else ut.uniforms=_t.getUniforms(T),T.onBeforeCompile(ut,x),kt=_t.acquireProgram(ut,mt),Nt.set(mt,kt),W.uniforms=ut.uniforms;let wt=W.uniforms;return(!T.isShaderMaterial&&!T.isRawShaderMaterial||T.clipping===!0)&&(wt.clippingPlanes=et.uniform),Yc(T,ut),W.needsLights=Cu(T),W.lightsStateVersion=at,W.needsLights&&(wt.ambientLightColor.value=B.state.ambient,wt.lightProbe.value=B.state.probe,wt.directionalLights.value=B.state.directional,wt.directionalLightShadows.value=B.state.directionalShadow,wt.spotLights.value=B.state.spot,wt.spotLightShadows.value=B.state.spotShadow,wt.rectAreaLights.value=B.state.rectArea,wt.ltc_1.value=B.state.rectAreaLTC1,wt.ltc_2.value=B.state.rectAreaLTC2,wt.pointLights.value=B.state.point,wt.pointLightShadows.value=B.state.pointShadow,wt.hemisphereLights.value=B.state.hemi,wt.directionalShadowMap.value=B.state.directionalShadowMap,wt.directionalShadowMatrix.value=B.state.directionalShadowMatrix,wt.spotShadowMap.value=B.state.spotShadowMap,wt.spotLightMatrix.value=B.state.spotLightMatrix,wt.spotLightMap.value=B.state.spotLightMap,wt.pointShadowMap.value=B.state.pointShadowMap,wt.pointShadowMatrix.value=B.state.pointShadowMatrix),W.currentProgram=kt,W.uniformsList=null,kt}function Xc(T){if(T.uniformsList===null){let O=T.currentProgram.getUniforms();T.uniformsList=As.seqWithValue(O.seq,T.uniforms)}return T.uniformsList}function Yc(T,O){let G=Mt.get(T);G.outputColorSpace=O.outputColorSpace,G.batching=O.batching,G.batchingColor=O.batchingColor,G.instancing=O.instancing,G.instancingColor=O.instancingColor,G.instancingMorph=O.instancingMorph,G.skinning=O.skinning,G.morphTargets=O.morphTargets,G.morphNormals=O.morphNormals,G.morphColors=O.morphColors,G.morphTargetsCount=O.morphTargetsCount,G.numClippingPlanes=O.numClippingPlanes,G.numIntersection=O.numClipIntersection,G.vertexAlphas=O.vertexAlphas,G.vertexTangents=O.vertexTangents,G.toneMapping=O.toneMapping}function Au(T,O,G,W,B){O.isScene!==!0&&(O=ye),C.resetTextureUnits();let tt=O.fog,at=W.isMeshStandardMaterial?O.environment:null,ut=R===null?x.outputColorSpace:R.isXRRenderTarget===!0?R.texture.colorSpace:$n,mt=(W.isMeshStandardMaterial?V:S).get(W.envMap||at),Nt=W.vertexColors===!0&&!!G.attributes.color&&G.attributes.color.itemSize===4,kt=!!G.attributes.tangent&&(!!W.normalMap||W.anisotropy>0),wt=!!G.morphAttributes.position,ee=!!G.morphAttributes.normal,ae=!!G.morphAttributes.color,Ae=ti;W.toneMapped&&(R===null||R.isXRRenderTarget===!0)&&(Ae=x.toneMapping);let Se=G.morphAttributes.position||G.morphAttributes.normal||G.morphAttributes.color,ie=Se!==void 0?Se.length:0,Et=Mt.get(W),Ne=p.state.lights;if(j===!0&&(gt===!0||T!==b)){let Ye=T===b&&W.id===M;et.setState(W,T,Ye)}let oe=!1;W.version===Et.__version?(Et.needsLights&&Et.lightsStateVersion!==Ne.state.version||Et.outputColorSpace!==ut||B.isBatchedMesh&&Et.batching===!1||!B.isBatchedMesh&&Et.batching===!0||B.isBatchedMesh&&Et.batchingColor===!0&&B.colorTexture===null||B.isBatchedMesh&&Et.batchingColor===!1&&B.colorTexture!==null||B.isInstancedMesh&&Et.instancing===!1||!B.isInstancedMesh&&Et.instancing===!0||B.isSkinnedMesh&&Et.skinning===!1||!B.isSkinnedMesh&&Et.skinning===!0||B.isInstancedMesh&&Et.instancingColor===!0&&B.instanceColor===null||B.isInstancedMesh&&Et.instancingColor===!1&&B.instanceColor!==null||B.isInstancedMesh&&Et.instancingMorph===!0&&B.morphTexture===null||B.isInstancedMesh&&Et.instancingMorph===!1&&B.morphTexture!==null||Et.envMap!==mt||W.fog===!0&&Et.fog!==tt||Et.numClippingPlanes!==void 0&&(Et.numClippingPlanes!==et.numPlanes||Et.numIntersection!==et.numIntersection)||Et.vertexAlphas!==Nt||Et.vertexTangents!==kt||Et.morphTargets!==wt||Et.morphNormals!==ee||Et.morphColors!==ae||Et.toneMapping!==Ae||Et.morphTargetsCount!==ie)&&(oe=!0):(oe=!0,Et.__version=W.version);let yn=Et.currentProgram;oe===!0&&(yn=Or(W,O,B));let is=!1,je=!1,ks=!1,xe=yn.getUniforms(),hn=Et.uniforms;if(St.useProgram(yn.program)&&(is=!0,je=!0,ks=!0),W.id!==M&&(M=W.id,je=!0),is||b!==T){St.buffers.depth.getReversed()?(st.copy(T.projectionMatrix),u0(st),f0(st),xe.setValue(U,"projectionMatrix",st)):xe.setValue(U,"projectionMatrix",T.projectionMatrix),xe.setValue(U,"viewMatrix",T.matrixWorldInverse);let Ke=xe.map.cameraPosition;Ke!==void 0&&Ke.setValue(U,Ct.setFromMatrixPosition(T.matrixWorld)),Zt.logarithmicDepthBuffer&&xe.setValue(U,"logDepthBufFC",2/(Math.log(T.far+1)/Math.LN2)),(W.isMeshPhongMaterial||W.isMeshToonMaterial||W.isMeshLambertMaterial||W.isMeshBasicMaterial||W.isMeshStandardMaterial||W.isShaderMaterial)&&xe.setValue(U,"isOrthographic",T.isOrthographicCamera===!0),b!==T&&(b=T,je=!0,ks=!0)}if(B.isSkinnedMesh){xe.setOptional(U,B,"bindMatrix"),xe.setOptional(U,B,"bindMatrixInverse");let Ye=B.skeleton;Ye&&(Ye.boneTexture===null&&Ye.computeBoneTexture(),xe.setValue(U,"boneTexture",Ye.boneTexture,C))}B.isBatchedMesh&&(xe.setOptional(U,B,"batchingTexture"),xe.setValue(U,"batchingTexture",B._matricesTexture,C),xe.setOptional(U,B,"batchingIdTexture"),xe.setValue(U,"batchingIdTexture",B._indirectTexture,C),xe.setOptional(U,B,"batchingColorTexture"),B._colorsTexture!==null&&xe.setValue(U,"batchingColorTexture",B._colorsTexture,C));let un=G.morphAttributes;if((un.position!==void 0||un.normal!==void 0||un.color!==void 0)&&Ut.update(B,G,yn),(je||Et.receiveShadow!==B.receiveShadow)&&(Et.receiveShadow=B.receiveShadow,xe.setValue(U,"receiveShadow",B.receiveShadow)),W.isMeshGouraudMaterial&&W.envMap!==null&&(hn.envMap.value=mt,hn.flipEnvMap.value=mt.isCubeTexture&&mt.isRenderTargetTexture===!1?-1:1),W.isMeshStandardMaterial&&W.envMap===null&&O.environment!==null&&(hn.envMapIntensity.value=O.environmentIntensity),je&&(xe.setValue(U,"toneMappingExposure",x.toneMappingExposure),Et.needsLights&&Ru(hn,ks),tt&&W.fog===!0&&lt.refreshFogUniforms(hn,tt),lt.refreshMaterialUniforms(hn,W,H,q,p.state.transmissionRenderTarget[T.id]),As.upload(U,Xc(Et),hn,C)),W.isShaderMaterial&&W.uniformsNeedUpdate===!0&&(As.upload(U,Xc(Et),hn,C),W.uniformsNeedUpdate=!1),W.isSpriteMaterial&&xe.setValue(U,"center",B.center),xe.setValue(U,"modelViewMatrix",B.modelViewMatrix),xe.setValue(U,"normalMatrix",B.normalMatrix),xe.setValue(U,"modelMatrix",B.matrixWorld),W.isShaderMaterial||W.isRawShaderMaterial){let Ye=W.uniformsGroups;for(let Ke=0,ol=Ye.length;Ke<ol;Ke++){let Ti=Ye[Ke];k.update(Ti,yn),k.bind(Ti,yn)}}return yn}function Ru(T,O){T.ambientLightColor.needsUpdate=O,T.lightProbe.needsUpdate=O,T.directionalLights.needsUpdate=O,T.directionalLightShadows.needsUpdate=O,T.pointLights.needsUpdate=O,T.pointLightShadows.needsUpdate=O,T.spotLights.needsUpdate=O,T.spotLightShadows.needsUpdate=O,T.rectAreaLights.needsUpdate=O,T.hemisphereLights.needsUpdate=O}function Cu(T){return T.isMeshLambertMaterial||T.isMeshToonMaterial||T.isMeshPhongMaterial||T.isMeshStandardMaterial||T.isShadowMaterial||T.isShaderMaterial&&T.lights===!0}this.getActiveCubeFace=function(){return w},this.getActiveMipmapLevel=function(){return A},this.getRenderTarget=function(){return R},this.setRenderTargetTextures=function(T,O,G){Mt.get(T.texture).__webglTexture=O,Mt.get(T.depthTexture).__webglTexture=G;let W=Mt.get(T);W.__hasExternalTextures=!0,W.__autoAllocateDepthBuffer=G===void 0,W.__autoAllocateDepthBuffer||Kt.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),W.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(T,O){let G=Mt.get(T);G.__webglFramebuffer=O,G.__useDefaultFramebuffer=O===void 0};let Pu=U.createFramebuffer();this.setRenderTarget=function(T,O=0,G=0){R=T,w=O,A=G;let W=!0,B=null,tt=!1,at=!1;if(T){let mt=Mt.get(T);if(mt.__useDefaultFramebuffer!==void 0)St.bindFramebuffer(U.FRAMEBUFFER,null),W=!1;else if(mt.__webglFramebuffer===void 0)C.setupRenderTarget(T);else if(mt.__hasExternalTextures)C.rebindTextures(T,Mt.get(T.texture).__webglTexture,Mt.get(T.depthTexture).__webglTexture);else if(T.depthBuffer){let wt=T.depthTexture;if(mt.__boundDepthTexture!==wt){if(wt!==null&&Mt.has(wt)&&(T.width!==wt.image.width||T.height!==wt.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");C.setupDepthRenderbuffer(T)}}let Nt=T.texture;(Nt.isData3DTexture||Nt.isDataArrayTexture||Nt.isCompressedArrayTexture)&&(at=!0);let kt=Mt.get(T).__webglFramebuffer;T.isWebGLCubeRenderTarget?(Array.isArray(kt[O])?B=kt[O][G]:B=kt[O],tt=!0):T.samples>0&&C.useMultisampledRTT(T)===!1?B=Mt.get(T).__webglMultisampledFramebuffer:Array.isArray(kt)?B=kt[G]:B=kt,I.copy(T.viewport),P.copy(T.scissor),L=T.scissorTest}else I.copy(nt).multiplyScalar(H).floor(),P.copy(Dt).multiplyScalar(H).floor(),L=qt;if(G!==0&&(B=Pu),St.bindFramebuffer(U.FRAMEBUFFER,B)&&W&&St.drawBuffers(T,B),St.viewport(I),St.scissor(P),St.setScissorTest(L),tt){let mt=Mt.get(T.texture);U.framebufferTexture2D(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_CUBE_MAP_POSITIVE_X+O,mt.__webglTexture,G)}else if(at){let mt=Mt.get(T.texture),Nt=O;U.framebufferTextureLayer(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0,mt.__webglTexture,G,Nt)}else if(T!==null&&G!==0){let mt=Mt.get(T.texture);U.framebufferTexture2D(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_2D,mt.__webglTexture,G)}M=-1},this.readRenderTargetPixels=function(T,O,G,W,B,tt,at){if(!(T&&T.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let ut=Mt.get(T).__webglFramebuffer;if(T.isWebGLCubeRenderTarget&&at!==void 0&&(ut=ut[at]),ut){St.bindFramebuffer(U.FRAMEBUFFER,ut);try{let mt=T.texture,Nt=mt.format,kt=mt.type;if(!Zt.textureFormatReadable(Nt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!Zt.textureTypeReadable(kt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}O>=0&&O<=T.width-W&&G>=0&&G<=T.height-B&&U.readPixels(O,G,W,B,Ht.convert(Nt),Ht.convert(kt),tt)}finally{let mt=R!==null?Mt.get(R).__webglFramebuffer:null;St.bindFramebuffer(U.FRAMEBUFFER,mt)}}},this.readRenderTargetPixelsAsync=async function(T,O,G,W,B,tt,at){if(!(T&&T.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let ut=Mt.get(T).__webglFramebuffer;if(T.isWebGLCubeRenderTarget&&at!==void 0&&(ut=ut[at]),ut){let mt=T.texture,Nt=mt.format,kt=mt.type;if(!Zt.textureFormatReadable(Nt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!Zt.textureTypeReadable(kt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(O>=0&&O<=T.width-W&&G>=0&&G<=T.height-B){St.bindFramebuffer(U.FRAMEBUFFER,ut);let wt=U.createBuffer();U.bindBuffer(U.PIXEL_PACK_BUFFER,wt),U.bufferData(U.PIXEL_PACK_BUFFER,tt.byteLength,U.STREAM_READ),U.readPixels(O,G,W,B,Ht.convert(Nt),Ht.convert(kt),0);let ee=R!==null?Mt.get(R).__webglFramebuffer:null;St.bindFramebuffer(U.FRAMEBUFFER,ee);let ae=U.fenceSync(U.SYNC_GPU_COMMANDS_COMPLETE,0);return U.flush(),await h0(U,ae,4),U.bindBuffer(U.PIXEL_PACK_BUFFER,wt),U.getBufferSubData(U.PIXEL_PACK_BUFFER,0,tt),U.deleteBuffer(wt),U.deleteSync(ae),tt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(T,O=null,G=0){T.isTexture!==!0&&(Yi("WebGLRenderer: copyFramebufferToTexture function signature has changed."),O=arguments[0]||null,T=arguments[1]);let W=Math.pow(2,-G),B=Math.floor(T.image.width*W),tt=Math.floor(T.image.height*W),at=O!==null?O.x:0,ut=O!==null?O.y:0;C.setTexture2D(T,0),U.copyTexSubImage2D(U.TEXTURE_2D,G,0,0,at,ut,B,tt),St.unbindTexture()};let Iu=U.createFramebuffer(),Lu=U.createFramebuffer();this.copyTextureToTexture=function(T,O,G=null,W=null,B=0,tt=null){T.isTexture!==!0&&(Yi("WebGLRenderer: copyTextureToTexture function signature has changed."),W=arguments[0]||null,T=arguments[1],O=arguments[2],tt=arguments[3]||0,G=null),tt===null&&(B!==0?(Yi("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),tt=B,B=0):tt=0);let at,ut,mt,Nt,kt,wt,ee,ae,Ae,Se=T.isCompressedTexture?T.mipmaps[tt]:T.image;if(G!==null)at=G.max.x-G.min.x,ut=G.max.y-G.min.y,mt=G.isBox3?G.max.z-G.min.z:1,Nt=G.min.x,kt=G.min.y,wt=G.isBox3?G.min.z:0;else{let un=Math.pow(2,-B);at=Math.floor(Se.width*un),ut=Math.floor(Se.height*un),T.isDataArrayTexture?mt=Se.depth:T.isData3DTexture?mt=Math.floor(Se.depth*un):mt=1,Nt=0,kt=0,wt=0}W!==null?(ee=W.x,ae=W.y,Ae=W.z):(ee=0,ae=0,Ae=0);let ie=Ht.convert(O.format),Et=Ht.convert(O.type),Ne;O.isData3DTexture?(C.setTexture3D(O,0),Ne=U.TEXTURE_3D):O.isDataArrayTexture||O.isCompressedArrayTexture?(C.setTexture2DArray(O,0),Ne=U.TEXTURE_2D_ARRAY):(C.setTexture2D(O,0),Ne=U.TEXTURE_2D),U.pixelStorei(U.UNPACK_FLIP_Y_WEBGL,O.flipY),U.pixelStorei(U.UNPACK_PREMULTIPLY_ALPHA_WEBGL,O.premultiplyAlpha),U.pixelStorei(U.UNPACK_ALIGNMENT,O.unpackAlignment);let oe=U.getParameter(U.UNPACK_ROW_LENGTH),yn=U.getParameter(U.UNPACK_IMAGE_HEIGHT),is=U.getParameter(U.UNPACK_SKIP_PIXELS),je=U.getParameter(U.UNPACK_SKIP_ROWS),ks=U.getParameter(U.UNPACK_SKIP_IMAGES);U.pixelStorei(U.UNPACK_ROW_LENGTH,Se.width),U.pixelStorei(U.UNPACK_IMAGE_HEIGHT,Se.height),U.pixelStorei(U.UNPACK_SKIP_PIXELS,Nt),U.pixelStorei(U.UNPACK_SKIP_ROWS,kt),U.pixelStorei(U.UNPACK_SKIP_IMAGES,wt);let xe=T.isDataArrayTexture||T.isData3DTexture,hn=O.isDataArrayTexture||O.isData3DTexture;if(T.isDepthTexture){let un=Mt.get(T),Ye=Mt.get(O),Ke=Mt.get(un.__renderTarget),ol=Mt.get(Ye.__renderTarget);St.bindFramebuffer(U.READ_FRAMEBUFFER,Ke.__webglFramebuffer),St.bindFramebuffer(U.DRAW_FRAMEBUFFER,ol.__webglFramebuffer);for(let Ti=0;Ti<mt;Ti++)xe&&(U.framebufferTextureLayer(U.READ_FRAMEBUFFER,U.COLOR_ATTACHMENT0,Mt.get(T).__webglTexture,B,wt+Ti),U.framebufferTextureLayer(U.DRAW_FRAMEBUFFER,U.COLOR_ATTACHMENT0,Mt.get(O).__webglTexture,tt,Ae+Ti)),U.blitFramebuffer(Nt,kt,at,ut,ee,ae,at,ut,U.DEPTH_BUFFER_BIT,U.NEAREST);St.bindFramebuffer(U.READ_FRAMEBUFFER,null),St.bindFramebuffer(U.DRAW_FRAMEBUFFER,null)}else if(B!==0||T.isRenderTargetTexture||Mt.has(T)){let un=Mt.get(T),Ye=Mt.get(O);St.bindFramebuffer(U.READ_FRAMEBUFFER,Iu),St.bindFramebuffer(U.DRAW_FRAMEBUFFER,Lu);for(let Ke=0;Ke<mt;Ke++)xe?U.framebufferTextureLayer(U.READ_FRAMEBUFFER,U.COLOR_ATTACHMENT0,un.__webglTexture,B,wt+Ke):U.framebufferTexture2D(U.READ_FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_2D,un.__webglTexture,B),hn?U.framebufferTextureLayer(U.DRAW_FRAMEBUFFER,U.COLOR_ATTACHMENT0,Ye.__webglTexture,tt,Ae+Ke):U.framebufferTexture2D(U.DRAW_FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_2D,Ye.__webglTexture,tt),B!==0?U.blitFramebuffer(Nt,kt,at,ut,ee,ae,at,ut,U.COLOR_BUFFER_BIT,U.NEAREST):hn?U.copyTexSubImage3D(Ne,tt,ee,ae,Ae+Ke,Nt,kt,at,ut):U.copyTexSubImage2D(Ne,tt,ee,ae,Nt,kt,at,ut);St.bindFramebuffer(U.READ_FRAMEBUFFER,null),St.bindFramebuffer(U.DRAW_FRAMEBUFFER,null)}else hn?T.isDataTexture||T.isData3DTexture?U.texSubImage3D(Ne,tt,ee,ae,Ae,at,ut,mt,ie,Et,Se.data):O.isCompressedArrayTexture?U.compressedTexSubImage3D(Ne,tt,ee,ae,Ae,at,ut,mt,ie,Se.data):U.texSubImage3D(Ne,tt,ee,ae,Ae,at,ut,mt,ie,Et,Se):T.isDataTexture?U.texSubImage2D(U.TEXTURE_2D,tt,ee,ae,at,ut,ie,Et,Se.data):T.isCompressedTexture?U.compressedTexSubImage2D(U.TEXTURE_2D,tt,ee,ae,Se.width,Se.height,ie,Se.data):U.texSubImage2D(U.TEXTURE_2D,tt,ee,ae,at,ut,ie,Et,Se);U.pixelStorei(U.UNPACK_ROW_LENGTH,oe),U.pixelStorei(U.UNPACK_IMAGE_HEIGHT,yn),U.pixelStorei(U.UNPACK_SKIP_PIXELS,is),U.pixelStorei(U.UNPACK_SKIP_ROWS,je),U.pixelStorei(U.UNPACK_SKIP_IMAGES,ks),tt===0&&O.generateMipmaps&&U.generateMipmap(Ne),St.unbindTexture()},this.copyTextureToTexture3D=function(T,O,G=null,W=null,B=0){return T.isTexture!==!0&&(Yi("WebGLRenderer: copyTextureToTexture3D function signature has changed."),G=arguments[0]||null,W=arguments[1]||null,T=arguments[2],O=arguments[3],B=arguments[4]||0),Yi('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(T,O,G,W,B)},this.initRenderTarget=function(T){Mt.get(T).__webglFramebuffer===void 0&&C.setupRenderTarget(T)},this.initTexture=function(T){T.isCubeTexture?C.setTextureCube(T,0):T.isData3DTexture?C.setTexture3D(T,0):T.isDataArrayTexture||T.isCompressedArrayTexture?C.setTexture2DArray(T,0):C.setTexture2D(T,0),St.unbindTexture()},this.resetState=function(){w=0,A=0,R=null,St.reset(),pe.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Ln}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorspace=ne._getDrawingBufferColorSpace(t),e.unpackColorSpace=ne._getUnpackColorSpace()}};var Ee={uKeyDir:{value:new D(-.45,.62,.64).normalize()},uKeyCol:{value:new Pt(1.42,1.17,.96)},uSky:{value:new Pt(.27,.35,.47)},uHor:{value:new Pt(.66,.46,.36)},uGnd:{value:new Pt(.17,.13,.12)},uRimA:{value:new D(.75,.35,-.75).normalize()},uRimAC:{value:new Pt(1.7,.85,.38)},uRimB:{value:new D(-.8,.45,-.6).normalize()},uRimBC:{value:new Pt(.4,.7,1)},uFill:{value:.2},uTime:{value:0},uFire:{value:1}},Cs=`
uniform vec3 uKeyDir,uKeyCol,uSky,uHor,uGnd,uRimA,uRimAC,uRimB,uRimBC; uniform float uFill,uTime,uFire;
vec3 envDiffuse(vec3 n){ float y=n.y; vec3 c=mix(uHor*0.42,uSky,smoothstep(-0.1,0.9,y)); return mix(uGnd,c,smoothstep(-0.75,0.25,y)); }
// 金属・革の映り込み。粗さで帯をぼかした簡易スタジオ環境
vec3 envSpec(vec3 r,float rough){
  float b=0.06+rough*0.75, y=r.y;
  vec3 c=mix(uHor*1.15,uSky*0.95,smoothstep(0.02-b,0.35+b,y));
  c=mix(uGnd*0.55,c,smoothstep(-0.12-b,0.05+b,y));
  c+=uHor*0.55*exp(-pow((y-0.04)/(0.09+b*0.55),2.0))*(1.0-rough*0.6);
  float k=max(dot(r,uKeyDir),0.0); c+=uKeyCol*0.55*pow(k,mix(48.0,3.0,sqrt(rough)))*(1.0-rough*0.55);
  c+=uRimAC*0.35*pow(max(dot(r,uRimA),0.0),mix(24.0,3.0,rough));
  c+=uRimBC*0.30*pow(max(dot(r,uRimB),0.0),mix(24.0,3.0,rough));
  return c;
}
`;var $1="varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.0,1.0); }",Bo=class{constructor(t,{samples:e=4}={}){this.r=t;let n=(r,a,o={})=>new dn(r,a,{type:_i,minFilter:Qe,magFilter:Qe,depthBuffer:!1,...o});this.main=n(4,4,{samples:e,depthBuffer:!0}),this.b=[0,1,2].map(()=>[n(4,4),n(4,4)]),this.cam=new Hi(-1,1,1,-1,0,1),this.quad=new ue(new Jn(2,2)),this.quad.frustumCulled=!1,this.scene=new mi,this.scene.add(this.quad);let i=(r,a)=>new de({uniforms:r,vertexShader:$1,fragmentShader:a,depthTest:!1,depthWrite:!1,toneMapped:!1});this.mBright=i({t:{value:null},px:{value:new vt}},"varying vec2 vUv; uniform sampler2D t; uniform vec2 px; void main(){ vec3 c=vec3(0.0); for(int i=-1;i<=1;i+=2) for(int j=-1;j<=1;j+=2){ vec3 s=clamp(texture2D(t,vUv+vec2(i,j)*px).rgb,vec3(0.0),vec3(12.0)); float l=max(s.r,max(s.g,s.b)); c+=s*smoothstep(1.0,2.4,l)/(1.0+l*0.12); } gl_FragColor=vec4(c*0.25,1.0); }"),this.mBlur=i({t:{value:null},d:{value:new vt}},"varying vec2 vUv; uniform sampler2D t; uniform vec2 d; void main(){ vec3 c=texture2D(t,vUv).rgb*0.227; c+=(texture2D(t,vUv+d*1.385).rgb+texture2D(t,vUv-d*1.385).rgb)*0.316; c+=(texture2D(t,vUv+d*3.231).rgb+texture2D(t,vUv-d*3.231).rgb)*0.0703; gl_FragColor=vec4(c,1.0); }"),this.mOut=i({t:{value:null},b0:{value:null},b1:{value:null},b2:{value:null},uBloom:{value:.5},uVig:{value:.36},uExp:{value:1},uSat:{value:1.06},uFlash:{value:0},uBlack:{value:0},uAsp:{value:1.7},uGrey:{value:0}},`varying vec2 vUv; uniform sampler2D t,b0,b1,b2; uniform float uBloom,uVig,uExp,uSat,uFlash,uBlack,uAsp,uGrey;
      vec3 tm(vec3 x){ x*=0.80; return clamp((x*(2.43*x+0.06))/(x*(2.35*x+0.62)+0.15),0.0,1.0); }
      float hh(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
      void main(){ vec3 c=texture2D(t,vUv).rgb; c+=(texture2D(b0,vUv).rgb*0.5+texture2D(b1,vUv).rgb*0.6+texture2D(b2,vUv).rgb*0.7)*uBloom; c*=uExp;
        vec2 q=(vUv-0.5)*vec2(min(uAsp,2.0)/1.78,1.0); float v=1.0-uVig*smoothstep(0.28,0.86,length(q)*1.35); c*=v; c=tm(c); float l=dot(c,vec3(0.2126,0.7152,0.0722)); c=mix(vec3(l),c,uSat*(1.0-uGrey)); 
        c=mix(c,c*vec3(0.965,1.0,1.045)+vec3(0.0,0.004,0.012),1.0-smoothstep(0.0,0.45,l)); c=mix(c,c*vec3(1.025,1.0,0.965),smoothstep(0.45,1.0,l)); c=mix(c,vec3(1.0,0.97,0.9),uFlash); c*=1.0-uBlack;
        c=pow(c,vec3(1.0/2.2)); c+=(hh(gl_FragCoord.xy)-0.5)/255.0; gl_FragColor=vec4(c,1.0); }`),this.bloom=!0}setSize(t,e){this.main.setSize(t,e),this.w=t,this.h=e;let n=t>>2,i=e>>2;for(let r of this.b)n=Math.max(2,n),i=Math.max(2,i),r[0].setSize(n,i),r[1].setSize(n,i),n>>=1,i>>=1;this.mOut.uniforms.uAsp.value=t/e}pass(t,e){this.quad.material=t,this.r.setRenderTarget(e),this.r.render(this.scene,this.cam)}render(t,e){let n=this.r;n.setRenderTarget(this.main),n.clear(),n.render(t,e);let i=n.shadowMap.autoUpdate;if(n.shadowMap.autoUpdate=!1,this.bloom){this.mBright.uniforms.t.value=this.main.texture,this.mBright.uniforms.px.value.set(1/this.w,1/this.h),this.pass(this.mBright,this.b[0][0]);for(let a=0;a<3;a++){let[o,l]=this.b[a];a&&(this.mBlur.uniforms.t.value=this.b[a-1][0].texture,this.mBlur.uniforms.d.value.set(.5/o.width,.5/o.height),this.pass(this.mBlur,o)),this.mBlur.uniforms.t.value=o.texture,this.mBlur.uniforms.d.value.set(1/o.width,0),this.pass(this.mBlur,l),this.mBlur.uniforms.t.value=l.texture,this.mBlur.uniforms.d.value.set(0,1/o.height),this.pass(this.mBlur,o)}}let r=this.mOut.uniforms;r.t.value=this.main.texture,r.b0.value=this.b[0][0].texture,r.b1.value=this.b[1][0].texture,r.b2.value=this.b[2][0].texture,this.pass(this.mOut,null),n.shadowMap.autoUpdate=i}};var Rr=Math.PI,G0=Rr*2,Gt=Rr/180,Wt=(s,t,e)=>s<t?t:s>e?e:s,Le=s=>s<0?0:s>1?1:s,It=(s,t,e)=>s+(t-s)*e,Pc=(s,t,e)=>{let n=Le((e-s)/(t-s));return n*n*(3-2*n)},yi=s=>(s=Le(s),s*s*s*(s*(s*6-15)+10)),Bn=s=>(s=(s+Rr)%G0,s<0&&(s+=G0),s-Rr);var yt=(s,t)=>[s[0]+t[0],s[1]+t[1],s[2]+t[2]],Rt=(s,t)=>[s[0]-t[0],s[1]-t[1],s[2]-t[2]],Yt=(s,t)=>[s[0]*t,s[1]*t,s[2]*t],ei=(s,t,e)=>[s[0]+t[0]*e,s[1]+t[1]*e,s[2]+t[2]*e],Fe=(s,t)=>s[0]*t[0]+s[1]*t[1]+s[2]*t[2],Ce=(s,t)=>[s[1]*t[2]-s[2]*t[1],s[2]*t[0]-s[0]*t[2],s[0]*t[1]-s[1]*t[0]],ze=s=>Math.sqrt(s[0]*s[0]+s[1]*s[1]+s[2]*s[2]),Ps=(s,t)=>Math.hypot(s[0]-t[0],s[1]-t[1],s[2]-t[2]),ve=s=>{let t=ze(s)||1;return[s[0]/t,s[1]/t,s[2]/t]},Xe=(s,t,e)=>[s[0]+(t[0]-s[0])*e,s[1]+(t[1]-s[1])*e,s[2]+(t[2]-s[2])*e],xn=(s,t)=>{let e=Fe(s,t);return ve([s[0]-t[0]*e,s[1]-t[1]*e,s[2]-t[2]*e])},an=()=>[0,0,0,1],Tt=(s,t)=>[s[3]*t[0]+s[0]*t[3]+s[1]*t[2]-s[2]*t[1],s[3]*t[1]-s[0]*t[2]+s[1]*t[3]+s[2]*t[0],s[3]*t[2]+s[0]*t[1]-s[1]*t[0]+s[2]*t[3],s[3]*t[3]-s[0]*t[0]-s[1]*t[1]-s[2]*t[2]],we=s=>[-s[0],-s[1],-s[2],s[3]],Cr=s=>{let t=Math.hypot(s[0],s[1],s[2],s[3])||1;return[s[0]/t,s[1]/t,s[2]/t,s[3]/t]},_e=(s,t)=>{let e=Math.sin(t/2);return[s[0]*e,s[1]*e,s[2]*e,Math.cos(t/2)]},xt=(s,t)=>{let e=s[0],n=s[1],i=s[2],r=s[3],a=t[0],o=t[1],l=t[2],c=2*(n*l-i*o),h=2*(i*a-e*l),u=2*(e*o-n*a);return[a+r*c+n*u-i*h,o+r*h+i*c-e*u,l+r*u+e*h-n*c]},De=(s,t,e)=>{let n=s[0]*t[0]+s[1]*t[1]+s[2]*t[2]+s[3]*t[3],i=1;n<0&&(n=-n,i=-1);let r,a;if(n>.9995)r=1-e,a=e*i;else{let o=Math.acos(n),l=Math.sin(o);r=Math.sin((1-e)*o)/l,a=Math.sin(e*o)/l*i}return Cr([s[0]*r+t[0]*a,s[1]*r+t[1]*a,s[2]*r+t[2]*a,s[3]*r+t[3]*a])},Is=(s,t,e)=>Tt(Tt(_e([0,1,0],s*Gt),_e([1,0,0],t*Gt)),_e([0,0,1],e*Gt)),W0=(s,t)=>{let e=Fe(s,t);if(e<-.99999){let i=Math.abs(s[0])<.9?xn([1,0,0],s):xn([0,1,0],s);return _e(i,Rr)}let n=Ce(s,t);return Cr([n[0],n[1],n[2],1+e])},on=(s,t,e)=>{let n=s[0],i=s[1],r=s[2],a=t[0],o=t[1],l=t[2],c=e[0],h=e[1],u=e[2],f=n+o+u,d;return f>0?(d=.5/Math.sqrt(f+1),[(l-h)*d,(c-r)*d,(i-a)*d,.25/d]):n>o&&n>u?(d=2*Math.sqrt(1+n-o-u),[.25*d,(a+i)/d,(c+r)/d,(l-h)/d]):o>u?(d=2*Math.sqrt(1+o-n-u),[(a+i)/d,.25*d,(h+l)/d,(c-r)/d]):(d=2*Math.sqrt(1+u-n-o),[(c+r)/d,(h+l)/d,.25*d,(i-a)/d])};var Fo=(s,t)=>{let e=s[0]*t[0]+s[1]*t[1]+s[2]*t[2],n=[t[0]*e,t[1]*e,t[2]*e,s[3]],i=Math.hypot(n[0],n[1],n[2],n[3]);return i<1e-6?an():[n[0]/i,n[1]/i,n[2]/i,n[3]/i]},Fn=s=>{let t=s>>>0,e=()=>{t=t+1831565813>>>0;let n=t;return n=Math.imul(n^n>>>15,n|1),n^=n+Math.imul(n^n>>>7,n|61),((n^n>>>14)>>>0)/4294967296};return e.state=()=>t,e.set=n=>{t=n>>>0},e};function q0(s,t){let e=s.length,n=new Array(e).fill(0);for(let i=1;i<e-1;i++){let r=s[i]-s[i-1],a=s[i+1]-s[i],o=(t[i]-t[i-1])/r,l=(t[i+1]-t[i])/a;if(o*l>0){let c=2*a+r,h=a+2*r;n[i]=(c+h)/(c/o+h/l)}}return n}var X0=(s,t,e,n,i,r)=>{let a=r*r,o=a*r;return(2*o-3*a+1)*s+(o-2*a+r)*i*e+(-2*o+3*a)*t+(o-a)*i*n};function Ic(s,t,e,n,i){let r=Rt(t,s),a=Rt(n,e),o=Rt(s,e),l=Fe(r,r),c=Fe(a,a),h=Fe(a,o),u,f;if(l<1e-9&&c<1e-9)u=f=0;else if(l<1e-9)u=0,f=Le(h/c);else{let v=Fe(r,o);if(c<1e-9)f=0,u=Le(-v/l);else{let m=Fe(r,a),p=l*c-m*m;u=p>1e-9?Le((m*h-v*c)/p):0,f=(m*u+h)/c,f<0?(f=0,u=Le(-v/l)):f>1&&(f=1,u=Le((m-v)/l))}}let d=[s[0]+r[0]*u,s[1]+r[1]*u,s[2]+r[2]*u],g=[e[0]+a[0]*f,e[1]+a[1]*f,e[2]+a[2]*f];return i&&(i.s=u,i.t=f,i.p=d,i.q=g),Ps(d,g)}var Ho=`
float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
float f2(vec2 p){ return 0.5*n2(p)+0.25*n2(p*2.03+7.1)+0.125*n2(p*4.1+3.3)+0.0625*n2(p*8.2+1.7); }`,K1=new D(.62,.075,-.78).normalize(),Z1=`
varying vec3 vD; uniform vec3 uSun; uniform float uTime,uCamY; ${Ho}
vec3 sky(vec3 d){
  float e=max(d.y,0.0), az=dot(normalize(d.xz+1e-5),normalize(uSun.xz)); float s=az*0.5+0.5; float sd=max(dot(d,uSun),0.0);
  vec3 hz=mix(vec3(0.30,0.22,0.31),vec3(1.05,0.46,0.20),pow(s,2.2)); vec3 md=mix(vec3(0.17,0.20,0.33),vec3(0.52,0.33,0.33),pow(s,2.0)); vec3 zn=vec3(0.045,0.085,0.165);
  vec3 c=mix(hz,md,smoothstep(0.0,0.20,e)); c=mix(c,zn,smoothstep(0.10,0.75,e));
  vec2 q=d.xz/(e+0.16); float w=f2(q*1.15+vec2(uTime*0.004,0.0)); float cl=smoothstep(0.40,0.66,f2(q*vec2(0.75,1.7)+w*1.3+vec2(uTime*0.006,2.0)))*smoothstep(0.015,0.10,e)*(1.0-smoothstep(0.55,0.95,e));
  float th=f2(q*2.6+w*2.0+5.0); vec3 lit=mix(vec3(0.50,0.33,0.38),vec3(1.45,0.62,0.30),pow(s,1.6)); vec3 dk=mix(vec3(0.13,0.13,0.21),vec3(0.36,0.19,0.20),s); c=mix(c,mix(lit,dk,smoothstep(0.25,0.62,th)),cl*0.82);
  c+=vec3(1.0,0.50,0.22)*(pow(sd,14.0)*0.30+pow(sd,160.0)*0.9)+vec3(4.2,2.5,1.2)*smoothstep(0.99955,0.99985,sd)*(1.0-cl*0.6);
  float st=step(0.9975,h21(floor(d.xz/(e+0.4)*190.0)))*smoothstep(0.35,0.8,e)*(1.0-cl); c+=vec3(0.6,0.7,0.9)*st*0.55*(0.6+0.4*sin(uTime*2.0+q.x*50.0)); return c;
}
void main(){
  vec3 d=normalize(vD); vec3 c;
  if(d.y>-0.0015) c=sky(d); else {
    float t=(72.0+uCamY)/max(-d.y,0.0008); vec2 p=d.xz*t; float far=exp(-t*0.00055);
    vec2 u=p*0.045; float a=f2(u+vec2(uTime*0.05,uTime*0.03)),b=f2(u*2.7-vec2(uTime*0.07,0.0)),k=f2(p*0.6+uTime*0.2); vec2 g=vec2(a-0.45,b-0.45)*0.5*far+(k-0.45)*0.35*exp(-t*0.006);
    vec3 n=normalize(vec3(g.x,1.0,g.y)); vec3 r=reflect(d,n); r.y=abs(r.y)+0.01; float fr=0.05+0.95*pow(1.0-max(-d.y,0.0),5.0);
    vec3 deep=vec3(0.018,0.050,0.075); c=mix(deep,sky(normalize(r))*0.80,clamp(fr*0.9+0.10,0.0,1.0)); float gl=pow(max(dot(normalize(r),uSun),0.0),130.0); c+=vec3(3.0,1.35,0.55)*gl*(0.35+1.2*smoothstep(0.35,0.62,k));
    c+=vec3(0.45,0.42,0.42)*smoothstep(0.60,0.74,a*0.6+b*0.4)*0.22*far; vec3 hz=sky(vec3(d.x,0.002,d.z)); c=mix(c,hz,smoothstep(900.0,9000.0,t)*0.92); 
  }
  // 遠い岬
  float an=atan(d.x,-d.z); float hgt=0.0; hgt=max(hgt,(f2(vec2(an*7.0,1.0))-0.34)*0.095*smoothstep(0.35,0.75,n2(vec2(an*1.7+4.0,9.0)))); float isl=smoothstep(0.0012,-0.0012,d.y-hgt)*step(-0.004,d.y)*step(0.002,hgt); c=mix(c,mix(vec3(0.10,0.09,0.14),c,0.42),isl);
  gl_FragColor=vec4(c,1.0);
}`,Lc=`
#include <common>
#include <shadowmap_pars_vertex>
attribute vec3 aPbr; varying vec3 vW,vN,vC,vL,vM; 
void main(){ mat4 im=modelMatrix;
#ifdef USE_INSTANCING
 im=modelMatrix*instanceMatrix;
#endif
 vec3 transformedNormal=normalMatrix*normal; vec4 worldPosition=im*vec4(position,1.0); vW=worldPosition.xyz; vN=normalize(mat3(im)*normal); vC=color; vM=aPbr; vL=position;
 gl_Position=projectionMatrix*viewMatrix*worldPosition;
 #include <shadowmap_vertex>
}`,$0=`
#include <common>
#include <packing>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
${Cs}${Ho}
varying vec3 vW,vN,vC,vL,vM; uniform vec3 uLampP; uniform float uHazeK;
vec3 bump(vec3 N,float h,float s){ vec3 dx=dFdx(vW),dy=dFdy(vW); vec3 r1=cross(dy,N),r2=cross(N,dx); float det=dot(dx,r1); vec3 g=sign(det)*(dFdx(h)*r1+dFdy(h)*r2); vec3 r=abs(det)*N-s*g; float l=dot(r,r); return l>1e-26?r*inversesqrt(l):N; }
vec3 shade(vec3 N,vec3 V,vec3 alb,float rough,float metal,float ao,float sh){
  vec3 f0=mix(vec3(0.035),alb,metal),dc=alb*(1.0-metal); float ndl=max(dot(N,uKeyDir),0.0),ndv=max(dot(N,V),0.03); vec3 H=normalize(uKeyDir+V); float a=max(rough*rough,0.03),nh=max(dot(N,H),0.0),d=nh*nh*(a*a-1.0)+1.0,D=a*a/(3.14159*d*d+1e-5);
  vec3 lp=uLampP-vW; float ld=length(lp); vec3 ld3=lp/ld; float la=uFire*60.0/(ld*ld+30.0); vec3 lc=vec3(1.0,0.50,0.20)*la;
  vec3 c=dc*(uKeyCol*ndl*sh*0.85+envDiffuse(N)*ao*1.05+lc*(max(dot(N,ld3),0.0)*0.7+0.12)*ao); vec3 F=f0+(1.0-f0)*pow(1.0-max(dot(V,H),0.0),5.0); c+=uKeyCol*F*min(D*0.25/(ndv*0.6+0.4),6.0)*ndl*sh;
  vec3 H2=normalize(ld3+V); float n2h=max(dot(N,H2),0.0); c+=lc*f0*pow(n2h,mix(90.0,6.0,rough))*mix(7.0,1.0,rough)*step(0.0,dot(N,ld3)); vec3 Fe=f0+(max(vec3(1.0-rough),f0)-f0)*pow(1.0-ndv,5.0); c+=envSpec(reflect(-V,N),rough)*Fe*ao*(1.0-rough*0.5); return c; }
vec3 haze(vec3 c,vec3 V){ float t=length(cameraPosition-vW); return mix(c,vec3(0.50,0.34,0.36),(1.0-exp(-max(t-14.0,0.0)*0.0065))*uHazeK); }`,Y0=$0+`
void main(){ vec3 N=normalize(vN),V=normalize(cameraPosition-vW); if(!gl_FrontFacing) N=-N; vec3 alb=vC; float rough=vM.x,metal=vM.y; float n=f2(vW.xy*3.1+vW.z*2.7),m=n2(vW.xz*11.0+vW.y*9.0); alb*=0.70+0.6*n; if(metal<0.5) N=bump(N,n*0.6+m*0.25,0.03); else { rough=clamp(rough+(n-0.45)*0.5,0.12,0.9); alb=mix(alb,alb*vec3(0.45,0.62,0.55),smoothstep(0.5,0.75,n)*0.6); }
  float sh=1.0;
  #if NUM_DIR_LIGHTS > 0
  sh=getShadowMask();
  #endif
  vec3 c=shade(N,V,alb,rough,metal,1.0,sh)+vC*vM.z*uFire; gl_FragColor=vec4(haze(c,V),1.0); }`,J1=$0+`
uniform vec4 uFeet[4]; uniform vec4 uScar[6]; uniform float uWet;
void main(){
  vec3 V=normalize(cameraPosition-vW),N=vec3(0.0,1.0,0.0); vec2 p=vW.xz; float r=length(p),th=atan(p.y,p.x); float px=fwidth(p.x)+fwidth(p.y);
  // 同心円状に敷いた石灰岩。目地・欠け・擦れ
  float ringW=1.02; float ri=floor(r/ringW),rf=fract(r/ringW); float cnt=max(1.0,floor(6.2831*(ri+0.5)*ringW/1.35)); float aa=(th/6.28318+0.5)*cnt+ri*0.37; float ti=floor(aa),tf=fract(aa); float wA=(r*6.28318/cnt);
  float jr=min(rf,1.0-rf)*ringW, jt=min(tf,1.0-tf)*wA; if(r<ringW) jt=1.0; float jn=min(jr,jt); vec2 id=vec2(ri,ti); float tone=h21(id*1.7+3.1);
  float g1=f2(p*2.3),g2=f2(p*9.0+tone*20.0),g3=n2(p*46.0); float chip=(g2-0.45)*0.030; float jo=smoothstep(0.004,0.020+px*0.7,jn+chip*0.35);
  vec3 alb=mix(vec3(0.225,0.195,0.175),vec3(0.365,0.325,0.285),tone*0.55+g1*0.6); alb*=0.74+0.42*g2; alb=mix(alb,vec3(0.21,0.215,0.19),smoothstep(0.50,0.78,g1)*0.30); float rough=0.74-0.16*g2; float hgt=jo*0.012+g2*0.010+g3*0.0022+(tone-0.5)*0.004; float metal=0.0; alb*=mix(0.34,1.0,jo);
  // 中央の真鍮象嵌：灯火の紋（同心円と十六条の光）
  float br=0.0; { float w=0.022; br=max(br,1.0-smoothstep(w,w+px,abs(r-2.36))); br=max(br,1.0-smoothstep(w*0.6,w*0.6+px,abs(r-2.48))); br=max(br,1.0-smoothstep(w,w+px,abs(r-0.62))); float k=16.0,a2=abs(fract(th/6.28318*k+0.5)-0.5)/k*6.28318*r; float len=step(0.72,r)*step(r,2.28); float tp=mix(0.050,0.006,smoothstep(0.72,2.28,r)); br=max(br,(1.0-smoothstep(tp,tp+px,a2))*len); float fl=length(p*vec2(1.0,0.8)); br=max(br,1.0-smoothstep(0.17,0.17+px,abs(length(p)-0.24)+0.10)); br=max(br,(1.0-smoothstep(w*0.8,w*0.8+px,abs(r-7.12)))); }
  float wear=smoothstep(0.30,0.62,g2+g1*0.3); br*=0.35+0.65*wear; alb=mix(alb,vec3(0.72,0.47,0.20)*(0.6+0.6*g2),br); metal=br*0.9; rough=mix(rough,0.38,br); hgt+=br*0.002;
  // 濡れた石：低い所に薄く水
  float wet=smoothstep(0.56,0.74,f2(p*0.62+11.0)+0.05*(1.0-jo))*uWet; rough=mix(rough,0.16,wet*0.85); alb*=mix(1.0,0.60,wet); hgt=mix(hgt,0.012,wet*0.8);
  // 叩きつけの跡（ひびと熾火）
  vec3 emi=vec3(0.0); for(int i=0;i<6;i++){ vec4 s=uScar[i]; if(s.w<=0.0) continue; vec2 q=p-s.xy; float d=length(q),a=atan(q.y,q.x),R=s.z; if(d<R*1.5){ float k=n2(vec2(a*2.6+s.x*9.0,d*2.2))*1.7+n2(vec2(a*7.0+s.y*5.0,d*4.0))*0.5; float cr=1.0-smoothstep(0.0,0.10+px,abs(fract(a/6.28318*7.0+k*0.35)-0.5)*d*0.9); cr*=smoothstep(R*1.35,R*0.2,d); float sc=smoothstep(R*1.2,0.0,d); alb*=1.0-0.55*sc*min(1.0,s.w*2.0); alb*=1.0-0.75*cr*min(1.0,s.w*2.0); hgt-=cr*0.012; emi+=vec3(3.0,0.75,0.13)*cr*smoothstep(0.35,1.0,s.w)*(0.6+0.4*g2); } }
  N=bump(N,hgt,1.0*(1.0-smoothstep(0.006,0.05,px))); float ao=mix(0.55,1.0,jo); 
  float sh=1.0;
  #if NUM_DIR_LIGHTS > 0
  sh=getShadowMask();
  #endif
  for(int i=0;i<4;i++){ vec4 f=uFeet[i]; float d=length((p-f.xz)*vec2(1.0,1.0)); ao*=1.0-0.62*(1.0-smoothstep(0.02,f.w,d))*exp(-max(f.y,0.0)*9.0); }
  vec3 c=shade(N,V,alb,rough,metal,ao,sh)+emi; c*=mix(1.0,0.72,smoothstep(5.6,7.6,r)); gl_FragColor=vec4(haze(c,V),1.0);
}`,Q1=`
${Cs}${Ho}
varying vec3 vW,vN,vC,vL,vM; uniform vec3 uLampP;
void main(){ vec3 N=normalize(vN),V=normalize(cameraPosition-vW); float f=pow(1.0-abs(dot(N,V)),2.0); vec3 d=normalize(vW-uLampP); float th=pow(max(dot(-V,-d),0.0),3.0); float s=0.5+0.5*sin(vW.y*38.0); vec3 c=vec3(1.5,0.62,0.20)*uFire*(0.30+1.9*pow(abs(dot(N,V)),3.0)*(0.5+0.5*s))+envSpec(reflect(-V,N),0.1)*(0.25+f)+vec3(0.25,0.5,0.55)*f*0.6; gl_FragColor=vec4(c,0.72); }`,j1=`
varying vec2 vU; uniform float uTime,uFire,uSeed; ${Ho}
void main(){ vec2 p=vec2(vU.x*2.0-1.0,vU.y); float n=f2(vec2(p.x*2.2+uSeed,p.y*2.6-uTime*1.5))*1.0+f2(vec2(p.x*5.0,p.y*5.5-uTime*2.9+uSeed))*0.5; p.x+=(n-0.42)*0.75*p.y; float w=mix(0.62,0.02,pow(p.y,0.75)); float b=1.0-smoothstep(w*0.25,w,abs(p.x)); b*=smoothstep(0.0,0.06,p.y)*(1.0-smoothstep(0.55,1.0,p.y+n*0.30)); vec3 c=mix(vec3(1.7,0.28,0.04),vec3(3.6,1.7,0.55),smoothstep(0.15,0.8,b)); c=mix(c,vec3(4.4,3.4,2.0),smoothstep(0.75,1.0,b)*(1.0-p.y)); gl_FragColor=vec4(c*b*uFire,b*0.9); }`,Pr=class{constructor(){this.p=[],this.n=[],this.c=[],this.m=[],this.i=[]}add(t,e,n,i=[.8,0,0],r=0){t=(t.index,t);let a=t.attributes.position,o=t.attributes.normal,l=new D,c=new Lt().getNormalMatrix(e),h=this.p.length/3;for(let f=0;f<a.count;f++)l.fromBufferAttribute(a,f).applyMatrix4(e),this.p.push(l.x,l.y,l.z),l.fromBufferAttribute(o,f).applyMatrix3(c).normalize(),this.n.push(l.x,l.y,l.z),this.c.push(...n),this.m.push(...i);let u=t.index;if(u)for(let f=0;f<u.count;f++)this.i.push(h+u.getX(f));else for(let f=0;f<a.count;f++)this.i.push(h+f);return this}geo(){let t=new Me,e=(n,i)=>new Qt(n,i);return t.setAttribute("position",e(this.p,3)),t.setAttribute("normal",e(this.n,3)),t.setAttribute("color",e(this.c,3)),t.setAttribute("aPbr",e(this.m,3)),t.setIndex(this.i),t}},Bt=(s,t,e,n=0,i=0,r=0,a=1,o=1,l=1)=>new Ot().compose(new D(s,t,e),new Tn().setFromEuler(new pn(n,i,r)),new D(a,o,l)),zo=class{constructor(t=7.5){this.g=new An;let e={uLampP:{value:new D(-1.2,6.2,-17.5)},uHazeK:{value:.8}};this.lamp=e.uLampP.value,this.u=e;let n=P=>Object.assign(Ki.merge([it.lights,{}]),Ee,e,P||{});this.sky=new ue(new Qn(900,48,32),new de({side:Oe,depthWrite:!1,uniforms:{uSun:{value:K1},uTime:Ee.uTime,uCamY:{value:0}},vertexShader:"varying vec3 vD; void main(){ vD=position; vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.0); gl_Position=p.xyww; }",fragmentShader:Z1})),this.sky.frustumCulled=!1,this.sky.renderOrder=-10,this.g.add(this.sky);let i=new de({uniforms:n(),vertexShader:Lc,fragmentShader:Y0,lights:!0,vertexColors:!0,side:Be});this.feet=Array.from({length:4},()=>new re(0,0,0,.2)),this.scars=Array.from({length:6},()=>new re(0,0,1,0)),this.scarI=0;let r=new pr(t+.02,96).rotateX(-Math.PI/2);r.setAttribute("color",new Qt(new Float32Array(r.attributes.position.count*3).fill(1),3)),r.setAttribute("aPbr",new Qt(new Float32Array(r.attributes.position.count*3),3)),this.floor=new ue(r,new de({uniforms:n({uFeet:{value:this.feet},uScar:{value:this.scars},uWet:{value:1}}),vertexShader:Lc,fragmentShader:J1,lights:!0,vertexColors:!0})),this.floor.receiveShadow=!0,this.g.add(this.floor);let a=[.33,.29,.26],o=[.17,.155,.15],l=[.075,.075,.085],c=[.56,.36,.15],h=new Pr,u=Fn(5),f=(P,L,N,z=24,F=!1)=>new Oi(P,L,N,z,1,F),d=(P,L,N)=>new pi(P,L,N),g=40;for(let P=0;P<g;P++){let L=(P+.5)/g*Math.PI*2,N=2*Math.PI*(t+.2)/g-.025,z=.11+u()*.05;if(u()<.06)continue;let F=.8+u()*.35;h.add(d(N,z,.42),Bt(Math.sin(L)*(t+.2),z/2-.02,Math.cos(L)*(t+.2),(u()-.5)*.03,L,(u()-.5)*.03),a.map(q=>q*F),[.8,0,0])}h.add(f(t+.42,t+.3,.5,80,!0),Bt(0,-.27,0),a),h.add(f(t+.3,5.6,2.4,64,!0),Bt(0,-1.7,0),o),h.add(f(5.6,6.8,40,48,!0),Bt(0,-22.9,0),o),h.add(f(5.9,5.9,.6,48),Bt(0,-8,0),a),h.add(f(6.3,6.3,.6,48),Bt(0,-18,0),a);for(let P=0;P<24;P++){let L=P/24*Math.PI*2;h.add(d(.34,1.7,1.1),Bt(Math.sin(L)*6.75,-1.35,Math.cos(L)*6.75,.5,L,0),a.map(N=>N*.8))}let v=[];for(let P=0;P<20;P++){let L=(P+.25)/20*Math.PI*2,N=Math.sin(L)*(t+.24),z=Math.cos(L)*(t+.24);if(!(Math.abs(N)<1.3&&z<0)){h.add(f(.028,.04,.42,8),Bt(N,.3,z),l,[.5,.8,0]),h.add(new Qn(.055,10,8),Bt(N,.53,z),c,[.4,.9,0]);for(let F=0;F<3;F++)v.push([N*1.006+(u()-.5)*.08,.44-u()*.05,z*1.006+(u()-.5)*.08,u()*6,.7+u()*.5])}}h.add(d(2.3,.35,7.2),Bt(this.lamp.x*.45,-.2,-11.2,0,.09,0),a);for(let P of[-1,1])h.add(d(.22,.28,7),Bt(this.lamp.x*.45+P*1.08,.08,-11.2,0,.09,0),o);let m=this.lamp.x,p=this.lamp.z;h.add(f(4.6,5,44,40,!0),Bt(m,-21.6,p),o),h.add(f(5.1,4.7,.7,48),Bt(m,.2,p),a),h.add(f(4.2,4.4,1.5,48),Bt(m,1.1,p),a),h.add(f(4.6,4.3,.28,48),Bt(m,1.95,p),a.map(P=>P*1.15));for(let P=0;P<10;P++){let L=(P+.5)/10*Math.PI*2,N=m+Math.sin(L)*3.95,z=p+Math.cos(L)*3.95;h.add(f(.1,.12,8.4,10),Bt(N,6.2,z),l,[.45,.85,0]),h.add(f(.2,.2,.18,12),Bt(N,2.2,z),c,[.35,.9,0]),h.add(f(.18,.12,.3,12),Bt(N,10.3,z),c,[.35,.9,0])}for(let P of[4.7,7.6])h.add(new Fi(3.95,.05,6,60),Bt(m,P,p,Math.PI/2),l,[.45,.85,0]);h.add(f(4.5,4.7,.5,48),Bt(m,10.6,p),l,[.5,.8,0]),h.add(new Qn(4.4,40,14,0,Math.PI*2,0,Math.PI/2),Bt(m,10.8,p,0,0,0,1,.62,1),[.1,.15,.14],[.45,.7,0]);for(let P=0;P<16;P++){let L=P/16*Math.PI*2,N=new Fi(4.43,.05,5,20,Math.PI/2);h.add(N,new Ot().multiplyMatrices(Bt(m,10.8,p,0,L,0,1,.62,1),Bt(0,0,0)),c,[.4,.9,0])}h.add(f(.55,.7,.9,20),Bt(m,13.8,p),l,[.5,.8,0]),h.add(new Qn(.42,16,12),Bt(m,14.6,p),c,[.3,.95,0]),h.add(f(1.5,1,.9,32),Bt(m,2.7,p),l,[.5,.8,0]);for(let P=0;P<9;P++)h.add(new Fi(2.55-Math.pow(Math.abs(P-4)/4,2)*1,.045,6,64),Bt(m,3.4+P*.75,p,Math.PI/2),c,[.3,.95,.05]);for(let P=0;P<12;P++){let L=P/12*Math.PI*2,N=[];for(let z=0;z<=16;z++){let F=-3+z*6/16,q=2.55-Math.pow(Math.abs(F)/3,2)*1;N.push(new D(Math.sin(L)*q,6.4+F,Math.cos(L)*q))}h.add(new Ms(new ki(N),18,.035,5),Bt(m,0,p),c,[.3,.95,.05])}for(let[P,L,N]of[[2.3,260,40],[3.7,340,52],[4.6,300,36],[.9,380,60]]){let z=Math.sin(P)*L,F=Math.cos(P)*L;h.add(f(4,6,N,12),Bt(z,-70+N/2,F),o),h.add(f(5.4,5.4,1.4,12),Bt(z,-70+N,F),o),h.add(f(2.6,2.6,6,10),Bt(z,-67+N,F),l),h.add(new Bi(3.6,4,12),Bt(z,-62+N,F),l),h.add(new Bi(34,26,9),Bt(z,-78,F),[.09,.09,.1])}for(let[P,L,N]of[[90,-160,1],[150,-120,.8],[-130,-190,1.1],[-60,180,1],[40,210,.8]])h.add(new Oi(2.2,1.2,14,6,1),Bt(P,-70,L,0,N*4,Math.PI/2,N,N,N),l),h.add(new Bi(4.6,13,3),Bt(P,-62,L,0,N*3,0,N,N,N*.2),[.42,.33,.28]);this.props=new ue(h.geo(),i),this.props.receiveShadow=!0,this.g.add(this.props);let y=new Pr,_=[[13.5,-9],[-14,-8],[15.5,5],[-15.5,6],[8,15.5],[-8.5,15]];for(let[P,L]of _)y.add(f(.13,.22,40,10),Bt(P,-13.4,L),o),y.add(f(.1,.1,3.2,8),Bt(P,7.8,L),l,[.5,.8,0]),y.add(new Qn(.2,10,8),Bt(P,9.5,L),c,[.35,.9,0]);let x=[[[m,10.5,p+4.4],[13.5,9.2,-9]],[[m,10.5,p+4.4],[-14,9.2,-8]],[[13.5,9.2,-9],[15.5,9.2,5]],[[-14,9.2,-8],[-15.5,9.2,6]],[[15.5,9.2,5],[8,9.2,15.5]],[[-15.5,9.2,6],[-8.5,9.2,15]],[[8,9.2,15.5],[-8.5,9.2,15]]];for(let[P,L]of x){let N=[];for(let H=0;H<=20;H++){let Q=H/20;N.push(new D(P[0]+(L[0]-P[0])*Q,P[1]+(L[1]-P[1])*Q-2*4*Q*(1-Q),P[2]+(L[2]-P[2])*Q))}let F=new ki(N);y.add(new Ms(F,30,.022,4),Bt(0,0,0),l,[.5,.8,0]);let q=Math.round(F.getLength()/.34);for(let H=1;H<q;H++){let Q=F.getPoint(H/q);v.push([Q.x,Q.y-.05,Q.z,u()*6,1.5+u()*1.3])}}let E=new ue(y.geo(),i);this.g.add(E);let w=new Pr;w.add(d(.075,.15,.007),Bt(0,-.13,0),[.62,.42,.2],[.35,.9,0]),w.add(f(.004,.004,.08,4),Bt(0,-.03,0),l,[.5,.8,0]);let A=w.geo(),R=new de({uniforms:Object.assign(n(),{}),vertexShader:Lc.replace("mat4 im=modelMatrix;","mat4 im=modelMatrix; vec3 position=position;").replace("im=modelMatrix*instanceMatrix;","im=modelMatrix*instanceMatrix; { float s=instanceMatrix[3].x*1.7+instanceMatrix[3].z*2.3; float a=sin(uTime*1.6+s)*0.35+sin(uTime*2.9+s*1.7)*0.15; float c=cos(a),n=sin(a); position.yz=mat2(c,n,-n,c)*position.yz; }").replace("#include <common>",`#include <common>
uniform float uTime;`),fragmentShader:Y0,lights:!0,vertexColors:!0});this.tags=new or(A,R,v.length),v.forEach((P,L)=>this.tags.setMatrixAt(L,Bt(P[0],P[1],P[2],0,P[3],0,P[4],P[4],P[4]))),this.tags.frustumCulled=!1,this.g.add(this.tags);let M=[];for(let P=0;P<=40;P++){let L=-3+P*6/40;M.push(new vt(2.5-Math.pow(Math.abs(L)/3,2)*1+(P%2?.07:-.05),L))}let b=new dr(M,56);b.computeVertexNormals(),this.glass=new ue(b,new de({uniforms:Object.assign({},Ee,e),vertexShader:"varying vec3 vW,vN,vC,vL,vM; void main(){ vec4 w=modelMatrix*vec4(position,1.0); vW=w.xyz; vN=normalize(mat3(modelMatrix)*normal); vC=vec3(1.0); vL=position; vM=vec3(0.0); gl_Position=projectionMatrix*viewMatrix*w; }",fragmentShader:Q1,transparent:!0,side:Be,depthWrite:!1})),this.glass.position.set(m,6.4,p),this.g.add(this.glass),this.flames=[];let I=new Jn(1,1).translate(0,.5,0);for(let P=0;P<3;P++){let L=new ue(I,new de({uniforms:{uTime:Ee.uTime,uFire:Ee.uFire,uSeed:{value:P*7.3}},vertexShader:"varying vec2 vU; void main(){ vU=uv; vec4 c=modelViewMatrix*vec4(0.0,0.0,0.0,1.0); vec2 s=vec2(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz)); gl_Position=projectionMatrix*(c+vec4(position.x*s.x,position.y*s.y,0.0,0.0)); }",fragmentShader:j1,transparent:!0,depthWrite:!1,blending:Vi}));L.position.set(m+(P-1)*.5,3,p+(P===1?.3:0)),L.scale.set(P===1?3:2.1,P===1?5.4:3.6,1),this.flames.push(L),this.g.add(L)}this.g.traverse(P=>{P.isMesh&&P!==this.sky&&(P.matrixAutoUpdate=!1,P.updateMatrix())})}scar(t,e,n){let i=this.scars[this.scarI];this.scarI=(this.scarI+1)%6,i.set(t,e,n,1)}clear(){for(let t of this.scars)t.w=0}update(t,e){this.sky.material.uniforms.uCamY.value=e.position.y;let n=Ee.uTime.value;Ee.uFire.value=.92+.1*Math.sin(n*7.3)*Math.sin(n*3.1)+.06*Math.sin(n*17);for(let i of this.scars)i.w>.3&&(i.w=Math.max(.3,i.w-t*.28))}};var tg=`
attribute vec4 iP,iV,iC; varying vec2 vU; varying vec4 vCol; varying float vK;
void main(){ vU=position.xy; vCol=iC; vK=iV.w; vec4 c=viewMatrix*vec4(iP.xyz,1.0); vec3 v=(viewMatrix*vec4(iV.xyz,0.0)).xyz; float sp=length(v.xy); vec2 d=sp>1e-4?v.xy/sp:vec2(1.0,0.0); float s=iP.w; vec2 q=iV.w<0.5?d*position.x*(s+sp*0.030)+vec2(-d.y,d.x)*position.y*s*0.55:position.xy*s; c.xy+=q; c.z+=iV.w>1.5?0.35:0.02; gl_Position=projectionMatrix*c; }`,eg=`
varying vec2 vU; varying vec4 vCol; varying float vK;
float h(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
void main(){ float r=length(vU); vec4 c=vec4(0.0);
 if(vK<0.5){ float a=smoothstep(1.0,0.0,abs(vU.x))*smoothstep(1.0,0.1,abs(vU.y)); c=vec4(vCol.rgb*a*vCol.a,0.0); } // 火花（加算）
 else if(vK<1.5){ float a=smoothstep(1.0,0.2,r+n(vU*2.6+vCol.xy*9.0)*0.5-0.22)*vCol.a; c=vec4(vCol.rgb*a,a); } // 砂塵
 else if(vK<2.5){ float an=atan(vU.y,vU.x); float st=pow(abs(cos(an*2.0)),26.0)*0.9+pow(abs(cos(an*3.0+0.6)),40.0)*0.55; float a=smoothstep(1.0,0.0,r)*(st*smoothstep(1.0,0.0,r)+exp(-r*r*26.0)*1.6); c=vec4(vCol.rgb*a*vCol.a,0.0); } // 命中の星
 else if(vK<3.5){ float w=0.10; float a=smoothstep(w,0.0,abs(r-0.84))+smoothstep(0.84,0.2,r)*0.05; c=vec4(vCol.rgb*a*vCol.a,0.0); } // 輪
 else if(vK<4.5){ float a=exp(-abs(vU.y)*46.0)*smoothstep(1.0,0.0,abs(vU.x))+exp(-abs(vU.x)*46.0)*smoothstep(1.0,0.0,abs(vU.y))*0.55+exp(-r*r*30.0); c=vec4(vCol.rgb*a*vCol.a,0.0); } // 弾きの十字光
 else { float an=atan(vU.y,vU.x); float hx=cos(floor(0.5+an/1.0472)*1.0472-an)*r; float a=smoothstep(0.10,0.0,abs(hx-0.70))*0.9+smoothstep(0.70,0.1,hx)*0.10; c=vec4(vCol.rgb*a*vCol.a,0.0); } // 防御の六角
 gl_FragColor=c; }`,Dc=class{constructor(t,e){this.n=t,this.i=0,this.a=[];let n=new vr;n.setAttribute("position",new Qt([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3)),n.setIndex([0,1,2,0,2,3]),this.P=new Zn(new Float32Array(t*4),4).setUsage(Xi),this.V=new Zn(new Float32Array(t*4),4).setUsage(Xi),this.C=new Zn(new Float32Array(t*4),4).setUsage(Xi),n.setAttribute("iP",this.P),n.setAttribute("iV",this.V),n.setAttribute("iC",this.C),n.instanceCount=0,this.g=n;let i=new de({vertexShader:tg,fragmentShader:eg,transparent:!0,depthWrite:!1,blending:xr,blendSrc:bs,blendDst:Di,blendSrcAlpha:Ha,blendDstAlpha:bs});this.m=new ue(n,i),this.m.frustumCulled=!1,this.m.renderOrder=20,e.add(this.m)}add(t){this.a.length>=this.n&&this.a.shift(),this.a.push({p:[0,0,0],v:[0,0,0],s:.02,s1:null,t:0,T:.4,c:[1,1,1],a:1,k:0,g:0,dr:0,...t})}update(t){let e=0,n=this.P.array,i=this.V.array,r=this.C.array;for(let a of this.a){if(a.t+=t,a.t>=a.T)continue;let o=a.t/a.T,l=Math.exp(-a.dr*t);a.v[0]*=l,a.v[1]=a.v[1]*l-a.g*t,a.v[2]*=l,a.p[0]+=a.v[0]*t,a.p[1]+=a.v[1]*t,a.p[2]+=a.v[2]*t,a.p[1]<.015&&a.g>0&&a.k===0&&Math.hypot(a.p[0],a.p[2])<7.6&&(a.p[1]=.015,a.v[1]=Math.abs(a.v[1])*.35,a.v[0]*=.6,a.v[2]*=.6);let c=a.s1===null?a.s*(1-o*.6):It(a.s,a.s1,1-(1-o)*(1-o)),h=a.a*(a.k===1?(1-o)*Math.min(1,o*8):a.k===0?Math.min(1,(1-o)*1.8):(1-o)*(1-o));n.set([a.p[0],a.p[1],a.p[2],c],e*4),i.set([a.v[0],a.v[1],a.v[2],a.k],e*4),r.set([a.c[0],a.c[1],a.c[2],h],e*4),e++}this.a=this.a.filter(a=>a.t<a.T),this.g.instanceCount=e;for(let a of[this.P,this.V,this.C])a.clearUpdateRanges(),a.addUpdateRange(0,e*4),a.needsUpdate=!0}},Vo=72,Go=class{constructor(t,e,n){this.h=[];let i=new Me;this.p=new se(new Float32Array(Vo*2*3),3).setUsage(Xi),this.q=new se(new Float32Array(Vo*2*3),3).setUsage(Xi),i.setAttribute("position",this.p),i.setAttribute("aQ",this.q);let r=[];for(let a=0;a<Vo-1;a++)r.push(a*2,a*2+1,a*2+2,a*2+1,a*2+3,a*2+2);i.setIndex(r),this.g=i,this.u={c:{value:new D(...e)},c2:{value:new D(...n)}},this.m=new ue(i,new de({uniforms:this.u,side:Be,transparent:!0,depthWrite:!1,blending:xr,blendSrc:bs,blendDst:Di,vertexShader:"attribute vec3 aQ; varying vec3 q; void main(){ q=aQ; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.0); }",fragmentShader:"varying vec3 q; uniform vec3 c,c2; void main(){ float t=q.x,s=q.y; float a=(1.0-t)*(1.0-t)*q.z; float e=smoothstep(0.0,0.75,s)*(1.0-smoothstep(0.985,1.0,s)); float ed=smoothstep(0.86,0.985,s)*(1.0-smoothstep(0.985,1.0,s)); vec3 k=mix(c2,c,smoothstep(0.25,0.95,s)*(1.0-t)); gl_FragColor=vec4(k*e*a*0.55+c*ed*a*1.7,e*a*0.22); }"})),this.m.frustumCulled=!1,this.m.renderOrder=15,t.add(this.m)}push(t,e,n){this.h.push({b:t,t:e,w:n,a:0}),this.h.length>26&&this.h.shift()}cut(){this.h=[]}update(t,e,n){let i=this.h.filter(u=>u.a<t);if(this.h=i,i.length<2){this.g.setDrawRange(0,0);return}let r=e?[...i,{b:e[0],t:e[1],w:n,a:-.5}]:i,a=r.length,o=this.p.array,l=this.q.array,c=(u,f,d)=>{let g=r[Math.max(0,f-1)][u],v=r[f][u],m=r[Math.min(a-1,f+1)][u],p=r[Math.min(a-1,f+2)][u],y=[0,0,0];for(let _=0;_<3;_++)y[_]=.5*(2*v[_]+(m[_]-g[_])*d+(2*g[_]-5*v[_]+4*m[_]-p[_])*d*d+(3*v[_]-g[_]-3*m[_]+p[_])*d*d*d);return y},h=Math.min(Vo,(a-1)*5+1);for(let u=0;u<h;u++){let f=u/(h-1)*(a-1),d=Math.min(a-2,Math.floor(f)),g=f-d,v=c("b",d,g),m=c("t",d,g),p=Wt(It(r[d].a,r[d+1].a,g)/t,0,1),y=It(r[d].w,r[d+1].w,g);o.set(v,u*6),o.set(m,u*6+3),l.set([p,0,y],u*6),l.set([p,1,y],u*6+3)}this.g.setDrawRange(0,(h-1)*6);for(let u of[this.p,this.q])u.needsUpdate=!0}tick(){for(let t of this.h)t.a++}},Wo=class{constructor(t){this.s=new Dc(420,t),this.tr=[new Go(t,[2.6,1.9,1.35],[1.5,.45,.22]),new Go(t,[2.7,1.25,.45],[.75,.2,.08])];let e=150,n=new Me,i=new Float32Array(e*3),r=new Float32Array(e);for(let a=0;a<e;a++)i[a*3]=(Math.random()-.5)*26,i[a*3+1]=Math.random()*9,i[a*3+2]=(Math.random()-.5)*26,r[a]=Math.random();n.setAttribute("position",new se(i,3)),n.setAttribute("r",new se(r,1)),this.amb=new lr(n,new de({uniforms:{uTime:Ee.uTime},transparent:!0,depthWrite:!1,blending:Vi,vertexShader:"attribute float r; uniform float uTime; varying float a; void main(){ vec3 p=position; float t=uTime*(0.25+r*0.35); p.y=mod(p.y+t,9.0)-0.4; p.x+=sin(t*1.7+r*40.0)*0.7+uTime*0.10*0.0; p.z+=cos(t*1.3+r*70.0)*0.7; a=(0.35+0.65*sin(uTime*(3.0+r*5.0)+r*60.0))*smoothstep(-0.4,0.6,p.y)*smoothstep(8.6,6.0,p.y); vec4 v=viewMatrix*vec4(p,1.0); gl_Position=projectionMatrix*v; gl_PointSize=clamp((5.0+r*9.0)*4.2/-v.z,1.0,14.0)*step(0.6,-v.z); }",fragmentShader:"varying float a; void main(){ float d=length(gl_PointCoord-0.5)*2.0; gl_FragColor=vec4(vec3(3.0,1.05,0.28)*a*smoothstep(1.0,0.0,d)*0.55,1.0); }"})),this.amb.frustumCulled=!1,t.add(this.amb)}sparks(t,e,n,{c:i=[3,1.7,.6],sp:r=5,w:a=1,T:o=.45,s:l=.014,g:c=9}={}){let h=ve(e);for(let u=0;u<n;u++){let f=ve([Math.random()-.5,Math.random()-.35,Math.random()-.5]),d=ve(yt(Yt(h,1/a),Yt(f,1.2))),g=r*(.25+Math.random()*.95),v=.7+Math.random()*.6;this.s.add({p:t.slice(),v:Yt(d,g),T:o*(.4+Math.random()*.8),s:l*(.6+Math.random()*.8),c:Yt(i,v),g:c,dr:2.2})}}dust(t,e,{r:n=.3,s:i=.25,sp:r=.8,a=.3,T:o=.8,c:l=[.42,.35,.31]}={}){for(let c=0;c<e;c++){let h=Math.random()*6.283,u=Math.random()*n;this.s.add({k:1,p:[t[0]+Math.sin(h)*u,.05+Math.random()*.08,t[2]+Math.cos(h)*u],v:[Math.sin(h)*r*(.4+Math.random()),.2+Math.random()*.4,Math.cos(h)*r*(.4+Math.random())],dr:2.6,T:o*(.6+Math.random()*.7),s:i*.4,s1:i*(1+Math.random()*.8),c:l,a:a*(.6+Math.random()*.5)})}}star(t,e,n,i=.16){this.s.add({k:2,p:t.slice(),s:e*.45,s1:e,c:n,T:i})}ring(t,e,n,i=.28){this.s.add({k:3,p:t.slice(),s:e*.2,s1:e,c:n,T:i})}cross(t,e,n,i=.32){this.s.add({k:4,p:t.slice(),s:e*.5,s1:e,c:n,T:i})}hex(t,e,n,i=.24){this.s.add({k:5,p:t.slice(),s:e*.7,s1:e,c:n,T:i})}hit(t){let e=t.heavy,n=ze(t.v)>.01?t.v:[0,1,0];if(t.armor){this.hex(t.p,.32,[2,.8,.2]),this.sparks(t.p,n,8,{sp:3});return}this.star(t.p,e?.62:.4,t.ctr?[4.2,.9,.45]:[3.6,2.5,1.3],e?.2:.13),this.sparks(t.p,n,e?26:12,{sp:e?6.5:4.5,w:.9,c:t.ctr?[3.6,.8,.35]:[3.2,1.7,.6],s:e?.018:.013}),(e||t.ctr)&&this.ring(t.p,e?.62:.42,t.ctr?[2.4,.5,.25]:[1.5,.9,.45],.26)}guard(t){let e=t.m.heavy,n=t.g||t.p;this.hex(n,e?.44:.3,[.7,1.5,2.4]),this.sparks(n,Yt(t.v,-1),e?14:8,{c:[1.4,1.9,2.6],sp:3.4,w:2.2,T:.28,s:.011})}parry(t){let e={p:t.g||t.p};this.cross(e.p,1.05,[3.4,2.7,1.5],.3),this.ring(e.p,1,[2.8,2,.9],.4),this.ring(e.p,.6,[2,2.2,2.4],.24),this.sparks(e.p,[0,1,0],46,{c:[3.8,2.8,1.3],sp:7.5,w:3,T:.7,s:.016})}clash(t){this.cross(t.p,.9,[3.6,2.6,1.5],.24),this.sparks(t.p,[0,1,0],34,{c:[3.6,2.2,.9],sp:6,w:3})}slam(t,e){this.dust(t.p,e?26:12,{r:e?.6:.35,s:e?.6:.36,sp:e?3.2:1.6,a:.36,T:e?1.1:.7}),this.sparks([t.p[0],.06,t.p[2]],[0,1,0],e?50:14,{sp:e?7:4,w:1.6,T:e?.9:.5}),e&&this.ring([t.p[0],.12,t.p[2]],1.6,[3,1,.3],.4)}crush(t){this.hex(t.p,1,[3.2,1,.3],.4),this.ring(t.p,1.2,[3,.9,.25],.42),this.sparks(t.p,[0,1,0],44,{sp:6,w:3,T:.8,c:[3.4,1,.25]})}update(t){this.s.update(t)}};var qo=class{constructor(){this.cam=new We(32,16/9,.08,2e3),this.yaw=0,this.yv=0,this.d=5,this.mid=[0,0],this.h=1.05,this.tr=0,this.t=0,this.punch=0,this.pos=new D,this.tgt=new D,this.cut=null,this.k=1,this.roll=0}base(t,e,n,i){let r=e[0]-t[0],a=e[2]-t[2],o=Math.hypot(r,a)||1,l=Math.atan2(-a,r),c=Bn(l-this.yaw);i&&(this.yaw=l,this.yv=0,c=0);let h=5.2;this.yv+=(c*h*h-2*h*this.yv)*n,this.yaw+=this.yv*n;let u=i?1:1-Math.exp(-n*7),f=Math.max(0,t[1],e[1]),d=Math.min(0,t[1],e[1]);this.mid[0]=It(this.mid[0],(t[0]+e[0])/2,u),this.mid[1]=It(this.mid[1],(t[2]+e[2])/2,u);let g=this.cam.aspect,v=Math.max(3.55,2.35+o*.62+f*.5)*(g<1.6?1.6/g:1);this.d=It(this.d,Wt(v*1.32,4.9,9.5*Math.max(1,1.6/g)),i?1:1-Math.exp(-n*4.5)),this.h=It(this.h,1.06+f*.3+d*.25,u);let m=Math.cos(this.yaw),y=Math.sin(this.yaw),_=m;return{p:[this.mid[0]+y*this.d,this.h+.42,this.mid[1]+_*this.d],t:[this.mid[0],this.h,this.mid[1]],fov:32}}shake(t){this.tr=Math.min(1,Math.max(this.tr,t))}set(t,e,n){let i=this.cam;this.t+=e,this.tr=Math.max(0,this.tr-e*2.6),this.punch=Math.max(0,this.punch-e*5);let r=this.tr*this.tr*.09,a=this.t*38;this.pos.set(t.p[0],t.p[1],t.p[2]),this.tgt.set(t.t[0],t.t[1],t.t[2]);let o=Math.sin(a*1.1)*r,l=Math.sin(a*1.37+2)*r;i.fov=t.fov*(1-this.punch*.06),i.updateProjectionMatrix(),i.up.set(0,1,0),i.position.copy(this.pos),i.position.y=Math.max(.12,i.position.y),i.lookAt(this.tgt),i.translateX(o),i.translateY(l),i.rotateZ((t.roll||0)+Math.sin(a*.9+1)*r*.12),i.updateMatrixWorld(),this.az=Math.atan2(i.position.x-t.t[0],i.position.z-t.t[2])}},Xo=(s,t,e)=>{let n=yi(e);return{p:s.p.map((i,r)=>It(i,t.p[r],n)),t:s.t.map((i,r)=>It(i,t.t[r],n)),fov:It(s.fov,t.fov,n),roll:It(s.roll||0,t.roll||0,n)}};async function ng(s){let t=atob(s),e=new Uint8Array(t.length);for(let i=0;i<e.length;i++)e[i]=t.charCodeAt(i);let n=new Blob([e]).stream().pipeThrough(new DecompressionStream("deflate-raw"));return new Response(n).arrayBuffer()}async function K0(s){let t=window.__KT_MODELS[s],e=t.json,n=await ng(t.b64);t.b64=null;let i={};for(let r in e.meshes){let a=e.meshes[r],o=a.n,l=new Me,c=a.bb,h=new Uint16Array(n,a.pos,o*3),u=new Float32Array(o*3);for(let v=0;v<o*3;v++){let m=v%3;u[v]=c[m]+(c[m+3]-c[m])*h[v]/65535}l.setAttribute("position",new se(u,3)),l.setAttribute("normal",new se(new Int16Array(n,a.nrm,o*3),3,!0)),l.setAttribute("aCol",new se(new Uint8Array(n,a.col,o*4),4,!0)),l.setAttribute("aMat",new se(new Uint8Array(n,a.mat,o*4),4,!0));let f=new Int16Array(n,a.trim,o*2),d=new Float32Array(o*2);for(let v=0;v<o*2;v++)d[v]=f[v]/2e4;l.setAttribute("aTrim",new se(d,2)),l.setAttribute("skinIndex",new se(new Uint8Array(n,a.si,o*4),4)),l.setAttribute("skinWeight",new se(new Uint8Array(n,a.sw,o*4),4,!0)),a.tan!==void 0&&l.setAttribute("aTan",new se(new Int8Array(n,a.tan,o*4),4,!0)),l.setIndex(new se(a.i32?new Uint32Array(n,a.idx,a.ni):new Uint16Array(n,a.idx,a.ni),1)),a.lod!==void 0&&(l.userData.lod=new se(a.i32?new Uint32Array(n,a.lod,a.nl):new Uint16Array(n,a.lod,a.nl),1)),l.userData.full=l.index;let g=Object.keys(a.morph);g.length&&(l.morphTargetsRelative=!0,l.morphAttributes.position=g.map(v=>{let m=a.morph[v],p=new Int16Array(n,m.o,o*3),y=new Float32Array(o*3);for(let x=0;x<o*3;x++)y[x]=p[x]/32767*m.s;let _=new se(y,3);return _.name=v,_}),l.userData.morphs=g,l.morphAttributes.normal=l.morphAttributes.position.map(v=>ig(l,v))),l.boundingSphere=new sn(new D(0,1,0),3),i[r]=l}return{json:e,geos:i}}function ig(s,t){let e=t.count,n=s.index.array,i=s.attributes.position.array,r=t.array,a=new Float32Array(e*3),o=new Float32Array(e*3),l=(h,u)=>{for(let f=0;f<n.length;f+=3){let d=n[f]*3,g=n[f+1]*3,v=n[f+2]*3,m=u(g)-u(d),p=u(g+1)-u(d+1),y=u(g+2)-u(d+2),_=u(v)-u(d),x=u(v+1)-u(d+1),E=u(v+2)-u(d+2),w=p*E-y*x,A=y*_-m*E,R=m*x-p*_;for(let M of[d,g,v])h[M]+=w,h[M+1]+=A,h[M+2]+=R}for(let f=0;f<e*3;f+=3){let d=Math.hypot(h[f],h[f+1],h[f+2])||1;h[f]/=d,h[f+1]/=d,h[f+2]/=d}};l(a,h=>i[h]),l(o,h=>i[h]+r[h]);let c=new Float32Array(e*3);for(let h=0;h<e*3;h++)c[h]=o[h]-a[h];return new se(c,3)}var Yo=class extends ar{constructor(t){super(t.bones.map(()=>new _s),t.bones.map(()=>new Ot)),this.rest=t.bones.map(e=>e.r),this.n=t.bones.length,this.identity(),this.computeBoneTexture()}identity(){for(let t=0;t<this.n;t++)this.set(t,this.rest[t],[0,0,0,1])}set(t,e,n,i=1){let r=this.boneMatrices,a=t*16,o=n[0],l=n[1],c=n[2],h=n[3],u=this.rest[t],f=1-2*(l*l+c*c),d=2*(o*l+c*h),g=2*(o*c-l*h),v=2*(o*l-c*h),m=1-2*(o*o+c*c),p=2*(l*c+o*h),y=2*(o*c+l*h),_=2*(l*c-o*h),x=1-2*(o*o+l*l);r[a]=f*i,r[a+1]=d*i,r[a+2]=g*i,r[a+3]=0,r[a+4]=v*i,r[a+5]=m*i,r[a+6]=p*i,r[a+7]=0,r[a+8]=y*i,r[a+9]=_*i,r[a+10]=x*i,r[a+11]=0,r[a+12]=e[0]-i*(f*u[0]+v*u[1]+y*u[2]),r[a+13]=e[1]-i*(d*u[0]+m*u[1]+_*u[2]),r[a+14]=e[2]-i*(g*u[0]+p*u[1]+x*u[2]),r[a+15]=1}update(){this.boneTexture&&(this.boneTexture.needsUpdate=!0)}};var Z0=`
#include <common>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
attribute vec4 aCol,aMat; attribute vec2 aTrim;
#ifdef HAIR
attribute vec4 aTan; varying vec3 vT; varying float vLay;
#endif
varying vec3 vP,vN,vW; varying vec4 vC,vM; varying vec2 vTr;
void main(){
  #include <beginnormal_vertex>
  #include <morphnormal_vertex>
  #include <skinbase_vertex>
  #include <skinnormal_vertex>
  #include <defaultnormal_vertex>
  #include <begin_vertex>
  #include <morphtarget_vertex>
  #include <skinning_vertex>
  #include <project_vertex>
  vec4 worldPosition=modelMatrix*vec4(transformed,1.0);
  #include <shadowmap_vertex>
  vP=position; vN=normalize(mat3(modelMatrix)*objectNormal); vW=worldPosition.xyz; vC=aCol; vM=aMat; vTr=aTrim;
  #ifdef HAIR
  vec3 t=aTan.xyz; 
  #ifdef USE_SKINNING
  t=(skinMatrix*vec4(t,0.0)).xyz;
  #endif
  vT=normalize(t); vLay=aTan.w;
  #endif
}`,sg=`
#include <common>
#include <packing>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
${Cs}
varying vec3 vP,vN,vW; varying vec4 vC,vM; varying vec2 vTr;
uniform vec3 uFlashC; uniform float uFlash,uCrack,uEmber,uFade,uWet;
#ifdef FACE
uniform sampler2D uPaint; uniform vec4 uHeadO; uniform float uAge;
#endif
#ifdef HAIR
varying vec3 vT; varying float vLay; uniform vec3 uHairTip; uniform float uTipY;
#endif
float h31(vec3 p){ p=fract(p*0.3183099+vec3(0.1,0.2,0.3)); p*=17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float vn(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.0-2.0*f); return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fbm(vec3 p){ return 0.5*vn(p)+0.25*vn(p*2.03)+0.125*vn(p*4.1)+0.0625*vn(p*8.3); }
vec3 bump(vec3 N,float h,float s){ vec3 dx=dFdx(vW),dy=dFdy(vW); vec3 r1=cross(dy,N),r2=cross(N,dx); float det=dot(dx,r1); vec3 g=sign(det)*(dFdx(h)*r1+dFdy(h)*r2); vec3 r=abs(det)*N-s*g; float l=dot(r,r); return l>1e-26?r*inversesqrt(l):N; }
float ggx(float nh,float a){ float a2=a*a,d=nh*nh*(a2-1.0)+1.0; return a2/(3.14159*d*d+1e-5); }
float smithV(float nl,float nv,float a){ float k=a*0.5; return 0.25/((nl*(1.0-k)+k)*(nv*(1.0-k)+k)+1e-4); }
void main(){
  #ifdef DITHER
  if(uFade<0.999){ float d=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(0.06711056,0.00583715)))); if(d>uFade) discard; }
  #endif
  vec3 N=normalize(vN),V=normalize(cameraPosition-vW); if(!gl_FrontFacing) N=-N;
  vec3 alb=vC.rgb*vC.rgb; float ao=vC.a, rough=vM.y, metal=vM.z, ex=vM.w; int id=int(vM.x*255.0+0.5);
  vec3 emi=vec3(0.0); float sheen=0.0; vec3 sheenC=vec3(1.0);
  float px=length(fwidth(vP)); // 画面1pxが覆う長さ(m)
  float d=vTr.x, s=vTr.y;
  #ifdef FACE
  vec3 hp=(vP-uHeadO.xyz)/uHeadO.w; vec2 fq=vTr/uHeadO.w; vec2 uv=vec2(fq.x/18.0+0.5,(fq.y+13.0)/22.0); vec4 pt=texture2D(uPaint,uv);
  float fr=smoothstep(0.5,3.0,hp.z); if(id==0){ alb=mix(alb,pt.rgb,fr); alb=mix(alb,vec3(0.36,0.095,0.03),ex*(0.45+0.55*vn(vec3(vP.x*500.0,vP.y*900.0,vP.z*160.0)))); }
  #endif
  if(id==0){ // 肌
    float n=vn(vP*900.0)*0.6+vn(vP*2100.0)*0.4; N=bump(N,n,0.00005*(1.0-smoothstep(0.0003,0.0012,px))); alb*=0.97+0.06*vn(vP*140.0);
    #ifdef FACE
    float lip=fr*smoothstep(0.12,0.3,1.0-pt.g/max(pt.r,0.01)-0.42); rough=mix(rough,0.3,lip*step(fq.y,-4.6)*step(-7.4,fq.y)*smoothstep(3.0,2.0,abs(fq.x)));
    #endif
  } else if(id==1||id==4){ // 毛織物・亜麻
    float f=id==1?1250.0:1500.0; float wv=sin((vP.x+vP.z)*f)*sin((vP.y+vP.x*0.3)*f); float vis=1.0-smoothstep(0.0009,0.0024,px); 
    float big=fbm(vP*26.0); N=bump(N,wv*0.5+vn(vP*600.0),0.00016*vis); N=bump(N,big,0.006); alb*=0.82+0.36*big; alb*=1.0+wv*0.07*vis; sheen=id==1?0.5:0.28; sheenC=mix(alb*3.0,vec3(0.5,0.6,0.7),0.35);
  } else if(id==2){ // 革
    float g=vn(vP*520.0)*0.6+vn(vP*1100.0)*0.4; float vis=1.0-smoothstep(0.0008,0.003,px); N=bump(N,g,0.00035*vis); float w=fbm(vP*34.0); alb*=0.72+0.55*w; rough*=0.8+0.4*w;
  } else if(id==3){ // 金属：打ち跡、擦り傷、くすみ
    float g=fbm(vP*42.0), hm=vn(vP*95.0); float vis=1.0-smoothstep(0.001,0.004,px); N=bump(N,hm,0.0011); float sc=smoothstep(0.62,0.95,vn(vec3(vP.x*60.0+vP.y*420.0,vP.y*50.0-vP.x*90.0,vP.z*160.0)))*vis; N=bump(N,g,0.004);
    rough=clamp(rough+(g-0.45)*0.35-sc*0.10,0.12,0.9); alb*=0.72+0.6*g;
  } else if(id==5){ // 燠火
    float n=fbm(vP*60.0+vec3(0.0,-uTime*0.6,0.0)); float k=uEmber*(0.55+0.9*n); emi+=vec3(3.6,1.05,0.22)*k*k*1.3+vec3(1.0,0.12,0.02)*k; alb*=0.2;
  } else if(id==7){ // 灰をかぶった布・外套
    float big=fbm(vP*18.0); N=bump(N,big,0.010); N=bump(N,vn(vP*420.0),0.0003*(1.0-smoothstep(0.001,0.004,px))); alb*=0.65+0.7*big; sheen=0.35; sheenC=vec3(0.42,0.42,0.45);
  }
  // 縁飾り・縫い目：aTrim.x=縁からの距離(m)、aTrim.y=縁に沿う長さ
  #ifndef HAIR
  #ifndef FACE
  { float aa=max(px,0.0002), on=step(0.75,ex); // 金糸の縁
    float b=smoothstep(0.0045-aa,0.0045+aa,d)-smoothstep(0.0115-aa,0.0115+aa,d); float b2=smoothstep(0.0145-aa,0.0145+aa,d)-smoothstep(0.0160-aa,0.0160+aa,d); b=max(b,b2)*on;
    alb=mix(alb,vec3(0.72,0.44,0.16),b); rough=mix(rough,0.38,b); metal=mix(metal,0.85,b); N=bump(N,b,0.0009);
    // 縫い目：合わせの筋と、両脇を走る糸
    float as=min(abs(s),0.02), ln=1.0-smoothstep(0.0,0.0010+aa,as), th=1.0-smoothstep(0.0,0.0006+aa,abs(as-0.0040)), st=smoothstep(0.12,0.22,abs(fract((vP.y+vP.x*0.35)*135.0)-0.5)), vis=1.0-smoothstep(0.0008,0.0026,px);
    N=bump(N,(1.0-smoothstep(0.0,0.006,as))-ln,0.0009); alb*=1.0-ln*0.55; alb=mix(alb,mix(alb*1.8,vec3(0.50,0.38,0.24),0.65),th*(1.0-st)*vis*0.8);
  }
  #endif
  #endif
  float cr=0.0;
  if(uCrack>0.001&&(id==3||id==7||id==2)){ // 守りのひび：割れ目から燠火がのぞく
    vec3 q=vP*13.0; float w1=fbm(q*1.7)*0.9; float c=abs(vn(q+w1)-0.5)+0.35*abs(vn(q*2.3+w1)-0.5); float th=uCrack*0.075; cr=1.0-smoothstep(th*0.35,th+0.004,c); cr*=smoothstep(0.62-uCrack*0.75,0.75-uCrack*0.6,vn(vP*4.2+7.0)); emi+=vec3(3.4,0.95,0.2)*cr*(0.7+0.5*sin(uTime*5.0+vP.y*9.0)); }
  float ndv=max(dot(N,V),0.02), ndl=dot(N,uKeyDir); float sh=1.0;
  #if NUM_DIR_LIGHTS > 0
  sh=getShadowMask();
  #endif
  vec3 H=normalize(uKeyDir+V); float ndh=max(dot(N,H),0.0), vdh=max(dot(V,H),0.0);
  vec3 col;
  #ifdef HAIR
    vec3 T=normalize(vT); float strand=vTr.x*1.0; // aTrim.x: 束を横切る座標, y: 根元→毛先(m)
    float fine=vn(vec3(vTr.x*4200.0,vTr.y*22.0,vLay*40.0))*0.6+vn(vec3(vTr.x*9000.0,vTr.y*30.0,vLay*70.0))*0.4; float fv=1.0-smoothstep(0.0006,0.002,px); fine=mix(0.5,fine,0.35+0.65*fv);
    float tip=smoothstep(uTipY+0.22,uTipY-0.12,vP.y); alb=mix(alb,uHairTip,tip*0.85); alb*=(0.34+1.12*fine)*mix(0.35,1.0,smoothstep(0.25,0.95,ao)); 
    vec3 Ts=normalize(T+N*(fine-0.5)*0.28); float th=dot(Ts,H),sth=sqrt(max(0.0,1.0-th*th)); vec3 T2=normalize(T+N*(0.22+(fine-0.5)*0.35)); float th2=dot(T2,H),sth2=sqrt(max(0.0,1.0-th2*th2));
    float dl=clamp((ndl+0.45)/1.45,0.0,1.0); dl=dl*dl*(3.0-2.0*dl); float s2=mix(0.45,1.0,sh);
    col=alb*(uKeyCol*dl*s2*0.95+envDiffuse(N)*ao*1.25+uKeyCol*uFill*0.55*max(dot(N,V),0.0));
    vec3 lum=max(alb,vec3(0.03)); col+=(vec3(1.0,0.80,0.62)*pow(sth,110.0)*0.20+normalize(lum)*pow(sth2,26.0)*0.16)*uKeyCol*dl*s2*ao;
    float tq=dot(T,normalize(vec3(0.3,1.0,0.2)+V)),tv=sqrt(max(0.0,1.0-tq*tq)); col+=uSky*alb*pow(tv,12.0)*0.8*ao;
    float rim=pow(1.0-ndv,2.6); col+=(uRimAC*max(dot(N,uRimA)+0.25,0.0)*(0.25+alb*2.6)+uRimBC*max(dot(N,uRimB)+0.2,0.0)*(0.12+alb*0.8))*rim*0.85*ao; col+=emi;
  #else
  if(id==0){ // 肌：暗部の境に血色をにじませる
    float w=clamp((ndl+0.38)/1.38,0.0,1.0); float s2=mix(1.0,sh,0.72); float lit=w*w*(3.0-2.0*w)*s2; float term=exp(-pow((lit-0.32)/0.2,2.0));
    vec3 dif=uKeyCol*(lit*0.98+term*vec3(0.17,0.035,0.012));
    vec3 amb=envDiffuse(N)*mix(vec3(1.0),vec3(1.18,0.93,0.88),1.0-ao)*mix(0.55,1.0,ao)*ao*1.18;
    float fi=max(dot(N,normalize(V+vec3(0.0,0.35,0.0))),0.0); col=alb*(dif*mix(0.75,1.0,ao)+amb+uKeyCol*uFill*fi*mix(0.6,1.0,ao));
    float a=rough*rough; float sp=ggx(ndh,a)*smithV(max(ndl,0.0),ndv,a)*max(ndl,0.0)*s2; float F=0.028+0.972*pow(1.0-vdh,5.0); col+=uKeyCol*sp*F*2.2*ao;
    float fre=pow(1.0-ndv,4.0); col+=envSpec(reflect(-V,N),0.55)*(0.02+0.22*fre)*ao;
    float rim=pow(1.0-ndv,3.0); col+=(uRimAC*vec3(1.0,0.8,0.7)*max(dot(N,uRimA)+0.2,0.0)+uRimBC*0.8*max(dot(N,uRimB)+0.15,0.0))*rim*0.55*ao; col+=emi;
  } else {
    vec3 f0=mix(vec3(0.04),alb,metal); vec3 dc=alb*(1.0-metal); float a=max(rough*rough,0.02);
    float w=clamp((ndl+0.12)/1.12,0.0,1.0); float lit=w*mix(0.12,1.0,sh);
    col=dc*(uKeyCol*lit+envDiffuse(N)*ao*1.15+uKeyCol*uFill*max(dot(N,V),0.0)*ao);
    vec3 F=f0+(1.0-f0)*pow(1.0-vdh,5.0); col+=uKeyCol*F*min(ggx(ndh,a)*smithV(max(ndl,0.0),ndv,a),14.0)*max(ndl,0.0)*sh;
    vec3 Fe=f0+(max(vec3(1.0-rough),f0)-f0)*pow(1.0-ndv,5.0); col+=envSpec(reflect(-V,N),rough)*Fe*ao*(0.35+0.65*mix(1.0,sh,0.35))*1.15;
    if(sheen>0.0) col+=sheenC*sheen*pow(1.0-ndv,3.0)*(uKeyCol*max(ndl*0.5+0.5,0.0)*0.12+envDiffuse(N)*0.3)*ao;
    float rim=pow(1.0-ndv,3.0); col+=(uRimAC*max(dot(N,uRimA)+0.15,0.0)+uRimBC*max(dot(N,uRimB)+0.1,0.0))*rim*mix(0.42,0.8,metal)*ao*(0.35+f0*1.6+dc); col+=emi;
  }
  #endif
  col=mix(col,uFlashC,uFlash*(0.35+0.65*pow(1.0-ndv,1.5)));
  gl_FragColor=vec4(col,1.0);
}`;function Ir(s,t={}){let e=Ki.merge([it.lights,{}]);Object.assign(e,Ee,{uFlashC:{value:new Pt(1,1,1)},uFlash:{value:0},uCrack:{value:0},uEmber:{value:1},uFade:{value:1},uWet:{value:0}},t);let n={};return s==="hair"&&(n.HAIR=1),s==="face"&&(n.FACE=1),new de({uniforms:e,vertexShader:Z0,fragmentShader:sg,lights:!0,defines:n,side:s==="body"||s==="hair"||s==="face"?Be:wn})}var rg=`
#include <common>
#include <packing>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
${Cs}
varying vec3 vP,vN,vW; varying vec4 vC,vM; varying vec2 vTr;
uniform vec4 uEyeL,uEyeR; uniform vec3 uIris,uIris2; uniform float uIrisR,uGlow,uPupil; uniform mat3 uHeadRot;
void main(){
  vec4 E=vP.x>0.0?uEyeL:uEyeR; vec3 d=normalize(vP-E.xyz); vec3 N=normalize(vN),V=normalize(cameraPosition-vW);
  vec3 vl=transpose(uHeadRot)*V; // 頭の座標での視線
  if(vM.w>0.5){ // 歯・口の中
    vec3 c=vC.rgb*vC.rgb; float l=max(dot(N,uKeyDir)*0.5+0.5,0.0); gl_FragColor=vec4(c*(uKeyCol*l*0.45+envDiffuse(N)*0.6)*vC.a,1.0); return; }
  vec2 q=d.xy-vec2(sign(vP.x)*0.13,0.02); float r=length(q)*E.w/uIrisR; // 虹彩を1とする半径
  vec2 qi=q-vl.xy*0.055*smoothstep(1.05,0.0,r); float ri=length(qi)*E.w/uIrisR, an=atan(qi.y,qi.x);
  vec3 scl=vec3(0.80,0.79,0.78); scl=mix(scl,vec3(0.72,0.42,0.38),smoothstep(0.62,1.0,abs(q.x))*0.5);
  float fib=0.5+0.5*sin(an*34.0+sin(an*13.0)*2.0); fib=mix(fib,0.5+0.5*sin(an*61.0),0.4);
  vec3 ir=mix(uIris2,uIris,smoothstep(0.35,0.95,ri)); ir*=0.62+0.55*fib*smoothstep(0.3,0.6,ri); ir*=mix(1.55,0.5,smoothstep(-0.75,0.75,qi.y*E.w/uIrisR)); 
  ir+=uIris2*0.9*smoothstep(0.55,0.0,length(qi*E.w/uIrisR-vec2(0.05,-0.52)))*0.6;
  float aa=fwidth(ri)+0.01; ir=mix(ir,vec3(0.010,0.010,0.014),1.0-smoothstep(uPupil-aa,uPupil+aa+0.03,ri)); ir*=1.0-0.82*smoothstep(0.76,1.0,ri);
  vec3 alb=mix(ir,scl,smoothstep(0.98-aa,1.03+aa,r));
  float lidS=smoothstep(0.62,0.02,d.y*1.0+0.10); // 上まぶたの落とす影
  float side=1.0-0.45*smoothstep(0.45,0.85,abs(d.x)); float ndl=clamp(dot(N,uKeyDir)*0.5+0.62,0.0,1.0);
  vec3 col=alb*(uKeyCol*ndl*0.62+envDiffuse(N)*0.9+uKeyCol*uFill*0.8)*mix(0.30,1.0,lidS)*side;
  col+=ir*uGlow*(1.0-smoothstep(0.9,1.02,r));
  // 眼に入る光：カメラに対して固定の2点＋映り込み
  vec3 cr=normalize(cross(vec3(0,1,0),V)),cu=cross(V,cr); vec2 g=vec2(dot(N,cr),dot(N,cu)); vec2 ofs=vec2(dot(normalize(uHeadRot*vec3(0,0,1)),cr),dot(normalize(uHeadRot*vec3(0,0,1)),cu))*0.55; vec2 gg=g-ofs;
  float h1=1.0-smoothstep(0.070,0.100,length((gg-vec2(-0.15,0.175))*vec2(1.0,0.85))); float h2=1.0-smoothstep(0.035,0.06,length(gg-vec2(0.13,-0.12)));
  col+=vec3(3.0,2.8,2.5)*h1+vec3(0.8,0.95,1.1)*h2*0.7; col+=envSpec(reflect(-V,N),0.15)*0.035*lidS;
  gl_FragColor=vec4(col,1.0);
}`;function J0(s){let t=Ki.merge([it.lights,{}]);return Object.assign(t,Ee,s),new de({uniforms:t,vertexShader:Z0,fragmentShader:rg,lights:!0})}var ag=s=>()=>(s=s*16807%2147483647,s/2147483647);function Q0(s,t,e=2048){let n=document.createElement("canvas");n.width=n.height=e;let i=n.getContext("2d"),r=e/18,a=e/22,o=_=>(_+9)*r,l=_=>e-(_+13)*a,c=(r+a)/2,h=ag(77),u=(_,x)=>{i.beginPath(),_.forEach((E,w)=>w?i.lineTo(o(E[0]),l(E[1])):i.moveTo(o(E[0]),l(E[1]))),x&&i.closePath()},f=(_,x,E,w,A,R,M=0)=>{i.save(),i.translate(o(_),l(x)),i.rotate(M),i.scale(E*r,w*a);let b=i.createRadialGradient(0,0,0,0,0,1);b.addColorStop(0,A+R+")"),b.addColorStop(.55,A+R*.5+")"),b.addColorStop(1,A+"0)"),i.fillStyle=b,i.beginPath(),i.arc(0,0,1,0,7),i.fill(),i.restore()};i.fillStyle=`rgb(${t.skin.map(_=>Math.round(_*255)).join(",")})`,i.fillRect(0,0,e,e),i.lineCap="round",i.lineJoin="round";let d=_=>{_(1),_(-1)},g=(_,x)=>_.map(E=>[E[0]*x,E[1]]);if(s==="luce"){d(_=>{f(_*4.1,-2.6,2.7,1.8,"rgba(196,62,44,",.36,-_*.25),f(_*3.3,.7,2.7,1.25,"rgba(120,40,26,",.42),f(_*4.4,.35,1.5,.9,"rgba(96,26,16,",.5),f(_*3.2,-.95,1.8,.5,"rgba(170,64,46,",.25)}),f(0,-3.3,1.2,.9,"rgba(200,66,46,",.26),f(0,-8.6,1.8,1,"rgba(196,72,50,",.12),d(_=>f(_*.42,-3.86,.3,.18,"rgba(48,8,4,",.95));for(let _=0;_<90;_++){let x=h()<.5?1:-1,E=x*(.5+h()*4.2),w=-1.5-h()*1.7-Math.abs(E)*.05;i.fillStyle=`rgba(128,50,24,${.1+h()*.2})`,i.beginPath(),i.arc(o(E),l(w),(.03+h()*.035)*c,0,7),i.fill()}}else{d(x=>{f(x*3.2,.3,2.8,1.7,"rgba(58,20,16,",.62),f(x*3,-1.7,2,.8,"rgba(70,24,24,",.34),f(x*4.6,-3.2,2,1.8,"rgba(110,44,30,",.1)}),f(0,-3,1.6,1.1,"rgba(150,50,36,",.32),d(x=>f(x*.62,-4.25,.45,.26,"rgba(30,6,4,",.95));let _=(x,E,w,A=.07)=>{i.save(),i.filter=`blur(${A*c}px)`,i.strokeStyle=`rgba(62,20,14,${w})`,i.lineWidth=E*c,i.beginPath(),i.moveTo(o(x[0][0]),l(x[0][1]));for(let R=1;R<x.length-1;R++){let M=R===x.length-2?x[R+1]:[(x[R][0]+x[R+1][0])/2,(x[R][1]+x[R+1][1])/2];i.quadraticCurveTo(o(x[R][0]),l(x[R][1]),o(M[0]),l(M[1]))}i.stroke(),i.restore()};for(let[x,E,w]of[[3.7,.13,.5],[4.6,.12,.42],[5.5,.1,.32]])_([[-4.4,x-.35],[-2.6,x+.22],[-.8,x-.02],[.9,x+.06],[2.7,x+.2],[4.5,x-.4]],E,w);d(x=>{_([[x*.55,.9],[x*.75,1.7],[x*.6,2.5]],.13,.55);for(let[E,w]of[[.55,1.2],[0,.25],[-.5,-.75]])_([[x*5.05,E*.6],[x*5.7,(E+w)/2],[x*6.3,w]],.08,.5,.05);_([[x*1.75,-.75],[x*2.6,-1.35],[x*3.6,-1.42],[x*4.5,-.95]],.12,.5),_([[x*1.95,-1.25],[x*2.8,-1.95],[x*3.9,-1.95]],.1,.3),_([[x*1.45,-3.3],[x*2.2,-4.2],[x*2.75,-5.4],[x*2.9,-6.4]],.22,.62,.12),_([[x*3.6,-2.9],[x*4.1,-4],[x*4.1,-5.2]],.12,.28,.12)});for(let x=0;x<240;x++){let E=(h()*2-1)*6,w=7-h()*15;i.fillStyle=`rgba(70,26,14,${.05+h()*.13})`,i.beginPath(),i.ellipse(o(E),l(w),(.04+h()*.12)*c,(.03+h()*.08)*c,h()*3,0,7),i.fill()}}let v=t.lips,m=(_,x,E,w,A,R)=>{i.save();let M=i.createLinearGradient(0,l(A),0,l(w));M.addColorStop(0,x),M.addColorStop(1,E),i.fillStyle=M,i.globalAlpha=R,i.filter=`blur(${.05*c}px)`,u(_,!0),i.fill(),i.restore()},p=s==="luce"?["rgb(150,38,32)","rgb(118,20,20)","rgb(136,26,24)","rgb(176,54,44)"]:["rgb(110,48,38)","rgb(84,30,26)","rgb(94,38,32)","rgb(120,58,46)"];m([...v.upTop,...v.upBot.slice().reverse()],p[0],p[1],v.y-.1,v.y+.75,s==="luce"?.92:.7),m([...v.loTop,...v.loBot.slice().reverse()],p[2],p[3],v.y-1.2,v.y,s==="luce"?.9:.7),i.save(),i.strokeStyle="rgba(58,8,8,0.9)",i.lineWidth=.075*c,u(v.line),i.stroke(),i.restore();for(let _=0;_<60;_++){let x=h()*2-1,E=x*1.8,w=v.y-.12-h()*.2;i.strokeStyle=`rgba(90,14,14,${.05+h()*.1})`,i.lineWidth=.022*c,i.beginPath(),i.moveTo(o(E),l(w)),i.lineTo(o(E*1.03),l(w-.45)),i.stroke()}if(d(_=>{let x=g(t.rimU,_),E=g(t.rimL,_),w=g(t.crease,_);i.save(),i.filter=`blur(${.07*c}px)`,i.strokeStyle=s==="luce"?"rgba(52,14,9,0.85)":"rgba(40,14,12,0.8)",i.lineWidth=.2*c,u(x),i.stroke(),i.strokeStyle=s==="luce"?"rgba(88,26,18,0.72)":"rgba(50,18,14,0.75)",i.lineWidth=.09*c,u(w),i.stroke(),i.lineWidth=.1*c,i.strokeStyle="rgba(96,30,22,0.6)",u(E),i.stroke(),i.restore()}),d(_=>{let x=t.brow,E=s==="luce"?210:150,w=A=>{let R=A*(x.length-1),M=Math.min(x.length-2,R|0),b=R-M;return x[M].map((I,P)=>I+(x[M+1][P]-I)*b)};if(s==="luce"){i.save(),i.filter=`blur(${.1*c}px)`,i.globalAlpha=.62,i.fillStyle="rgb(60,16,8)";let A=[],R=[];for(let M=0;M<=24;M++){let[b,I,P]=w(M/24);A.push([b*_,I+P*.5]),R.push([b*_,I-P*.5])}u([...A,...R.reverse()],!0),i.fill(),i.restore()}for(let A=0;A<E;A++){let R=Math.pow(h(),.9),[M,b,I]=w(R),P=(h()-.5)*I,[L,N]=w(Math.min(1,R+.05)),z=L-M,F=N-b,q=Math.hypot(z,F)||1;z/=q,F/=q;let H=(1-R)*.75-P*.6,Q=s==="luce"?.34:.55;i.strokeStyle=s==="luce"?`rgba(${44+h()*34},${11+h()*9},5,${.5+h()*.4})`:`rgba(${120+h()*70},${115+h()*70},${108+h()*70},${.5+h()*.4})`,i.lineWidth=(s==="luce"?.035:.05)*c,i.beginPath(),i.moveTo(o(M*_),l(b+P)),i.quadraticCurveTo(o((M+z*Q*.5)*_),l(b+P+(F+H)*Q*.45),o((M+z*Q)*_),l(b+P+(F+H*.5)*Q*.9)),i.stroke()}}),t.scar)for(let _ of t.scar)i.save(),i.filter=`blur(${.04*c}px)`,i.strokeStyle="rgba(150,72,60,0.85)",i.lineWidth=.16*c,u(_),i.stroke(),i.strokeStyle="rgba(70,24,20,0.6)",i.lineWidth=.05*c,u(_),i.stroke(),i.restore();let y=new cr(n);return y.colorSpace=Rn,y.anisotropy=8,y.generateMipmaps=!0,y.minFilter=Un,y.premultiplyAlpha=!1,y}var j0=(s,t,e)=>{let n=Rt(e,t),i=Wt(Fe(Rt(s,t),n)/(Fe(n,n)||1),0,1);return ei(t,n,i)},$o=class{constructor(t,e){let n=Object.fromEntries(t.bones.map((o,l)=>[o.n,l])),i=o=>t.bones[n[o]].r;this.rest=t.bones.map(o=>o.r);let r=e.r,a=(o,l,c,h)=>({b:n[o],p:l,q:c,rad:h});this.caps=[a("hips",[0,e.hipsY-.1,0],[0,e.hipsY+.08,0],r.torso*1.05),a("sp2",e.sp1,e.sp2,r.torso*.95),a("chest",e.sp2,[0,e.clav[1]-.06,-.01],r.chest)];for(let o of["L","R"]){let l=c=>o==="L"?c:[-c[0],c[1],c[2]];this.caps.push(a("leg1"+o,l(e.hip),l(e.knee),r.thigh),a("shin"+o,l(e.knee),l(e.ankle),r.shin),a("clav"+o,l([e.clav[0]+.04,e.clav[1]-.01,-.01]),l(e.sho),r.uarm*1.2),a("arm1"+o,l(e.sho),i("elb"+o),r.uarm))}this.ch=t.chains.map(o=>{let l=o.pts.length,c=[],h=n[o.parent],u=t.bones[h].r;for(let g=0;g<l-1;g++)c.push(Ps(o.pts[g],o.pts[g+1]));let f=o.pts.map((g,v)=>this.caps.map((m,p)=>{let y=Ps(g,j0(g,m.p,m.q));return!o.col||v<1?0:Math.min(m.rad+o.r,y*.97)})),d=o.name.startsWith("bg")?.82:o.name.startsWith("lk")?.34:o.name==="br"?.045:o.stiff;return{...o,stiff:d,drag:o.name==="br"?.07:o.drag,grav:o.name==="br"?1.7:1.15,n:l,len:c,par:h,off:o.pts.map(g=>Rt(g,u)),dir:c.map((g,v)=>ve(Rt(o.pts[v+1],o.pts[v]))),bi:o.bones.map(g=>n[g]),x:null,v:null,lim:f}});for(let o of this.ch)o.link&&(o.lk=this.ch.find(l=>l.name===o.link),o.ll=o.pts.map((l,c)=>c<o.lk.pts.length?Ps(l,o.lk.pts[c]):0));this.wind=[0,0,0]}reset(){for(let t of this.ch)t.x=null}step(t,e,n,i=0,r=0){let a=Wt(n,0,.041666666666666664),o=a*60,c=this.caps.map(h=>[yt(t[h.b],xt(e[h.b],Rt(h.p,this.rest[h.b]))),yt(t[h.b],xt(e[h.b],Rt(h.q,this.rest[h.b])))]);for(let h of this.ch){let u=t[h.par],f=e[h.par];if(h.tg=h.off.map(g=>yt(u,xt(f,g))),(!h.x||Ps(h.x[0],h.tg[0])>.7)&&(h.x=h.tg.map(g=>g.slice()),h.v=h.tg.map(()=>[0,0,0])),h.old=h.x.map(g=>g.slice()),h.x[0]=h.tg[0],a<=0)continue;let d=Math.pow(1-h.drag,o);for(let g=1;g<h.n;g++){let v=h.v[g];v[0]=v[0]*d+this.wind[0]*a*(g/h.n),v[1]=v[1]*d-9*h.grav*a,v[2]=v[2]*d+this.wind[2]*a*(g/h.n);let m=1-Math.pow(1-Math.min(.95,h.stiff*(1.25-.8*g/h.n)+(g===1?.12:0)+r),o),p=h.x[g],y=h.tg[g];for(let _=0;_<3;_++)p[_]+=v[_]*a+(y[_]-p[_])*m}}if(a>0)for(let h=0;h<4;h++)for(let u of this.ch){let f=u.x;for(let d=0;d<u.n-1;d++){let g=f[d],v=f[d+1],m=Rt(v,g),p=ze(m)||1e-6,y=(p-u.len[d])/p;if(d===0)v[0]-=m[0]*y,v[1]-=m[1]*y,v[2]-=m[2]*y;else for(let E=0;E<3;E++)g[E]+=m[E]*y*.3,v[E]-=m[E]*y*.7}if(u.lk&&u.lk.x)for(let d=1;d<Math.min(u.n,u.lk.n);d++){let g=f[d],v=u.lk.x[d],m=Rt(v,g),p=ze(m)||1e-6,y=(p-u.ll[d])/p*.5;for(let _=0;_<3;_++)g[_]+=m[_]*y,v[_]-=m[_]*y}if(u.col)for(let d=1;d<u.n;d++){let g=f[d],v=u.lim[d];for(let m=0;m<c.length;m++){let p=v[m];if(p<.02)continue;let y=j0(g,c[m][0],c[m][1]),_=g[0]-y[0],x=g[1]-y[1],E=g[2]-y[2],w=_*_+x*x+E*E;if(w<p*p&&w>1e-8){let A=Math.sqrt(w),R=(p-A)/A;g[0]+=_*R,g[1]+=x*R,g[2]+=E*R}}g[1]<i+u.r&&(g[1]=i+u.r)}}for(let h of this.ch){if(a>0)for(let f=1;f<h.n;f++){let d=Yt(Rt(h.x[f],h.old[f]),1/a),g=ze(d),v=5.5;h.v[f]=g>v?Yt(d,v/g):d}let u=e[h.par];for(let f=0;f<h.n-1;f++){let d=ve(Rt(h.x[f+1],h.x[f])),g=xt(u,h.dir[f]);u=Tt(W0(g,d),u),t[h.bi[f]]=h.x[f],e[h.bi[f]]=u}}}};var og=s=>s.flatMap(t=>[t,{...t,n:t.n.replace(/L$/,"R"),p:t.p&&t.p.replace(/L$/,"R"),r:[-t.r[0],t.r[1],t.r[2]],t:t.t&&[-t.t[0],t.t[1],t.t[2]]}]),Uc=(s,t)=>[s[0]+t[0],s[1]+t[1],s[2]+t[2]],Mi=(s,t,e)=>[s[0]+(t[0]-s[0])*e,s[1]+(t[1]-s[1])*e,s[2]+(t[2]-s[2])*e],lg={luce:{hipsY:.955,sp1:[0,1.045,0],sp2:[0,1.15,.004],chest:[0,1.255,-.004],neck:[0,1.418,-.018],head:[0,1.502,0],top:1.7,headO:[0,1.582,.012],headS:.0105,clav:[.022,1.385,.012],sho:[.158,1.378,-.012],armDir:[.735,-.672,.09],uarm:.258,farm:.232,hand:.082,hip:[.088,.905,.002],knee:[.098,.49,.016],ankle:[.1,.088,-.018],toe:[.108,.026,.105],r:{torso:.11,chest:.12,neck:.05,head:.09,clav:.05,uarm:.042,farm:.034,hand:.03,thigh:.075,shin:.05,foot:.04}},galan:{hipsY:1.12,sp1:[0,1.225,0],sp2:[0,1.36,.004],chest:[0,1.5,-.01],neck:[0,1.735,-.012],head:[0,1.82,.012],top:2.05,headO:[0,1.905,.028],headS:.0108,clav:[.03,1.69,.012],sho:[.243,1.672,-.02],armDir:[.72,-.685,.1],uarm:.335,farm:.292,hand:.105,hip:[.118,1.05,0],knee:[.135,.575,.018],ankle:[.142,.11,-.025],toe:[.155,.035,.135],r:{torso:.17,chest:.19,neck:.075,head:.1,clav:.08,uarm:.068,farm:.055,hand:.045,thigh:.1,shin:.07,foot:.055}}},Ls=s=>{let t=Math.hypot(...s);return s.map(e=>e/t)};function cg(s,t,e){let n=Ls(t),i=Ls([.18,.1,1]),r=i[0]*n[0]+i[1]*n[1]+i[2]*n[2],a=Ls([i[0]-n[0]*r,i[1]-n[1]*r,i[2]-n[2]*r]),o=[n[1]*a[2]-n[2]*a[1],n[2]*a[0]-n[0]*a[2],n[0]*a[1]-n[1]*a[0]],l=(u,f,d)=>[s[0]+(n[0]*u+a[0]*f+o[0]*d)*e,s[1]+(n[1]*u+a[1]*f+o[1]*d)*e,s[2]+(n[2]*u+a[2]*f+o[2]*d)*e],c={I:{b:[.086,.0265,0],d:[1,.07,.05],l:[.04,.025,.021],w:.0088},M:{b:[.09,.006,.001],d:[1,.01,.05],l:[.044,.028,.022],w:.009},N:{b:[.086,-.0135,.001],d:[1,-.05,.05],l:[.04,.026,.021],w:.0084},P:{b:[.077,-.031,0],d:[1,-.13,.06],l:[.031,.02,.018],w:.0074},T:{b:[.026,.028,.01],d:[.72,.62,.3],l:[.04,.03,.025],w:.0102}},h={};for(let u in c){let f=c[u],d=Ls(f.d),g=f.b,v=[l(...g)];for(let m of f.l)g=[g[0]+d[0]*m,g[1]+d[1]*m,g[2]+d[2]*m],v.push(l(...g));h[u]={j:v,w:f.w*e}}return{Y:n,T:a,N:o,P:l,F:h}}function tu(s,t=[]){let e=lg[s],n=Ls(e.armDir),i=Uc(e.sho,n.map(f=>f*e.uarm)),r=Ls([n[0]*.93,n[1],n[2]+.22]),a=Uc(i,r.map(f=>f*e.farm)),o=e.hand/.09,l=cg(a,r,o),c=e.r,h=[{n:"clavL",p:"chest",r:e.clav,t:e.sho,rad:c.clav},{n:"arm0L",p:"clavL",r:e.sho,t:Mi(e.sho,i,.45),rad:c.uarm},{n:"arm1L",p:"arm0L",r:e.sho,t:Mi(e.sho,i,.95),rad:c.uarm},{n:"elbL",p:"arm1L",r:i,rad:c.uarm*.8},{n:"fore0L",p:"arm1L",r:i,t:Mi(i,a,.5),rad:c.farm},{n:"fore1L",p:"fore0L",r:Mi(i,a,.5),t:Mi(i,a,.97),rad:c.farm*.8},{n:"handL",p:"fore1L",r:a,t:Uc(a,r.map(f=>f*.075*o)),rad:c.hand},...Object.entries(l.F).flatMap(([f,d])=>[0,1,2].map(g=>({n:"f"+f+g+"L",p:g?"f"+f+(g-1)+"L":"handL",r:d.j[g],t:d.j[g+1],rad:d.w*1.1}))),{n:"leg0L",p:"hips",r:e.hip,t:Mi(e.hip,e.knee,.45),rad:c.thigh},{n:"leg1L",p:"leg0L",r:e.hip,t:Mi(e.hip,e.knee,.95),rad:c.thigh*.85},{n:"kneL",p:"leg1L",r:e.knee,rad:c.shin},{n:"shinL",p:"leg1L",r:e.knee,t:e.ankle,rad:c.shin},{n:"footL",p:"shinL",r:e.ankle,t:[e.toe[0],e.toe[1]+.02,e.toe[2]-.02],rad:c.foot},{n:"toeL",p:"footL",r:[e.toe[0],e.toe[1],e.toe[2]-.015],t:[e.toe[0]+.004,e.toe[1],e.toe[2]+.05],rad:c.foot*.8}],u=[{n:"hips",r:[0,e.hipsY,0],t:e.sp1,rad:c.torso},{n:"sp1",p:"hips",r:e.sp1,t:e.sp2,rad:c.torso},{n:"sp2",p:"sp1",r:e.sp2,t:e.chest,rad:c.torso},{n:"chest",p:"sp2",r:e.chest,t:[0,e.clav[1]-.02,-.02],rad:c.chest},{n:"neck",p:"chest",r:e.neck,t:Mi(e.neck,e.head,.9),rad:c.neck},{n:"head",p:"neck",r:e.head,t:[0,e.top-.06,.01],rad:c.head},{n:"eyeL",p:"head",r:e.headO},{n:"eyeR",p:"head",r:e.headO},...og(h),...t];return{D:e,bones:u,index:Object.fromEntries(u.map((f,d)=>[f.n,d])),elbow:i,wrist:a,fa:r,a:n,FR:l,hs:o}}var hg=on([1,0,0],[0,0,1],[0,-1,0]),nu=(s,t,e)=>Tt(Tt(_e([0,1,0],s*Gt),_e([1,0,0],-t*Gt)),Tt(hg,_e([0,1,0],e*Gt)));var Ds=class{constructor(t){let e=tu(t);this.who=t,this.K=e,this.D=e.D,this.bones=e.bones,this.ix=e.index,this.n=e.bones.length,this.par=e.bones.map(i=>i.p?e.index[i.p]:-1),this.off=e.bones.map((i,r)=>i.p?Rt(i.r,e.bones[e.index[i.p]].r):i.r);let n=i=>[-i[0],i[1],i[2]];this.side={};for(let i of["L","R"]){let r=i==="L"?A=>A:n,a=r(e.a),o=r(e.fa),l=r(e.FR.Y),c=r(e.FR.T),h=r(e.FR.N),u=ve(Ce(a,o)),f=Ce(c,l);this.side[i]={sx:i==="L"?1:-1,ua:a,fa:o,Y:l,T:c,N:h,h0:u,bu:we(on(u,a,Ce(u,a))),bf:we(on(u,o,Ce(u,o))),Xh:f,i:Object.fromEntries(["clav","arm0","arm1","elb","fore0","fore1","hand","leg0","leg1","kne","shin","foot","toe"].map(A=>[A,e.index[A+i]])),fing:["I","M","N","P","T"].map(A=>[0,1,2].map(R=>e.index["f"+A+R+i]))};let d=e.D,g=r(d.hip),v=r(d.knee),m=r(d.ankle),p=Rt(v,g),y=Rt(m,v),_=[1,0,0],x=this.side[i];x.thL=ze(p),x.shL=ze(y),x.td=ve(p),x.sd=ve(y);let E=xn(_,x.td);x.btd=we(on(E,x.td,Ce(E,x.td)));let w=xn(_,x.sd);x.bsd=we(on(w,x.sd,Ce(w,x.sd)))}this.tilt=t==="luce"?24:0,this.gu=t==="luce"?.07:.072,this.gn=t==="luce"?.0255:.03,this.reach=(e.D.uarm+e.D.farm)*.992,this.ballZ=e.D.toe[2]-e.D.ankle[2]-.02,this.ankH=e.D.ankle[1],this.Q=Array.from({length:this.n},an),this.P=e.bones.map(i=>i.r.slice()),this.sw={L:null,R:null}}handFromWeapon(t,e,n,i,r){let a=xt(n,[0,1,0]),o=xt(n,[0,0,1]),l=r?ve(Rt(e,r)):o,c=0;if(i)o=xn(l,a);else{let p=Ce(a,o),y=Fe(l,o),_=Fe(l,p),x=Math.hypot(y,_),E=38*Gt*(x>1e-4?_/x:0)*Math.min(1,x*1.6);o=yt(Yt(o,Math.cos(E)),Yt(p,Math.sin(E)));let w=Math.atan2(Fe(l,a),Math.max(-.2,Fe(l,o)))/Gt;c=Wt(w,6,62)*Gt}let h=Math.cos(c),u=Math.sin(c),f=Rt(Yt(a,h),Yt(o,u)),d=yt(Yt(a,u),Yt(o,h)),g=Ce(f,d),v=Tt(on(g,f,d),we(on(t.Xh,t.T,t.Y))),m=xt(v,yt(Yt(t.Y,this.gu*this.K.hs),Yt(t.N,this.gn*this.K.hs)));return{q:v,wrist:Rt(e,m)}}pole(t,e,n){let i=xt(we(t.chestQ),n),r=Pc(-.05,.85,i[1]),a=Pc(.2,1,-i[2]);return xt(t.chestQ,[e*(.62+.15*r+.4*a),-.78*(1-r)-.1,-.25*(1-r)+.75*r])}elGuess(t,e,n,i){let r=this.D,a=Rt(i,n),o=Math.min(ze(a),r.uarm+r.farm),l=Wt((r.uarm*r.uarm+o*o-r.farm*r.farm)/(2*r.uarm*(o||.001)),-1,1),c=ve(a),h=this.side[e].sx,u=xn(this.pole(t,h,c),c);return yt(n,yt(Yt(c,r.uarm*l),Yt(u,r.uarm*Math.sqrt(1-l*l))))}core(t,e){let n=this.D,i=this.C??(this.C={}),r=t.pel;i.hipsQ=Is(r[3],r[4],r[5]),i.hipsP=[r[0],n.hipsY+r[1],r[2]];let a=Is(t.che[0],t.che[1],t.che[2]);i.sp1Q=Tt(i.hipsQ,De(an(),a,.3)),i.sp2Q=Tt(i.hipsQ,De(an(),a,.66)),i.chestQ=Tt(i.hipsQ,a),i.sp1P=yt(i.hipsP,xt(i.hipsQ,Rt(n.sp1,[0,n.hipsY,0]))),i.sp2P=yt(i.sp1P,xt(i.sp1Q,Rt(n.sp2,n.sp1))),i.chestP=yt(i.sp2P,xt(i.sp2Q,Rt(n.chest,n.sp2))),i.neckP=yt(i.chestP,xt(i.chestQ,Rt(n.neck,n.chest)));let o=t.hed[0],l=t.hed[1],c=t.opt[2];if(e&&c>0){let u=yt(i.neckP,xt(i.chestQ,[0,.13,0])),f=xt(we(i.chestQ),Rt(e,u)),d=Wt(Math.atan2(f[0],f[2])/Gt,-72,72),g=Wt(-Math.atan2(f[1],Math.hypot(f[0],f[2]))/Gt,-35,32);o=It(o,d+o,c),l=It(l,g+l,c)}let h=Is(o,l,t.hed[2]);return i.neckQ=Tt(i.chestQ,De(an(),h,.42)),i.headQ=Tt(i.chestQ,h),i.headP=yt(i.neckP,xt(i.neckQ,Rt(n.head,n.neck))),i}shoulder(t,e,n){let i=this.side[e],r=this.D,a=[i.sx*r.clav[0],r.clav[1],r.clav[2]],o=[i.sx*r.sho[0],r.sho[1],r.sho[2]],l=yt(t.chestP,xt(t.chestQ,Rt(a,r.chest))),c=t.chestQ;if(n){let h=xt(we(t.chestQ),Rt(n,l)),u=ze(h)||1,f=Wt(h[1]/u,-.5,1)*20,d=Wt(h[2]/u,-.5,1)*17,g=Wt(-i.sx*h[0]/u,0,1)*8;c=Tt(t.chestQ,Tt(_e([0,1,0],-i.sx*(d+g)*Gt),_e([0,0,1],i.sx*f*Gt)))}return{cp:l,q:c,sp:yt(l,xt(c,Rt(o,a)))}}weapon(t,e){let n=e.w,i=e.wq,r=e.opt[3];if(r>0){let l=yt(t.chestP,xt(t.chestQ,[n[0],n[1]-this.D.chest[1],n[2]])),c=Tt(t.chestQ,i);n=r>=1?l:Xe(n,l,r),i=r>=1?c:De(i,c,r)}let a=e.opt[0]>.5,o=this.who==="galan";n=n.slice();for(let l=0;l<(a?3:1);l++){let c=this.shoulder(t,"R",n),h=this.handFromWeapon(this.side.R,n,i,o,this.elGuess(t,"R",c.sp,n)),u=Rt(h.wrist,c.sp),f=ze(u);if(f>this.reach&&(n=ei(n,u,-(f-this.reach)/f)),a){let d=yt(n,xt(i,[0,e.opt[1],0])),g=this.shoulder(t,"L",d),v=this.handFromWeapon(this.side.L,d,i,!0,this.elGuess(t,"L",g.sp,d));u=Rt(v.wrist,g.sp),f=ze(u),f>this.reach&&(n=ei(n,u,-(f-this.reach)/f))}}return{p:n,q:i}}full(t,e,n=1){let i=this.core(t,e),r=this.D,a=this.ix,o=this.Q,l=this.P,c={};for(let g of["L","R"])c[g]=this.ankle(t,g);let h=0;for(let g of["L","R"]){let v=this.side[g],m=[v.sx*r.hip[0],r.hip[1]-r.hipsY,r.hip[2]],p=yt(i.hipsP,xt(i.hipsQ,m)),y=c[g].p,_=(v.thL+v.shL)*.996,x=Math.hypot(y[0]-p[0],y[2]-p[2]);if(x<_){let E=y[1]+Math.sqrt(_*_-x*x);p[1]>E&&(h=Math.max(h,p[1]-E))}}if(h>0){h=Math.min(h,.5);for(let g of["hipsP","sp1P","sp2P","chestP","neckP","headP"])i[g]=[i[g][0],i[g][1]-h,i[g][2]]}let u=(g,v,m)=>{let p=a[g];l[p]=v,o[p]=m};u("hips",i.hipsP,i.hipsQ),u("sp1",i.sp1P,i.sp1Q),u("sp2",i.sp2P,i.sp2Q),u("chest",i.chestP,i.chestQ),u("neck",i.neckP,i.neckQ),u("head",i.headP,i.headQ);let f=this.weapon(i,t);this.W=f;let d=this.who==="galan";{let g=this.shoulder(i,"R",f.p),v=this.handFromWeapon(this.side.R,f.p,f.q,d,this.elGuess(i,"R",g.sp,f.p));this.arm("R",g,v,t.el[0],i,n),this.fingers("R",(t.opt[0]>0,1),0)}{let g=t.opt[0],v,m=yt(f.p,xt(f.q,[0,t.opt[1],0])),p=this.shoulder(i,"L",g>.5?m:t.lhR||t.lh),y=t.lh,_=t.lq,x=t.opt[3];x>0&&(y=Xe(y,yt(i.chestP,xt(i.chestQ,[y[0],y[1]-r.chest[1],y[2]])),x),_=De(_,Tt(i.chestQ,_),x));let E={q:Tt(_,we(on(this.side.L.Xh,this.side.L.T,this.side.L.Y))),wrist:y};if(g>0){let w=this.handFromWeapon(this.side.L,m,f.q,!0,this.elGuess(i,"L",p.sp,m));v=g>=1?w:{q:De(E.q,w.q,g),wrist:Xe(E.wrist,w.wrist,g)}}else v=E;p=this.shoulder(i,"L",v.wrist),this.arm("L",p,v,t.el[1],i,n),this.fingers("L",It(t.fin[0],1,g),t.fin[1])}for(let g of["L","R"])this.leg(g,i,c[g],t);for(let g of["eyeL","eyeR"]){let v=a[g];l[v]=yt(i.headP,xt(i.headQ,this.off[v])),o[v]=i.headQ}return this}arm(t,e,n,i,r,a){let o=this.side[t],l=this.D,c=l.uarm,h=l.farm,u=o.i,f=this.Q,d=this.P,g=Rt(n.wrist,e.sp),v=ze(g),m=Math.min(v,(c+h)*.9985),p=Yt(g,1/(v||1)),y=ei(e.sp,p,m);v=Math.max(m,Math.abs(c-h)+.02);let _=Wt((c*c+v*v-h*h)/(2*c*v),-1,1),x=c*Math.sqrt(1-_*_),E=ei(e.sp,p,c*_),w=xn(this.pole(r,o.sx,p),p),A=Ce(p,w),R=xt(n.q,o.Y),M=this.sw[t],b=0,I=1e9;for(let X=-13;X<=13;X++){let j=X*.13+i*Gt,gt=yt(E,yt(Yt(w,Math.cos(j)*x),Yt(A,Math.sin(j)*x))),st=ve(Rt(y,gt)),bt=(1-Fe(st,R))*1.15+X*X*.006;M!==null&&(bt+=(j-M)*(j-M)*.35);let Ct=xt(we(r.chestQ),Rt(gt,r.chestP));o.sx*Ct[0]<.12&&(bt+=(.12-o.sx*Ct[0])*4),bt<I&&(I=bt,b=j)}let P=M===null?b:M+Wt(b-M,-.16*a,.16*a);this.sw[t]=P;let L=yt(E,yt(Yt(w,Math.cos(P)*x),Yt(A,Math.sin(P)*x))),N=ve(Rt(L,e.sp)),z=ve(Rt(y,L)),F=Ce(N,z);F=ze(F)<.001?xn(Ce(w,N),N):ve(F);let q=Tt(on(F,N,Ce(F,N)),o.bu),H=Tt(on(F,z,Ce(F,z)),o.bf),Q=Tt(we(e.q),q),ot=Fo(Q,o.ua),nt=Tt(e.q,Tt(Q,we(ot)));d[u.clav]=e.cp,f[u.clav]=e.q,d[u.arm0]=e.sp,f[u.arm0]=Tt(nt,De(an(),ot,.3)),d[u.arm1]=e.sp,f[u.arm1]=q,d[u.elb]=L,f[u.elb]=De(q,H,.5),d[u.fore0]=L;let Dt=Tt(we(H),n.q),qt=Fo(Dt,o.fa);f[u.fore0]=Tt(H,De(an(),qt,.22)),d[u.fore1]=yt(L,Yt(z,h*.5)),f[u.fore1]=Tt(H,De(an(),qt,.72)),d[u.hand]=y,f[u.hand]=n.q,this.wristBend=this.wristBend||{},this.wristBend[t]=Math.acos(Wt(Fe(z,R),-1,1))/Gt}fingers(t,e,n){let i=this.side[t],r=this.Q[i.i.hand],a=this.P[i.i.hand],o=Ce(i.Y,i.N),l=this.who==="luce"?1:.94,c=[62,88,52],h=[6,12,8];for(let v=0;v<4;v++){let m=r,p=a;for(let y=0;y<3;y++){let _=i.fing[v][y];p=yt(p,xt(m,this.off[_]));let x=It(h[y]*(.6+v*.35),c[y]*(l+(v===0?-.04:.02*v)),e),E=_e(o,x*Gt);y===0&&(E=Tt(_e(i.N,-i.sx*(1.5-v)*5*n*Gt),E)),m=Tt(m,E),this.P[_]=p,this.Q[_]=m}}let u=r,f=a,d=ve(yt(Yt(i.Y,-i.sx*.9),Yt(i.N,i.sx*.1))),g=ve(yt(Yt(Ce(i.T,i.N),1),Yt(o,.6)));for(let v=0;v<3;v++){let m=i.fing[4][v];f=yt(f,xt(u,this.off[m])),u=Tt(u,v===0?Tt(_e(d,-It(4,42,e)*Gt),_e(g,It(0,14,e)*Gt)):_e(g,It(6,46,e)*Gt)),this.P[m]=f,this.Q[m]=u}}ankle(t,e){let n=e==="L"?0:5,i=t.ft[n],r=t.ft[n+1],a=t.ft[n+2],o=_e([0,1,0],t.ft[n+3]*Gt),l=t.ft[n+4],c=l>=0?this.ballZ:-.04,h=Tt(o,_e([1,0,0],l*Gt));return{p:yt([i,r,a],yt(xt(o,[0,0,c]),xt(h,[0,this.ankH,-c]))),q:h,tq:l>0&&r<.12?Tt(o,_e([1,0,0],Math.max(0,l-55)*Gt)):h,yaw:o}}leg(t,e,n,i){let r=this.side[t],a=this.D,o=r.i,l=this.Q,c=this.P,h=[r.sx*a.hip[0],a.hip[1]-a.hipsY,a.hip[2]],u=yt(e.hipsP,xt(e.hipsQ,h)),f=Rt(n.p,u),d=ze(f),g=r.thL,v=r.shL,m=Wt(d,Math.abs(g-v)+.03,(g+v)*.9985),p=Yt(f,1/(d||1)),y=ei(u,p,m),_=Wt((g*g+m*m-v*v)/(2*g*m),-1,1),x=g*Math.sqrt(1-_*_),E=xt(n.q,[0,0,1]),w=xt(e.hipsQ,[r.sx*.35,0,1]),A=ve(yt(Yt(ve([E[0],E[1]*.5,E[2]]),.75),Yt(w,.5))),R=xn(A,p),M=yt(ei(u,p,g*_),Yt(R,x)),b=ve(Rt(M,u)),I=ve(Rt(y,M)),P=ve(Ce(R,p)),L=xn(P,b),N=xn(P,I),z=1,F=Tt(on(Yt(L,z),b,Ce(Yt(L,z),b)),r.btd),q=Tt(on(Yt(N,z),I,Ce(Yt(N,z),I)),r.bsd),H=Tt(we(e.hipsQ),F),Q=Fo(H,r.td),ot=Tt(e.hipsQ,Tt(H,we(Q)));c[o.leg0]=u,l[o.leg0]=Tt(ot,De(an(),Q,.35)),c[o.leg1]=u,l[o.leg1]=F,c[o.kne]=M,l[o.kne]=De(F,q,.5),c[o.shin]=M,l[o.shin]=q,c[o.foot]=y,l[o.foot]=n.q,c[o.toe]=yt(y,xt(n.q,this.off[o.toe])),l[o.toe]=n.tq}},Ko=class{constructor(t,e,n,i=1.255){this.name=t,this.len=e.len,this.loop=!!e.loop,this.def=e,this.ch={};let r={},a=0,o=(l,c,h)=>{(r[l]??(r[l]=[])).push([c,h])};for(let l of e.keys){let c=l.f,h=l.st?n:null,u=h?{...h,...l}:{...l};if(u.opt&&(a=u.opt[3]),a>=.5)for(let f of["w","lh"])u[f]&&(u[f]=[u[f][0],u[f][1]+i,...u[f].slice(2)]);for(let f of["pel","che","hed","mv","el","fin","opt"])if(u[f]!==void 0){if(h&&l[f]===void 0&&f==="mv")continue;o(f,c,Array.isArray(u[f])?u[f]:[u[f]])}u.w&&(o("w",c,u.w.slice(0,3)),o("wq",c,nu(u.w[3],u.w[4],u.w[5]||0))),u.lh&&(o("lh",c,u.lh.slice(0,3)),o("lq",c,iu(u.lh[3],u.lh[4],u.lh[5]||0)));for(let[f,d]of[["fL",0],["fR",5]])if(u[f]){let g=u[f].slice();for(;g.length<5;)g.push(0);h&&!l[f]&&l.mvf&&(g[2]+=l.mvf),o(f,c,g)}}for(let l in r){let c=r[l].sort((g,v)=>g[0]-v[0]),h=c.map(g=>g[0]),u=c[0][1].length;if(l==="wq"||l==="lq")for(let g=1;g<c.length;g++){let v=c[g-1][1],m=c[g][1];v[0]*m[0]+v[1]*m[1]+v[2]*m[2]+v[3]*m[3]<0&&(c[g][1]=m.map(p=>-p))}let f=[],d=[];for(let g=0;g<u;g++){let v=c.map(m=>m[1][g]);f.push(v),d.push(h.length>1?l==="fL"||l==="fR"?new Array(h.length).fill(0):q0(h,v):[0])}this.ch[l]={xs:h,vs:f,ms:d,n:u}}}get(t,e,n){let i=this.ch[t];if(!i)return null;let r=i.xs,a=r.length,o=0;if(n=n||new Array(i.n),a===1||e<=r[0]){for(let h=0;h<i.n;h++)n[h]=i.vs[h][0];return n}if(e>=r[a-1]){for(let h=0;h<i.n;h++)n[h]=i.vs[h][a-1];return n}for(;o<a-2&&e>r[o+1];)o++;let l=r[o+1]-r[o],c=(e-r[o])/l;for(let h=0;h<i.n;h++)n[h]=X0(i.vs[h][o],i.vs[h][o+1],i.ms[h][o],i.ms[h][o+1],l,c);return n}foot(t,e){let n=this.get(t,e),i=this.ch[t];if(!n||this.def.rootFeet)return n;let r=i.xs;for(let a=0;a<r.length-1;a++)if(e>r[a]&&e<r[a+1]){let o=Math.hypot(i.vs[0][a+1]-i.vs[0][a],i.vs[2][a+1]-i.vs[2][a]),l=Math.max(i.vs[1][a],i.vs[1][a+1]);if(o>.02&&l<.05){let c=(e-r[a])/(r[a+1]-r[a]);n[1]+=Math.min(.11,.03+o*.16)*Math.sin(Math.PI*c)}}return n}sample(t,e){let n={},i=(l,c)=>this.get(l,t)||c.slice();n.pel=i("pel",e.pel),n.che=i("che",e.che),n.hed=i("hed",e.hed),n.w=i("w",e.w),n.wq=Cr(i("wq",e.wq)),n.lh=i("lh",e.lh),n.lq=Cr(i("lq",e.lq)),n.el=i("el",e.el),n.fin=i("fin",e.fin),n.opt=i("opt",e.opt);let r=this.get("mv",t);n.mv=r?r[0]:0;let a=this.foot("fL",t),o=this.foot("fR",t);return n.ft=a?[...a,...o||e.ft.slice(5)]:o?[...e.ft.slice(0,5),...o]:e.ft.slice(),n.ftAnim=!!(a||o),this.def.rootFeet||(n.ft[2]-=n.mv,n.ft[7]-=n.mv),n}},iu=(s,t,e)=>{let n=Tt(_e([0,1,0],s*Gt),_e([1,0,0],-t*Gt));return Tt(n,_e([0,0,1],e*Gt))},su=s=>({pel:s.pel,che:s.che,hed:s.hed||[0,0,0],w:s.w.slice(0,3),wq:nu(s.w[3],s.w[4],s.w[5]||0),lh:s.lh.slice(0,3),lq:iu(s.lh[3],s.lh[4],s.lh[5]||0),el:s.el||[0,0],fin:s.fin||[.35,.3],opt:s.opt,ft:[...eu(s.fL),...eu(s.fR)],mv:0}),eu=s=>{for(s=s.slice();s.length<5;)s.push(0);return s};var Nc={},ug=s=>Nc[s]??(Nc[s]=K0(s)),Zo=class s{static async create(t,e={}){return new s(t,await ug(t),e)}constructor(t,e,{fade:n=!1}={}){let i=e.json;this.who=t,this.M=e,this.J=i,this.sk=new Yo(i),this.rig=new Ds(t),this.dyn=new $o(i,this.rig.D),this.grp=new An,this.meshes={},this.ix=Object.fromEntries(i.bones.map((l,c)=>[l.n,c])),this.nb=this.rig.n,this.P=i.bones.map(l=>l.r.slice()),this.Q=i.bones.map(()=>[0,0,0,1]),this.visor=0,this.t=Math.random()*10,this.blink=0,this.nextBlink=1.5,this.eye=[0,0],this.sac=[0,0],this.nextSac=.4,this.face={},this.u={crack:{value:0},flash:{value:0},flashC:{value:new Pt(1,1,1)},ember:{value:1},wEmber:{value:.25},fade:{value:1},glow:{value:0},headRot:{value:new Lt}};let r=l=>({uCrack:this.u.crack,uFlash:this.u.flash,uFlashC:this.u.flashC,uEmber:this.u.ember,uFade:this.u.fade,...l}),a=l=>{let c=i.bones[this.ix[l]].r;return{value:new re(c[0],c[1],c[2],i.eye.R)}},o={face:()=>Ir("face",r({uPaint:{value:Q0(t,i.face)},uHeadO:{value:new re(...i.headO,i.headS)},uAge:{value:0}})),hair:()=>Ir("hair",r({uHairTip:{value:new Pt(...i.hairTip)},uTipY:{value:i.tipY}})),body:()=>Ir("body",r({})),weapon:()=>Ir("body",r({uEmber:this.u.wEmber,uCrack:{value:0}})),eyes:()=>J0({uEyeL:a("eyeL"),uEyeR:a("eyeR"),uIris:{value:new Pt(...i.iris||[.012,.13,.15])},uIris2:{value:new Pt(...i.iris2||[.09,.5,.42])},uIrisR:{value:i.eye.R*(i.irisK||.455)},uGlow:this.u.glow,uPupil:{value:.38},uHeadRot:this.u.headRot})};for(let l in e.geos){let c=o[l]();n&&l!=="eyes"&&(c.defines.DITHER=1);let h=new sr(e.geos[l],c);h.bind(this.sk,new Ot),h.frustumCulled=!1,h.castShadow=l!=="eyes",h.receiveShadow=!0,h.matrixAutoUpdate=!1;let u=e.geos[l].userData;u.lod&&(h.onBeforeShadow=()=>{h.geometry.index=u.lod},h.onAfterShadow=()=>{h.geometry.index=h.coarse?u.lod:u.full}),this.grp.add(h),this.meshes[l]=h}this.mk=e.geos.face.userData.morphs,this.setMorph({}),this.lastRoot=null}setCoarse(t){for(let e of["hair","body","weapon"]){let n=this.meshes[e],i=n&&n.geometry.userData;i&&i.lod&&(n.coarse=t,n.geometry.index=t?i.lod:i.full)}}setMorph(t){let e=this.meshes.face.morphTargetInfluences;this.mk.forEach((n,i)=>{e[i]=t[n]??0})}apply(t,e,n,i,{face:r,visor:a=0,calm:o=0,floor:l=0,eyeW:c=1,snap:h=!1}={}){let u=_e([0,1,0],e.yaw),f=[e.x,e.y||0,e.z],d=we(u),g=n?xt(d,Rt(n,f)):null;this.t+=i,h&&(this.rig.sw.L=this.rig.sw.R=null);let v=this.rig.full(t,g,Math.max(0,i*60)),m=this.P,p=this.Q;for(let q=0;q<this.nb;q++)m[q]=yt(f,xt(u,v.P[q])),p[q]=Tt(u,v.Q[q]);let y=this.ix.wpn;m[y]=yt(f,xt(u,v.W.p)),p[y]=Tt(u,v.W.q);let _=this.ix.head;if(this.ix.visor!==void 0){let q=this.ix.visor;this.visor=a,m[q]=yt(m[_],xt(p[_],Rt(this.J.bones[q].r,this.J.bones[_].r))),p[q]=Tt(p[_],_e([1,0,0],-a*74*Gt))}for(let q of["eyeL","eyeR"]){let H=this.ix[q];m[H]=yt(m[_],xt(p[_],Rt(this.J.bones[H].r,this.J.bones[_].r)))}let x=0,E=0;if(n&&c>0){let q=yt(m[_],xt(p[_],[0,.08,.06])),H=xt(we(p[_]),Rt(n,q));x=Wt(Math.atan2(H[0],H[2])/Gt,-26,26)*c,E=Wt(-Math.atan2(H[1],Math.hypot(H[0],H[2]))/Gt,-14,14)*c}this.nextSac-=i,this.nextSac<0&&(this.nextSac=.3+Math.random()*1.2,this.sac=[(Math.random()-.5)*3,(Math.random()-.5)*2]);let w=i>0?1-Math.exp(-i*28):0;h&&(this.eye=[x,E]),this.eye[0]+=(x+this.sac[0]-this.eye[0])*w,this.eye[1]+=(E+this.sac[1]-this.eye[1])*w;let A=Tt(p[_],Is(this.eye[0],this.eye[1],0));p[this.ix.eyeL]=p[this.ix.eyeR]=A;let R=xt(A,[1,0,0]),M=xt(A,[0,1,0]),b=xt(A,[0,0,1]);this.u.headRot.value.set(R[0],M[0],b[0],R[1],M[1],b[1],R[2],M[2],b[2]),h&&this.dyn.reset(),this.dyn.step(m,p,i,l,o);for(let q=0;q<m.length;q++)this.sk.set(q,m[q],p[q]);this.nextBlink-=i,this.nextBlink<0&&(this.blink=1,this.nextBlink=1.8+Math.random()*3.2),this.blink=Math.max(0,this.blink-i*7.5);let I=this.blink>0?Math.sin(Math.min(1,this.blink)*Math.PI):0,P={shut:1,...r||{}},L=this.face,N=h?1:1-Math.exp(-i*16);for(let q of this.mk)L[q]=It(L[q]??(q==="shut"?1:0),P[q]??0,N);let z={...L},F=Math.max(I,P.blink??0);z.blinkL=Math.max(z.blinkL||0,F),z.blinkR=Math.max(z.blinkR||0,F),this.setMorph(z)}blade(){let t=this.ix.wpn,e=this.J.weapon;return[yt(this.P[t],xt(this.Q[t],[0,e.base,0])),yt(this.P[t],xt(this.Q[t],[0,e.tip,0]))]}bone(t){return this.P[this.ix[t]]}headPos(){let t=this.ix.head;return yt(this.P[t],xt(this.Q[t],[0,this.rig.D.headO[1]-this.rig.D.head[1],0]))}};var fg=["pel","che","hed","w","lh","el","fin","opt","ft"],ru=(s,t,e)=>{let n={};for(let i of fg){let r=s[i],a=t[i];n[i]=r.map((o,l)=>{let c=a[l]-o;return(i==="pel"&&l===3||i==="ft"&&(l===3||l===8))&&(c=(c+180)%360,c<0&&(c+=360),c-=180),o+c*e})}return n.wq=De(s.wq,t.wq,e),n.lq=De(s.lq,t.lq,e),n},kc={high:{name:"높음",px:2,ms:4,sh:2048,bloom:1,max:2560},mid:{name:"중간",px:1.25,ms:4,sh:1536,bloom:1,max:1920},low:{name:"낮음",px:.85,ms:2,sh:1024,bloom:1,max:1280,coarse:1}},Jo=class{constructor(t,e="high"){this.R=new ko({canvas:t,antialias:!1,powerPreference:"high-performance",stencil:!1});let n=this.R;n.outputColorSpace=$n,n.shadowMap.enabled=!0,n.shadowMap.type=za,n.info.autoReset=!1,this.scene=new mi,this.fc=new qo,this.cam=this.fc.cam;let i=this.sun=new gr(16777215,1);i.castShadow=!0;let r=i.shadow.camera;r.near=.1,r.far=16,i.shadow.bias=-6e-4,i.shadow.normalBias=.014,i.shadow.radius=2.4,this.scene.add(i,i.target),this.stage=new zo(7.5),this.scene.add(this.stage.g),this.fx=new Wo(this.scene),this.chars=[],this.setQuality(e)}setQuality(t){this.q=t;let e=this.Q=kc[t];this.post&&(this.post.main.dispose(),this.post.b.flat().forEach(r=>r.dispose()));let n=this.post&&this.post.mOut.uniforms;if(this.post=new Bo(this.R,{samples:e.ms}),n)for(let r of["uBlack","uExp","uSat","uGrey"])this.post.mOut.uniforms[r].value=n[r].value;this.post.bloom=!!e.bloom,this.chars.forEach(r=>r.setCoarse(!!e.coarse));let i=this.sun.shadow;i.mapSize.set(e.sh,e.sh),i.map&&(i.map.dispose(),i.map=null),this.W=0,this.resize()}resize(t=innerWidth,e=innerHeight){let n=Math.min(devicePixelRatio||1,2)*Math.min(1,this.Q.px/Math.max(1,Math.min(devicePixelRatio||1,2)))*(this.Q.px<1?this.Q.px:1),i=Math.round(t*n),r=Math.round(e*n),a=this.Q.max;i>a&&(r=Math.round(r*a/i),i=a),i=Math.max(2,i),r=Math.max(2,r),!(i===this.W&&r===this.H)&&(this.W=i,this.H=r,this.R.setPixelRatio(1),this.R.setSize(i,r,!1),this.post.setSize(i,r),this.cam.aspect=t/e,this.cam.updateProjectionMatrix())}async addChar(t,e){let n=await Zo.create(t);return this.chars[e]=n,n.setCoarse(!!this.Q.coarse),this.scene.add(n.grp),n}async warm(){let t=this.R;t.setRenderTarget(this.post.main);let e=[t.compileAsync(this.scene,this.cam)],n=this.post;for(let i of[n.mBright,n.mBlur,n.mOut]){let r=new mi;r.add(new ue(n.quad.geometry,i)),t.setRenderTarget(null),e.push(t.compileAsync(r,n.cam))}await Promise.all(e)}lights(t){let e=this.fc.az,n=(o,l,c,h)=>{let u=Math.cos(e),f=Math.sin(e),d=Math.hypot(o,l,c);h.set((o*u+c*f)/d,l/d,(-o*f+c*u)/d)};n(-.52,.74,.58,Ee.uKeyDir.value),n(.75,.35,-.72,Ee.uRimA.value),n(-.8,.45,-.6,Ee.uRimB.value);let i=this.sun;i.target.position.set(t[0],.9,t[1]),i.position.copy(i.target.position).addScaledVector(Ee.uKeyDir.value,8);let r=t[2]||2.2,a=i.shadow.camera;Math.abs(a.right-r)>.05&&(a.left=a.bottom=-r,a.right=a.top=r,a.updateProjectionMatrix())}render(t,e){Ee.uTime.value+=t,this.lights(e),this.stage.update(t,this.cam),this.fx.update(t),this.R.info.reset(),this.post.render(this.scene,this.cam)}};var dg={pel:[0,-.075,0,36,5,0],che:[-12,3,0],hed:[0,0,0],w:[-.17,1.07,.37,9,44,0],lh:[.29,1.06,.03,28,-48,20],el:[0,0],fin:[.34,.5],opt:[0,0,1,0],fR:[-.07,0,.24,6],fL:[.13,0,-.22,62,8]},le=s=>({fR:[-.07,0,.24+s,6],fL:[.13,0,-.22+s,62,8]});var pg={idle:{len:128,loop:1,keys:[{f:0,st:1},{f:34,pel:[.006,-.082,.008,37,5.5,.6],che:[-13,1.2,-.5],w:[-.172,1.082,.372,8,46,0],lh:[.292,1.072,.034,28,-44,20]},{f:66,pel:[-.006,-.07,-.004,35.5,4.6,-.5],che:[-11,4.4,.5],w:[-.166,1.058,.378,11,42,4],lh:[.286,1.05,.028,30,-50,20]},{f:98,pel:[.004,-.08,.004,36.5,5.4,.2],che:[-12.6,2,-.2],w:[-.171,1.076,.366,8,45,0],lh:[.292,1.066,.034,27,-46,20]},{f:128,st:1}]},h1:{len:33,keys:[{f:0,st:1,mv:0},{f:6,pel:[-.02,-.095,-.05,2,5,-2],che:[-34,2,-4],w:[-.36,1.2,.02,-118,26,80],lh:[.2,1.18,.3,0,10,30],mv:0,fR:[-.07,0,.24,6]},{f:9,pel:[-.01,-.1,0,16,7,0],che:[-24,3,-2],w:[-.43,1.17,.2,-92,12,88],mv:.13,fR:[-.08,.05,.44,0,-8]},{f:12,pel:[0,-.115,.03,36,9,2],che:[0,4,2],w:[-.25,1.15,.49,-44,4,92],lh:[.36,1.12,.02,70,-10,20],mv:.27,fR:[-.09,0,.58,4],fL:[.13,0,-.22,62,22]},{f:14,w:[-.02,1.15,.57,14,2,92]},{f:16,pel:[0,-.115,.04,56,9,2],che:[16,5,3],w:[.19,1.14,.49,72,2,92],lh:[.42,1.1,-.16,110,-20,20],mv:.33},{f:20,pel:[0,-.105,.02,60,7,1],che:[24,4,2],w:[.33,1.14,.3,96,8,86],fL:[.13,.03,-.1,62,26]},{f:25,w:[.2,1.1,.34,80,30,40],pel:[0,-.09,0,50,6,0],che:[8,3,0],...le(.33)},{f:33,st:1,...le(.33),mv:.33}]},h2:{len:33,keys:[{f:0,pel:[0,-.1,0,58,7,0],che:[22,4,0],w:[.32,1.14,.3,95,9,80],lh:[.42,1.1,-.14,110,-20,20],mv:0,...le(0)},{f:5,pel:[.01,-.105,-.02,62,5,2],che:[28,2,3],w:[.28,1.24,.24,106,24,-70],mv:.03,fL:[.13,0,-.22,62,10],fR:[-.07,.04,.32,6]},{f:10,pel:[0,-.12,.04,40,8,0],che:[2,5,0],w:[.14,1.19,.53,48,6,-90],mv:.24,fR:[-.08,0,.52,2]},{f:12,w:[-.16,1.18,.57,-6,2,-90]},{f:14,pel:[0,-.115,.05,14,8,-2],che:[-14,5,-3],w:[-.38,1.17,.43,-52,3,-88],lh:[.32,1.1,.18,20,0,30],mv:.3},{f:18,pel:[0,-.105,.02,4,6,-1],che:[-24,4,-2],w:[-.5,1.17,.2,-82,9,-80],fL:[.13,.03,-.05,60,20]},{f:24,w:[-.38,1.12,.27,-46,34,-36],pel:[0,-.09,0,22,5,0],che:[-16,3,0],...le(.3)},{f:33,st:1,...le(.3),mv:.3}]},v3:{len:45,keys:[{f:0,pel:[0,-.1,0,6,6,0],che:[-24,3,0],w:[-.49,1.17,.2,-80,12,-76],lh:[.3,1.1,.18,20,0,30],mv:0,...le(0)},{f:7,pel:[0,-.13,0,22,2,0],che:[-14,-8,0],w:[-.26,1.66,-.04,-26,134,0],lh:[.16,1.3,.34,10,30,40],mv:.1,fR:[-.07,.03,.34,6]},{f:11,pel:[0,.055,.02,28,-4,0],che:[-8,-14,0],w:[-.17,1.84,.06,-4,122,0],lh:[.12,1.36,.42,0,30,40],mv:.3,fR:[-.07,.2,.52,4,18],fL:[.13,.05,-.08,50,40]},{f:15,pel:[0,-.07,.07,26,14,0],che:[-6,14,0],w:[-.1,1.5,.5,0,46,0],lh:[.26,1.18,.1,60,-20,30],mv:.5,fR:[-.07,0,.8,4],fL:[.13,0,.12,58,30]},{f:17,w:[-.07,1.1,.59,0,-4,0]},{f:19,pel:[0,-.21,.09,24,22,0],che:[-4,24,0],w:[-.05,.8,.52,0,-46,0],lh:[.36,1.06,-.18,130,0,30],mv:.54},{f:26,pel:[0,-.205,.08,24,22,0],che:[-4,22,0],w:[-.05,.78,.49,0,-50,0],fL:[.13,0,.12,58,30]},{f:36,pel:[0,-.11,.02,32,9,0],che:[-10,6,0],w:[-.14,1,.4,6,10,0],...le(.54)},{f:45,st:1,...le(.54),mv:.54}]},v1:{len:43,keys:[{f:0,st:1,mv:0},{f:8,pel:[0,-.05,-.05,26,-3,0],che:[-10,-9,0],w:[-.21,1.66,0,-8,122,0],lh:[.18,1.28,.34,10,25,40],mv:0,fR:[-.07,.01,.26,6]},{f:13,pel:[0,-.03,0,28,-3,0],che:[-8,-12,0],w:[-.17,1.75,.1,0,116,0],lh:[.14,1.32,.4,0,25,40],mv:.12,fR:[-.07,.09,.42,4,-10]},{f:17,pel:[0,-.11,.05,28,12,0],che:[-6,12,0],w:[-.1,1.45,.5,0,40,0],lh:[.28,1.14,.06,70,-20,30],mv:.3,fR:[-.07,0,.6,4],fL:[.13,0,-.22,60,26]},{f:19,w:[-.08,1.07,.59,0,-6,0]},{f:21,pel:[0,-.17,.07,26,18,0],che:[-4,19,0],w:[-.06,.83,.52,0,-42,0],lh:[.38,1.08,-.16,120,-10,30],mv:.34},{f:26,pel:[0,-.165,.06,26,17,0],w:[-.06,.82,.5,0,-44,0]},{f:35,pel:[0,-.1,.02,33,8,0],che:[-11,6,0],w:[-.14,1,.4,6,14,0],...le(.34)},{f:43,st:1,...le(.34),mv:.34}]},v2:{len:42,keys:[{f:0,pel:[0,-.165,.06,26,17,0],che:[-4,18,0],w:[-.06,.82,.5,0,-44,60],lh:[.38,1.08,-.16,120,-10,30],mv:0,...le(0)},{f:6,pel:[0,-.21,0,44,16,2],che:[10,16,4],w:[.1,.8,.3,50,-52,170],mv:.04},{f:11,pel:[0,-.17,.05,34,10,0],che:[0,10,0],w:[.02,.9,.52,14,-30,180],mv:.18,fR:[-.08,.03,.42,4]},{f:14,pel:[0,-.09,.05,28,2,0],che:[-6,0,0],w:[-.06,1.18,.6,0,6,180],mv:.28,fR:[-.08,0,.52,4]},{f:16,w:[-.1,1.48,.54,-4,48,180]},{f:18,pel:[0,0,.04,20,-6,0],che:[-12,-10,0],w:[-.17,1.66,.38,-10,80,178],lh:[.34,1,-.1,60,-50,30],mv:.32,fL:[.13,0,-.1,60,34]},{f:23,w:[-.25,1.68,.26,-30,92,165],pel:[0,-.01,.02,20,-6,0],che:[-12,-10,0]},{f:34,pel:[0,-.07,0,32,3,0],che:[-12,0,0],w:[-.18,1.22,.32,0,66,40],...le(.32)},{f:42,st:1,...le(.32),mv:.32}]},fh:{len:46,keys:[{f:0,st:1,mv:0},{f:8,pel:[-.02,-.13,-.05,-8,8,-3],che:[-38,4,-5],w:[-.36,1.1,-.06,-138,14,80],lh:[.12,1.2,.38,-10,10,30],mv:.08},{f:13,pel:[-.02,-.12,.02,0,10,-2],che:[-32,4,-4],w:[-.44,1.1,.06,-120,8,88],mv:.42,fR:[-.09,.09,.74,0,-10],fL:[.13,0,-.1,60,44]},{f:18,pel:[0,-.17,.05,32,11,2],che:[-2,5,2],w:[-.27,1.12,.5,-48,3,92],lh:[.38,1.12,0,80,-10,20],mv:.72,fR:[-.1,0,1.08,6],fL:[.13,0,.1,62,46]},{f:20,w:[-.02,1.13,.61,8,1,92]},{f:23,pel:[0,-.165,.06,64,10,3],che:[22,6,4],w:[.24,1.14,.46,86,2,92],lh:[.42,1.14,-.2,130,-10,20],mv:.8},{f:27,pel:[0,-.15,.04,70,8,2],che:[30,5,3],w:[.32,1.15,.24,134,10,90]},{f:36,pel:[0,-.1,0,52,6,0],che:[6,4,0],w:[.1,1.1,.36,60,32,30],...le(.8)},{f:46,st:1,...le(.8),mv:.8}]},fk:{len:44,keys:[{f:0,st:1,mv:0},{f:7,pel:[0,-.12,-.09,26,4,0],che:[-32,0,0],w:[-.3,1.21,-.04,1,5,60],lh:[.16,1.26,.34,0,16,30],mv:0},{f:12,pel:[0,-.14,.02,38,6,0],che:[-16,3,0],w:[-.2,1.27,.38,2,4,78],lh:[.36,1.26,-.1,120,10,30],mv:.3,fR:[-.07,.09,.72,4,-14]},{f:16,pel:[0,-.255,.05,50,10,0],che:[-14,8,0],w:[-.09,1.25,.64,0,2,90],lh:[.44,1.14,-.34,150,8,30],mv:.66,fR:[-.07,0,1.12,4],fL:[.13,0,-.16,66,20]},{f:21,pel:[0,-.265,.06,51,11,0],w:[-.08,1.24,.65,0,1,90],mv:.7},{f:26,pel:[0,-.24,.02,48,9,0],w:[-.13,1.2,.54,2,6,70],lh:[.4,1.2,-.24,120,-10,30]},{f:34,pel:[0,-.12,-.02,40,6,0],che:[-12,4,0],w:[-.17,1.08,.38,8,34,20],lh:[.32,1.12,-.04,50,-30,20],fL:[.13,.03,.3,62,20],fR:[-.07,0,1,6]},{f:44,st:1,...le(.7),mv:.7}]},bh:{len:37,keys:[{f:0,st:1,mv:0},{f:6,pel:[0,-.1,-.02,56,3,2],che:[20,2,2],w:[.22,1.24,.24,118,26,-70],mv:-.06,fL:[.13,.05,-.36,62]},{f:11,pel:[0,-.11,0,50,5,0],che:[10,3,0],w:[.24,1.2,.38,88,12,-90],mv:-.16,fL:[.13,0,-.46,62,6],fR:[-.07,.04,.14,6]},{f:15,pel:[0,-.115,.04,34,8,0],che:[-2,6,0],w:[.04,1.17,.57,26,4,-90],mv:-.2,fR:[-.07,0,.02,6]},{f:17,w:[-.17,1.16,.56,-24,2,-90]},{f:19,pel:[0,-.105,.03,14,7,0],che:[-16,5,0],w:[-.4,1.15,.4,-56,4,-88],lh:[.3,1.12,.2,10,0,30],mv:-.22},{f:23,w:[-.48,1.15,.22,-80,14,-70],che:[-22,4,0]},{f:37,st:1,...le(-.22),mv:-.22}]},bk:{len:49,keys:[{f:0,st:1,mv:0},{f:9,pel:[0,-.27,-.04,62,18,4],che:[16,16,4],w:[.1,.82,.1,118,-34,160],lh:[.3,.92,.22,30,-20,20],mv:.02},{f:15,pel:[0,-.27,.02,52,16,2],che:[8,14,2],w:[.12,.7,.34,58,-44,178],mv:.16,fR:[-.08,.03,.42,4]},{f:20,pel:[0,-.1,.06,30,0,0],che:[-6,-2,0],w:[-.04,1.14,.61,2,2,182],mv:.36,fR:[-.08,0,.62,4],fL:[.13,0,-.1,60,30]},{f:22,w:[-.09,1.5,.54,-4,50,182]},{f:24,pel:[0,.05,.05,14,-9,0],che:[-16,-14,0],w:[-.17,1.7,.36,-12,84,178],lh:[.34,.92,-.14,60,-60,30],mv:.42,fL:[.13,.02,0,58,50],fR:[-.08,0,.62,4,18]},{f:30,pel:[0,.03,.04,14,-8,0],che:[-16,-13,0],w:[-.25,1.7,.24,-34,96,160]},{f:41,pel:[0,-.07,0,32,3,0],che:[-12,0,0],w:[-.18,1.22,.32,0,66,40],...le(.42)},{f:49,st:1,...le(.42),mv:.42}]},k1:{len:32,keys:[{f:0,st:1,mv:0},{f:6,pel:[-.03,-.05,.02,14,-2,2],che:[-4,6,-2],w:[-.28,1.14,.26,-14,62,0],lh:[.3,1.22,.24,10,40,30],mv:.06,fL:[.1,.4,.2,20,40]},{f:9,pel:[-.03,-.035,.03,-2,-9,2],che:[4,8,-2],fL:[.06,.7,.46,8,0],mv:.12},{f:12,pel:[-.03,-.03,.06,-12,-15,3],che:[10,8,-3],w:[-.34,1.12,.12,-30,58,0],lh:[.34,1.2,.06,40,20,30],mv:.18,fL:[.02,.98,1,0,-42],fR:[-.07,0,.24,-14]},{f:15,fL:[.02,.97,1.02,0,-40],pel:[-.03,-.03,.06,-12,-15,3]},{f:20,pel:[-.03,-.05,.03,4,-4,1],che:[0,5,0],fL:[.08,.46,.44,18,20],w:[-.26,1.12,.26,-12,56,0]},{f:27,fL:[.13,0,-.02,60,10],fR:[-.07,0,.3,0]},{f:32,st:1,...le(.18),mv:.18}]},fl:{len:46,keys:[{f:0,st:1,mv:0},{f:8,pel:[0,-.09,-.02,12,6,0],che:[-14,6,0],w:[-.36,1.16,.1,-60,40,20],lh:[.24,1.26,.3,0,40,30],mv:.1,fL:[.13,0,-.22,62,20],fR:[-.12,.02,.2,0,30]},{f:13,pel:[.02,-.03,.06,44,-8,-8],che:[-10,4,6],fR:[-.38,.72,.38,20,30],fL:[.1,.04,.1,92,18],mv:.36,w:[-.36,-.1,.2,-30,50,0],lh:[.24,.02,.26,-10,40,30],opt:[0,0,1,1]},{f:18,pel:[.04,-.01,.08,86,-4,-20],che:[-20,2,14],w:[-.42,-.06,.1,-50,40,0],lh:[.28,0,.22,-10,30,30],opt:[0,0,.9,1],mv:.58,fR:[-.12,1.2,1.36,66,26],fL:[.1,0,.24,130,12]},{f:21,fR:[.22,1.18,1.26,90,26],pel:[.04,-.01,.08,104,-4,-20]},{f:25,pel:[.02,-.05,.04,118,0,-8],che:[-26,3,6],fR:[.4,.62,.88,104,20],mv:.64,w:[-.38,-.1,.16,-40,44,0],lh:[.28,-.02,.22,0,20,30],opt:[0,0,.9,1]},{f:33,pel:[0,-.09,0,70,6,0],che:[-16,4,0],w:[-.24,1.1,.34,6,46,0],lh:[.3,1.1,.05,28,-20,20],opt:[0,0,1,0],fR:[0,0,.88,30,0],fL:[.13,0,.36,96,0]},{f:46,st:1,...le(.64),mv:.64}]},rip:{len:40,keys:[{f:0,pel:[0,-.1,0,20,3,0],che:[-20,0,-2],w:[-.36,1.3,.32,-44,62,-30],lh:[.26,1.2,.2,20,10,30],mv:0,...le(0)},{f:4,pel:[0,-.07,-.02,10,-4,-4],che:[-26,-8,-6],w:[-.33,1.6,.1,-46,104,30],lh:[.12,1.3,.38,-5,25,40],mv:.08,fR:[-.08,.05,.42,2]},{f:8,pel:[0,-.14,.05,26,10,0],che:[-6,8,0],w:[-.18,1.46,.5,-10,32,42],lh:[.3,1.16,.06,70,-10,30],mv:.36,fR:[-.09,0,.72,2],fL:[.13,0,-.1,60,34]},{f:10,w:[.02,1.15,.6,10,-8,50]},{f:12,pel:[0,-.2,.07,48,16,3],che:[14,14,4],w:[.2,.92,.47,42,-34,56],lh:[.4,1.1,-.18,120,0,30],mv:.5},{f:17,pel:[0,-.2,.06,52,15,3],che:[20,13,4],w:[.28,.88,.34,66,-40,56]},{f:30,pel:[0,-.1,0,42,6,0],che:[-2,4,0],w:[0,1.04,.38,30,20,20],...le(.5)},{f:40,st:1,...le(.5),mv:.5}]},sp1:{len:46,keys:[{f:0,st:1,mv:0},{f:8,pel:[0,-.24,-.12,20,14,0],che:[-42,8,0],w:[-.32,.99,-.14,0,9,70],lh:[.12,1.02,.46,-10,14,40],mv:0},{f:13,pel:[0,-.25,-.13,18,14,0],che:[-46,8,0],w:[-.32,.98,-.19,0,9,72],mv:0},{f:17,pel:[0,-.24,.05,48,14,0],che:[-12,8,0],w:[-.1,1.24,.62,0,2,90],lh:[.44,1.14,-.36,150,4,30],mv:1,fR:[-.07,.04,1.36,4,-8],fL:[.13,.05,.7,66,40]},{f:20,mv:1.45,fR:[-.07,0,1.88,4],fL:[.13,0,.7,66,40]},{f:27,pel:[0,-.25,.05,50,12,0],w:[-.09,1.23,.63,0,1,90],mv:1.52},{f:46,st:1,...le(1.52),mv:1.52}]},sp2:{len:64,keys:[{f:0,pel:[0,-.25,.05,50,12,0],che:[-12,8,0],w:[-.09,1.23,.63,0,1,90],lh:[.44,1.14,-.36,150,4,30],opt:[0,0,1,0],mv:0,...le(0)},{f:5,pel:[0,-.2,0,60,12,2],che:[18,10,2],w:[.2,.98,.4,66,-24,-110],lh:[.42,1.12,-.2,120,-10,30],mv:0},{f:9,pel:[0,-.11,.02,30,0,0],che:[-4,0,0],w:[.02,1.24,.58,12,10,-130],mv:.1},{f:12,pel:[0,-.04,.02,4,-4,-2],che:[-22,-6,-2],w:[-.38,1.52,.34,-54,40,-110],lh:[.36,1.1,-.02,70,-20,30],mv:.14},{f:17,pel:[0,-.14,0,20,6,0],che:[-20,2,0],w:[-.36,.2,.16,-50,70,0],lh:[.2,.04,.3,-20,20,30],opt:[0,0,.4,1],mv:.16,fR:[-.05,.02,.36,40]},{f:24,pel:[0,.08,.02,200,0,0],che:[0,-4,0],w:[-.34,.3,.1,-34,96,0],lh:[.2,.06,.28,-20,20,30],opt:[0,0,0,1],mv:.3,fR:[.06,.2,.1,190,20],fL:[-.1,.12,.4,230,30]},{f:30,pel:[0,.12,.04,380,-8,0],che:[-8,-12,0],w:[-.18,.6,.1,-8,112,0],lh:[.12,.1,.36,0,20,30],opt:[0,0,.8,1],mv:.42,fR:[-.07,.14,.64,364,10],fL:[.13,.08,.14,410,40]},{f:34,pel:[0,-.12,.07,388,16,0],che:[-6,16,0],w:[-.1,1.36,.54,0,26,0],lh:[.3,1.14,0,80,-20,30],opt:[0,0,1,0],mv:.58,fR:[-.07,0,.9,364],fL:[.13,0,.26,420,34]},{f:36,pel:[0,-.24,.08,386,24,0],che:[-4,24,0],w:[-.06,.86,.54,0,-38,0],lh:[.38,1.02,-.18,130,0,30],mv:.62},{f:48,pel:[0,-.24,.07,386,24,0],che:[-4,22,0],w:[-.06,.8,.5,0,-46,0]},{f:64,st:1,pel:[0,-.075,0,396,5,0],fR:[-.07,0,.86,366],fL:[.13,0,.4,422,8],mv:.62}]},gd:{len:12,keys:[{f:0,pel:[0,-.12,-.05,38,2,0],che:[-14,4,0],w:[-.23,1.1,.34,58,47,10],lh:[.24,1.24,.27,6,42,70],fin:[.05,.4],opt:[0,0,1,0],mv:0},{f:12,pel:[0,-.12,-.05,38,2,0]}]},gh:{len:16,keys:[{f:0,pel:[0,-.13,-.07,38,2,0],che:[-14,4,0],w:[-.23,1.1,.32,58,47,10],lh:[.24,1.24,.25,6,42,70],fin:[.05,.4]},{f:3,pel:[0,-.17,-.16,40,-4,0],che:[-16,-4,0],w:[-.24,1.1,.2,62,56,10],lh:[.24,1.24,.17,6,46,70]},{f:16,pel:[0,-.12,-.05,38,2,0],che:[-14,4,0],w:[-.23,1.1,.34,58,47,10],lh:[.24,1.24,.27,6,42,70],fin:[.05,.4]}]},par:{len:22,keys:[{f:0,st:1},{f:2,pel:[0,-.09,0,44,2,0],che:[4,0,2],w:[.02,1.26,.38,74,50,-50],lh:[.3,1.14,-.06,60,-20,20]},{f:6,pel:[0,-.1,.05,26,2,0],che:[-12,0,-2],w:[-.24,1.32,.44,-10,66,-60],lh:[.38,1.1,-.16,110,-10,20]},{f:10,w:[-.36,1.28,.32,-46,62,-60],che:[-20,0,-3]},{f:22,st:1}]},pok:{len:26,keys:[{f:0,pel:[0,-.1,.05,26,2,0],che:[-14,0,-2],w:[-.28,1.32,.42,-20,66,-60],lh:[.38,1.1,-.16,110,-10,20]},{f:5,pel:[0,-.12,.05,22,0,0],che:[-22,-3,-4],w:[-.44,1.36,.18,-80,56,-60],lh:[.42,1.08,-.2,120,-10,20]},{f:26,st:1}]},hH:{len:26,keys:[{f:0,st:1,mv:0},{f:3,pel:[0,-.07,-.06,30,-10,2],che:[-22,-18,-4],hed:[-16,-20,-8],w:[-.32,1.02,.24,-36,40,0],lh:[.42,1.12,.1,60,-10,20],opt:[0,0,.2,0],mv:-.08},{f:9,pel:[0,-.1,-.08,28,-7,1],che:[-20,-12,-3],hed:[-8,-8,-4],w:[-.34,.98,.2,-40,26,0],mv:-.24,fL:[.14,.02,-.4,60,10]},{f:16,pel:[0,-.11,-.03,32,6,0],che:[-12,6,0],hed:[0,4,0],opt:[0,0,.8,0],mv:-.3,fL:[.13,0,-.52,62,8],fR:[-.07,.02,.06,6]},{f:26,st:1,...le(-.3),mv:-.3}]},hM:{len:28,keys:[{f:0,st:1,mv:0},{f:4,pel:[0,-.11,-.16,34,24,0],che:[-8,26,2],hed:[0,14,0],w:[-.24,.94,.34,-10,20,0],lh:[.14,1.02,.18,-40,0,40],opt:[0,0,.2,0],mv:-.1},{f:11,pel:[0,-.15,-.15,34,22,0],che:[-8,24,2],hed:[0,6,0],w:[-.24,.92,.32,-10,16,0],mv:-.28,fL:[.13,.02,-.4,62,12]},{f:18,pel:[0,-.11,-.06,36,10,0],che:[-12,8,0],opt:[0,0,.9,0],mv:-.32,fL:[.13,0,-.54,62,8],fR:[-.07,.01,.02,6]},{f:28,st:1,...le(-.32),mv:-.32}]},st:{len:48,keys:[{f:0,st:1,mv:0},{f:5,pel:[0,-.04,-.1,6,-14,-4],che:[-30,-16,-6],hed:[-10,-6,0],w:[-.52,1.44,-.06,-122,48,0],lh:[.46,1.34,.12,70,20,20],opt:[0,0,.5,0],mv:-.12,fL:[.15,.04,-.4,60]},{f:14,pel:[0,-.14,-.1,14,-5,-2],che:[-26,-8,-4],w:[-.54,1.1,-.06,-128,6,0],lh:[.44,1.14,.1,60,-10,20],mv:-.42,fL:[.15,0,-.66,60,6],fR:[-.09,.03,0,6]},{f:30,pel:[0,-.16,-.04,24,10,0],che:[-18,10,0],w:[-.4,.92,.14,-76,-18,0],lh:[.3,.98,.16,20,-40,20],opt:[0,0,.9,0],mv:-.48,fR:[-.07,0,-.24,6],fL:[.13,0,-.7,62,8]},{f:48,st:1,...le(-.48),mv:-.48}]},crush:{len:76,keys:[{f:0,st:1,mv:0},{f:5,pel:[0,-.1,-.12,14,-14,-4],che:[-24,-20,-6],hed:[-6,-14,0],w:[-.5,1.34,-.04,-110,40,0],lh:[.46,1.3,.12,70,20,20],opt:[0,0,.3,0],mv:-.14},{f:18,pel:[0,-.4,-.1,28,14,0],che:[-10,22,0],hed:[0,14,0],w:[-.36,.76,.24,-30,-34,0],lh:[.22,.88,.26,10,-30,30],mv:-.36,fL:[.15,0,-.62,56,44],fR:[-.09,0,.06,6]},{f:46,pel:[0,-.42,-.08,28,18,0],che:[-10,26,0],hed:[0,6,0],opt:[0,0,.4,0],w:[-.36,.74,.26,-30,-36,0],lh:[.22,.86,.28,10,-30,30]},{f:76,st:1,...le(-.36),mv:-.36}]},kd:{len:46,rootFeet:1,keys:[{f:0,st:1,mv:0},{f:6,pel:[0,.1,-.06,24,-28,0],che:[-14,-10,0],hed:[0,24,0],w:[-.46,.1,.18,-60,30,0],lh:[.42,.12,.22,50,10,20],opt:[0,0,0,1],mv:-.26,fR:[-.12,.26,.44,0,-30],fL:[.15,.2,.3,20,-20]},{f:16,pel:[0,-.32,-.1,14,-62,0],che:[-6,6,0],hed:[0,30,0],fR:[-.14,.34,.62,-4,-50],fL:[.16,.24,.6,14,-46],mv:-.86,w:[-.5,.1,.1,-80,20,0]},{f:23,pel:[0,-.815,-.08,8,-84,0],che:[0,0,0],hed:[0,14,0],w:[-.5,.12,-.03,-84,10,0],lh:[.48,.14,-.02,80,10,20],fR:[-.14,.22,.62,-6,-40],fL:[.15,.12,.64,10,-60],mv:-1.16},{f:28,pel:[0,-.79,-.08,8,-82,0],che:[0,6,0],fR:[-.13,.05,.52,-6,4],mv:-1.26},{f:46,pel:[0,-.82,-.08,8,-85,0],che:[0,1,0],hed:[6,8,0],w:[-.46,.1,-.04,-58,4,0],lh:[.46,.1,-.04,84,4,20],fR:[-.13,0,.46,-6,0],fL:[.17,.08,.7,16,-72],mv:-1.3}]},dn:{len:30,rootFeet:1,keys:[{f:0,pel:[0,-.82,-.08,8,-85,0],che:[0,1,0],hed:[6,8,0],w:[-.46,.1,-.04,-58,4,0],lh:[.46,.1,-.04,84,4,20],opt:[0,0,0,1],fR:[-.13,0,.46,-6,0],fL:[.17,.08,.7,16,-72]},{f:30,che:[0,2.4,0],pel:[0,-.82,-.08,8,-85,0]}]},up:{len:38,rootFeet:1,keys:[{f:0,pel:[0,-.82,-.08,8,-85,0],che:[0,1,0],hed:[6,8,0],w:[-.46,.1,-.04,-58,4,0],lh:[.46,.1,-.04,84,4,20],opt:[0,0,0,1],fR:[-.13,0,.46,-6,0],fL:[.17,.08,.7,16,-72]},{f:10,pel:[.05,-.74,-.06,40,-40,10],che:[10,26,4],hed:[0,10,0],opt:[0,0,.4,1],w:[-.4,.04,.16,-30,10,0],fL:[.16,.02,.34,40,0],lh:[.36,0,-.16,110,-30,20]},{f:20,pel:[.02,-.46,0,44,20,4],che:[0,20,0],w:[-.3,.8,.34,0,20,0],lh:[.3,.66,.16,40,-40,20],opt:[0,0,1,0],fR:[-.08,0,.26,6],fL:[.14,0,-.1,62,40]},{f:38,st:1}]},win:{len:150,keys:[{f:0,st:1},{f:22,pel:[0,-.02,0,20,0,0],che:[-6,0,0],w:[-.36,1.16,.18,-70,10,0],lh:[.26,.98,.06,10,-70,10],opt:[0,0,1,0]},{f:34,w:[-.42,.98,.16,-80,-46,0],pel:[0,-.015,0,14,1,0],che:[-4,1,0]},{f:70,pel:[.01,-.012,0,8,1,1],che:[-2,2,-1],w:[-.3,.9,.1,-34,-62,0],lh:[.04,1.24,.2,-60,34,60],fin:[.35,.1],fR:[-.09,0,.12,-4],fL:[.1,0,-.06,26,0],hed:[0,4,3]},{f:150,pel:[.012,-.01,0,8,.5,1],che:[-2,0,-1],hed:[0,2,4],w:[-.3,.9,.1,-34,-62,0],lh:[.035,1.25,.2,-60,36,60],fR:[-.09,0,.12,-4],fL:[.1,0,-.06,26,0]}]},lose:{len:150,keys:[{f:0,st:1},{f:16,pel:[0,-.3,-.06,26,20,0],che:[-8,22,0],hed:[0,20,0],w:[-.32,.7,.34,-10,-30,0],lh:[.24,.82,.22,0,-60,20],opt:[0,0,0,0],fL:[.13,0,-.3,50,40]},{f:34,pel:[0,-.47,-.04,24,10,0],che:[-8,24,0],hed:[0,18,0],w:[-.27,.66,.3,-16,-40,0],lh:[.18,.72,.28,0,-35,30],fL:[.13,0,-.36,40,62],fR:[-.09,0,.18,4],opt:[0,0,0,0]},{f:90,pel:[0,-.48,-.04,24,10,0],che:[-8,20,0],hed:[0,4,0],opt:[0,0,.35,0],w:[-.27,.66,.3,-16,-41,0],fL:[.13,0,-.36,40,62],fR:[-.09,0,.18,4]},{f:150,pel:[0,-.48,-.04,24,10,0],che:[-8,21,0],opt:[0,0,.55,0],w:[-.27,.66,.3,-16,-41,0],fL:[.13,0,-.36,40,62],fR:[-.09,0,.18,4]}]},intro:{len:150,keys:[{f:0,pel:[0,-.012,0,6,1,0],che:[0,2,0],hed:[0,16,2],w:[-.28,.92,.08,-24,-64,0],lh:[.05,1.23,.2,-60,30,60],opt:[0,0,0,0],fR:[-.09,0,.1,-4],fL:[.1,0,-.04,24,0]},{f:50,hed:[0,2,1],opt:[0,0,1,0],pel:[0,-.01,0,6,0,0],w:[-.28,.92,.08,-24,-64,0],lh:[.05,1.23,.2,-60,30,60],che:[0,0,0]},{f:96,pel:[0,-.012,0,8,1,0],che:[-2,0,0],w:[-.3,.93,.1,-28,-60,0],fR:[-.09,0,.1,-4],fL:[.1,0,-.04,24,0],lh:[.09,1.2,.2,-50,24,60]},{f:110,pel:[0,-.05,0,14,2,0],che:[-20,0,0],w:[-.48,1.16,.2,-78,14,10],lh:[.24,1.14,.14,0,0,30],fR:[-.08,.03,.18,0]},{f:120,pel:[0,-.09,0,38,5,0],che:[-6,3,0],w:[-.1,1.12,.46,24,20,40],fR:[-.07,0,.24,6],fL:[.13,.02,-.16,50]},{f:134,st:1},{f:150,st:1}]}},mg={pel:[0,-.1,-.02,-34,7,0],che:[8,4,0],hed:[0,0,0],w:[-.3,1.1,-.04,11,23,0],lh:[.3,1.2,.3,0,0,0],el:[0,0],fin:[1,0],opt:[1,.62,1,0],fL:[.16,0,.32,10],fR:[-.21,0,-.32,-56,4]},Cn=s=>({fL:[.16,0,.32+s,10],fR:[-.21,0,-.32+s,-56,4]}),gg={idle:{len:190,loop:1,keys:[{f:0,st:1},{f:52,pel:[.004,-.112,-.024,-34,8,.6],che:[8,1.5,-.6],w:[-.305,1.108,-.045,10,24.5,0]},{f:100,pel:[-.012,-.098,-.012,-33,7,-.8],che:[7,5.6,.8],w:[-.295,1.088,-.035,13,21,0]},{f:146,pel:[.006,-.108,-.022,-34,7.6,.3],che:[8,2.4,-.2],w:[-.302,1.104,-.043,10,24,0]},{f:190,st:1}]},h1:{len:62,keys:[{f:0,st:1,mv:0},{f:11,pel:[-.03,-.12,-.08,-72,8,-3],che:[-26,2,-4],w:[-.44,1.18,-.26,-122,26,88],opt:[1,.6,1,0],mv:-.03},{f:18,pel:[-.03,-.13,-.09,-76,8,-3],che:[-30,2,-4],w:[-.46,1.17,-.3,-128,24,90],mv:-.03,fL:[.16,0,.32,6]},{f:22,pel:[-.01,-.13,0,-50,9,-1],che:[-20,3,-2],w:[-.46,1.16,-.08,-98,10,92],opt:[1,.55,1,0],mv:.18,fL:[.17,.06,.6,8,-8]},{f:25,pel:[0,-.15,.03,-14,11,1],che:[-6,4,1],w:[-.38,1.16,.18,-58,2,92],opt:[1,.48,1,0],mv:.32,fL:[.17,0,.74,10],fR:[-.21,0,-.32,-50,20]},{f:28,w:[-.12,1.16,.34,2,-1,92],pel:[0,-.15,.04,14,11,2],che:[8,5,2],mv:.38},{f:31,pel:[0,-.145,.04,40,10,3],che:[20,5,3],w:[.14,1.16,.3,64,0,92],opt:[1,.46,1,0],mv:.42},{f:38,pel:[0,-.13,.02,54,9,2],che:[30,5,2],w:[.24,1.18,.12,118,8,92],fR:[-.18,0,-.1,-20,34]},{f:46,pel:[0,-.12,0,40,8,1],che:[22,5,1],w:[.14,1.16,.14,98,18,70]},{f:62,st:1,...Cn(.42),mv:.42}]},h2:{len:66,keys:[{f:0,pel:[0,-.13,.02,54,9,2],che:[30,5,2],w:[.24,1.18,.12,118,8,60],opt:[1,.46,1,0],mv:0,fL:[.16,0,.32,10],fR:[-.18,0,-.1,-20,34]},{f:10,pel:[.02,-.15,-.04,62,10,3],che:[34,4,4],w:[.22,1.12,.02,134,2,-88],mv:0,fR:[-.21,0,-.18,-20,20]},{f:17,pel:[.01,-.15,0,48,10,1],che:[22,5,1],w:[.2,1.12,.16,100,-2,-90],mv:.1,fR:[-.2,.06,.3,-10,0]},{f:21,pel:[0,-.16,.03,18,11,0],che:[6,5,0],w:[.1,1.13,.34,48,-3,-90],opt:[1,.5,1,0],mv:.36,fR:[-.22,0,.66,-14]},{f:24,w:[-.1,1.14,.38,-8,-2,-90],pel:[0,-.16,.04,-8,11,-1],che:[-8,5,-1]},{f:27,pel:[0,-.15,.04,-30,10,-2],che:[-20,5,-2],w:[-.36,1.15,.24,-68,0,-90],mv:.46},{f:35,pel:[0,-.14,.02,-44,9,-2],che:[-28,5,-2],w:[-.44,1.18,0,-116,10,-88],opt:[1,.58,1,0],fL:[.16,0,.34,30,30]},{f:46,pel:[0,-.12,0,-40,8,0],che:[-14,5,0],w:[-.4,1.16,-.02,-60,20,-40],fL:[.16,.05,.62,16]},{f:66,st:1,...Cn(.46),mv:.46}]},v1:{len:78,keys:[{f:0,st:1,mv:0},{f:12,pel:[0,-.06,-.1,-46,-2,0],che:[4,-8,0],w:[-.3,1.52,-.12,-14,74,0],opt:[1,.58,1,0],mv:-.04},{f:22,pel:[0,-.03,-.12,-40,-9,0],che:[6,-14,0],w:[-.2,1.86,-.12,-4,116,0],opt:[1,.52,1,0],mv:-.04,fL:[.16,0,.32,8,-6]},{f:27,pel:[0,-.02,-.08,-34,-9,0],che:[6,-15,0],w:[-.17,1.9,-.06,0,120,0],mv:.06,fL:[.16,.1,.5,6,-10]},{f:32,pel:[0,-.13,.04,-16,12,0],che:[6,12,0],w:[-.12,1.66,.36,0,46,0],opt:[1,.46,1,0],mv:.4,fL:[.16,0,.8,6],fR:[-.21,0,-.3,-46,28]},{f:34,w:[-.1,1.32,.46,0,2,0]},{f:36,pel:[0,-.27,.07,-12,24,0],che:[6,26,0],w:[-.09,.98,.44,0,-34,0],mv:.48},{f:52,pel:[0,-.265,.06,-12,24,0],che:[6,25,0],w:[-.09,.98,.43,0,-33.5,0]},{f:64,pel:[0,-.16,.02,-26,12,0],che:[8,10,0],w:[-.22,1.06,.12,6,2,0],opt:[1,.56,1,0],fR:[-.21,.02,.02,-54,10]},{f:78,st:1,...Cn(.48),mv:.48}]},t1:{len:52,keys:[{f:0,st:1,mv:0},{f:10,pel:[-.02,-.14,-.14,-58,6,0],che:[2,2,0],w:[-.32,1.2,-.42,5,8,0],opt:[1,.66,1,0],mv:-.04},{f:16,pel:[-.02,-.14,-.14,-58,6,0],w:[-.32,1.2,-.44,5,7,0],mv:-.02,fL:[.16,.05,.46,8,-8]},{f:21,pel:[0,-.17,.05,-22,12,0],che:[16,6,0],w:[-.16,1.26,.22,2,3,0],opt:[1,.44,1,0],mv:.44,fL:[.16,0,.86,8],fR:[-.21,0,-.26,-50,26]},{f:25,pel:[0,-.18,.06,-18,13,0],w:[-.14,1.26,.27,2,2,0],mv:.5},{f:32,w:[-.2,1.22,.06,4,8,0],pel:[0,-.15,.02,-26,10,0],che:[12,5,0]},{f:40,fR:[-.21,.03,.02,-56,6]},{f:52,st:1,...Cn(.5),mv:.5}]},bt:{len:38,keys:[{f:0,st:1,mv:0},{f:8,pel:[0,-.1,-.06,-50,4,0],che:[-6,2,0],w:[-.36,1.06,.1,60,66,0],opt:[1,.54,1,0],mv:.04,fL:[.16,.04,.44,10]},{f:13,pel:[0,-.11,.05,-4,10,0],che:[12,8,0],w:[.03,1.33,.44,166,24,0],opt:[1,.44,1,0],mv:.26,fR:[-.21,0,-.3,-40,26],fL:[.16,0,.58,10]},{f:17,w:[.04,1.33,.47,170,20,0],mv:.32},{f:24,pel:[0,-.11,0,-18,8,0],che:[10,6,0],w:[-.24,1.2,.2,90,62,0]},{f:38,st:1,...Cn(.32),mv:.32}]},k1:{len:46,keys:[{f:0,st:1,mv:0},{f:9,pel:[.04,-.06,.02,-8,-2,-2],che:[0,4,2],w:[-.34,1.16,-.08,20,48,0],opt:[1,.56,1,0],fR:[-.14,.52,.16,-10,30],mv:.04},{f:13,pel:[.04,-.05,.04,4,-10,-3],che:[-4,6,2],fR:[-.1,.92,.56,-4,-10],mv:.1},{f:16,pel:[.04,-.05,.08,14,-15,-3],che:[-10,8,2],w:[-.38,1.12,-.1,14,50,0],fR:[-.06,1.08,1.16,0,-38],fL:[.16,0,.32,20],mv:.18},{f:19,fR:[-.06,1.07,1.18,0,-36]},{f:27,pel:[.02,-.12,.06,4,8,0],che:[-4,5,0],fR:[-.18,.02,.5,-20,0],mv:.3},{f:34,fR:[-.21,0,.44,-40,4],fL:[.16,.05,.44,14]},{f:46,st:1,...Cn(.3),mv:.3}]},big:{len:118,keys:[{f:0,st:1,mv:0},{f:12,pel:[0,-.04,-.03,-20,-4,0],che:[6,-4,0],w:[-.3,1.22,.16,0,86,0],opt:[1,.4,1,0],mv:0},{f:18,pel:[0,-.1,-.02,-18,4,0],che:[6,4,0],w:[-.3,.9,.17,0,88,0],mv:0},{f:30,pel:[0,-.09,-.02,-18,3,0],che:[6,-4,0],hed:[0,-6,0],w:[-.3,.91,.17,0,88,0],mv:0},{f:42,pel:[0,-.02,-.14,-44,-10,0],che:[2,-16,0],hed:[0,0,0],w:[-.22,1.86,-.18,-6,122,0],opt:[1,.5,1,0],mv:-.06,fL:[.16,.02,.3,8,-6]},{f:50,pel:[0,-.01,-.14,-42,-11,0],che:[2,-18,0],w:[-.2,1.92,-.14,-2,126,0],mv:0,fL:[.16,.16,.56,6,-14]},{f:56,pel:[0,-.12,.05,-14,14,0],che:[6,14,0],w:[-.12,1.66,.38,0,44,0],opt:[1,.44,1,0],mv:.62,fL:[.16,0,1.06,6],fR:[-.21,0,0,-46,30]},{f:58,w:[-.1,1.3,.47,0,0,0]},{f:60,pel:[0,-.32,.08,-10,28,0],che:[6,30,0],w:[-.09,.96,.44,0,-36,0],mv:.72},{f:86,pel:[0,-.31,.07,-10,28,0],che:[6,28,0],w:[-.09,.96,.43,0,-35.5,0]},{f:102,pel:[0,-.17,.02,-26,12,0],che:[8,10,0],w:[-.22,1.06,.12,6,2,0],opt:[1,.56,1,0],fR:[-.21,.02,.3,-54,10]},{f:118,st:1,...Cn(.72),mv:.72}]},gd:{len:12,keys:[{f:0,pel:[0,-.13,-.07,-30,5,0],che:[12,4,0],w:[-.34,1.12,.24,62,44,0],opt:[1,.66,1,0],mv:0},{f:12,pel:[0,-.13,-.07,-30,5,0]}]},gh:{len:18,keys:[{f:0,pel:[0,-.14,-.09,-30,5,0],che:[12,4,0],w:[-.34,1.12,.22,62,44,0],opt:[1,.66,1,0]},{f:3,pel:[0,-.17,-.14,-32,0,0],che:[10,0,0],w:[-.34,1.12,.13,64,48,0]},{f:18,pel:[0,-.13,-.07,-30,5,0],che:[12,4,0],w:[-.34,1.12,.24,62,44,0]}]},par:{len:26,keys:[{f:0,st:1},{f:3,pel:[0,-.12,-.02,-40,4,0],che:[-6,2,0],w:[-.42,1.1,.1,-20,56,0],opt:[1,.62,1,0]},{f:8,pel:[0,-.13,.03,-12,6,0],che:[18,4,0],w:[-.2,1.16,.32,62,52,0]},{f:26,st:1}]},pok:{len:28,keys:[{f:0,pel:[0,-.13,.03,-12,6,0],che:[18,4,0],w:[-.2,1.16,.32,62,52,0]},{f:6,pel:[0,-.13,.03,-4,5,0],che:[24,3,0],w:[-.12,1.18,.3,92,40,0]},{f:28,st:1}]},hH:{len:28,keys:[{f:0,st:1,mv:0},{f:3,pel:[0,-.1,-.07,-38,-3,1],che:[0,-9,3],hed:[10,-10,6],w:[-.36,1.1,-.1,18,32,0],opt:[1,.6,.3,0],mv:-.05},{f:10,pel:[0,-.12,-.07,-38,0,1],che:[2,-4,2],hed:[4,-2,3],opt:[1,.62,.7,0],mv:-.16,fR:[-.21,.02,-.44,-56]},{f:28,st:1,...Cn(-.18),mv:-.18}]},hM:{len:30,keys:[{f:0,st:1,mv:0},{f:4,pel:[0,-.14,-.12,-34,16,0],che:[8,16,0],hed:[0,10,0],w:[-.32,1.02,-.06,14,14,0],opt:[1,.6,.4,0],mv:-.06},{f:12,pel:[0,-.15,-.1,-34,13,0],che:[8,12,0],mv:-.16,fR:[-.21,.02,-.44,-56],opt:[1,.62,.8,0]},{f:30,st:1,...Cn(-.2),mv:-.2}]},st:{len:56,keys:[{f:0,st:1,mv:0},{f:6,pel:[0,-.05,-.12,-62,-10,4],che:[-24,-12,4],hed:[8,-8,0],w:[-.46,1.44,-.24,-74,66,0],opt:[1,.52,.5,0],mv:-.1,fR:[-.22,.05,-.48,-56]},{f:16,pel:[0,-.16,-.12,-58,-3,2],che:[-22,-4,2],w:[-.5,1.18,-.26,-96,34,0],mv:-.32,fR:[-.22,0,-.7,-58],fL:[.16,.03,.12,8]},{f:34,pel:[0,-.17,-.06,-46,12,0],che:[-8,12,0],w:[-.42,1.04,-.14,-50,4,0],opt:[1,.58,.9,0],mv:-.36,fL:[.16,0,-.04,10]},{f:56,st:1,...Cn(-.36),mv:-.36}]},crush:{len:84,keys:[{f:0,st:1,mv:0},{f:6,pel:[0,-.06,-.12,-56,-12,4],che:[-18,-16,4],hed:[6,-14,0],w:[-.46,1.4,-.22,-70,60,0],opt:[1,.52,.3,0],mv:-.1},{f:22,pel:[0,-.46,-.08,-30,12,0],che:[4,22,0],hed:[0,18,0],w:[-.3,.98,.26,0,80,0],opt:[1,.36,0,0],mv:-.24,fR:[-.21,0,-.52,-40,48],fL:[.17,0,.12,8]},{f:54,pel:[0,-.47,-.08,-30,14,0],che:[4,25,0],hed:[0,14,0],w:[-.3,.97,.26,0,81,0],opt:[1,.36,.2,0]},{f:84,st:1,...Cn(-.24),mv:-.24}]},kd:{len:50,rootFeet:1,keys:[{f:0,st:1,mv:0},{f:7,pel:[0,.02,-.06,-26,-24,0],che:[0,-8,0],hed:[0,22,0],w:[-.36,-.04,.26,60,20,0],opt:[1,.5,0,1],mv:-.18,fL:[.18,.16,.5,6,-26],fR:[-.2,.1,.2,-30,-10]},{f:17,pel:[0,-.4,-.1,-14,-58,0],che:[0,6,0],fL:[.19,.3,.76,8,-46],fR:[-.18,.2,.66,-16,-30],mv:-.62},{f:25,pel:[0,-.95,-.1,-6,-83,0],che:[0,0,0],hed:[0,12,0],w:[-.36,-.06,.24,66,6,0],fL:[.18,.18,.8,8,-50],fR:[-.17,.1,.74,-10,-50],mv:-.9},{f:31,pel:[0,-.93,-.1,-6,-81,0],che:[0,4,0],mv:-.98,fR:[-.18,.02,.58,-8,0]},{f:50,pel:[0,-.955,-.1,-6,-84,0],che:[0,1,0],hed:[-6,8,0],w:[-.36,-.06,.23,68,4,0],fL:[.2,.09,.88,14,-74],fR:[-.18,0,.54,-8,0],mv:-1.02}]},dn:{len:40,rootFeet:1,keys:[{f:0,pel:[0,-.955,-.1,-6,-84,0],che:[0,1,0],hed:[-6,8,0],w:[-.36,-.06,.23,68,4,0],opt:[1,.5,0,1],fL:[.2,.09,.88,14,-74],fR:[-.18,0,.54,-8,0]},{f:40,che:[0,2.5,0],pel:[0,-.955,-.1,-6,-84,0]}]},up:{len:52,rootFeet:1,keys:[{f:0,pel:[0,-.955,-.1,-6,-84,0],che:[0,1,0],hed:[-6,8,0],w:[-.36,-.06,.23,68,4,0],opt:[1,.5,0,1],fL:[.2,.09,.88,14,-74],fR:[-.18,0,.54,-8,0]},{f:16,pel:[-.04,-.8,-.06,-30,-36,-8],che:[-8,30,-4],w:[-.36,.02,.26,40,30,0],opt:[1,.46,.4,1],fL:[.19,0,.42,10,0],fR:[-.18,0,.36,-30,0]},{f:30,pel:[0,-.46,0,-30,22,0],che:[4,20,0],w:[-.3,1,.24,0,76,0],opt:[1,.4,1,0],fL:[.16,0,.32,10],fR:[-.21,0,-.2,-50,46]},{f:52,st:1}]},win:{len:170,keys:[{f:0,st:1},{f:34,pel:[0,-.04,0,-16,2,0],che:[4,0,0],w:[-.36,1.12,.2,0,86,0],opt:[1,.26,1,0],fL:[.15,0,.16,12],fR:[-.17,0,-.1,-22,0]},{f:46,w:[-.36,.84,.21,0,88,0],pel:[0,-.05,0,-14,3,0]},{f:100,pel:[0,-.045,0,-14,3,0],che:[4,4,0],hed:[0,6,9],w:[-.36,.84,.21,0,88,0],fL:[.15,0,.16,12],fR:[-.17,0,-.1,-22,0]},{f:170,pel:[0,-.045,0,-14,3,0],che:[4,2,0],hed:[0,8,13],w:[-.36,.84,.21,0,88,0]}]},lose:{len:170,keys:[{f:0,st:1},{f:18,pel:[0,-.22,-.06,-30,14,0],che:[6,18,0],hed:[0,18,0],w:[-.26,1.1,.28,0,74,0],opt:[1,.24,0,0]},{f:36,pel:[0,-.52,-.06,-24,8,0],che:[6,20,0],hed:[0,20,0],w:[-.34,.9,.3,0,84,0],opt:[1,.17,0,0],fR:[-.2,0,-.42,-26,62],fL:[.17,0,.24,8]},{f:96,pel:[0,-.53,-.06,-24,8,0],che:[6,16,0],hed:[0,14,0],w:[-.34,.89,.3,0,84,0],opt:[1,.17,.1,0]},{f:130,hed:[0,-4,5],opt:[1,.17,1,0],che:[6,8,0],pel:[0,-.53,-.06,-24,6,0]},{f:170,hed:[0,-5,6],che:[6,9,0],w:[-.34,.89,.3,0,84,0],fR:[-.2,0,-.42,-26,62],fL:[.17,0,.24,8]}]},intro:{len:190,keys:[{f:0,pel:[0,-.04,0,-10,2,0],che:[2,4,0],hed:[0,12,0],w:[-.36,.86,.22,0,88,0],opt:[1,.3,0,0],fL:[.15,0,.14,12],fR:[-.17,0,-.08,-20,0]},{f:60,pel:[0,-.038,0,-10,2,0],che:[2,1,0],hed:[0,0,4],opt:[1,.3,1,0],w:[-.36,.86,.22,0,88,0]},{f:104,hed:[0,0,0],pel:[0,-.04,0,-12,2,0],che:[2,2,0],w:[-.36,.86,.22,0,88,0],fL:[.15,0,.14,12],fR:[-.17,0,-.08,-20,0]},{f:122,w:[-.38,1.24,.1,-10,74,0],opt:[1,.44,1,0],pel:[0,-.06,-.02,-24,0,0],che:[0,0,0],fL:[.16,.06,.26,10]},{f:140,w:[-.28,1.08,.02,14,16,0],opt:[1,.62,1,0],pel:[0,-.13,0,-30,9,0],che:[8,6,0],fL:[.16,0,.32,10],fR:[-.2,.03,-.22,-50]},{f:160,st:1},{f:190,st:1}]}},au=(s,t,e)=>{let n=su(t),i={stance:n};for(let r in s)i[r]=new Ko(r,s[r],t,e);return i},ou={luce:au(pg,dg,1.255),galan:au(gg,mg,1.5)};var Pn={luce:{h1:{name:"가로 베기",a:"h1",kind:"h",act:[10,16],tot:29,dmg:7,st:22,gs:14,gd:7,kb:.9,trk:[5,11],stop:5,cx:{h2:["J",14,27],fk:["K",14,27]}},h2:{name:"되베기",a:"h2",kind:"h",act:[9,15],tot:35,dmg:8,st:25,gs:14,gd:8,kb:1.1,trk:[5,10],stop:6,cx:{v3:["K",14,28]}},v3:{name:"뛰어 베기",a:"v3",kind:"v",act:[14,19],tot:43,dmg:14,st:30,gs:17,gd:16,kb:2.6,fx:"kd",trk:[2.4,9],stop:9,heavy:1},v1:{name:"세로 베기",a:"v1",kind:"v",act:[16,21],tot:39,dmg:15,st:28,gs:17,gd:15,kb:1.4,trk:[1.6,9],stop:8,heavy:1,cx:{v2:["K",22,33]}},v2:{name:"올려 베기",a:"v2",kind:"v",act:[11,18],tot:41,dmg:11,st:28,gs:16,gd:13,kb:2.2,trk:[2,8],stop:8,heavy:1},fh:{name:"내딛어 베기",a:"fh",kind:"h",act:[17,23],tot:41,dmg:12,st:28,gs:15,gd:12,kb:2,trk:[5,16],stop:7,heavy:1},fk:{name:"등불 꿰기 (찌르기)",a:"fk",kind:"t",spd:.84,act:[13,20],tot:44,dmg:11,st:27,gs:13,gd:9,kb:2,trk:[2,8],stop:7,r:.04},bh:{name:"물러 베기",a:"bh",kind:"h",act:[13,19],tot:34,dmg:9,st:24,gs:14,gd:7,kb:1.3,trk:[5,13],stop:6},bk:{name:"떠오르는 달",a:"bk",kind:"v",act:[17,24],tot:47,dmg:10,st:30,gs:14,gd:14,kb:.7,fx:"air",trk:[2,12],stop:9,heavy:1},k1:{name:"앞차기",a:"k1",kind:"k",limb:"L",act:[10,16],tot:31,dmg:6,st:21,gs:16,gd:16,kb:1.7,trk:[4,9],stop:5},fl:{name:"돌려차기",a:"fl",kind:"k",limb:"R",act:[15,22],tot:43,dmg:10,st:30,gs:18,gd:20,kb:3,fx:"kd",trk:[3.4,11],stop:9,heavy:1},rip:{name:"받아치기",a:"rip",kind:"h",act:[7,13],tot:37,dmg:18,st:32,gs:18,gd:20,kb:2.2,trk:[7,10],stop:11,heavy:1},sp1:{name:"비기 · 불씨 잇기",a:"sp1",kind:"t",act:[14,22],tot:45,dmg:8,st:44,gs:20,gd:26,kb:.4,trk:[4,15],stop:11,heavy:1,sp:1,r:.1,next:"sp2",inv:[3,14]},sp2:{name:"비기 · 불씨 잇기",a:"sp2",kind:"v",act:[8,12],act2:[32,37],tot:62,dmg:8,dmg2:22,st:40,gs:18,gd:20,kb:.3,kb2:3.8,fx2:"kd",trk:[6,31],stop:8,stop2:15,heavy:1,sp:1,inv:[0,40]}},galan:{h1:{name:"쓸어치기",a:"h1",kind:"h",act:[23,31],tot:55,dmg:13,st:30,gs:19,gd:16,kb:2,trk:[3.4,23],stop:8,heavy:1,cx:{h2:["J",33,48]}},h2:{name:"되쓸기",a:"h2",kind:"h",act:[19,27],tot:60,dmg:14,st:30,gs:19,gd:18,kb:2.8,trk:[3.4,20],stop:9,heavy:1,cx:{v1:["K",32,46]}},v1:{name:"내려찍기",a:"v1",kind:"v",act:[31,37],tot:70,dmg:22,st:36,gs:24,gd:34,kb:1.6,fx:"kd",trk:[2,24],stop:11,heavy:1,slam:36,warp:24},t1:{name:"화로 찌르기",a:"t1",kind:"t",act:[18,25],tot:47,dmg:14,st:28,gs:18,gd:15,kb:3,trk:[2.4,15],stop:8,heavy:1,r:.06},bt:{name:"자루 치기",a:"bt",kind:"h",butt:1,act:[10,17],tot:34,dmg:8,st:24,gs:15,gd:10,kb:1.8,trk:[4,11],stop:6},k1:{name:"내딛어 차기",a:"k1",kind:"k",limb:"R",act:[13,20],tot:42,dmg:8,st:26,gs:20,gd:24,kb:3.6,trk:[3,12],stop:7},big:{name:"필살기 · 배웅불",a:"big",kind:"v",act:[54,61],tot:106,dmg:36,st:40,gs:30,gd:100,kb:4.2,fx:"kd",trk:[2.2,47],stop:15,heavy:1,sp:1,slam:60,armor:[18,58]}}},lu={luce:{hp:130,fwd:.036,back:.029,side:.027,dash:[17,1.55],bstep:[19,1.3],sstep:[19,1.02],turn:7.5,body:.3,hurt:{t:.145,h:.115,l:.075},wpn:[.06,.85]},galan:{hp:165,fwd:.026,back:.02,side:.019,dash:[22,1.45],bstep:[24,1.1],sstep:[23,.85],turn:5.5,body:.4,hurt:{t:.215,h:.15,l:.1},wpn:[.62,1.52]}};var Oc=7.5,vg=60*60,xg=2.7,uu=["J","K","L","G","U"],bi={x:0,y:0,J:0,K:0,L:0,G:0,U:0,D:0},cu=s=>({pel:s.pel.slice(),che:s.che.slice(),hed:s.hed.slice(),w:s.w.slice(),wq:s.wq.slice(),lh:s.lh.slice(),lq:s.lq.slice(),el:s.el.slice(),fin:s.fin.slice(),opt:s.opt.slice(),ft:s.ft.slice(),mv:s.mv}),hu=["pel","che","hed","w","lh","el","fin","opt"],_g={pel:3,che:0,hed:0},Lr=s=>(s=(s+180)%360,s<0&&(s+=360),s-180),Qo=class{constructor(){this.m="lock",this.p=[0,0,0],this.yaw=0,this.pt=0,this.err=[0,0,0,0],this.t=0,this.T=9,this.from=[0,0,0,0]}},Bc=class{constructor(t,e){this.who=t,this.i=e,this.S=lu[t],this.M=Pn[t],this.A=ou[t],this.rig=new Ds(t),this.feet=[new Qo,new Qo],this.fire=0,this.wins=0,this.reset(0,0,0)}reset(t,e,n){Object.assign(this,{x:t,z:e,y:0,vy:0,yaw:n,kx:0,kz:0,vx:0,vz:0,hp:this.S.hp,crack:0,crackT:0,st:"free",t:0,mv:null,an:"idle",at:0,as:1,pmv:0,hit:0,cool:0,parry:0,parryCd:0,buf:{},held:{},dtap:{d:0,t:0},stun:0,dir:0,combo:0,comboD:0,air:0,off:null,ot:0,oT:1,seg:null,pseg:null,moved:0,hold:0,inv:0,lean:[0,0],walk:[0,0],armorHit:0,lastHitT:999,rip:0,burn:this.burn||0,tint:0});for(let i of uu)this.buf[i]=0;this.c=this.A.idle.sample(0,this.A.stance),this.wf=this.c.ft.slice();for(let i=0;i<2;i++){let r=this.w2(this.c.ft.slice(i*5,i*5+5)),a=this.feet[i];a.m="lock",a.p=[r[0],0,r[2]],a.yaw=r[3],a.pt=r[4]}this.pose(null,!0),this.pc=cu(this.c),this.pr={x:t,y:0,z:e,yaw:n}}w2(t){let e=Math.cos(this.yaw),n=Math.sin(this.yaw);return[this.x+t[0]*e+t[2]*n,t[1],this.z-t[0]*n+t[2]*e,this.yaw/Gt+t[3],t[4]]}local(t){let e=Math.cos(this.yaw),n=Math.sin(this.yaw),i=t[0]-this.x,r=t[2]-this.z;return[i*e-r*n,t[1]-this.y,i*n+r*e]}world(t){let e=Math.cos(this.yaw),n=Math.sin(this.yaw);return[this.x+t[0]*e+t[2]*n,t[1]+this.y,this.z-t[0]*n+t[2]*e]}play(t,{blend:e=7,at:n=0,as:i=1}={}){let r=cu(this.c),a=this.A[t],o=a.sample(n,this.A.stance),l={};for(let c of hu)l[c]=r[c].map((h,u)=>{let f=h-o[c][u];return _g[c]===u&&(f=Lr(f)),f});l.wq=Tt(r.wq,we(o.wq)),l.lq=Tt(r.lq,we(o.lq)),l.wq[3]<0&&(l.wq=l.wq.map(c=>-c)),l.lq[3]<0&&(l.lq=l.lq.map(c=>-c)),this.off=l,this.ot=0,this.oT=e,this.an=t,this.at=n,this.as=i,this.pmv=o.mv}pose(t,e){let n=this.A[this.an],i=n.sample(n.loop?this.at%n.len:this.at,this.A.stance);if(this.rf=!!n.def.rootFeet,this.off){let f=this.ot/this.oT;if(f>=1)this.off=null;else{let d=1-f*f*f*(f*(f*6-15)+10);for(let g of hu)for(let v=0;v<i[g].length;v++)i[g][v]+=this.off[g][v]*d;i.wq=Tt(De(an(),this.off.wq,d),i.wq),i.lq=Tt(De(an(),this.off.lq,d),i.lq)}}i.pel[4]+=this.lean[1]*90,i.pel[5]+=-this.lean[0]*80,i.pel[1]-=Math.min(.05,Math.hypot(this.walk[0],this.walk[1])*.9)+this.bob*.012,this.footStep(i,e),this.c=i;let r=this.rig.core(i,t),a=this.rig.weapon(r,i),o=this.S;this.W=a,this.pseg=this.seg;let l=f=>this.world(yt(a.p,xt(a.q,[0,f,0])));this.seg=[l(o.wpn[0]),l(o.wpn[1])],this.pbutt=this.butt,this.butt=[l(-.45),l(-.82)];let c=o.hurt;this.hd=this.world(yt(r.headP,xt(r.headQ,[0,this.rig.D.headO[1]-this.rig.D.head[1],0]))),this.chestW=this.world(r.chestP);let h=this.world(r.hipsP),u=this.world(r.neckP);this.hipW=h,this.nk=u,this.caps=[[h,this.chestW,c.t,"M"],[this.chestW,u,c.t*.92,"H"],[this.hd,yt(this.hd,[0,.04,0]),c.h,"H"]];for(let f=0;f<2;f++){let d=this.world(i.ft.slice(f*5,f*5+3));this.caps.push([h,[d[0],d[1]+.08,d[2]],c.l,"L"])}}get bob(){return 0}footStep(t,e){let n=Math.hypot(this.vx,this.vz),i=this.feet;for(let r=0;r<2;r++){let a=i[r],o=t.ft.slice(r*5,r*5+5),l=this.w2(o),c=o[1]>.012||this.rf||this.y>.01,h=this.st==="atk"?.1:.055+Math.min(.1,n*1.6);if(e)a.m="lock",a.p=[l[0],0,l[2]],a.yaw=l[3],a.pt=l[4],a.err=[0,0,0,0];else if(c){a.m!=="air"&&(a.err=[a.p[0]-l[0],a.p[1]-l[1],a.p[2]-l[2],Lr(a.yaw-l[3])],a.m="air");for(let f=0;f<4;f++)a.err[f]*=.8;a.p=[l[0]+a.err[0],Math.max(0,l[1]+a.err[1]),l[2]+a.err[2]],a.yaw=l[3]+a.err[3],a.pt=l[4]}else{a.m==="air"&&(a.m="lock",a.p[1]=0);let f=4.5,d=l[0]+this.vx*f,g=l[2]+this.vz*f,v=Math.hypot(a.p[0]-d,a.p[2]-g),m=Math.abs(Lr(a.yaw-l[3])),p=i[1-r];if(a.m==="lock"&&(v>h||m>32)&&(p.m!=="step"||v>.42&&p.t>p.T*.6)&&(a.m="step",a.t=0,a.T=Math.round(Wt(12-n*90,6,11)),a.from=[a.p[0],a.p[1],a.p[2],a.yaw],a.h=Math.min(.1,.025+v*.16)),a.m==="step"){a.t++;let y=a.t/a.T,_=y*y*(3-2*y),x=l[0]+this.vx*(f+(a.T-a.t)*.5),E=l[2]+this.vz*(f+(a.T-a.t)*.5);a.p=[It(a.from[0],x,_),a.h*Math.sin(Math.PI*y),It(a.from[2],E,_)],a.yaw=a.from[3]+Lr(l[3]-a.from[3])*_,a.pt=l[4]*_+16*Math.sin(Math.PI*Math.min(1,y*1.15))*(1-_),y>=1&&(a.m="lock",a.p[1]=0,a.pt=l[4])}else a.pt=It(a.pt,l[4],.35)}let u=this.local([a.p[0],a.p[1]+this.y,a.p[2]]);t.ft[r*5]=u[0],t.ft[r*5+1]=a.p[1],t.ft[r*5+2]=u[2],t.ft[r*5+3]=Lr(a.yaw-this.yaw/Gt),t.ft[r*5+4]=a.pt}}},ts=class{constructor({seed:t=1,who:e=["luce","galan"],practice:n=!1,need:i=2}={}){this.rand=Fn(t),this.f=e.map((r,a)=>new Bc(r,a)),this.practice=n,this.need=i,this.ev=[],this.tick=0,this.uid=0,this.round=0,this.stats={parry:[0,0],clash:0,counter:[0,0],hits:[0,0],maxCombo:[0,0],evade:[0,0],moves:[{},{}],guard:[0,0],ringout:0,dmg:[0,0]},this.newRound(!0)}emit(t,e={}){this.ev.push({k:t,tick:this.tick,...e})}newRound(t){this.round=t?1:this.round+1;let e=xg/2;this.f[0].reset(-e,0,Math.PI/2),this.f[1].reset(e,0,-Math.PI/2),this.hs=0,this.time=vg,this.phase="ready",this.pt=0,this.winner=-1,this.how="",this.slow=0,this.look(),this.emit("round",{n:this.round})}look(){for(let t of this.f)t.eye=this.f[1-t.i].hd}dist(){return Math.hypot(this.f[0].x-this.f[1].x,this.f[0].z-this.f[1].z)}step(t){this.ev=[],this.tick++;let e=this.phase==="fight";for(let n of this.f)this.readInput(n,e&&t[n.i]||bi);for(let n of this.f)n.pc=n.c,n.pr={x:n.x,y:n.y,z:n.z,yaw:n.yaw};if(this.hs>0)return this.hs--,this.ev;if(this.pt++,this.phase==="ready"&&this.pt>=(this.practice?24:96)&&(this.phase="fight",this.pt=0,this.emit("fight")),e&&!this.practice&&(this.time--,this.time<=0)){let[n,i]=this.f,r=n.hp/n.S.hp,a=i.hp/i.S.hp;this.finish(r===a?-1:r>a?0:1,"time")}for(let n of this.f)this.update(n,this.f[1-n.i]);this.bodies();for(let n of this.f){let i=this.f[1-n.i];n.pose(n.local(i.hd||[0,1.6,0]))}if((this.phase==="fight"||this.phase==="ko")&&this.combat(),this.phase==="ko"&&this.pt>(this.how==="ring"?150:170)){let n=this.f.some(i=>i.wins>=this.need);this.phase=n?"over":"between",this.pt=0,this.emit(n?"match":"between",{w:this.winner})}return this.ev}finish(t,e){if(this.phase==="fight"){if(this.phase="ko",this.pt=0,this.winner=t,this.how=e,t>=0)this.f[t].wins++;else for(let n of this.f)n.wins++;this.f.every(n=>n.wins>=this.need)&&this.need<9&&this.f.forEach(n=>{n.wins=this.need-1}),this.emit("ko",{w:t,how:e})}}readInput(t,e){for(let r of uu)t.buf[r]>0&&t.buf[r]--,e[r]&&!t.held[r]&&(t.buf[r]=r==="G"?3:9,t.bx=e.x,t.by=e.y,r==="G"&&(t.gEdge=1)),t.held[r]=e[r];let n=e.x>.5?1:e.x<-.5?-1:0;t.dash=0,t.dtap.t>0&&t.dtap.t--,n&&n!==t.pd&&(t.dtap.d===n&&t.dtap.t>0?(t.dash=n,t.dtap.t=0):(t.dtap.d=n,t.dtap.t=14)),t.pd=n,e.D&&!t.held.D&&(t.dash=n||(Math.abs(e.y)>.5?0:-1)),t.held.D=e.D;let i=e.y>.5?1:e.y<-.5?-1:0;t.side=i&&i!==t.ps?i:0,t.side?(t.sbuf=6,t.sdir=t.side):t.sbuf>0&&t.sbuf--,t.dash?(t.dbuf=6,t.ddir=t.dash):t.dbuf>0&&t.dbuf--,t.ps=i,t.ix=e.x,t.iy=e.y,t.parry>0&&this.hs<=0&&t.parry--,t.parryCd>0&&t.parryCd--,t.gEdge&&(t.gEdge=0,t.parryCd<=0&&(t.parry=10),t.parryCd=26)}setState(t,e,n,i={}){t.uid=++this.uid,t.st=e,t.t=0,t.mv=null,t.hold=0,n&&t.play(n,i)}startMove(t,e,n={}){let i=t.M[e];t.uid=++this.uid,t.st="atk",t.t=0,t.mv=i,t.id=e,t.hitD=0,t.hold=n.hold||0,t.warped=0,t.link=0,t.play(i.a,{blend:n.blend??Math.min(7,i.act[0]-3)}),t.rip=0,i.sp&&t.who==="luce"&&e==="sp1"&&(t.fire=0),e==="big"&&(t.fire=0);let r=this.stats.moves[t.i];r[e]=(r[e]||0)+1,this.emit("move",{i:t.i,id:e,m:i})}takeBuf(t,e){return t.buf[e]>0?(t.buf[e]=0,!0):!1}tryAttack(t){let e=t.bx??t.ix,n=t.who==="luce",i=t.buf.J>0&&t.buf.K>0;if(t.buf.U>0||i&&t.fire>=100){if(t.fire>=100)return t.buf.U=t.buf.J=t.buf.K=0,this.startMove(t,n?"sp1":"big"),!0;t.buf.U>0&&(t.buf.U=0,this.emit("nofire",{i:t.i}))}return t.rip>0&&(t.buf.J>0||t.buf.K>0)?(t.buf.J=t.buf.K=0,this.startMove(t,n?"rip":"h1",{blend:5}),!0):this.takeBuf(t,"K")?(this.startMove(t,n?e>.4?"fk":e<-.4?"bk":"v1":e>.4?"t1":"v1",{hold:t.want||0}),t.want=0,!0):this.takeBuf(t,"J")?(this.startMove(t,n?e>.4?"fh":e<-.4?"bh":"h1":e<-.4?"bt":"h1"),!0):this.takeBuf(t,"L")?(this.startMove(t,n&&e>.4?"fl":"k1"),!0):!1}face(t,e,n){let i=Math.atan2(e.x-t.x,e.z-t.z),r=Bn(i-t.yaw);return t.yaw=Bn(t.yaw+Wt(r,-n*Gt,n*Gt)),r/Gt}update(t,e){let n=t.S,i=Math.sin(t.yaw),r=Math.cos(t.yaw);t.t++,t.lastHitT++,t.off&&t.ot++,t.rip>0&&t.rip--,t.inv>0&&t.inv--,(t.st==="free"||t.st==="guard")&&(t.combo=0,t.comboD=0,t.airHits=0),t.crackT++,t.crackT>80&&t.st!=="crush"&&(t.crack=Math.max(0,t.crack-.22));let a=0,o=0,l=t.A[t.an],c=(d,g)=>{a+=i*d+r*g,o+=r*d-i*g},h=()=>{let d=t.as,g=t.mv;g&&g.spd&&t.at<g.act[0]&&(d*=g.spd),g&&g.warp&&t.hold>0&&t.at>=g.warp&&t.at<g.warp+2&&(t.hold--,d=.05),t.at+=d;let v=l.get("mv",t.at),m=v?v[0]:0,p=m-t.pmv;return t.pmv=m,l.loop?0:p},u=this.phase==="fight",f=t.st;if(f==="free"||f==="guard"){this.face(t,e,n.turn);let d=0,g=0,v=u&&t.held.G;if(u){if(this.tryAttack(t))return this.move0(t,e,0,0);if(t.dbuf>0&&!v){t.dbuf=0;let p=t.ddir>0;return this.setState(t,"dash","idle",{blend:8,at:t.at}),t.dir=t.ddir,this.emit("dash",{i:t.i,d:t.dir}),this.move0(t,e,0,0)}if(t.sbuf>0)return t.sbuf=0,this.setState(t,"side","idle",{blend:8,at:t.at}),t.dir=t.sdir,this.emit("side",{i:t.i}),this.move0(t,e,0,0);v&&f==="free"?this.setState(t,"guard","gd",{blend:5}):!v&&f==="guard"&&this.setState(t,"free","idle",{blend:9});let m=v?.45:1;d=t.ix>.3?n.fwd*m:t.ix<-.3?-n.back*m:0,g=Math.abs(t.iy)>.3?Math.sign(t.iy)*n.side*m:0,d&&g&&(d*=.75,g*=.8),t.crackT>30&&v&&(t.crackT=Math.min(t.crackT,80))}else f==="guard"&&this.setState(t,"free","idle",{blend:9});t.walk[0]=It(t.walk[0],g,.18),t.walk[1]=It(t.walk[1],d,.18),c(t.walk[1],t.walk[0]),h()}else if(f==="dash"){let[d,g]=t.dir>0?n.dash:n.bstep,v=t.t/d;this.face(t,e,n.turn);let m=g/d*(t.dir>0?1.55*(1-v*v*.95):2*(1-v))*t.dir;if(c(m,0),t.walk=[0,m*.6],h(),t.dir>0&&t.t>5&&u&&this.tryAttack(t))return this.move0(t,e,a,o);t.dir>0&&t.t>6&&t.held.G&&this.setState(t,"free",null),t.t>=d&&this.setState(t,"free",null)}else if(f==="side"){let[d,g]=n.sstep,v=t.t/d,m=g/d*1.75*(1-v*v)*t.dir;if(this.face(t,e,n.turn),c(0,m),t.walk=[m*.5,0],h(),t.t>9&&u&&this.tryAttack(t))return this.move0(t,e,a,o);t.t>11&&t.held.G&&this.setState(t,"free",null),t.t>=d&&this.setState(t,"free",null)}else if(f==="atk"){let d=t.mv;t.walk=[0,0],t.at<d.trk[1]&&this.face(t,e,d.trk[0]);let g=h(),v=Math.hypot(e.x-t.x,e.z-t.z)-n.body-e.S.body;if(g>0&&v<.18&&e.st!=="down"&&(g*=Le(v/.18)),c(g,0),d.slam&&t.at>=d.slam&&!t.warped){t.warped=1;let m=t.seg[1];this.emit("slam",{i:t.i,p:[m[0],0,m[2]],big:d.sp?1:0})}if(u&&d.cx)for(let m in d.cx){let[p,y,_]=d.cx[m];if(t.at>=y&&t.at<=_&&t.buf[p]>0)return t.buf[p]=0,this.startMove(t,m,{blend:6}),this.move0(t,e,a,o)}if(d.next&&t.link&&t.at>=d.act[1]+6)return this.startMove(t,d.next,{blend:6}),this.move0(t,e,a,o);t.at>=d.tot&&(!t.hitD&&u&&this.emit("whiff",{i:t.i,id:t.id}),this.setState(t,"free","idle",{blend:10}))}else if(f==="gstun")c(h(),0),this.face(t,e,4),t.t>=t.stun&&this.setState(t,t.held.G?"guard":"free",t.held.G?"gd":"idle",{blend:8}),u&&t.parry>0&&t.t>4;else if(f==="parry"){if(c(h(),0),this.face(t,e,6),u&&t.t>3&&(t.buf.J>0||t.buf.K>0||t.buf.U>0)&&this.tryAttack(t))return this.move0(t,e,a,o);t.t>=20&&this.setState(t,"free","idle",{blend:10})}else f==="hit"||f==="stag"||f==="crush"?(c(h(),0),t.t>=t.stun&&this.setState(t,"free","idle",{blend:10})):f==="air"?(t.vy-=.0085,t.y+=t.vy,t.at=Math.min(16,t.at+.7),t.y<=0&&t.vy<0&&(t.y=0,t.st="kd",t.t=0,t.play("kd",{blend:5,at:18}),this.emit("fall",{i:t.i,p:[t.x,0,t.z]}))):f==="kd"?(c(h(),0),t.at>=23&&!t.fell&&(t.fell=1,this.emit("fall",{i:t.i,p:[t.x,0,t.z]})),t.at>=l.len-6&&(t.fell=0,this.setState(t,"down","dn",{blend:6}))):f==="down"?(h(),t.at%=l.len,u&&t.hp>0&&t.t>(t.ix||t.iy||t.held.G||t.held.J?10:26)&&this.setState(t,"up","up",{blend:8})):f==="up"?(h(),this.face(t,e,3),t.at>=l.len-4&&(t.inv=8,this.setState(t,"free","idle",{blend:10}))):f==="pok"?(c(h(),0),this.face(t,e,4),t.t>=t.stun&&this.setState(t,"free","idle",{blend:10})):f==="fall"?(t.vy-=.0075,t.y+=t.vy,t.at=Math.min(16,t.at+.5)):f==="pose"&&h();this.move0(t,e,a,o)}move0(t,e,n,i){t.st!=="dash"&&t.st!=="side"&&t.st!=="free"&&t.st!=="guard"&&(t.walk=[t.walk[0]*.8,t.walk[1]*.8]),t.lean=[It(t.lean[0],t.walk[0],.2),It(t.lean[1],t.walk[1],.2)],t.kx*=.86,t.kz*=.86,Math.hypot(t.kx,t.kz)<8e-4&&(t.kx=t.kz=0),t.vx=n+t.kx,t.vz=i+t.kz,t.x+=t.vx,t.z+=t.vz}bodies(){let[t,e]=this.f,n=l=>!["down","fall","kd","air"].includes(l.st)||l.st==="air",i=e.x-t.x,r=e.z-t.z,a=Math.hypot(i,r)||1e-4,o=t.S.body+e.S.body;if(n(t)&&n(e)&&a<o){let l=(o-a)/a,c=.62,h=.38;t.x-=i*l*c,t.z-=r*l*c,e.x+=i*l*h,e.z+=r*l*h}for(let l of this.f){let c=Math.hypot(l.x,l.z);if(l.st==="fall")continue;let h=(l.st==="kd"&&l.at<22||l.st==="air")&&l.ringable;if(c>Oc-.22){if(h&&c>Oc+.05)l.st="fall",l.vy=.012,l.kx=l.x/c*.07,l.kz=l.z/c*.07,this.emit("ringout",{i:l.i,p:[l.x,0,l.z]}),this.stats.ringout++,this.finish(1-l.i,"ring");else if(!h){let u=(Oc-.22)/c;l.x*=u,l.z*=u}}}}strike(t){let e=t.mv;if(t.st!=="atk"||!e)return null;let n=0;if(t.at>=e.act[0]&&t.at<=e.act[1]?n=1:e.act2&&t.at>=e.act2[0]&&t.at<=e.act2[1]&&(n=2),!n||t.hitD>=n)return null;if(e.kind==="k"){let a=e.limb==="L"?0:5,o=t.c.ft,l=t.world([o[a],o[a+1]+.1,o[a+2]]),c=t.hipW,h=Xe(l,c,.35),u=t.pk||[h,l];return t.pk=[h,l],{k:n,cur:[h,l],prev:u,r:.09}}let i=e.butt?t.butt:t.seg,r=(e.butt?t.pbutt:t.pseg)||i;return{k:n,cur:i,prev:r,r:e.r??.035}}combat(){let t=[];for(let i of this.f)(i.st!=="atk"||i.mv.kind!=="k")&&(i.pk=null),i.sk=this.strike(i);let[e,n]=this.f;if(e.sk&&n.sk&&e.mv.kind!=="k"&&n.mv.kind!=="k"&&!e.mv.sp&&!n.mv.sp&&this.phase==="fight"){let i={},r=9,a=null;for(let o=0;o<=3;o++){let l=o/3,c=Ic(Xe(e.sk.prev[0],e.sk.cur[0],l),Xe(e.sk.prev[1],e.sk.cur[1],l),Xe(n.sk.prev[0],n.sk.cur[0],l),Xe(n.sk.prev[1],n.sk.cur[1],l),i);c<r&&(r=c,a=Xe(i.p,i.q,.5))}if(r<.1){this.stats.clash++;for(let o of this.f)this.setState(o,"pok","pok",{blend:4}),o.stun=24,o.kx=-Math.sin(o.yaw)*.07,o.kz=-Math.cos(o.yaw)*.07,o.fire=Math.min(100,o.fire+6);this.hs=9,this.emit("clash",{p:a});return}}for(let i of this.f){if(!i.sk)continue;let r=this.f[1-i.i];if(r.inv>0||["kd","down","up","fall"].includes(r.st)||this.phase!=="fight"||r.st==="atk"&&r.mv.inv&&r.at>=r.mv.inv[0]&&r.at<r.mv.inv[1])continue;let a=i.sk,o={},l=null;for(let c=1;c<=4&&!l;c++){let h=c/4,u=Xe(a.prev[0],a.cur[0],h),f=Xe(a.prev[1],a.cur[1],h);for(let d of r.caps){let g=Ic(u,f,d[0],d[1],o);if(g<d[2]+a.r){l={p:Xe(o.q,o.p,d[2]/Math.max(.01,g)),z:d[3],v:Rt(a.cur[1],a.prev[1]),s:o.s};break}}}l&&t.push([i,r,a.k,l])}for(let[i,r,a,o]of t)this.contact(i,r,a,o)}contact(t,e,n,i){let r=t.mv;if(!r)return;t.hitD=n;let a=[Math.sin(t.yaw),Math.cos(t.yaw)],o=n===2,l=o?r.dmg2:r.dmg,c=o?r.fx2:r.fx,h=o?r.kb2:r.kb,u=o?r.stop2:r.stop,f=Math.abs(Bn(Math.atan2(t.x-e.x,t.z-e.z)-e.yaw))/Gt,d=(e.st==="free"||e.st==="guard"||e.st==="gstun")&&f<80,g={p:i.p,v:i.v,i:t.i,e:e.i,id:t.id,m:r,z:i.z};{let M=-a[0],b=-a[1],I=(i.p[0]-e.x)*M+(i.p[2]-e.z)*b,P=I<.1?.2-I:0;g.p=[i.p[0]+M*P,i.p[1],i.p[2]+b*P];let L=e.S.body+.1;g.g=[e.x+M*L,Wt(i.p[1],.75,1.45),e.z+b*L]}if(d&&e.parry>0&&r.kind!=="k"){e.parry=0,e.parryCd=0,this.stats.parry[e.i]++,e.fire=Math.min(100,e.fire+28),this.setState(e,"parry","par",{blend:3}),e.rip=46,this.setState(t,"stag","st",{blend:5,as:1}),t.stun=r.heavy?50:42,t.as=t.A.st.len/t.stun,t.kx=-a[0]*.05,t.kz=-a[1]*.05,this.hs=12,this.emit("parry",g);return}if(d&&(e.st==="guard"||e.st==="gstun"||e.held.G)){this.stats.guard[e.i]++,e.crack=Math.min(100,e.crack+r.gd),e.crackT=0;let M=h*.034;e.kx+=a[0]*M,e.kz+=a[1]*M,t.kx-=a[0]*.018,t.kz-=a[1]*.018;let b=r.sp?l*.2:r.heavy?l*.06:0;if(b&&(e.hp=Math.max(1,e.hp-b)),e.fire=Math.min(100,e.fire+2),e.crack>=100){e.crack=0,this.setState(e,"crush","crush",{blend:5}),e.stun=72,e.as=e.A.crush.len/72,this.hs=14,this.emit("crush",g);return}this.setState(e,"gstun","gh",{blend:3}),e.stun=r.gs,e.as=e.A.gh.len/r.gs,this.hs=Math.max(3,Math.round(u*.6)),this.emit("guard",g);return}let v=e.st==="atk"&&e.mv.armor&&e.at>=e.mv.armor[0]&&e.at<=e.mv.armor[1]&&!r.heavy,m=e.st==="atk"&&!v&&e.at<=(e.mv.act2?e.mv.act2[1]:e.mv.act[1]),p=!m&&(e.st==="atk"||e.st==="stag"||e.st==="crush");e.combo++;let y=e.combo,_=y===1?1:Math.max(.3,1-.14*(y-1)),x=l*_*(m?1.25:1)*(t.dmgK||1),E=e.st;e.hp=Math.max(0,e.hp-x),this.stats.dmg[t.i]+=x,e.comboD+=x,this.stats.hits[t.i]++,this.stats.maxCombo[t.i]=Math.max(this.stats.maxCombo[t.i],y),m&&this.stats.counter[t.i]++,this.practice&&e.hp<1&&(e.hp=1),r.sp||(t.fire=Math.min(100,t.fire+l*.9)),e.fire=Math.min(100,e.fire+l*.55),e.lastHitT=0,r.next&&!v&&(t.link=1);let w=e.hp<=0;if(this.hs=v?4:Math.round(u*(m?1.35:1))+(w?8:0),this.emit("hit",{...g,dmg:x,ctr:m,pun:p,n:y,total:e.comboD,armor:v,ko:w,fx:c,heavy:!!r.heavy,two:o}),v&&!w)return;let A=h*(m?1.2:1)*.036;e.kx=a[0]*A,e.kz=a[1]*A,e.ringable=h>=2.4;let R=c;if(w&&(R="kd"),E==="air"&&(e.airHits=(e.airHits||0)+1,R=e.airHits>=2||c==="kd"?"kd":"air"),!R&&m&&r.heavy&&r.kind==="v"&&(R="stag"),y>=6&&R!=="air"&&(R="kd"),e.fell=0,this.turnTo(e,t),R==="air")e.st="air",e.t=0,e.mv=null,e.vy=E==="air"?.095:.135,e.play("kd",{blend:5,at:6});else if(R==="kd")E==="air"&&e.y>.05?(e.st="air",e.mv=null,e.vy=.05,e.airHits=9,e.inv=40):(this.setState(e,"kd","kd",{blend:4}),e.y=0);else if(R==="stag")this.setState(e,"stag","st",{blend:4}),e.stun=40,e.as=e.A.st.len/40;else{let M=i.z==="H"&&r.kind!=="k"?"hH":"hM",b=r.st+(m?6:0);this.setState(e,"hit",M,{blend:3}),e.stun=b,e.as=e.A[M].len/b}w&&this.finish(t.i,"ko")}turnTo(t,e){let n=Math.atan2(e.x-t.x,e.z-t.z),i=Bn(n-t.yaw);t.yaw=Bn(t.yaw+Wt(i,-40*Gt,40*Gt))}};var jo={luce:{h1:{lo:.72,hi:1.92,ff:{"0.72":13,"0.84":13,"0.96":13,"1.08":13,"1.20":14,"1.32":14,"1.44":14,"1.56":14,"1.68":14,"1.80":14,"1.92":14}},h2:{lo:.72,hi:1.8,ff:{"0.72":10,"0.84":10,"0.96":11,"1.08":11,"1.20":11,"1.32":11,"1.44":11,"1.56":12,"1.68":12,"1.80":12}},v3:{lo:.72,hi:2.16,ff:{"0.72":15,"0.84":15,"0.96":15,"1.08":15,"1.20":15,"1.32":15,"1.44":15,"1.56":16,"1.68":16,"1.80":16,"1.92":16,"2.04":16,"2.16":17}},v1:{lo:.72,hi:1.92,ff:{"0.72":17,"0.84":17,"0.96":17,"1.08":17,"1.20":17,"1.32":17,"1.44":17,"1.56":18,"1.68":18,"1.80":18,"1.92":19}},v2:{lo:.72,hi:1.92,ff:{"0.72":11,"0.84":11,"0.96":11,"1.08":11,"1.20":11,"1.32":11,"1.44":12,"1.56":13,"1.68":13,"1.80":13,"1.92":14}},fh:{lo:.72,hi:2.4,ff:{"0.72":19,"0.84":19,"0.96":19,"1.08":19,"1.20":19,"1.32":19,"1.44":19,"1.56":19,"1.68":20,"1.80":20,"1.92":20,"2.04":20,"2.16":20,"2.28":20,"2.40":20}},fk:{lo:.72,hi:2.4,ff:{"0.72":13,"0.84":13,"0.96":13,"1.08":13,"1.20":13,"1.32":13,"1.44":13,"1.56":13,"1.68":13,"1.80":13,"1.92":13,"2.04":14,"2.16":14,"2.28":15,"2.40":17}},bh:{lo:.72,hi:1.44,ff:{"0.72":15,"0.84":15,"0.96":16,"1.08":16,"1.20":16,"1.32":16,"1.44":16}},bk:{lo:.72,hi:2.04,ff:{"0.72":18,"0.84":18,"0.96":18,"1.08":18,"1.20":18,"1.32":19,"1.44":19,"1.56":19,"1.68":19,"1.80":19,"1.92":20,"2.04":20}},k1:{lo:.72,hi:1.2,ff:{"0.72":11,"0.84":10,"0.96":11,"1.08":11,"1.20":12}},fl:{lo:.72,hi:1.56,ff:{"0.72":16,"0.84":17,"0.96":15,"1.08":17,"1.20":15,"1.32":17,"1.44":17,"1.56":18}},rip:{lo:.72,hi:2.04,ff:{"0.72":9,"0.84":9,"0.96":9,"1.08":9,"1.20":9,"1.32":9,"1.44":9,"1.56":9,"1.68":9,"1.80":9,"1.92":9,"2.04":10}},sp1:{lo:.72,hi:3.24,ff:{"0.72":14,"0.84":14,"0.96":14,"1.08":15,"1.20":15,"1.32":15,"1.44":15,"1.56":15,"1.68":15,"1.80":16,"1.92":16,"2.04":16,"2.16":16,"2.28":16,"2.40":17,"2.52":17,"2.64":17,"2.76":17,"2.88":18,"3.00":19,"3.12":19,"3.24":21}}},galan:{h1:{lo:.72,hi:2.28,ff:{"0.72":28,"0.84":28,"0.96":28,"1.08":28,"1.20":28,"1.32":28,"1.44":28,"1.56":28,"1.68":28,"1.80":28,"1.92":28,"2.04":28,"2.16":28,"2.28":28}},h2:{lo:1.08,hi:2.28,ff:{"1.08":24,"1.20":23,"1.32":23,"1.44":23,"1.56":23,"1.68":24,"1.80":24,"1.92":24,"2.04":24,"2.16":24,"2.28":24}},v1:{lo:1.32,hi:2.52,ff:{"1.32":36,"1.44":34,"1.56":34,"1.68":34,"1.80":34,"1.92":34,"2.04":34,"2.16":34,"2.28":34,"2.40":34,"2.52":34}},t1:{lo:.72,hi:2.4,ff:{"0.72":18,"0.84":18,"0.96":18,"1.08":18,"1.20":18,"1.32":18,"1.44":18,"1.56":18,"1.68":19,"1.80":19,"1.92":19,"2.04":20,"2.16":20,"2.28":21,"2.40":22}},bt:{lo:.72,hi:1.68,ff:{"0.72":12,"0.84":12,"0.96":12,"1.08":12,"1.20":13,"1.32":13,"1.44":13,"1.56":14,"1.68":16}},k1:{lo:.72,hi:1.32,ff:{"0.72":14,"0.84":14,"0.96":15,"1.08":13,"1.20":15,"1.32":16}},big:{lo:1.44,hi:2.76,ff:{"1.44":60,"1.56":60,"1.68":58,"1.80":58,"1.92":58,"2.04":58,"2.16":58,"2.28":58,"2.40":58,"2.52":58,"2.64":58,"2.76":58}}}};var el={easy:{name:"초저녁",delay:25,guard:.38,parry:0,evade:.1,err:.3,rest:[66,125],combo:.25,punish:.25,big:.5,learn:0,mix:.4,delayAtk:0,dmg:.62},normal:{name:"한밤",delay:18,guard:.62,parry:.1,evade:.24,err:.14,rest:[28,70],combo:.6,punish:.6,big:.8,learn:.8,mix:.75,delayAtk:.12,dmg:.9},hard:{name:"새벽",delay:13,guard:.78,parry:.26,evade:.36,err:.05,rest:[12,38],combo:.85,punish:.9,big:1,learn:1,mix:1,delayAtk:.34,dmg:1}},Dr=(s,t)=>jo[s][t]?.hi??2,yg=(s,t,e)=>{let n=jo[s][t]?.ff;if(!n)return 20;let i=20,r=9;for(let a in n)Math.abs(a-e)<r&&(r=Math.abs(a-e),i=n[a]);return i},Us=class{constructor(t,e,n="normal",i=7){this.s=t,this.i=e,this.setLevel(n),this.r=Fn(i),this.reset(),this.habit={h:1,v:1,k:1,guard:1,side:1,rush:1,back:1,n:0}}setLevel(t){this.L=el[t]||t,this.level=t}reset(){this.hist=[],this.plan=null,this.rest=40,this.seen=-1,this.react=null,this.wx=0,this.wy=0,this.wt=0,this.q=[],this.t=0,this.press={},this.bigCd=260,this.atkT=[],this.ids??(this.ids=[]),this.wary=0,this.rev=0}observe(t,e){return this.hist.push({st:e.st,id:e.id,at:e.at,u:e.uid,d:this.s.dist(),fire:e.fire,vside:e.st==="side"?e.dir:Math.sign(Math.round(e.iy||0)),guard:e.st==="guard"||e.st==="gstun",hitD:e.hitD,crack:e.crack,hp:e.hp}),this.hist.length>this.L.delay+1&&this.hist.shift(),this.hist[0]}tap(t,e=2){this.press[t]=e}attack(t,e={}){let n=this.s.f[this.i],i=n.who==="galan"?{h1:["J",0],v1:["K",0],t1:["K",1],bt:["J",-1],k1:["L",0],big:["U",0]}:{h1:["J",0],v1:["K",0],fk:["K",1],fh:["J",1],bh:["J",-1],bk:["K",-1],k1:["L",0],fl:["L",1],sp1:["U",0]},[r,a]=i[t];this.fx=a,this.fxT=3,this.tap(r),e.hold&&(n.want=e.hold),this.lastAtk=t,this.act={id:t,t:0,chain:this.r()<this.L.combo,hold:e.hold}}think(t){let{s:e,L:n,r:i}=this,r=e.f[this.i],a=e.f[1-this.i],o=this.observe(r,a),l=r.who,c=a.who,h=e.dist(),u={x:0,y:0,J:0,K:0,L:0,G:0,U:0,D:0};this.t++,this.bigCd>0&&this.bigCd--,this.rest>0&&this.rest--;let f=l==="galan",d=r.st==="free"||r.st==="guard"||r.st==="side"||r.st==="dash";if(a.uid!==this.seen&&(this.seen=a.uid,this.reactTo=null,a.st==="atk")){let E=a.mv.kind;this.habit[E==="h"?"h":E==="k"?"k":"v"]+=1}for(let E of["h","v","k","guard","side","back"])this.habit[E]=1+(this.habit[E]-1)*.9985;for(o.guard&&(this.habit.guard+=.012),o.st==="side"&&(this.habit.side+=.05),o.st==="atk"&&o.u!==this.lastU&&(this.lastU=o.u,this.atkT.push(this.t),this.ids.push(o.id),this.ids.length>5&&this.ids.shift());this.atkT.length&&this.t-this.atkT[0]>130;)this.atkT.shift();let g=this.ids.length?this.ids.filter(E=>E===this.ids[this.ids.length-1]).length:0,v=this.atkT.length+(g>=4?2.4*n.learn:g===3?1.2*n.learn:0),m=.5+.42*n.learn*Math.min(1,Math.max(0,v-1.5)/1.5);if(o.st==="atk"&&d&&this.reactTo!==o.u){this.reactTo=o.u;let E=Pn[c][o.id],w=yg(c,o.id,h)-o.at-n.delay,A=Dr(c,o.id)+.25>h-.1;if(this.react=null,A&&o.at<E.act[1]){let R=i(),M=n.parry*(1+.8*n.learn*(this.habit[E.kind==="h"?"h":"v"]>4?1:0));i()<n.err*(g>=3?1-.8*n.learn:1)?this.react={k:"none"}:E.kind!=="k"&&R<M&&w>2?this.react={k:"parry",at:this.t+Math.max(0,w-4-Math.floor(i()*4))}:(E.kind==="v"||E.kind==="t")&&R<M+n.evade&&w>5?this.react={k:"side",dir:i()<.5?1:-1}:R<M+n.evade+n.guard?this.react={k:"guard",until:this.t+Math.max(12,w+16)}:this.react={k:"none"}}else o.at>E.act[1]&&i()<n.punish&&(this.punish=this.t+1)}o.st==="atk"&&this.react?.k!=="guard"&&Pn[c][o.id]&&o.at>Pn[c][o.id].act[1]+1&&!o.hitD&&d&&this.punished!==o.u&&(this.punished=o.u,i()<n.punish&&(this.punish=this.t));let p=this.react;if(p&&d)if(p.k==="guard"){if(this.t<p.until)return u.G=1,this.go(u,0,0),this.out(u);this.react=null,this.rest=Math.min(this.rest,6+i()*14)}else{if(p.k==="parry")return this.t>=p.at&&(this.tap("G",6),this.react=null),this.out(u);if(p.k==="side")return u.y=p.dir,this.t%3===0&&(this.react=null,i()<n.punish&&(this.punish=this.t+11)),this.rest=Math.min(this.rest,14),this.out(u)}if(r.st==="gstun"){if(this.wasG=1,r.t===2&&(this.rev=i()<n.punish*(.35+.2*v)+(g>=3?.4*n.learn:0)?1:0),r.t>=r.stun-3&&this.rev){this.rev=0,this.wary=0,this.react=null;let E=f?h<1.55?i()<.75?"bt":"k1":i()<m?"t1":"h1":"h1";this.attack(E),this.rest=this.nextRest()*.6}else!this.press.J&&!this.press.K&&!this.press.L&&(u.G=1);return this.out(u)}if(this.t%12===0&&(this.pd2=o.d),f&&d&&v>=1&&h<2.4&&this.t%14===0&&this.wary<this.t&&i()<n.guard*(.42+.22*v)*(this.rest>0?1:.6)&&(this.wary=this.t+24+i()*18+(g>=3?40*n.learn:0)),r.st==="parry")return i()<.25+n.punish&&this.attack(f&&h<1.3?"bt":"h1"),this.out(u);if(r.st==="atk"&&this.act){let E=r.mv,w=this.act;if(w.t++,w.chain&&E.cx)for(let A in E.cx){let[R,M,b]=E.cx[A];if(r.at>=M&&r.at<=M+3){let I=r.hitD?1:o.guard?.45:o.vside?.7:.25;i()<I*.6&&this.tap(R),r.at>=M+2&&(w.chain=!1)}}return this.out(u)}if(!d)return this.out(u);r.st!=="atk"&&(this.act=null);let y=["kd","down","up","air","fall"].includes(a.st);if(this.punish&&this.t>=this.punish){this.punish=0;let w=(f?h<1.5?["bt"]:i()<m?["t1","h1"]:["h1","t1"]:["fk","h1","v1"]).find(A=>Dr(l,A)>h+.05);if(w&&!y)return this.attack(w),this.rest=this.nextRest(),this.out(u)}let _=o.st==="atk"&&Pn[c][o.id]&&o.at+n.delay*.5>Pn[c][o.id].act[1],x=v<2||h>2.7||i()<.05+(1-n.mix)*.35;if(f&&_&&v>=2&&!y&&this.rest<30&&i()<n.punish*.3){let E=h<1.5?"bt":i()<m?"t1":"h1";if(Dr(l,E)>h)return this.attack(E),this.rest=this.nextRest(),this.out(u)}if(this.rest<=0&&x&&!y&&e.phase==="fight"&&!(this.wary>this.t&&v>=2)){let E=this.habit,w={},A=(I,P)=>{Dr(l,I)-.08>h&&(jo[l][I].lo||0)<=h+.1&&(w[I]=Math.max(.01,P*(this.lastAtk===I&&v<3?.45:1)))},R=this.pd2!==void 0&&this.pd2-o.d>.12,M=h<2.7?1-.78*n.mix*Math.min(1,v/2+(R?.4:0)):1;f?(A("h1",M*1+(E.side-1)*n.learn*.9+(o.vside?1.2*n.mix:0)),A("v1",M*.55+(E.guard-1)*n.learn*.5+(o.guard?.9*n.mix:0)),A("t1",(g>=3?1-.8*n.learn:1)*(.45+.55*M)*.8*(h<1.4?.35:1)+(o.st==="dash"?.8:0)),A("bt",h<1.6?1.3+1.1*v*n.mix:.1),A("k1",h<1.3?.7+(o.guard?1.4*n.mix:0):.05),r.fire>=100&&this.bigCd<=0&&A("big",((o.guard?1.8:.7)*n.big+(h>1.8?.6:0))*M)):(A("h1",1.2+(o.vside?1:0)),A("v1",.8),A("fk",.9),A("fh",.9),A("k1",o.guard?1.2:.4),A("fl",.3),A("bk",.4),r.fire>=100&&A("sp1",o.st==="atk"?2:.5)),f&&v>=2&&h<2.6&&(w.wait=1.1*n.mix*(g>=3?1.6:1));let b=0;for(let I in w)b+=w[I];if(b>0){let I=i()*b,P=null;for(let L in w)if(I-=w[L],I<=0){P=L;break}if(P==="wait"&&g>=3&&i()<.45*n.learn)return u.y=i()<.5?1:-1,this.punish=this.t+12,this.rest=16,this.out(u);if(P==="wait")return this.wary=this.t+26+i()*22,this.rest=20+i()*16,u.G=1,this.out(u);if(P)return P==="big"&&(this.bigCd=420),this.attack(P,{hold:f&&P==="v1"&&i()<n.delayAtk?12:0}),this.rest=this.nextRest(),this.out(u)}}if(f&&v>=2&&h<1.75&&this.t%20===7&&i()<n.mix*.42&&Math.hypot(r.x+Math.sin(r.yaw)*-1.2,r.z+Math.cos(r.yaw)*-1.2)<6)return u.x=-1,u.D=1,this.rest=Math.min(this.rest,8),this.out(u);if(--this.wt<=0){this.wt=18+i()*34;let E=f?this.rest>24?2.55:2:1.7,w=h-E,A=i();this.wx=y?h>2.2?0:-1:w>.35?1:w<-.55?A<.55?-1:0:A<.25?1:A<.45?-1:0,this.wy=i()<.42?i()<.5?1:-1:0;let R=Math.hypot(r.x,r.z);if(R>5){let M=Math.cos(r.yaw),b=Math.sin(r.yaw),I=-(r.x*M-r.z*b),P=-(r.x*b+r.z*M);this.wy=Math.abs(I)>1?Math.sign(I):this.wy||1,this.wx=P>0?1:0}h>3.4&&i()<.35?this.dash=1:h<1.2&&this.rest>30&&i()<.25&&R<5&&(this.dash=-1),h<2.1&&i()<n.guard*(R>5.6?.9:.4)&&this.rest>8&&(this.wary=this.t+14+i()*22)}return this.wary>this.t&&h<2.4&&(u.G=1),this.dash?(u.x=this.dash,u.D=1,this.dash=0,this.out(u)):(this.go(u,this.wx,v>=2&&this.rest<12?0:this.wy),this.out(u))}nextRest(){let[t,e]=this.L.rest,n=t+this.r()*(e-t),i=this.s.f[this.i];return i.hp<i.S.hp*.35&&(n*=.7),n+30}go(t,e,n){t.x=e,t.y=n}out(t){this.fxT>0&&(this.fxT--,t.x=this.fx,t.y=0);for(let e in this.press)this.press[e]>0&&(this.press[e]--,t[e]=1);return t}},tl=class{constructor(t,e,n="none"){this.s=t,this.i=e,this.ai=new Us(t,e,"easy"),this.id=n,this.w=60}think(){let t=this.s.f[this.i],e=this.s.dist(),n={x:0,y:0,J:0,K:0,L:0,G:0,U:0,D:0};if(this.id==="none")return n;if(this.id==="guard")return n.G=1,n;if(this.id==="spar")return this.ai.think();let i=this.s.f[1-this.i];if(t.st==="free"&&!["kd","down","up","air"].includes(i.st)){let r=this.id==="chain"?"h1":this.id,a=Dr("galan",r)-.25;e>a?n.x=1:e<1&&r!=="bt"&&r!=="k1"?n.x=-1:--this.w<=0&&(this.w=58,r==="big"&&(t.fire=100),this.ai.attack(r))}if(t.st==="atk"&&this.id==="chain"&&t.mv.cx)for(let r in t.mv.cx)t.at>=t.mv.cx[r][1]&&t.at<t.mv.cx[r][1]+2&&this.ai.tap(t.mv.cx[r][0]);return this.ai.out(n)}};var fu={KeyA:"l",ArrowLeft:"l",KeyD:"r",ArrowRight:"r",KeyW:"u",ArrowUp:"u",KeyS:"d",ArrowDown:"d",KeyJ:"J",KeyK:"K",KeyL:"L",Space:"G",KeyI:"G",KeyU:"U",ShiftLeft:"D",ShiftRight:"D"},Ur={ArrowUp:"up",KeyW:"up",ArrowDown:"down",KeyS:"down",ArrowLeft:"left",KeyA:"left",ArrowRight:"right",KeyD:"right",Enter:"ok",KeyJ:"ok",Space:"ok",Escape:"back",Backspace:"back",KeyP:"pause"},nl=class{constructor(){this.dn={},this.latch={},this.nav=[],this.any=null,this.pad={},this.pn={},this.tv=[0,0],this.td={},this.kind="key",this.extra=[],addEventListener("keydown",t=>{if(t.ctrlKey||t.metaKey||t.altKey)return;if((t.code in fu||t.code in Ur||t.code==="Tab")&&t.preventDefault(),this.wake(),t.repeat){/^Arrow|Key[WASD]/.test(t.code)&&Ur[t.code]&&this.nav.push(Ur[t.code]);return}this.kind="key";let e=fu[t.code];e&&(this.dn[t.code]=e,this.latch[e]=1),Ur[t.code]&&this.nav.push(Ur[t.code]),this.extra.push(t.code)}),addEventListener("keyup",t=>{delete this.dn[t.code]}),addEventListener("blur",()=>{this.dn={},this.latch={}}),addEventListener("pointerdown",()=>this.wake())}wake(){this.any&&this.any()}poll(){let t=navigator.getGamepads?[...navigator.getGamepads()].find(o=>o&&o.connected):null,e=this.pad={};if(!t)return;let n=o=>t.buttons[o]?.pressed,i=t.axes[0]||0,r=t.axes[1]||0;(n(14)||i<-.45)&&(e.l=1),(n(15)||i>.45)&&(e.r=1),(n(12)||r<-.5)&&(e.u=1),(n(13)||r>.5)&&(e.d=1),n(2)&&(e.J=1),n(3)&&(e.K=1),n(1)&&(e.L=1),(n(0)||n(5))&&(e.G=1),(n(4)||n(7))&&(e.U=1),n(6)&&(e.D=1);let a={up:e.u,down:e.d,left:e.l,right:e.r,ok:n(0)||n(2),back:n(1),pause:n(9)};for(let o in a)a[o]&&!this.pn[o]&&(this.nav.push(o),this.kind="pad",this.wake()),this.pn[o]=a[o];for(let o in e)this.pp?.[o]||(this.latch[o]=1);this.pp=e}read(){let t={...this.pad,...this.td,...this.latch};for(let i in this.dn)t[this.dn[i]]=1;this.latch={};let[e,n]=this.tv;return{x:(t.r?1:0)-(t.l?1:0)||e,y:(t.u?1:0)-(t.d?1:0)||n,J:+!!t.J,K:+!!t.K,L:+!!t.L,G:+!!t.G,U:+!!t.U,D:+!!t.D}}takeNav(){let t=this.nav;return this.nav=[],t}takeExtra(){let t=this.extra;return this.extra=[],t}clear(){this.nav=[],this.extra=[],this.latch={}}touchUI(t,e){if(this.tui)return;this.tui=1,t.innerHTML='<div id="pad"><i></i></div>';let n=t.querySelector("#pad"),i=n.firstChild,r=null,a=c=>{let h=n.getBoundingClientRect(),u=(c.clientX-h.left-h.width/2)/(h.width/2),f=(c.clientY-h.top-h.height/2)/(h.height/2);this.tv=[Math.abs(u)>.32?Math.sign(u):0,Math.abs(f)>.42?-Math.sign(f):0],i.style.transform=`translate(${Math.max(-1,Math.min(1,u))*40}px,${Math.max(-1,Math.min(1,f))*40}px)`};n.addEventListener("pointerdown",c=>{r=c.pointerId,n.setPointerCapture(r),a(c)}),n.addEventListener("pointermove",c=>c.pointerId===r&&a(c));let o=()=>{r=null,this.tv=[0,0],i.style.transform=""};n.addEventListener("pointerup",o),n.addEventListener("pointercancel",o);for(let[c,h,u,f]of[["J","가로",150,26],["K","세로",86,74],["L","발차기",82,8],["G","방어",20,26],["U","비기",20,100],["D","돌진",214,8]]){let d=document.createElement("div");d.className="tb",d.textContent=h,d.style.right=u+"px",d.style.bottom=f+"px",d.addEventListener("pointerdown",v=>{v.preventDefault(),d.setPointerCapture(v.pointerId),this.td[c]=1,this.latch[c]=1,d.classList.add("on")});let g=()=>{delete this.td[c],d.classList.remove("on")};d.addEventListener("pointerup",g),d.addEventListener("pointercancel",g),t.appendChild(d)}let l=document.createElement("div");l.className="tb",l.textContent="정지",l.style.cssText="left:50%;margin-left:-22px;top:86px;width:44px;height:44px;font-size:13px",l.addEventListener("pointerdown",e),t.appendChild(l)}};var ni=s=>document.querySelector(s),il=class{constructor(){this.hud=ni("#hud"),this.sd=[...document.querySelectorAll(".side")].map(t=>({e:t,hp:t.querySelector(".hp"),s:t.querySelector(".hp s"),u:t.querySelector(".hp u"),fire:t.querySelector(".fire"),f:t.querySelector(".fire s"),crack:t.querySelector(".crack"),c:t.querySelector(".crack s"),wins:t.querySelector(".wins"),lag:1,v:{}})),this.tm=ni("#tm b"),this.rd=ni("#tm i"),this.ann=ni("#ann"),this.ln=ni("#line"),this.br=ni("#bars"),this.sk=ni("#skip"),this.menuE=ni("#menu"),this.pr=ni("#prac"),this.cb=[...document.querySelectorAll(".combo")],this.cl=[...document.querySelectorAll(".call")],this.c={},this.m=null,this.on=()=>{}}set(t,e,n){this.c[t]!==e&&(this.c[t]=e,n(e))}show(t,e){t.classList.toggle("off",!e)}portrait(t,e){this.sd[t].e.querySelector("img").src=e}hudUpdate(t,e){t.f.forEach((i,r)=>{let a=this.sd[r],o=i.hp/i.S.hp;(i.lastHitT>26||o>a.lag)&&(a.lag+=(o-a.lag)*Math.min(1,e*6));let l=c=>Math.round(c*500)/500;this.set("h"+r,l(o),c=>{a.s.style.transform=`scaleX(${c})`,a.hp.classList.toggle("low",c<.28&&c>0)}),this.set("l"+r,l(Math.max(a.lag,o)),c=>{a.u.style.transform=`scaleX(${c})`}),this.set("f"+r,l(i.fire/100),c=>{a.f.style.transform=`scaleX(${c})`,a.fire.classList.toggle("full",c>=1)}),this.set("c"+r,l(i.crack/100),c=>{a.c.style.transform=`scaleX(${c})`,a.crack.classList.toggle("hot",c>.66)}),this.set("w"+r,i.wins+"/"+t.need,()=>{a.wins.innerHTML=t.practice?"":Array.from({length:t.need},(c,h)=>`<span class="${h<i.wins?"on":""}"></span>`).join("")})});let n=t.practice?"∞":String(Math.max(0,Math.ceil(t.time/60)));this.set("t",n,i=>{this.tm.textContent=i,this.tm.className=+i<=10?"warn":""}),this.set("r",t.practice?"연습":["첫째","둘째","셋째","넷째","다섯째"][t.round-1]+" 불꽃",i=>{this.rd.textContent=i})}announce(t,e="",n=1.3,i=""){let r=this.ann;r.className="",r.offsetWidth,r.innerHTML=`<b>${t}</b><i>${e}</i>`,r.style.setProperty("--t",n+"s"),r.className="on "+i}clearAnn(){this.ann.className=""}line(t,e){if(!e)return this.ln.classList.remove("on");this.ln.innerHTML=`<small>${t}</small>${e}`,this.ln.classList.add("on")}bars(t){this.br.classList.toggle("on",!!t)}skip(t,e){e&&(this.sk.textContent=e),this.show(this.sk,t)}call(t,e,n){let i=this.cl[t];i.className=`call ${t?"r":"l"}`,i.offsetWidth,i.textContent=e,i.className+=` on ${n}`}combo(t,e,n){let i=this.cb[t];if(e<2){i.classList.remove("on");return}i.innerHTML=`<b>${e}</b> 연계<small>${Math.round(n)}</small>`,i.classList.add("on"),clearTimeout(i._t),i._t=setTimeout(()=>i.classList.remove("on"),1300)}menu(t){this.m=t;let e=this.menuE;if(!t){this.show(e,!1);return}e.className=t.cls||"mid",t.i??(t.i=0),e.innerHTML=`<div class="box">${t.html||""}${t.title?`<h2>${t.title}</h2>`:""}${t.body||""}<div class="list"></div></div>${t.hint===""?"":`<div class="hint">${t.hint||"<kbd>↑</kbd> <kbd>↓</kbd> 선택 · <kbd>Enter</kbd> / <kbd>J</kbd> 결정 · <kbd>Esc</kbd> 뒤로"}</div>`}`;let n=e.querySelector(".list");t.el=t.items.map((i,r)=>{let a=document.createElement("button");return a.className="it",a.type="button",a.tabIndex=-1,a.innerHTML=`<span>${i.t}</span>${i.s?`<small>${i.s}</small>`:""}${i.v?'<span class="v"></span>':""}`,a.addEventListener("pointerenter",o=>{o.pointerType==="mouse"&&this.sel(r)}),a.addEventListener("click",o=>{if(this.sel(r),i.adj){let l=a.getBoundingClientRect();i.adj(o.clientX<l.left+l.width*.5?-1:1),this.refresh()}this.fire(i)}),n.appendChild(a),a}),t.t0=performance.now(),this.refresh()}sel(t){let e=this.m;!e||e.i===t||(e.i=t,this.on("move"),this.refresh())}refresh(){let t=this.m;t&&(t.items.forEach((e,n)=>{t.el[n].classList.toggle("sel",n===t.i),e.v&&(t.el[n].querySelector(".v").textContent=e.v())}),t.onsel&&t.onsel(t.items[t.i],t.i))}fire(t){!t.ok||performance.now()-this.m.t0<(this.m.guard||0)||(this.on("ok"),t.ok())}nav(t){let e=this.m;if(!e)return;let n=e.items.length;if(t==="up")this.sel((e.i+n-1)%n);else if(t==="down")this.sel((e.i+1)%n);else if(t==="left"||t==="right"){let i=e.items[e.i];i.adj&&(i.adj(t==="left"?-1:1),this.on("move"),this.refresh())}else t==="ok"?this.fire(e.items[e.i]):(t==="back"||t==="pause")&&e.back&&(this.on("back"),e.back())}},fe=s=>s.split(" ").map(t=>`<kbd>${t}</kbd>`).join(" "),du=`<table>
<tr><td>${fe("A")} ${fe("D")}</td><td>물러서기 / 다가가기 (두 번 누르거나 ${fe("Shift")}: 뛰어 물러서기 / 돌진)</td></tr>
<tr><td>${fe("W")} ${fe("S")}</td><td>옆으로 피하기. 세로 공격과 찌르기는 피하지만 가로 공격에는 맞는다.</td></tr>
<tr><td>${fe("Space")}</td><td>방어. 공격이 닿기 직전에 누르면 <b>튕겨내기</b>. 그 직후 ${fe("J")}로 강한 반격. 발차기는 튕겨낼 수 없다.</td></tr>
<tr><td>${fe("J")} → ${fe("J")} → ${fe("K")}</td><td>가로 베기 → 되베기 → 뛰어 베기 (옆으로 피하는 상대)</td></tr>
<tr><td>${fe("J")} → ${fe("K")}</td><td>가로 베기 → 등불 꿰기 (찌르기)</td></tr>
<tr><td>${fe("K")} → ${fe("K")}</td><td>세로 베기 → 올려 베기 (공격을 준비하는 상대를 노린다)</td></tr>
<tr><td>${fe("D")}+${fe("J")}　${fe("D")}+${fe("K")}</td><td>내딛어 베기 · 등불 꿰기 (먼 상대)</td></tr>
<tr><td>${fe("A")}+${fe("J")}　${fe("A")}+${fe("K")}</td><td>물러 베기 · 떠오르는 달 (띄우고 ${fe("J")}로 잇기)</td></tr>
<tr><td>${fe("L")}　${fe("D")}+${fe("L")}</td><td>앞차기 (방어에 금을 낸다) · 돌려차기 (가장자리에서 떨어뜨린다)</td></tr>
<tr><td>${fe("U")}</td><td><b>비기 · 불씨 잇기</b> (불꽃이 가득 찼을 때, ${fe("J")}${fe("K")} 동시 입력 가능)</td></tr></table>`,pu="게임패드: 왼쪽 스틱 이동 · X 가로 · Y 세로 · B 발차기 · A / RB 방어 · LB / RT 비기 · LT 돌진 · START 일시정지";var zn=s=>440*Math.pow(2,(s-69)/12),_u=(s,t,e=3)=>{let n=s.createBuffer(1,Math.ceil(s.sampleRate*t),s.sampleRate),i=n.getChannelData(0),r=Fn(e);for(let a=0;a<i.length;a++)i[a]=r()*2-1;return n},yu=(s,t,e,n=9,i=.35)=>{let r=s.createBuffer(2,Math.ceil(s.sampleRate*t),s.sampleRate);for(let a=0;a<2;a++){let o=r.getChannelData(a),l=Fn(n+a*7),c=0;for(let h=0;h<o.length;h++){let u=h/o.length;c+=(l()*2-1-c)*(i+.5*(1-u)*(1-i)),o[h]=c*Math.pow(1-u,e)*(h<200?h/200:1)}}return r},mu=(s,t,e)=>{s.gain.setValueAtTime(Math.max(1e-4,e[0][1]),t+e[0][0]);for(let n=1;n<e.length;n++)s.gain.exponentialRampToValueAtTime(Math.max(1e-4,e[n][1]),t+e[n][0])},sl=class{constructor(t,e){this.c=t,this.o=e,this.nz=_u(t,2.5)}osc(t,e,n,i,r,{f1:a,ft:o=i,out:l=this.o,det:c=0}={}){let h=this.c,u=h.createOscillator(),f=h.createGain();return u.type=t,u.frequency.setValueAtTime(e,n),a&&u.frequency.exponentialRampToValueAtTime(a,n+o),u.detune.value=c,mu(f,n,r),u.connect(f).connect(l),u.start(n),u.stop(n+i+.02),u}noise(t,e,n,{type:i="bandpass",f:r=1e3,f1:a,q:o=1,out:l=this.o,off:c=0,rate:h=1}={}){let u=this.c,f=u.createBufferSource(),d=u.createBiquadFilter(),g=u.createGain();f.buffer=this.nz,f.loop=!0,f.playbackRate.value=h,d.type=i,d.frequency.setValueAtTime(r,t),a&&d.frequency.exponentialRampToValueAtTime(a,t+e),d.Q.value=o,mu(g,t,n),f.connect(d).connect(g).connect(l),f.start(t,c),f.stop(t+e+.02)}metal(t,e,n,i,r=[1,1.52,2.27,2.94,4.13,5.47],a=this.o){r.forEach((o,l)=>this.osc("sine",e*o,t,n/(1+l*.35),[[0,i/(1+l*.55)],[n/(1+l*.35),1e-4]],{out:a}))}},Fc={swingL:[.28,(s,t)=>{s.noise(0,.24,[[0,.01],[.07,.5],[.24,.001]],{f:1500+t*250,f1:3300,q:1.6,off:t*.3}),s.noise(0,.2,[[0,.01],[.08,.12],[.2,.001]],{type:"highpass",f:5200,off:.5+t*.2})}],swingH:[.5,(s,t)=>{s.noise(0,.46,[[0,.01],[.17,.75],[.46,.001]],{f:380+t*50,f1:1150,q:1.1,off:t*.4}),s.osc("sine",70,0,.4,[[0,.01],[.16,.22],[.4,.001]],{f1:120})}],hitL:[.35,(s,t)=>{s.osc("sine",190,0,.16,[[0,.75],[.16,.001]],{f1:62}),s.noise(0,.07,[[0,.85],[.07,.001]],{f:1700+t*300,q:.7}),s.noise(.012,.2,[[0,.3],[.2,.001]],{type:"highpass",f:3400}),s.metal(0,1900+t*160,.18,.07)}],hitH:[.8,(s,t)=>{s.osc("sine",150,0,.42,[[0,1],[.42,.001]],{f1:36,ft:.25}),s.noise(0,.11,[[0,1],[.11,.001]],{f:900+t*120,q:.6}),s.noise(.02,.45,[[0,.42],[.45,.001]],{type:"lowpass",f:1600,f1:240}),s.noise(.01,.26,[[0,.28],[.26,.001]],{type:"highpass",f:4300}),s.metal(.005,1180,.4,.09)}],counter:[.7,s=>{s.osc("sawtooth",880,0,.5,[[0,.1],[.5,.001]],{f1:210}),s.noise(0,.5,[[0,.36],[.5,.001]],{f:5200,f1:700,q:2.4}),s.osc("sine",98,0,.5,[[0,.6],[.5,.001]],{f1:40})}],guard:[.4,(s,t)=>{s.metal(0,640+t*45,.24,.26,[1,1.41,1.93,2.71]),s.noise(0,.05,[[0,.65],[.05,.001]],{f:2300,q:.9}),s.osc("sine",165,0,.12,[[0,.5],[.12,.001]],{f1:85})}],guardH:[.6,s=>{s.metal(0,410,.42,.3,[1,1.37,1.88,2.6,3.4]),s.noise(0,.09,[[0,.8],[.09,.001]],{f:1300,q:.7}),s.osc("sine",118,0,.26,[[0,.8],[.26,.001]],{f1:48})}],parry:[1.9,s=>{s.metal(0,1568,1.6,.22,[1,1.5,2.005,2.99,4.02]),s.metal(0,2349,1.2,.12,[1,2.01,3.03]),s.noise(0,.06,[[0,1],[.06,.001]],{type:"highpass",f:3e3}),s.osc("sine",92,0,.7,[[0,.95],[.7,.001]],{f1:34}),s.noise(.03,.9,[[0,.12],[.9,.001]],{f:6400,f1:2200,q:1.5})}],clash:[1.1,s=>{s.metal(0,990,.9,.24,[1,1.34,1.79,2.41,3.22,4.4]),s.noise(0,.1,[[0,.9],[.1,.001]],{type:"highpass",f:2200}),s.osc("sine",130,0,.3,[[0,.7],[.3,.001]],{f1:50})}],crush:[1.3,s=>{for(let t=0;t<9;t++)s.metal(t*.035,900+t*733%1900,.3,.1,[1,1.63,2.4]);s.noise(0,.7,[[0,1],[.7,.001]],{type:"lowpass",f:3400,f1:200}),s.osc("sine",110,0,.9,[[0,1],[.9,.001]],{f1:28})}],slam:[1.1,s=>{s.osc("sine",92,0,.7,[[0,1],[.7,.001]],{f1:30}),s.noise(0,.6,[[0,.8],[.6,.001]],{type:"lowpass",f:900,f1:120});for(let t=0;t<8;t++)s.noise(.12+t*.05,.04,[[0,.16],[.04,.001]],{f:1400+t*517%1800,q:3})}],kick:[.35,s=>{s.osc("sine",130,0,.2,[[0,.95],[.2,.001]],{f1:46}),s.noise(0,.08,[[0,.6],[.08,.001]],{f:600,q:.8})}],fall:[.6,s=>{s.osc("sine",88,0,.3,[[0,.8],[.3,.001]],{f1:40}),s.noise(0,.35,[[0,.5],[.35,.001]],{type:"lowpass",f:1100,f1:200}),s.noise(.06,.2,[[0,.12],[.2,.001]],{type:"highpass",f:3e3})}],stepL:[.12,(s,t)=>{s.noise(0,.05,[[0,.34],[.05,.001]],{f:760+t*160,q:1.1}),s.noise(.02,.06,[[0,.1],[.06,.001]],{type:"highpass",f:3600})}],stepH:[.26,(s,t)=>{s.osc("sine",86+t*6,0,.12,[[0,.42],[.12,.001]],{f1:48}),s.noise(0,.07,[[0,.3],[.07,.001]],{f:420+t*60,q:.9}),s.metal(.015,1700+t*210,.14,.028,[1,1.61,2.3])}],roar:[1.25,s=>{s.noise(0,1.2,[[0,.02],[.75,.75],[1.2,.02]],{type:"lowpass",f:260,f1:2100,q:1.2}),s.osc("sawtooth",55,0,1.2,[[0,.02],[.8,.16],[1.2,.01]],{f1:110}),s.metal(0,392,1.1,.13,[1,2.4,3.1,4.5])}],special:[1.2,s=>{s.metal(0,1175,1.1,.14,[1,1.5,2,3]),s.noise(0,.9,[[0,.02],[.35,.42],[.9,.001]],{f:900,f1:5200,q:1.8}),s.osc("sine",146.8,0,1,[[0,.3],[1,.001]],{f1:293.7,ft:.5})}],ko:[2.6,s=>{s.osc("sine",78,0,1.8,[[0,1],[1.8,.001]],{f1:24}),s.noise(0,1.5,[[0,.65],[1.5,.001]],{type:"lowpass",f:2200,f1:90}),s.metal(0,294,2.4,.2,[1,2,2.4,3.01,4.6])}],bell:[3.2,s=>{s.metal(0,293.7,3,.26,[.5,1,1.2,1.5,2,2.74,3.76]),s.noise(0,.04,[[0,.3],[.04,.001]],{f:1800})}],fight:[1.4,s=>{s.osc("sine",100,0,.9,[[0,1],[.9,.001]],{f1:38}),s.noise(0,.4,[[0,.5],[.4,.001]],{type:"lowpass",f:1500,f1:200}),s.metal(0,587,1.1,.12,[1,1.5,2,3])}],uiMove:[.09,s=>{s.osc("triangle",660,0,.07,[[0,.16],[.07,.001]])}],uiOk:[.5,s=>{s.metal(0,880,.45,.13,[1,1.5,2]),s.noise(0,.12,[[0,.1],[.12,.001]],{f:2500})}],uiBack:[.2,s=>{s.osc("triangle",440,0,.16,[[0,.16],[.16,.001]],{f1:300})}],flame:[.9,s=>{s.noise(0,.85,[[0,.02],[.2,.5],[.85,.001]],{type:"lowpass",f:700,f1:200})}],cloth:[.3,s=>{s.noise(0,.26,[[0,.01],[.08,.16],[.26,.001]],{f:1100,f1:500,q:.8})}]},gu={parry:.5,clash:.35,ko:.6,bell:.7,crush:.35,special:.45,hitH:.16,slam:.22,roar:.2,fight:.4,uiOk:.3},Mg={title:{bpm:66,beats:3,bars:16,chords:["Dm","Bb","F","C","Gm","Dm","E0","A","Dm","Bb","F","C","Gm","A","Dm","Dm"],mel:[[0,74,1],[1,81,1],[2,79,1],[3,77,2],[5,74,1],[6,72,1],[7,77,1],[8,76,1],[9,74,.5],[9.5,76,.5],[10,72,2],[12,70,1],[13,74,1],[14,79,1],[15,77,2],[17,74,1],[18,76,1],[19,74,1],[20,70,1],[21,73,3],[24,74,1],[25,81,1],[26,79,1],[27,82,2],[29,81,1],[30,79,1],[31,77,1],[32,84,1],[33,79,.5],[33.5,77,.5],[34,76,2],[36,74,1],[37,79,1],[38,77,1],[39,76,1.5],[40.5,73,.5],[41,76,1],[42,74,5]]}},vu={Dm:[38,62,65,69],Bb:[34,62,65,70],F:[41,60,65,69],C:[36,60,64,67],Gm:[43,62,67,70],A:[45,61,64,69],E0:[40,61,64,70],Eb:[39,63,67,70],Am:[45,60,64,69]};function Nr(s,t,e,n,i=1.4,r){let a=zn(e);s.osc("triangle",a,t,i,[[0,n],[.012,n*.8],[i,1e-4]],{out:r}),s.osc("sine",a*2.003,t,i*.6,[[0,n*.42],[i*.6,1e-4]],{out:r}),s.osc("sine",a*3.01,t,i*.3,[[0,n*.2],[i*.3,1e-4]],{out:r}),s.noise(t,.018,[[0,n*.5],[.018,1e-4]],{f:3200,out:r})}function xu(s,t,e,n,i,r,a=900){let o=s.c,l=o.createBiquadFilter(),c=o.createGain();l.type="lowpass",l.frequency.setValueAtTime(a*.6,t),l.frequency.linearRampToValueAtTime(a,t+e*.5),l.frequency.linearRampToValueAtTime(a*.6,t+e),c.gain.setValueAtTime(1e-4,t),c.gain.linearRampToValueAtTime(i,t+Math.min(.9,e*.4)),c.gain.setValueAtTime(i,t+e*.7),c.gain.linearRampToValueAtTime(1e-4,t+e+.35),l.connect(c).connect(r);for(let h of n)for(let u of[-9,8]){let f=o.createOscillator();f.type="sawtooth",f.frequency.value=zn(h),f.detune.value=u;let d=o.createGain();d.gain.value=.16,f.connect(d).connect(l),f.start(t),f.stop(t+e+.4)}}function bg(s,t,e,n,i,r,a){let o=s.c,l=o.createOscillator(),c=o.createOscillator(),h=o.createOscillator(),u=o.createGain(),f=o.createBiquadFilter(),d=o.createBiquadFilter(),g=o.createGain();l.type=c.type="sawtooth";for(let v of[l,c])v.frequency.setValueAtTime(zn(a||e),t),v.frequency.exponentialRampToValueAtTime(zn(e),t+.05);c.detune.value=7,h.frequency.value=5.4,u.gain.setValueAtTime(0,t),u.gain.linearRampToValueAtTime(zn(e)*.009,t+Math.min(.35,n)),h.connect(u),u.connect(l.frequency),u.connect(c.frequency),f.type="lowpass",f.frequency.value=2600,d.type="peaking",d.frequency.value=950,d.gain.value=7,d.Q.value=1.2,g.gain.setValueAtTime(1e-4,t),g.gain.linearRampToValueAtTime(i,t+.06),g.gain.setValueAtTime(i*.85,t+n*.75),g.gain.linearRampToValueAtTime(1e-4,t+n+.08),l.connect(f),c.connect(f),f.connect(d).connect(g).connect(r);for(let v of[l,c,h])v.start(t),v.stop(t+n+.12)}function Sg(s,t,e,n=92,i){s.osc("sine",n,t,.42,[[0,e],[.42,1e-4]],{f1:n*.46,ft:.16,out:i}),s.noise(t,.09,[[0,e*.42],[.09,1e-4]],{type:"lowpass",f:1300,out:i})}async function Mu(s){let e,n;if(s==="title"){let m=Mg.title,p=60/m.bpm;e=m.bars*m.beats*p,n=(y,_,x)=>{m.chords.forEach((E,w)=>{let A=w*m.beats*p,R=vu[E];xu(y,A,m.beats*p,[R[1]-12,R[2]-12,R[3]-12],.18,x,700),y.osc("sine",zn(R[0]),A,m.beats*p,[[0,.16],[.05,.2],[m.beats*p,.001]],{out:_}),[R[1],R[2],R[3]].forEach((M,b)=>Nr(y,A+b*p,M-12+0,.055,1.6,x))});for(let[E,w,A]of m.mel)Nr(y,E*p,w,.17,1.2+A*.7,x),Nr(y,E*p+.008,w+12,.045,1,x)}}else{let p=.43478260869565216;e=32*4*p;let _=["Dm","Dm","Bb","C","Dm","Gm","A","A"],x=["Bb","C","Am","Dm","Gm","Eb","A","A"],E=[..._,...x,..._,...x];n=(w,A,R)=>{let M=Fn(21);E.forEach((P,L)=>{let N=L*4*p,z=vu[P],F=L>>3,q=L%8===7,H=[0,0,7,0,12,0,7,0];for(let nt=0;nt<8;nt++){let Dt=z[0]+H[nt],qt=N+nt*p/2,X=w.c.createBiquadFilter();X.type="lowpass",X.frequency.setValueAtTime(nt%4===0?900:520,qt),X.frequency.exponentialRampToValueAtTime(160,qt+p*.45),X.connect(A),w.osc("sawtooth",zn(Dt),qt,p*.46,[[0,.2],[.02,.17],[p*.46,.001]],{out:X}),w.osc("sine",zn(Dt),qt,p*.46,[[0,.18],[p*.46,.001]],{out:A})}let Q=[z[1],z[2],z[3],z[2],z[1]+12,z[3],z[2],z[3]];if(F!==0||L>=4)for(let nt=0;nt<16;nt++){let Dt=Q[(nt+(F===3?nt>>2:0))%8],qt=N+nt*p/4,X=nt%4===0?1:nt%2?.45:.65,j=w.c.createBiquadFilter();j.type="lowpass",j.frequency.value=1500+X*900,j.connect(R),w.osc("sawtooth",zn(Dt),qt,.13,[[0,.052*X],[.13,1e-4]],{out:j}),w.osc("sawtooth",zn(Dt),qt,.13,[[0,.04*X],[.13,1e-4]],{out:j,det:11})}xu(w,N,4*p,[z[1],z[2],z[3]],F%2?.17:.1,R,F%2?1500:900);let ot=q?[0,1,1.5,2,2.5,3,3.25,3.5,3.75]:L%2?[0,1.5,2,3,3.5]:[0,1.5,2.5,3];for(let nt of ot)Sg(w,N+nt*p,nt===0?.62:q&&nt>2.9?.34+(nt-3)*.2:.4,nt===0?74:100+nt%1*22,A);for(let nt of[1,3])w.noise(N+nt*p,.14,[[0,.2],[.14,1e-4]],{type:"bandpass",f:1900,q:.7,out:R});for(let nt=0;nt<8;nt++)w.noise(N+nt*p/2,.04,[[0,nt%2?.075:.035],[.04,1e-4]],{type:"highpass",f:7600,out:A});L%8===0&&(w.noise(N,2.6,[[0,.16],[2.6,1e-4]],{type:"highpass",f:4200,out:R}),w.metal(N,147,2.8,.1,[1,2,2.76,3.9],R))});let b=[[8*4,74,3],[8*4+3,76,1],[36,77,2],[38,76,1],[39,74,1],[40,72,3],[43,76,1],[44,74,4],[48,70,2],[50,74,2],[52,75,3],[55,74,1],[56,73,4],[60,76,2],[62,69,2],[64,74,1.5],[65.5,81,2.5],[68,79,2],[70,77,2],[72,77,1.5],[73.5,74,2.5],[76,72,2],[78,76,2],[80,74,1.5],[81.5,81,2.5],[84,82,3],[87,79,1],[88,76,4],[92,73,2],[94,76,2],[96,82,3],[99,81,1],[100,79,2],[102,76,2],[104,81,3],[107,79,1],[108,77,4],[112,79,2],[114,82,2],[116,87,2],[118,82,1],[119,79,1],[120,81,4],[124,76,2],[126,73,2]],I=0;for(let[P,L,N]of b)bg(w,P*p,L,N*p*.96,P>=96?.105:.088,R,I),P>=64&&Nr(w,P*p,L-12,.1,1,R),I=L;for(let P=0;P<4;P++)for(let[L,N]of[[0,74],[1.5,81],[2.5,79],[3.25,77]])Nr(w,(P*4+L)*p,N-12,.1,1.2,R)}}let i=3,r=new OfflineAudioContext(2,Math.ceil((e+i)*32e3),32e3),a=r.createGain(),o=r.createGain(),l=r.createGain(),c=r.createConvolver(),h=r.createGain();c.buffer=yu(r,s==="title"?2.8:1.6,2.6),h.gain.value=s==="title"?.55:.3,l.connect(a),l.connect(c).connect(h).connect(a),o.connect(a);let u=r.createDynamicsCompressor();u.threshold.value=-14,u.ratio.value=3,a.connect(u).connect(r.destination),n(new sl(r,o),o,l);let f=await r.startRendering(),d=Math.round(e*32e3),g=new AudioBuffer({length:d,numberOfChannels:2,sampleRate:32e3}),v=0;for(let m=0;m<2;m++){let p=f.getChannelData(m),y=g.getChannelData(m);for(let _=0;_<d;_++)y[_]=p[_]+(_+d<p.length?p[_+d]:0),v=Math.max(v,Math.abs(y[_]))}for(let m=0;m<2;m++){let p=g.getChannelData(m);for(let y=0;y<d;y++)p[y]*=.85/v}return g}async function bu(s,t){let[e,n]=Fc[s],i=44100,r=new OfflineAudioContext(1,Math.ceil(e*i),i),a=r.createGain();a.connect(r.destination),n(new sl(r,a),t);let o=await r.startRendering(),l=o.getChannelData(0);for(let c=0;c<l.length;c++){let h=Math.abs(l[c]);h>.66&&(l[c]=Math.sign(l[c])*(.66+.3*Math.tanh((h-.66)/.3)))}return o}var rl=class{constructor(){this.vol={bgm:.6,se:.8},this.buf={},this.song={},this.ctx=null,this.cur=null,this.want=null,this.last={}}async prepare(t){let e=Object.keys(Fc);await Promise.all(e.map(async n=>{this.buf[n]=await Promise.all([0,1,2].slice(0,/^(swing|hit|guard$|step)/.test(n)?3:1).map(i=>bu(n,i)))})),t&&t(),this.songP=(async()=>{for(let n of["title","battle"])this.song[n]=await Mu(n),this.want===n&&this.bgm(n)})()}start(){if(this.ctx){this.ctx.state==="suspended"&&this.ctx.resume();return}let t=window.AudioContext||window.webkitAudioContext;if(!t)return;let e=this.ctx=new t({latencyHint:"interactive"});this.out=e.createDynamicsCompressor(),this.out.threshold.value=-8,this.out.ratio.value=4,this.out.attack.value=.002,this.out.connect(e.destination),this.gB=e.createGain(),this.gS=e.createGain(),this.lp=e.createBiquadFilter(),this.lp.type="lowpass",this.lp.frequency.value=2e4,this.gB.connect(this.lp).connect(this.out),this.gS.connect(this.out),this.rv=e.createConvolver(),this.rv.buffer=yu(e,2.2,2.4);let n=e.createGain();n.gain.value=.8,this.rv.connect(n).connect(this.gS),this.setVol();let i=e.createBufferSource(),r=e.createBiquadFilter(),a=e.createGain(),o=e.createOscillator(),l=e.createGain();i.buffer=_u(e,6,77),i.loop=!0,r.type="lowpass",r.frequency.value=420,a.gain.value=.045,o.frequency.value=.11,l.gain.value=.022,o.connect(l).connect(a.gain),i.connect(r).connect(a).connect(this.gS),i.start(),o.start(),this.want&&this.bgm(this.want)}setVol(t){Object.assign(this.vol,t||{}),this.ctx&&(this.gB.gain.setTargetAtTime(this.vol.bgm*.62,this.ctx.currentTime,.05),this.gS.gain.setTargetAtTime(this.vol.se,this.ctx.currentTime,.02))}play(t,{v:e=1,rate:n=1,pan:i=0,gap:r=.03}={}){let a=this.ctx,o=this.buf[t];if(!a||!o||a.state!=="running")return;let l=a.currentTime;if(l-(this.last[t]??-1)<r)return;this.last[t]=l;let c=a.createBufferSource(),h=a.createGain(),u=a.createStereoPanner();if(c.buffer=o[Math.floor(Math.random()*o.length)],c.playbackRate.value=n*(.96+Math.random()*.08),h.gain.value=e,u.pan.value=i,c.connect(h).connect(u).connect(this.gS),gu[t]){let f=a.createGain();f.gain.value=gu[t],u.connect(f).connect(this.rv)}c.start()}bgm(t){this.want=t;let e=this.ctx;if(!e||!this.song[t]||this.cur?.n===t)return;this.stop(.5);let n=e.createBufferSource(),i=e.createGain();n.buffer=this.song[t],n.loop=!0,i.gain.setValueAtTime(.001,e.currentTime),i.gain.linearRampToValueAtTime(1,e.currentTime+.4),n.connect(i).connect(this.gB),n.start(),this.cur={n:t,s:n,g:i}}stop(t=.8){if(!this.cur)return;let{s:e,g:n}=this.cur,i=this.ctx.currentTime;n.gain.cancelScheduledValues(i),n.gain.setValueAtTime(n.gain.value,i),n.gain.linearRampToValueAtTime(.001,i+t),e.stop(i+t+.05),this.cur=null}muffle(t){this.ctx&&this.lp.frequency.setTargetAtTime(t?480:2e4,this.ctx.currentTime,t?.05:.25)}};async function Su(){let s={},t=e=>{let n=0,i=0,r=0;for(let a=0;a<e.numberOfChannels;a++){let o=e.getChannelData(a);for(let l=0;l<o.length;l++){let c=Math.abs(o[l]);c>n&&(n=c),i+=c*c,r++}}return{sec:+e.duration.toFixed(2),peak:+n.toFixed(3),rms:+Math.sqrt(i/r).toFixed(4),nan:Number.isNaN(i)}};for(let e in Fc)s[e]=t(await bu(e,0));for(let e of["title","battle"])s["曲:"+e]=t(await Mu(e));return s}var ln=s=>document.querySelector(s),Ns=1/60,Eu="opw51.nagoribi.v1",zt={bgm:6,se:8,q:"auto",shake:1,level:"normal",seen:0,rec:{},streak:0};try{Object.assign(zt,JSON.parse(localStorage.getItem(Eu)||"{}"))}catch{}var Si=()=>{try{localStorage.setItem(Eu,JSON.stringify(zt))}catch{}},wu=matchMedia("(prefers-reduced-motion:reduce)").matches,es={easy:["초저녁","등불지기가 반쯤 잠들어 있다. 크게 휘두르고 빈틈도 길다."],normal:["한밤","같은 수를 반복하면 읽힌다. 휘두르기와 찌르기를 번갈아 쓰자."],hard:["새벽","받아치고, 옆으로 피하고, 공격을 늦춰 온다. 버릇을 읽히지 말자."]},ii=[["none","가만히 서기","거리와 연계를 연습한다. 불꽃은 가득 차 있고 체력은 회복된다."],["guard","계속 방어","앞차기 L과 돌려차기 D+L로 방어를 무너뜨린다."],["h1","쓸어치기","가로 공격이라 옆으로 피해도 맞는다. 방어하거나 닿기 직전에 막아 튕겨내자. 뒤로 물러서도 된다."],["chain","연속 쓸어치기","쓸어치기 → 되쓸기 → 내려찍기. 두 번째를 막은 뒤 세 번째 세로 공격은 옆으로 피할 수 있다."],["v1","내려찍기","세로 공격. 옆으로 피하면 바닥을 찍는다. 그때 K를 누르자."],["t1","화로 찌르기","빠른 찌르기. 옆으로 피하거나 막자."],["bt","자루 치기","가까이서만 닿는 빠른 공격. 막고 나서 가로 베기로 반격하자."],["k1","내딛어 차기","튕겨낼 수 없고 방어도 깎인다. 거리를 벌리거나 공격 시작을 끊자."],["big","필살기 · 배웅불","방어째 부순다. 가벼운 공격으로는 못 끊는다. 크게 들어 올릴 때 옆으로 피하거나 강한 공격으로 끊자. 튕겨낼 수도 있다."],["spar","대련","초저녁 등불지기가 여러 수를 섞어 쓴다."]],Tu=Object.fromEntries(ii.map(s=>[s[0],s[2]])),zc=class{constructor(){this.V=new Jo(ln("#cv"),zt.q==="auto"?"high":zt.q),this.fc=this.V.fc,this.ui=new il,this.in=new nl,this.au=new rl,this.au.vol={bgm:zt.bgm/10,se:zt.se/10},this.in.any=()=>{this.au.start()},this.ui.on=t=>this.au.play({move:"uiMove",ok:"uiOk",back:"uiBack"}[t],{v:.6}),this.acc=0,this.last=0,this.scale=1,this.slowT=0,this.mode="load",this.t=0,this.black=1,this.blackTo=1,this.flash=0,this.fx=[{},{}],this.visor=0,this.visorTo=0,this.stat={},this.fps={n:0,t:0,bad:0},this.frames=null}async load(){let t=ln("#load s"),e=ln("#load p"),n=performance.now(),i=a=>{(this.loadLog||(this.loadLog=[])).push([a,Math.round(performance.now()-n),Math.round(performance.now())])};t.style.width="12%",await new Promise(a=>setTimeout(a,30)),await Promise.all([this.V.addChar("luce",0).then(()=>{i("루체"),t.style.width="45%"}),this.V.addChar("galan",1).then(()=>{i("갈란"),t.style.width="65%"})]),e.textContent="이름표 준비",await Promise.all([this.V.warm().then(()=>{i("재질"),t.style.width="88%"}),this.au.prepare(()=>{i("효과음")})]),i("소리"),this.S=new ts({practice:!0}),this.portraits(),i("첫 화면 그리기"),t.style.width="100%",this.toTitle();let r=ln("#load");r.style.opacity=0,setTimeout(()=>r.remove(),700),matchMedia("(pointer:coarse)").matches&&(this.touch=1,this.in.touchUI(ln("#touch"),()=>this.pause())),addEventListener("touchstart",()=>{this.touch||(this.touch=1,this.in.touchUI(ln("#touch"),()=>this.pause()))},{passive:!0}),addEventListener("resize",()=>this.V.resize()),document.addEventListener("visibilitychange",()=>{document.hidden?(this.mode==="fight"&&this.pause(),this.au.ctx?.suspend()):(this.au.ctx?.resume(),this.last=0)}),requestAnimationFrame(a=>this.frame(a))}portraits(){let t=this.S,e=this.V,n=document.createElement("canvas"),i=256;n.width=n.height=i;let r=n.getContext("2d"),a=e.W,o=e.H;e.R.setSize(i*2,i*2,!1),e.post.setSize(i*2,i*2),e.cam.aspect=1,this.cine([["intro",60,0,0,0],["intro",100,40,0,0]]),t.step([bi,bi]),[0,1].forEach(l=>{this.applyChars(1,1/60,{snap:1,visor:1,face:[{frown:.25},{frown:.3}],look:[[.6,1.62,3],[38,1.9,3]]});let c=e.chars[l].headPos(),h=e.chars[l],u=l?-.34:.4,f=xt(h.Q[h.ix.head],[Math.sin(u),0,Math.cos(u)]),d=Math.hypot(f[0],f[2]),g=1.45;this.fc.set({p:[c[0]+f[0]/d*g,c[1]+(l?-.03:.03),c[2]+f[2]/d*g],t:[c[0],c[1]-(l?.03:.02),c[2]],fov:l?13:15},0),e.render(0,[c[0],c[2],1.2]),e.render(0,[c[0],c[2],1.2]),r.drawImage(e.R.domElement,0,0,i,i),this.ui.portrait(l,n.toDataURL("image/jpeg",.9))}),e.W=0,e.resize()}cine(t){let e=this.S;e.phase="cine",e.pt=0,e.hs=0,t.forEach((n,i)=>{let r=e.f[i];n&&(r.reset(n[2],n[3],n[4]),e.setState(r,"pose",n[0],{blend:1,at:n[1]}),r.as=0,r.pose(null,!0),r.pc=r.c,r.pr={x:r.x,y:0,z:r.z,yaw:r.yaw})}),this.snap=2;for(let n of this.V.fx.tr)n.cut()}fade(t,e){this.blackTo=t,e!==void 0&&(this.black=e)}toTitle(){this.mode="title",this.t=0,this.ai=null,this.V.stage.clear(),this.S=new ts({practice:!0}),this.cine([["intro",62,.55,2.2,.2],["intro",70,2.35,-1.35,-.1]]),this.fade(0,1),this.ui.bars(0),this.ui.line(),this.ui.clearAnn(),this.ui.skip(!1),this.ui.show(this.ui.hud,0),this.ui.show(this.ui.pr,0),this.ui.show(ln("#touch"),0),this.au.muffle(!1),this.au.bgm("title"),this.scale=1,this.slowT=0,this.titleMenu()}titleMenu(t=0){let e=Object.entries(zt.rec).map(([n,i])=>`${es[n][0]} ${i[0]}승${i[1]}패`).join("　");this.ui.menu({cls:"title",i:t,html:'<div class="logo">남은 불씨</div><p>등불지기의 결투</p><p>NAGORIBI</p>',items:[{t:"결투",s:e||"등불지기 갈란에게 도전",ok:()=>this.levelMenu()},{t:"연습",s:"상대 기술을 반복해 익히기",ok:()=>this.startPractice()},{t:"조작과 기술",ok:()=>this.helpMenu(()=>this.titleMenu(2))},{t:"설정",ok:()=>this.optMenu(()=>this.titleMenu(3))}]})}levelMenu(){let t=Object.keys(es);this.ui.menu({cls:"title",i:t.indexOf(zt.level),title:"결투 시간대 선택",items:t.map(e=>({t:es[e][0],s:es[e][1],ok:()=>{zt.level=e,Si(),this.startMatch(zt.seen?"short":"full")}})),back:()=>this.titleMenu(0)})}helpMenu(t){this.ui.menu({cls:"mid",title:"조작과 기술",body:du+`<p class="d">${pu}</p>`,items:[{t:"돌아가기",ok:t}],back:t})}optMenu(t){let e=["auto","high","mid","low"],n=r=>"●".repeat(r)+"○".repeat(10-r),i=()=>{this.au.setVol({bgm:zt.bgm/10,se:zt.se/10}),Si()};this.ui.menu({cls:"mid",title:"설정",items:[{t:"음악 음량",v:()=>n(zt.bgm),adj:r=>{zt.bgm=Wt(zt.bgm+r,0,10),i()}},{t:"효과음 음량",v:()=>n(zt.se),adj:r=>{zt.se=Wt(zt.se+r,0,10),i(),this.au.play("guard")}},{t:"화질",v:()=>zt.q==="auto"?`자동 (현재 ${this.V.Q.name})`:kc[zt.q].name,adj:r=>{zt.q=e[(e.indexOf(zt.q)+r+4)%4],this.V.setQuality(zt.q==="auto"?"high":zt.q),this.fps.bad=0,Si()}},{t:"화면 흔들림",v:()=>zt.shake?"켜기":"끄기",adj:()=>{zt.shake=1-zt.shake,Si()}},{t:"돌아가기",ok:t}],back:t,hint:"<kbd>←</kbd> <kbd>→</kbd> 변경 · <kbd>Esc</kbd> 뒤로"})}startMatch(t="none"){this.ui.menu(null),this.practice=!1;let e=Math.random()*1e9|0;this.S=new ts({seed:e}),this.S.f[1].dmgK=el[zt.level].dmg;let n=this.ai?.habit;if(this.ai=new Us(this.S,1,zt.level,e+1),n&&t==="none")for(let r in n)this.ai.habit[r]=1+(n[r]-1)*.5;this.V.stage.clear(),this.stat={by:{},parry:0,evade:0,ctr:0,combo:0,t:0},this.ui.show(this.ui.pr,0),this.ui.clearAnn(),this.ui.line(),this.au.muffle(!1);for(let r of this.ui.sd)r.lag=1;if(this.in.clear(),this.snap=2,t==="none"){this.beginRound(),this.fade(0,1),this.au.bgm("battle");return}this.mode="intro",this.t=t==="full"?0:7.9,this.introFrom=this.t,this.ui.show(this.ui.hud,0),this.ui.show(ln("#touch"),0);let i=1.35;this.cine([["intro",0,-i,0,Math.PI/2],["intro",0,i,0,-Math.PI/2]]),this.fade(0,1),this.ui.bars(1),t==="full"&&(this.ui.skip(!0,this.touch?"터치하여 건너뛰기":"Enter / Space로 건너뛰기"),this.au.stop(1.2),this.au.want=null),this.flags={}}beginRound(){this.mode="fight";let t=this.S;this.ui.bars(0),this.ui.skip(!1),this.ui.line(),this.ui.show(this.ui.hud,1),this.ui.show(ln("#touch"),!!this.touch),this.visorTo=0,this.camSnap=1,this.koT=-1,t.phase="ready",t.pt=0,this.sayRound()}sayRound(){let t=this.S;if(this.practice)return;let e=t.f.every(n=>n.wins===t.need-1);this.ui.announce(e?"마지막 불꽃":["첫째","둘째","셋째","넷째","다섯째"][t.round-1]+" 불꽃",e?"FINAL ROUND":`ROUND ${t.round}`,1.25),this.au.play("bell",{v:.7})}introEnd(){let t=this.S;for(let n of t.f)t.setState(n,"free","idle",{blend:12}),n.as=1;zt.seen=1,Si(),this.au.bgm("battle");let e=this.lastView;this.beginRound(),this.camSnap=1,this.pull={v:e,t:0,T:1.25},this.visor=Math.min(this.visor,.4)}introView(t){let e=this.S,n=this.t,[i,r]=e.f,a=this.V,o=a.chars[0].headPos(),l=a.chars[1].headPos(),c=this.flags,h=(v,m,p)=>{n>=m&&!c[v]&&(c[v]=1,p())},u=(v,m)=>this.ui.line(v,m);i.at=n<7.9?Wt((n-1.6)*30,0,88):88+(n-7.9)*38,r.at=n<7.9?Wt((n-3.4)*28,0,100):100+(n-7.9)*50,i.at=Math.min(i.at,149),r.at=Math.min(r.at,189),this.visorTo=n>5.95?0:1,this.introFrom>1&&(this.visorTo=0),n<.1&&(this.visor=1),this.introFrom<1&&(h("w",.3,()=>this.au.play("flame",{v:.6})),h("g",3.95,()=>u("등불지기 갈란","이름을 대지 마라. 어차피 타 버릴 테니.")),h("v",5.95,()=>{this.au.play("guardH",{v:.8,rate:.8}),u()}),h("l",6.45,()=>u("루체","그럼 칼로 기억나게 해 줄게."))),h("b",7.9,()=>{u(),this.au.bgm("battle"),this.au.play("swingH",{v:.6})}),h("s",8.4,()=>{this.au.play("swingL",{v:.7}),this.au.play("stepH")});let f=this.fc.base([i.x,0,i.z],[r.x,0,r.z],t,!0),d,g;if(n<1.6){let v=yi(n/1.6*.5+0);d={p:[-2.4+v*.5,.75+v*.25,6.2-v*1.4],t:[-.35,2.3-v*.4,-3],fov:46},g=[0,0,2.6]}else if(n<3.7){let v=(n-1.6)/2.1;d={p:[o[0]+.86-v*.1,o[1]-.02+v*.03,o[2]+.6-v*.04],t:[o[0]+.05,o[1]-.035,o[2]-.05],fov:21},g=[o[0],o[2],1.1]}else if(n<6.35){let v=(n-3.7)/2.65;d={p:[l[0]-1.06+v*.08,l[1]-.17+v*.03,l[2]+.62],t:[l[0]-.03,l[1]-.025,l[2]-.04],fov:24},g=[l[0],l[2],1.2]}else if(n<7.9){let v=(n-6.35)/1.55;d={p:[l[0]-.62,l[1]-.22,l[2]+.78-v*.05],t:[o[0]+.34,o[1]-.02,o[2]+.04],fov:23-v*2},g=[0,0,2]}else{let v=Le((n-7.9)/2.1),m={p:[f.t[0]-.9,.62,f.t[2]+2.5],t:[f.t[0]+.1,1.32,f.t[2]],fov:38,roll:-.03};d=Xo(m,f,v*.8),g=[0,0,2.4]}for(let v of[1.6,3.7,6.35,7.9])n>=v&&n-t<v&&(this.snapDyn=0);return this.lastView=d,n>9.35&&this.introEnd(),{v:d,foc:g}}startPractice(t){this.ui.menu(null),this.practice=!0,this.mode="fight";let e=Math.max(0,ii.findIndex(n=>n[0]===(t||this.drillId||"h1")));this.S=new ts({practice:!0,seed:5}),this.stat={by:{},parry:0,evade:0,ctr:0,combo:0,t:0},this.V.stage.clear(),this.setDrill(e),this.S.f[1].dmgK=el.easy.dmg,this.beginRound(),this.S.pt=60,this.fade(0,1),this.snap=2,this.au.bgm("battle"),this.ui.show(this.ui.pr,1),this.in.clear()}setDrill(t){this.di=(t+ii.length)%ii.length;let[e,n,i]=ii[this.di];this.drillId=e,this.ai=new tl(this.S,1,e),this.pmsg="",this.pracText(),this.au.play("uiMove",{v:.6})}pracText(){let[,t,e]=ii[this.di];this.ui.pr.innerHTML=`<div>${this.touch?"":"<kbd>Q</kbd> <kbd>E</kbd> "}상대 기술: <b>${t}</b> (${this.di+1}/${ii.length}) · <kbd>R</kbd> 위치 초기화 · <kbd>Esc</kbd> 기술 목록 / 종료</div><p>${e}</p><p style="color:#ffd79c;min-height:1.6em">${this.pmsg||""}</p>`}pmsgSet(t){this.practice&&(this.pmsg=t,this.pracText())}pause(){if(this.mode!=="fight"||this.S.phase==="ko")return;this.mode="pause",this.au.muffle(!0),this.ui.show(ln("#touch"),0);let t=()=>{this.ui.menu(null),this.mode="fight",this.au.muffle(!1),this.in.clear(),this.last=0,this.ui.show(ln("#touch"),!!this.touch)},e=()=>this.pauseMenu(t);this.pauseBack=t,e()}pauseMenu(t,e=0){let n=this.practice;this.ui.menu({cls:"mid",i:e,title:"일시정지",items:[{t:"계속하기",ok:t},...n?ii.length?[{t:"상대 기술",v:()=>ii[this.di][1],adj:i=>this.setDrill(this.di+i)}]:[]:[{t:"처음부터 다시 하기",ok:()=>{this.au.muffle(!1),this.startMatch("none")}}],{t:"조작과 기술",ok:()=>this.helpMenu(()=>this.pauseMenu(t,2))},{t:"설정",ok:()=>this.optMenu(()=>this.pauseMenu(t,3))},{t:"제목 화면으로",ok:()=>this.toTitle()}],back:t})}toResult(){var l,c;let t=this.S,e=t.winner,n=t.how==="ring",i=e===0;this.mode="result",this.t=0,this.flags={},this.resW=e,this.ring=n,this.fade(0,1);let r=(l=zt.rec)[c=zt.level]||(l[c]=[0,0]);e>=0&&r[i?0:1]++,zt.streak=i?zt.streak+1:0,Si(),this.ui.show(this.ui.hud,0),this.ui.show(ln("#touch"),0),this.ui.bars(1),this.ui.clearAnn(),this.scale=1,this.slowT=0;let a=i?["win",0,0,0,.12]:n?["win",0,9,40,0]:["lose",34,-.62,1.1,2.7],o=i?n?["win",0,9,40,0]:["lose",36,1.75,.1,-1.05]:["win",0,.15,-.2,-.12];this.cine([a,o]),this.visor=0,this.visorTo=0,this.au.bgm("title")}resultView(t){let e=this.S,n=this.t,i=this.resW,r=i===0,a=this.V,o=a.chars[0].headPos(),l=a.chars[1].headPos(),c=this.flags,h=(m,p,y)=>{n>=p&&!c[m]&&(c[m]=1,y())},[u,f]=e.f;r?(u.at=Math.min(149,n*48),f.at=Wt(36+(n-1.5)*42,36,169),this.visorTo=!this.ring&&n>3?1:0):(f.at=Math.min(169,n*48),u.at=Wt(34+n*34,34,149),this.visorTo=0),h("a",.15,()=>{this.ui.announce(r?"승리":i===1?"패배":"무승부",r?"YOU WIN":i===1?"YOU LOSE":"DRAW",1.5),this.au.play(r?"special":"bell",{v:.8})}),h("m",1.35,()=>this.resultMenu(r)),h("l",r?3.3:1.9,()=>{r?this.ui.line(...this.ring?["루체","……헤엄칠 수 있잖아요. 돌아와요."]:["등불지기 갈란","……그래. ……루체."]):this.ui.line("등불지기 갈란",this.ring?"바다는 돌려주는 법이지. ……내일도 오너라.":"또 오너라. ……나는 잊고 있겠지만.")}),h("l2",8.5,()=>this.ui.line());let d=(m,p,y,_,x,E,w)=>({p:[m[0]+Math.sin(p)*y+Math.cos(p)*_*.6,m[1]+x,m[2]+Math.cos(p)*y-Math.sin(p)*_*.6],t:[m[0]+Math.cos(p)*_,m[1]+E,m[2]-Math.sin(p)*_],fov:w}),g,v;if(r)if(n<3||this.ring||n>7.4){let m=yi(Le(n/1.5)),p=n>7.4&&!this.ring,y=Le((p?n-7.4:n)/6);g=p?d(o,.3-y*.1,2.9,.62,-.25,-.38,30):d(o,.22-y*.12,It(3.3,1.75,m),It(.55,.36,m),-.08,It(-.34,-.1,m),30),v=p?[.7,0,2.2]:[o[0],o[2],1.3]}else{let m=Le((n-3)/4.4);g=d(l,f.yaw+.42-m*.1,1.85-m*.15,.36,-.1+m*.04,-.09,27),v=[l[0],l[2],1.4]}else if(n>1.9&&n<6.2){let m=(n-1.9)/4.3;g=d(l,f.yaw-.34+m*.1,2-m*.12,.4,-.22,-.13,28),v=[l[0],l[2],1.4]}else{let m=Le(n/6),p=yi(Le(n/1.6));g={p:[.55-m*.2,It(.7,1.3,p),It(5.2,4.3,p)],t:[.72,It(1.35,1.25,p),0],fov:33},v=[0,.4,2.2]}return{v:g,foc:v}}resultMenu(t){let e=this.stat,n=Object.entries(e.by).sort((c,h)=>h[1]-c[1])[0],i=n&&Pn.galan[n[0]],r=Object.keys(es),a=r.indexOf(zt.level),o=n&&(Tu[n[0]]?n[0]:n[0]==="h2"?"chain":"h1"),l=[{t:"다시 하기",s:"R",ok:()=>this.startMatch("none")}];t&&a<2&&l.push({t:`「${es[r[a+1]][0]}」에 도전`,ok:()=>{zt.level=r[a+1],Si(),this.startMatch("none")}}),i&&l.push({t:`「${i.name}」 연습하기`,ok:()=>this.startPractice(o)}),!t&&a>0&&l.push({t:`「${es[r[a-1]][0]}」 선택`,ok:()=>{zt.level=r[a-1],Si(),this.startMatch("none")}}),l.push({t:"제목 화면으로",ok:()=>this.toTitle()}),this.ui.menu({cls:"res",guard:250,title:t?"승리":this.resW===1?"패배":"무승부",body:`<dl class="st"><dt>튕겨내기</dt><dd>${e.parry}회</dd><dt>회피</dt><dd>${e.evade}회</dd><dt>공격 시작 끊기</dt><dd>${e.ctr}회</dd><dt>최대 연계</dt><dd>${e.combo}</dd>${zt.streak>1?`<dt>연승</dt><dd>${zt.streak}</dd>`:""}</dl>${i?`<div class="tip">가장 많이 당한 기술: <b>${i.name}</b> (${n[1]}회)<br>${Tu[o]||""}</div>`:'<div class="tip">한 번도 맞지 않고 끝냈다.</div>'}`,items:l,hint:""})}events(t){let e=this.S,n=this.V.fx,i=this.fc,r=this.au,a=this.ui,o=l=>{zt.shake&&!wu&&i.shake(l)};for(let l of t){let c=l.p?this.pan(l.p):0;switch(l.k){case"fight":this.practice||a.announce("시작","FIGHT",.8),r.play("fight",{v:.8});break;case"move":l.id==="sp1"&&(r.play("special"),a.call(0,"비기 · 불씨 잇기","parry"),this.sparkle(0)),l.id==="big"&&(r.play("roar"),a.call(1,"필살기 · 배웅불","counter"));break;case"dash":case"side":r.play("cloth",{v:l.i?.9:.6,rate:l.i?.7:1}),l.k==="side"&&l.i===0&&(this.sideT=e.tick);{let h=e.f[l.i];n.dust([h.x,0,h.z],l.i?5:3,{s:.2,a:.16})}break;case"hit":{let h=l.i,u=l.m.kind==="k";if(n.hit(l),l.armor){r.play("guardH",{pan:c,v:.8});break}r.play(u?"kick":l.heavy?"hitH":"hitL",{pan:c}),u&&l.heavy&&r.play("hitH",{pan:c,v:.5}),l.ctr&&(r.play("counter",{pan:c,v:.7}),a.call(h,"선제 반격","counter"),i.punch=Math.max(i.punch,.7),h||this.stat.ctr++),o(l.ko?.75:l.heavy?l.ctr?.55:.4:.2);let f=this.V.chars[l.e];f.u.flash.value=l.heavy?.55:.32,f.u.flashC.value.setRGB(...l.ctr?[1.6,.5,.25]:[1.3,.95,.6]),this.fx[l.e].hurt=l.heavy?.7:.45,a.combo(h,l.n,l.total),h||(this.stat.combo=Math.max(this.stat.combo,l.n)),h&&(this.stat.by[l.id]=(this.stat.by[l.id]||0)+1),h&&this.gTiming(l,"hit");break}case"guard":n.guard(l),r.play(l.m.heavy?"guardH":"guard",{pan:c}),o(l.m.heavy?.22:.1),l.i&&this.gTiming(l,"guard");break;case"parry":n.parry(l),r.play("parry",{pan:c}),o(.35),i.punch=1,a.call(l.e,"튕겨내기","parry"),this.slow(.42,.2),l.e||this.stat.parry++,l.i&&this.pmsgSet("튕겨냈다. 지금 J를 누르면 강한 반격이 나간다.");break;case"clash":n.clash(l),r.play("clash",{pan:c}),o(.4),a.call(0,"칼날 충돌","guard");break;case"crush":n.crush(l),r.play("crush",{pan:c}),o(.7),a.call(l.i,"방어 무너뜨리기","crush"),this.slow(.5,.25);break;case"slam":n.slam(l,l.big),r.play("slam",{pan:c,v:l.big?1:.65,rate:l.big?.8:1.1}),o(l.big?.95:.35),l.i&&this.V.stage.scar(l.p[0],l.p[2],l.big?1.15:.5);break;case"fall":r.play("fall",{v:l.i?1:.7,rate:l.i?.75:1.1,pan:c}),n.dust(l.p,9,{r:.4,s:.36,a:.26}),o(l.i?.25:.12);break;case"ringout":a.announce("장외","RING OUT",1.6,"ko"),r.play("ko",{v:.7}),this.slow(.4,.7);break;case"nofire":l.i||a.call(0,"불꽃이 부족하다","guard");break;case"whiff":l.i&&e.tick-(this.sideT??-99)<80&&e.dist()<3&&Pn.galan[l.id].kind!=="k"&&this.stat.evade++;break;case"ko":this.koT=0,this.koAz=Math.random()<.5?1:-1,l.how==="ko"?(a.announce("결판","K.O.",1.9,"ko"),r.play("ko"),this.slow(.2,1.15),this.flash=wu?0:.55):l.how==="time"&&(a.announce("시간 종료","TIME UP",1.6),r.play("bell")),r.muffle(!0);break;case"between":this.fade(1),this.next=.3;break;case"match":this.fade(1),this.endIn=.35;break}}}slow(t,e){this.scale=t,this.slowT=e}pan(t){let e=Math.cos(this.fc.yaw),n=Math.sin(this.fc.yaw);return Wt((t[0]*e-t[2]*n-(this.fc.mid[0]*e-this.fc.mid[1]*n))/3,-.8,.8)}sparkle(t){let e=this.S.f[t];for(let n=0;n<14;n++){let i=Xe(e.seg[0],e.seg[1],Math.random());this.V.fx.sparks(i,[0,1,0],2,{sp:2.4,w:2,T:.6})}}gTiming(t,e){if(!this.practice||t.m.kind==="k")return;let n=this.S.tick-(this.gT??-999);this.pmsgSet(n>90?"":e==="guard"?n>10&&n<45?`막았다 (튕겨내기보다 ${n-10}프레임 빠름, 1초 = 60프레임)`:"막았다":n>10&&n<45?`튕겨내기보다 ${n-10}프레임 빠름`:""),this.lateW=e==="hit"&&n>45?this.S.tick:0}tick(){let t=this.S;if(this.mode==="fight"){let e=this.in.read();e.G&&!this.pG&&(this.gT=t.tick+1,this.lateW&&t.tick-this.lateW<16&&this.pmsgSet(`튕겨내기보다 ${t.tick-this.lateW+1}프레임 늦음`),this.lateW=0),this.pG=e.G;let n=this.auto?this.auto.think():e,i=t.step([n,this.ai?this.ai.think():bi]);if(this.events(i),this.practice){for(let r of t.f)r.lastHitT>70&&r.st==="free"&&(r.hp=Math.min(r.S.hp,r.hp+1.2));t.f[0].fire=100}}else t.step([bi,bi]);t.f.forEach((e,n)=>{let i=this.V.fx.tr[n],r=this.fx[n],a=e.mv,o=e.st==="atk"&&a&&a.kind!=="k"&&!a.butt&&(e.at>a.act[0]-4&&e.at<a.act[1]+3||a.act2&&e.at>a.act2[0]-5&&e.at<a.act2[1]+3);t.hs<=0&&i.tick(),o&&e.pseg&&t.hs<=0&&i.push(e.pseg[0],e.pseg[1],a.heavy?1:.7),r.on=o,e.st==="atk"&&r.sw!==e.uid&&e.at>=a.act[0]-(n?9:5)&&(r.sw=e.uid,this.au.play(n||a.heavy?"swingH":"swingL",{pan:this.pan([e.x,0,e.z]),v:a.kind==="k"?.5:.85,rate:n?.82:1.15}));for(let l=0;l<2;l++){let c=e.feet[l],h=r["f"+l];h&&h!=="lock"&&c.m==="lock"&&this.mode==="fight"&&this.au.play(n?"stepH":"stepL",{v:n?.55:.4,pan:this.pan([e.x,0,e.z]),gap:.07}),r["f"+l]=c.m}})}applyChars(t,e,n={}){let i=this.S,r=this.V;i.f.forEach((a,o)=>{let l=i.f[1-o],c=r.chars[o],h=ru(a.pc,a.c,t),u=a.pr,f={x:It(u.x,a.x,t),y:It(u.y,a.y,t),z:It(u.z,a.z,t),yaw:u.yaw+Bn(a.yaw-u.yaw)*t},d=this.fx[o];d.hurt=Math.max(0,(d.hurt||0)-e);let g=a.st,v=a.hp<=0,m=n.face?.[o];m||(m=d.hurt>0||["hit","kd","crush","air","fall"].includes(g)?{grit:.9,worry:.6,frown:.4,blink:d.hurt>.25?.75:0}:v?{blink:1}:g==="atk"?{grit:a.mv.heavy?.85:.45,frown:.75}:g==="gstun"||g==="parry"?{grit:.6,frown:.6}:{frown:.38});let p=n.look?.[o]||g==="pose"&&this.lookAt?.[o]||l.hd;c.apply(h,f,p,e,{snap:!!(n.snap||this.snap>0),visor:n.visor??(o?this.visor:0),face:m,floor:Math.hypot(f.x,f.z)>7.6?-9:0}),c.root=f;let y=c.u;y.flash.value=Math.max(0,y.flash.value-e*4.2),y.crack.value=It(y.crack.value,a.crack/100,.2);let _=g==="atk"&&a.id==="big",x=g==="atk"&&a.mv.sp,E=a.fire>=100;y.ember.value=It(y.ember.value,(o?1+a.fire*.006:1)+(_?1.6:0),.1),y.wEmber.value=It(y.wEmber.value,x?2.6:E?.9+.3*Math.sin(Ee.uTime.value*7):.25,.14),o&&(y.glow.value=(1-(n.visor??this.visor))*(_?1.6:.9));let w=c.ix.wpn,A=R=>yt(c.P[w],xt(c.Q[w],[0,R,0]));n.snap||r.fx.tr[o].update(o?11:9,d.on?[A(a.S.wpn[0]),A(a.S.wpn[1])]:null,1);for(let R=0;R<2;R++){let M=a.feet[R];r.stage.feet[o*2+R].set(M.p[0],M.p[1]+Math.max(0,f.y),M.p[2],o?.3:.21)}}),this.snap>0&&this.snap--}frame(t){if(requestAnimationFrame(n=>this.frame(n)),document.hidden)return;let e=this.last?(t-this.last)/1e3:Ns;if(this.last=t,this.frames&&this.frames.push(e*1e3),this.run(Math.min(e,.1)*(this.speed||1)),zt.q==="auto"&&this.mode==="fight"){let n=this.fps;if(n.n++,n.t+=e,n.t>2){let i=n.t/n.n*1e3;n.bad=i>21?n.bad+1:0,n.bad>=2&&this.V.q!=="low"&&(this.V.setQuality(this.V.q==="high"?"mid":"low"),n.bad=0),n.n=n.t=0}}}run(t){Math.abs(t-Ns)<.0025&&(t=Ns),this.in.poll(),this.navs();let e=this.ui,n=this.S,i=t;this.slowT>0&&(this.slowT-=t,i*=this.scale,this.slowT<=0&&(this.scale=1)),this.mode==="pause"&&(i=0),(this.mode==="intro"||this.mode==="result"||this.mode==="title")&&(this.t+=t),this.mode==="fight"&&(this.stat.t+=i),this.koT>=0&&(this.koT+=t),this.acc+=i;let r=0;for(;this.acc>=Ns-1e-6&&r<6&&(this.acc-=Ns,r++,this.tick(),this.S===n););r>=6&&(this.acc=0);let a=Wt(this.acc/Ns,0,1);if(this.visor+=Wt(this.visorTo-this.visor,-t*9,t*2.2),this.next!==void 0&&(this.next-=t,this.next<=0)){this.next=void 0,this.S.newRound(),this.ai?.reset?.(),this.koT=-1,this.au.muffle(!1),this.snap=2,this.camSnap=1;for(let m of this.V.fx.tr)m.cut();for(let m of e.sd)m.lag=1;this.fade(0,1),this.sayRound()}this.endIn!==void 0&&(this.endIn-=t,this.endIn<=0&&(this.endIn=void 0,this.koT=-1,this.au.muffle(!1),this.toResult()));let o,l,c,h=this.S,u=this.mode==="pause",f=u?0:i;if(this.lookAt=null,this.mode==="title")c=[{frown:.12},{}],this.visorTo=0,this.lookAt=[[-1.4,1.5,9],[-.8,1.7,9]];else if(this.mode==="intro")c=[this.t>6.3?{frown:.7,grit:.15}:{frown:.15,worry:.3},{frown:this.t>5?.5:.1,worry:.2}];else if(this.mode==="result"){let m=this.resW===0;c=[m?{smile:this.t<1.4?.1:.55,worry:this.t>2.8?.3:0}:{worry:.7,frown:.4,grit:this.t<2?.5:.1},m?{worry:.8,smile:.35}:{}];let p=this.V.chars[0].headPos();this.lookAt=m?[this.ring?[1,.9,5]:this.t>1.6&&this.t<7.4?[2.2,1.35,2.2]:[.8,1.6,4],this.t>3?p:[.8,0,.8]]:[null,this.t>1.2&&!this.ring?p:[-.3,1.6,6]]}this.applyChars(a,u?0:f,{face:c});let d=this.V.chars[0].root,g=this.V.chars[1].root;if(this.mode==="title"){let m=this.t*.16,p=this.V.chars[0].headPos();o={p:[p[0]-1+Math.sin(m)*.12,1.42+Math.sin(m*.7)*.03,p[2]+2.75],t:[p[0]-.42+Math.sin(m)*.03,1.55,p[2]-.6],fov:33},l=[1.3,.6,2.8]}else if(this.mode==="intro"){let m=this.introView(t);o=m.v,l=m.foc}else if(this.mode==="result"){let m=this.resultView(t);o=m.v,l=m.foc}else{if(o=this.fc.base([d.x,d.y,d.z],[g.x,g.y,g.z],u?0:t*(this.slowT>0?.6:1),!!this.camSnap),this.camSnap=0,this.pull){this.pull.t+=t;let m=Le(this.pull.t/this.pull.T);o=Xo(this.pull.v,o,m),m>=1&&(this.pull=null)}if(this.koT>=0&&h.winner>=0){let m=yi(Le(this.koT/.9))*(1-0*yi(Le((this.koT-2.4)/.6))),p=h.f[1-h.winner],y=this.V.chars[1-h.winner].root,_=this.V.chars[h.winner].root,x=h.how==="ring",E=Math.hypot(y.x-_.x,y.z-_.z),w=[It(y.x,_.x,x?.3:.5),It(y.z,_.z,x?.3:.5)],A=this.fc.yaw+(x?.75:.36)*this.koAz+this.koT*.05*this.koAz,R=x?6.2:Math.max(3.7,2.5+E*.95);o=Xo(o,{p:[w[0]+Math.sin(A)*R,x?2.9:.72,w[1]+Math.cos(A)*R],t:[w[0],x?-.2:.95,w[1]],fov:34,roll:.025*this.koAz},m)}l=[(d.x+g.x)/2,(d.z+g.z)/2,Wt(1.3+Math.hypot(d.x-g.x,d.z-g.z)*.62,2,5)],e.hudUpdate(h,t)}this.fc.set(o,u?0:t),this.black+=Wt(this.blackTo-this.black,-t*4.2,t*4.5),this.flash=Math.max(0,this.flash-t*2.6);let v=this.V.post.mOut.uniforms;v.uBlack.value=this.black,v.uFlash.value=this.flash,v.uGrey.value=It(v.uGrey.value,u?.35:0,.2),this.V.render(u?0:f,l)}navs(){let t=this.in.takeNav(),e=this.in.takeExtra();if(this.ui.m){for(let n of t)this.ui.nav(n);this.mode==="result"&&e.includes("KeyR")&&this.ui.m&&this.startMatch("none");return}this.mode==="intro"&&this.introFrom<1&&this.t>.4&&this.t<7.9&&(t.includes("ok")||t.includes("back")||this.tapSkip)&&(this.tapSkip=0,this.t=7.9,this.visor=0,this.ui.skip(!1),this.ui.line(),this.in.clear()),this.mode==="intro"&&this.t>=7.9&&this.ui.skip(!1),this.mode==="fight"&&((t.includes("pause")||t.includes("back")&&this.in.kind!=="pad")&&this.pause(),this.practice&&((e.includes("KeyE")||e.includes("Tab"))&&this.setDrill(this.di+1),e.includes("KeyQ")&&this.setDrill(this.di-1),e.includes("KeyR")&&this.startPractice(this.drillId)))}},ns=new zc;addEventListener("pointerdown",()=>{ns.mode==="intro"&&(ns.tapSkip=1)});ns.load().catch(s=>{console.error(s);let t=ln("#load p");t&&(t.textContent="이 환경에서는 3D 화면(WebGL 2)을 시작할 수 없습니다.")});/[?&]dev\b/.test(location.search)&&(window.__G=ns,window.__audio=Su,ns.bot=(s="normal",t=3)=>{ns.auto=s?new Us(ns.S,0,s,t):null});})();
