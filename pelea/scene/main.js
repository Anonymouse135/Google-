import * as THREE from 'three';
import {buildStage} from './stage.js';
import {Fighter,Ribbon} from './fighter.js';
import {buildFX} from './fx.js';
import {G,sunDir} from './glob.js';
const Q=new URLSearchParams(location.search), W=+Q.get('w')||1920, H=+Q.get('h')||1080, S0=+Q.get('s')||12, KD=Math.min(S0,+Q.get('d')||3);let S=S0;
const J=async f=>(await fetch(f)).json(), film=await J('/data/film.json'), A={};
await Promise.all(film.acts.map(async([n,a,b],i)=>{const m=await J(`/data/${n}.json`),raw=new Float32Array(await (await fetch(`/data/${n}.bin`)).arrayBuffer()),D={};for(const p of m.parts){const k=p.shape.slice(1).reduce((x,y)=>x*y,1);D[p.name]={a:raw.subarray(p.off,p.off+k*p.shape[0]),n:k}}A[n]={m,D,i,a,b}}));
const list=film.acts.map(x=>A[x[0]]),act=t=>list.find(x=>t<x.b)||list[list.length-1];
const world=(n,t)=>{const m=film.map[n];if(!m)return t;const u=(t-A[n].a)*film.H,i=Math.min(m.length-2,Math.floor(u));return m[i]+(m[i+1]-m[i])*(u-i)};
// muestreo cubico del movimiento a 240 Hz
function sample(c,name,t){const d=c.D[name],u=Math.max(1,Math.min(c.m.N-3,(t-c.m.T0)*c.m.HZ)),i=Math.floor(u),f=u-i,n=d.n,o=new Float32Array(n),a=d.a;
 const f2=f*f,f3=f2*f,c0=-.5*f3+f2-.5*f,c1=1.5*f3-2.5*f2+1,c2=-1.5*f3+2*f2+.5*f,c3=.5*f3-.5*f2;
 for(let k=0;k<n;k++)o[k]=a[(i-1)*n+k]*c0+a[i*n+k]*c1+a[(i+1)*n+k]*c2+a[(i+2)*n+k]*c3;return o}
