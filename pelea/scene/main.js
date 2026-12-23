import * as THREE from 'three';
import {buildStage} from './stage.js';
import {Fighter,Ribbon} from './fighter.js';
const Q=new URLSearchParams(location.search), W=+Q.get('w')||1920, H=+Q.get('h')||1080, S=+Q.get('s')||16;
const meta=await (await fetch('/data/anim.json')).json(), raw=new Float32Array(await (await fetch('/data/anim.bin')).arrayBuffer()), D={};
for(const p of meta.parts){const n=p.shape.slice(1).reduce((a,b)=>a*b,1);D[p.name]={a:raw.subarray(p.off,p.off+n*p.shape[0]),n}}
// muestreo cubico del movimiento a 240 Hz
function sample(name,t){const d=D[name],u=Math.max(1,Math.min(meta.N-3,(t-meta.T0)*meta.HZ)),i=Math.floor(u),f=u-i,o=new Float32Array(d.n),n=d.n,a=d.a;
 const f2=f*f,f3=f2*f,c0=-.5*f3+f2-.5*f,c1=1.5*f3-2.5*f2+1,c2=-1.5*f3+2*f2+.5*f,c3=.5*f3-.5*f2;
 for(let k=0;k<n;k++)o[k]=a[(i-1)*n+k]*c0+a[i*n+k]*c1+a[(i+1)*n+k]*c2+a[(i+2)*n+k]*c3;return o}
const R=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});
R.setSize(W,H,false);document.body.append(R.domElement);R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;R.toneMapping=THREE.NoToneMapping;R.outputColorSpace=THREE.LinearSRGBColorSpace;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(33,W/H,.1,900);
const stage=await buildStage(scene,R,Q);
const B=new Fighter(scene,0xff7d1c,'B',stage.sunDir),V=new Fighter(scene,0x39b8ff,'V',stage.sunDir);
const ropes=[['bufanda',new Ribbon(scene,0xff6a10,.075,.05,stage)],['cinta1',new Ribbon(scene,0x1f8cff,.05,.018,stage)],['cinta2',new Ribbon(scene,0x1577e6,.045,.016,stage)]];
const rt=(w,h,t=THREE.HalfFloatType,dep=false)=>new THREE.WebGLRenderTarget(w,h,{type:t,depthBuffer:dep,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter});
const RS=rt(W,H,THREE.HalfFloatType,true),ACC=rt(W,H,THREE.FloatType),b1=rt(W>>2,H>>2),b2=rt(W>>2,H>>2);
const quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2)),qs=new THREE.Scene(),qc=new THREE.OrthographicCamera(-1,1,1,-1,0,1);quad.frustumCulled=false;qs.add(quad);
const VS='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const M=(fs,u,x={})=>new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:fs,uniforms:u,depthTest:false,depthWrite:false,...x});
const mAdd=M('varying vec2 v;uniform sampler2D t;uniform float k;void main(){gl_FragColor=vec4(min(texture2D(t,v).rgb,vec3(24.))*k,1.);}',{t:{value:null},k:{value:1}},{blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,transparent:true});
const mBr=M('varying vec2 v;uniform sampler2D t;void main(){vec3 c=texture2D(t,v).rgb;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.9,2.2,l),1.);}',{t:{value:null}});
const mBl=M('varying vec2 v;uniform sampler2D t;uniform vec2 d;void main(){vec3 s=vec3(0.);float w=0.;for(int i=-9;i<=9;i++){float g=exp(-float(i*i)/32.);s+=texture2D(t,v+d*float(i)*1.6).rgb*g;w+=g;}gl_FragColor=vec4(s/w,1.);}',{t:{value:null},d:{value:new THREE.Vector2}});
const mFin=M(`varying vec2 v;uniform sampler2D t,b;uniform float f;
vec3 aces(vec3 x){mat3 a=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),o=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);x=a*x;x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.432951)+.238081);return clamp(o*x,0.,1.);}
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){vec3 c=texture2D(t,v).rgb+texture2D(b,v).rgb*.16;vec2 q=v-.5;c*=1.-.42*smoothstep(.18,.85,dot(q,q)*2.1);
 c=aces(c*1.28);float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,1.10);c+=vec3(-.006,-.002,.012)*(1.-smoothstep(0.,.4,l));c=pow(max(c,0.),vec3(1./2.2));
 c+=(h(gl_FragCoord.xy+f*17.13)-.5)*.012;gl_FragColor=vec4(c,1.);}`,{t:{value:null},b:{value:null},f:{value:0}});
const pass=(m,o)=>{quad.material=m;R.setRenderTarget(o);R.render(qs,qc)};
const hal=(i,b)=>{let f=1,r=0;while(i>0){f/=b;r+=f*(i%b);i=Math.floor(i/b)}return r};
R.autoClear=false;
window.renderFrame=(t,shutter=1/48)=>{
 const clr=new THREE.Color(0,0,0);R.setClearColor(clr,1);R.setRenderTarget(ACC);R.clear();
 for(let k=0;k<S;k++){
  const ts=t+shutter*(k+.5)/S; // obturador de 180 grados: media exposicion de 1/24
  const pb=sample('B',ts),pv=sample('V',ts),cp=sample('camPos',ts),ct=sample('camTgt',ts),fov=sample('fov',ts)[0];
  const p=new THREE.Vector3(...cp),g=new THREE.Vector3(...ct),foc=p.distanceTo(g);
  cam.fov=fov;cam.position.copy(p);cam.lookAt(g);cam.updateMatrixWorld();
  const e=cam.matrixWorld.elements,rt_=new THREE.Vector3(e[0],e[1],e[2]),up=new THREE.Vector3(e[4],e[5],e[6]);
  const an=hal(k+1,3)*6.2832,ra=Math.sqrt(hal(k+1,2))*.0055,lx=Math.cos(an)*ra,ly=Math.sin(an)*ra;
  cam.position.addScaledVector(rt_,lx).addScaledVector(up,ly);cam.updateProjectionMatrix();
  const jx=hal(k+1,2)-.5,jy=hal(k+1,3)-.5,pe=cam.projectionMatrix.elements,ty=Math.tan(fov*Math.PI/360),tx=ty*W/H;
  pe[8]+=2*jx/W-lx/foc/tx*1.;pe[9]+=2*jy/H-ly/foc/ty*1.;cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
  cam.updateMatrixWorld();
  stage.update(ts,k,S,g,pb,pv,hal);
  B.update(pb,cam,sample('fB',ts));V.update(pv,cam,sample('fV',ts));for(const[n,r]of ropes)r.update(sample(n,ts),cam);
  R.setRenderTarget(RS);R.clear();R.render(scene,cam);
  mAdd.uniforms.t.value=RS.texture;mAdd.uniforms.k.value=1/S;pass(mAdd,ACC)}
 mBr.uniforms.t.value=ACC.texture;pass(mBr,b1);
 for(let i=0;i<2;i++){mBl.uniforms.t.value=b1.texture;mBl.uniforms.d.value.set(1.3*(1+i*1.5)/(W>>2),0);pass(mBl,b2);mBl.uniforms.t.value=b2.texture;mBl.uniforms.d.value.set(0,1.3*(1+i*1.5)/(H>>2));pass(mBl,b1)}
 mFin.uniforms.t.value=ACC.texture;mFin.uniforms.b.value=b1.texture;mFin.uniforms.f.value=Math.round(t*24)%997;pass(mFin,null);
 const gl=R.getContext(),px=new Uint8Array(4);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);
 return R.domElement.toDataURL('image/png')};
window.ready=true;