const at=w=>{for(let i=list.length-1;i>=0;i--)if(w>=list[i].a)return list[i];return list[0]};
const pos=(w,who,j)=>{const c=at(w),d=c.D[who?'V':'B'],i=Math.max(0,Math.min(c.m.N-1,Math.round((w-c.m.T0)*c.m.HZ)))*69+j*3;return[d.a[i],d.a[i+1]+.043,d.a[i+2]]};
const en=w=>{const c=at(w),d=c.D.en,i=Math.max(0,Math.min(c.m.N-1,Math.round((w-c.m.T0)*c.m.HZ)))*2;return[d.a[i],d.a[i+1]]};
const R=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});
R.setSize(W,H,false);document.body.append(R.domElement);R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;R.toneMapping=THREE.NoToneMapping;R.outputColorSpace=THREE.LinearSRGBColorSpace;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(33,W/H,.1,900);
const stage=await buildStage(scene,R,Q);
const events=list.flatMap(c=>c.m.fx),pasos=list.flatMap((c,i)=>c.m.pasos.filter(p=>{const w0=c.a,w1=film.map[film.acts[i][0]]?.at(-1)??c.b;return p.t>=w0&&p.t<w1}));
const fx=buildFX(scene,R,stage,pos,en,events,pasos);
const B=new Fighter(scene,0xff7d1c,'B'),V=new Fighter(scene,0x39b8ff,'V');
const ropes=[['bufanda',new Ribbon(scene,0xff6a10,.075,.05,stage)],['cinta1',new Ribbon(scene,0x1f8cff,.05,.018,stage)],['cinta2',new Ribbon(scene,0x1577e6,.045,.016,stage)]];
const rt=(w,h,t=THREE.HalfFloatType,dep=false)=>new THREE.WebGLRenderTarget(w,h,{type:t,depthBuffer:dep,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter});
const RS=rt(W,H,THREE.HalfFloatType,true);RS.depthTexture=new THREE.DepthTexture(W,H,THREE.UnsignedIntType);RS.depthTexture.minFilter=RS.depthTexture.magFilter=THREE.NearestFilter;
const ACC=rt(W,H,THREE.FloatType),w2=W>>1,h2=H>>1,DS=rt(w2,h2),DA=rt(w2,h2,THREE.FloatType),CMP=rt(W,H),w4=W>>2,h4=H>>2,b1=rt(w4,h4),b2=rt(w4,h4),gr=rt(w4,h4),gr2=rt(w4,h4);
const quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2)),qs=new THREE.Scene(),qc=new THREE.OrthographicCamera(-1,1,1,-1,0,1);quad.frustumCulled=false;qs.add(quad);
const VS='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',NT=()=>({value:null});
const M=(fs,u,x={})=>new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:'varying vec2 v;\n'+fs,uniforms:u,depthTest:false,depthWrite:false,...x}),ADD={blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,transparent:true};
const mAdd=M('uniform sampler2D t;uniform float k;void main(){gl_FragColor=vec4(min(max(texture2D(t,v).rgb,0.),vec3(24.))*k,1.);}',{t:NT(),k:{value:1}},ADD);
const mAddA=M('uniform sampler2D t;uniform float k;void main(){vec4 c=texture2D(t,v);gl_FragColor=vec4(min(c.rgb,vec3(24.)),c.a)*k;}',{t:NT(),k:{value:1}},{...ADD,blendSrcAlpha:THREE.OneFactor,blendDstAlpha:THREE.OneFactor});
const mCmp=M(`uniform sampler2D t,d,dep;uniform vec2 px;uniform float foc,k;float cc(vec2 u){float z=texture2D(dep,u).r;z=.1*900./(900.-z*899.9);return min(abs(1./foc-1./z)*k,3.2);}
void main(){vec4 q=texture2D(d,v);float c=cc(v);vec3 s=texture2D(t,v).rgb;float w=1.;if(c>.5)for(int i=0;i<12;i++){float a=float(i)*2.39996,r=sqrt((float(i)+.5)/12.)*c;vec2 u=v+vec2(cos(a),sin(a))*r*px;float e=smoothstep(.3,1.,cc(u)/c);s+=texture2D(t,u).rgb*e;w+=e;}gl_FragColor=vec4(s/w*(1.-clamp(q.a,0.,1.))+q.rgb,1.);}`,{t:NT(),d:NT(),dep:NT(),px:{value:new THREE.Vector2(1/W,1/H)},foc:{value:5},k:{value:14*H/1080}});
const mBr=M('uniform sampler2D t;void main(){vec3 c=min(texture2D(t,v).rgb,vec3(14.));float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(1.,2.6,l),1.);}',{t:NT()});
const mBl=M('uniform sampler2D t;uniform vec2 d;void main(){vec3 s=vec3(0.);float w=0.;for(int i=-9;i<=9;i++){float g=exp(-float(i*i)/32.);s+=texture2D(t,v+d*float(i)*1.6).rgb*g;w+=g;}gl_FragColor=vec4(s/w,1.);}',{t:NT(),d:{value:new THREE.Vector2}});
// rayos de sol: solo el cielo ilumina; el polvo y la roca los cortan
const mSk=M('uniform sampler2D t,dep,d;uniform vec2 s;uniform float as;void main(){float z=texture2D(dep,v).r;vec2 q=(v-s)*vec2(as,1.);vec3 c=texture2D(t,v).rgb*step(.99999,z)*(1.-.6*texture2D(d,v).a);gl_FragColor=vec4(min(c,vec3(3.))*exp(-dot(q,q)*5.),1.);}',{t:NT(),dep:NT(),d:NT(),s:{value:new THREE.Vector2},as:{value:W/H}});
const mGr=M('uniform sampler2D t;uniform vec2 s;uniform float l;void main(){vec2 d=(s-v)*l/20.,p=v;vec3 c=vec3(0.);float w=1.,k=0.;for(int i=0;i<20;i++){c+=texture2D(t,p).rgb*w;k+=w;w*=.955;p+=d;}gl_FragColor=vec4(c/k,1.);}',{t:NT(),s:{value:new THREE.Vector2},l:{value:.9}});
const mFin=M(`uniform sampler2D t,b,g,nz;uniform float f,flash,black,sat,tw,grI;uniform vec4 hp[4];uniform vec2 hs[4];uniform float as;
vec3 aces(vec3 x){mat3 a=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),o=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);x=a*x;x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.432951)+.238081);return clamp(o*x,0.,1.);}
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){vec2 u=v;for(int i=0;i<4;i++){if(hs[i].x>0.){vec2 d=(v-hp[i].xy)*vec2(as,1.);float r=length(d),R0=hp[i].z;if(hs[i].y>.5){float e=(r-R0)/(.10*R0+.02);u-=normalize(d+1e-5)/vec2(as,1.)*exp(-e*e)*hs[i].x;}else{float m=exp(-dot(d,d)/(R0*R0));vec2 n=texture2D(nz,v*vec2(as,1.)*2.6/max(R0*6.,.4)*.5-vec2(0.,tw*.55)).gb-.5;u+=n*m*hs[i].x;}}}
 vec3 c=texture2D(t,u).rgb+texture2D(b,u).rgb*.16+texture2D(g,v).rgb*grI;vec2 q=v-.5;c*=1.-.42*smoothstep(.18,.85,dot(q,q)*2.1);
 c=c*(1.+flash*1.5)+vec3(1.,.985,.97)*flash*flash*7.;c=aces(c*1.28);float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,1.10*sat);c+=vec3(-.006,-.002,.012)*(1.-smoothstep(0.,.4,l));c=pow(max(c,0.),vec3(1./2.2));
 c+=(h(gl_FragCoord.xy+f*17.13)-.5)*.012;gl_FragColor=vec4(c*(1.-black),1.);}`,{t:NT(),b:NT(),g:NT(),nz:G.nz,f:{value:0},flash:{value:0},black:{value:0},sat:{value:1},tw:G.tw,grI:{value:0},as:{value:W/H},hp:{value:[0,1,2,3].map(()=>new THREE.Vector4)},hs:{value:[0,1,2,3].map(()=>new THREE.Vector2)}});
const pass=(m,o)=>{quad.material=m;R.setRenderTarget(o);R.render(qs,qc)};
const hal=(i,b)=>{let f=1,r=0;while(i>0){f/=b;r+=f*(i%b);i=Math.floor(i/b)}return r};
R.autoClear=false;const clr=new THREE.Color(0,0,0),sst=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
// numero de submuestras segun lo que se mueve la imagen durante la exposicion
const paso=(c,nm,t,sh)=>{const P=[t,Math.min(t+sh,c.b-1e-4)].map(tf=>{const w=world(nm,tf),p=new THREE.Vector3(...sample(c,'camPos',w)),g=new THREE.Vector3(...sample(c,'camTgt',w)),f=sample(c,'fov',w)[0],k=new THREE.PerspectiveCamera(f,W/H,.1,900);k.position.copy(p);k.lookAt(g);k.updateMatrixWorld();const o=[];for(const n of['B','V']){const X=sample(c,n,w);for(let j=0;j<23;j++)o.push(new THREE.Vector3(X[j*3],X[j*3+1],X[j*3+2]).project(k))}const d=p.distanceTo(g);for(const[x,y]of[[-.8,0],[.8,0],[0,-.6]])o.push(new THREE.Vector3(x*d*.6,y*d*.35,-d*1.6).applyMatrix4(cache0||k.matrixWorld).project(k));if(!cache0)cache0=k.matrixWorld.clone();return o});cache0=null;let m=0;P[0].forEach((a,i)=>{const b=P[1][i];if(a.z<1&&b.z<1&&Math.abs(a.x)<1.15&&Math.abs(a.y)<1.15)m=Math.max(m,Math.hypot((a.x-b.x)*W/2,(a.y-b.y)*H/2))});return m};let cache0=null;
window.renderFrame=(t,shutter=1/48)=>{
 const c=act(t+1e-6),nm=film.acts[c.i][0];S=S0<8?S0:Math.round(Math.min(S0*2.2,Math.max(S0,paso(c,nm,t,shutter)*1920/W/5)));R.setClearColor(clr,1);R.setRenderTarget(ACC);R.clear();R.setClearColor(clr,0);R.setRenderTarget(DA);R.clear();let info,dk=0,w=0,lf=5;
 for(let k=0;k<S;k++){
  const tf=Math.min(t+shutter*(k+.5)/S,c.b-1e-4),ts=world(nm,tf); // obturador de 180 grados: media exposicion de 1/24
  w=ts;const pb=sample(c,'B',ts),pv=sample(c,'V',ts),cp=sample(c,'camPos',ts),ct=sample(c,'camTgt',ts),fov=sample(c,'fov',ts)[0],ro=sample(c,'roll',ts)[0],e2=sample(c,'en',ts);
  const p=new THREE.Vector3(...cp),g=new THREE.Vector3(...ct),foc=p.distanceTo(g);lf=foc;p.y=Math.max(p.y,.22);
  cam.fov=fov;cam.position.copy(p);cam.lookAt(g);cam.rotateZ(-ro*Math.PI/180);cam.updateMatrixWorld();
  const e=cam.matrixWorld.elements,rt_=new THREE.Vector3(e[0],e[1],e[2]),up=new THREE.Vector3(e[4],e[5],e[6]);
  const an=hal(k+1,3)*6.2832,ra=Math.sqrt(hal(k+1,2))*.0046,lx=Math.cos(an)*ra,ly=Math.sin(an)*ra;
  cam.position.addScaledVector(rt_,lx).addScaledVector(up,ly);cam.updateProjectionMatrix();
  const jx=hal(k+1,2)-.5,jy=hal(k+1,3)-.5,pe=cam.projectionMatrix.elements,ty=Math.tan(fov*Math.PI/360),tx=ty*W/H;
  pe[8]+=2*jx/W-lx/foc/tx*1.;pe[9]+=2*jy/H-ly/foc/ty*1.;cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
  cam.updateMatrixWorld();
  info=stage.update(ts,k,S,g,pb,pv,hal,t,foc);
  B.update(pb,cam,sample(c,'fB',ts),e2[0]);V.update(pv,cam,sample(c,'fV',ts),e2[1]);for(const[n,r]of ropes)r.update(sample(c,n,ts),cam);
  fx.update(ts,t,cam);
  R.setClearColor(clr,1);R.setRenderTarget(RS);R.clear();R.render(scene,cam);
  mAdd.uniforms.t.value=RS.texture;mAdd.uniforms.k.value=1/S;pass(mAdd,ACC);
  if(Math.floor((k+1)*KD/S)>dk){dk++;fx.dust(ts,cam,t);const U=fx.dU;U.dep.value=RS.depthTexture;U.res.value.set(w2,h2);const q=stage.pal;U.sc.value.set(...q.sun);U.ac.value.set(...q.sky);U.gc.value.set(...q.gnd);R.setClearColor(clr,0);R.setRenderTarget(DS);R.clear();R.render(fx.dscene,cam);mAddA.uniforms.t.value=DS.texture;mAddA.uniforms.k.value=1/KD;pass(mAddA,DA)}}
 mCmp.uniforms.dep.value=RS.depthTexture;mCmp.uniforms.foc.value=lf;mCmp.uniforms.t.value=ACC.texture;mCmp.uniforms.d.value=DA.texture;pass(mCmp,CMP);
 mBr.uniforms.t.value=CMP.texture;pass(mBr,b1);
 for(let i=0;i<3;i++){mBl.uniforms.t.value=b1.texture;mBl.uniforms.d.value.set(1.3*(1+i*1.5)/480,0);pass(mBl,b2);mBl.uniforms.t.value=b2.texture;mBl.uniforms.d.value.set(0,1.3*(1+i*1.5)/270);pass(mBl,b1)}
 const F=mFin.uniforms;cam.updateMatrixWorld();
 const sp=cam.position.clone().addScaledVector(sunDir,400).project(cam),fr=cam.getWorldDirection(new THREE.Vector3).dot(sunDir);let gi=0;
 if(fr>.1){const s=new THREE.Vector2(sp.x*.5+.5,sp.y*.5+.5);gi=sst(.1,.5,fr)*(1-sst(.55,1.1,Math.max(Math.abs(sp.x),Math.abs(sp.y))*.6))*.46*(1-.75*G.cloud.value.y);
  if(gi>.01){mSk.uniforms.t.value=CMP.texture;mSk.uniforms.dep.value=RS.depthTexture;mSk.uniforms.d.value=DA.texture;mSk.uniforms.s.value.copy(s);pass(mSk,gr);mGr.uniforms.s.value.copy(s);mGr.uniforms.t.value=gr.texture;mGr.uniforms.l.value=.75;pass(mGr,gr2);mGr.uniforms.t.value=gr2.texture;mGr.uniforms.l.value=.12;pass(mGr,gr)}}
 F.grI.value=gi;F.g.value=gr.texture;F.t.value=CMP.texture;F.b.value=b1.texture;F.f.value=Math.round(t*24)%997;
 // destello, silencio y explosion: unico instante quemado
 F.flash.value=Math.max(t<51.20?0:t<51.27?(t-51.20)/.07:Math.exp(-(t-51.27)*7),t<51.76?0:.20*Math.exp(-(t-51.76)*9));F.sat.value=1-.55*sst(51.24,51.3,t)*(1-sst(51.74,51.8,t));F.black.value=t>=59.74?1:0;
 const hp=[...fx.post.heat];for(const[a,j]of[[0,18],[0,22]]){const e=en(w)[0];if(e>.3){const q=pos(w,a,j);hp.push({p:[q[0],q[1]+.16,q[2]],r:.34,s:.011*e,k:1})}}
 for(let i=0;i<4;i++){const q=hp[i];if(!q){F.hs.value[i].set(0,0);continue}const P=new THREE.Vector3(...q.p),d=cam.position.distanceTo(P),n=P.project(cam);if(n.z>1){F.hs.value[i].set(0,0);continue}F.hp.value[i].set(n.x*.5+.5,n.y*.5+.5,q.r/d/(2*Math.tan(cam.fov*Math.PI/360)),0);F.hs.value[i].set(q.s*(q.k?1:Math.min(1,6/d)),q.k?0:1)}
 pass(mFin,null);const gl=R.getContext(),px=new Uint8Array(4);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);
 return R.domElement.toDataURL('image/png')};
window.nS=()=>S;window.dbg={R,scene,stage,cam};window.stats=()=>fx.stats();window.ready=true;
